import { MARKDOWN_EDITOR_PLACEHOLDER } from "@/constants/markdown";
import { useMarkdownPDF } from "@/providers/markdown-pdf-provider";

export function MarkdownEditor() {
  const { markdown, setMarkdown } = useMarkdownPDF();

  return (
    <textarea
      value={markdown}
      onChange={(e) => setMarkdown(e.target.value)}
      className="block h-full w-full resize-none bg-transparent p-4 font-mono text-base leading-relaxed placeholder:text-muted-foreground focus:outline-none md:text-sm"
      placeholder={MARKDOWN_EDITOR_PLACEHOLDER}
      spellCheck={false}
      aria-label="Markdown editor"
    />
  );
}
