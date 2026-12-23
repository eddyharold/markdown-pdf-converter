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
/**
 * 2: a stored file name or title is one the user typed.
 * 3: the default font is Roboto, and a style's justification is its own setting.
 */
const VERSION = 3;

interface SavedDocument {
  markdown: string;
  settings: PDFSettings;
  /** Name of the opened file, empty for text typed or pasted. */
  sourceName: string;
}

/**
 * Earlier versions also stored the names they chose themselves: the placeholders, or
 * those of an opened file. Left in place, they would override the first heading for good.
 */
function dropAutomaticNames(settings: PDFSettings) {
  const { fileName, title } = settings;
  const fromFile = fileName.replace(/[-_]/g, " ").toLowerCase() === title.toLowerCase();
  if (fromFile || fileName === DEFAULT_NAMES.fileName) settings.fileName = "";
  if (fromFile || title === DEFAULT_NAMES.title) settings.title = "";
}

/** Geist was the default: keeping it would hide the new one from everyone who has a draft. */
function upgradeLook(settings: PDFSettings) {
  if (settings.style === "report" && settings.fontFamily === "Geist") settings.fontFamily = DEFAULT_SETTINGS.fontFamily;
  settings.justify = styleLook(settings.style).justify;
  // The blue saved by default: the cover now follows the colour of the document
  if (settings.cover.accentColor === "#3b82f6") settings.cover = { ...settings.cover, accentColor: "" };
}

/** Stored values may come from another version of the app: unknown ones get the default. */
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
  // It is written into a style sheet
  if (!/^(#[0-9a-f]{6})?$/i.test(settings.accentColor)) settings.accentColor = "";
}

/** The document left in this browser by the previous visit, if any. */
export function readSavedDocument(): SavedDocument {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "{}") as Partial<SavedDocument & { version: number }>;
    // Merged with the defaults, so settings added since then have a value
    const settings: PDFSettings = {
      ...DEFAULT_SETTINGS,
      ...saved.settings,
      bookmark: { ...DEFAULT_SETTINGS.bookmark, ...saved.settings?.bookmark },
      cover: { ...DEFAULT_SETTINGS.cover, ...saved.settings?.cover },
      pagination: { ...DEFAULT_SETTINGS.pagination, ...saved.settings?.pagination },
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

/** Returns false when the browser refuses, e.g. storage is full or disabled. */
export function saveDocument(document: SavedDocument): boolean {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ version: VERSION, ...document }));
    return true;
  } catch {
    return false;
  }
}
