import { useEffect, useRef } from "react";
import { MARKDOWN_EDITOR_PLACEHOLDER } from "@/constants/markdown";
import { useMarkdownPDF } from "@/providers/markdown-pdf-provider";

export function MarkdownEditor() {
  const { markdown, setMarkdown, startNewText } = useMarkdownPDF();
  const editorRef = useRef<HTMLTextAreaElement>(null);

  // Paste, cut, delete or typing over everything: all of them replace the document.
  // The native event, because React's `onBeforeInput` only reports typed text.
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
      value={markdown}
      onChange={(e) => setMarkdown(e.target.value)}
      className="block h-full w-full resize-none bg-transparent p-4 font-mono text-base leading-relaxed placeholder:text-muted-foreground focus:outline-none md:text-sm"
      placeholder={MARKDOWN_EDITOR_PLACEHOLDER}
      spellCheck={false}
      aria-label="Markdown editor"
    />
  );
}
