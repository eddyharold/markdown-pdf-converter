import { Toaster } from "sonner";
import { AppHeader } from "@/components/layout/app-header";
import { MarkdownEditor } from "@/components/features/markdown/markdown-editor";
import { MarkdownPreview } from "@/components/features/markdown/markdown-preview";
import { useMarkdownPDF } from "./providers/markdown-pdf-provider";
import { UploadMarkdownAction } from "./components/features/actions/upload-markdown-action";
import { LoadSampleAction } from "./components/features/actions/load-sample-action";
import { PDFPreviewAction } from "./components/features/actions/pdf-preview-action";
import { PDFExportAction } from "./components/features/actions/pdf-export-action";
import { PrintAction } from "./components/features/actions/print-action";
import { SettingsAction } from "./components/features/actions/settings-action";
import { ResetEditorAction } from "./components/features/actions/reset-editor-action";

export function MarkdownPDFConverter() {
  const { markdown } = useMarkdownPDF();

  const lineCount = markdown.split("\n").length;
  const charCount = markdown.length;
  const wordCount = markdown.trim() ? markdown.trim().split(/\s+/).length : 0;
  return (
    <div className="min-h-screen flex flex-col bg-[radial-gradient(circle,oklch(0.94_0_0)_1px,transparent_1px)] dark:bg-[radial-gradient(circle,oklch(0.22_0.012_250)_1px,transparent_1px)] bg-size-[24px_24px]">
      <AppHeader />

      <main className="flex-1 container mx-auto p-4 pt-12">
        <div className="mb-4 flex justify-between">
          <div className="flex gap-2">
            <UploadMarkdownAction />
            <LoadSampleAction />
            <ResetEditorAction />
          </div>

          <div className="flex gap-2">
            <PDFPreviewAction />
            <PDFExportAction />
            <PrintAction />
            <SettingsAction />
          </div>
        </div>

        <div className="flex flex-col overflow-hidden border border-border rounded-lg bg-card h-[calc(100vh-12rem)]">
          <div className="flex-1 grid grid-cols-1 lg:grid-cols-2 divide-x divide-border min-h-0">
            <MarkdownEditor />
            <MarkdownPreview />
          </div>

          <div className="shrink-0 border-t border-border bg-muted/50 px-4 py-2 text-xs text-muted-foreground flex items-center gap-4">
            <span>{charCount.toLocaleString()} characters</span>
            <span>{wordCount.toLocaleString()} words</span>
            <span>{lineCount.toLocaleString()} lines</span>
          </div>
        </div>
      </main>

      <Toaster position="bottom-right" richColors />
    </div>
  );
}
