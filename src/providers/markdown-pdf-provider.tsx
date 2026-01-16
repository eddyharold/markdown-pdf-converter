import { createContext, useContext, useState, useCallback, useMemo, type ReactNode } from "react";
import { toast } from "sonner";
import { type PDFSettings, type PDFMetadata } from "@/types/pdf";
import { DEFAULT_SETTINGS } from "@/constants/pdf";

export interface MarkdownPDFContextState {
  markdown: string;
  settings: PDFSettings;
}

export interface MarkdownPDFContextActions {
  setMarkdown: (markdown: string) => void;

  setSettings: (settings: PDFSettings) => void;
  updateSetting: <K extends keyof PDFSettings>(key: K, value: PDFSettings[K]) => void;
  updateSettingBulk: (settings: Partial<PDFSettings>) => void;

  reset: () => void;
}

export interface MarkdownPDFContextValue extends MarkdownPDFContextState, MarkdownPDFContextActions {
  metadata: PDFMetadata;
  canExport: boolean;
}

export const MarkdownPDFContext = createContext<MarkdownPDFContextValue | null>(null);

interface MarkdownPDFProviderProps {
  children: ReactNode;
}

export function MarkdownPDFProvider({ children }: MarkdownPDFProviderProps) {
  const [markdown, setMarkdown] = useState("");

  const [settings, setSettings] = useState<PDFSettings>(DEFAULT_SETTINGS);

  const updateSetting = useCallback(<K extends keyof PDFSettings>(key: K, value: PDFSettings[K]) => {
    setSettings((prev) => ({ ...prev, [key]: value }));
  }, []);

  const updateSettingBulk = useCallback((settings: Partial<PDFSettings>) => {
    setSettings((prev) => ({ ...prev, ...settings }));
  }, []);

  const reset = useCallback(() => {
    setMarkdown("");
    setSettings(DEFAULT_SETTINGS);
    toast.info("Editor cleared");
  }, []);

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

      setMarkdown,

      setSettings,
      updateSetting,
      updateSettingBulk,

      reset,
    }),
    [markdown, settings, metadata, canExport, updateSetting, updateSettingBulk, reset]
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
