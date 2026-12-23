import DOMPurify from "dompurify";
import { marked } from "marked";
import "./utils";

export const renderHtml = (markdown: string): string =>
  DOMPurify.sanitize(marked(markdown) as string, {
    FORBID_TAGS: ["style", "form"],
    FORBID_ATTR: ["style"],
  });
