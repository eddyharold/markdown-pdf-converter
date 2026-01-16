import { TooltipProvider } from "@/components/ui/tooltip";
import { ThemeProvider } from "@/providers/theme-provider";
import { MarkdownPDFProvider } from "@/providers/markdown-pdf-provider";
import { MarkdownPDFConverter } from "@/markdown-pdf-converter";

export default function App() {
  return (
    <ThemeProvider>
      <MarkdownPDFProvider>
        <TooltipProvider delayDuration={300}>
          <MarkdownPDFConverter />
        </TooltipProvider>
      </MarkdownPDFProvider>
    </ThemeProvider>
  );
}
