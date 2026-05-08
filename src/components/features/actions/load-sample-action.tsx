import { BookOpen } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useMarkdownPDF } from "@/providers/markdown-pdf-provider";
import { useCallback } from "react";
import { SAMPLE_MARKDOWN } from "@/constants/markdown";
import { toast } from "sonner";

export function LoadSampleAction() {
  const { setMarkdown, updateSettingBulk } = useMarkdownPDF();

  const loadSample = useCallback(() => {
    setMarkdown(SAMPLE_MARKDOWN);

    updateSettingBulk({
      title: "Sample Document",
      fileName: "sample-document.pdf",
    });

    toast.success("Sample loaded", {
      description: "You can now preview and export the sample document.",
    });
  }, [setMarkdown, updateSettingBulk]);

  return (
    <Button onClick={loadSample} variant="outline" aria-label="Load sample">
      <BookOpen />
      Load sample
    </Button>
  );
}
