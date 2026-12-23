import type { Style } from "@react-pdf/types";
import {
  CODE_THEMES,
  DOCUMENT_STYLES,
  MARGINS,
  SPACINGS,
  TEXT_SIZES,
  type HeadingStyle,
} from "@/constants/document-styles";
import { PDF_THEME } from "@/constants/pdf";
import type { PDFSettings, PDFThemeStyle } from "@/types/pdf";

const HEADING_COLOR = "#111827";
/** Sizes of the headings in `print.css` and `PDF_THEME`, for styles without their own. */
const BASE_SIZES = { h1: 20, h2: 14, h3: 12, h4: 12, h5: 11, h6: 10 };
const CODE_BLOCK_SIZE = 9;
const INLINE_CODE_SIZE = 9.5;
/** react-pdf draws the page number inside the bottom margin, which must leave room for it. */
const PAGE_NUMBER_SPACE = 40;

const round = (value: number) => Math.round(value * 100) / 100;

export const accentOf = (settings: PDFSettings) => settings.accentColor || DOCUMENT_STYLES[settings.style].accent;

/** The chosen style with the adjustments made in the settings. */
function resolve(settings: PDFSettings) {
  const style = DOCUMENT_STYLES[settings.style];
  const { scale } = TEXT_SIZES[settings.textSize];
  const scaled = (size: number) => round(size * scale);
  const size = scaled(style.size);
  const heading = (level: "h1" | "h2" | "h3") => {
    const rules = style.headings?.[level];
    return rules && { ...rules, size: scaled(rules.size) };
  };
  // With its own headings, a style keeps the smaller levels at the size of the text
  const smallSize = (level: "h4" | "h5" | "h6") => (style.headings ? size : scaled(BASE_SIZES[level]));

  return {
    ...style,
    size,
    lineHeight: round(style.lineHeight + SPACINGS[settings.spacing].lineHeightChange),
    accent: accentOf(settings),
    code: CODE_THEMES[settings.codeTheme],
    codeBlockSize: scaled(CODE_BLOCK_SIZE),
    inlineCodeSize: scaled(INLINE_CODE_SIZE),
    h1: heading("h1"),
    h2: heading("h2"),
    h3: heading("h3"),
    sizes: {
      h1: heading("h1")?.size ?? scaled(BASE_SIZES.h1),
      h2: heading("h2")?.size ?? scaled(BASE_SIZES.h2),
      h3: heading("h3")?.size ?? scaled(BASE_SIZES.h3),
      h4: smallSize("h4"),
      h5: smallSize("h5"),
      h6: smallSize("h6"),
    },
  };
}

function headingCss(selector: string, size: number, accent: string, rules?: HeadingStyle) {
  if (!rules) return `${selector} { font-size: ${size}pt; }`;

  const { marginTop, marginBottom, weight = 700, centered, uppercase, accented, rule } = rules;
  const declarations = [
    `font-size: ${size}pt`,
    `margin: ${marginTop}pt 0 ${marginBottom}pt`,
    `color: ${accented ? accent : HEADING_COLOR}`,
    `font-weight: ${weight}`,
    centered && "text-align: center",
    uppercase && "text-transform: uppercase; letter-spacing: 0.5pt",
    rule && `border-bottom: 0.75pt solid ${accent}; padding-bottom: 3pt`,
  ];
  return `${selector} { ${declarations.filter(Boolean).join("; ")}; }`;
}

/** For "Save as PDF" and the preview: goes after `print.css`. */
export function styleCss(settings: PDFSettings): string {
  const { size, lineHeight, paragraphSpacing, accent, code, codeBlockSize, h1, h2, h3, sizes, tableHeader } =
    resolve(settings);

  return [
    `body { font-size: ${size}pt; line-height: ${lineHeight}; }`,
    `p { margin-bottom: ${paragraphSpacing}pt; }`,
    settings.justify ? "p, li { text-align: justify; }" : "",
    // `:where` adds no weight, so the rule for the first element of the page still applies.
    // The cover and the footnotes keep their own headings.
    headingCss("h1:not(:where(.cover h1))", sizes.h1, accent, h1),
    headingCss("h2:not(:where(.footnotes h2))", sizes.h2, accent, h2),
    headingCss("h3", sizes.h3, accent, h3),
    `h4 { font-size: ${sizes.h4}pt; }\nh5 { font-size: ${sizes.h5}pt; }\nh6 { font-size: ${sizes.h6}pt; }`,
    `pre { font-size: ${codeBlockSize}pt; background: ${code.background}; color: ${code.color};${
      code.border ? ` border: 0.75pt solid ${code.border};` : ""
    } }`,
    `a { color: ${accent}; }`,
    `blockquote { border-left-color: ${accent}; }`,
    tableHeader ? `th { background: ${tableHeader}; }` : "",
  ].join("\n");
}

function headingTheme(size: number, accent: string, rules?: HeadingStyle): Style {
  if (!rules) return { fontSize: size };

  const { marginTop, marginBottom, weight = 700, centered, uppercase, accented, rule } = rules;
  return {
    fontSize: size,
    marginTop,
    marginBottom,
    color: accented ? accent : HEADING_COLOR,
    fontWeight: weight,
    textAlign: centered ? "center" : "left",
    textTransform: uppercase ? "uppercase" : "none",
    paddingBottom: rule ? 3 : 0,
    ...(rule && { borderBottomWidth: 0.75, borderBottomColor: accent }),
  };
}

/** `PDF_THEME` with the style applied, for "Quick download". */
export function styledTheme(settings: PDFSettings): PDFThemeStyle {
  const {
    size,
    lineHeight,
    paragraphSpacing,
    accent,
    code,
    codeBlockSize,
    inlineCodeSize,
    h1,
    h2,
    h3,
    sizes,
    tableHeader,
  } = resolve(settings);
  const margin = MARGINS[settings.margins].points;
  const body: Style = { fontSize: size, lineHeight };
  const copy: Style = { ...body, textAlign: settings.justify ? "justify" : "left" };
  const codeBlock: Style = { fontSize: codeBlockSize };

  const changes: PDFThemeStyle = {
    page: { ...body, padding: margin, paddingBottom: Math.max(margin, PAGE_NUMBER_SPACE) },
    paragraph: { ...copy, marginBottom: paragraphSpacing },
    listItemText: copy,
    h1: headingTheme(sizes.h1, accent, h1),
    h2: headingTheme(sizes.h2, accent, h2),
    h3: headingTheme(sizes.h3, accent, h3),
    h4: { fontSize: sizes.h4 },
    h5: { fontSize: sizes.h5 },
    h6: { fontSize: sizes.h6 },
    code: { fontSize: inlineCodeSize },
    codeBlock: {
      ...codeBlock,
      backgroundColor: code.background,
      color: code.color,
      ...(code.border && { borderWidth: 0.75, borderColor: code.border }),
    },
    codeText: codeBlock,
    link: { color: accent },
    blockquote: { borderLeftColor: accent },
    tableHeaderRow: tableHeader ? { backgroundColor: tableHeader } : {},
    tableHeaderCell: { fontSize: size },
    tableBodyCell: { fontSize: size },
  };

  return Object.fromEntries(
    Object.entries(PDF_THEME).map(([key, style]) => [key, { ...style, ...changes[key] } as Style]),
  );
}
