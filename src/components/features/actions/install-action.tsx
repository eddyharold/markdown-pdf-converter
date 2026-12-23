import { useSyncExternalStore } from "react";
import { MonitorDown } from "lucide-react";
import { Button } from "@/components/ui/button";

interface InstallPromptEvent extends Event {
  prompt(): Promise<void>;
}

let installPrompt: InstallPromptEvent | null = null;
const listeners = new Set<() => void>();

function setInstallPrompt(event: InstallPromptEvent | null) {
  installPrompt = event;
  listeners.forEach((listener) => listener());
}

window.addEventListener("beforeinstallprompt", (event) => {
  event.preventDefault();
  setInstallPrompt(event as InstallPromptEvent);
});
window.addEventListener("appinstalled", () => setInstallPrompt(null));

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

export function InstallAction() {
  const prompt = useSyncExternalStore(subscribe, () => installPrompt);
  if (!prompt) return null;

  const install = () => {
    void prompt.prompt();
    setInstallPrompt(null);
  };

  return (
    <Button variant="ghost" size="sm" onClick={install}>
      <MonitorDown />
      Install app
    </Button>
  );
}
