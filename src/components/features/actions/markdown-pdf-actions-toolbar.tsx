import { ButtonGroup, ButtonGroupSeparator } from "@/components/ui/button-group";
import { HelpAction } from "./help-action";
import { SettingsAction } from "./settings-action";
import { UploadMarkdownAction } from "./upload-markdown-action";
import { LoadSampleAction } from "./load-sample-action";
import { PDFPreviewAction } from "./pdf-preview-action";
import { PDFExportAction } from "./pdf-export-action";

export function MarkdownPDFActionsToolbar() {
  return (
    <ButtonGroup className="p-1.5 bg-background/95 backdrop-blur supports-backdrop-filter:bg-background/60 rounded-lg shadow-lg">
      {/* File actions group */}
      <ButtonGroup>
        <UploadMarkdownAction />
        <LoadSampleAction />
      </ButtonGroup>

      <ButtonGroupSeparator className="h-6" />

      {/* PDF actions group */}
      <ButtonGroup>
        <PDFPreviewAction />
        <PDFExportAction />
      </ButtonGroup>

      <ButtonGroupSeparator className="h-6" />

      {/* Settings group */}
      <ButtonGroup>
        <SettingsAction />
        <HelpAction />
      </ButtonGroup>
    </ButtonGroup>
  );
}
