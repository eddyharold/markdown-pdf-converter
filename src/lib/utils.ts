import { clsx, type ClassValue } from "clsx";
import { Marked, marked, type Token } from "marked";
import { twMerge } from "tailwind-merge";
import markedFootnote from "marked-footnote";
import markedAlert from "marked-alert";
import { markedMath } from "./marked-math";
import { markedPageBreak } from "./marked-page-break";
import { markedSmartypants } from "./marked-smartypants";

const MARKED_OPTIONS = { breaks: true, gfm: true, silent: true };

// Live HTML preview
marked.use(MARKED_OPTIONS, markedMath(), markedPageBreak(), markedSmartypants(), markedFootnote(), markedAlert());

const htmlUnescapes: Record<string, string> = {
  "&amp;": "&",
  "&lt;": "<",
  "&gt;": ">",
  "&quot;": '"',
  "&#39;": "'",
  "&nbsp;": " ",
  "&#160;": " ",
  "&apos;": "'",
  "&cent;": "¢",
  "&pound;": "£",
  "&yen;": "¥",
  "&euro;": "€",
  "&copy;": "©",
  "&reg;": "®",
  "&trade;": "™",
  "&ndash;": "–",
  "&mdash;": "—",
  "&lsquo;": "'",
  "&rsquo;": "'",
  "&ldquo;": "\u201C",
  "&rdquo;": "\u201D",
  "&bull;": "•",
  "&hellip;": "…",
  "&deg;": "°",
  "&plusmn;": "±",
  "&times;": "×",
  "&divide;": "÷",
  "&frac14;": "¼",
  "&frac12;": "½",
  "&frac34;": "¾",
  "&minus;": "−",
  "&plus;": "+",
  "&boxh;": "─",
  "&boxv;": "│",
  "&boxvr;": "├",
  "&boxvl;": "┤",
  "&boxhu;": "┴",
  "&boxhd;": "┬",
  "&boxdr;": "┌",
  "&boxdl;": "┐",
  "&boxur;": "└",
  "&boxul;": "┘",
  "&boxvh;": "┼",
  "&Egrave;": "È",
  "&Eacute;": "É",
  "&Ecirc;": "Ê",
  "&egrave;": "è",
  "&eacute;": "é",
  "&ecirc;": "ê",
  "&agrave;": "à",
  "&acirc;": "â",
  "&ugrave;": "ù",
  "&ucirc;": "û",
  "&icirc;": "î",
  "&ocirc;": "ô",
  "&ccedil;": "ç",
  "&Ccedil;": "Ç",
  "&oelig;": "œ",
  "&OElig;": "Œ",
};

const reEscapedHtml =
  /&(?:amp|lt|gt|quot|nbsp|apos|cent|pound|yen|euro|copy|reg|trade|ndash|mdash|lsquo|rsquo|ldquo|rdquo|bull|hellip|deg|plusmn|times|divide|frac(?:14|12|34)|minus|plus|box(?:h|v|vr|vl|hu|hd|dr|dl|ur|ul|vh)|[EeAaUuIiOo](?:grave|acute|circ)|[Cc]cedil|[Oo]Elig|#(?:0+)?(?:39|160));/gi;
const reHasEscapedHtml = RegExp(reEscapedHtml.source, "i");

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Tokenize markdown for the PDF.
 *
 * Uses a fresh instance per call: marked-footnote keeps state between parses,
 * so sharing one would break the next parse (and the live preview). Footnotes
 * and alerts are only finalized by walkTokens, which `lexer()` does not run.
 */
export const parseMarkdown = (markdown: string, onToken?: (token: Token) => void): Token[] => {
  const instance = new Marked(MARKED_OPTIONS, markedMath(), markedPageBreak(), markedFootnote(), markedAlert());
  const tokens = instance.lexer(markdown);

  const { walkTokens } = instance.defaults;
  if (walkTokens) instance.walkTokens(tokens, walkTokens);
  if (onToken) instance.walkTokens(tokens, onToken);

  return tokens;
};

export const unescape = (str = "") => {
  if (!str.includes("&")) return str;

  // First pass: handle known named entities
  let result = reHasEscapedHtml.test(str)
    ? str.replace(reEscapedHtml, (entity) => htmlUnescapes[entity] || "'")
    : str;

  // Second pass: handle numeric entities (&#NNN; and &#xHHH;)
  result = result.replace(/&#(\d+);/g, (_, dec) => String.fromCodePoint(Number(dec)));
  result = result.replace(/&#x([0-9a-fA-F]+);/g, (_, hex) => String.fromCodePoint(parseInt(hex, 16)));

  return result;
};

export const joinBase = (path: string, base?: string) => {
  if (!base) {
    return path;
  }

  try {
    return new URL(path, base).href;
  } catch {
    return path;
  }
};
