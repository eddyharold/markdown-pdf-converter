import { Font, pdf } from "@react-pdf/renderer";
import { PDFDocument, type PDFDocumentProps } from "@/components/features/pdf/pdf-document";
import wordHyphenation from "./hyphenation";
import { loadImageSizes } from "./pdf-images";
import { detectLanguage } from "./typography";

/** Single entry point for preview (worker) and export (main thread), so both give the same PDF. */
export async function renderPDF({ markdown, settings, metadata }: PDFDocumentProps): Promise<Blob> {
  const imageSizes = await loadImageSizes(markdown);

  // Global in react-pdf, so set it for each document.
  Font.registerHyphenationCallback(wordHyphenation(detectLanguage(markdown)));

  return pdf(
    <PDFDocument markdown={markdown} settings={settings} metadata={metadata} imageSizes={imageSizes} />,
  ).toBlob();
}
