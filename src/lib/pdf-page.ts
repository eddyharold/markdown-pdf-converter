import { pageSize } from "@/constants/document-styles";
import type { PDFSettings } from "@/types/pdf";

/** The page as react-pdf takes it: width and height in points. */
export function pagePoints(settings: PDFSettings): [number, number] {
  const { width, height } = pageSize(settings);
  return [(width * 72) / 25.4, (height * 72) / 25.4];
}
