import { BookOpen } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SAMPLE_MARKDOWN } from "@/constants/markdown";
import { useMarkdownPDF } from "@/providers/markdown-pdf-provider";

export function LoadSampleAction() {
  const { openDocument } = useMarkdownPDF();

  return (
    <Button onClick={() => openDocument(SAMPLE_MARKDOWN, "quarterly-report")} variant="outline">
      <BookOpen />
      Try an example
    </Button>
  );
}
