import { Button } from "@/components/ui/button";
import { DOCUMENT_STYLES, styleLook } from "@/constants/document-styles";
import { cn } from "@/lib/utils";
import { useMarkdownPDF } from "@/providers/markdown-pdf-provider";
import type { DocumentStyleId } from "@/types/pdf";

/** One-click choice of the look of the PDF, shown above the preview. */
export function StylePicker() {
  const { settings, updateSetting } = useMarkdownPDF();

  const choose = (id: DocumentStyleId) => {
    // Clicking the current style again keeps the adjustments made in the settings
    if (id === settings.style) return;
    const look = styleLook(id);
    updateSetting("style", look.style);
    updateSetting("fontFamily", look.fontFamily);
    updateSetting("headingFont", look.headingFont);
    updateSetting("justify", look.justify);
    updateSetting("codeTheme", look.codeTheme);
    updateSetting("accentColor", look.accentColor);
  };

  return (
    <div
      role="group"
      aria-label="Document style"
      className="flex shrink-0 flex-wrap items-center gap-1 border-b border-border px-3 py-1.5"
    >
      <span className="mr-1 text-xs text-muted-foreground">Style</span>
      {(Object.keys(DOCUMENT_STYLES) as DocumentStyleId[]).map((id) => (
        <Button
          key={id}
          size="sm"
          variant="ghost"
          aria-pressed={settings.style === id}
          onClick={() => choose(id)}
          className={cn("h-7 px-2.5 text-xs", settings.style === id && "bg-muted font-semibold")}
        >
          {DOCUMENT_STYLES[id].label}
        </Button>
      ))}
    </div>
  );
}
