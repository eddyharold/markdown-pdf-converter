import { useCallback, useState } from "react";
import { Loader2, Printer } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { useMarkdownPDF } from "@/providers/markdown-pdf-provider";

/** Prototype: PDF through the browser's print engine, next to the react-pdf export. */
export function PrintAction() {
  const { markdown, settings, canExport } = useMarkdownPDF();
  const [isPreparing, setIsPreparing] = useState(false);

  const handlePrint = useCallback(async () => {
    setIsPreparing(true);
    try {
      const { printDocument } = await import("@/lib/print/print-document");
      await printDocument(markdown, settings);
    } catch (error) {
      console.error("Error printing document:", error);
      toast.error("Failed to open the print view", { description: "Please try again." });
    } finally {
      setIsPreparing(false);
    }
  }, [markdown, settings]);

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button onClick={handlePrint} variant="outline" disabled={isPreparing || !canExport} aria-label="Print or save as PDF">
          {isPreparing ? <Loader2 className="animate-spin" /> : <Printer />}
          Print / PDF
        </Button>
      </TooltipTrigger>
      <TooltipContent>
        <p>Choose "Save as PDF" in the print dialog</p>
      </TooltipContent>
    </Tooltip>
  );
}
