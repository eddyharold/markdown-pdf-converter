import { Delete } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useMarkdownPDF } from "@/providers/markdown-pdf-provider";
import { useEffect } from "react";
import { Kbd } from "@/components/ui/kbd";

export function ResetEditorAction() {
  const { reset } = useMarkdownPDF();

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "esc") {
        e.preventDefault();
        reset();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [reset]);

  return (
    <Button onClick={reset} variant="ghost" aria-label="Reset editor">
      <Delete />
      Reset editor <Kbd>Ctrl + ESC</Kbd>
    </Button>
  );
}
