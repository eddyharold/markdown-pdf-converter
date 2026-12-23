import { useState } from "react";
import { History, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { firstHeading } from "@/lib/document-names";
import { forgetAllDocuments, forgetDocument, listRecent, type RecentDocument } from "@/lib/recent-documents";
import { useMarkdownPDF } from "@/providers/markdown-pdf-provider";

/** Stands for "delete all" among the ids waiting for a second click. */
const ALL = "all";

const relativeTime = new Intl.RelativeTimeFormat("en", { numeric: "auto" });

function timeAgo(timestamp: number): string {
  const minutes = Math.round((timestamp - Date.now()) / 60_000);
  if (minutes > -60) return relativeTime.format(minutes, "minute");
  const hours = Math.round(minutes / 60);
  if (hours > -24) return relativeTime.format(hours, "hour");
  return relativeTime.format(Math.round(hours / 24), "day");
}

/** The name the person would recognise it by. */
const nameOf = ({ title, sourceName, markdown }: RecentDocument) =>
  title || sourceName || firstHeading(markdown) || markdown.trim().split("\n")[0].slice(0, 80);

const wordsIn = (markdown: string) => markdown.trim().split(/\s+/).length;

export function RecentDocumentsAction() {
  const { markdown, openRecent } = useMarkdownPDF();
  const [isOpen, setIsOpen] = useState(false);
  const [documents, setDocuments] = useState<(RecentDocument & { name: string })[]>([]);
  const [toConfirm, setToConfirm] = useState<string | null>(null);

  // Read from storage when needed, as another tab may have changed it
  const load = () => setDocuments(listRecent().map((entry) => ({ ...entry, name: nameOf(entry) })));

  const show = () => {
    load();
    setToConfirm(null);
    setIsOpen(true);
  };

  // Deleting cannot be undone, so it takes two clicks
  const remove = (id: string) => {
    if (toConfirm !== id) {
      setToConfirm(id);
      return;
    }
    if (id === ALL) forgetAllDocuments();
    else forgetDocument(id);
    setToConfirm(null);
    load();
  };

  // What is in the editor is not listed a second time, e.g. after Ctrl+Z
  const others = documents.filter((entry) => entry.markdown !== markdown);

  return (
    <>
      <Button onClick={show} variant="ghost">
        <History />
        Recent
      </Button>

      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Recent documents</DialogTitle>
            <DialogDescription>
              What you replace or clear is kept here, in this browser only. On a shared computer, delete what others
              should not read.
            </DialogDescription>
          </DialogHeader>

          {others.length === 0 ? (
            <p className="py-6 text-center text-sm text-muted-foreground">Nothing here yet.</p>
          ) : (
            <ul className="max-h-[50dvh] space-y-1 overflow-y-auto">
              {others.map((entry) => (
                <li key={entry.id} className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setIsOpen(false);
                      openRecent(entry);
                    }}
                    className="min-w-0 flex-1 cursor-pointer rounded-md px-3 py-2 text-left hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                  >
                    <span className="block truncate text-sm font-medium">{entry.name}</span>
                    <span className="block text-xs text-muted-foreground">
                      {timeAgo(entry.savedAt)} · {wordsIn(entry.markdown).toLocaleString()} words
                    </span>
                  </button>
                  <Button
                    size="sm"
                    variant={toConfirm === entry.id ? "destructive" : "ghost"}
                    aria-label={toConfirm === entry.id ? `Confirm deleting ${entry.name}` : `Delete ${entry.name}`}
                    onClick={() => remove(entry.id)}
                  >
                    {toConfirm === entry.id ? "Delete?" : <Trash2 />}
                  </Button>
                </li>
              ))}
            </ul>
          )}

          {others.length > 1 && (
            <Button
              size="sm"
              variant={toConfirm === ALL ? "destructive" : "outline"}
              onClick={() => remove(ALL)}
              className="justify-self-end"
            >
              {toConfirm === ALL ? "Delete everything listed?" : "Delete all"}
            </Button>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
