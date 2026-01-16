import { Document, Font } from "@react-pdf/renderer";
import type { Token } from "marked";
import wordHyphenation from "@/lib/hyphenation";
import { parseMarkdown } from "@/lib/utils";
import { PDFDocumentContent } from "./pdf-document-content";
import { PDF_THEME } from "@/constants/pdf";
import type { PDFSettings, PDFMetadata } from "@/types/pdf";

Font.registerHyphenationCallback(wordHyphenation());

Font.register({
  family: "NotoSansMono",
  src: "https://cdn.jsdelivr.net/npm/dejavu-fonts-ttf@2.37.3/ttf/DejaVuSansMono.ttf",
});

Font.register({
  family: "NotoSans",
  fonts: [
    {
      src: "https://cdn.jsdelivr.net/npm/open-sans-all@0.1.3/fonts/open-sans-regular.ttf",
      fontWeight: 400,
    },
    {
      src: "https://cdn.jsdelivr.net/npm/open-sans-all@0.1.3/fonts/open-sans-italic.ttf",
      fontWeight: 400,
      fontStyle: "italic",
    },
    {
      src: "https://cdn.jsdelivr.net/npm/open-sans-all@0.1.3/fonts/open-sans-700.ttf",
      fontWeight: 700,
    },
  ],
});

interface PDFDocumentProps {
  markdown: string;
  settings: PDFSettings;
  metadata: PDFMetadata;
}

export const PDFDocument = ({ markdown, settings, metadata }: PDFDocumentProps) => {
  const tokens = parseMarkdown(markdown);
  const selectedStyles = PDF_THEME[settings.theme];

  const hasPageBreaks = tokens.some((token: Token) => token.type === "hr" && token.raw?.trim() === "~~~");

  const onRender = () => {
    console.log("PDF rendered");
  };

  return (
    <Document
      title={settings.title}
      onRender={onRender}
      author={metadata?.author}
      subject={metadata?.subject}
      creator="Markdown PDF Converter"
      producer="Markdown PDF Converter"
      creationDate={new Date()}
      modificationDate={new Date()}
    >
      <PDFDocumentContent tokens={tokens} styles={selectedStyles} enablePageBreaks={hasPageBreaks} bookmark={settings.bookmark} />
    </Document>
  );
};
