import { SAMPLE_MARKDOWN } from "@/constants/markdown";

const STORAGE_KEY = "md-to-pdf:recent";
const MAX_DOCUMENTS = 20;
/** Browsers allow about 5 million characters in all: this leaves room for the current draft. */
const MAX_CHARACTERS = 2_000_000;

export interface DocumentContent {
  markdown: string;
  /** Name of the opened file, empty for text typed or pasted. */
  sourceName: string;
  /** The names typed in the settings, empty when automatic. */
  fileName: string;
  title: string;
}

export interface RecentDocument extends DocumentContent {
  id: string;
  savedAt: number;
}

/** Documents that were replaced or cleared, newest first. */
export function listRecent(): RecentDocument[] {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]");
    if (!Array.isArray(saved)) return [];
    return (saved as RecentDocument[]).filter((entry) => typeof entry?.markdown === "string" && !!entry.id);
  } catch {
    return [];
  }
}

/** Keeps the newest documents that fit, and returns false if the browser refuses. */
function write(documents: RecentDocument[]): boolean {
  let characters = 0;
  const kept = documents.slice(0, MAX_DOCUMENTS).filter((entry, index) => {
    characters += entry.markdown.length;
    return index === 0 || characters <= MAX_CHARACTERS;
  });

  for (; kept.length > 0; kept.pop()) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(kept));
      return true;
    } catch {
      // Storage full: try again without the oldest one
    }
  }
  try {
    localStorage.removeItem(STORAGE_KEY);
    return documents.length === 0;
  } catch {
    return false;
  }
}

/** Returns the id of the new entry, or null when there is nothing worth keeping. */
export function rememberDocument(content: DocumentContent): string | null {
  // The sample is one click away, so a copy would only be noise
  if (!content.markdown.trim() || content.markdown === SAMPLE_MARKDOWN) return null;

  const id = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
  const others = listRecent().filter((entry) => entry.markdown !== content.markdown);
  return write([{ ...content, id, savedAt: Date.now() }, ...others]) ? id : null;
}

export function forgetDocument(id: string) {
  write(listRecent().filter((entry) => entry.id !== id));
}

/** Puts back an entry taken out of the list, at its old place. */
export function restoreDocument(document: RecentDocument) {
  const others = listRecent().filter((entry) => entry.id !== document.id);
  write([...others, document].sort((a, b) => b.savedAt - a.savedAt));
}

export function forgetAllDocuments() {
  write([]);
}
