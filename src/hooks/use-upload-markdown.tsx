import { useCallback, useRef } from "react";
import { toast } from "sonner";
import { extractPictures } from "@/lib/local-images";
import { useMarkdownPDF } from "@/providers/markdown-pdf-provider";

const SUPPORTED_FILE = /\.(md|markdown|txt)$/i;

export function useUploadMarkdown() {
  const { openDocument } = useMarkdownPDF();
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
      reader.onload = async (event) => {
        const content = await extractPictures(event.target?.result as string);
        openDocument(content, file.name.replace(SUPPORTED_FILE, ""));
      };

      reader.onerror = () => {
        toast.error("Failed to read file", {
          description: "Please try again with a valid text file.",
        });
      };

      reader.readAsText(file);
    },
    [openDocument]
  );

  return { triggerFileInput, uploadMarkdown, fileInputRef };
}
