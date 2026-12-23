import { Eye } from "lucide-react";
import { useMarkdownPDF } from "@/providers/markdown-pdf-provider";
import DOMPurify from "dompurify";
import { marked } from "marked";
import { useMemo } from "react";
import { cn } from "@/lib/utils";

// Markdown may contain raw HTML from an untrusted file. DOMPurify removes scripts;
// styles and forms are dropped too, as they could restyle or imitate the app.
const renderPreview = (markdown: string) =>
  DOMPurify.sanitize(marked(markdown) as string, {
    FORBID_TAGS: ["style", "form"],
    FORBID_ATTR: ["style"],
  });

type MarkdownPreviewProps = {
  className?: string;
};

export function MarkdownPreview({ className }: MarkdownPreviewProps) {
  const { markdown } = useMarkdownPDF();

  const preview = useMemo(() => renderPreview(markdown), [markdown]);

  return (
    <div className={cn("h-full bg-muted/30 px-6 py-4 overflow-auto", className)}>
      <div className="preview-content max-w-none prose" dangerouslySetInnerHTML={{ __html: preview }} />

      {!preview && (
        <div className="h-full flex items-center justify-center text-muted-foreground">
          <div className="text-center">
            <Eye className="h-12 w-12 mx-auto mb-3 opacity-20" />
            <p className="text-sm">Your preview will appear here</p>
            <p className="text-xs mt-1">Start typing in the editor</p>
          </div>
        </div>
      )}
    </div>
  );
}
