import { Page, Text, View } from "@react-pdf/renderer";
import type { Token } from "marked";
import type { Style } from "@react-pdf/types";
import PDFRenderer from "@/lib/pdf-renderer";
import PDFParser from "@/lib/pdf-parser";
import { PDF_FONTS, PDF_THEME, SYNTAX_THEME } from "@/constants/pdf";
import type { PaginationSettings, PDFFontFamily, PDFSettings, PDFThemeStyle } from "@/types/pdf";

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

function formatPageNumber(
  pageNumber: number,
  totalPages: number,
  format: PaginationSettings["format"],
  offset: number,
): string | null {
  const adjustedNumber = pageNumber - offset;
  const adjustedTotal = totalPages - offset;
  if (adjustedNumber < 1) return null;
  switch (format) {
    case "number":
      return `${adjustedNumber}`;
    case "x-of-n":
      return `${adjustedNumber} / ${adjustedTotal}`;
    case "page-x":
      return `Page ${adjustedNumber}`;
    case "page-x-of-n":
      return `Page ${adjustedNumber} of ${adjustedTotal}`;
  }
}

const paginationBaseStyle: Style = {
  position: "absolute",
  bottom: 20,
  left: 40,
  right: 40,
  fontSize: 9,
  color: "#94a3b8",
};

interface PageNumberProps {
  pagination: PaginationSettings;
  fontFamily: string;
  /** How many leading pages (cover) to skip from the displayed numbering. */
  skip: number;
}

const PageNumber = ({ pagination, fontFamily, skip }: PageNumberProps) => {
  const offset = pagination.countCover ? 0 : skip;
  const align: Style["textAlign"] =
    pagination.position === "left" ? "left" : pagination.position === "right" ? "right" : "center";

  return (
    <Text
      fixed
      style={{ ...paginationBaseStyle, fontFamily, textAlign: align }}
      render={({ pageNumber, totalPages }) =>
        formatPageNumber(pageNumber, totalPages, pagination.format, offset) ?? ""
      }
    />
  );
};

interface PDFDocumentContentProps {
  tokens: Token[];
  enablePageBreaks?: boolean;
  settings?: PDFSettings;
  /** Number of pages rendered before the content (e.g. cover). Used by pagination. */
  leadingPagesOffset?: number;
}

export const PDFDocumentContent = ({
  tokens,
  enablePageBreaks = true,
  settings,
  leadingPagesOffset = 0,
}: PDFDocumentContentProps) => {
  const fontFamily = settings?.fontFamily || "Geist";
  const styles = applyFontFamily(PDF_THEME, fontFamily);
  const renderer = new PDFRenderer({ styles, bookmark: settings?.bookmark, syntaxTheme: SYNTAX_THEME });
  const parser = new PDFParser({ renderer });
  const pagination = settings?.pagination;
  const showPagination = pagination?.enabled === true;

  if (!enablePageBreaks) {
    return (
      <Page size="A4" wrap style={styles.page}>
        <View>{parser.parse(tokens)}</View>
        {showPagination && pagination && (
          <PageNumber pagination={pagination} fontFamily={fontFamily} skip={leadingPagesOffset} />
        )}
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
          {showPagination && pagination && (
            <PageNumber pagination={pagination} fontFamily={fontFamily} skip={leadingPagesOffset} />
          )}
        </Page>
      ))}
    </>
  );
};
