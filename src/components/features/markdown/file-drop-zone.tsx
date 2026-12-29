import { useEffect, useState } from "react";
import { FileText } from "lucide-react";
import { isPicture, useAddPictures } from "@/hooks/use-add-pictures";
import { useUploadMarkdown } from "@/hooks/use-upload-markdown";

const hasFiles = (e: DragEvent) => e.dataTransfer?.types.includes("Files") ?? false;

export function FileDropZone() {
  const { uploadMarkdown } = useUploadMarkdown();
  const addPictures = useAddPictures();
  const [dragged, setDragged] = useState<"document" | "pictures" | null>(null);

  useEffect(() => {
    const handleDragOver = (e: DragEvent) => {
      if (!hasFiles(e)) return;
      e.preventDefault();
      const items = Array.from(e.dataTransfer!.items);
      setDragged(items.length > 0 && items.every(isPicture) ? "pictures" : "document");
    };
    const handleDragLeave = (e: DragEvent) => {
      if (!e.relatedTarget) setDragged(null);
    };
    const handleDrop = (e: DragEvent) => {
      if (!hasFiles(e)) return;
      e.preventDefault();
      setDragged(null);
      const files = Array.from(e.dataTransfer?.files ?? []);
      const file = files.find((candidate) => !isPicture(candidate));
      if (file) uploadMarkdown(file);
      else void addPictures(files);
    };

    window.addEventListener("dragover", handleDragOver);
    window.addEventListener("dragleave", handleDragLeave);
    window.addEventListener("drop", handleDrop);
    return () => {
      window.removeEventListener("dragover", handleDragOver);
      window.removeEventListener("dragleave", handleDragLeave);
      window.removeEventListener("drop", handleDrop);
    };
  }, [uploadMarkdown, addPictures]);

  if (!dragged) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 p-6 backdrop-blur-sm">
      <div className="flex flex-col items-center gap-3 rounded-xl border-2 border-dashed border-primary bg-card px-16 py-12">
        <FileText className="size-12 text-primary" />
        <p className="font-medium">{dragged === "pictures" ? "Drop your pictures here" : "Drop your Markdown file here"}</p>
        <p className="text-sm text-muted-foreground">
          {dragged === "pictures" ? "They are added where the cursor is" : ".md, .markdown or .txt"}
        </p>
      </div>
    </div>
  );
}
