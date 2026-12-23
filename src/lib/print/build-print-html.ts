import katexCssUrl from "katex/dist/katex.min.css?url";
import { MARGINS, PAPER_SIZES, pageSize } from "@/constants/document-styles";
import { LIGHT_SYNTAX_THEME, PDF_FONTS, SYNTAX_THEME } from "@/constants/pdf";
import { accentOf, styleCss } from "@/lib/document-style";
import { createSlugger } from "@/lib/heading-anchors";
import { getMermaid } from "@/lib/mermaid-preprocess";
import { renderHtml } from "@/lib/render-html";
import { highlightCode } from "@/lib/syntax-highlighter";
import { bindPunctuation, detectLanguage } from "@/lib/typography";
import type { PDFFontFamily, PDFSettings, SyntaxTheme } from "@/types/pdf";
import printCss from "./print.css?raw";

const codeLanguage = (code: Element) => code.className.match(/language-(\S+)/)?.[1];

/** Drawings by source, so that typing elsewhere in the document does not redraw them. */
const diagramCache = new Map<string, string | null>();
const MAX_CACHED_DIAGRAMS = 50;

async function drawDiagram(source: string): Promise<string | null> {
  const cached = diagramCache.get(source);
  if (cached !== undefined) return cached;

  let svg: string | null = null;
  try {
    const mermaid = await getMermaid();
    ({ svg } = await mermaid.render(`mermaid-print-${crypto.randomUUID()}`, source));
  } catch (error) {
    console.warn("[mermaid] render failed:", error);
  }

  if (diagramCache.size >= MAX_CACHED_DIAGRAMS) diagramCache.clear();
  diagramCache.set(source, svg);
  return svg;
}

async function renderDiagrams(doc: Document) {
  const blocks = [...doc.querySelectorAll("pre > code.language-mermaid")];
  // One at a time: mermaid shares global state between renders
  for (const code of blocks) {
    const svg = await drawDiagram(code.textContent ?? "");
    // The source stays visible when it is invalid, so the user can fix it
    if (!svg) continue;
    const figure = doc.createElement("div");
    figure.className = "mermaid-diagram";
    figure.innerHTML = svg;
    code.parentElement?.replaceWith(figure);
  }
}

async function renderMath(doc: Document) {
  const formulas = [...doc.querySelectorAll(".math-inline, .math-block")];
  if (formulas.length === 0) return false;

  const { default: katex } = await import("katex");
  for (const formula of formulas) {
    const displayMode = formula.classList.contains("math-block");
    const target = doc.createElement(displayMode ? "div" : "span");
    if (displayMode) target.className = "math-block";
    target.innerHTML = katex.renderToString(formula.textContent ?? "", { displayMode, throwOnError: false });
    formula.replaceWith(target);
  }
  return true;
}

function highlightBlocks(doc: Document, theme: SyntaxTheme) {
  for (const code of doc.querySelectorAll("pre > code")) {
    const tokens = highlightCode(code.textContent ?? "", codeLanguage(code), theme);
    code.replaceChildren(
      ...tokens.map(({ content, color }) => {
        const span = doc.createElement("span");
        span.style.color = color;
        span.textContent = content;
        return span;
      }),
    );
  }
}

function addHeadingIds(doc: Document) {
  const slug = createSlugger([...doc.querySelectorAll("[id]")].map((node) => node.id));
  for (const heading of doc.querySelectorAll("h1, h2, h3, h4, h5, h6")) {
    // An id written in the document stays
    if (heading.id) continue;
    const id = slug(heading.textContent ?? "");
    if (id) heading.id = id;
  }
}

/** Web links open in a new tab, links to a heading or footnote scroll within the page. */
function prepareLinks(doc: Document) {
  const base = doc.createElement("base");
  // Without it, "#note" would resolve against the app's address and load the app in the frame
  base.href = "about:srcdoc";
  base.target = "_blank";
  doc.head.prepend(base);
  // The document may ask for rel="opener", which would let the opened site control this frame
  for (const link of doc.querySelectorAll("a, area")) link.setAttribute("rel", "noopener noreferrer");
  for (const link of doc.querySelectorAll<HTMLAnchorElement>('a[href^="#"]')) link.target = "_self";
}

function bindTextPunctuation(doc: Document) {
  const walker = doc.createTreeWalker(doc.body, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) {
    const node = walker.currentNode;
    if (!node.parentElement?.closest("pre, code, svg, .katex")) {
      node.nodeValue = bindPunctuation(node.nodeValue ?? "");
    }
  }
}

function addCover(doc: Document, settings: PDFSettings) {
  const { title, subject, author, cover } = settings;
  const element = (tag: string, className: string, text = "") => {
    const node = doc.createElement(tag);
    node.className = className;
    node.textContent = text;
    return node;
  };

  const heading = doc.createElement("div");
  const accent = element("div", "accent");
  accent.style.backgroundColor = cover.accentColor || accentOf(settings);
  heading.append(element("h1", "", title), accent);
  if (subject) heading.append(element("div", "subtitle", subject));

  const details = doc.createElement("dl");
  const addDetail = (label: string, value: string) => {
    const group = doc.createElement("div");
    group.append(element("dt", "", label), element("dd", "", value));
    details.append(group);
  };
  if (cover.showAuthor && author) addDetail("Author", author);
  if (cover.showDate) addDetail("Date", cover.customDate || new Date().toISOString().slice(0, 10));

  const section = element("section", `cover ${cover.layout}`);
  section.append(heading);
  if (details.children.length > 0) section.append(details);
  doc.body.prepend(section);
}

const fontStack = (fontFamily: PDFFontFamily) =>
  fontFamily === "Times-Roman" ? `"Times New Roman", serif` : `"${fontFamily}", Arial, sans-serif`;

function fontCss({ fontFamily, headingFont }: PDFSettings) {
  const face = (family: string, src: string, weight: number, style = "normal") =>
    `@font-face { font-family: "${family}"; src: url("${src}"); font-weight: ${weight}; font-style: ${style}; font-display: swap; }`;
  const textFaces = (font: PDFFontFamily) => {
    const { registration } = PDF_FONTS[font];
    return registration?.fonts.map((f) => face(registration.family, f.src, f.fontWeight, f.fontStyle)) ?? [];
  };

  const { mono } = PDF_FONTS[fontFamily];
  const faces = textFaces(fontFamily);
  if (headingFont && headingFont !== fontFamily) faces.push(...textFaces(headingFont));
  if (mono?.src) faces.push(face(mono.family, mono.src, 400));
  if (mono?.italicSrc) faces.push(face(mono.family, mono.italicSrc, 400, "italic"));

  const code = mono?.src ? `"${mono.family}", Consolas, monospace` : `Consolas, "Courier New", monospace`;
  const headings = headingFont ? `\nh1, h2, h3, h4, h5, h6 { font-family: ${fontStack(headingFont)}; }` : "";
  return `${faces.join("\n")}\nbody { font-family: ${fontStack(fontFamily)}; }\ncode, pre { font-family: ${code}; }${headings}`;
}

/** Chromium prints into whole pixels, rounding up (measured for every paper and margin setting). */
const printedPixels = (mm: number) => Math.ceil((mm * 96) / 25.4 + 0.02);

function pageCss(settings: PDFSettings) {
  const { pagination, cover, margins, paperSize, orientation } = settings;
  const { x, y } = MARGINS[margins];
  const { width, height } = pageSize(settings);
  // CSS cannot subtract the cover from the total, so the total is left out when the
  // cover is not counted: "3" rather than a wrong "3 / 10".
  const skipCover = cover.enabled && !pagination.countCover;
  const content = {
    number: `counter(page)`,
    "x-of-n": skipCover ? `counter(page)` : `counter(page) " / " counter(pages)`,
    "page-x": `"Page " counter(page)`,
    "page-x-of-n": skipCover ? `"Page " counter(page)` : `"Page " counter(page) " of " counter(pages)`,
  }[pagination.format];

  const number = pagination.enabled
    ? `@bottom-${pagination.position} { content: ${content}; font: 9pt sans-serif; color: #64748b; }`
    : "";
  const hideOnCover = cover.enabled
    ? `@page :first { ${skipCover ? "counter-increment: page 0;" : ""} @bottom-${pagination.position} { content: ""; } }`
    : "";
  // Defining the margin boxes keeps the browser from printing its own date, title and URL there
  const emptyMargins = ["top-left", "top-center", "top-right", "bottom-left", "bottom-center", "bottom-right"]
    .map((box) => `@${box} { content: ""; }`)
    .join(" ");
  // The variables lay out the preview and the cover, which `@page` does not reach
  const variables = `:root { --page-width: ${width}mm; --page-height: ${height}mm; --margin-x: ${x}mm; --margin-y: ${y}mm;
  --content-width: ${printedPixels(width - 2 * x)}px; --content-height: ${printedPixels(height - 2 * y)}px; }`;
  return `${variables}\n@page { size: ${PAPER_SIZES[paperSize].css} ${orientation}; margin: ${y}mm ${x}mm; ${emptyMargins} ${number} }\n${hideOnCover}`;
}

/** Self-contained HTML page for the browser's own PDF engine. */
export async function buildPrintHtml(markdown: string, settings: PDFSettings): Promise<string> {
  // An inert document: nothing in it loads or runs while it is being prepared
  const doc = new DOMParser().parseFromString(renderHtml(markdown), "text/html");

  // First, while the headings still hold the text as written
  addHeadingIds(doc);
  await renderDiagrams(doc);
  const hasMath = await renderMath(doc);
  highlightBlocks(doc, settings.codeTheme === "light" ? LIGHT_SYNTAX_THEME : SYNTAX_THEME);
  bindTextPunctuation(doc);
  prepareLinks(doc);
  if (settings.cover.enabled) addCover(doc, settings);

  doc.documentElement.lang = detectLanguage(markdown);
  doc.title = settings.fileName.replace(/\.pdf$/i, "");

  if (hasMath) {
    const link = doc.createElement("link");
    link.rel = "stylesheet";
    link.href = new URL(katexCssUrl, window.location.href).href;
    doc.head.append(link);
  }
  const style = doc.createElement("style");
  style.textContent = [fontCss(settings), pageCss(settings), printCss, styleCss(settings)].join("\n");
  doc.head.append(style);

  return `<!DOCTYPE html>${doc.documentElement.outerHTML}`;
}
