import { useEffect, useRef } from "react";
import { useUploadMarkdown } from "@/hooks/use-upload-markdown";

interface LaunchQueue {
  setConsumer(consumer: (params: { files: readonly FileSystemFileHandle[] }) => void): void;
}

declare global {
  interface Window {
    launchQueue?: LaunchQueue;
  }
}

export function useLaunchedFiles() {
  const { uploadMarkdown } = useUploadMarkdown();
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
