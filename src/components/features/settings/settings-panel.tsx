import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet";
// import { Check } from "lucide-react";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { useMarkdownPDF } from "@/providers/markdown-pdf-provider";
// import { PDF_THEME, PDF_THEME_DESCRIPTIONS } from "@/constants/pdf";
import type { HeadingLevel } from "@/types/pdf";
import { Field, FieldDescription, FieldGroup, FieldLabel, FieldLegend, FieldSeparator, FieldSet } from "@/components/ui/field";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";

interface SettingsPanelProps {
  openSettings: boolean;
  setOpenSettings: (show: boolean) => void;
}

export function SettingsPanel({ openSettings, setOpenSettings }: SettingsPanelProps) {
  const { settings, updateSetting } = useMarkdownPDF();

  return (
    <Sheet open={openSettings} onOpenChange={setOpenSettings}>
      <SheetContent side="right" className="overflow-y-auto p-0 sm:max-w-2xl">
        <SheetHeader className="p-4 border-b">
          <SheetTitle>Settings</SheetTitle>
          <SheetDescription>Configure your PDF export settings</SheetDescription>
        </SheetHeader>

        <div className="px-4">
          <FieldGroup>
            <FieldSet>
              <FieldLegend>Document Info</FieldLegend>
              <FieldDescription>Configure the document information</FieldDescription>
              <FieldGroup className="gap-3">
                <Field>
                  <FieldLabel htmlFor="setting-filename-field">Filename</FieldLabel>
                  <Input
                    id="setting-filename-field"
                    value={settings.fileName}
                    onChange={(e) => updateSetting("fileName", e.target.value)}
                    placeholder="ex: markdown-pdf-document"
                  />
                </Field>

                <Field>
                  <FieldLabel htmlFor="setting-title-field">Document Title</FieldLabel>
                  <Input
                    id="setting-title-field"
                    value={settings.title}
                    onChange={(e) => updateSetting("title", e.target.value)}
                    placeholder="ex: Markdown PDF Document"
                  />
                </Field>

                <Field>
                  <FieldLabel htmlFor="setting-author-field">Author</FieldLabel>
                  <Input
                    id="setting-author-field"
                    value={settings.author}
                    onChange={(e) => updateSetting("author", e.target.value)}
                    placeholder="ex: Harorudo"
                  />
                </Field>

                <Field>
                  <FieldLabel htmlFor="setting-subject-field">Subject</FieldLabel>
                  <Input
                    id="setting-subject-field"
                    value={settings.subject}
                    onChange={(e) => updateSetting("subject", e.target.value)}
                    placeholder="ex: Subject"
                  />
                </Field>
              </FieldGroup>
            </FieldSet>

            {/* <FieldSeparator />

            <FieldSet>
              <FieldLegend>PDF Theme</FieldLegend>
              <FieldDescription>Select the theme that sweet your taste</FieldDescription>

              <div className="grid gap-3">
                {(Object.keys(PDF_THEME) as PDFThemeName[]).map((themeName) => {
                  const { description, preview } = PDF_THEME_DESCRIPTIONS[themeName];
                  const isSelected = settings.theme === themeName;

                  return (
                    <button
                      key={themeName}
                      type="button"
                      onClick={() => updateSetting("theme", themeName)}
                      className={cn(
                        "relative flex items-start gap-3 p-3 rounded-lg border-2 text-left transition-all",
                        isSelected ? "border-primary bg-primary/5" : "border-border hover:border-primary/50 hover:bg-accent/50"
                      )}
                      aria-pressed={isSelected}
                    >
                      <div className={cn("w-2 h-12 rounded-full shrink-0", preview)} />

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between">
                          <span className="font-medium capitalize">{themeName}</span>
                          {isSelected && <Check className="h-4 w-4 text-primary shrink-0" />}
                        </div>
                        <p className="text-xs text-muted-foreground mt-0.5">{description}</p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </FieldSet> */}

            <FieldSeparator />

            <FieldSet>
              <FieldLegend>Bookmarks</FieldLegend>
              <FieldDescription>Configure PDF bookmarks for navigation</FieldDescription>
              <FieldGroup className="gap-3">
                <div className="flex items-center gap-2">
                  <Checkbox
                    id="setting-bookmark-enabled"
                    checked={settings.bookmark.enabled}
                    onCheckedChange={(checked: boolean | "indeterminate") =>
                      updateSetting("bookmark", { ...settings.bookmark, enabled: checked === true })
                    }
                  />
                  <Label htmlFor="setting-bookmark-enabled" className="cursor-pointer">
                    Enable bookmarks
                  </Label>
                </div>

                {settings.bookmark.enabled && (
                  <Field>
                    <FieldLabel>Heading levels to bookmark</FieldLabel>
                    <div className="flex flex-wrap gap-2">
                      {([1, 2, 3, 4, 5, 6] as HeadingLevel[]).map((level) => {
                        const isSelected = settings.bookmark.levels.includes(level);
                        return (
                          <button
                            key={level}
                            type="button"
                            onClick={() => {
                              const newLevels = isSelected
                                ? settings.bookmark.levels.filter((l) => l !== level)
                                : [...settings.bookmark.levels, level].sort((a, b) => a - b);
                              updateSetting("bookmark", { ...settings.bookmark, levels: newLevels });
                            }}
                            className={cn(
                              "px-3 py-1.5 text-sm rounded-md border transition-all",
                              isSelected
                                ? "bg-primary text-primary-foreground border-primary"
                                : "bg-background border-input hover:bg-accent hover:text-accent-foreground"
                            )}
                          >
                            H{level}
                          </button>
                        );
                      })}
                    </div>
                  </Field>
                )}
              </FieldGroup>
            </FieldSet>

            <FieldSeparator />

            <div className="rounded-lg bg-accent p-3">
              <h4 className="font-medium mb-2">Quick Tips</h4>
              <ul className="text-sm list-disc list-inside text-muted-foreground space-y-1">
                <li>
                  Use <code className="bg-background px-1 rounded font-mono">~~~</code> for page breaks
                </li>
                <li>Images work with http/https URLs</li>
                <li>Bookmarks create a navigation panel in PDF readers</li>
              </ul>
            </div>
          </FieldGroup>
        </div>
      </SheetContent>
    </Sheet>
  );
}
