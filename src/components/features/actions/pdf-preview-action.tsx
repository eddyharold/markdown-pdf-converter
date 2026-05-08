import { Eye } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useMarkdownPDF } from "@/providers/markdown-pdf-provider";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { Kbd } from "@/components/ui/kbd";
import { PDFDocumentPreview } from "../pdf/pdf-document-preview";

export function PDFPreviewAction() {
  const { canExport } = useMarkdownPDF();

  const [previewPDF, setPreviewPDF] = useState(false);

  const handlePreview = useCallback(() => {
    if (!canExport) {
      toast.error("Nothing to preview", {
        description: "Please add some content first.",
      });
      return;
    }

    setPreviewPDF(true);
  }, [canExport]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "p") {
        e.preventDefault();
        handlePreview();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handlePreview]);

  return (
    <>
      <Button onClick={handlePreview} variant="outline" disabled={!canExport} aria-label="Preview PDF">
        <Eye />
        Preview PDF <Kbd>Ctrl + P</Kbd>
      </Button>

      <PDFDocumentPreview open={previewPDF} onOpenChange={setPreviewPDF} />
    </>
  );
}
