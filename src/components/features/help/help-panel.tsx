import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import { Kbd } from "@/components/ui/kbd";
import { Separator } from "@/components/ui/separator";
import { shortcutLabel } from "@/hooks/use-shortcut";

interface HelpPanelProps {
  openHelp: boolean;
  setOpenHelp: (open: boolean) => void;
}

export function HelpPanel({ openHelp, setOpenHelp }: HelpPanelProps) {
  return (
    <Sheet open={openHelp} onOpenChange={setOpenHelp}>
      <SheetContent side="right" className="overflow-y-auto sm:max-w-2xl">
        <SheetHeader>
          <SheetTitle>Help</SheetTitle>
          <SheetDescription>Shortcuts, syntax and what happens to your document</SheetDescription>
        </SheetHeader>

        <div className="p-4 space-y-6">
          <section>
            <h3 className="text-sm font-semibold mb-3">Keyboard Shortcuts</h3>
            <div className="space-y-2">
              <ShortcutItem keys={shortcutLabel("u")} description="Open a file" />
              <ShortcutItem keys={shortcutLabel("e")} description="Save as PDF" />
              <ShortcutItem keys={shortcutLabel("s")} description="Download the Markdown file" />
              <ShortcutItem keys={shortcutLabel("b")} description="Bold" />
              <ShortcutItem keys={shortcutLabel("i")} description="Italic" />
              <ShortcutItem keys={shortcutLabel("k")} description="Link" />
              <ShortcutItem keys="Tab" description="Indent a list item (Esc first to leave the editor)" />
              <ShortcutItem keys={shortcutLabel(",")} description="Settings" />
              <ShortcutItem keys="F1" description="Help" />
            </div>
          </section>

          <Separator />

          <section>
            <h3 className="text-sm font-semibold mb-3">Markdown Syntax</h3>
            <div className="space-y-3 text-sm">
              <SyntaxItem title="Headers" example="# H1, ## H2, ### H3" />
              <SyntaxItem title="Bold" example="**bold text**" />
              <SyntaxItem title="Italic" example="*italic text*" />
              <SyntaxItem title="Link" example="[text](url)" />
              <SyntaxItem title="Image" example="![alt](url)" />
              <SyntaxItem title="Code" example="`inline code`" />
              <SyntaxItem title="Code Block" example={"```js\ncode\n```"} />
              <SyntaxItem title="Blockquote" example="> quoted text" />
              <SyntaxItem title="List" example="- item or 1. item" />
            </div>
          </section>

          <Separator />

          <section>
            <h3 className="text-sm font-semibold mb-3">Special Features</h3>
            <div className="space-y-3 text-sm text-muted-foreground">
              <div>
                <p className="font-medium text-foreground">Contents, header and footer</p>
                <p>Turn them on in Settings. Contents lists your headings with their page numbers.</p>
              </div>
              <div>
                <p className="font-medium text-foreground">Pasting</p>
                <p>Formatted text from Word, Google Docs or a web page is pasted as Markdown.</p>
              </div>
              <div>
                <p className="font-medium text-foreground">Pictures from your computer</p>
                <p>Paste a screenshot or drop picture files. They go where the cursor is.</p>
              </div>
              <div>
                <p className="font-medium text-foreground">Downloads</p>
                <p>
                  The .md, .html and .docx files each carry your pictures inside. Word files use Calibri or Cambria, so
                  their pages differ a little from the PDF.
                </p>
              </div>
              <div>
                <p className="font-medium text-foreground">Page Breaks</p>
                <p>
                  Use <code className="bg-muted px-1.5 py-0.5 rounded text-xs">~~~</code> on a line by itself to insert
                  a page break in the PDF.
                </p>
              </div>
              <div>
                <p className="font-medium text-foreground">Tables</p>
                <p>
                  Align a column with colons: <code className="bg-muted px-1.5 py-0.5 rounded text-xs">|--:|</code> puts
                  numbers on the right.
                </p>
              </div>
              <div>
                <p className="font-medium text-foreground">Diagrams</p>
                <p>
                  A code block marked <code className="bg-muted px-1.5 py-0.5 rounded text-xs">mermaid</code> becomes a
                  diagram.
                </p>
              </div>
              <div>
                <p className="font-medium text-foreground">Formulas</p>
                <p>
                  <code className="bg-muted px-1.5 py-0.5 rounded text-xs">$x^2$</code> in a sentence, or between two{" "}
                  <code className="bg-muted px-1.5 py-0.5 rounded text-xs">$$</code> lines for a formula on its own.
                </p>
              </div>
            </div>
          </section>

          <Separator />

          <section>
            <h3 className="text-sm font-semibold mb-3">Your document</h3>
            <p className="text-sm text-muted-foreground">
              It is never uploaded. A draft and the pictures you add are kept in this browser so that you find them when
              you come back. Location and camera details are removed from those pictures. Images given by a web address
              are loaded from their site.
            </p>
          </section>

          <Separator />

          <section>
            <h3 className="text-sm font-semibold mb-3">Supported File Types</h3>
            <p className="text-sm text-muted-foreground">You can open files with these extensions:</p>
            <ul className="mt-2 text-sm text-muted-foreground list-disc list-inside">
              <li>.md (Markdown)</li>
              <li>.markdown (Markdown)</li>
              <li>.txt (Plain text)</li>
            </ul>
          </section>
        </div>
      </SheetContent>
    </Sheet>
  );
}

function ShortcutItem({ keys, description }: { keys: string; description: string }) {
  return (
    <div className="flex items-center justify-between text-sm">
      <span className="text-muted-foreground">{description}</span>
      <Kbd>{keys}</Kbd>
    </div>
  );
}

function SyntaxItem({ title, example }: { title: string; example: string }) {
  return (
    <div className="flex items-start justify-between gap-4">
      <span className="text-muted-foreground">{title}</span>
      <code className="bg-muted px-1.5 py-0.5 rounded text-xs font-mono whitespace-pre">{example}</code>
    </div>
  );
}
