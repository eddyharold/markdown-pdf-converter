import hyphen, { type HyphenationFunctionSync } from "hyphen";
import englishPatterns from "hyphen/patterns/en-us.js";
import frenchPatterns from "hyphen/patterns/fr.js";
import type { DocumentLanguage } from "./typography";

const SOFT_HYPHEN = "\u00ad";
const hyphenators: Record<DocumentLanguage, HyphenationFunctionSync> = {
  en: hyphen(englishPatterns) as HyphenationFunctionSync,
  fr: hyphen(frenchPatterns) as HyphenationFunctionSync,
};

const splitHyphen = (word: string) => {
  return word.split(SOFT_HYPHEN);
};

const cache: Record<string, string[]> = {};

const getParts = (word: string, language: DocumentLanguage) => {
  const base = word.includes(SOFT_HYPHEN) ? word : hyphenators[language](word);
  return splitHyphen(base);
};

const looksLikeCode = (word: string): boolean => {
  if (/[._:/\\$@<>{}()[\]=*&|!?#]/.test(word)) return true;
  if (/[a-z][A-Z]/.test(word)) return true;
  if (/\d/.test(word) && /[a-zA-Z]/.test(word)) return true;
  return false;
};

const wordHyphenation = (language: DocumentLanguage) => {
  return (word: string | null) => {
    if (word === null || word === undefined) return [];
    if (looksLikeCode(word)) return [word];

    const cacheKey = `${language}_${word}`;
    if (cache[cacheKey]) return cache[cacheKey];

    cache[cacheKey] = getParts(word, language);

    return cache[cacheKey];
  };
};

export default wordHyphenation;
