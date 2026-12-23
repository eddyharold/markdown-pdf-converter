import { FolderOpen } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { shortcutLabel, useShortcut } from "@/hooks/use-shortcut";
import { useUploadMarkdown } from "@/hooks/use-upload-markdown";

const SHORTCUT_KEYS = ["u"];

export function UploadMarkdownAction() {
  const { triggerFileInput, uploadMarkdown, fileInputRef } = useUploadMarkdown();

  useShortcut(SHORTCUT_KEYS, triggerFileInput);

  return (
    <>
      <input
        ref={fileInputRef}
        type="file"
        accept=".md,.markdown,.txt"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) uploadMarkdown(file);
          // Lets the same file be opened again after an edit
          e.target.value = "";
        }}
        className="hidden"
        aria-label="Markdown file"
      />

      <Tooltip>
        <TooltipTrigger asChild>
          <Button onClick={triggerFileInput} variant="outline">
            <FolderOpen />
            Open file
          </Button>
        </TooltipTrigger>
        <TooltipContent>Or drop it anywhere on the page ({shortcutLabel("u")})</TooltipContent>
      </Tooltip>
    </>
  );
}
