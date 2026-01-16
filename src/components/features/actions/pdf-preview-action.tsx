import { Eye, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useMarkdownPDF } from "@/providers/markdown-pdf-provider";
import { lazy, Suspense, useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { Kbd } from "@/components/ui/kbd";

const PDFDocumentPreview = lazy(() =>
  import("../pdf/pdf-document-preview").then((mod) => ({ default: mod.PDFDocumentPreview }))
);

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
      <Button onClick={handlePreview} disabled={!canExport} aria-label="Preview PDF">
        <Eye />
        Preview PDF <Kbd>Ctrl + P</Kbd>
      </Button>

      {previewPDF && (
        <Suspense
          fallback={
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80">
              <Loader2 className="h-8 w-8 animate-spin" />
            </div>
          }
        >
          <PDFDocumentPreview open={previewPDF} onOpenChange={setPreviewPDF} />
        </Suspense>
      )}
    </>
  );
}
