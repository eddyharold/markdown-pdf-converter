import { pageSize } from "@/constants/document-styles";
import type { PDFSettings } from "@/types/pdf";
import { buildPrintHtml } from "./build-print-html";

const FRAME_ID = "print-frame";
/** An image that never answers must not block printing. */
const LOAD_TIMEOUT_MS = 15_000;

/** Opens the browser's print dialog on the rendered document. */
export async function printDocument(markdown: string, settings: PDFSettings): Promise<void> {
  const html = await buildPrintHtml(markdown, settings);

  document.getElementById(FRAME_ID)?.remove();
  const frame = document.createElement("iframe");
  frame.id = FRAME_ID;
  frame.title = "Print view";
  frame.setAttribute("aria-hidden", "true");
  // No allow-scripts: the document is untrusted and needs none
  frame.setAttribute("sandbox", "allow-same-origin allow-modals");
  // Off-screen rather than display:none, so fonts and images load
  const { width, height } = pageSize(settings);
  frame.style.cssText = `position:fixed;left:-10000px;top:0;width:${width}mm;height:${height}mm;border:0;visibility:hidden`;

  await new Promise<void>((resolve) => {
    frame.onload = () => resolve();
    setTimeout(resolve, LOAD_TIMEOUT_MS);
    frame.srcdoc = html;
    document.body.append(frame);
  });

  const view = frame.contentWindow;
  if (!view) throw new Error("Print view could not be created");
  await Promise.race([view.document.fonts.ready, new Promise((resolve) => setTimeout(resolve, LOAD_TIMEOUT_MS))]);

  // Browsers suggest the page title as the PDF file name
  const pageTitle = document.title;
  document.title = view.document.title;
  view.addEventListener("afterprint", () => {
    document.title = pageTitle;
    setTimeout(() => frame.remove());
  });

  view.focus();
  view.print();
}
