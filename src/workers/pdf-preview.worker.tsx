import "./worker-polyfills";

import * as Comlink from "comlink";
import { renderPDF } from "@/lib/render-pdf";
import type { PDFDocumentProps } from "@/components/features/pdf/pdf-document";

const pdfPreviewWorker = {
  async renderToUrl({ markdown, settings, metadata }: PDFDocumentProps): Promise<string> {
    console.log("Rendering PDF preview...");

    const blob = await renderPDF({ markdown, settings, metadata });
    return URL.createObjectURL(blob);
  },
};

export type PDFPreviewWorker = typeof pdfPreviewWorker;

Comlink.expose(pdfPreviewWorker);
