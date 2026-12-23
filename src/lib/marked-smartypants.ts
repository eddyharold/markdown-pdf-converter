import type { MarkedExtension, Token, Tokens } from "marked";

const replacements: [RegExp, string][] = [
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
  [/---/g, "—"],
  [/--/g, "–"],
  [/\.\.\./g, "…"],
  [/\+\/-/g, "±"],
  [/!=/g, "≠"],
  [/<=/g, "≤"],
  [/>=/g, "≥"],
  [/~=/g, "≈"],
  [/\(c\)/gi, "©"],
  [/\(r\)/gi, "®"],
  [/\(tm\)/gi, "™"],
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
        return;
      } else if (token.type === "text") {
        const textToken = token as Tokens.Text;
        textToken.text = applyReplacements(textToken.text);
      }
    },
  };
}
