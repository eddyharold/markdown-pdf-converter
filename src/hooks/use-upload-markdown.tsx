import { useCallback, useRef } from "react";
import { toast } from "sonner";
import { useMarkdownPDF } from "@/providers/markdown-pdf-provider";

const SUPPORTED_FILE = /\.(md|markdown|txt)$/i;

export function useUploadMarkdown() {
  const { setMarkdown, updateSettingBulk } = useMarkdownPDF();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const triggerFileInput = useCallback(() => {
    fileInputRef.current?.click();
  }, []);

  const uploadMarkdown = useCallback(
    (file: File) => {
      if (!SUPPORTED_FILE.test(file.name)) {
        toast.error("Unsupported file type", {
          description: "Please use a .md, .markdown or .txt file.",
        });
        return;
      }

      const reader = new FileReader();
      reader.onload = (event) => {
        const content = event.target?.result as string;
        const baseName = file.name.replace(SUPPORTED_FILE, "");

        setMarkdown(content);
        updateSettingBulk({ fileName: baseName + ".pdf", title: baseName.replace(/[-_]/g, " ") });

        toast.success("File loaded successfully", {
          description: file.name,
        });
      };

      reader.onerror = () => {
        toast.error("Failed to read file", {
          description: "Please try again with a valid text file.",
        });
      };

      reader.readAsText(file);
    },
    [setMarkdown, updateSettingBulk]
  );

  return { triggerFileInput, uploadMarkdown, fileInputRef };
}
