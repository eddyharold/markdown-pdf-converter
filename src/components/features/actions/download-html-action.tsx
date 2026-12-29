import { useState } from "react";
import { CodeXml, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { baseName, downloadFile } from "@/lib/download-file";
import { useMarkdownPDF } from "@/providers/markdown-pdf-provider";

export function DownloadHtmlAction() {
  const { markdown, settings, canExport } = useMarkdownPDF();
  const [isBusy, setIsBusy] = useState(false);

  if (!canExport) return null;

  const download = () => {
    setIsBusy(true);
    const name = `${baseName(settings.fileName)}.html`;
    import("@/lib/print/build-print-html")
      .then(({ buildPrintHtml }) => buildPrintHtml(markdown, settings, "web"))
      .then((html) => {
        downloadFile(name, html, "text/html");
        toast.success(`Downloaded ${name}`, { id: "download-html" });
      })
      .catch((error) => {
        console.error("Error exporting HTML:", error);
        toast.error("The web page could not be made", { description: "Check your connection, then try again." });
      })
      .finally(() => setIsBusy(false));
  };

  return (
    <Button onClick={download} variant="ghost" disabled={isBusy}>
      {isBusy ? <Loader2 className="animate-spin" /> : <CodeXml />}
      Download .html
    </Button>
  );
}
