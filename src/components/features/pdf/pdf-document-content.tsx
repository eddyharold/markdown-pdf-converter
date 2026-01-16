import { Page, View } from "@react-pdf/renderer";
import type { Token } from "marked";
import PDFRenderer from "@/lib/pdf-renderer";
import PDFParser from "@/lib/pdf-parser";
import type { BookmarkSettings, PDFThemeStyle } from "@/types/pdf";

interface PDFDocumentContentProps {
  tokens: Token[];
  styles: PDFThemeStyle;
  enablePageBreaks?: boolean;
  bookmark?: BookmarkSettings;
}

export const PDFDocumentContent = ({ tokens, styles, enablePageBreaks = true, bookmark }: PDFDocumentContentProps) => {
  const renderer = new PDFRenderer({ styles, bookmark });
  const parser = new PDFParser({ renderer });

  if (!enablePageBreaks) {
    return (
      <Page size="A4" wrap style={styles.page}>
        <View>{parser.parse(tokens)}</View>
      </Page>
    );
  }

  const pages: Token[][] = [];
  let currentPageTokens: Token[] = [];

  tokens.forEach((token) => {
    if (token.type === "hr" && token.raw?.trim() === "~~~") {
      if (currentPageTokens.length > 0) {
        pages.push(currentPageTokens);
        currentPageTokens = [];
      }
    } else {
      currentPageTokens.push(token);
    }
  });

  if (currentPageTokens.length > 0) {
    pages.push(currentPageTokens);
  }

  return (
    <>
      {pages.map((pageTokens, index) => (
        <Page key={`page-${index}`} wrap size="A4" style={styles.page}>
          {parser.parse(pageTokens)}
        </Page>
      ))}
    </>
  );
};
