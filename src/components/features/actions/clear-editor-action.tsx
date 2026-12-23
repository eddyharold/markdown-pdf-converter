import { Eraser } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useMarkdownPDF } from "@/providers/markdown-pdf-provider";

export function ClearEditorAction() {
  const { markdown, clear } = useMarkdownPDF();

  if (!markdown) return null;

  return (
    <Button onClick={clear} variant="ghost">
      <Eraser />
      Clear
    </Button>
  );
}
