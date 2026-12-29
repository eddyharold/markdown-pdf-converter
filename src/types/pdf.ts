export type HeadingLevel = 1 | 2 | 3 | 4 | 5 | 6;

export type PDFFontFamily =
  | "Roboto"
  | "Inter"
  | "OpenSans"
  | "IBMPlexSans"
  | "Nunito"
  | "Poppins"
  | "Geist"
  | "Helvetica"
  | "Lora"
  | "Merriweather"
  | "SourceSerif"
  | "EBGaramond"
  | "PlayfairDisplay"
  | "Times-Roman";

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
  countCover: boolean;
}

export type DocumentStyleId =
  | "report"
  | "modern"
  | "editorial"
  | "academic"
  | "book"
  | "resume"
  | "tech"
  | "friendly"
  | "minimal";

export type TextSize = "small" | "normal" | "large";
export type Spacing = "compact" | "normal" | "relaxed";
export type Margins = "narrow" | "normal" | "wide";
export type PaperSize = "a4" | "letter";
export type Orientation = "portrait" | "landscape";
export type CodeTheme = "dark" | "light";

export type TocDepth = 1 | 2 | 3;

export interface TocSettings {
  enabled: boolean;
  depth: TocDepth;
}

export interface PDFSettings {
  fileName: string;
  title: string;
  author: string;
  subject: string;
  fontFamily: PDFFontFamily;
  style: DocumentStyleId;
  headingFont: PDFFontFamily | "";
  accentColor: string;
  textSize: TextSize;
  spacing: Spacing;
  margins: Margins;
  paperSize: PaperSize;
  orientation: Orientation;
  justify: boolean;
  codeTheme: CodeTheme;
  cover: CoverSettings;
  pagination: PaginationSettings;
  toc: TocSettings;
  header: string;
  footer: string;
}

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
