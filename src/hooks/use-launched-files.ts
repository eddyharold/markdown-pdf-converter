import { useEffect, useRef } from "react";
import { useUploadMarkdown } from "@/hooks/use-upload-markdown";

/** Chromium's File Handling API, missing from the TypeScript types. */
interface LaunchQueue {
  setConsumer(consumer: (params: { files: readonly FileSystemFileHandle[] }) => void): void;
}

declare global {
  interface Window {
    launchQueue?: LaunchQueue;
  }
}

/** Opens the file the installed app was started with, e.g. by double-clicking it. */
export function useLaunchedFiles() {
  const { uploadMarkdown } = useUploadMarkdown();
  // The consumer is set once, but must open into the document as it is by then
  const openRef = useRef(uploadMarkdown);
  useEffect(() => {
    openRef.current = uploadMarkdown;
  }, [uploadMarkdown]);

  useEffect(() => {
    window.launchQueue?.setConsumer(async ({ files }) => {
      if (files.length > 0) openRef.current(await files[0].getFile());
    });
  }, []);
}
