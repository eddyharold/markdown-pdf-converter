import type { MarkedExtension, TokenizerAndRendererExtension } from "marked";

/**
 * A bare `~~~` line is a manual page break.
 *
 * In standard Markdown it opens a fenced code block, which would swallow the
 * rest of the document. Fences with a language (`~~~js` ... `~~~`) are still
 * consumed whole by the default tokenizer, so their closing line never gets here.
 */
const pageBreak: TokenizerAndRendererExtension = {
  name: "pageBreak",
  level: "block",
  start(src: string) {
    return src.match(/^ {0,3}~~~[ \t]*$/m)?.index;
  },
  tokenizer(src: string) {
    // Inside list items `~~~` keeps its standard code fence meaning.
    if (!this.lexer.state.top) return;

    const match = src.match(/^ {0,3}~~~[ \t]*(?:\n+|$)/);
    if (match) {
      return { type: "pageBreak", raw: match[0] };
    }
  },
  renderer() {
    return '<hr class="page-break">\n';
  },
};

export function markedPageBreak(): MarkedExtension {
  return {
    extensions: [pageBreak],
  };
}
