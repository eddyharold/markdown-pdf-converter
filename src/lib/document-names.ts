import { Marked, type Token } from "marked";
import { markedSmartypants } from "./marked-smartypants";
import { parseMarkdown } from "./utils";

export const DEFAULT_NAMES = { fileName: "markdown-pdf-document", title: "Markdown PDF Document" };

const MAX_FILE_NAME_LENGTH = 80;

/** YAML front matter would otherwise be read as a heading, because of its closing "---". */
const FRONT_MATTER = /^---\r?\n[\s\S]*?\r?\n---[ \t]*(\r?\n|$)/;

/** The heading as the reader sees it: no Markdown marks, HTML tags or badge images. */
function plainText(html: string, selector: string): string {
  const element = new DOMParser().parseFromString(html, "text/html").querySelector(selector);
  return element?.textContent?.replace(/\s+/g, " ").trim() ?? "";
}

function headingText(token: Token): string {
  // READMEs often write their title as <h1 align="center">
  if (token.type === "html") return plainText(token.text, "h1, h2, h3, h4, h5, h6");
  if (token.type !== "heading") return "";

  const withoutFootnotes = token.text.replace(/\[\^[^\]]+\]/g, "");
  const inline = new Marked(markedSmartypants()).parseInline(withoutFootnotes) as string;
  return plainText(inline, "body");
}

/** Text of the first heading that has any, or an empty string. */
export function firstHeading(markdown: string): string {
  for (const token of parseMarkdown(markdown.replace(FRONT_MATTER, ""))) {
    const text = headingText(token);
    if (text) return text;
  }
  return "";
}

/** "Q3 Report: Sales & Costs" → "q3-report-sales-costs". Letters of any language are kept. */
export function toFileName(text: string): string {
  return text
    .toLowerCase()
    .replace(/['’]/g, "")
    .replace(/[^\p{L}\p{M}\p{N}]+/gu, "-")
    .slice(0, MAX_FILE_NAME_LENGTH)
    .replace(/^-+|-+$/g, "");
}
