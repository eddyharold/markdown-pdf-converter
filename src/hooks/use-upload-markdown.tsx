import { useCallback, useRef } from "react";
import { toast } from "sonner";
import type { PDFSettings } from "@/providers/markdown-pdf-provider";

type ReturnALoadedFile = {
  markdown: string;
  settings: Partial<PDFSettings>;
};

interface UseUploadMarkdownOptions {
  onSuccess?: (data: ReturnALoadedFile) => void;
}

export function useUploadMarkdown({ onSuccess }: UseUploadMarkdownOptions = {}) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const triggerFileInput = useCallback(() => {
    fileInputRef.current?.click();
  }, []);

  const uploadMarkdown = useCallback(
    (file: File) => {
      const reader = new FileReader();
      reader.onload = (event) => {
        const content = event.target?.result as string;
        const baseName = file.name.replace(/\.md$|\.markdown$|\.txt$/i, "");

        onSuccess?.({
          markdown: content,
          settings: { fileName: baseName + ".pdf", title: baseName.replace(/[-_]/g, " ") },
        });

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
    [onSuccess]
  );

  return { triggerFileInput, uploadMarkdown, fileInputRef };
}
