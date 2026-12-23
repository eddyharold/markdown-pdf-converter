export const GLYPH_FALLBACK_FONT = "DejaVuSansFallback";

const UNCOMMON_GLYPH = /(?![\u0152\u0153\u2013\u2014\u2018-\u201d\u2022\u2026\u20ac\u2122])[\u0100-\uffff]/;

export const needsGlyphFallback = (text: string): boolean => UNCOMMON_GLYPH.test(text) || text.includes("&#");

export const withGlyphFallback = (
  fontFamily: string,
  enabled: boolean,
  fallback: string = GLYPH_FALLBACK_FONT,
): string | string[] => (enabled ? [fontFamily, fallback] : fontFamily);
