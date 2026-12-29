import { AlignmentType, BorderStyle, type IStylesOptions } from "docx";
import { resolveStyle } from "@/lib/document-style";
import type { PDFFontFamily, PDFSettings } from "@/types/pdf";

const SERIF_FONTS: PDFFontFamily[] = ["SourceSerif", "Lora", "EBGaramond", "PlayfairDisplay", "Times-Roman"];
const HEADING_COLOR = "#111827";
const MUTED_COLOR = "#374151";

export const MONO_FONT = "Consolas";

export const wordFont = (font: PDFFontFamily) =>
  font === "Times-Roman" ? "Times New Roman" : SERIF_FONTS.includes(font) ? "Cambria" : "Calibri";

export const hex = (color: string) => color.replace("#", "");
export const halfPoints = (points: number) => Math.round(points * 2);
export const twips = (points: number) => Math.round(points * 20);

export function wordStyles(settings: PDFSettings): IStylesOptions {
  const { size, lineHeight, paragraphSpacing, accent, sizes, h1, h2, h3 } = resolveStyle(settings);
  const font = wordFont(settings.fontFamily);
  const headingFont = wordFont(settings.headingFont || settings.fontFamily);

  const heading = (level: keyof typeof sizes, rules = level === "h1" ? h1 : level === "h2" ? h2 : level === "h3" ? h3 : undefined) => ({
    run: {
      font: headingFont,
      size: halfPoints(sizes[level]),
      bold: (rules?.weight ?? 700) === 700,
      allCaps: rules?.uppercase ?? false,
      color: hex(rules?.accented ? accent : level === "h5" || level === "h6" ? MUTED_COLOR : HEADING_COLOR),
    },
    paragraph: {
      keepNext: true,
      alignment: rules?.centered ? AlignmentType.CENTER : AlignmentType.LEFT,
      spacing: {
        before: twips(rules?.marginTop ?? (level === "h1" ? 0 : 12)),
        after: twips(rules?.marginBottom ?? (level === "h1" ? 12 : 6)),
        line: 240,
      },
      ...(rules?.rule && { border: { bottom: { style: BorderStyle.SINGLE, size: 6, space: 3, color: hex(accent) } } }),
    },
  });

  const contents = (level: number) => ({
    id: `TOC${level}`,
    name: `toc ${level}`,
    basedOn: "Normal",
    next: "Normal",
    paragraph: { indent: { left: twips(14 * (level - 1)) }, spacing: { after: twips(4) }, alignment: AlignmentType.LEFT },
  });

  return {
    default: {
      document: {
        run: { font, size: halfPoints(size) },
        paragraph: {
          spacing: { after: twips(paragraphSpacing), line: Math.round((240 * lineHeight) / 1.2) },
          alignment: settings.justify ? AlignmentType.JUSTIFIED : AlignmentType.LEFT,
        },
      },
      heading1: heading("h1"),
      heading2: heading("h2"),
      heading3: heading("h3"),
      heading4: heading("h4"),
      heading5: heading("h5"),
      heading6: heading("h6"),
      hyperlink: { run: { color: hex(accent), underline: {} } },
      footnoteText: { run: { size: halfPoints(size * 0.85) }, paragraph: { spacing: { after: 0, line: 240 } } },
    },
    paragraphStyles: [
      contents(1),
      contents(2),
      contents(3),
      {
        id: "TableText",
        name: "Table Text",
        basedOn: "Normal",
        next: "TableText",
        paragraph: { spacing: { after: 0, line: 240 }, alignment: AlignmentType.LEFT },
      },
    ],
  };
}

export function contentCss(settings: PDFSettings) {
  const { size, accent, code, codeBlockSize, tableHeader } = resolveStyle(settings);
  const alerts = Object.entries({
    note: ["#3b82f6", "#eff6ff", "#1d4ed8"],
    tip: ["#22c55e", "#f0fdf4", "#16a34a"],
    important: ["#a855f7", "#faf5ff", "#7c3aed"],
    warning: ["#f59e0b", "#fffbeb", "#d97706"],
    caution: ["#ef4444", "#fef2f2", "#dc2626"],
  }).map(
    ([name, [border, background, title]]) =>
      `.markdown-alert-${name} { border-left: 3pt solid ${border}; background-color: ${background}; padding-left: 10pt; }
       .markdown-alert-${name} .markdown-alert-title { color: ${title}; font-weight: 700; }`,
  );

  return [
    `code { font-family: ${MONO_FONT}; font-size: ${size * 0.9}pt; background-color: #f1f5f9; }`,
    `pre { font-family: ${MONO_FONT}; font-size: ${codeBlockSize}pt; line-height: 1.2; text-align: left;
       background-color: ${code.background}; color: ${code.color}; border: 0.75pt solid ${code.border ?? code.background}; padding: 6pt 8pt; }`,
    `pre code { font-size: ${codeBlockSize}pt; background-color: transparent; }`,
    `blockquote { margin: 0 0 8pt; border-left: 3pt solid ${accent}; background-color: #f9fafb; padding-left: 10pt; }`,
    `table { border-collapse: collapse; width: 100%; }`,
    `th, td { border: 0.75pt solid #cbd5e1; padding: 3pt 6pt; text-align: left; }`,
    `th { background-color: ${tableHeader ?? "#f3f4f6"}; font-weight: 700; }`,
    `th[align="center"], td[align="center"] { text-align: center; }`,
    `th[align="right"], td[align="right"] { text-align: right; }`,
    `.diagram, .math-block { text-align: center; }`,
    `hr { border-top: 0.75pt solid #e5e7eb; }`,
    `li { margin: 0 0 2pt; }`,
    `li p { margin: 0 0 2pt; }`,
    `li.task { list-style-type: none; }`,
    ...alerts,
  ].join("\n");
}
