import { Sun, Moon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { useThemeContext } from "@/providers/theme-provider";

export function AppHeader() {
  const { resolvedTheme, toggleTheme } = useThemeContext();

  return (
    <header className="w-full border-b border-border bg-card">
      <div className="container mx-auto flex h-14 items-center justify-between px-4">
        <div className="flex items-center gap-2">
          <img src="/logo.svg" alt="MD to PDF" className="h-7 w-7" />
          <span className="font-semibold text-xl tracking-tight">
            MD<span className="text-muted-foreground mx-1">→</span>PDF
          </span>
        </div>

        <div className="flex items-center gap-2">
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                onClick={toggleTheme}
                aria-label={`Switch to ${resolvedTheme === "light" ? "dark" : "light"} mode`}
              >
                {resolvedTheme === "light" ? <Moon className="h-5 w-5" /> : <Sun className="h-5 w-5" />}
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              <p>Toggle theme</p>
            </TooltipContent>
          </Tooltip>
        </div>
      </div>
    </header>
  );
}
