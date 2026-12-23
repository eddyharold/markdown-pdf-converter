import type { PDFFontFamily, PDFSettings, PDFThemeStyle, SyntaxTheme } from "@/types/pdf";

interface FontRegistration {
  family: string;
  fonts: { src: string; fontWeight: number; fontStyle?: "italic" | "normal" }[];
}

interface MonoFontRegistration {
  family: string;
  src: string;
  italicSrc?: string;
}

/** A font from the Fontsource CDN, in the three faces the PDF uses. */
function webFont(label: string, family: string, pkg: string) {
  const face = (name: string) => `https://cdn.jsdelivr.net/fontsource/fonts/${pkg}/latin-${name}.ttf`;
  return {
    label,
    registration: {
      family,
      fonts: [
        { src: face("400-normal"), fontWeight: 400 },
        { src: face("400-italic"), fontWeight: 400, fontStyle: "italic" as const },
        { src: face("700-normal"), fontWeight: 700 },
      ],
    },
  };
}

// Keep versions pinned: `@latest` URLs can disappear, and one missing font fails the whole export.
export const PDF_FONTS: Record<
  PDFFontFamily,
  { label: string; registration?: FontRegistration; mono?: MonoFontRegistration }
> = {
  Roboto: {
    label: "Roboto",
    registration: {
      family: "Roboto",
      fonts: [
        { src: "https://cdn.jsdelivr.net/fontsource/fonts/roboto@5.3.1/latin-400-normal.ttf", fontWeight: 400 },
        {
          src: "https://cdn.jsdelivr.net/fontsource/fonts/roboto@5.3.1/latin-400-italic.ttf",
          fontWeight: 400,
          fontStyle: "italic",
        },
        { src: "https://cdn.jsdelivr.net/fontsource/fonts/roboto@5.3.1/latin-700-normal.ttf", fontWeight: 700 },
      ],
    },
  },
  Inter: webFont("Inter", "Inter", "inter@5.3.2"),
  OpenSans: {
    label: "Open Sans",
    registration: {
      family: "OpenSans",
      fonts: [
        { src: "https://cdn.jsdelivr.net/npm/open-sans-all@0.1.3/fonts/open-sans-regular.ttf", fontWeight: 400 },
        {
          src: "https://cdn.jsdelivr.net/npm/open-sans-all@0.1.3/fonts/open-sans-italic.ttf",
          fontWeight: 400,
          fontStyle: "italic",
        },
        { src: "https://cdn.jsdelivr.net/npm/open-sans-all@0.1.3/fonts/open-sans-700.ttf", fontWeight: 700 },
      ],
    },
  },
  IBMPlexSans: {
    ...webFont("IBM Plex Sans", "IBMPlexSans", "ibm-plex-sans@5.3.1"),
    mono: {
      family: "IBMPlexMono",
      src: "https://cdn.jsdelivr.net/fontsource/fonts/ibm-plex-mono@5.3.2/latin-400-normal.ttf",
      italicSrc: "https://cdn.jsdelivr.net/fontsource/fonts/ibm-plex-mono@5.3.2/latin-400-italic.ttf",
    },
  },
  Nunito: webFont("Nunito", "Nunito", "nunito@5.3.1"),
  Poppins: webFont("Poppins", "Poppins", "poppins@5.3.1"),
  Geist: {
    label: "Geist",
    registration: {
      family: "Geist",
      fonts: [
        { src: "https://cdn.jsdelivr.net/fontsource/fonts/geist-sans@5.2.5/latin-400-normal.ttf", fontWeight: 400 },
        {
          src: "https://cdn.jsdelivr.net/fontsource/fonts/geist@5.3.1/latin-400-italic.ttf",
          fontWeight: 400,
          fontStyle: "italic",
        },
        { src: "https://cdn.jsdelivr.net/fontsource/fonts/geist-sans@5.2.5/latin-700-normal.ttf", fontWeight: 700 },
      ],
    },
    mono: {
      family: "GeistMono",
      src: "https://cdn.jsdelivr.net/fontsource/fonts/geist-mono@5.3.1/latin-400-normal.ttf",
      italicSrc: "https://cdn.jsdelivr.net/fontsource/fonts/geist-mono@5.3.1/latin-400-italic.ttf",
    },
  },
  Helvetica: {
    label: "Helvetica",
    mono: { family: "Courier", src: "" },
  },
  Lora: {
    label: "Lora",
    registration: {
      family: "Lora",
      fonts: [
        { src: "https://cdn.jsdelivr.net/fontsource/fonts/lora@5.3.1/latin-400-normal.ttf", fontWeight: 400 },
        {
          src: "https://cdn.jsdelivr.net/fontsource/fonts/lora@5.3.1/latin-400-italic.ttf",
          fontWeight: 400,
          fontStyle: "italic",
        },
        { src: "https://cdn.jsdelivr.net/fontsource/fonts/lora@5.3.1/latin-700-normal.ttf", fontWeight: 700 },
      ],
    },
  },
  Merriweather: {
    label: "Merriweather",
    registration: {
      family: "Merriweather",
      fonts: [
        { src: "https://cdn.jsdelivr.net/fontsource/fonts/merriweather@5.3.1/latin-400-normal.ttf", fontWeight: 400 },
        {
          src: "https://cdn.jsdelivr.net/fontsource/fonts/merriweather@5.3.1/latin-400-italic.ttf",
          fontWeight: 400,
          fontStyle: "italic",
        },
        { src: "https://cdn.jsdelivr.net/fontsource/fonts/merriweather@5.3.1/latin-700-normal.ttf", fontWeight: 700 },
      ],
    },
  },
  SourceSerif: webFont("Source Serif", "SourceSerif", "source-serif-4@5.3.2"),
  EBGaramond: webFont("EB Garamond", "EBGaramond", "eb-garamond@5.3.1"),
  PlayfairDisplay: webFont("Playfair Display", "PlayfairDisplay", "playfair-display@5.3.1"),
  "Times-Roman": {
    label: "Times Roman",
    mono: { family: "Courier", src: "" },
  },
};

// Code colours for a dark background (One Dark inspired)
export const SYNTAX_THEME: SyntaxTheme = {
  comment: "#6a737d",
  keyword: "#c678dd",
  string: "#98c379",
  number: "#d19a66",
  function: "#61afef",
  operator: "#56b6c2",
  variable: "#e06c75",
  punctuation: "#abb2bf",
  "class-name": "#e5c07b",
  builtin: "#61afef",
  boolean: "#d19a66",
  property: "#e06c75",
  tag: "#e06c75",
  "attr-name": "#d19a66",
  "attr-value": "#98c379",
  selector: "#c678dd",
  regex: "#98c379",
  important: "#c678dd",
  shebang: "#6a737d",
  "shell-symbol": "#98c379",
  environment: "#e5c07b",
  default: "#e2e8f0",
};

/** Code colours for a light background (GitHub inspired). */
export const LIGHT_SYNTAX_THEME: SyntaxTheme = {
  comment: "#6e7781",
  keyword: "#cf222e",
  string: "#0a3069",
  number: "#0550ae",
  function: "#8250df",
  operator: "#0550ae",
  variable: "#953800",
  punctuation: "#57606a",
  "class-name": "#953800",
  builtin: "#0550ae",
  boolean: "#0550ae",
  property: "#0550ae",
  tag: "#116329",
  "attr-name": "#0550ae",
  "attr-value": "#0a3069",
  selector: "#116329",
  regex: "#0a3069",
  important: "#cf222e",
  shebang: "#6e7781",
  "shell-symbol": "#116329",
  environment: "#953800",
  default: "#24292f",
};

export const DEFAULT_SETTINGS: PDFSettings = {
  // Empty: taken from the document, see `lib/document-names.ts`
  fileName: "",
  title: "",
  author: "",
  subject: "",
  fontFamily: "Roboto",
  style: "report",
  headingFont: "",
  accentColor: "",
  textSize: "normal",
  spacing: "normal",
  margins: "normal",
  paperSize: "a4",
  orientation: "portrait",
  justify: false,
  codeTheme: "dark",
  bookmark: {
    enabled: true,
    levels: [1, 2, 3],
  },
  cover: {
    enabled: false,
    layout: "minimal",
    // Empty: the accent colour of the document
    accentColor: "",
    showAuthor: true,
    showDate: true,
    customDate: "",
  },
  pagination: {
    enabled: false,
    format: "x-of-n",
    position: "center",
    countCover: false,
  },
};

// Any style with a lineHeight must also set its fontSize: react-pdf multiplies the
// two within the same style and assumes 18pt when fontSize is missing.
export const PDF_THEME: PDFThemeStyle = {
  page: {
    padding: 40,
    fontSize: 11,
    fontFamily: "Geist",
    backgroundColor: "#ffffff",
    lineHeight: 1.5,
  },
  h1: {
    fontSize: 20,
    marginBottom: 10,
    marginTop: 0,
    fontFamily: "Geist",
    fontWeight: "bold",
    color: "#1a1a1a",
    paddingBottom: 6,
    lineHeight: 1.2,
  },
  h2: {
    fontSize: 14,
    marginBottom: 10,
    marginTop: 16,
    fontFamily: "Geist",
    fontWeight: 700,
    color: "#1a1a1a",
    lineHeight: 1.2,
  },
  h3: {
    fontSize: 12,
    marginBottom: 8,
    marginTop: 12,
    fontFamily: "Geist",
    fontWeight: 700,
    color: "#1a1a1a",
    lineHeight: 1.2,
  },
  h4: {
    fontSize: 12,
    marginBottom: 6,
    marginTop: 10,
    fontFamily: "Geist",
    fontWeight: 700,
    color: "#1a1a1a",
    lineHeight: 1.2,
  },
  h5: {
    fontSize: 11,
    marginBottom: 4,
    marginTop: 8,
    fontFamily: "Geist",
    fontWeight: 700,
    color: "#374151",
    lineHeight: 1.2,
  },
  h6: {
    fontSize: 10,
    marginBottom: 4,
    marginTop: 8,
    fontFamily: "Geist",
    fontWeight: 700,
    color: "#6b7280",
    lineHeight: 1.2,
  },
  paragraph: {
    fontSize: 11,
    marginBottom: 8,
    textAlign: "left",
    color: "#1a1a1a",
    lineHeight: 1.5,
  },
  strong: {
    fontFamily: "Geist",
    fontWeight: "bold",
  },
  em: {
    fontFamily: "Geist",
    fontStyle: "italic",
  },
  code: {
    fontFamily: "GeistMono",
    fontSize: 9.5,
    backgroundColor: "#f1f5f9",
    paddingHorizontal: 3,
    paddingVertical: 1,
    borderTopLeftRadius: 3,
    borderTopRightRadius: 3,
    borderBottomLeftRadius: 3,
    borderBottomRightRadius: 3,
    color: "#0f172a",
  },
  codeBlock: {
    fontFamily: "GeistMono",
    fontSize: 9,
    backgroundColor: "#1e293b",
    color: "#e2e8f0",
    padding: 10,
    marginBottom: 8,
    marginTop: 8,
    borderTopLeftRadius: 5,
    borderTopRightRadius: 5,
    borderBottomLeftRadius: 5,
    borderBottomRightRadius: 5,
    lineHeight: 1.15,
  },
  codeText: {
    fontFamily: "GeistMono",
    fontSize: 9,
    lineHeight: 1.15,
  },
  list: {
    marginBottom: 6,
    marginLeft: 10,
  },
  listItem: {
    marginBottom: 2,
    flexDirection: "row",
  },
  listItemText: {
    fontSize: 11,
    lineHeight: 1.5,
    color: "#1a1a1a",
  },
  bullet: {
    width: 20,
  },
  checkbox: {
    fontFamily: "GeistMono",
    fontSize: 10,
    marginRight: 4,
  },
  del: {
    textDecoration: "line-through",
    color: "#6b7280",
  },
  link: {
    color: "#3b82f6",
    textDecoration: "underline",
  },
  blockquote: {
    borderLeftWidth: 3,
    borderLeftColor: "#3b82f6",
    paddingLeft: 12,
    paddingVertical: 8,
    marginLeft: 0,
    marginBottom: 10,
    backgroundColor: "#f9fafb",
  },
  hr: {
    marginTop: 12,
    marginBottom: 4,
    borderBottomWidth: 1,
    borderBottomColor: "#e5e7eb",
    height: 1,
  },
  table: {
    marginTop: 8,
    marginBottom: 12,
    width: "100%",
    borderColor: "#2d3748",
  },
  tableBodyRow: {
    flexDirection: "row",
    borderBottomWidth: 0.5,
    borderBottomColor: "#e5e7eb",
  },
  tableHeaderRow: {
    flexDirection: "row",
    backgroundColor: "#f3f4f6",
    fontFamily: "Geist",
    fontWeight: 700,
  },
  tableHeaderCell: {
    padding: 6,
    fontSize: 11,
    fontFamily: "Geist",
  },
  tableBodyCell: {
    padding: 6,
    fontSize: 11,
    fontFamily: "Geist",
  },
  imageCaption: {
    fontSize: 9,
    color: "#6b7280",
    marginTop: 4,
    textAlign: "center",
  },
  inlineMath: {
    fontFamily: "GeistMono",
    fontStyle: "italic",
    fontSize: 10,
    color: "#6d28d9",
  },
  blockMath: {
    backgroundColor: "#f5f3ff",
    padding: 12,
    marginVertical: 8,
    borderTopLeftRadius: 5,
    borderTopRightRadius: 5,
    borderBottomLeftRadius: 5,
    borderBottomRightRadius: 5,
  },
  blockMathText: {
    fontFamily: "GeistMono",
    fontStyle: "italic",
    fontSize: 11,
    color: "#6d28d9",
    textAlign: "center",
  },
} as const;
