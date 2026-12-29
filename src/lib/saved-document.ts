import {
  CODE_THEMES,
  DOCUMENT_STYLES,
  MARGINS,
  ORIENTATIONS,
  PAPER_SIZES,
  SPACINGS,
  styleLook,
  TEXT_SIZES,
} from "@/constants/document-styles";
import { DEFAULT_SETTINGS, PDF_FONTS } from "@/constants/pdf";
import { DEFAULT_NAMES } from "@/lib/document-names";
import type { PDFSettings } from "@/types/pdf";

const STORAGE_KEY = "md-to-pdf:document";
const VERSION = 3;

interface SavedDocument {
  markdown: string;
  settings: PDFSettings;
  sourceName: string;
}

function dropAutomaticNames(settings: PDFSettings) {
  const { fileName, title } = settings;
  const fromFile = fileName.replace(/[-_]/g, " ").toLowerCase() === title.toLowerCase();
  if (fromFile || fileName === DEFAULT_NAMES.fileName) settings.fileName = "";
  if (fromFile || title === DEFAULT_NAMES.title) settings.title = "";
}

function upgradeLook(settings: PDFSettings) {
  if (settings.style === "report" && settings.fontFamily === "Geist") settings.fontFamily = DEFAULT_SETTINGS.fontFamily;
  settings.justify = styleLook(settings.style).justify;
  if (settings.cover.accentColor === "#3b82f6") settings.cover = { ...settings.cover, accentColor: "" };
}

function dropUnknownValues(settings: PDFSettings) {
  if (!(settings.fontFamily in PDF_FONTS)) settings.fontFamily = DEFAULT_SETTINGS.fontFamily;
  if (settings.headingFont && !(settings.headingFont in PDF_FONTS)) settings.headingFont = "";
  if (!(settings.style in DOCUMENT_STYLES)) settings.style = DEFAULT_SETTINGS.style;
  if (!(settings.textSize in TEXT_SIZES)) settings.textSize = DEFAULT_SETTINGS.textSize;
  if (!(settings.spacing in SPACINGS)) settings.spacing = DEFAULT_SETTINGS.spacing;
  if (!(settings.margins in MARGINS)) settings.margins = DEFAULT_SETTINGS.margins;
  if (!(settings.paperSize in PAPER_SIZES)) settings.paperSize = DEFAULT_SETTINGS.paperSize;
  if (!(settings.orientation in ORIENTATIONS)) settings.orientation = DEFAULT_SETTINGS.orientation;
  if (!(settings.codeTheme in CODE_THEMES)) settings.codeTheme = DEFAULT_SETTINGS.codeTheme;
  if (!/^(#[0-9a-f]{6})?$/i.test(settings.accentColor)) settings.accentColor = "";
  if (![1, 2, 3].includes(settings.toc.depth)) settings.toc = { ...settings.toc, depth: DEFAULT_SETTINGS.toc.depth };
  if (typeof settings.header !== "string") settings.header = "";
  if (typeof settings.footer !== "string") settings.footer = "";
}

export function readSavedDocument(): SavedDocument {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "{}") as Partial<SavedDocument & { version: number }>;
    const settings: PDFSettings = {
      ...DEFAULT_SETTINGS,
      ...saved.settings,
      cover: { ...DEFAULT_SETTINGS.cover, ...saved.settings?.cover },
      pagination: { ...DEFAULT_SETTINGS.pagination, ...saved.settings?.pagination },
      toc: { ...DEFAULT_SETTINGS.toc, ...saved.settings?.toc },
    };
    dropUnknownValues(settings);
    const version = saved.version ?? 1;
    if (version < 2) dropAutomaticNames(settings);
    if (version < 3) upgradeLook(settings);
    return {
      markdown: typeof saved.markdown === "string" ? saved.markdown : "",
      settings,
      sourceName: typeof saved.sourceName === "string" ? saved.sourceName : "",
    };
  } catch {
    return { markdown: "", settings: DEFAULT_SETTINGS, sourceName: "" };
  }
}

export function saveDocument(document: SavedDocument): boolean {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ version: VERSION, ...document }));
    return true;
  } catch {
    return false;
  }
}
