import { useEffect, useRef, useState } from "react";
import { useMarkdownPDF } from "@/providers/markdown-pdf-provider";

const UPDATE_DELAY_MS = 150;
/** An A4 page (210mm) at 96 dpi, plus the grey area around it. */
const PAGE_VIEW_WIDTH = 794 + 48;
/** Below this the text is too small to read: the page gets narrower instead. */
const MIN_SCALE = 0.7;

const EMPTY_PAGE = "<!DOCTYPE html><html><head></head><body></body></html>";

/** Updates the page in place, which keeps the scroll position and the loaded fonts. */
function updatePage(page: Document, html: string) {
  const next = new DOMParser().parseFromString(html, "text/html");
  const scroller = page.documentElement;
  const { scrollTop } = scroller;

  scroller.lang = next.documentElement.lang;
  if (page.head.innerHTML !== next.head.innerHTML) page.head.innerHTML = next.head.innerHTML;
  page.body.innerHTML = next.body.innerHTML;
  scroller.scrollTop = scrollTop;
}

/** Live view of the document exactly as "Save as PDF" lays it out, except for the cut into pages. */
export function PDFLivePreview() {
  const { markdown, settings } = useMarkdownPDF();

  const containerRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLIFrameElement>(null);
  const [isFrameReady, setIsFrameReady] = useState(false);
  const [status, setStatus] = useState<"loading" | "ready" | "failed">("loading");
  const [size, setSize] = useState({ width: 0, height: 0 });

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    const observer = new ResizeObserver(([entry]) => {
      setSize({ width: entry.contentRect.width, height: entry.contentRect.height });
    });
    observer.observe(container);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!isFrameReady) return;

    let isStale = false;
    const timer = setTimeout(async () => {
      try {
        const { buildPrintHtml } = await import("@/lib/print/build-print-html");
        const html = await buildPrintHtml(markdown, settings);
        const page = frameRef.current?.contentDocument;
        if (isStale || !page) return;
        updatePage(page, html);
        setStatus("ready");
      } catch (error) {
        console.error("Error rendering preview:", error);
        if (!isStale) setStatus("failed");
      }
    }, UPDATE_DELAY_MS);

    return () => {
      isStale = true;
      clearTimeout(timer);
    };
  }, [markdown, settings, isFrameReady]);

  const handleLoad = () => {
    // Shortcuts must keep working after a click in the preview
    frameRef.current?.contentDocument?.addEventListener("keydown", (e) => {
      const { key, ctrlKey, metaKey, altKey, shiftKey } = e;
      const copy = new KeyboardEvent("keydown", { key, ctrlKey, metaKey, altKey, shiftKey, cancelable: true });
      if (!window.dispatchEvent(copy)) e.preventDefault();
    });
    setIsFrameReady(true);
  };

  const scale = Math.min(1, Math.max(MIN_SCALE, size.width / PAGE_VIEW_WIDTH));

  return (
    <div ref={containerRef} className="relative h-full overflow-hidden">
      <iframe
        ref={frameRef}
        title="PDF preview"
        // No allow-scripts: the document is untrusted and needs none
        sandbox="allow-same-origin allow-popups allow-popups-to-escape-sandbox"
        srcDoc={EMPTY_PAGE}
        onLoad={handleLoad}
        className="absolute left-0 top-0 origin-top-left border-0"
        style={{ width: size.width / scale, height: size.height / scale, transform: `scale(${scale})` }}
      />
      {status === "loading" && (
        <p className="absolute inset-0 flex items-center justify-center text-sm text-muted-foreground">Preparing the preview…</p>
      )}
      {status === "failed" && (
        <p role="alert" className="absolute inset-x-4 top-4 rounded-md border border-destructive bg-card p-3 text-sm">
          The preview could not be updated. Check your connection, then edit the text to try again.
        </p>
      )}
    </div>
  );
}
