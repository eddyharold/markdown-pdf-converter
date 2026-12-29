import katexCssUrl from "katex/dist/katex.min.css?url";
import { MARGINS, PAPER_SIZES, pageSize } from "@/constants/document-styles";
import { LIGHT_SYNTAX_THEME, PDF_FONTS, SYNTAX_THEME } from "@/constants/pdf";
import { accentOf, styleCss } from "@/lib/document-style";
import { createSlugger } from "@/lib/heading-anchors";
import { showPictures } from "@/lib/local-images";
import { footerSide, runningText } from "@/lib/page-text";
import { getMermaid } from "@/lib/mermaid";
import { renderHtml } from "@/lib/render-html";
import { highlightCode } from "@/lib/syntax-highlighter";
import { bindPunctuation, detectLanguage } from "@/lib/typography";
import type { PDFFontFamily, PDFSettings, SyntaxTheme } from "@/types/pdf";
import printCss from "./print.css?raw";
import webCss from "./web.css?raw";

const codeLanguage = (code: Element) => code.className.match(/language-(\S+)/)?.[1];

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
  for (const code of blocks) {
    const svg = await drawDiagram(code.textContent ?? "");
    if (!svg) continue;
    const figure = doc.createElement("div");
    figure.className = "mermaid-diagram";
    figure.innerHTML = svg;
    code.parentElement?.replaceWith(figure);
  }
}

async function renderMath(doc: Document) {
  const formulas = [...doc.querySelectorAll(".math-inline, .math-block")];
  if (formulas.length === 0) return null;

  const { default: katex } = await import("katex");
  for (const formula of formulas) {
    const displayMode = formula.classList.contains("math-block");
    const target = doc.createElement(displayMode ? "div" : "span");
    if (displayMode) target.className = "math-block";
    target.innerHTML = katex.renderToString(formula.textContent ?? "", { displayMode, throwOnError: false });
    formula.replaceWith(target);
  }
  return katex.version;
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
    if (heading.id) continue;
    const id = slug(heading.textContent ?? "");
    if (id) heading.id = id;
  }
}

function addContents(doc: Document, { toc }: PDFSettings) {
  const headings = [...doc.body.querySelectorAll<HTMLHeadingElement>("h1, h2, h3, h4, h5, h6")].filter(
    (heading) => heading.id && Number(heading.localName[1]) <= toc.depth && !heading.closest(".footnotes"),
  );
  if (headings.length === 0) return;

  const element = <K extends keyof HTMLElementTagNameMap>(tag: K, className = "") => {
    const node = doc.createElement(tag);
    if (className) node.className = className;
    return node;
  };
  const top = Math.min(...headings.map((heading) => Number(heading.localName[1])));

  const list = element("ol");
  for (const heading of headings) {
    const copy = heading.cloneNode(true) as HTMLElement;
    for (const node of copy.querySelectorAll("sup")) node.remove();
    for (const link of copy.querySelectorAll("a")) link.replaceWith(...link.childNodes);
    for (const node of copy.querySelectorAll("[id]")) node.removeAttribute("id");

    const text = element("span", "toc-text");
    text.append(...copy.childNodes);
    const page = element("span", "toc-page");
    page.dataset.heading = heading.id;
    const link = element("a");
    link.setAttribute("href", `#${heading.id}`);
    link.append(text, element("span", "toc-dots"), page);

    const item = element("li", `indent-${Number(heading.localName[1]) - top}`);
    item.append(link);
    list.append(item);
  }

  const title = element("p", "toc-title");
  title.textContent = "Contents";
  const contents = element("nav", "toc");
  contents.append(title, list);
  doc.body.prepend(contents);
}

function addFrameBase(doc: Document) {
  const base = doc.createElement("base");
  base.href = "about:srcdoc";
  base.target = "_blank";
  doc.head.prepend(base);
}

function addPageMeta(doc: Document) {
  const charset = doc.createElement("meta");
  charset.setAttribute("charset", "utf-8");
  const viewport = doc.createElement("meta");
  viewport.name = "viewport";
  viewport.content = "width=device-width, initial-scale=1";
  doc.head.prepend(charset, viewport);
}

function prepareLinks(doc: Document) {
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
  const headings = headingFont ? `\nh1, h2, h3, h4, h5, h6, .toc-title { font-family: ${fontStack(headingFont)}; }` : "";
  return `${faces.join("\n")}\nbody { font-family: ${fontStack(fontFamily)}; }\ncode, pre { font-family: ${code}; }${headings}`;
}

const printedPixels = (mm: number) => Math.ceil((mm * 96) / 25.4 + 0.02);

const cssString = (text: string) =>
  `"${text.replace(/[\\"<\n\r\f]/g, (char) => `\\${char.charCodeAt(0).toString(16)} `)}"`;

function pageCss(settings: PDFSettings) {
  const { pagination, cover, margins, paperSize, orientation } = settings;
  const { x, y } = MARGINS[margins];
  const { width, height } = pageSize(settings);
  const skipCover = cover.enabled && !pagination.countCover;
  const content = {
    number: `counter(page)`,
    "x-of-n": skipCover ? `counter(page)` : `counter(page) " / " counter(pages)`,
    "page-x": `"Page " counter(page)`,
    "page-x-of-n": skipCover ? `"Page " counter(page)` : `"Page " counter(page) " of " counter(pages)`,
  }[pagination.format];

  const box = (name: string, value: string) => `@${name} { content: ${value}; font: 9pt sans-serif; color: #64748b; }`;
  const { header, footer } = runningText(settings);
  const boxes = [
    header && box("top-left", cssString(header)),
    footer && box(`bottom-${footerSide(pagination)}`, cssString(footer)),
    pagination.enabled && box(`bottom-${pagination.position}`, content),
  ]
    .filter(Boolean)
    .join(" ");
  const emptyMargins = ["top-left", "top-center", "top-right", "bottom-left", "bottom-center", "bottom-right"]
    .map((name) => `@${name} { content: ""; }`)
    .join(" ");
  const hideOnCover = cover.enabled
    ? `@page :first { ${skipCover ? "counter-increment: page 0;" : ""} ${emptyMargins} }`
    : "";
  const variables = `:root { --page-width: ${width}mm; --page-height: ${height}mm; --margin-x: ${x}mm; --margin-y: ${y}mm;
  --content-width: ${printedPixels(width - 2 * x)}px; --content-height: ${printedPixels(height - 2 * y)}px; }`;
  return `${variables}\n@page { size: ${PAPER_SIZES[paperSize].css} ${orientation}; margin: ${y}mm ${x}mm; ${emptyMargins} ${boxes} }\n${hideOnCover}`;
}

export async function buildContentDocument(markdown: string, settings: PDFSettings): Promise<Document> {
  const doc = new DOMParser().parseFromString(renderHtml(markdown), "text/html");

  await showPictures(doc, true);
  addHeadingIds(doc);
  await renderDiagrams(doc);
  await renderMath(doc);
  highlightBlocks(doc, settings.codeTheme === "light" ? LIGHT_SYNTAX_THEME : SYNTAX_THEME);
  bindTextPunctuation(doc);
  doc.documentElement.lang = detectLanguage(markdown);
  return doc;
}

export async function buildPrintHtml(markdown: string, settings: PDFSettings, target: "print" | "web" = "print"): Promise<string> {
  const isWeb = target === "web";
  const doc = new DOMParser().parseFromString(renderHtml(markdown), "text/html");

  await showPictures(doc, isWeb);

  addHeadingIds(doc);
  await renderDiagrams(doc);
  const katexVersion = await renderMath(doc);
  highlightBlocks(doc, settings.codeTheme === "light" ? LIGHT_SYNTAX_THEME : SYNTAX_THEME);
  bindTextPunctuation(doc);
  if (settings.toc.enabled) addContents(doc, settings);
  prepareLinks(doc);
  if (!isWeb) addFrameBase(doc);
  if (settings.cover.enabled) addCover(doc, settings);

  doc.documentElement.lang = detectLanguage(markdown);
  doc.title = settings.fileName.replace(/\.pdf$/i, "");

  if (katexVersion) {
    const link = doc.createElement("link");
    link.rel = "stylesheet";
    link.href = isWeb
      ? `https://cdn.jsdelivr.net/npm/katex@${katexVersion}/dist/katex.min.css`
      : new URL(katexCssUrl, window.location.href).href;
    doc.head.append(link);
  }
  const style = doc.createElement("style");
  const sheets = [fontCss(settings), pageCss(settings), printCss, styleCss(settings)];
  style.textContent = (isWeb ? [...sheets, webCss] : sheets).join("\n");
  doc.head.append(style);
  if (isWeb) addPageMeta(doc);

  return `<!DOCTYPE html>${doc.documentElement.outerHTML}`;
}
