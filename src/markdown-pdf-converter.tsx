import { useEffect, useState, type ReactNode } from "react";
import { Toaster } from "sonner";
import { AppHeader } from "@/components/layout/app-header";
import { ClearEditorAction } from "@/components/features/actions/clear-editor-action";
import { DownloadHtmlAction } from "@/components/features/actions/download-html-action";
import { DownloadMarkdownAction } from "@/components/features/actions/download-markdown-action";
import { DownloadWordAction } from "@/components/features/actions/download-word-action";
import { RecentDocumentsAction } from "@/components/features/actions/recent-documents-action";
import { SavePDFAction } from "@/components/features/actions/save-pdf-action";
import { SettingsAction } from "@/components/features/actions/settings-action";
import { UploadMarkdownAction } from "@/components/features/actions/upload-markdown-action";
import { FileDropZone } from "@/components/features/markdown/file-drop-zone";
import { MarkdownEditor } from "@/components/features/markdown/markdown-editor";
import { WelcomePanel } from "@/components/features/markdown/welcome-panel";
import { PDFLivePreview } from "@/components/features/pdf/pdf-live-preview";
import { StylePicker } from "@/components/features/pdf/style-picker";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { useLaunchedFiles } from "@/hooks/use-launched-files";
import { deleteUnusedPictures } from "@/lib/local-images";
import { isScrollSyncOn, setScrollSync } from "@/lib/scroll-sync";
import { cn } from "@/lib/utils";
import { useMarkdownPDF } from "@/providers/markdown-pdf-provider";
import { useThemeContext } from "@/providers/theme-provider";

type View = "write" | "preview";

const plural = (count: number, word: string) => `${count.toLocaleString()} ${word}${count === 1 ? "" : "s"}`;

export function MarkdownPDFConverter() {
  const { markdown, canExport, isSaved } = useMarkdownPDF();
  const { resolvedTheme } = useThemeContext();
  const [view, setView] = useState<View>("write");
  useLaunchedFiles();
  const [pageCount, setPageCount] = useState(0);
  const [isSynced, setIsSynced] = useState(isScrollSyncOn);

  useEffect(() => {
    void deleteUnusedPictures();
  }, []);

  const toggleSync = (checked: boolean) => {
    setIsSynced(checked);
    setScrollSync(checked);
  };

  const wordCount = markdown.trim() ? markdown.trim().split(/\s+/).length : 0;

  return (
    <div className="flex h-dvh flex-col bg-muted/40">
      <AppHeader />

      <main className="flex min-h-0 w-full flex-1 flex-col gap-3 p-3 lg:px-6 lg:py-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap gap-2">
            <UploadMarkdownAction />
            <RecentDocumentsAction />
            <DownloadMarkdownAction />
            <DownloadHtmlAction />
            <DownloadWordAction />
            <ClearEditorAction />
          </div>

          <div className="flex flex-wrap gap-2">
            <SettingsAction />
            <SavePDFAction />
          </div>
        </div>

        <div className={cn("grid grid-cols-2 gap-1 rounded-lg bg-muted p-1 lg:hidden", !canExport && "hidden")}>
          {(["write", "preview"] as const).map((name) => (
            <Button
              key={name}
              size="sm"
              variant="ghost"
              aria-pressed={view === name}
              onClick={() => setView(name)}
              className={cn("capitalize", view === name && "bg-card shadow-xs hover:bg-card dark:hover:bg-card")}
            >
              {name}
            </Button>
          ))}
        </div>

        <div className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-lg border border-border bg-card">
          <div
            className={cn(
              "grid min-h-0 flex-1 grid-cols-1 lg:grid-cols-2 lg:grid-rows-1 lg:divide-x lg:divide-border",
              !canExport && "grid-rows-[1fr_2fr]",
            )}
          >
            <section className={cn("min-h-0 flex-col lg:flex", view === "write" || !canExport ? "flex" : "hidden")}>
              <PaneTitle title="Markdown" />
              <div className="min-h-0 flex-1">
                <MarkdownEditor />
              </div>
            </section>

            <section className={cn("min-h-0 flex-col lg:flex", view === "preview" || !canExport ? "flex" : "hidden")}>
              <PaneTitle title="PDF preview" detail={canExport && pageCount > 0 ? plural(pageCount, "page") : undefined}>
                {canExport && (
                  <Label className="flex items-center gap-1.5 text-xs font-normal text-muted-foreground">
                    <Checkbox checked={isSynced} onCheckedChange={(checked) => toggleSync(checked === true)} />
                    Scroll together
                  </Label>
                )}
              </PaneTitle>
              {canExport && <StylePicker />}
              <div className="min-h-0 flex-1 bg-muted/50">{canExport ? <PDFLivePreview onPageCount={setPageCount} /> : <WelcomePanel />}</div>
            </section>
          </div>

          <div className="flex shrink-0 items-center justify-between gap-4 border-t border-border bg-muted/50 px-4 py-2 text-xs text-muted-foreground">
            <span>{plural(wordCount, "word")}</span>
            {canExport && <span>{isSaved ? "Draft kept in this browser" : "Draft not kept: browser storage is full or off"}</span>}
          </div>
        </div>
      </main>

      <FileDropZone />
      <Toaster position="bottom-center" richColors theme={resolvedTheme} />
    </div>
  );
}

function PaneTitle({ title, detail, children }: { title: string; detail?: string; children?: ReactNode }) {
  return (
    <div className="hidden h-9 shrink-0 items-center justify-between gap-4 border-b border-border px-4 text-xs lg:flex">
      <h2 className="font-medium">{title}</h2>
      <div className="flex min-w-0 items-center gap-4">
        {children}
        {detail && <span className="truncate text-muted-foreground">{detail}</span>}
      </div>
    </div>
  );
}
