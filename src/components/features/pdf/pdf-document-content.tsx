import { Page, View } from "@react-pdf/renderer";
import type { Token } from "marked";
import type { Style } from "@react-pdf/types";
import PDFRenderer from "@/lib/pdf-renderer";
import PDFParser from "@/lib/pdf-parser";
import { PDF_FONTS, PDF_THEME, SYNTAX_THEME } from "@/constants/pdf";
import type { PDFFontFamily, PDFSettings, PDFThemeStyle } from "@/types/pdf";

const FONT_OVERRIDE_KEYS = [
  "page",
  "h1",
  "h2",
  "h3",
  "h4",
  "strong",
  "em",
  "tableHeaderRow",
  "tableHeaderCell",
  "tableBodyCell",
] as const;
const MONO_OVERRIDE_KEYS = ["code", "checkbox", "inlineMath", "blockMathText"] as const;
const CODE_BLOCK_KEYS = ["codeBlock", "codeText"] as const;

function applyFontFamily(theme: PDFThemeStyle, fontFamily: PDFFontFamily): PDFThemeStyle {
  const overrides: PDFThemeStyle = {};
  for (const key of FONT_OVERRIDE_KEYS) {
    if (theme[key]) {
      overrides[key] = { ...(theme[key] as Style), fontFamily };
    }
  }
  const monoFamily = PDF_FONTS[fontFamily]?.mono?.family || "DejaVuMono";
  for (const key of MONO_OVERRIDE_KEYS) {
    if (theme[key]) {
      overrides[key] = { ...(theme[key] as Style), ...(overrides[key] as Style), fontFamily: monoFamily };
    }
  }
  // Code blocks always use DejaVuMono for full Unicode coverage (box-drawing, arrows, etc.)
  for (const key of CODE_BLOCK_KEYS) {
    if (theme[key]) {
      overrides[key] = { ...(theme[key] as Style), fontFamily: "DejaVuMono" };
    }
  }
  return { ...theme, ...overrides };
}

interface PDFDocumentContentProps {
  tokens: Token[];
  enablePageBreaks?: boolean;
  settings?: PDFSettings;
}

export const PDFDocumentContent = ({ tokens, enablePageBreaks = true, settings }: PDFDocumentContentProps) => {
  const fontFamily = settings?.fontFamily || "Geist";
  const styles = applyFontFamily(PDF_THEME, fontFamily);
  const renderer = new PDFRenderer({ styles, bookmark: settings?.bookmark, syntaxTheme: SYNTAX_THEME });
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
