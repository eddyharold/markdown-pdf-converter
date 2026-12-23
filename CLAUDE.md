# CLAUDE.md

## Build & Development Commands

```bash
npm run dev        # Start dev server (Vite)
npm run build      # TypeScript check + production build
npm run lint       # ESLint
npm run preview    # Preview production build
```

No test runner is configured. Do not attempt to run tests.

## Architecture Overview

**Markdown PDF Converter** is a React 19 client-side SPA that converts Markdown to PDF. Users write or open Markdown in a split-pane editor, see a live preview of the PDF, and save it through the browser's print engine.

### Tech Stack

- **React 19** with React Compiler enabled, **Vite 7**, TypeScript (strict)
- **Tailwind CSS v4** (PostCSS plugin), class-based dark mode via custom `useTheme()` hook
- **UI**: Shadcn/ui — Radix UI primitives + Tailwind in `src/components/ui/` (new-york style). Class merging via `cn()` (`clsx` + `tailwind-merge`).
- **PDF**: the browser's print engine ("Save as PDF", main path); `@react-pdf/renderer` + `@ag-media/react-pdf-table` for "Quick download"
- **Markdown**: `marked` for parsing to AST. HTML is sanitized with DOMPurify in `src/lib/render-html.ts`.
- **Diagrams and formulas**: `mermaid` and `katex`, both loaded on demand
- **Syntax highlighting**: highlight.js (21 languages) in PDF code blocks
- **Hyphenation**: `hyphen` library with US English patterns for PDF text wrapping
- **Notifications**: Sonner for toast notifications (success/error feedback)

### Path Alias

`@/*` maps to `./src/*`

### PDF Generation Pipeline

**Save as PDF and live preview** (same HTML and CSS, so they match): Markdown → sanitized HTML → `buildPrintHtml` → script-less iframe → `print()`

- **HTML**: `src/lib/print/build-print-html.ts` — diagrams, formulas, code colours, cover, page numbers. Styles in `src/lib/print/print.css`.
- **Print**: `src/lib/print/print-document.ts`. **Preview**: `src/components/features/pdf/pdf-live-preview.tsx`.

**Quick download**: Markdown → `marked` AST → `PDFParser` → `PDFRenderer` → `@react-pdf/renderer` components → PDF blob. No formulas or flowcharts.

- **State**: `MarkdownPDFProvider` (`src/providers/markdown-pdf-provider.tsx`) — React Context holding markdown content, settings, metadata. The draft is kept in localStorage (`src/lib/saved-document.ts`).
- **Parser**: `src/lib/pdf-parser.tsx` — walks marked token tree, delegates to renderer.
- **Renderer**: `src/lib/pdf-renderer.tsx` — converts tokens to react-pdf components.
- **Document**: `src/components/features/pdf/pdf-document.tsx` — assembles final PDF.
- **Entry point**: `renderPDF` in `src/lib/render-pdf.tsx`, loaded on demand by `useExportPDF`.

### Key Directories (`src/`)

| Directory              | Purpose                                                      |
| ---------------------- | ------------------------------------------------------------ |
| `components/ui/`       | Shadcn/ui primitives (button, dialog, etc.)                  |
| `components/features/` | Feature-specific components (actions, markdown, pdf, settings)|
| `hooks/`               | Custom hooks for PDF export, file upload, theme, shortcuts   |
| `lib/`                 | PDF parser and renderer                                      |
| `providers/`           | React context providers (markdown-pdf state)                 |
| `constants/`           | PDF themes, app config                                       |

### Code Splitting

Vite `manualChunks` splits react-vendor, react-pdf, and radix-ui into separate bundles. `chunkSizeWarningLimit` set to 1600.

## Key Conventions

- **Theme**: one PDF theme. Keep `PDF_THEME` (`src/constants/pdf.ts`, react-pdf) and `print.css` visually close.
- **Page breaks**: `~~~` horizontal rule syntax triggers manual page breaks in PDF output.
- **Bookmarks**: Configurable heading levels (1-6), Quick download only.
- **Fonts**: CDN-hosted Open Sans + DejaVu Sans Mono registered with `@react-pdf/renderer`.
- **Settings shape**: `PDFSettings` contains `fileName`, `title`, `author`, `subject`, `fontFamily`, `bookmark`, `cover`, `pagination`.
- No backend, no environment variables — fully client-side, all config is hardcoded or prop-driven.

### File Naming

- `*-action.tsx` — button action components (upload, export, preview, etc.)
- `*-panel.tsx` — sheet/dialog panels (settings, help)
- `*-provider.tsx` — context providers
- `use-*.ts` — custom hooks

### Keyboard Shortcuts

| Shortcut            | Action         |
| ------------------- | -------------- |
| `Ctrl + U`          | Open file      |
| `Ctrl + E`, `Ctrl + P` | Save as PDF |
| `Ctrl + ,`          | Settings       |
| `F1` / `Ctrl + ?`   | Help           |

Shortcuts are bound with `useShortcut` (`src/hooks/use-shortcut.ts`) in action components. Check for conflicts before adding new ones.