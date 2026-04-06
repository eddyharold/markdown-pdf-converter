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

const inlineMath: TokenizerAndRendererExtension = {
  name: "inlineMath",
  level: "inline",
  start(src: string) {
    return src.indexOf("$");
  },
  tokenizer(src: string) {
    const match = src.match(/^\$(?!\$)((?:\\.|[^\\\n$])+?)\$/);
    if (match) {
      return {
        type: "inlineMath",
        raw: match[0],
        text: match[1].trim(),
      };
    }
  },
  renderer() {
    return "";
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
  renderer() {
    return "";
  },
};

export function markedMath(): MarkedExtension {
  return {
    extensions: [inlineMath, blockMath],
  };
}
