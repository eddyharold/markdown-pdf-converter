import type { MarkedExtension, TokenizerAndRendererExtension } from "marked";

export interface InlineMathToken {
  type: "inlineMath";
  raw: string;
  text: string;
}

export interface BlockMathToken {
  type: "blockMath";
  raw: string;
  text: string;
}

const escapeHtml = (text: string) => text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/**
 * Same rule as Pandoc, so prices are not read as math: no space just inside
 * the delimiters, and no digit right after the closing one ("$5 and $10").
 */
const INLINE_MATH_RE = /^\$(?![\s$])((?:\\.|[^\\\n$])*?(?:\\.|[^\\\s$]))\$(?![\d$])/;

const inlineMath: TokenizerAndRendererExtension = {
  name: "inlineMath",
  level: "inline",
  start(src: string) {
    return src.indexOf("$");
  },
  tokenizer(src: string) {
    const match = src.match(INLINE_MATH_RE);
    if (match) {
      return {
        type: "inlineMath",
        raw: match[0],
        text: match[1].trim(),
      };
    }
  },
  renderer(token) {
    return `<code class="math-inline">${escapeHtml(token.text)}</code>`;
  },
};

const blockMath: TokenizerAndRendererExtension = {
  name: "blockMath",
  level: "block",
  start(src: string) {
    return src.indexOf("$$");
  },
  tokenizer(src: string) {
    const match = src.match(/^\$\$\n?((?:\\[^]|[^\\])+?)\n?\$\$(?:\n|$)/);
    if (match) {
      return {
        type: "blockMath",
        raw: match[0],
        text: match[1].trim(),
      };
    }
  },
  renderer(token) {
    return `<pre class="math-block"><code>${escapeHtml(token.text)}</code></pre>\n`;
  },
};

export function markedMath(): MarkedExtension {
  return {
    extensions: [inlineMath, blockMath],
  };
}
