import type { MarkedExtension, Token, Tokens } from "marked";

const replacements: [RegExp, string][] = [
  // Arrows (long forms first, then short)
  [/<==>/g, "⇔"],
  [/<==/g, "⇐"],
  [/==>/g, "⇒"],
  [/<-->/g, "↔"],
  [/<--/g, "←"],
  [/-->/g, "→"],
  [/→/g, "→"],
  [/←/g, "←"],
  [/<->/g, "↔"],
  [/<-/g, "←"],
  [/->/g, "→"],
  // Dashes (after arrows to avoid conflicts)
  [/---/g, "—"],
  [/--/g, "–"],
  // Ellipsis
  [/\.\.\./g, "…"],
  // Math-like
  [/\+\/-/g, "±"],
  [/!=/g, "≠"],
  [/<=/g, "≤"],
  [/>=/g, "≥"],
  [/~=/g, "≈"],
  // Symbols
  [/\(c\)/gi, "©"],
  [/\(r\)/gi, "®"],
  [/\(tm\)/gi, "™"],
  // Quotes
  [/``/g, "\u201C"],
  [/''/g, "\u201D"],
];

function applyReplacements(text: string): string {
  let result = text;
  for (const [pattern, replacement] of replacements) {
    result = result.replace(pattern, replacement);
  }
  return result;
}

export function markedSmartypants(): MarkedExtension {
  return {
    walkTokens(token: Token) {
      if (token.type === "codespan" || token.type === "code") {
        // Don't replace inside code
        return;
      } else if (token.type === "text") {
        const textToken = token as Tokens.Text;
        textToken.text = applyReplacements(textToken.text);
      }
    },
  };
}
