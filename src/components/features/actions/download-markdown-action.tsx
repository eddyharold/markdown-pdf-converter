import { useCallback } from "react";
import { FileDown } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useShortcut } from "@/hooks/use-shortcut";
import { baseName, downloadFile } from "@/lib/download-file";
import { embedPictures } from "@/lib/local-images";
import { useMarkdownPDF } from "@/providers/markdown-pdf-provider";

const SHORTCUT_KEYS = ["s"];

export function DownloadMarkdownAction() {
  const { markdown, settings, canExport } = useMarkdownPDF();

  const download = useCallback(async () => {
    if (!canExport) return;
    const name = `${baseName(settings.fileName)}.md`;
    downloadFile(name, await embedPictures(markdown), "text/markdown");
    toast.success(`Downloaded ${name}`, { id: "download-markdown" });
  }, [canExport, markdown, settings.fileName]);

  useShortcut(SHORTCUT_KEYS, download);

  if (!canExport) return null;

  return (
    <Button onClick={download} variant="ghost">
      <FileDown />
      Download .md
    </Button>
  );
}
