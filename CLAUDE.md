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

**Markdown PDF Converter** is a React 19 client-side SPA that converts Markdown to PDF. Users write or upload Markdown in a split-pane editor, preview the rendered output, and export to PDF with customizable themes.

### Tech Stack

- **React 19** with React Compiler enabled, **Vite 7**, TypeScript (strict)
- **Tailwind CSS v4** (PostCSS plugin), class-based dark mode via custom `useTheme()` hook
- **UI**: Shadcn/ui — Radix UI primitives + Tailwind in `src/components/ui/` (new-york style). Class merging via `cn()` (`clsx` + `tailwind-merge`).
- **PDF**: `@react-pdf/renderer` + `@ag-media/react-pdf-table` for tables
- **Markdown**: `marked` for parsing to AST. Live HTML preview via `marked.parse()`, separate from PDF rendering.
- **Worker**: Comlink for Web Worker communication
- **Syntax highlighting**: highlight.js (21 languages) in PDF code blocks
- **Hyphenation**: `hyphen` library with US English patterns for PDF text wrapping
- **Notifications**: Sonner for toast notifications (success/error feedback)

### Path Alias

`@/*` maps to `./src/*`

### PDF Generation Pipeline

Markdown → `marked` AST → `PDFParser` → `PDFRenderer` → `@react-pdf/renderer` components → PDF blob (in Web Worker)

- **State**: `MarkdownPDFProvider` (`src/providers/markdown-pdf-provider.tsx`) — React Context holding markdown content, theme, bookmarks, metadata.
- **Parser**: `src/lib/pdf-parser.tsx` — walks marked token tree, delegates to renderer.
- **Renderer**: `src/lib/pdf-renderer.tsx` — converts tokens to react-pdf components.
- **Document**: `src/components/features/pdf/pdf-document.tsx` — assembles final PDF.
- **Worker**: `src/workers/pdf.worker.tsx` — off-main-thread rendering via Comlink. Hook: `usePDFWorker` (`renderToBlob`, `renderToUrl`).

### Key Directories (`src/`)

| Directory              | Purpose                                                      |
| ---------------------- | ------------------------------------------------------------ |
| `components/ui/`       | Shadcn/ui primitives (button, dialog, etc.)                  |
| `components/features/` | Feature-specific components (actions, markdown, pdf, settings)|
| `hooks/`               | Custom hooks for PDF export, file upload, theme, worker      |
| `lib/`                 | PDF parser and renderer                                      |
| `providers/`           | React context providers (markdown-pdf state)                 |
| `constants/`           | PDF themes, app config                                       |
| `workers/`             | Web Worker for PDF rendering                                 |

### Code Splitting

Vite `manualChunks` splits react-vendor, react-pdf, and radix-ui into separate bundles. `chunkSizeWarningLimit` set to 1600.

## Key Conventions

- **Themes**: Three PDF themes (modern, classic, minimal) defined in `src/constants/pdf.ts`. Each provides complete styling for all PDF elements.
- **Page breaks**: `~~~` horizontal rule syntax triggers manual page breaks in PDF output.
- **Bookmarks**: Configurable heading levels (1-6) added to PDF outline/bookmarks.
- **Fonts**: CDN-hosted Open Sans + DejaVu Sans Mono registered with `@react-pdf/renderer`.
- **Settings shape**: `PDFSettings` contains `fileName`, `title`, `author`, `subject`, `theme`, `bookmark` (`{ enabled, levels }`).
- No backend, no environment variables — fully client-side, all config is hardcoded or prop-driven.

### File Naming

- `*-action.tsx` — button action components (upload, export, preview, etc.)
- `*-panel.tsx` — sheet/dialog panels (settings, help)
- `*-provider.tsx` — context providers
- `use-*.ts` — custom hooks

### Keyboard Shortcuts

| Shortcut            | Action         |
| ------------------- | -------------- |
| `Ctrl + U`          | Upload file    |
| `Ctrl + P`          | Preview PDF    |
| `Ctrl + E`          | Export PDF     |
| `Ctrl + ,`          | Settings       |
| `Ctrl + Esc`        | Reset editor   |
| `F1` / `Ctrl + ?`   | Help           |

Shortcuts are bound via `useEffect` + `addEventListener` in action components. Check for conflicts before adding new ones.