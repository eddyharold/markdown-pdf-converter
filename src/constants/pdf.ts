import type { PDFFontFamily, PDFSettings, SyntaxTheme } from "@/types/pdf";

interface FontRegistration {
  family: string;
  fonts: { src: string; fontWeight: number; fontStyle?: "italic" | "normal" }[];
}

interface MonoFontRegistration {
  family: string;
  src: string;
  italicSrc?: string;
}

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
  cover: {
    enabled: false,
    layout: "minimal",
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
  toc: {
    enabled: false,
    depth: 3,
  },
  header: "",
  footer: "",
};
