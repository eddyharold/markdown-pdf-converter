import { Document, Font } from "@react-pdf/renderer";
import type { Token } from "marked";
import { accentOf } from "@/lib/document-style";
import { pagePoints } from "@/lib/pdf-page";
import { bindPunctuation } from "@/lib/typography";
import { parseMarkdown } from "@/lib/utils";
import { PDFDocumentContent } from "./pdf-document-content";
import { PDFCoverPage, type CoverData } from "./pdf-cover-page";
import { PDF_FONTS } from "@/constants/pdf";
import { GLYPH_FALLBACK_FONT, needsGlyphFallback, withGlyphFallback } from "@/lib/pdf-fonts";
import type { ImageSizes } from "@/lib/pdf-images";
import type { PDFSettings, PDFMetadata } from "@/types/pdf";

Font.registerEmojiSource({
  format: "png",
  url: "https://cdnjs.cloudflare.com/ajax/libs/twemoji/14.0.2/72x72/",
});

const DEJAVU_URL = "https://cdn.jsdelivr.net/npm/dejavu-fonts-ttf@2.37.3/ttf";

// react-pdf throws when a family has no source for the requested style, so
// every family needs an italic one.
Font.register({
  family: "DejaVuMono",
  fonts: [{ src: `${DEJAVU_URL}/DejaVuSansMono.ttf` }, { src: `${DEJAVU_URL}/DejaVuSansMono-Oblique.ttf`, fontStyle: "italic" }],
});

// Used as a glyph fallback, see `withGlyphFallback`.
Font.register({
  family: GLYPH_FALLBACK_FONT,
  fonts: [{ src: `${DEJAVU_URL}/DejaVuSans.ttf` }, { src: `${DEJAVU_URL}/DejaVuSans.ttf`, fontStyle: "italic" }],
});

for (const font of Object.values(PDF_FONTS)) {
  if (font.registration) {
    Font.register(font.registration);
  }
  if (font.mono?.src) {
    Font.register({
      family: font.mono.family,
      fonts: [{ src: font.mono.src }, { src: font.mono.italicSrc ?? font.mono.src, fontStyle: "italic" }],
    });
  }
}

export interface PDFDocumentProps {
  markdown: string;
  settings: PDFSettings;
  metadata: PDFMetadata;
  /** Images missing from this map are shown as unavailable. */
  imageSizes?: ImageSizes;
}

function todayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

export const PDFDocument = ({ markdown, settings, metadata, imageSizes }: PDFDocumentProps) => {
  const coverConfig = settings.cover;
  const coverDate = coverConfig.showDate
    ? (coverConfig.customDate || todayIso())
    : undefined;
  const coverAuthor = coverConfig.showAuthor ? settings.author || undefined : undefined;

  const coverData: CoverData | null = coverConfig.enabled
    ? {
        title: bindPunctuation(settings.title),
        subtitle: settings.subject ? bindPunctuation(settings.subject) : undefined,
        author: coverAuthor,
        date: coverDate,
        accent: coverConfig.accentColor || accentOf(settings),
        layout: coverConfig.layout,
      }
    : null;

  const tokens = parseMarkdown(markdown);
  const hasPageBreaks = tokens.some((token: Token) => token.type === "pageBreak");
  const leadingPagesOffset = coverData ? 1 : 0;
  const coverText = coverData ? [coverData.title, coverData.subtitle, coverData.author, coverData.date].join(" ") : "";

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
      {coverData && (
        <PDFCoverPage
          cover={coverData}
          size={pagePoints(settings)}
          fontFamily={withGlyphFallback(settings.fontFamily, needsGlyphFallback(coverText))}
          titleFontFamily={withGlyphFallback(settings.headingFont || settings.fontFamily, needsGlyphFallback(coverText))}
        />
      )}
      <PDFDocumentContent
        tokens={tokens}
        enablePageBreaks={hasPageBreaks}
        settings={settings}
        leadingPagesOffset={leadingPagesOffset}
        glyphFallback={needsGlyphFallback(markdown)}
        imageSizes={imageSizes}
      />
    </Document>
  );
};
