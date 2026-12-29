const DATABASE = "md-to-pdf";
const STORE = "images";
const PREFIX = "local-image/";
const MAX_SIDE_PX = 2000;
const MAX_PNG_BYTES = 1_500_000;
const UNUSED_KEPT_MS = 24 * 60 * 60 * 1000;

const REFERENCE = /local-image\/([a-z0-9-]+)/g;
const EMBEDDED = /(!\[[^\]\n]*\]\()(data:image\/(?:png|jpeg);base64,[A-Za-z0-9+/=]+)/g;

interface StoredImage {
  id: string;
  blob: Blob;
  addedAt: number;
}

let database: Promise<IDBDatabase> | undefined;

function openDatabase() {
  database ??= new Promise<IDBDatabase>((resolve, reject) => {
    const request = indexedDB.open(DATABASE, 1);
    request.onupgradeneeded = () => request.result.createObjectStore(STORE, { keyPath: "id" });
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => {
      database = undefined;
      reject(request.error);
    };
  });
  return database;
}

async function run<T>(mode: IDBTransactionMode, work: (store: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const connection = await openDatabase();
  return new Promise((resolve, reject) => {
    const transaction = connection.transaction(STORE, mode);
    const request = work(transaction.objectStore(STORE));
    transaction.oncomplete = () => resolve(request.result);
    transaction.onabort = () => reject(transaction.error);
  });
}

async function idOf(blob: Blob): Promise<string> {
  if (!crypto.subtle) return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
  const digest = new Uint8Array(await crypto.subtle.digest("SHA-256", await blob.arrayBuffer()));
  return Array.from(digest.slice(0, 8), (byte) => byte.toString(16).padStart(2, "0")).join("");
}

async function store(blob: Blob): Promise<string> {
  const id = await idOf(blob);
  await run("readwrite", (images) => images.put({ id, blob, addedAt: Date.now() } satisfies StoredImage));
  return `${PREFIX}${id}`;
}

const load = (id: string) => run<StoredImage | undefined>("readonly", (images) => images.get(id)).catch(() => undefined);

const toBlob = (canvas: HTMLCanvasElement, type: string) =>
  new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("The picture could not be converted"))), type, 0.9);
  });

function hasTransparency(context: CanvasRenderingContext2D) {
  const { data } = context.getImageData(0, 0, context.canvas.width, context.canvas.height);
  for (let index = 3; index < data.length; index += 4) if (data[index] < 255) return true;
  return false;
}

export async function normalizePicture(file: Blob): Promise<Blob> {
  const url = URL.createObjectURL(file);
  try {
    const image = new Image();
    image.src = url;
    await image.decode();

    const scale = Math.min(1, MAX_SIDE_PX / Math.max(image.naturalWidth, image.naturalHeight));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
    canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
    const context = canvas.getContext("2d")!;
    context.drawImage(image, 0, 0, canvas.width, canvas.height);

    if (file.type === "image/jpeg") return await toBlob(canvas, "image/jpeg");
    const png = await toBlob(canvas, "image/png");
    if (png.size <= MAX_PNG_BYTES || hasTransparency(context)) return png;
    return await toBlob(canvas, "image/jpeg");
  } finally {
    URL.revokeObjectURL(url);
  }
}

export const addPicture = async (file: Blob): Promise<string> => store(await normalizePicture(file));

export const toDataUrl = (blob: Blob) =>
  new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });

async function addressesFor(ids: Iterable<string>, address: (image: StoredImage) => string | Promise<string>) {
  const addresses = new Map<string, string>();
  await Promise.all(
    [...new Set(ids)].map(async (id) => {
      const image = await load(id);
      if (image) addresses.set(id, await address(image));
    }),
  );
  return addresses;
}

const objectUrls = new Map<string, string>();

function objectUrl({ id, blob }: StoredImage) {
  const url = objectUrls.get(id) ?? URL.createObjectURL(blob);
  objectUrls.set(id, url);
  return url;
}

export async function showPictures(doc: Document, portable: boolean) {
  const images = [...doc.querySelectorAll("img")].filter((image) => image.getAttribute("src")?.startsWith(PREFIX));
  if (images.length === 0) return;

  const idIn = (image: Element) => image.getAttribute("src")!.slice(PREFIX.length);
  const addresses = await addressesFor(images.map(idIn), portable ? ({ blob }) => toDataUrl(blob) : objectUrl);
  for (const image of images) {
    const address = addresses.get(idIn(image));
    if (address) image.setAttribute("src", address);
  }
}

export async function embedPictures(markdown: string): Promise<string> {
  const ids = Array.from(markdown.matchAll(REFERENCE), (match) => match[1]);
  if (ids.length === 0) return markdown;
  const addresses = await addressesFor(ids, ({ blob }) => toDataUrl(blob));
  return markdown.replace(REFERENCE, (reference, id: string) => addresses.get(id) ?? reference);
}

export async function extractPictures(markdown: string): Promise<string> {
  const urls = new Set(Array.from(markdown.matchAll(EMBEDDED), (match) => match[2]));
  if (urls.size === 0) return markdown;

  try {
    const references = new Map<string, string>();
    for (const url of urls) references.set(url, await store(await (await fetch(url)).blob()));
    return markdown.replace(EMBEDDED, (_, opening: string, url: string) => `${opening}${references.get(url)}`);
  } catch (error) {
    console.warn("Pictures were left inside the document:", error);
    return markdown;
  }
}

export async function deleteUnusedPictures() {
  try {
    const used = new Set<string>();
    for (const key of Object.keys(localStorage)) {
      if (!key.startsWith("md-to-pdf:")) continue;
      for (const [, id] of (localStorage.getItem(key) ?? "").matchAll(REFERENCE)) used.add(id);
    }

    const images = await run<StoredImage[]>("readonly", (store) => store.getAll());
    const oldest = Date.now() - UNUSED_KEPT_MS;
    for (const { id, addedAt } of images) {
      if (!used.has(id) && addedAt < oldest) await run("readwrite", (store) => store.delete(id));
    }
  } catch (error) {
    console.warn("Unused pictures were not removed:", error);
  }
}
