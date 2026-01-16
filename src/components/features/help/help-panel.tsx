import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import { Separator } from "@/components/ui/separator";

interface HelpPanelProps {
  openHelp: boolean;
  setOpenHelp: (open: boolean) => void;
}

export function HelpPanel({ openHelp, setOpenHelp }: HelpPanelProps) {
  return (
    <Sheet open={openHelp} onOpenChange={setOpenHelp}>
      <SheetContent side="right" className="overflow-y-auto">
        <SheetHeader>
          <SheetTitle>Help & Documentation</SheetTitle>
          <SheetDescription>Learn how to use the Markdown to PDF converter</SheetDescription>
        </SheetHeader>

        <div className="p-4 space-y-6">
          {/* Keyboard Shortcuts */}
          <section>
            <h3 className="text-sm font-semibold mb-3">Keyboard Shortcuts</h3>
            <div className="space-y-2">
              <ShortcutItem keys={["Ctrl", "O"]} description="Upload a file" />
              <ShortcutItem keys={["Ctrl", "P"]} description="Preview PDF" />
              <ShortcutItem keys={["Ctrl", "Enter"]} description="Export PDF" />
              <ShortcutItem keys={["Ctrl", ","]} description="Open settings" />
              <ShortcutItem keys={["F1"]} description="Toggle help" />
            </div>
          </section>

          <Separator />

          {/* Markdown Syntax */}
          <section>
            <h3 className="text-sm font-semibold mb-3">Markdown Syntax</h3>
            <div className="space-y-3 text-sm">
              <SyntaxItem title="Headers" example="# H1, ## H2, ### H3" />
              <SyntaxItem title="Bold" example="**bold text**" />
              <SyntaxItem title="Italic" example="*italic text*" />
              <SyntaxItem title="Link" example="[text](url)" />
              <SyntaxItem title="Image" example="![alt](url)" />
              <SyntaxItem title="Code" example="`inline code`" />
              <SyntaxItem title="Code Block" example="```language\ncode\n```" />
              <SyntaxItem title="Blockquote" example="> quoted text" />
              <SyntaxItem title="List" example="- item or 1. item" />
            </div>
          </section>

          <Separator />

          {/* Special Features */}
          <section>
            <h3 className="text-sm font-semibold mb-3">Special Features</h3>
            <div className="space-y-3 text-sm text-muted-foreground">
              <div>
                <p className="font-medium text-foreground">Page Breaks</p>
                <p>
                  Use <code className="bg-muted px-1.5 py-0.5 rounded text-xs">~~~</code> on a line by itself to insert a page break in the PDF.
                </p>
              </div>
              <div>
                <p className="font-medium text-foreground">Tables</p>
                <p>Tables are fully supported with proper column alignment using standard markdown table syntax.</p>
              </div>
              <div>
                <p className="font-medium text-foreground">Images</p>
                <p>Remote images (http/https URLs) are supported and will be embedded in the PDF.</p>
              </div>
            </div>
          </section>

          <Separator />

          {/* Themes */}
          <section>
            <h3 className="text-sm font-semibold mb-3">PDF Themes</h3>
            <div className="space-y-2 text-sm text-muted-foreground">
              <div>
                <p className="font-medium text-foreground">Modern</p>
                <p>Clean design with blue accents and sans-serif typography.</p>
              </div>
              <div>
                <p className="font-medium text-foreground">Classic</p>
                <p>Traditional look with amber accents and serif-like typography.</p>
              </div>
              <div>
                <p className="font-medium text-foreground">Minimal</p>
                <p>Stark black and white aesthetic for maximum readability.</p>
              </div>
            </div>
          </section>

          <Separator />

          {/* Supported File Types */}
          <section>
            <h3 className="text-sm font-semibold mb-3">Supported File Types</h3>
            <p className="text-sm text-muted-foreground">You can upload files with the following extensions:</p>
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

function ShortcutItem({ keys, description }: { keys: string[]; description: string }) {
  return (
    <div className="flex items-center justify-between text-sm">
      <span className="text-muted-foreground">{description}</span>
      <div className="flex items-center gap-1">
        {keys.map((key, index) => (
          <span key={index}>
            <kbd className="px-1.5 py-0.5 bg-muted rounded text-xs font-mono">{key}</kbd>
            {index < keys.length - 1 && <span className="mx-0.5 text-muted-foreground">+</span>}
          </span>
        ))}
      </div>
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
