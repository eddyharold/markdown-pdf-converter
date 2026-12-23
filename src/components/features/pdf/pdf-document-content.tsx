import { Page, Text, View } from "@react-pdf/renderer";
import type { Token } from "marked";
import type { Style } from "@react-pdf/types";
import PDFRenderer from "@/lib/pdf-renderer";
import PDFParser from "@/lib/pdf-parser";
import { withGlyphFallback } from "@/lib/pdf-fonts";
import { MARGINS } from "@/constants/document-styles";
import { LIGHT_SYNTAX_THEME, PDF_FONTS, SYNTAX_THEME } from "@/constants/pdf";
import { styledTheme } from "@/lib/document-style";
import { collectHeadingAnchors } from "@/lib/pdf-anchors";
import { pagePoints } from "@/lib/pdf-page";
import type { ImageSizes } from "@/lib/pdf-images";
import type { PaginationSettings, PDFSettings, PDFThemeStyle } from "@/types/pdf";

const HEADING_KEYS = ["h1", "h2", "h3", "h4", "h5", "h6"] as const;
const FONT_OVERRIDE_KEYS = [
  "page",
  "strong",
  "em",
  "tableHeaderRow",
  "tableHeaderCell",
  "tableBodyCell",
] as const;
const MONO_OVERRIDE_KEYS = ["code", "inlineMath", "blockMathText"] as const;
const CODE_BLOCK_KEYS = ["codeBlock", "codeText", "checkbox"] as const;

function applyFontFamily(
  theme: PDFThemeStyle,
  { fontFamily, headingFont }: PDFSettings,
  glyphFallback: boolean,
): PDFThemeStyle {
  const bodyFamily = withGlyphFallback(fontFamily, glyphFallback);
  const overrides: PDFThemeStyle = {};
  for (const key of FONT_OVERRIDE_KEYS) {
    if (theme[key]) {
      overrides[key] = { ...(theme[key] as Style), fontFamily: bodyFamily };
    }
  }
  const headingFamily = withGlyphFallback(headingFont || fontFamily, glyphFallback);
  for (const key of HEADING_KEYS) {
    if (theme[key]) {
      overrides[key] = { ...(theme[key] as Style), fontFamily: headingFamily };
    }
  }
  const monoFamily = withGlyphFallback(
    PDF_FONTS[fontFamily]?.mono?.family || "DejaVuMono",
    glyphFallback,
    "DejaVuMono",
  );
  for (const key of MONO_OVERRIDE_KEYS) {
    if (theme[key]) {
      overrides[key] = { ...(theme[key] as Style), ...(overrides[key] as Style), fontFamily: monoFamily };
    }
  }
  // Code blocks and checkboxes always use DejaVuMono for full Unicode coverage (box-drawing, arrows, etc.)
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

// Anchored with `top`: react-pdf does not draw a dynamic <Text> anchored with
// `bottom` when the page sets a lineHeight.
const paginationBaseStyle: Style = {
  position: "absolute",
  fontSize: 9,
  color: "#94a3b8",
};

interface PageNumberProps {
  pagination: PaginationSettings;
  fontFamily: string;
  /** How many leading pages (cover) to skip from the displayed numbering. */
  skip: number;
  /** Left and right page margin. */
  margin: number;
  pageHeight: number;
}

const PageNumber = ({ pagination, fontFamily, skip, margin, pageHeight }: PageNumberProps) => {
  const offset = pagination.countCover ? 0 : skip;
  const align: Style["textAlign"] =
    pagination.position === "left" ? "left" : pagination.position === "right" ? "right" : "center";

  return (
    <Text
      fixed
      style={{ ...paginationBaseStyle, top: pageHeight - 32, left: margin, right: margin, fontFamily, textAlign: align }}
      render={({ pageNumber, totalPages }) =>
        formatPageNumber(pageNumber, totalPages, pagination.format, offset) ?? ""
      }
    />
  );
};

interface PDFDocumentContentProps {
  tokens: Token[];
  enablePageBreaks?: boolean;
  settings: PDFSettings;
  /** Number of pages rendered before the content (e.g. cover). Used by pagination. */
  leadingPagesOffset?: number;
  /** Add a fallback font for glyphs the selected font lacks. */
  glyphFallback?: boolean;
  imageSizes?: ImageSizes;
}

export const PDFDocumentContent = ({
  tokens,
  enablePageBreaks = true,
  settings,
  leadingPagesOffset = 0,
  glyphFallback = false,
  imageSizes,
}: PDFDocumentContentProps) => {
  const { fontFamily } = settings;
  const styles = applyFontFamily(styledTheme(settings), settings, glyphFallback);
  const syntaxTheme = settings.codeTheme === "light" ? LIGHT_SYNTAX_THEME : SYNTAX_THEME;
  const margin = MARGINS[settings.margins].points;
  const size = pagePoints(settings);
  const [, pageHeight] = size;
  const anchors = collectHeadingAnchors(tokens);
  const renderer = new PDFRenderer({
    styles,
    bookmark: settings.bookmark,
    syntaxTheme,
    imageSizes,
    anchors: anchors.bySlug,
    // Leaves room for the margins and a caption on a full page
    maxImageHeight: Math.min(pageHeight - 142, pageHeight - 2 * margin - 50),
  });
  const parser = new PDFParser({ renderer, headingIds: anchors.byHeading });
  const { pagination } = settings;
  const showPagination = pagination?.enabled === true;

  if (!enablePageBreaks) {
    return (
      <Page size={size} wrap style={styles.page}>
        <View>{parser.parse(tokens)}</View>
        {showPagination && pagination && (
          <PageNumber
            pagination={pagination}
            fontFamily={fontFamily}
            skip={leadingPagesOffset}
            margin={margin}
            pageHeight={pageHeight}
          />
        )}
      </Page>
    );
  }

  const pages: Token[][] = [];
  let currentPageTokens: Token[] = [];

  tokens.forEach((token) => {
    if (token.type === "pageBreak") {
      if (currentPageTokens.length > 0) {
        pages.push(currentPageTokens);
        currentPageTokens = [];
      }
    } else {
      currentPageTokens.push(token);
    }
  });

  if (currentPageTokens.length > 0 || pages.length === 0) {
    pages.push(currentPageTokens);
  }

  return (
    <>
      {pages.map((pageTokens, index) => (
        <Page key={`page-${index}`} wrap size={size} style={styles.page}>
          {parser.parse(pageTokens)}
          {showPagination && pagination && (
            <PageNumber
              pagination={pagination}
              fontFamily={fontFamily}
              skip={leadingPagesOffset}
              margin={margin}
              pageHeight={pageHeight}
            />
          )}
        </Page>
      ))}
    </>
  );
};
