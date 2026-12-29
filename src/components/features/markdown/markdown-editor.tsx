import { useEffect, useRef } from "react";
import { MARKDOWN_EDITOR_ID, MARKDOWN_EDITOR_PLACEHOLDER } from "@/constants/markdown";
import { useEditorKeys } from "@/hooks/use-editor-keys";
import { useRichPaste } from "@/hooks/use-rich-paste";
import { registerEditor } from "@/lib/scroll-sync";
import { useMarkdownPDF } from "@/providers/markdown-pdf-provider";

export function MarkdownEditor() {
  const { markdown, setMarkdown, startNewText } = useMarkdownPDF();
  const editorRef = useRef<HTMLTextAreaElement>(null);
  const handlePaste = useRichPaste();
  const handleKeyDown = useEditorKeys();

  useEffect(() => {
    if (editorRef.current) return registerEditor(editorRef.current);
  }, []);

  useEffect(() => {
    const editor = editorRef.current;
    if (!editor) return;
    const handleBeforeInput = ({ inputType }: InputEvent) => {
      const { selectionStart, selectionEnd, value } = editor;
      const replacesAll = selectionStart === 0 && selectionEnd === value.length;
      if (replacesAll && !inputType.startsWith("history")) startNewText();
    };
    editor.addEventListener("beforeinput", handleBeforeInput);
    return () => editor.removeEventListener("beforeinput", handleBeforeInput);
  }, [startNewText]);

  return (
    <textarea
      ref={editorRef}
      id={MARKDOWN_EDITOR_ID}
      value={markdown}
      onChange={(e) => setMarkdown(e.target.value)}
      onPaste={handlePaste}
      onKeyDown={handleKeyDown}
      className="block h-full w-full resize-none bg-transparent p-4 font-mono text-base leading-relaxed placeholder:text-muted-foreground focus:outline-none md:text-sm"
      placeholder={MARKDOWN_EDITOR_PLACEHOLDER}
      spellCheck={false}
      aria-label="Markdown editor"
    />
  );
}
