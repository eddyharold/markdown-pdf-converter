import {
  AlignmentType,
  BorderStyle,
  Document,
  Footer,
  Header,
  Packer,
  PageBreak,
  PageNumber,
  PageOrientation,
  Paragraph,
  Tab,
  TableOfContents,
  TabStopType,
  TextRun,
} from "docx";
import { htmlToContent } from "docx/html";
import { estimatePageNumbersWith } from "docx/layout";
import { MARGINS, PAPER_SIZES, pageSize } from "@/constants/document-styles";
import { accentOf } from "@/lib/document-style";
import { footerSide, runningText } from "@/lib/page-text";
import { buildContentDocument } from "@/lib/print/build-print-html";
import type { PDFSettings } from "@/types/pdf";
import { prepareContent } from "./prepare-content";
import { contentCss, halfPoints, hex, twips, wordFont, wordStyles } from "./word-style";

const millimetres = (value: number) => Math.round((value * 1440) / 25.4);
const pixels = (value: number) => Math.floor((value * 96) / 25.4);

function coverPage(settings: PDFSettings, contentWidth: number) {
  const { title, subject, author, cover } = settings;
  const centered = cover.layout === "centered";
  const alignment = centered ? AlignmentType.CENTER : AlignmentType.LEFT;
  const headingFont = wordFont(settings.headingFont || settings.fontFamily);
  const accent = hex(cover.accentColor || accentOf(settings));
  const barWidth = twips(64);
  const side = centered ? (contentWidth - barWidth) / 2 : 0;

  const line = (text: string, size: number, color: string, after: number, font?: string, before = 0) =>
    new Paragraph({
      alignment,
      spacing: { before: twips(before), after: twips(after), line: 240 },
      children: [new TextRun({ text, size: halfPoints(size), color, font, bold: size >= 30 })],
    });

  const details = [
    cover.showAuthor && author ? ["AUTHOR", author] : null,
    cover.showDate ? ["DATE", cover.customDate || new Date().toISOString().slice(0, 10)] : null,
  ].filter((detail) => detail !== null);

  return [
    line(title, 36, "0F172A", 16, headingFont, centered ? 180 : 60),
    new Paragraph({
      indent: { left: Math.round(side), right: Math.round(contentWidth - barWidth - side) },
      spacing: { after: twips(24), line: 240 },
      border: { bottom: { style: BorderStyle.SINGLE, size: 24, space: 0, color: accent } },
    }),
    ...(subject ? [line(subject, 16, "475569", 0)] : []),
    ...details.flatMap(([label, value], index) => [
      line(label, 9, "94A3B8", 2, undefined, index === 0 ? 120 : 0),
      line(value, 11, "334155", 10),
    ]),
    new Paragraph({ children: [new PageBreak()] }),
  ];
}

function runningParagraph(parts: Partial<Record<"left" | "center" | "right", (string | TextRun)[]>>, width: number) {
  const runs = (items: (string | TextRun)[] = []) => items.map((item) => (typeof item === "string" ? new TextRun(item) : item));
  return new Paragraph({
    alignment: AlignmentType.LEFT,
    spacing: { after: 0, line: 240 },
    tabStops: [
      { type: TabStopType.CENTER, position: Math.round(width / 2) },
      { type: TabStopType.RIGHT, position: width },
    ],
    run: { size: 18, color: "64748B" },
    children: [
      ...runs(parts.left),
      new TextRun({ children: [new Tab()] }),
      ...runs(parts.center),
      new TextRun({ children: [new Tab()] }),
      ...runs(parts.right),
    ],
  });
}

const small = (text: string) => new TextRun({ text, size: 18, color: "64748B" });
const field = (value: (typeof PageNumber)[keyof typeof PageNumber]) => new TextRun({ children: [value], size: 18, color: "64748B" });

function pageNumberRuns({ pagination, cover }: PDFSettings): TextRun[] {
  const skipCover = cover.enabled && !pagination.countCover;
  const current = field(PageNumber.CURRENT);
  const total = () => field(PageNumber.TOTAL_PAGES);
  switch (pagination.format) {
    case "number":
      return [current];
    case "x-of-n":
      return skipCover ? [current] : [current, small(" / "), total()];
    case "page-x":
      return [small("Page "), current];
    case "page-x-of-n":
      return skipCover ? [small("Page "), current] : [small("Page "), current, small(" of "), total()];
  }
}

function furniture(settings: PDFSettings, width: number) {
  const { header, footer } = runningText(settings);
  const { pagination } = settings;
  const bottom: Partial<Record<"left" | "center" | "right", TextRun[]>> = {};
  if (footer) bottom[footerSide(pagination)] = [small(footer)];
  if (pagination.enabled) bottom[pagination.position] = pageNumberRuns(settings);

  return {
    header: header ? new Header({ children: [runningParagraph({ left: [small(header)] }, width)] }) : undefined,
    footer: footer || pagination.enabled ? new Footer({ children: [runningParagraph(bottom, width)] }) : undefined,
  };
}

export async function buildDocx(markdown: string, settings: PDFSettings): Promise<{ blob: Blob; missingPictures: number }> {
  const { x, y } = MARGINS[settings.margins];
  const page = pageSize(settings);
  const paper = PAPER_SIZES[settings.paperSize];
  const contentWidth = millimetres(page.width - 2 * x);
  const box = { width: pixels(page.width - 2 * x), height: pixels(page.height - 2 * y) - 24 };

  const content = await buildContentDocument(markdown, settings);
  const missingPictures = await prepareContent(content, box);
  const body = htmlToContent(content.body.innerHTML, {
    stylesheet: contentCss(settings),
    styleMap: { "p.cell-text": "TableText" },
    maxImageWidth: box.width,
    onWarning: (warning) => console.warn("[word]", warning.message),
  });

  const { cover, pagination, toc } = settings;
  const { header, footer } = furniture(settings, contentWidth);
  const hasContents = toc.enabled && !!content.body.querySelector(["h1", "h2", "h3"].slice(0, toc.depth).join(","));

  const contents = hasContents
    ? [
        new Paragraph({
          spacing: { after: twips(16) },
          children: [
            new TextRun({ text: "Contents", bold: true, size: 36, font: wordFont(settings.headingFont || settings.fontFamily) }),
          ],
        }),
        new TableOfContents("Contents", { hyperlink: true, headingStyleRange: `1-${toc.depth}` }),
        new Paragraph({ children: [new PageBreak()] }),
      ]
    : [];

  const document = new Document({
    title: settings.title,
    subject: settings.subject || undefined,
    creator: settings.author || "Markdown PDF Converter",
    styles: wordStyles(settings),
    pageNumbers: hasContents ? estimatePageNumbersWith({ guess: true }) : undefined,
    sections: [
      {
        properties: {
          titlePage: cover.enabled,
          page: {
            size: {
              width: millimetres(paper.width),
              height: millimetres(paper.height),
              orientation: settings.orientation === "landscape" ? PageOrientation.LANDSCAPE : PageOrientation.PORTRAIT,
            },
            margin: {
              top: millimetres(y),
              bottom: millimetres(y),
              left: millimetres(x),
              right: millimetres(x),
              header: millimetres(y / 2),
              footer: millimetres(y / 2),
            },
            ...(cover.enabled && !pagination.countCover && { pageNumbers: { start: 0 } }),
          },
        },
        headers: { ...(header && { default: header }), ...(cover.enabled && { first: new Header({ children: [new Paragraph({})] }) }) },
        footers: { ...(footer && { default: footer }), ...(cover.enabled && { first: new Footer({ children: [new Paragraph({})] }) }) },
        children: [...(cover.enabled ? coverPage(settings, contentWidth) : []), ...contents, ...body],
      },
    ],
  });

  return { blob: await Packer.toBlob(document), missingPictures };
}
