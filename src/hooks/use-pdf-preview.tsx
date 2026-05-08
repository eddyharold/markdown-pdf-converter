import { useEffect, useRef, useState, useCallback } from "react";
import * as Comlink from "comlink";
import type { PDFPreviewWorker } from "@/workers/pdf-preview.worker";
import type { PDFDocumentProps } from "@/components/features/pdf/pdf-document";
import Worker from "@/workers/pdf-preview.worker?worker";
import { preprocessMermaid } from "@/lib/mermaid-preprocess";

export type PDFPreviewStatus = "idle" | "rendering" | "ready" | "error";

export interface UsePDFPreviewResult {
  pdfUrl: string | null;
  status: PDFPreviewStatus;
  error: Error | null;
  render: (input: PDFDocumentProps) => void;
}

function createWorker({ onError }: { onError: (error: ErrorEvent) => void }) {
  const worker = new Worker();

  worker.onerror = onError;

  const api = Comlink.wrap<PDFPreviewWorker>(worker);
  return { worker, api };
}

export function usePDFPreview(): UsePDFPreviewResult {
  const currentUrlRef = useRef<string | null>(null);
  const renderIdRef = useRef(0);
  const workerRef = useRef<{ worker: Worker; api: Comlink.Remote<PDFPreviewWorker> } | null>(null);

  const [pdfUrl, setPdfUrl] = useState<string | null>(null);
  const [status, setStatus] = useState<PDFPreviewStatus>("idle");
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    workerRef.current = createWorker({
      onError: (event: ErrorEvent) => {
        console.error("Worker initialization error:", event);
        setError(new Error(event.message || "Worker failed to initialize"));
        setStatus("error");
      },
    });

    return () => {
      if (currentUrlRef.current) {
        URL.revokeObjectURL(currentUrlRef.current);
      }
      if (workerRef.current) {
        workerRef.current.worker.terminate();
      }
    };
  }, []);

  const render = useCallback((input: PDFDocumentProps) => {
    const api = workerRef.current?.api;

    if (!api) {
      setError(new Error("Worker not initialized"));
      setStatus("error");
      return;
    }

    const thisRenderId = ++renderIdRef.current;

    setStatus("rendering");
    setError(null);

    console.log("[usePDFPreview] Preprocessing + Calling renderToUrl...");

    // Mermaid blocks need DOM access — run preprocessing in main thread
    // before sending the markdown to the worker.
    preprocessMermaid(input.markdown)
      .then((processedMarkdown) => {
        if (thisRenderId !== renderIdRef.current) return null;
        return api.renderToUrl({ ...input, markdown: processedMarkdown });
      })
      .then((url: string | null) => {
        if (url === null) return;
        if (thisRenderId !== renderIdRef.current) {
          URL.revokeObjectURL(url);
          return;
        }

        if (currentUrlRef.current) {
          URL.revokeObjectURL(currentUrlRef.current);
        }

        currentUrlRef.current = url;
        setPdfUrl(url);
        setStatus("ready");
      })
      .catch((err: unknown) => {
        if (thisRenderId !== renderIdRef.current) return;

        console.error("PDF preview render error:", err);
        setError(err instanceof Error ? err : new Error(String(err)));
        setStatus("error");
      });
  }, []);

  return { pdfUrl, status, error, render };
}
