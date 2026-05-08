import { Document, Font } from "@react-pdf/renderer";
import type { Token } from "marked";
import wordHyphenation from "@/lib/hyphenation";
import { parseMarkdown } from "@/lib/utils";
import { PDFDocumentContent } from "./pdf-document-content";
import { PDFCoverPage, type CoverData } from "./pdf-cover-page";
import { PDF_FONTS } from "@/constants/pdf";
import type { PDFSettings, PDFMetadata } from "@/types/pdf";

Font.registerHyphenationCallback(wordHyphenation());

Font.registerEmojiSource({
  format: "png",
  url: "https://cdnjs.cloudflare.com/ajax/libs/twemoji/14.0.2/72x72/",
});

Font.register({
  family: "DejaVuMono",
  src: "https://cdn.jsdelivr.net/npm/dejavu-fonts-ttf@2.37.3/ttf/DejaVuSansMono.ttf",
});

// Glyph fallback: covers arrows (→ ↔ ►), math symbols (≥ ≤ ±),
// ligatures (fi fl), box-drawing (┌ ─ └), and extended Latin.
// Without this, missing glyphs render as blanks or apostrophes.
Font.register({
  family: "DejaVuSansFallback",
  src: "https://cdn.jsdelivr.net/npm/dejavu-fonts-ttf@2.37.3/ttf/DejaVuSans.ttf",
  fontStyle: "normal",
  fontWeight: "normal",
  // @ts-expect-error — `fallback` is supported at runtime but missing from types
  fallback: true,
});

for (const font of Object.values(PDF_FONTS)) {
  if (font.registration) {
    Font.register(font.registration);
  }
  if (font.mono?.src) {
    Font.register({ family: font.mono.family, src: font.mono.src });
  }
}

export interface PDFDocumentProps {
  markdown: string;
  settings: PDFSettings;
  metadata: PDFMetadata;
}

function todayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

export const PDFDocument = ({ markdown, settings, metadata }: PDFDocumentProps) => {
  const coverConfig = settings.cover;
  const coverDate = coverConfig.showDate
    ? (coverConfig.customDate || todayIso())
    : undefined;
  const coverAuthor = coverConfig.showAuthor ? settings.author || undefined : undefined;

  const coverData: CoverData | null = coverConfig.enabled
    ? {
        title: settings.title,
        subtitle: settings.subject || undefined,
        author: coverAuthor,
        date: coverDate,
        accent: coverConfig.accentColor,
        layout: coverConfig.layout,
      }
    : null;

  const tokens = parseMarkdown(markdown);
  const hasPageBreaks = tokens.some((token: Token) => token.type === "hr" && token.raw?.trim() === "~~~");
  const leadingPagesOffset = coverData ? 1 : 0;

  return (
    <Document
      title={settings.title}
      author={metadata?.author}
      subject={metadata?.subject}
      creator="Markdown PDF Converter"
      producer="Markdown PDF Converter"
      creationDate={new Date()}
      modificationDate={new Date()}
      pageLayout="oneColumn"
    >
      {coverData && <PDFCoverPage cover={coverData} fontFamily={settings.fontFamily} />}
      <PDFDocumentContent
        tokens={tokens}
        enablePageBreaks={hasPageBreaks}
        settings={settings}
        leadingPagesOffset={leadingPagesOffset}
      />
    </Document>
  );
};
