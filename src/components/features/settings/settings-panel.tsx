import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { useMarkdownPDF } from "@/providers/markdown-pdf-provider";
import { PDF_FONTS } from "@/constants/pdf";
import type { CoverLayout, HeadingLevel, PaginationFormat, PaginationPosition, PDFFontFamily } from "@/types/pdf";
import { Field, FieldDescription, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";

interface SettingsPanelProps {
  openSettings: boolean;
  setOpenSettings: (show: boolean) => void;
}

export function SettingsPanel({ openSettings, setOpenSettings }: SettingsPanelProps) {
  const { settings, updateSetting } = useMarkdownPDF();

  return (
    <Dialog open={openSettings} onOpenChange={setOpenSettings}>
      <DialogContent className="p-0 sm:max-w-2xl gap-0 min-h-[50vh] flex flex-col max-h-[65vh] overflow-y-auto">
        <DialogHeader className="p-4 border-b">
          <DialogTitle>Settings</DialogTitle>
          <DialogDescription>Configure your PDF export settings</DialogDescription>
        </DialogHeader>

        <Tabs defaultValue="document" className="w-full">
          <TabsList className="w-full justify-start rounded-none border-b bg-transparent px-4 h-auto p-0">
            <TabsTrigger
              value="document"
              className="rounded-none border-y-0 border-l-0 data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:shadow-none px-3 py-2.5"
            >
              Document
            </TabsTrigger>
            <TabsTrigger
              value="typography"
              className="rounded-none border-y-0 data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:shadow-none px-3 py-2.5"
            >
              Typography
            </TabsTrigger>
            <TabsTrigger
              value="cover"
              className="rounded-none border-y-0 data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:shadow-none px-3 py-2.5"
            >
              Cover
            </TabsTrigger>
            <TabsTrigger
              value="pagination"
              className="rounded-none border-y-0 data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:shadow-none px-3 py-2.5"
            >
              Pagination
            </TabsTrigger>
            <TabsTrigger
              value="bookmarks"
              className="rounded-none border-y-0 border-r-0 data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:shadow-none px-3 py-2.5"
            >
              Bookmarks
            </TabsTrigger>
          </TabsList>

          <div className="max-h-[65vh] overflow-y-auto p-4">
            {/* DOCUMENT INFO */}
            <TabsContent value="document" className="m-0">
              <FieldGroup className="gap-3">
                <FieldDescription>Configure the document information</FieldDescription>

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
            </TabsContent>

            {/* TYPOGRAPHY */}
            <TabsContent value="typography" className="m-0">
              <FieldGroup className="gap-3">
                <FieldDescription>Choose the font used in the PDF</FieldDescription>
                <Field>
                  <FieldLabel htmlFor="setting-font-field">Font Family</FieldLabel>
                  <Select
                    value={settings.fontFamily}
                    onValueChange={(value) => updateSetting("fontFamily", value as PDFFontFamily)}
                  >
                    <SelectTrigger id="setting-font-field">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {(Object.entries(PDF_FONTS) as [PDFFontFamily, (typeof PDF_FONTS)[PDFFontFamily]][]).map(
                        ([key, { label }]) => (
                          <SelectItem key={key} value={key}>
                            {label}
                          </SelectItem>
                        ),
                      )}
                    </SelectContent>
                  </Select>
                </Field>
              </FieldGroup>
            </TabsContent>

            {/* COVER */}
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
                          value={settings.cover.accentColor}
                          onChange={(e) => updateSetting("cover", { ...settings.cover, accentColor: e.target.value })}
                          className="h-9 w-12 rounded-md border border-input bg-background cursor-pointer"
                        />
                        <Input
                          value={settings.cover.accentColor}
                          onChange={(e) => updateSetting("cover", { ...settings.cover, accentColor: e.target.value })}
                          placeholder="#3b82f6"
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

            {/* PAGINATION */}
            <TabsContent value="pagination" className="m-0">
              <FieldGroup className="gap-3">
                <FieldDescription>Display page numbers at the bottom of each page</FieldDescription>

                <div className="flex items-center gap-2">
                  <Checkbox
                    id="setting-pagination-enabled"
                    checked={settings.pagination.enabled}
                    onCheckedChange={(checked) =>
                      updateSetting("pagination", { ...settings.pagination, enabled: checked === true })
                    }
                  />
                  <Label htmlFor="setting-pagination-enabled" className="cursor-pointer">
                    Enable pagination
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

            {/* BOOKMARKS */}
            <TabsContent value="bookmarks" className="m-0">
              <FieldGroup className="gap-3">
                <FieldDescription>Configure PDF bookmarks for navigation</FieldDescription>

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
                                : "bg-background border-input hover:bg-accent hover:text-accent-foreground",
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
            </TabsContent>
          </div>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}
