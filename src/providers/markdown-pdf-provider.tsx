import { createContext, useContext, useState, useCallback, useEffect, useMemo, type ReactNode } from "react";
import { toast } from "sonner";
import { type PDFSettings, type PDFMetadata } from "@/types/pdf";
import { DEFAULT_NAMES, firstHeading, toFileName } from "@/lib/document-names";
import { forgetDocument, rememberDocument, restoreDocument, type RecentDocument } from "@/lib/recent-documents";
import { readSavedDocument, saveDocument } from "@/lib/saved-document";

type DocumentNames = Pick<PDFSettings, "fileName" | "title">;

interface MarkdownPDFContextState {
  markdown: string;
  /** `fileName` and `title` are always filled in: use these to build the PDF. */
  settings: PDFSettings;
  /** The file name and title typed in the settings, empty when automatic. */
  customNames: DocumentNames;
}

interface MarkdownPDFContextActions {
  setMarkdown: (markdown: string) => void;

  updateSetting: <K extends keyof PDFSettings>(key: K, value: PDFSettings[K]) => void;

  /** Replaces the text; the name becomes the PDF file name and title. */
  openDocument: (markdown: string, name: string) => void;
  /** To call before the whole text is replaced or deleted in the editor. */
  startNewText: () => void;
  openRecent: (document: RecentDocument) => void;
  clear: () => void;
}

interface MarkdownPDFContextValue extends MarkdownPDFContextState, MarkdownPDFContextActions {
  metadata: PDFMetadata;
  canExport: boolean;
  /** Whether the draft will still be there after a reload. */
  isSaved: boolean;
}

const MarkdownPDFContext = createContext<MarkdownPDFContextValue | null>(null);

const SAVE_DELAY_MS = 200;

interface MarkdownPDFProviderProps {
  children: ReactNode;
}

export function MarkdownPDFProvider({ children }: MarkdownPDFProviderProps) {
  const [initialDocument] = useState(readSavedDocument);
  const [markdown, setMarkdown] = useState(initialDocument.markdown);
  const [chosenSettings, setSettings] = useState<PDFSettings>(initialDocument.settings);
  const [sourceName, setSourceName] = useState(initialDocument.sourceName);
  const [isSaved, setIsSaved] = useState(true);

  useEffect(() => {
    const timer = setTimeout(
      () => setIsSaved(saveDocument({ markdown, settings: chosenSettings, sourceName })),
      SAVE_DELAY_MS,
    );
    return () => clearTimeout(timer);
  }, [markdown, chosenSettings, sourceName]);

  const heading = useMemo(() => firstHeading(markdown), [markdown]);

  // What was typed in the settings wins, then the opened file, then the first heading
  const sourceTitle = sourceName.replace(/[-_]/g, " ");
  const fileName = chosenSettings.fileName.trim() || sourceName || toFileName(heading) || DEFAULT_NAMES.fileName;
  const title =
    chosenSettings.title.trim() ||
    sourceTitle.charAt(0).toUpperCase() + sourceTitle.slice(1) ||
    heading ||
    DEFAULT_NAMES.title;
  const settings = useMemo<PDFSettings>(() => ({ ...chosenSettings, fileName, title }), [chosenSettings, fileName, title]);

  const updateSetting = useCallback(<K extends keyof PDFSettings>(key: K, value: PDFSettings[K]) => {
    setSettings((prev) => ({ ...prev, [key]: value }));
  }, []);

  const keepCurrent = useCallback(
    () => rememberDocument({ markdown, sourceName, fileName: chosenSettings.fileName, title: chosenSettings.title }),
    [markdown, sourceName, chosenSettings.fileName, chosenSettings.title],
  );

  const startNewText = useCallback(() => {
    keepCurrent();
    // The opened file's name does not apply to the new text
    setSourceName("");
  }, [keepCurrent]);

  const replaceDocument = useCallback(
    (
      nextMarkdown: string,
      names: { sourceName: string; fileName?: string; title?: string },
      message: string,
      onUndo?: () => void,
    ) => {
      const keptId = keepCurrent();
      setMarkdown(nextMarkdown);
      setSourceName(names.sourceName);
      // Names typed for the previous document do not apply to this one
      setSettings((prev) => ({ ...prev, fileName: names.fileName ?? "", title: names.title ?? "" }));

      // Nothing was lost: no need to say anything
      if (!markdown.trim()) return;

      const undo = () => {
        setMarkdown(markdown);
        setSourceName(sourceName);
        setSettings((prev) => ({ ...prev, fileName: chosenSettings.fileName, title: chosenSettings.title }));
        if (keptId) forgetDocument(keptId);
        onUndo?.();
      };
      toast.success(message, { action: { label: "Undo", onClick: undo }, duration: 10_000 });
    },
    [markdown, sourceName, chosenSettings.fileName, chosenSettings.title, keepCurrent],
  );

  const openDocument = useCallback(
    (nextMarkdown: string, name: string) => replaceDocument(nextMarkdown, { sourceName: name }, `Opened ${name}`),
    [replaceDocument],
  );

  const openRecent = useCallback(
    (document: RecentDocument) => {
      // It moves from the list to the editor, and back if undone
      forgetDocument(document.id);
      replaceDocument(document.markdown, document, "Document opened", () => restoreDocument(document));
    },
    [replaceDocument],
  );

  const clear = useCallback(
    () => replaceDocument("", { sourceName: "" }, "Editor cleared, a copy is in Recent"),
    [replaceDocument],
  );

  const metadata = useMemo<PDFMetadata>(
    () => ({
      author: settings.author || undefined,
      subject: settings.subject || undefined,
    }),
    [settings.author, settings.subject]
  );

  const canExport = useMemo(() => markdown.trim().length > 0, [markdown]);

  const value = useMemo<MarkdownPDFContextValue>(
    () => ({
      markdown,

      settings,
      customNames: { fileName: chosenSettings.fileName, title: chosenSettings.title },
      metadata,

      canExport,
      isSaved,

      setMarkdown,

      updateSetting,

      openDocument,
      openRecent,
      startNewText,
      clear,
    }),
    [
      markdown,
      settings,
      chosenSettings.fileName,
      chosenSettings.title,
      metadata,
      canExport,
      isSaved,
      updateSetting,
      openDocument,
      openRecent,
      startNewText,
      clear,
    ]
  );

  return <MarkdownPDFContext.Provider value={value}>{children}</MarkdownPDFContext.Provider>;
}

export function useMarkdownPDF() {
  const context = useContext(MarkdownPDFContext);
  if (!context) {
    throw new Error("useMarkdownPDF must be used within a MarkdownPDFProvider");
  }
  return context;
}
