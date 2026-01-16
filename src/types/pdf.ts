import type { Style } from "@react-pdf/types";

export type PDFThemeName = "modern" | "classic" | "minimal";

export type HeadingLevel = 1 | 2 | 3 | 4 | 5 | 6;

export interface BookmarkSettings {
  enabled: boolean;
  levels: HeadingLevel[];
}

export interface PDFSettings {
  fileName: string;
  title: string;
  author: string;
  subject: string;
  theme: PDFThemeName;
  bookmark: BookmarkSettings;
}

export interface PDFMetadata {
  author?: string;
  subject?: string;
}

export type PDFThemeStyle = Record<string, Style>;

export type PDFStyle = Record<PDFThemeName, PDFThemeStyle>;
