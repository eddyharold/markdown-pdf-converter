import { LoadSampleAction } from "../actions/load-sample-action";

const STEPS = ["Write or open a Markdown file", "Check the preview", "Save it as a PDF"];

/** Shown in place of the preview while the editor is empty. */
export function WelcomePanel() {
  return (
    <div className="flex h-full overflow-auto p-6">
      <div className="m-auto max-w-sm">
        <h1 className="text-2xl font-semibold tracking-tight">Turn Markdown into a clean PDF</h1>
        <ol className="mt-6 space-y-3">
          {STEPS.map((step, index) => (
            <li key={step} className="flex items-center gap-3 text-sm">
              <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-primary/15 text-xs font-semibold">
                {index + 1}
              </span>
              {step}
            </li>
          ))}
        </ol>
        <div className="mt-6">
          <LoadSampleAction />
        </div>
        <p className="mt-6 text-sm text-muted-foreground">
          Free, no account. Your document stays on your computer: it is never uploaded.
        </p>
      </div>
    </div>
  );
}
