export const GLYPH_FALLBACK_FONT = "DejaVuSansFallback";

// Anything beyond Latin-1, except common punctuation that every font we offer covers.
const UNCOMMON_GLYPH = /(?![\u0152\u0153\u2013\u2014\u2018-\u201d\u2022\u2026\u20ac\u2122])[\u0100-\uffff]/;

/**
 * Whether the text may contain glyphs the selected font lacks (arrows, checks,
 * math symbols, extended Latin, Greek, Cyrillic). react-pdf downloads every
 * font in a stack, so the ~750 KB fallback is only added when needed.
 */
export const needsGlyphFallback = (text: string): boolean => UNCOMMON_GLYPH.test(text) || text.includes("&#");

export const withGlyphFallback = (
  fontFamily: string,
  enabled: boolean,
  fallback: string = GLYPH_FALLBACK_FONT,
): string | string[] => (enabled ? [fontFamily, fallback] : fontFamily);
