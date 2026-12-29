import { useCallback, useRef, type KeyboardEvent } from "react";
import { continueLine, indentLines, makeLink, toggleWrap, type TextEdit } from "@/lib/editor-commands";
import { insertText } from "@/lib/insert-text";
import { useMarkdownPDF } from "@/providers/markdown-pdf-provider";

export function useEditorKeys() {
  const { setMarkdown } = useMarkdownPDF();
  const letTabLeave = useRef(false);

  return useCallback(
    (event: KeyboardEvent<HTMLTextAreaElement>) => {
      if (event.nativeEvent.isComposing) return;

      const editor = event.currentTarget;
      const { value, selectionStart: start, selectionEnd: end } = editor;
      const { key, shiftKey, altKey } = event;
      const command = event.ctrlKey || event.metaKey;

      let edit: TextEdit | null = null;
      if (command && !altKey && !shiftKey) {
        const letter = key.toLowerCase();
        if (letter === "b") edit = toggleWrap(value, start, end, "**");
        else if (letter === "i") edit = toggleWrap(value, start, end, "*");
        else if (letter === "k") edit = makeLink(value, start, end);
      } else if (!command && !altKey) {
        if (key === "Enter" && !shiftKey) edit = continueLine(value, start, end);
        else if (key === "Tab" && !letTabLeave.current) edit = indentLines(value, start, end, shiftKey);
      }

      if (key !== "Shift") letTabLeave.current = key === "Escape";
      if (!edit) return;
      event.preventDefault();

      editor.setSelectionRange(edit.from, edit.to);
      if (edit.insert || edit.from !== edit.to) insertText(editor, edit.insert, setMarkdown);
      editor.setSelectionRange(...edit.select);
    },
    [setMarkdown],
  );
}
