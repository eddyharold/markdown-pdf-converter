import { useEffect } from "react";

const IS_MAC = typeof navigator !== "undefined" && /Mac|iPhone|iPad/.test(navigator.userAgent);

/** Label shown to the user: "Ctrl + E", or "⌘ E" on a Mac. */
export const shortcutLabel = (key: string) => (IS_MAC ? `⌘ ${key.toUpperCase()}` : `Ctrl + ${key.toUpperCase()}`);

/** Runs the handler on Ctrl/⌘ + one of the keys. */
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
