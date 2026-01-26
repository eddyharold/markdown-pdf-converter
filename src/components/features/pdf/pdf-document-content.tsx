import { Page, View } from "@react-pdf/renderer";
import type { Token } from "marked";
import PDFRenderer from "@/lib/pdf-renderer";
import PDFParser from "@/lib/pdf-parser";
import { PDF_THEME, SYNTAX_THEME } from "@/constants/pdf";
import type { PDFSettings } from "@/types/pdf";

interface PDFDocumentContentProps {
  tokens: Token[];
  enablePageBreaks?: boolean;
  settings?: PDFSettings;
}

export const PDFDocumentContent = ({ tokens, enablePageBreaks = true, settings }: PDFDocumentContentProps) => {
  const themeStyles = PDF_THEME[settings?.theme || "modern"];

  const renderer = new PDFRenderer({ styles: themeStyles, bookmark: settings?.bookmark, syntaxTheme: SYNTAX_THEME });
  const parser = new PDFParser({ renderer });

  if (!enablePageBreaks) {
    return (
      <Page size="A4" wrap style={themeStyles.page}>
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
        <Page key={`page-${index}`} wrap size="A4" style={themeStyles.page}>
          {parser.parse(pageTokens)}
        </Page>
      ))}
    </>
  );
};
