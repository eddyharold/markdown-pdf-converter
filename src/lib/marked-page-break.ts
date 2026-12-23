import type { MarkedExtension, TokenizerAndRendererExtension } from "marked";

const pageBreak: TokenizerAndRendererExtension = {
  name: "pageBreak",
  level: "block",
  start(src: string) {
    return src.match(/^ {0,3}~~~[ \t]*$/m)?.index;
  },
  tokenizer(src: string) {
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
