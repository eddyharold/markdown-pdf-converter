import { Download, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { useExportPDF } from "@/hooks/use-export-pdf";
import { useMarkdownPDF } from "@/providers/markdown-pdf-provider";

/** Direct download with the react-pdf engine, whose layout is simpler than the preview. */
export function PDFExportAction() {
  const { canExport } = useMarkdownPDF();
  const { exportPDF, isExporting } = useExportPDF();

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button onClick={exportPDF} variant="ghost" disabled={isExporting || !canExport}>
          {isExporting ? <Loader2 className="animate-spin" /> : <Download />}
          <span className="max-sm:sr-only">Quick download</span>
        </Button>
      </TooltipTrigger>
      <TooltipContent className="max-w-64">
        One click, but a simpler layout: no formulas or flowcharts, and pages may break differently from the preview
      </TooltipContent>
    </Tooltip>
  );
}
