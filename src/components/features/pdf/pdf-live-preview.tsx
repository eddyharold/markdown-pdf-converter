import { useEffect, useRef, useState } from "react";
import { pageSize } from "@/constants/document-styles";
import type { PreviewPages } from "@/lib/print/paginate";
import { useMarkdownPDF } from "@/providers/markdown-pdf-provider";

const UPDATE_DELAY_MS = 150;
/** The grey area beside the page. */
const PAGE_GUTTER = 48;
/** Below this the text is too small to read: the page scrolls sideways instead. */
const MIN_SCALE = 0.45;

const EMPTY_PAGE = "<!DOCTYPE html><html><head></head><body></body></html>";

/** Updates the page in place, which keeps the loaded fonts. */
function updatePage(page: Document, html: string) {
  const next = new DOMParser().parseFromString(html, "text/html");
  page.documentElement.lang = next.documentElement.lang;
  if (page.head.innerHTML !== next.head.innerHTML) page.head.innerHTML = next.head.innerHTML;
  page.body.innerHTML = next.body.innerHTML;
}

interface PDFLivePreviewProps {
  onPageCount: (count: number) => void;
}

/** Live view of the pages "Save as PDF" will print. */
export function PDFLivePreview({ onPageCount }: PDFLivePreviewProps) {
  const { markdown, settings } = useMarkdownPDF();

  const containerRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLIFrameElement>(null);
  const pagesRef = useRef<PreviewPages | null>(null);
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

  // Pages cannot be measured while the preview is hidden, on small screens
  const isVisible = size.width > 0;

  useEffect(() => {
    if (!isFrameReady || !isVisible) return;

    let isStale = false;
    const timer = setTimeout(async () => {
      try {
        const [{ buildPrintHtml }, { paginate, whenSettled }] = await Promise.all([
          import("@/lib/print/build-print-html"),
          import("@/lib/print/paginate"),
        ]);
        const html = await buildPrintHtml(markdown, settings);
        const page = frameRef.current?.contentDocument;
        if (isStale || !page) return;

        const scroller = page.documentElement;
        const { scrollTop } = scroller;
        updatePage(page, html);
        pagesRef.current?.dispose();
        const pages = paginate(page, settings);
        pagesRef.current = pages;
        onPageCount(pages.refresh());
        scroller.scrollTop = scrollTop;
        pages.fillVisible();
        setStatus("ready");

        await whenSettled(page);
        if (!isStale) onPageCount(pages.refresh());
      } catch (error) {
        console.error("Error rendering preview:", error);
        if (!isStale) setStatus("failed");
      }
    }, UPDATE_DELAY_MS);

    return () => {
      isStale = true;
      clearTimeout(timer);
    };
  }, [markdown, settings, isFrameReady, isVisible, onPageCount]);

  const handleLoad = () => {
    // Shortcuts must keep working after a click in the preview
    frameRef.current?.contentDocument?.addEventListener("keydown", (e) => {
      const { key, ctrlKey, metaKey, altKey, shiftKey } = e;
      const copy = new KeyboardEvent("keydown", { key, ctrlKey, metaKey, altKey, shiftKey, cancelable: true });
      if (!window.dispatchEvent(copy)) e.preventDefault();
    });
    setIsFrameReady(true);
  };

  // Millimetres to CSS pixels, at 96 dpi
  const viewWidth = (pageSize(settings).width * 96) / 25.4 + PAGE_GUTTER;
  const scale = Math.min(1, Math.max(MIN_SCALE, size.width / viewWidth));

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
