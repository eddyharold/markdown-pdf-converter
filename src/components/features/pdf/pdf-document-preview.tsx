import { useState, useEffect } from "react";
import { Download, Info, Loader2, Maximize2, Minimize2, RefreshCw, X } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useExportPDF } from "@/hooks/use-export-pdf";
import { useMarkdownPDF } from "@/providers/markdown-pdf-provider";
import { Kbd } from "@/components/ui/kbd";
import { usePDFPreview } from "@/hooks/use-pdf-preview";

interface PDFDocumentPreviewProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function PDFDocumentPreview({ open, onOpenChange }: PDFDocumentPreviewProps) {
  const { markdown, settings, metadata } = useMarkdownPDF();

  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const { pdfUrl, status, error, render } = usePDFPreview();

  const { exportPDF, isExporting } = useExportPDF({
    onSuccess: () => onOpenChange(false),
  });

  useEffect(() => {
    if (open && markdown.trim()) {
      render({ markdown, settings, metadata });
    }
  }, [open, markdown, settings, metadata, render]);

  const isRendering = status === "idle" || status === "rendering";

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className={cn("flex flex-col p-0 gap-0 overflow-hidden", isFullscreen ? "sm:max-w-dvw h-dvh rounded-none" : "sm:max-w-4xl h-[85dvh]")}
        showCloseButton={false}
        aria-describedby={undefined}
      >
        <DialogHeader className="px-4 py-3 border-b border-border flex-row items-center justify-between space-y-0">
          <DialogTitle>
            <div className="flex items-center gap-2">
              <span className="text-base font-medium">PDF Preview</span> -
              <Button onClick={exportPDF} disabled={isExporting} size="sm">
                {isExporting ? <Loader2 className="animate-spin" /> : <Download />}
                Export PDF <Kbd>Ctrl + E</Kbd>
              </Button>
            </div>
          </DialogTitle>
          <div className="flex items-center gap-2">
            {pdfUrl && (
              <Button
                variant="ghost"
                size="icon"
                onClick={() => render({ markdown, settings, metadata })}
                disabled={status === "rendering"}
                className="h-8 w-8"
                title="Refresh preview"
              >
                <RefreshCw className={cn("h-4 w-4", status === "rendering" && "animate-spin")} />
              </Button>
            )}
            <Button variant="ghost" size="icon" onClick={() => setIsFullscreen(!isFullscreen)} className="h-8 w-8">
              {isFullscreen ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
            </Button>
            <Button variant="ghost" size="icon" onClick={() => onOpenChange(false)} className="h-8 w-8">
              <X className="h-4 w-4" />
            </Button>
          </div>
        </DialogHeader>

        <div className="flex-1 bg-muted/50 overflow-hidden relative min-h-0">
          {pdfUrl ? (
            <iframe src={`${pdfUrl}#toolbar=0&navpanes=0`} style={{ width: "100%", height: "100%", border: "none" }} title="PDF Preview" />
          ) : isRendering ? (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-3">
              <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
              <span className="text-sm text-muted-foreground">Rendering preview...</span>
            </div>
          ) : status === "error" ? (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-3">
              <Info className="h-8 w-8 text-destructive" />
              <span className="text-sm text-destructive">{error?.message || "Failed to render preview"}</span>
            </div>
          ) : (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-3">
              <Info className="h-8 w-8 text-muted-foreground" />
              <span className="text-sm text-muted-foreground">No preview available</span>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
