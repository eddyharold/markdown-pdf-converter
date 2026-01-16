import { Download, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useMarkdownPDF } from "@/providers/markdown-pdf-provider";
import { useExportPDF } from "@/hooks/use-export-pdf";
import { useEffect } from "react";
import { Kbd } from "@/components/ui/kbd";

export function PDFExportAction() {
  const { canExport } = useMarkdownPDF();

  const { exportPDF, isExporting } = useExportPDF();

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "e") {
        e.preventDefault();
        exportPDF();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [exportPDF]);

  return (
    <Button onClick={exportPDF} disabled={isExporting || !canExport} aria-label="Export PDF">
      {isExporting ? <Loader2 className="animate-spin" /> : <Download />}
      Export PDF <Kbd>Ctrl + E</Kbd>
    </Button>
  );
}
