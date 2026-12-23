import { useCallback, useState } from "react";
import { toast } from "sonner";
import { useMarkdownPDF } from "@/providers/markdown-pdf-provider";

export function useExportPDF() {
  const { markdown, settings, metadata, canExport } = useMarkdownPDF();

  const [isExporting, setIsExporting] = useState(false);

  const exportPDF = useCallback(async () => {
    if (!canExport) {
      toast.error("Nothing to export", {
        description: "Please add some content first.",
      });
      return;
    }

    setIsExporting(true);

    try {
      // Loaded on demand: the PDF engine is by far the largest part of the app
      const [{ renderPDF }, { preprocessMermaid }] = await Promise.all([
        import("@/lib/render-pdf"),
        import("@/lib/mermaid-preprocess"),
      ]);
      const processedMarkdown = await preprocessMermaid(markdown);
      const blob = await renderPDF({ markdown: processedMarkdown, settings, metadata });

      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      const fileName = settings.fileName.endsWith(".pdf") ? settings.fileName : `${settings.fileName}.pdf`;
      link.download = fileName;
      link.click();
      URL.revokeObjectURL(url);

      toast.success("PDF downloaded", {
        description: fileName,
      });
    } catch (error) {
      console.error("Error downloading PDF:", error);
      toast.error("Failed to download PDF", {
        description: "Please try again.",
      });
    } finally {
      setIsExporting(false);
    }
  }, [markdown, settings, metadata, canExport]);

  return { exportPDF, isExporting };
}
