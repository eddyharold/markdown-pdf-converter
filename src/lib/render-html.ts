import DOMPurify from "dompurify";
import { marked } from "marked";
// Registers the marked extensions
import "./utils";

/**
 * Markdown to safe HTML, shared by the live preview and the print view.
 *
 * Markdown may contain raw HTML from an untrusted file. DOMPurify removes scripts;
 * styles and forms are dropped too, as they could restyle or imitate the app.
 */
export const renderHtml = (markdown: string): string =>
  DOMPurify.sanitize(marked(markdown) as string, {
    FORBID_TAGS: ["style", "form"],
    FORBID_ATTR: ["style"],
  });
