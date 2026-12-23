import { useCallback, useState } from "react";
import { Settings } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { shortcutLabel, useShortcut } from "@/hooks/use-shortcut";
import { SettingsPanel } from "../settings/settings-panel";

const SHORTCUT_KEYS = [","];

export function SettingsAction() {
  const [openSettings, setOpenSettings] = useState(false);

  const toggleSettings = useCallback(() => setOpenSettings((prev) => !prev), []);
  useShortcut(SHORTCUT_KEYS, toggleSettings);

  return (
    <>
      <Tooltip>
        <TooltipTrigger asChild>
          <Button onClick={toggleSettings} variant="outline">
            <Settings />
            <span className="max-sm:sr-only">Settings</span>
          </Button>
        </TooltipTrigger>
        <TooltipContent>File name, font, cover, page numbers ({shortcutLabel(",")})</TooltipContent>
      </Tooltip>

      <SettingsPanel openSettings={openSettings} setOpenSettings={setOpenSettings} />
    </>
  );
}
