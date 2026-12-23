import { Sun, Moon, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { HelpAction } from "@/components/features/actions/help-action";
import { InstallAction } from "@/components/features/actions/install-action";
import { useThemeContext } from "@/providers/theme-provider";

export function AppHeader() {
  const { resolvedTheme, toggleTheme } = useThemeContext();

  return (
    <header className="w-full border-b border-border bg-card">
      <div className="flex h-14 items-center justify-between px-3 lg:px-6">
        <div className="flex items-center gap-2">
          <img src="/logo.svg" alt="MD to PDF" className="h-7 w-7" />
          <span className="flex gap-1 items-center font-semibold text-xl tracking-tight">
            MD
            <ArrowRight className="size-3.5 text-muted-foreground" />
            PDF
          </span>
        </div>

        <div className="flex items-center gap-1">
          <InstallAction />
          <HelpAction />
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
