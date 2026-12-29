import type { PaginationSettings, PDFSettings } from "@/types/pdf";

export function runningText({ header, footer, title, author, cover }: PDFSettings) {
  const values: Record<string, string> = {
    title,
    author,
    date: cover.customDate || new Date().toISOString().slice(0, 10),
  };
  const fill = (text: string) =>
    text.replace(/\{(title|author|date)\}/gi, (_, name: string) => values[name.toLowerCase()]).trim();
  return { header: fill(header), footer: fill(footer) };
}

export const footerSide = ({ enabled, position }: PaginationSettings) => (enabled && position === "left" ? "right" : "left");

export function contentsPageNumber({ pagination, cover }: PDFSettings, index: number): number {
  const skipCover = pagination.enabled && cover.enabled && !pagination.countCover;
  return skipCover ? index : index + 1;
}
