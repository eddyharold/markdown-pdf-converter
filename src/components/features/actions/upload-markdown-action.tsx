import { Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useMarkdownPDF } from "@/providers/markdown-pdf-provider";
import { useEffect } from "react";
import { useUploadMarkdown } from "@/hooks/use-upload-markdown";
import { Kbd } from "@/components/ui/kbd";

export function UploadMarkdownAction() {
  const { setMarkdown, updateSettingBulk } = useMarkdownPDF();

  const {
    triggerFileInput: triggerFileInputUpload,
    uploadMarkdown,
    fileInputRef,
  } = useUploadMarkdown({
    onSuccess: ({ markdown, settings }) => {
      setMarkdown(markdown);
      updateSettingBulk(settings);
    },
  });

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "u") {
        e.preventDefault();
        triggerFileInputUpload();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [triggerFileInputUpload]);

  return (
    <>
      <input
        ref={fileInputRef}
        type="file"
        accept=".md,.markdown,.txt"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) uploadMarkdown(file);
        }}
        className="hidden"
      />

      <Button onClick={triggerFileInputUpload} variant="outline" aria-label="Upload file">
        <Upload />
        Upload file <Kbd>Ctrl + U</Kbd>
      </Button>
    </>
  );
}
