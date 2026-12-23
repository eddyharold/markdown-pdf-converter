import { DEFAULT_SETTINGS, PDF_FONTS } from "@/constants/pdf";
import type { PDFSettings } from "@/types/pdf";

const STORAGE_KEY = "md-to-pdf:document";

interface SavedDocument {
  markdown: string;
  settings: PDFSettings;
}

/** The document left in this browser by the previous visit, if any. */
export function readSavedDocument(): SavedDocument {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "{}") as Partial<SavedDocument>;
    // Merged with the defaults, so settings added since then have a value
    const settings: PDFSettings = {
      ...DEFAULT_SETTINGS,
      ...saved.settings,
      bookmark: { ...DEFAULT_SETTINGS.bookmark, ...saved.settings?.bookmark },
      cover: { ...DEFAULT_SETTINGS.cover, ...saved.settings?.cover },
      pagination: { ...DEFAULT_SETTINGS.pagination, ...saved.settings?.pagination },
    };
    if (!(settings.fontFamily in PDF_FONTS)) settings.fontFamily = DEFAULT_SETTINGS.fontFamily;
    return { markdown: typeof saved.markdown === "string" ? saved.markdown : "", settings };
  } catch {
    return { markdown: "", settings: DEFAULT_SETTINGS };
  }
}

/** Returns false when the browser refuses, e.g. storage is full or disabled. */
export function saveDocument(document: SavedDocument): boolean {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(document));
    return true;
  } catch {
    return false;
  }
}
