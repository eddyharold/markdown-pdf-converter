import { Settings } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SettingsPanel } from "../settings/settings-panel";
import { useEffect, useState } from "react";
import { Kbd } from "@/components/ui/kbd";

export function SettingsAction() {
  const [openSettings, setOpenSettings] = useState(false);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === ",") {
        e.preventDefault();
        setOpenSettings((prev) => !prev);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  return (
    <>
      <Button onClick={() => setOpenSettings(true)} variant="outline" aria-label="Settings">
        <Settings />
        Settings <Kbd>Ctrl + ,</Kbd>
      </Button>

      <SettingsPanel openSettings={openSettings} setOpenSettings={setOpenSettings} />
    </>
  );
}
