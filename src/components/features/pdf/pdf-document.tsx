import { Document, Font } from "@react-pdf/renderer";
import type { Token } from "marked";
import wordHyphenation from "@/lib/hyphenation";
import { parseMarkdown } from "@/lib/utils";
import { PDFDocumentContent } from "./pdf-document-content";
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

export const PDFDocument = ({ markdown, settings, metadata }: PDFDocumentProps) => {
  const tokens = parseMarkdown(markdown);
  const hasPageBreaks = tokens.some((token: Token) => token.type === "hr" && token.raw?.trim() === "~~~");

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
      <PDFDocumentContent tokens={tokens} enablePageBreaks={hasPageBreaks} settings={settings} />
    </Document>
  );
};
