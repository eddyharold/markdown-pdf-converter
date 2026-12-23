export interface ConvertedPaste {
  markdown: string;
  skippedImages: number;
}

type Mark = "href" | "strike" | "bold" | "italic" | "code";

const MARKS: Mark[] = ["href", "strike", "bold", "italic", "code"];

interface Format {
  href?: string;
  strike?: boolean;
  bold?: boolean;
  italic?: boolean;
  code?: boolean;
}

interface Run extends Format {
  text: string;
  raw?: boolean;
}

interface Block {
  text: string;
  isList?: boolean;
}

interface Context {
  skippedImages: number;
}

const PAGE_BREAK = "\u0000";

const SKIPPED = "script,style,head,meta,link,title,noscript,template,svg,button,select,textarea,iframe,object,xml";

const BLOCKS = new Set(
  ("address,article,aside,blockquote,body,caption,center,dd,details,dialog,div,dl,dt,figcaption,figure,footer,form," +
    "h1,h2,h3,h4,h5,h6,header,hr,li,main,menu,nav,ol,p,pre,section,summary,table,tbody,td,tfoot,th,thead,tr,ul").split(","),
);

const FORMATTING = "h1,h2,h3,h4,h5,h6,ul,ol,table,a[href],strong,b,em,i,s,del,blockquote,pre,code,img,.katex";

const OFFICE_SOURCE = /docs-internal-guid|urn:schemas-microsoft-com:office|class="?Mso/i;

const styleOf = (element: Element) => element.getAttribute("style") ?? "";

function styleValue(element: Element, property: string): string {
  const match = styleOf(element).match(new RegExp(`(?:^|;)\\s*${property}\\s*:\\s*([^;]+)`, "i"));
  return match?.[1].trim().toLowerCase() ?? "";
}

const isHidden = (element: Element) => styleValue(element, "display") === "none";

const isBlock = (element: Element) =>
  BLOCKS.has(element.localName) ||
  element.classList.contains("katex-display") ||
  Array.from(element.querySelectorAll("*")).some((child) => BLOCKS.has(child.localName));

const formulaSource = (element: Element) =>
  element.querySelector('annotation[encoding="application/x-tex"]')?.textContent?.trim() ?? "";

const linkTarget = (element: Element) => {
  const href = element.getAttribute("href")?.trim() ?? "";
  return /^(https?:|mailto:|tel:)/i.test(href) ? href : undefined;
};

const encodeUrl = (url: string) => url.replace(/[\s()<>]/g, (char) => `%${char.charCodeAt(0).toString(16).padStart(2, "0")}`);

function formatOf(element: Element, inherited: Format): Format {
  const format = { ...inherited };
  const tag = element.localName;

  if (tag === "b" || tag === "strong") format.bold = true;
  if (tag === "i" || tag === "em") format.italic = true;
  if (tag === "s" || tag === "del" || tag === "strike") format.strike = true;
  if (tag === "code" || tag === "kbd" || tag === "samp" || tag === "tt") format.code = true;
  if (tag === "a") format.href = linkTarget(element) ?? format.href;

  const weight = styleValue(element, "font-weight");
  if (weight) format.bold = weight.startsWith("bold") || Number(weight) >= 600;
  const slant = styleValue(element, "font-style");
  if (slant) format.italic = slant === "italic" || slant === "oblique";
  if (`${styleValue(element, "text-decoration")} ${styleValue(element, "text-decoration-line")}`.includes("line-through")) {
    format.strike = true;
  }
  if (tag === "span" && /courier|consolas|monospace|menlo/.test(styleValue(element, "font-family"))) format.code = true;

  return format;
}

function collectRuns(node: Node, format: Format, runs: Run[], context: Context) {
  if (node.nodeType === Node.TEXT_NODE) {
    runs.push({ ...format, text: (node.textContent ?? "").replace(/[ \t\r\n]+/g, " ") });
    return;
  }
  if (!(node instanceof Element) || node.matches(SKIPPED) || isHidden(node)) return;

  if (node.classList.contains("katex")) {
    const source = formulaSource(node);
    if (source) runs.push({ ...format, text: `$${source}$`, raw: true });
    return;
  }

  if (node.localName === "br") {
    const pageBreak = styleValue(node, "page-break-before") === "always";
    runs.push({ text: pageBreak ? `\n${PAGE_BREAK}\n` : "\n", raw: true });
    return;
  }

  if (node.localName === "img") {
    if (node.getAttribute("aria-roledescription") === "checkbox") return;
    const src = node.getAttribute("src") ?? "";
    if (!/^https?:/i.test(src)) {
      context.skippedImages++;
      return;
    }
    const alt = (node.getAttribute("alt") ?? "").replace(/\s+/g, " ").replace(/[[\]]/g, "");
    runs.push({ ...format, text: `![${alt}](${encodeUrl(src)})`, raw: true });
    return;
  }

  const inner = formatOf(node, format);
  node.childNodes.forEach((child) => collectRuns(child, inner, runs, context));
}

const escapeText = (text: string) =>
  text
    .replace(/\\(?=[!-/:-@[-`{-~]|$)/g, "\\\\")
    .replace(/`/g, "\\`")
    .replace(/(?<!\s)\*|\*(?!\s)/g, "\\*")
    .replace(/(?<![\p{L}\p{N}])_|_(?![\p{L}\p{N}])/gu, "\\_")
    .replace(/~~/g, "\\~\\~")
    .replace(/\[(?=\^)/g, "\\[")
    .replace(/\](?=[([:])/g, "\\]")
    .replace(/<(?=[a-z/!?])/gi, "\\<")
    .replace(/&(?=#?\w+;)/g, "\\&")
    .replace(/\$(?=(?![\s$])[^\n$]*[^\s\\$]\$(?![\d$]))/g, "\\$");

const escapeLineStarts = (text: string) =>
  text
    .replace(/^(#{1,6})(?=\s|$)/gm, "\\$1")
    .replace(/^>/gm, "\\>")
    .replace(/^([-+])(?=\s|$)/gm, "\\$1")
    .replace(/^(\d{1,9})([.)])(?=\s|$)/gm, "$1\\$2")
    .replace(/^(?=-{3,}\s*$|={3,}\s*$|~{3})/gm, "\\");

function codeSpan(text: string): string {
  const longest = Math.max(0, ...(text.match(/`+/g) ?? []).map((ticks) => ticks.length));
  const ticks = "`".repeat(longest + 1);
  const space = text.startsWith("`") || text.endsWith("`") ? " " : "";
  return `${ticks}${space}${text}${space}${ticks}`;
}

const sameFormat = (a: Run, b: Run) => MARKS.every((mark) => a[mark] === b[mark]);

function writeRuns(runs: Run[], applied: Set<Mark> = new Set()): string {
  let output = "";

  for (let start = 0; start < runs.length; ) {
    let mark: Mark | undefined;
    let end = start + 1;
    for (const candidate of MARKS) {
      const value = runs[start][candidate];
      if (applied.has(candidate) || !value) continue;
      let stop = start + 1;
      while (stop < runs.length && runs[stop][candidate] === value) stop++;
      if (!mark || stop > end) {
        mark = candidate;
        end = stop;
      }
    }

    if (!mark) {
      output += runs[start].raw ? runs[start].text : escapeText(runs[start].text);
      start++;
      continue;
    }

    const segment = runs.slice(start, end);
    const plain = segment.map((run) => run.text).join("");
    const inner = mark === "code" ? plain : writeRuns(segment, new Set([...applied, mark]));
    const [, before, words, trailing] = inner.match(/^(\s*)([\s\S]*?)(\s*)$/)!;
    let body = words;
    let after = trailing;
    const href = runs[start].href;

    if (!body) {
      output += inner;
    } else if (mark === "code") {
      output += `${before}${codeSpan(body)}${after}`;
    } else if (mark === "href") {
      const address = href!.replace(/^mailto:|\/$/g, "");
      const isAddress = plain.trim().replace(/\/$/, "") === address || plain.trim() === href;
      output += `${before}${isAddress ? plain.trim() : `[${body}](${encodeUrl(href!)})`}${after}`;
    } else {
      const next = runs[end]?.text[0] ?? "";
      if (!after && /[\p{L}\p{N}]/u.test(next)) {
        const punctuation = body.match(/(?<![\\*_~`)])[.,:;!?]+$/)?.[0] ?? "";
        body = body.slice(0, body.length - punctuation.length);
        after = punctuation;
      }
      const symbol = mark === "bold" ? "**" : mark === "italic" ? "*" : "~~";
      output += body ? `${before}${symbol}${body}${symbol}${after}` : `${before}${after}`;
    }
    start = end;
  }

  return output;
}

function writeLine(runs: Run[], isHeading = false): string {
  const merged: Run[] = [];
  for (const run of runs) {
    if (!run.text) continue;
    const last = merged[merged.length - 1];
    if (last && !last.raw && !run.raw && sameFormat(last, run)) last.text += run.text;
    else merged.push({ ...run });
  }

  const text = writeRuns(merged)
    .replace(/\u00a0/g, " ")
    .replace(/[ \t]*\n[ \t]*/g, "\n")
    .replace(/[ \t]{2,}/g, " ")
    .trim();

  return (isHeading ? text : escapeLineStarts(text)).replaceAll(PAGE_BREAK, "~~~");
}

const inlineText = (node: Node, format: Format, context: Context) => {
  const runs: Run[] = [];
  node.childNodes.forEach((child) => collectRuns(child, format, runs, context));
  return writeLine(runs);
};

function codeText(node: Node): string {
  if (node.nodeType === Node.TEXT_NODE) return node.textContent ?? "";
  if (!(node instanceof Element) || node.matches(SKIPPED)) return "";
  if (node.localName === "br") return "\n";
  const text = Array.from(node.childNodes, codeText).join("");
  return /^(div|p|li|tr)$/.test(node.localName) && !text.endsWith("\n") ? `${text}\n` : text;
}

function codeBlock(pre: Element): string {
  const codes = pre.querySelectorAll(":scope > code");
  const source = codes.length === 1 ? codes[0] : pre;
  const classes = [source, pre, pre.parentElement].map((element) => element?.getAttribute("class") ?? "").join(" ");
  const language = classes.match(/(?:language|lang|highlight-source)-([\w+#-]+)/)?.[1] ?? "";
  const code = codeText(source).replace(/\u00a0/g, " ").replace(/\r\n?/g, "\n").replace(/\n+$/, "");
  const longest = Math.max(2, ...(code.match(/^`{3,}/gm) ?? []).map((ticks) => ticks.length));
  const fence = "`".repeat(longest + 1);
  return `${fence}${language}\n${code}\n${fence}`;
}

const indent = (text: string, width: number) => text.replace(/\n(?!\n|$)/g, `\n${" ".repeat(width)}`);

function listItem(item: Element, marker: string, format: Format, context: Context): string {
  const blocks = blocksOf(item, format, context);
  const text = blocks.reduce((all, block, index) => all + (index === 0 ? "" : block.isList ? "\n" : "\n\n") + block.text, "");

  const box = item.querySelector(':scope > input[type="checkbox"], :scope > p > input[type="checkbox"]');
  const checked = box ? box.hasAttribute("checked") : item.getAttribute("aria-checked") === "true";
  const task = box || item.getAttribute("role") === "checkbox" ? `[${checked ? "x" : " "}] ` : "";

  return `${marker}${task}${indent(text, marker.length)}`;
}

function list(element: Element, format: Format, context: Context): string {
  const ordered = element.localName === "ol";
  let number = Number(element.getAttribute("start") ?? 1);
  const items: string[] = [];
  let width = 2;

  for (const child of Array.from(element.children)) {
    if (child.localName === "ul" || child.localName === "ol") {
      const nested = list(child, format, context);
      if (nested) items.push(items.length ? `${" ".repeat(width)}${indent(nested, width)}` : nested);
    } else if (!isHidden(child)) {
      const marker = ordered ? `${number++}. ` : "- ";
      width = marker.length;
      items.push(listItem(child, marker, format, context));
    }
  }

  return items.join("\n");
}

const isWordListItem = (element: Element) => element.localName === "p" && /mso-list\s*:\s*l/i.test(styleOf(element));

function wordList(paragraphs: Element[], format: Format, context: Context): string {
  const numbers: number[] = [];
  const widths: number[] = [];

  return paragraphs
    .map((paragraph) => {
      const copy = paragraph.cloneNode(true) as Element;
      const bullet = Array.from(copy.querySelectorAll("span")).find((span) => /mso-list\s*:\s*ignore/i.test(styleOf(span)));
      const symbol = bullet?.textContent?.trim() ?? "";
      bullet?.remove();

      const wanted = Number(styleOf(paragraph).match(/level(\d+)/i)?.[1] ?? 1) - 1;
      const level = Math.min(wanted, widths.length);
      widths.length = level;
      numbers.length = level + 1;

      const ordered = /^\(?(\d+|[a-z]|[ivxl]+)[.)]$/i.test(symbol);
      const given = Number.parseInt(symbol, 10);
      numbers[level] = Number.isNaN(given) ? (numbers[level] ?? 0) + 1 : given;
      const marker = ordered ? `${numbers[level]}. ` : "- ";

      const offset = widths.reduce((total, width) => total + width, 0);
      widths[level] = marker.length;
      return `${" ".repeat(offset)}${marker}${indent(inlineText(copy, format, context), offset + marker.length)}`;
    })
    .join("\n");
}

function alignmentOf(cell: Element | undefined): string {
  if (!cell) return "---";
  const styled = [cell, cell.firstElementChild].map((element) => element && styleValue(element, "text-align")).find(Boolean);
  const align = styled || cell.getAttribute("align")?.toLowerCase();
  return align === "center" ? ":-:" : align === "right" || align === "end" ? "--:" : "---";
}

function table(element: HTMLTableElement, format: Format, context: Context): Block[] {
  const rows = Array.from(element.rows);
  const cells = rows.flatMap((row) => Array.from(row.cells));

  if (element.querySelector("table") || element.getAttribute("role") === "presentation" || cells.length < 2) {
    return cells.flatMap((cell) => blocksOf(cell, formatOf(cell, format), context));
  }

  const lines = rows.map((row, rowIndex) =>
    Array.from(row.cells).flatMap((cell) => {
      const inner: Format = { ...formatOf(cell, format) };
      const blocks = blocksOf(cell, inner, context, rowIndex === 0);
      const text = blocks
        .map((block) => block.text)
        .join(" ")
        .replace(/\n+/g, " ")
        .replace(/\|/g, "\\|");
      return [text, ...Array<string>(cell.colSpan - 1).fill("")];
    }),
  );
  const columns = Math.max(...lines.map((line) => line.length));
  const write = (line: string[]) => `| ${Array.from({ length: columns }, (_, index) => line[index] ?? "").join(" | ")} |`;
  const sample = rows[1] ?? rows[0];
  const rule = Array.from({ length: columns }, (_, index) => alignmentOf(sample.cells[index]));

  return [{ text: [write(lines[0]), write(rule), ...lines.slice(1).map(write)].join("\n") }];
}

function blockOf(element: Element, format: Format, context: Context, noBold: boolean): Block[] {
  const tag = element.localName;
  const single = (text: string): Block[] => (text ? [{ text }] : []);

  if (element.classList.contains("katex-display")) {
    const source = formulaSource(element);
    return source ? single(`$$\n${source}\n$$`) : [];
  }

  const heading = /^h([1-6])$/.exec(tag)?.[1] ?? (element.classList.contains("MsoTitle") ? "1" : "");
  if (heading) {
    const runs: Run[] = [];
    element.childNodes.forEach((child) => collectRuns(child, formatOf(element, format), runs, context));
    const text = writeLine(
      runs.map((run) => ({ ...run, bold: false })),
      true,
    ).replace(/\n/g, " ");
    return single(text && `${"#".repeat(Number(heading))} ${text}`);
  }

  if (tag === "ul" || tag === "ol") {
    const text = list(element, format, context);
    return text ? [{ text, isList: true }] : [];
  }
  if (tag === "pre") return single(codeBlock(element));
  if (tag === "hr") return single("---");
  if (tag === "table") return table(element as HTMLTableElement, format, context);
  if (tag === "blockquote") {
    const quote = blocksOf(element, formatOf(element, format), context, noBold)
      .map((block) => block.text)
      .join("\n\n");
    return single(quote && quote.replace(/^/gm, "> ").replace(/^> $/gm, ">"));
  }

  return blocksOf(element, formatOf(element, format), context, noBold);
}

function blocksOf(container: Element, format: Format, context: Context, noBold = false): Block[] {
  const blocks: Block[] = [];
  let runs: Run[] = [];
  let listParagraphs: Element[] = [];

  const endLine = () => {
    const text = writeLine(noBold ? runs.map((run) => ({ ...run, bold: false })) : runs);
    if (text) blocks.push({ text });
    runs = [];
  };
  const endList = () => {
    if (listParagraphs.length) blocks.push({ text: wordList(listParagraphs, format, context), isList: true });
    listParagraphs = [];
  };

  for (const node of Array.from(container.childNodes)) {
    if (node instanceof Element && isWordListItem(node)) {
      endLine();
      listParagraphs.push(node);
    } else if (node instanceof Element && isBlock(node)) {
      if (node.matches(SKIPPED) || isHidden(node)) continue;
      endLine();
      endList();
      blocks.push(...blockOf(node, format, context, noBold));
    } else {
      if (listParagraphs.length && node.nodeType !== Node.ELEMENT_NODE && !node.textContent?.trim()) continue;
      endList();
      collectRuns(node, format, runs, context);
    }
  }
  endLine();
  endList();

  return blocks;
}

function isOnlyCode(body: HTMLElement): boolean {
  const code = body.querySelector("pre, code");
  return !!code && code.textContent?.trim() === body.textContent?.trim();
}

export function htmlToMarkdown(html: string): ConvertedPaste | null {
  const { body } = new DOMParser().parseFromString(html, "text/html");
  if (!OFFICE_SOURCE.test(html) && !body.querySelector(FORMATTING)) return null;
  if (isOnlyCode(body)) return null;

  const context: Context = { skippedImages: 0 };
  const blocks = blocksOf(body, {}, context);
  const markdown = blocks.reduce((all, block, index) => {
    const gap = index === 0 ? "" : block.isList && blocks[index - 1].isList ? "\n" : "\n\n";
    return all + gap + block.text;
  }, "");

  return { markdown, skippedImages: context.skippedImages };
}
