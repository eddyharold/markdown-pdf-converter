import "./worker-polyfills";

import * as Comlink from "comlink";
import { pdf } from "@react-pdf/renderer";
import { PDFDocument, type PDFDocumentProps } from "@/components/features/pdf/pdf-document";

const pdfPreviewWorker = {
  async renderToUrl({ markdown, settings, metadata }: PDFDocumentProps): Promise<string> {
    console.log("Rendering PDF preview...");

    const document = <PDFDocument markdown={markdown} settings={settings} metadata={metadata} />;

    const blob = await pdf(document).toBlob();
    return URL.createObjectURL(blob);
  },
};

export type PDFPreviewWorker = typeof pdfPreviewWorker;

Comlink.expose(pdfPreviewWorker);
