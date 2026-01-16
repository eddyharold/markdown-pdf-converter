import { HelpCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { HelpPanel } from "../help/help-panel";
import { useEffect, useState } from "react";

export function HelpAction() {
  const [showHelp, setShowHelp] = useState(false);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "F1" || ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key === "/")) {
        e.preventDefault();
        setShowHelp((prev) => !prev);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  return (
    <>
      <Tooltip>
        <TooltipTrigger asChild>
          <Button variant="outline" size="icon" className="rounded-full shadow-lg bg-background" onClick={() => setShowHelp(true)} aria-label="Help">
            <HelpCircle className="h-5 w-5" />
          </Button>
        </TooltipTrigger>
        <TooltipContent side="left">
          <p>Help (F1)</p>
        </TooltipContent>
      </Tooltip>

      <HelpPanel openHelp={showHelp} setOpenHelp={setShowHelp} />
    </>
  );
}
