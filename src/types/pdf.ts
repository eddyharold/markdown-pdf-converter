import type { Style } from "@react-pdf/types";

export type HeadingLevel = 1 | 2 | 3 | 4 | 5 | 6;

export type PDFFontFamily = "Helvetica" | "Times-Roman" | "Geist" | "OpenSans" | "Roboto" | "Lora" | "Merriweather";

export interface BookmarkSettings {
  enabled: boolean;
  levels: HeadingLevel[];
}

export type CoverLayout = "minimal" | "centered";

export interface CoverSettings {
  enabled: boolean;
  layout: CoverLayout;
  accentColor: string;
  showAuthor: boolean;
  showDate: boolean;
  customDate: string;
}

export type PaginationFormat = "number" | "x-of-n" | "page-x" | "page-x-of-n";
export type PaginationPosition = "left" | "center" | "right";

export interface PaginationSettings {
  enabled: boolean;
  format: PaginationFormat;
  position: PaginationPosition;
  /** When true, the cover page is counted (and shown) in numbering. */
  countCover: boolean;
}

export interface PDFSettings {
  fileName: string;
  title: string;
  author: string;
  subject: string;
  fontFamily: PDFFontFamily;
  bookmark: BookmarkSettings;
  cover: CoverSettings;
  pagination: PaginationSettings;
}

export interface PDFMetadata {
  author?: string;
  subject?: string;
}

export type PDFThemeStyle = Record<string, Style>;

// Syntax highlighting token types
export type SyntaxTokenType =
  | "comment"
  | "keyword"
  | "string"
  | "number"
  | "function"
  | "operator"
  | "variable"
  | "punctuation"
  | "class-name"
  | "builtin"
  | "boolean"
  | "property"
  | "tag"
  | "attr-name"
  | "attr-value"
  | "selector"
  | "regex"
  | "important"
  | "shebang"
  | "shell-symbol"
  | "environment"
  | "default";

export type SyntaxTheme = Record<SyntaxTokenType, string>;
