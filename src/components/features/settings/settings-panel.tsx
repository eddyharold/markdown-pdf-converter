import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useMarkdownPDF } from "@/providers/markdown-pdf-provider";
import { accentOf } from "@/lib/document-style";
import { StyleSettings } from "@/components/features/settings/style-settings";
import type { CoverLayout, PaginationFormat, PaginationPosition, TocDepth } from "@/types/pdf";
import { Field, FieldDescription, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";

const TAB_CLASS =
  "flex-none rounded-none border-0 border-b-2 border-transparent px-3 py-2.5 data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:shadow-none dark:data-[state=active]:border-primary dark:data-[state=active]:bg-transparent";

interface SettingsPanelProps {
  openSettings: boolean;
  setOpenSettings: (show: boolean) => void;
}

export function SettingsPanel({ openSettings, setOpenSettings }: SettingsPanelProps) {
  const { settings, customNames, updateSetting } = useMarkdownPDF();

  return (
    <Sheet open={openSettings} onOpenChange={setOpenSettings} modal={false}>
      <SheetContent side="left" className="w-full gap-0 p-0 sm:max-w-2xl" onInteractOutside={(e) => e.preventDefault()}>
        <SheetHeader className="p-4 border-b">
          <SheetTitle>Settings</SheetTitle>
          <SheetDescription>Changes show in the preview right away</SheetDescription>
        </SheetHeader>

        <Tabs defaultValue="document" className="min-h-0 w-full flex-1">
          <TabsList className="w-full justify-start overflow-x-auto rounded-none border-b bg-transparent px-4 h-auto p-0">
            <TabsTrigger value="document" className={TAB_CLASS}>
              Document
            </TabsTrigger>
            <TabsTrigger value="style" className={TAB_CLASS}>
              Style
            </TabsTrigger>
            <TabsTrigger value="cover" className={TAB_CLASS}>
              Cover
            </TabsTrigger>
            <TabsTrigger value="contents" className={TAB_CLASS}>
              Contents
            </TabsTrigger>
            <TabsTrigger value="pagination" className={TAB_CLASS}>
              Header &amp; footer
            </TabsTrigger>
          </TabsList>

          <div className="min-h-0 flex-1 overflow-y-auto p-4">
            <TabsContent value="document" className="m-0">
              <FieldGroup className="gap-3">
                <FieldDescription>
                  The file name is suggested when you save. Title, author and subtitle appear on the cover page
                  {settings.cover.enabled ? (
                    "."
                  ) : (
                    <>
                      , which is off.{" "}
                      <button
                        type="button"
                        onClick={() => updateSetting("cover", { ...settings.cover, enabled: true })}
                        className="font-medium text-foreground underline underline-offset-4"
                      >
                        Turn on the cover page
                      </button>
                    </>
                  )}{" "}
                  Leave the file name or title empty to take it from the opened file or the first heading.
                </FieldDescription>

                <Field>
                  <FieldLabel htmlFor="setting-filename-field">Filename</FieldLabel>
                  <Input
                    id="setting-filename-field"
                    value={customNames.fileName}
                    onChange={(e) => updateSetting("fileName", e.target.value)}
                    placeholder={settings.fileName}
                  />
                </Field>

                <Field>
                  <FieldLabel htmlFor="setting-title-field">Document Title</FieldLabel>
                  <Input
                    id="setting-title-field"
                    value={customNames.title}
                    onChange={(e) => updateSetting("title", e.target.value)}
                    placeholder={settings.title}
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
                  <FieldLabel htmlFor="setting-subject-field">Subtitle</FieldLabel>
                  <Input
                    id="setting-subject-field"
                    value={settings.subject}
                    onChange={(e) => updateSetting("subject", e.target.value)}
                    placeholder="ex: Results for Q3 2026"
                  />
                </Field>
              </FieldGroup>
            </TabsContent>

            <TabsContent value="style" className="m-0">
              <StyleSettings />
            </TabsContent>

            <TabsContent value="cover" className="m-0">
              <FieldGroup className="gap-3">
                <FieldDescription>Add a styled cover page before the document content</FieldDescription>

                <div className="flex items-center gap-2">
                  <Checkbox
                    id="setting-cover-enabled"
                    checked={settings.cover.enabled}
                    onCheckedChange={(checked) =>
                      updateSetting("cover", { ...settings.cover, enabled: checked === true })
                    }
                  />
                  <Label htmlFor="setting-cover-enabled" className="cursor-pointer">
                    Enable cover page
                  </Label>
                </div>

                {settings.cover.enabled && (
                  <>
                    <Field>
                      <FieldLabel htmlFor="setting-cover-layout">Layout</FieldLabel>
                      <Select
                        value={settings.cover.layout}
                        onValueChange={(value) =>
                          updateSetting("cover", { ...settings.cover, layout: value as CoverLayout })
                        }
                      >
                        <SelectTrigger id="setting-cover-layout">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="minimal">Minimal — title top, footer bottom</SelectItem>
                          <SelectItem value="centered">Centered — everything aligned center</SelectItem>
                        </SelectContent>
                      </Select>
                    </Field>

                    <Field>
                      <FieldLabel htmlFor="setting-cover-accent">Accent color</FieldLabel>
                      <div className="flex items-center gap-2">
                        <input
                          id="setting-cover-accent"
                          type="color"
                          value={settings.cover.accentColor || accentOf(settings)}
                          onChange={(e) => updateSetting("cover", { ...settings.cover, accentColor: e.target.value })}
                          className="h-9 w-12 rounded-md border border-input bg-background cursor-pointer"
                        />
                        <Input
                          value={settings.cover.accentColor}
                          onChange={(e) => updateSetting("cover", { ...settings.cover, accentColor: e.target.value })}
                          placeholder={`Same as the text: ${accentOf(settings)}`}
                          className="font-mono text-sm"
                        />
                      </div>
                    </Field>

                    <div className="flex items-center gap-2">
                      <Checkbox
                        id="setting-cover-author"
                        checked={settings.cover.showAuthor}
                        onCheckedChange={(checked) =>
                          updateSetting("cover", { ...settings.cover, showAuthor: checked === true })
                        }
                      />
                      <Label htmlFor="setting-cover-author" className="cursor-pointer">
                        Show author
                      </Label>
                    </div>

                    <div className="flex items-center gap-2">
                      <Checkbox
                        id="setting-cover-date"
                        checked={settings.cover.showDate}
                        onCheckedChange={(checked) =>
                          updateSetting("cover", { ...settings.cover, showDate: checked === true })
                        }
                      />
                      <Label htmlFor="setting-cover-date" className="cursor-pointer">
                        Show date
                      </Label>
                    </div>

                    {settings.cover.showDate && (
                      <Field>
                        <FieldLabel htmlFor="setting-cover-customdate">Custom date (leave empty for today)</FieldLabel>
                        <Input
                          id="setting-cover-customdate"
                          value={settings.cover.customDate}
                          onChange={(e) => updateSetting("cover", { ...settings.cover, customDate: e.target.value })}
                          placeholder="ex: 2026-05-07 or May 2026"
                        />
                      </Field>
                    )}
                  </>
                )}
              </FieldGroup>
            </TabsContent>

            <TabsContent value="contents" className="m-0">
              <FieldGroup className="gap-3">
                <FieldDescription>A list of your headings with their page numbers, before the text</FieldDescription>

                <div className="flex items-center gap-2">
                  <Checkbox
                    id="setting-toc-enabled"
                    checked={settings.toc.enabled}
                    onCheckedChange={(checked) => updateSetting("toc", { ...settings.toc, enabled: checked === true })}
                  />
                  <Label htmlFor="setting-toc-enabled" className="cursor-pointer">
                    Add a table of contents
                  </Label>
                </div>

                {settings.toc.enabled && (
                  <Field>
                    <FieldLabel htmlFor="setting-toc-depth">Headings to list</FieldLabel>
                    <Select
                      value={`${settings.toc.depth}`}
                      onValueChange={(value) => updateSetting("toc", { ...settings.toc, depth: Number(value) as TocDepth })}
                    >
                      <SelectTrigger id="setting-toc-depth">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="1">H1 only</SelectItem>
                        <SelectItem value="2">H1 and H2</SelectItem>
                        <SelectItem value="3">H1 to H3</SelectItem>
                      </SelectContent>
                    </Select>
                  </Field>
                )}
              </FieldGroup>
            </TabsContent>

            <TabsContent value="pagination" className="m-0">
              <FieldGroup className="gap-3">
                <FieldDescription>
                  Shown on every page except the cover. You can write {"{title}"}, {"{author}"} or {"{date}"}.
                </FieldDescription>

                <Field>
                  <FieldLabel htmlFor="setting-header">Header</FieldLabel>
                  <Input
                    id="setting-header"
                    value={settings.header}
                    maxLength={80}
                    onChange={(e) => updateSetting("header", e.target.value)}
                    placeholder="ex: {title}"
                  />
                </Field>

                <Field>
                  <FieldLabel htmlFor="setting-footer">Footer</FieldLabel>
                  <Input
                    id="setting-footer"
                    value={settings.footer}
                    maxLength={80}
                    onChange={(e) => updateSetting("footer", e.target.value)}
                    placeholder="ex: Confidential, {date}"
                  />
                </Field>

                <div className="flex items-center gap-2">
                  <Checkbox
                    id="setting-pagination-enabled"
                    checked={settings.pagination.enabled}
                    onCheckedChange={(checked) =>
                      updateSetting("pagination", { ...settings.pagination, enabled: checked === true })
                    }
                  />
                  <Label htmlFor="setting-pagination-enabled" className="cursor-pointer">
                    Show page numbers
                  </Label>
                </div>

                {settings.pagination.enabled && (
                  <>
                    <Field>
                      <FieldLabel htmlFor="setting-pagination-format">Format</FieldLabel>
                      <Select
                        value={settings.pagination.format}
                        onValueChange={(value) =>
                          updateSetting("pagination", {
                            ...settings.pagination,
                            format: value as PaginationFormat,
                          })
                        }
                      >
                        <SelectTrigger id="setting-pagination-format">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="number">1</SelectItem>
                          <SelectItem value="x-of-n">1 / 10</SelectItem>
                          <SelectItem value="page-x">Page 1</SelectItem>
                          <SelectItem value="page-x-of-n">Page 1 of 10</SelectItem>
                        </SelectContent>
                      </Select>
                    </Field>

                    <Field>
                      <FieldLabel htmlFor="setting-pagination-position">Position</FieldLabel>
                      <Select
                        value={settings.pagination.position}
                        onValueChange={(value) =>
                          updateSetting("pagination", {
                            ...settings.pagination,
                            position: value as PaginationPosition,
                          })
                        }
                      >
                        <SelectTrigger id="setting-pagination-position">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="left">Left</SelectItem>
                          <SelectItem value="center">Center</SelectItem>
                          <SelectItem value="right">Right</SelectItem>
                        </SelectContent>
                      </Select>
                    </Field>

                    {settings.cover.enabled && (
                      <div className="flex items-center gap-2">
                        <Checkbox
                          id="setting-pagination-countcover"
                          checked={settings.pagination.countCover}
                          onCheckedChange={(checked) =>
                            updateSetting("pagination", {
                              ...settings.pagination,
                              countCover: checked === true,
                            })
                          }
                        />
                        <Label htmlFor="setting-pagination-countcover" className="cursor-pointer">
                          Count cover page in numbering
                        </Label>
                      </div>
                    )}
                  </>
                )}
              </FieldGroup>
            </TabsContent>
          </div>
        </Tabs>
      </SheetContent>
    </Sheet>
  );
}
