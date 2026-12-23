import { useEffect, useState } from "react";
import { FileText } from "lucide-react";
import { useUploadMarkdown } from "@/hooks/use-upload-markdown";

const hasFiles = (e: DragEvent) => e.dataTransfer?.types.includes("Files") ?? false;

/** Accepts a file dropped anywhere: outside a drop zone, the browser would leave the app to open it. */
export function FileDropZone() {
  const { uploadMarkdown } = useUploadMarkdown();
  const [isDragging, setIsDragging] = useState(false);

  useEffect(() => {
    const handleDragOver = (e: DragEvent) => {
      if (!hasFiles(e)) return;
      e.preventDefault();
      setIsDragging(true);
    };
    const handleDragLeave = (e: DragEvent) => {
      // Null when the pointer leaves the window, not when it moves between elements
      if (!e.relatedTarget) setIsDragging(false);
    };
    const handleDrop = (e: DragEvent) => {
      if (!hasFiles(e)) return;
      e.preventDefault();
      setIsDragging(false);
      const file = e.dataTransfer?.files[0];
      if (file) uploadMarkdown(file);
    };

    window.addEventListener("dragover", handleDragOver);
    window.addEventListener("dragleave", handleDragLeave);
    window.addEventListener("drop", handleDrop);
    return () => {
      window.removeEventListener("dragover", handleDragOver);
      window.removeEventListener("dragleave", handleDragLeave);
      window.removeEventListener("drop", handleDrop);
    };
  }, [uploadMarkdown]);

  if (!isDragging) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 p-6 backdrop-blur-sm">
      <div className="flex flex-col items-center gap-3 rounded-xl border-2 border-dashed border-primary bg-card px-16 py-12">
        <FileText className="size-12 text-primary" />
        <p className="font-medium">Drop your Markdown file here</p>
        <p className="text-sm text-muted-foreground">.md, .markdown or .txt</p>
      </div>
    </div>
  );
}
