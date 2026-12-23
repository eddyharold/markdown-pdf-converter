import type { CodeTheme, DocumentStyleId, Margins, Orientation, PaperSize, PDFFontFamily, PDFSettings, Spacing, TextSize } from "@/types/pdf";

/** Sizes and spacing are in points. */
export interface HeadingStyle {
  size: number;
  marginTop: number;
  marginBottom: number;
  weight?: 400 | 700;
  centered?: boolean;
  uppercase?: boolean;
  /** Written in the accent colour rather than near-black. */
  accented?: boolean;
  /** A line in the accent colour under the heading. */
  rule?: boolean;
}

interface DocumentStyle {
  label: string;
  // The look: applied when the style is picked, the settings can change it afterwards
  font: PDFFontFamily;
  headingFont?: PDFFontFamily;
  justify?: boolean;
  codeTheme?: CodeTheme;
  // The rules: see `lib/document-style.ts`
  accent: string;
  size: number;
  lineHeight: number;
  paragraphSpacing: number;
  /** Left out: the headings of `print.css` and `PDF_THEME`. */
  headings?: { h1: HeadingStyle; h2: HeadingStyle; h3: HeadingStyle };
  tableHeader?: string;
}

export const DOCUMENT_STYLES: Record<DocumentStyleId, DocumentStyle> = {
  report: { label: "Report", font: "Roboto", accent: "#3b82f6", size: 11, lineHeight: 1.5, paragraphSpacing: 8 },
  modern: {
    label: "Modern",
    font: "Inter",
    headingFont: "Poppins",
    codeTheme: "dark",
    accent: "#7c3aed",
    size: 10.5,
    lineHeight: 1.55,
    paragraphSpacing: 9,
    headings: {
      h1: { size: 26, marginTop: 0, marginBottom: 14 },
      h2: { size: 15, marginTop: 22, marginBottom: 8, accented: true },
      h3: { size: 12, marginTop: 14, marginBottom: 6 },
    },
    tableHeader: "#f5f3ff",
  },
  editorial: {
    label: "Editorial",
    font: "SourceSerif",
    headingFont: "PlayfairDisplay",
    codeTheme: "light",
    accent: "#9f1239",
    size: 11,
    lineHeight: 1.55,
    paragraphSpacing: 9,
    headings: {
      h1: { size: 30, marginTop: 0, marginBottom: 16, rule: true },
      h2: { size: 17, marginTop: 22, marginBottom: 8, accented: true },
      h3: { size: 12.5, marginTop: 14, marginBottom: 6 },
    },
    tableHeader: "#fff1f2",
  },
  academic: {
    label: "Academic",
    font: "Lora",
    justify: true,
    codeTheme: "light",
    accent: "#1e3a8a",
    size: 10.5,
    lineHeight: 1.6,
    paragraphSpacing: 8,
    headings: {
      h1: { size: 19, marginTop: 0, marginBottom: 18, centered: true },
      h2: { size: 13, marginTop: 18, marginBottom: 8 },
      h3: { size: 11.5, marginTop: 12, marginBottom: 6 },
    },
    tableHeader: "#ffffff",
  },
  book: {
    label: "Book",
    font: "EBGaramond",
    justify: true,
    codeTheme: "light",
    accent: "#7c2d12",
    size: 12,
    lineHeight: 1.5,
    paragraphSpacing: 6,
    headings: {
      h1: { size: 28, marginTop: 24, marginBottom: 24, centered: true, weight: 400 },
      h2: { size: 17, marginTop: 24, marginBottom: 10, centered: true, weight: 400, uppercase: true },
      h3: { size: 13, marginTop: 14, marginBottom: 6, accented: true },
    },
    tableHeader: "#ffffff",
  },
  resume: {
    label: "Résumé",
    font: "Roboto",
    codeTheme: "light",
    accent: "#0f766e",
    size: 10,
    lineHeight: 1.35,
    paragraphSpacing: 5,
    headings: {
      h1: { size: 24, marginTop: 0, marginBottom: 6, accented: true },
      h2: { size: 11, marginTop: 14, marginBottom: 6, accented: true, uppercase: true, rule: true },
      h3: { size: 10.5, marginTop: 8, marginBottom: 3 },
    },
    tableHeader: "#f0fdfa",
  },
  tech: {
    label: "Tech",
    font: "IBMPlexSans",
    codeTheme: "dark",
    accent: "#0369a1",
    size: 10.5,
    lineHeight: 1.5,
    paragraphSpacing: 8,
    headings: {
      h1: { size: 22, marginTop: 0, marginBottom: 14, rule: true },
      h2: { size: 14, marginTop: 18, marginBottom: 8, accented: true },
      h3: { size: 11.5, marginTop: 12, marginBottom: 6, uppercase: true },
    },
    tableHeader: "#f0f9ff",
  },
  friendly: {
    label: "Friendly",
    font: "Nunito",
    codeTheme: "dark",
    accent: "#c2410c",
    size: 11,
    lineHeight: 1.6,
    paragraphSpacing: 9,
    headings: {
      h1: { size: 26, marginTop: 0, marginBottom: 12, accented: true },
      h2: { size: 15, marginTop: 20, marginBottom: 8 },
      h3: { size: 12, marginTop: 14, marginBottom: 6, accented: true },
    },
    tableHeader: "#fff7ed",
  },
  minimal: {
    label: "Minimal",
    font: "OpenSans",
    codeTheme: "light",
    accent: "#374151",
    size: 10.5,
    lineHeight: 1.65,
    paragraphSpacing: 10,
    headings: {
      h1: { size: 24, marginTop: 0, marginBottom: 16, weight: 400 },
      h2: { size: 14, marginTop: 22, marginBottom: 8, weight: 400 },
      h3: { size: 11, marginTop: 14, marginBottom: 6 },
    },
    tableHeader: "#ffffff",
  },
};

/** The settings that picking a style replaces. Size, spacing and margins are kept. */
export function styleLook(id: DocumentStyleId) {
  const { font, headingFont, justify, codeTheme } = DOCUMENT_STYLES[id];
  return {
    style: id,
    fontFamily: font,
    headingFont: headingFont ?? "",
    justify: justify ?? false,
    codeTheme: codeTheme ?? "dark",
    accentColor: "",
  } satisfies Partial<PDFSettings>;
}

export const TEXT_SIZES: Record<TextSize, { label: string; scale: number }> = {
  small: { label: "Small", scale: 0.9 },
  normal: { label: "Normal", scale: 1 },
  large: { label: "Large", scale: 1.15 },
};

export const SPACINGS: Record<Spacing, { label: string; lineHeightChange: number }> = {
  compact: { label: "Compact", lineHeightChange: -0.15 },
  normal: { label: "Normal", lineHeightChange: 0 },
  relaxed: { label: "Relaxed", lineHeightChange: 0.25 },
};

/** `x` and `y` in millimetres for the printed page, `points` for react-pdf. */
export const MARGINS: Record<Margins, { label: string; x: number; y: number; points: number }> = {
  narrow: { label: "Narrow", x: 10, y: 12, points: 28 },
  normal: { label: "Normal", x: 15, y: 18, points: 40 },
  wide: { label: "Wide", x: 24, y: 25, points: 64 },
};

/** Portrait, in millimetres. `css` is the name `@page` knows the size by. */
export const PAPER_SIZES: Record<PaperSize, { label: string; css: string; width: number; height: number }> = {
  a4: { label: "A4", css: "A4", width: 210, height: 297 },
  letter: { label: "US Letter", css: "letter", width: 215.9, height: 279.4 },
};

export const ORIENTATIONS: Record<Orientation, { label: string }> = {
  portrait: { label: "Portrait" },
  landscape: { label: "Landscape" },
};

/** The page as it is turned, in millimetres. */
export function pageSize({ paperSize, orientation }: Pick<PDFSettings, "paperSize" | "orientation">) {
  const { width, height } = PAPER_SIZES[paperSize];
  return orientation === "landscape" ? { width: height, height: width } : { width, height };
}

export const CODE_THEMES: Record<CodeTheme, { label: string; background: string; color: string; border?: string }> = {
  dark: { label: "Dark", background: "#1e293b", color: "#e2e8f0" },
  light: { label: "Light", background: "#f6f8fa", color: "#24292f", border: "#d8dee4" },
};

export const ACCENT_COLORS = ["#3b82f6", "#7c3aed", "#db2777", "#dc2626", "#c2410c", "#15803d", "#0f766e", "#111827"];
