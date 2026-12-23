import { useEffect } from "react";

const IS_MAC = typeof navigator !== "undefined" && /Mac|iPhone|iPad/.test(navigator.userAgent);

export const shortcutLabel = (key: string) => (IS_MAC ? `⌘ ${key.toUpperCase()}` : `Ctrl + ${key.toUpperCase()}`);

export function useShortcut(keys: string[], handler: () => void) {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && !e.altKey && keys.includes(e.key.toLowerCase())) {
        e.preventDefault();
        handler();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [keys, handler]);
}
