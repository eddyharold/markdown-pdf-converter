import type { Style } from "@react-pdf/types";

export type HeadingLevel = 1 | 2 | 3 | 4 | 5 | 6;

export type PDFFontFamily = "Helvetica" | "Times-Roman" | "Geist" | "OpenSans" | "Roboto" | "Lora" | "Merriweather";

export interface BookmarkSettings {
  enabled: boolean;
  levels: HeadingLevel[];
}

export interface PDFSettings {
  fileName: string;
  title: string;
  author: string;
  subject: string;
  fontFamily: PDFFontFamily;
  bookmark: BookmarkSettings;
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
