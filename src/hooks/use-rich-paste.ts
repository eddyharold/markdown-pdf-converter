import { useCallback, type ClipboardEvent } from "react";
import { toast } from "sonner";
import { htmlToMarkdown } from "@/lib/html-to-markdown";
import { useMarkdownPDF } from "@/providers/markdown-pdf-provider";

const LOOKS_LIKE_MARKDOWN = /^ {0,3}(#{1,6} |```)|\*\*[^\s*][^\n]*\*\*|\]\((https?:|#)/m;

const isInCodeBlock = (before: string) => (before.match(/^ {0,3}```/gm)?.length ?? 0) % 2 === 1;

function asBlock(markdown: string, before: string, after: string): string {
  if (!/^(#{1,6} |- |\d+\. |> |\||```|\$\$)/.test(markdown) && !markdown.includes("\n\n")) return markdown;
  const lead = !before || before.endsWith("\n\n") ? "" : before.endsWith("\n") ? "\n" : "\n\n";
  const trail = !after || after.startsWith("\n\n") ? "" : after.startsWith("\n") ? "\n" : "\n\n";
  return `${lead}${markdown}${trail}`;
}

export function useRichPaste() {
  const { setMarkdown, startNewText } = useMarkdownPDF();

  return useCallback(
    (event: ClipboardEvent<HTMLTextAreaElement>) => {
      const data = event.clipboardData;
      if (data.types.includes("vscode-editor-data")) return;

      const editor = event.currentTarget;
      const { selectionStart, selectionEnd, value } = editor;
      const html = data.getData("text/html");
      const plain = data.getData("text/plain").replace(/\r\n?/g, "\n");
      if (!html || LOOKS_LIKE_MARKDOWN.test(plain) || isInCodeBlock(value.slice(0, selectionStart))) return;

      const converted = htmlToMarkdown(html);
      if (!converted?.markdown || converted.markdown === plain.trim()) return;
      event.preventDefault();

      const insert = (text: string) => {
        editor.focus();
        if (!document.execCommand("insertText", false, text)) {
          editor.setRangeText(text, editor.selectionStart, editor.selectionEnd, "end");
          setMarkdown(editor.value);
        }
      };

      if (selectionStart === 0 && selectionEnd === value.length) startNewText();
      const inserted = asBlock(converted.markdown, value.slice(0, selectionStart), value.slice(selectionEnd));
      insert(inserted);

      const usePlainText = () => {
        if (editor.value.slice(selectionStart, selectionStart + inserted.length) !== inserted) {
          toast.info("The pasted text has changed since, so it was left as it is");
          return;
        }
        editor.focus();
        editor.setSelectionRange(selectionStart, selectionStart + inserted.length);
        insert(plain);
      };

      const { skippedImages } = converted;
      toast.success("Formatting pasted as Markdown", {
        id: "rich-paste",
        description: skippedImages
          ? `${skippedImages === 1 ? "A picture" : `${skippedImages} pictures`} could not come along: only pictures with a web address can.`
          : undefined,
        action: { label: "Use plain text", onClick: usePlainText },
        duration: 8000,
      });
    },
    [setMarkdown, startNewText],
  );
}
