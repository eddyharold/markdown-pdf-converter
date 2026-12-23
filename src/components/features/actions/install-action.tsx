import { useSyncExternalStore } from "react";
import { MonitorDown } from "lucide-react";
import { Button } from "@/components/ui/button";

/** Chromium only, missing from the TypeScript types. */
interface InstallPromptEvent extends Event {
  prompt(): Promise<void>;
}

let installPrompt: InstallPromptEvent | null = null;
const listeners = new Set<() => void>();

function setInstallPrompt(event: InstallPromptEvent | null) {
  installPrompt = event;
  listeners.forEach((listener) => listener());
}

// Listening from the start: the browser may offer to install before the app is drawn
window.addEventListener("beforeinstallprompt", (event) => {
  // The button replaces the browser's own banner
  event.preventDefault();
  setInstallPrompt(event as InstallPromptEvent);
});
window.addEventListener("appinstalled", () => setInstallPrompt(null));

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

/** Shown only when the browser can install the app and has not yet. */
export function InstallAction() {
  const prompt = useSyncExternalStore(subscribe, () => installPrompt);
  if (!prompt) return null;

  const install = () => {
    void prompt.prompt();
    // The browser accepts each offer once
    setInstallPrompt(null);
  };

  return (
    <Button variant="ghost" size="sm" onClick={install}>
      <MonitorDown />
      Install app
    </Button>
  );
}
