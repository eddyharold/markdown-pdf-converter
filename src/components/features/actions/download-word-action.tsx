import { useState } from "react";
import { FileType, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { baseName, downloadFile } from "@/lib/download-file";
import { useMarkdownPDF } from "@/providers/markdown-pdf-provider";

export function DownloadWordAction() {
  const { markdown, settings, canExport } = useMarkdownPDF();
  const [isBusy, setIsBusy] = useState(false);

  if (!canExport) return null;

  const download = () => {
    setIsBusy(true);
    const name = `${baseName(settings.fileName)}.docx`;
    import("@/lib/word/build-docx")
      .then(({ buildDocx }) => buildDocx(markdown, settings))
      .then(({ blob, missingPictures }) => {
        downloadFile(name, blob);
        toast.success(`Downloaded ${name}`, {
          id: "download-word",
          description: missingPictures
            ? `${missingPictures === 1 ? "A picture" : `${missingPictures} pictures`} could not be loaded.`
            : undefined,
        });
      })
      .catch((error) => {
        console.error("Error exporting to Word:", error);
        toast.error("The Word file could not be made", { description: "Check your connection, then try again." });
      })
      .finally(() => setIsBusy(false));
  };

  return (
    <Button onClick={download} variant="ghost" disabled={isBusy}>
      {isBusy ? <Loader2 className="animate-spin" /> : <FileType />}
      Download .docx
    </Button>
  );
}
