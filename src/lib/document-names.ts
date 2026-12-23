import { Marked, type Token } from "marked";
import { markedSmartypants } from "./marked-smartypants";
import { parseMarkdown } from "./utils";

export const DEFAULT_NAMES = { fileName: "markdown-pdf-document", title: "Markdown PDF Document" };

const MAX_FILE_NAME_LENGTH = 80;

const FRONT_MATTER = /^---\r?\n[\s\S]*?\r?\n---[ \t]*(\r?\n|$)/;

function plainText(html: string, selector: string): string {
  const element = new DOMParser().parseFromString(html, "text/html").querySelector(selector);
  return element?.textContent?.replace(/\s+/g, " ").trim() ?? "";
}

function headingText(token: Token): string {
  if (token.type === "html") return plainText(token.text, "h1, h2, h3, h4, h5, h6");
  if (token.type !== "heading") return "";

  const withoutFootnotes = token.text.replace(/\[\^[^\]]+\]/g, "");
  const inline = new Marked(markedSmartypants()).parseInline(withoutFootnotes) as string;
  return plainText(inline, "body");
}

export function firstHeading(markdown: string): string {
  for (const token of parseMarkdown(markdown.replace(FRONT_MATTER, ""))) {
    const text = headingText(token);
    if (text) return text;
  }
  return "";
}

export function toFileName(text: string): string {
  return text
    .toLowerCase()
    .replace(/['’]/g, "")
    .replace(/[^\p{L}\p{M}\p{N}]+/gu, "-")
    .slice(0, MAX_FILE_NAME_LENGTH)
    .replace(/^-+|-+$/g, "");
}
