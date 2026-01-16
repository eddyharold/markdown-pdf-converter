import hyphen, { type HyphenationFunctionSync } from "hyphen";
import pattern from "hyphen/patterns/en-us.js";

const SOFT_HYPHEN = "\u00ad";
const hyphenator = hyphen(pattern) as HyphenationFunctionSync;

const splitHyphen = (word: string) => {
  return word.split(SOFT_HYPHEN);
};

const cache: Record<string, string[]> = {};

const getParts = (word: string) => {
  const base = word.includes(SOFT_HYPHEN) ? word : hyphenator(word);
  return splitHyphen(base);
};

const wordHyphenation = () => {
  return (word: string | null) => {
    const cacheKey = `_${word}`;

    if (word === null || word === undefined) return [];
    if (cache[cacheKey]) return cache[cacheKey];

    cache[cacheKey] = getParts(word);

    return cache[cacheKey];
  };
};

export default wordHyphenation;
