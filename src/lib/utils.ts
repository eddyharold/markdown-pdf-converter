import { clsx, type ClassValue } from "clsx";
import { Marked, marked, type Token } from "marked";
import { twMerge } from "tailwind-merge";
import markedFootnote from "marked-footnote";
import markedAlert from "marked-alert";
import { markedMath } from "./marked-math";
import { markedPageBreak } from "./marked-page-break";
import { markedSmartypants } from "./marked-smartypants";

const MARKED_OPTIONS = { breaks: true, gfm: true, silent: true };

marked.use(MARKED_OPTIONS, markedMath(), markedPageBreak(), markedSmartypants(), markedFootnote(), markedAlert());

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const parseMarkdown = (markdown: string): Token[] => {
  const instance = new Marked(MARKED_OPTIONS, markedMath(), markedPageBreak(), markedFootnote(), markedAlert());
  const tokens = instance.lexer(markdown);

  const { walkTokens } = instance.defaults;
  if (walkTokens) instance.walkTokens(tokens, walkTokens);

  return tokens;
};
