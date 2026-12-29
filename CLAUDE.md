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
- **Word**: `docx` (with `docx/html`, `docx/math`, `docx/layout`)
- **PDF**: the browser's print engine ("Save as PDF")
- **Markdown**: `marked` for parsing to AST. HTML is sanitized with DOMPurify in `src/lib/render-html.ts`.
- **Diagrams and formulas**: `mermaid` and `katex`, both loaded on demand
- **Syntax highlighting**: highlight.js (21 languages) in code blocks
- **Notifications**: Sonner for toast notifications (success/error feedback)

### Path Alias

`@/*` maps to `./src/*`

### PDF Generation Pipeline

**Save as PDF and live preview** (same HTML and CSS, so they match): Markdown → sanitized HTML → `buildPrintHtml` → script-less iframe → `print()`

- **HTML**: `src/lib/print/build-print-html.ts` — diagrams, formulas, code colours, cover, page numbers. Styles in `src/lib/print/print.css`.
- **Print**: `src/lib/print/print-document.ts`. **Preview**: `src/components/features/pdf/pdf-live-preview.tsx`. `src/lib/print/paginate.ts` cuts it into pages with CSS columns, which break like printed pages. A new break rule in `print.css` may need a column equivalent there.

- **State**: `MarkdownPDFProvider` (`src/providers/markdown-pdf-provider.tsx`) — React Context holding markdown content and settings. The draft is kept in localStorage (`src/lib/saved-document.ts`), and replaced or cleared documents in `src/lib/recent-documents.ts`.

### Key Directories (`src/`)

| Directory              | Purpose                                                      |
| ---------------------- | ------------------------------------------------------------ |
| `components/ui/`       | Shadcn/ui primitives (button, dialog, etc.)                  |
| `components/features/` | Feature-specific components (actions, markdown, pdf, settings)|
| `hooks/`               | Custom hooks for PDF export, file upload, theme, shortcuts   |
| `lib/`                 | HTML, print and Word output, editor helpers                  |
| `providers/`           | React context providers (markdown-pdf state)                 |
| `constants/`           | PDF themes, app config                                       |

### Code Splitting

Vite `manualChunks` splits react-vendor and radix-ui into separate bundles. `chunkSizeWarningLimit` set to 1600.

## Key Conventions

- **Theme**: `print.css` is the "Report" style. Other styles are defined once in `src/constants/document-styles.ts` and turned into CSS by `src/lib/document-style.ts`.
- **Page breaks**: `~~~` horizontal rule syntax triggers manual page breaks in PDF output.
- **Pasting**: `src/lib/html-to-markdown.ts` turns Word, Google Docs and web page HTML into Markdown; `src/hooks/use-rich-paste.ts` decides when to use it.
- **Contents page numbers**: Save as PDF and the preview read them from the column layout (`numberContents`, `paginate.ts`).
- **Pictures**: pasted and dropped files are stored in IndexedDB by `src/lib/local-images.ts` and written as `![alt](local-image/<id>)`. Anything that outputs the document must resolve them (`showPictures` for HTML, `embedPictures` for Markdown).
- **Word export**: `src/lib/word/build-docx.ts` feeds the same HTML as the preview to `docx/html`; the cover, contents, header and footer are built with `docx`. Loaded on demand. Check changes by opening the file in Word.
- **HTML export**: `buildPrintHtml(markdown, settings, "web")` plus `src/lib/print/web.css`. It must open from disk, so no blob or app URLs.
- **Scrolling together**: `src/lib/scroll-sync.ts` lines up editor and preview by their headings.
- **Editor keys**: `Ctrl + B/I/K`, list continuation and indenting are in `src/lib/editor-commands.ts`.
- **Fonts**: `PDF_FONTS` (`src/constants/pdf.ts`), Roboto by default, loaded from a CDN. Each needs regular, italic and bold.
- **Saved settings**: a new default does not reach existing drafts on its own. Add an upgrade step in `src/lib/saved-document.ts`.
- **Settings shape**: `PDFSettings` contains `fileName`, `title`, `author`, `subject`, `fontFamily`, `style`, `headingFont`, `accentColor`, `textSize`, `spacing`, `margins`, `paperSize`, `orientation`, `justify`, `codeTheme`, `cover`, `pagination`, `toc`, `header`, `footer`.
- **Offline**: `pwa/service-worker-plugin.ts` writes `sw.js` at build time. It only runs in production, so check offline behaviour with `npm run build` and `npm run preview`. Add any new CDN host to `ASSET_HOSTS` in `pwa/service-worker.js`.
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
| `Ctrl + S`          | Download .md   |
| `Ctrl + ,`          | Settings       |
| `F1` / `Ctrl + ?`   | Help           |

Shortcuts are bound with `useShortcut` (`src/hooks/use-shortcut.ts`) in action components. Check for conflicts before adding new ones.