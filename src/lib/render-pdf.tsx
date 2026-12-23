import { Font, pdf } from "@react-pdf/renderer";
import { PDFDocument, type PDFDocumentProps } from "@/components/features/pdf/pdf-document";
import wordHyphenation from "./hyphenation";
import { loadImageSizes } from "./pdf-images";
import { detectLanguage } from "./typography";

export async function renderPDF({ markdown, settings, metadata }: PDFDocumentProps): Promise<Blob> {
  const imageSizes = await loadImageSizes(markdown);

  Font.registerHyphenationCallback(wordHyphenation(detectLanguage(markdown)));

  return pdf(
    <PDFDocument markdown={markdown} settings={settings} metadata={metadata} imageSizes={imageSizes} />,
  ).toBlob();
}
