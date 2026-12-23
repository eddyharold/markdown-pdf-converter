import { DOUBLE_DENSITY_TITLE } from "./pdf-images";

const MERMAID_BLOCK_RE = /^```mermaid[ \t]*\r?\n([\s\S]*?)\r?\n```[ \t]*$/gm;

let mermaidInitialized = false;

export async function getMermaid() {
  const mod = await import("mermaid");
  const mermaid = mod.default;
  if (!mermaidInitialized) {
    mermaid.initialize({
      startOnLoad: false,
      securityLevel: "strict",
      suppressErrorRendering: true,
      theme: "default",
      fontSize: 14,
    });
    mermaidInitialized = true;
  }
  return mermaid;
}

function mountSvg(
  svgString: string,
): { svgEl: SVGSVGElement; cleanup: () => void } {
  const parsed = new DOMParser().parseFromString(svgString, "image/svg+xml");
  const parserError = parsed.querySelector("parsererror");
  if (parserError) {
    throw new Error("Mermaid SVG could not be parsed");
  }

  const sourceEl = parsed.documentElement;
  if (!(sourceEl instanceof SVGSVGElement)) {
    throw new Error("Mermaid output is not an <svg> element");
  }

  const svgEl = document.importNode(sourceEl, true) as SVGSVGElement;
  const wrapper = document.createElement("div");
  wrapper.style.position = "absolute";
  wrapper.style.left = "-99999px";
  wrapper.style.top = "0";
  wrapper.style.visibility = "hidden";
  wrapper.style.pointerEvents = "none";
  wrapper.appendChild(svgEl);
  document.body.appendChild(wrapper);

  return {
    svgEl,
    cleanup: () => {
      if (wrapper.parentNode) wrapper.parentNode.removeChild(wrapper);
    },
  };
}

function resolveDimensions(svgEl: SVGSVGElement): { width: number; height: number } {
  const rect = svgEl.getBoundingClientRect();
  if (rect.width > 1 && rect.height > 1) {
    return { width: rect.width, height: rect.height };
  }

  try {
    const bbox = svgEl.getBBox();
    if (bbox.width > 1 && bbox.height > 1) {
      return { width: bbox.width, height: bbox.height };
    }
  } catch {
    // getBBox throws if the element isn't laid out; fallthrough.
  }

  const viewBox = svgEl.viewBox?.baseVal;
  if (viewBox && viewBox.width > 1 && viewBox.height > 1) {
    return { width: viewBox.width, height: viewBox.height };
  }

  return { width: 800, height: 600 };
}

function normalizeSvgAttrs(svgEl: SVGSVGElement, width: number, height: number): string {
  const clone = svgEl.cloneNode(true) as SVGSVGElement;
  clone.setAttribute("width", String(width));
  clone.setAttribute("height", String(height));

  const inlineStyle = clone.getAttribute("style") ?? "";
  if (inlineStyle) {
    const cleaned = inlineStyle
      .split(";")
      .map((s) => s.trim())
      .filter((s) => s && !/^max-width\s*:/i.test(s))
      .join(";");
    if (cleaned) clone.setAttribute("style", cleaned);
    else clone.removeAttribute("style");
  }
  if (!clone.getAttribute("xmlns")) {
    clone.setAttribute("xmlns", "http://www.w3.org/2000/svg");
  }
  return new XMLSerializer().serializeToString(clone);
}

async function rasterizeSvg(
  svgString: string,
  width: number,
  height: number,
  scale = 2,
): Promise<string> {
  const blob = new Blob([svgString], { type: "image/svg+xml;charset=utf-8" });
  const blobUrl = URL.createObjectURL(blob);

  try {
    const img = new Image();
    img.crossOrigin = "anonymous";

    await new Promise<void>((resolve, reject) => {
      img.onload = () => resolve();
      img.onerror = (e) => reject(new Error(`Image failed to load SVG (${String(e)})`));
      img.src = blobUrl;
    });

    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.ceil(width * scale));
    canvas.height = Math.max(1, Math.ceil(height * scale));
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("2D canvas context unavailable");

    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

    return canvas.toDataURL("image/png");
  } finally {
    URL.revokeObjectURL(blobUrl);
  }
}

async function mermaidBlockToImage(code: string, id: string): Promise<string> {
  const mermaid = await getMermaid();
  const { svg } = await mermaid.render(id, code);

  const { svgEl, cleanup } = mountSvg(svg);
  try {
    const { width, height } = resolveDimensions(svgEl);
    const normalizedSvg = normalizeSvgAttrs(svgEl, width, height);
    return await rasterizeSvg(normalizedSvg, width, height);
  } finally {
    cleanup();
  }
}

export async function preprocessMermaid(markdown: string): Promise<string> {
  MERMAID_BLOCK_RE.lastIndex = 0;
  const matches = [...markdown.matchAll(MERMAID_BLOCK_RE)];
  if (matches.length === 0) return markdown;

  const renders = await Promise.all(
    matches.map(async (m, idx) => {
      const code = m[1];
      const id = `mermaid-pdf-${Date.now()}-${idx}`;
      try {
        const dataUrl = await mermaidBlockToImage(code, id);
        return { replacement: `![mermaid diagram](${dataUrl} "${DOUBLE_DENSITY_TITLE}")` };
      } catch (err) {
        console.error("[mermaid] render failed:", err);
        return { replacement: m[0] };
      }
    }),
  );

  let cursor = 0;
  let out = "";
  for (let i = 0; i < matches.length; i++) {
    const match = matches[i];
    const start = match.index ?? 0;
    out += markdown.slice(cursor, start) + renders[i].replacement;
    cursor = start + match[0].length;
  }
  out += markdown.slice(cursor);
  return out;
}
