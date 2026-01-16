import { useState } from "react";
import { PDFViewer } from "@react-pdf/renderer";
import { Download, Loader2, Maximize2, Minimize2 } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { PDFDocument } from "@/components/features/pdf/pdf-document";
import { cn } from "@/lib/utils";
import { useExportPDF } from "@/hooks/use-export-pdf";
import { useMarkdownPDF } from "@/providers/markdown-pdf-provider";
import { Kbd } from "@/components/ui/kbd";

interface PDFDocumentPreviewProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function PDFDocumentPreview({ open, onOpenChange }: PDFDocumentPreviewProps) {
  const { markdown, settings, metadata } = useMarkdownPDF();

  const [isFullscreen, setIsFullscreen] = useState(false);

  const { exportPDF, isExporting } = useExportPDF({
    onSuccess: () => onOpenChange(false),
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className={cn("flex flex-col p-0 gap-0 overflow-hidden", isFullscreen ? "sm:max-w-dvw h-dvh rounded-none" : "sm:max-w-4xl h-[85dvh]")}
        showCloseButton={false}
      >
        <DialogHeader className="px-4 py-3 border-b border-border flex-row items-center justify-between space-y-0">
          <DialogTitle className="text-base font-medium">PDF Preview — {settings.title || "Untitled"}</DialogTitle>
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="icon" onClick={() => setIsFullscreen(!isFullscreen)} className="h-8 w-8">
              {isFullscreen ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
            </Button>
            <Button onClick={exportPDF} disabled={isExporting} size="sm">
              {isExporting ? <Loader2 className="animate-spin" /> : <Download />}
              Export PDF <Kbd>Ctrl + E</Kbd>
            </Button>
          </div>
        </DialogHeader>

        <div className="flex-1 bg-muted/50 overflow-hidden">
          <PDFViewer style={{ width: "100%", height: "100%", border: "none" }} showToolbar={false}>
            <PDFDocument markdown={markdown} settings={settings} metadata={metadata} />
          </PDFViewer>
        </div>
      </DialogContent>
    </Dialog>
  );
}
