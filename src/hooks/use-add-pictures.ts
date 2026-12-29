import { useCallback } from "react";
import { toast } from "sonner";
import { MARKDOWN_EDITOR_ID } from "@/constants/markdown";
import { insertText, onOwnLines } from "@/lib/insert-text";
import { addPicture } from "@/lib/local-images";
import { useMarkdownPDF } from "@/providers/markdown-pdf-provider";

export const isPicture = (file: { type: string }) => file.type.startsWith("image/");

const altFor = ({ name }: File) =>
  /^image\.\w+$/i.test(name)
    ? ""
    : name
        .replace(/\.\w+$/, "")
        .replace(/[[\]\\]/g, "")
        .trim();

export function useAddPictures() {
  const { setMarkdown } = useMarkdownPDF();

  return useCallback(
    async (files: File[]) => {
      const editor = document.getElementById(MARKDOWN_EDITOR_ID) as HTMLTextAreaElement | null;
      if (!editor || files.length === 0) return;

      const results = await Promise.allSettled(files.map(async (file) => `![${altFor(file)}](${await addPicture(file)})`));
      const pictures = results.flatMap((result) => (result.status === "fulfilled" ? [result.value] : []));
      const failed = results.length - pictures.length;
      if (failed > 0) {
        toast.error(failed === 1 ? "A picture could not be added" : `${failed} pictures could not be added`, {
          description: "The file may be damaged, or this browser may not allow storing pictures.",
        });
      }
      if (pictures.length === 0) return;

      const { selectionStart, selectionEnd, value } = editor;
      const text = onOwnLines(pictures.join("\n\n"), value.slice(0, selectionStart), value.slice(selectionEnd));
      insertText(editor, text, setMarkdown);
    },
    [setMarkdown],
  );
}
