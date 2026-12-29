import { normalizePicture, toDataUrl } from "@/lib/local-images";

const DIAGRAM_SCALE = 2;
const WORD_PICTURE_TYPES = ["image/png", "image/jpeg", "image/gif"];

export interface PageBox {
  width: number;
  height: number;
}

function fit(element: Element, width: number, height: number, box: PageBox) {
  const scale = Math.min(1, box.width / width, box.height / height);
  element.setAttribute("width", `${Math.max(1, Math.round(width * scale))}`);
  element.setAttribute("height", `${Math.max(1, Math.round(height * scale))}`);
}

async function drawSvg(svg: SVGSVGElement, width: number, height: number) {
  const copy = svg.cloneNode(true) as SVGSVGElement;
  copy.setAttribute("width", `${width}`);
  copy.setAttribute("height", `${height}`);
  copy.style.maxWidth = "";

  const image = new Image();
  image.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(new XMLSerializer().serializeToString(copy))}`;
  await image.decode();

  const canvas = document.createElement("canvas");
  canvas.width = Math.ceil(width * DIAGRAM_SCALE);
  canvas.height = Math.ceil(height * DIAGRAM_SCALE);
  const context = canvas.getContext("2d")!;
  context.fillStyle = "#ffffff";
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.drawImage(image, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL("image/png");
}

async function drawDiagrams(doc: Document, box: PageBox) {
  for (const figure of doc.querySelectorAll(".mermaid-diagram")) {
    const svg = figure.querySelector("svg");
    const viewBox = svg?.getAttribute("viewBox")?.split(/[\s,]+/).map(Number);
    if (!svg || !viewBox || !(viewBox[2] > 0) || !(viewBox[3] > 0)) continue;

    const [, , width, height] = viewBox;
    try {
      const image = doc.createElement("img");
      image.src = await drawSvg(svg, width, height);
      image.alt = "Diagram";
      fit(image, width, height, box);
      const paragraph = doc.createElement("p");
      paragraph.className = "diagram";
      paragraph.append(image);
      figure.replaceWith(paragraph);
    } catch (error) {
      console.warn("A diagram was left out of the Word file:", error);
      figure.replaceWith("[Diagram not available]");
    }
  }
}

async function carryPictures(doc: Document, box: PageBox) {
  let missing = 0;
  for (const image of doc.querySelectorAll<HTMLImageElement>("img:not(.diagram img)")) {
    const source = image.getAttribute("src") ?? "";
    try {
      const response = await fetch(source);
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      let blob = await response.blob();
      if (!WORD_PICTURE_TYPES.includes(blob.type)) blob = await normalizePicture(blob);

      const bitmap = await createImageBitmap(blob);
      const asked = Number(image.getAttribute("width")) || bitmap.width;
      fit(image, asked, (asked * bitmap.height) / bitmap.width, box);
      bitmap.close();
      image.setAttribute("src", await toDataUrl(blob));
    } catch (error) {
      console.warn(`A picture was left out of the Word file: ${source.slice(0, 100)}`, error);
      missing++;
      image.replaceWith(`[Image not available${image.alt ? `: ${image.alt}` : ""}]`);
    }
  }
  return missing;
}

function markUp(doc: Document) {
  for (const rule of doc.querySelectorAll("hr.page-break")) {
    const pageBreak = doc.createElement("br");
    pageBreak.style.breakAfter = "page";
    rule.replaceWith(pageBreak);
  }
  for (const box of doc.querySelectorAll('li > input[type="checkbox"], li > p:first-child > input[type="checkbox"]')) {
    box.closest("li")!.classList.add("task");
  }
  for (const cell of doc.querySelectorAll("th, td")) {
    const paragraph = doc.createElement("p");
    paragraph.className = "cell-text";
    paragraph.append(...cell.childNodes);
    cell.append(paragraph);
  }
}

export async function prepareContent(doc: Document, box: PageBox) {
  markUp(doc);
  for (const icon of doc.querySelectorAll(".markdown-alert-title svg")) icon.remove();
  const missingPictures = await carryPictures(doc, box);
  await drawDiagrams(doc, box);
  return missingPictures;
}
