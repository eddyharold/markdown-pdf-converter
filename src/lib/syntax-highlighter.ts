import hljs from "highlight.js/lib/core";

import javascript from "highlight.js/lib/languages/javascript";
import typescript from "highlight.js/lib/languages/typescript";
import python from "highlight.js/lib/languages/python";
import bash from "highlight.js/lib/languages/bash";
import json from "highlight.js/lib/languages/json";
import yaml from "highlight.js/lib/languages/yaml";
import markdown from "highlight.js/lib/languages/markdown";
import css from "highlight.js/lib/languages/css";
import scss from "highlight.js/lib/languages/scss";
import sql from "highlight.js/lib/languages/sql";
import go from "highlight.js/lib/languages/go";
import rust from "highlight.js/lib/languages/rust";
import java from "highlight.js/lib/languages/java";
import c from "highlight.js/lib/languages/c";
import cpp from "highlight.js/lib/languages/cpp";
import ruby from "highlight.js/lib/languages/ruby";
import php from "highlight.js/lib/languages/php";
import swift from "highlight.js/lib/languages/swift";
import kotlin from "highlight.js/lib/languages/kotlin";
import dockerfile from "highlight.js/lib/languages/dockerfile";
import xml from "highlight.js/lib/languages/xml";

import type { SyntaxTheme, SyntaxTokenType } from "@/types/pdf";

hljs.configure({
  ignoreUnescapedHTML: true,
});

const languages: Array<[string, typeof javascript]> = [
  ["javascript", javascript],
  ["typescript", typescript],
  ["python", python],
  ["bash", bash],
  ["json", json],
  ["yaml", yaml],
  ["markdown", markdown],
  ["css", css],
  ["scss", scss],
  ["sql", sql],
  ["go", go],
  ["rust", rust],
  ["java", java],
  ["c", c],
  ["cpp", cpp],
  ["ruby", ruby],
  ["php", php],
  ["swift", swift],
  ["kotlin", kotlin],
  ["dockerfile", dockerfile],
  ["xml", xml],
];

for (const [name, definition] of languages) {
  hljs.registerLanguage(name, definition);
}

hljs.registerAliases(["js", "jsx"], { languageName: "javascript" });
hljs.registerAliases(["ts", "tsx"], { languageName: "typescript" });
hljs.registerAliases(["py"], { languageName: "python" });
hljs.registerAliases(["rb"], { languageName: "ruby" });
hljs.registerAliases(["sh", "shell", "zsh"], { languageName: "bash" });
hljs.registerAliases(["yml"], { languageName: "yaml" });
hljs.registerAliases(["md"], { languageName: "markdown" });
hljs.registerAliases(["html", "htm", "xhtml", "svg"], { languageName: "xml" });

export interface HighlightedToken {
  content: string;
  type: SyntaxTokenType | null;
  color: string;
}

function mapClassName(className: string): SyntaxTokenType {
  const typeMap: Record<string, SyntaxTokenType> = {
    comment: "comment",
    keyword: "keyword",
    built_in: "builtin",
    type: "class-name",
    literal: "boolean",
    number: "number",
    string: "string",
    "template-variable": "variable",
    variable: "variable",
    "variable.language": "variable",
    "variable.constant": "builtin",
    title: "function",
    "title.function": "function",
    "title.class": "class-name",
    function: "function",
    params: "variable",
    class: "class-name",
    operator: "operator",
    punctuation: "punctuation",
    property: "property",
    attr: "attr-name",
    attribute: "attr-name",
    tag: "tag",
    name: "tag",
    selector: "selector",
    regexp: "regex",
    meta: "important",
    "meta keyword": "keyword",
    "meta string": "string",
    link: "attr-value",
    symbol: "builtin",
    addition: "string",
    deletion: "important",
  };

  const parts = className.replace("hljs-", "").split(" ");
  for (const part of parts) {
    if (typeMap[part]) {
      return typeMap[part];
    }
  }

  return "default";
}

interface ParsedNode {
  type: "text" | "element";
  content: string;
  className?: string;
  children?: ParsedNode[];
}

function parseHtml(html: string): ParsedNode[] {
  const nodes: ParsedNode[] = [];
  let remaining = html;

  while (remaining.length > 0) {
    const tagMatch = remaining.match(/^<span class="([^"]*)">/);
    if (tagMatch) {
      const className = tagMatch[1];
      remaining = remaining.slice(tagMatch[0].length);

      let depth = 1;
      let innerHtml = "";
      while (depth > 0 && remaining.length > 0) {
        const nextOpen = remaining.indexOf("<span");
        const nextClose = remaining.indexOf("</span>");

        if (nextClose === -1) break;

        if (nextOpen !== -1 && nextOpen < nextClose) {
          innerHtml += remaining.slice(0, nextOpen + 1);
          remaining = remaining.slice(nextOpen + 1);
          const restOfTag = remaining.match(/^span class="[^"]*">/);
          if (restOfTag) {
            innerHtml += restOfTag[0];
            remaining = remaining.slice(restOfTag[0].length);
            depth++;
          }
        } else {
          innerHtml += remaining.slice(0, nextClose);
          remaining = remaining.slice(nextClose + 7);
          depth--;
        }
      }

      nodes.push({
        type: "element",
        content: innerHtml,
        className,
        children: parseHtml(innerHtml),
      });
      continue;
    }

    const nextTag = remaining.indexOf("<");
    if (nextTag === -1) {
      if (remaining.length > 0) {
        nodes.push({ type: "text", content: decodeHtmlEntities(remaining) });
      }
      break;
    } else if (nextTag > 0) {
      nodes.push({
        type: "text",
        content: decodeHtmlEntities(remaining.slice(0, nextTag)),
      });
      remaining = remaining.slice(nextTag);
    } else {
      nodes.push({ type: "text", content: remaining[0] });
      remaining = remaining.slice(1);
    }
  }

  return nodes;
}

function decodeHtmlEntities(text: string): string {
  // Named entities mapping
  const namedEntities: Record<string, string> = {
    "&lt;": "<",
    "&gt;": ">",
    "&quot;": '"',
    "&apos;": "'",
    "&nbsp;": "\u00A0",
    "&ndash;": "\u2013",
    "&mdash;": "\u2014",
    "&lsquo;": "\u2018",
    "&rsquo;": "\u2019",
    "&ldquo;": "\u201C",
    "&rdquo;": "\u201D",
    "&bull;": "\u2022",
    "&hellip;": "\u2026",
    "&copy;": "\u00A9",
    "&reg;": "\u00AE",
    "&trade;": "\u2122",
    "&times;": "\u00D7",
    "&divide;": "\u00F7",
    "&plusmn;": "\u00B1",
    "&ne;": "\u2260",
    "&le;": "\u2264",
    "&ge;": "\u2265",
    "&larr;": "\u2190",
    "&rarr;": "\u2192",
    "&uarr;": "\u2191",
    "&darr;": "\u2193",
  };

  return (
    text
      // Decode named entities
      .replace(/&[a-z]+;/gi, (entity) => namedEntities[entity.toLowerCase()] ?? entity)
      // Decode decimal numeric entities (&#39; -> ')
      .replace(/&#(\d+);/g, (_, code) => String.fromCharCode(Number(code)))
      // Decode hexadecimal numeric entities (&#x27; -> ')
      .replace(/&#x([0-9a-f]+);/gi, (_, hex) => String.fromCharCode(parseInt(hex, 16)))
      // Decode &amp; last to avoid double-decoding
      .replace(/&amp;/g, "&")
  );
}

function extractTokens(nodes: ParsedNode[], theme: SyntaxTheme, tokens: HighlightedToken[]): void {
  for (const node of nodes) {
    if (node.type === "text") {
      if (node.content) {
        tokens.push({
          content: node.content,
          type: null,
          color: theme.default,
        });
      }
    } else if (node.children && node.children.length > 0) {
      const tokenType = node.className ? mapClassName(node.className) : "default";
      const color = theme[tokenType] || theme.default;
      extractTokensWithColor(node.children, theme, tokens, color, tokenType);
    }
  }
}

function extractTokensWithColor(
  nodes: ParsedNode[],
  theme: SyntaxTheme,
  tokens: HighlightedToken[],
  inheritedColor: string,
  inheritedType: SyntaxTokenType,
): void {
  for (const node of nodes) {
    if (node.type === "text") {
      if (node.content) {
        tokens.push({
          content: node.content,
          type: inheritedType,
          color: inheritedColor,
        });
      }
    } else if (node.children && node.children.length > 0) {
      const tokenType = node.className ? mapClassName(node.className) : inheritedType;
      const color = node.className ? theme[tokenType] || theme.default : inheritedColor;
      extractTokensWithColor(node.children, theme, tokens, color, tokenType);
    }
  }
}

function createPlainTextToken(code: string, theme: SyntaxTheme): HighlightedToken[] {
  return [{ content: code, type: null, color: theme.default }];
}

function normalizeLanguage(lang: string | undefined): string | undefined {
  return lang?.toLowerCase().trim();
}

/**
 * Tokenize code using highlight.js and return highlighted tokens.
 *
 * Uses highlight.js safeMode (default) which ensures errors in one
 * language definition don't break highlighting for other languages.
 * The ignoreIllegals option forces highlighting to complete even when
 * encountering invalid syntax for the specified language.
 */
export function highlightCode(code: string, lang: string | undefined, theme: SyntaxTheme): HighlightedToken[] {
  const normalizedLang = normalizeLanguage(lang);

  if (!normalizedLang || !hljs.getLanguage(normalizedLang)) {
    return createPlainTextToken(code, theme);
  }

  try {
    const result = hljs.highlight(code, {
      language: normalizedLang,
      ignoreIllegals: true,
    });

    const tokens: HighlightedToken[] = [];
    const nodes = parseHtml(result.value);
    extractTokens(nodes, theme, tokens);

    return tokens.length > 0 ? tokens : createPlainTextToken(code, theme);
  } catch {
    return createPlainTextToken(code, theme);
  }
}

/**
 * Check if a language is supported for syntax highlighting.
 * Handles both canonical names (e.g., "javascript") and aliases (e.g., "js").
 */
export function isLanguageSupported(lang: string | undefined): boolean {
  const normalizedLang = normalizeLanguage(lang);
  if (!normalizedLang) return false;
  return !!hljs.getLanguage(normalizedLang);
}

/**
 * Get list of supported languages
 */
export function getSupportedLanguages(): string[] {
  return hljs.listLanguages();
}
