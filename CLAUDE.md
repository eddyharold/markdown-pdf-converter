# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

A React-based web application that converts Markdown to PDF documents. Users write or upload Markdown content in a split-pane editor, preview the rendered output, and export to PDF with customizable themes and settings.

## Common Commands

- `npm run dev` - Start development server with Vite
- `npm run build` - TypeScript compilation + Vite production build
- `npm run lint` - Run ESLint
- `npm run preview` - Preview production build locally

## Architecture

### Core Data Flow

1. **MarkdownPDFProvider** (`src/providers/markdown-pdf-provider.tsx`) - Central state management via React Context. Holds markdown content, PDF settings (theme, bookmarks, metadata), and provides update methods.

2. **Markdown Parsing** - Uses `marked` library to tokenize markdown into AST.

3. **PDF Generation Pipeline**:
   - `PDFParser` (`src/lib/pdf-parser.tsx`) - Walks the marked token tree and delegates rendering
   - `PDFRenderer` (`src/lib/pdf-renderer.tsx`) - Converts tokens to `@react-pdf/renderer` components
   - `PDFDocument` (`src/components/features/pdf/pdf-document.tsx`) - Assembles the final PDF document

4. **Web Worker** (`src/workers/pdf.worker.tsx`) - PDF rendering runs off the main thread via Comlink. The `usePDFWorker` hook provides `renderToBlob` and `renderToUrl` methods.

### Key Patterns

- **Theme System**: Three PDF themes (modern, classic, minimal) defined in `src/constants/pdf.ts`. Each theme provides complete styling for all PDF elements.

- **Page Breaks**: Custom `~~~` horizontal rule syntax triggers manual page breaks in the PDF output.

- **Bookmarks**: Configurable heading levels (1-6) can be added to PDF outline/bookmarks.

- **Font Registration**: Uses CDN-hosted Open Sans and DejaVu Sans Mono fonts registered with `@react-pdf/renderer`.

### Component Organization

- `src/components/ui/` - shadcn/ui components (Radix UI primitives with Tailwind)
- `src/components/features/` - Feature-specific components organized by domain (actions, markdown, pdf, settings)
- `src/hooks/` - Custom hooks for PDF export, file upload, theme, and worker management

### Path Aliases

`@/` maps to `src/` directory (configured in vite.config.ts and tsconfig)

## Technology Stack

- React 19 with React Compiler enabled
- Vite 7 with Tailwind CSS v4
- @react-pdf/renderer for PDF generation
- marked for Markdown parsing
- Comlink for Web Worker communication
- Radix UI primitives via shadcn/ui (new-york style)