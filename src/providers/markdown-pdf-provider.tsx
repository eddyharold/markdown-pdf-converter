import { createContext, useContext, useState, useCallback, useEffect, useMemo, type ReactNode } from "react";
import { toast } from "sonner";
import { type PDFSettings, type PDFMetadata } from "@/types/pdf";
import { DEFAULT_SETTINGS } from "@/constants/pdf";
import { readSavedDocument, saveDocument } from "@/lib/saved-document";

interface MarkdownPDFContextState {
  markdown: string;
  settings: PDFSettings;
}

interface MarkdownPDFContextActions {
  setMarkdown: (markdown: string) => void;

  updateSetting: <K extends keyof PDFSettings>(key: K, value: PDFSettings[K]) => void;

  /** Replaces the text; the name becomes the PDF file name and title. */
  openDocument: (markdown: string, name: string) => void;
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
  const [settings, setSettings] = useState<PDFSettings>(initialDocument.settings);
  const [isSaved, setIsSaved] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setIsSaved(saveDocument({ markdown, settings })), SAVE_DELAY_MS);
    return () => clearTimeout(timer);
  }, [markdown, settings]);

  const updateSetting = useCallback(<K extends keyof PDFSettings>(key: K, value: PDFSettings[K]) => {
    setSettings((prev) => ({ ...prev, [key]: value }));
  }, []);

  const replaceDocument = useCallback(
    (nextMarkdown: string, names: Pick<PDFSettings, "fileName" | "title">, message: string) => {
      setMarkdown(nextMarkdown);
      setSettings((prev) => ({ ...prev, ...names }));

      // Nothing was lost: no need to say anything
      if (!markdown.trim()) return;

      const undo = () => {
        setMarkdown(markdown);
        setSettings((prev) => ({ ...prev, fileName: settings.fileName, title: settings.title }));
      };
      toast.success(message, { action: { label: "Undo", onClick: undo }, duration: 10_000 });
    },
    [markdown, settings.fileName, settings.title],
  );

  const openDocument = useCallback(
    (nextMarkdown: string, name: string) => {
      const title = name.replace(/[-_]/g, " ");
      const names = { fileName: name, title: title.charAt(0).toUpperCase() + title.slice(1) };
      replaceDocument(nextMarkdown, names, `Opened ${name}`);
    },
    [replaceDocument],
  );

  const clear = useCallback(
    () => replaceDocument("", { fileName: DEFAULT_SETTINGS.fileName, title: DEFAULT_SETTINGS.title }, "Editor cleared"),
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
      metadata,

      canExport,
      isSaved,

      setMarkdown,

      updateSetting,

      openDocument,
      clear,
    }),
    [markdown, settings, metadata, canExport, isSaved, updateSetting, openDocument, clear]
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
