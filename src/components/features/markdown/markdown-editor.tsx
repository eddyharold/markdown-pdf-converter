import { useState, useCallback, type ChangeEvent, type DragEvent } from "react";
import { Upload } from "lucide-react";
import { useMarkdownPDF } from "@/providers/markdown-pdf-provider";
import { MARKDOWN_EDITOR_PLACEHOLDER } from "@/constants/markdown";
import { useUploadMarkdown } from "@/hooks/use-upload-markdown";
import { cn } from "@/lib/utils";

type MarkdownEditorProps = {
  className?: string;
};

export function MarkdownEditor({ className }: MarkdownEditorProps) {
  const { markdown, setMarkdown } = useMarkdownPDF();

  const [isDragging, setIsDragging] = useState(false);

  const { uploadMarkdown } = useUploadMarkdown();

  const handleDragOver = useCallback((e: DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback(
    (e: DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      setIsDragging(false);

      const file = e.dataTransfer.files[0];
      if (file && (file.name.endsWith(".md") || file.name.endsWith(".markdown") || file.name.endsWith(".txt"))) {
        uploadMarkdown(file);
      }
    },
    [uploadMarkdown],
  );

  const handleTextareaChange = (e: ChangeEvent<HTMLTextAreaElement>) => {
    setMarkdown(e.target.value);
  };

  return (
    <div
      className={cn("relative h-full overflow-hidden drop-zone", isDragging && "dragging", className)}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      <textarea
        value={markdown}
        onChange={handleTextareaChange}
        className="font-mono text-xs leading-relaxed placeholder:text-muted-foreground w-full h-full resize-none bg-transparent p-4 focus:outline-none"
        placeholder={MARKDOWN_EDITOR_PLACEHOLDER}
        spellCheck={false}
        aria-label="Markdown editor"
      />

      {isDragging && (
        <div className="absolute inset-0 flex items-center justify-center bg-primary/10 border-2 border-dashed border-primary rounded-lg">
          <div className="text-center">
            <Upload className="h-12 w-12 mx-auto mb-2 text-primary" />
            <p className="text-primary font-medium">Drop your markdown file here</p>
          </div>
        </div>
      )}
    </div>
  );
}
