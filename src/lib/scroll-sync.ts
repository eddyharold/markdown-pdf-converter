type Pane = "editor" | "preview";
type Point = readonly [editor: number, preview: number];

export interface PreviewHeading {
  text: string;
  top: number;
}

interface Preview {
  page: Document;
  headings: () => PreviewHeading[];
}

const STORAGE_KEY = "md-to-pdf:scroll-sync";
const PREVIEW_HEADING_GAP_PX = 24;
const INTERACTIONS = ["pointerdown", "pointermove", "wheel", "touchstart", "keydown", "focus", "input"];

let editor: HTMLTextAreaElement | null = null;
let preview: Preview | null = null;
let active: Pane = "editor";
let enabled = readPreference();
let cache: { value: string; width: number; headings: { text: string; top: number }[] } | null = null;

function readPreference() {
  try {
    return localStorage.getItem(STORAGE_KEY) !== "off";
  } catch {
    return true;
  }
}

export const isScrollSyncOn = () => enabled;

export function setScrollSync(on: boolean) {
  enabled = on;
  try {
    localStorage.setItem(STORAGE_KEY, on ? "on" : "off");
  } catch {
    console.warn("The scrolling choice could not be saved");
  }
  if (on) sync(active);
}

const headingKey = (text: string) =>
  text
    .replace(/\]\([^)]*\)/g, "")
    .replace(/[^\p{L}\p{N}]/gu, "")
    .toLowerCase();

function sourceHeadings(markdown: string) {
  const headings: { text: string; offset: number }[] = [];
  let offset = 0;
  let fence = "";
  let previous = { text: "", offset: 0 };

  for (const line of markdown.split("\n")) {
    const marker = line.match(/^ {0,3}(```+|~~~+(?=\s*\S))/)?.[1];
    if (fence) {
      if (marker?.startsWith(fence)) fence = "";
    } else if (marker) {
      fence = marker;
    } else {
      const atx = line.match(/^ {0,3}#{1,6}[ \t]+(.*?)[ \t#]*$/);
      if (atx) headings.push({ text: atx[1], offset });
      else if (previous.text.trim() && /^ {0,3}(=+|-{2,})[ \t]*$/.test(line)) headings.push(previous);
    }
    previous = { text: fence || marker ? "" : line, offset };
    offset += line.length + 1;
  }
  return headings;
}

function measure(area: HTMLTextAreaElement, offsets: number[]) {
  const style = getComputedStyle(area);
  const mirror = document.createElement("div");
  for (const property of [
    "fontFamily",
    "fontSize",
    "fontStyle",
    "fontWeight",
    "fontVariant",
    "fontKerning",
    "fontFeatureSettings",
    "textRendering",
    "letterSpacing",
    "wordSpacing",
    "lineHeight",
    "paddingTop",
    "paddingLeft",
    "paddingRight",
    "whiteSpace",
    "overflowWrap",
    "wordBreak",
    "tabSize",
  ] as const) {
    mirror.style[property] = style[property];
  }
  Object.assign(mirror.style, {
    position: "absolute",
    top: "0",
    left: "-10000px",
    visibility: "hidden",
    boxSizing: "border-box",
    width: `${area.clientWidth}px`,
  });

  let written = 0;
  const markers = offsets.map((offset) => {
    const marker = document.createElement("span");
    mirror.append(area.value.slice(written, offset), marker);
    written = offset;
    return marker;
  });
  mirror.append(area.value.slice(written));

  document.body.append(mirror);
  const padding = Number.parseFloat(style.paddingTop);
  const tops = markers.map((marker) => marker.offsetTop - padding);
  mirror.remove();
  return tops;
}

function editorHeadings(area: HTMLTextAreaElement) {
  const { value, clientWidth: width } = area;
  if (cache?.value !== value || cache.width !== width) {
    const headings = sourceHeadings(value);
    const tops = measure(
      area,
      headings.map(({ offset }) => offset),
    );
    cache = { value, width, headings: headings.map(({ text }, index) => ({ text: headingKey(text), top: tops[index] })) };
  }
  return cache.headings;
}

function anchors(area: HTMLTextAreaElement, { page, headings }: Preview): Point[] | null {
  const scroller = page.documentElement;
  const end: Point = [area.scrollHeight - area.clientHeight, scroller.scrollHeight - scroller.clientHeight];
  if (end[0] <= 0 || end[1] <= 0) return null;

  const shown = headings();
  const points: Point[] = [[0, 0]];
  let next = 0;
  for (const heading of editorHeadings(area)) {
    const index = shown.findIndex((other, at) => at >= next && headingKey(other.text) === heading.text);
    if (index < 0) continue;
    next = index + 1;

    const point: Point = [heading.top, shown[index].top - PREVIEW_HEADING_GAP_PX];
    const [lastEditor, lastPreview] = points[points.length - 1];
    if (point[0] > lastEditor && point[1] >= lastPreview && point[0] < end[0] && point[1] < end[1]) points.push(point);
  }
  points.push(end);
  return points;
}

function interpolate(points: Point[], value: number, from: 0 | 1, to: 0 | 1) {
  let index = 1;
  while (index < points.length - 1 && points[index][from] < value) index++;
  const start = points[index - 1];
  const stop = points[index];
  const span = stop[from] - start[from];
  return span > 0 ? start[to] + ((value - start[from]) / span) * (stop[to] - start[to]) : stop[to];
}

function sync(source: Pane) {
  if (!enabled || !editor || !preview) return;
  const scroller = preview.page.documentElement;
  if (editor.clientHeight === 0 || scroller.clientHeight === 0) return;

  const points = anchors(editor, preview);
  if (!points) return;
  if (source === "editor") scroller.scrollTop = interpolate(points, editor.scrollTop, 0, 1);
  else editor.scrollTop = interpolate(points, scroller.scrollTop, 1, 0);
}

export const followEditor = () => {
  if (active === "editor" && editor && document.activeElement === editor) sync("editor");
};

function watch(pane: Pane, target: EventTarget, scrolled: EventTarget) {
  const activate = () => {
    active = pane;
  };
  const handleScroll = () => {
    if (active === pane) sync(pane);
  };

  for (const type of INTERACTIONS) target.addEventListener(type, activate, { passive: true });
  scrolled.addEventListener("scroll", handleScroll, { passive: true });
  return () => {
    for (const type of INTERACTIONS) target.removeEventListener(type, activate);
    scrolled.removeEventListener("scroll", handleScroll);
  };
}

export function registerEditor(area: HTMLTextAreaElement) {
  editor = area;
  const stop = watch("editor", area, area);
  return () => {
    stop();
    editor = null;
    cache = null;
  };
}

export function registerPreview(page: Document, headings: () => PreviewHeading[]) {
  preview = { page, headings };
  const stop = watch("preview", page, page);
  return () => {
    stop();
    preview = null;
  };
}
