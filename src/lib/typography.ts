const NBSP = "\u00a0";

/**
 * French puts a space inside « guillemets » and before ; : ! ?
 * Make it non-breaking, so the sign never ends up alone at a line edge.
 */
export const bindPunctuation = (text: string): string =>
  text
    .replace(/« /g, `«${NBSP}`)
    .replace(/ »/g, `${NBSP}»`)
    .replace(/ (?=[;:!?]+(?:[\s\u00a0)»]|$))/g, NBSP);

export type DocumentLanguage = "en" | "fr";

// Frequent words that exist in only one of the two languages.
const FRENCH_WORDS = /(?<!\p{L})(?:le|la|les|des|du|un|une|et|est|dans|avec|pour|qui|que|ce|cette|sont|vous|nous|au|aux|sur|pas)(?!\p{L})/giu;
const ENGLISH_WORDS = /(?<!\p{L})(?:the|and|of|to|is|in|with|this|that|are|you|it|for|not|be|from|by|or|an)(?!\p{L})/giu;

const count = (text: string, pattern: RegExp) => text.match(pattern)?.length ?? 0;

/** Picks the hyphenation rules: French when French words dominate, English otherwise. */
export const detectLanguage = (markdown: string): DocumentLanguage => {
  const prose = markdown.replace(/^(`{3,}|~{3,})[^\n]*\n[\s\S]*?^\1/gm, "").replace(/`[^`\n]*`|\]\([^)]*\)/g, "");
  return count(prose, FRENCH_WORDS) > count(prose, ENGLISH_WORDS) ? "fr" : "en";
};
