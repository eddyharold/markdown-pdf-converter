import { useCallback, useState } from "react";
import { FileDown, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { shortcutLabel, useShortcut } from "@/hooks/use-shortcut";
import { useMarkdownPDF } from "@/providers/markdown-pdf-provider";

// Ctrl + P too: the browser would otherwise print the app itself
const SHORTCUT_KEYS = ["e", "p"];
const GUIDE_SEEN_KEY = "md-to-pdf:save-guide-seen";

const wasGuideSeen = () => {
  try {
    return localStorage.getItem(GUIDE_SEEN_KEY) !== null;
  } catch {
    return false;
  }
};

export function SavePDFAction() {
  const { markdown, settings, canExport } = useMarkdownPDF();
  const [isPreparing, setIsPreparing] = useState(false);
  const [showGuide, setShowGuide] = useState(false);

  const print = useCallback(async () => {
    setShowGuide(false);
    setIsPreparing(true);
    try {
      const { printDocument } = await import("@/lib/print/print-document");
      await printDocument(markdown, settings);
    } catch (error) {
      console.error("Error printing document:", error);
      toast.error("The PDF could not be prepared", { description: "Please try again." });
    } finally {
      setIsPreparing(false);
    }
  }, [markdown, settings]);

  const save = useCallback(() => {
    if (isPreparing) return;
    if (!canExport) {
      toast.error("Nothing to save yet", { description: "Write something or open a file first." });
    } else if (wasGuideSeen()) {
      void print();
    } else {
      setShowGuide(true);
    }
  }, [canExport, isPreparing, print]);

  useShortcut(SHORTCUT_KEYS, save);

  const confirmGuide = () => {
    try {
      localStorage.setItem(GUIDE_SEEN_KEY, "1");
    } catch {
      // Storage disabled: the guide simply shows again next time
    }
    void print();
  };

  return (
    <>
      <Tooltip>
        <TooltipTrigger asChild>
          <Button onClick={save} disabled={isPreparing || !canExport}>
            {isPreparing ? <Loader2 className="animate-spin" /> : <FileDown />}
            Save as PDF
          </Button>
        </TooltipTrigger>
        <TooltipContent>Same result as the preview ({shortcutLabel("e")})</TooltipContent>
      </Tooltip>

      <Dialog open={showGuide} onOpenChange={setShowGuide}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>One last step in your browser</DialogTitle>
            <DialogDescription>
              Your browser's print window will open. Choose PDF there, and nothing goes to your printer.
            </DialogDescription>
          </DialogHeader>
          <ol className="list-decimal space-y-2 pl-5 text-sm">
            <li>
              Under <strong>Destination</strong>, choose <strong>Save as PDF</strong> (or “Save to PDF”).
            </li>
            <li>
              Leave <strong>Paper size</strong> and <strong>Margins</strong> as they are, so the pages match the preview.
            </li>
            <li>
              Click <strong>Save</strong> and pick a folder.
            </li>
          </ol>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowGuide(false)}>
              Cancel
            </Button>
            <Button onClick={confirmGuide}>Continue</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
