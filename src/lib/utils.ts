import { clsx, type ClassValue } from "clsx";
import { marked, type Token } from "marked";
import { twMerge } from "tailwind-merge";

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

export const parseMarkdown = (markdown: string): Token[] => {
  return marked.lexer(markdown);
};

export const unescape = (str = "") => {
  return reHasEscapedHtml.test(str) ? str.replace(reEscapedHtml, (entity) => htmlUnescapes[entity] || "'") : str;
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
