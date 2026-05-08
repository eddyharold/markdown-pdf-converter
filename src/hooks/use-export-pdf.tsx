import { useCallback, useState } from "react";
import { toast } from "sonner";
import { useMarkdownPDF } from "@/providers/markdown-pdf-provider";
import { pdf } from "@react-pdf/renderer";
import { PDFDocument } from "@/components/features/pdf/pdf-document.tsx";
import { preprocessMermaid } from "@/lib/mermaid-preprocess";

interface UsePDFDownloadOptions {
  onSuccess?: () => void;
}

export function useExportPDF({ onSuccess }: UsePDFDownloadOptions = {}) {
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
      const processedMarkdown = await preprocessMermaid(markdown);
      const blob = await pdf(
        <PDFDocument markdown={processedMarkdown} settings={settings} metadata={metadata} />,
      ).toBlob();

      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      const fileName = settings.fileName.endsWith(".pdf") ? settings.fileName : `${settings.fileName}.pdf`;
      link.download = fileName;
      link.click();
      URL.revokeObjectURL(url);

      toast.success("PDF downloaded successfully", {
        description: fileName,
      });

      onSuccess?.();
    } catch (error) {
      console.error("Error downloading PDF:", error);
      toast.error("Failed to download PDF", {
        description: "Please try again.",
      });
    } finally {
      setIsExporting(false);
    }
  }, [markdown, settings, metadata, onSuccess, canExport]);

  return { exportPDF, isExporting };
}
