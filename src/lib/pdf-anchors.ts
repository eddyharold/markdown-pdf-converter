import type { Token, Tokens } from "marked";
import { createSlugger } from "./heading-anchors";
import { unescape } from "./utils";

type Node = Token & { tokens?: Token[]; items?: Node[]; content?: Token[]; text?: string };

/** What the heading reads as once rendered. */
const plainText = (tokens: Node[]): string =>
  tokens
    .map((token) => {
      if (token.tokens?.length) return plainText(token.tokens);
      if (token.type === "br") return " ";
      return ["html", "image", "footnoteRef"].includes(token.type) ? "" : unescape(token.text ?? "");
    })
    .join("");

/** Gives every heading a place links can jump to in the PDF made by react-pdf. */
export function collectHeadingAnchors(tokens: Token[]) {
  const slug = createSlugger();
  /** Link fragment to destination name. */
  const bySlug = new Map<string, string>();
  const byHeading = new Map<Tokens.Heading, string>();

  const visit = (nodes: Node[]) => {
    for (const node of nodes) {
      if (node.type === "heading") {
        const id = slug(plainText(node.tokens ?? []));
        if (!id) continue;
        // A plain name: a PDF does not take every character a heading may hold
        const destination = `heading-${byHeading.size}`;
        bySlug.set(id, destination);
        byHeading.set(node as Tokens.Heading, destination);
      } else {
        visit(node.tokens ?? []);
        visit(node.items ?? []);
        visit(node.content ?? []);
      }
    }
  };

  visit(tokens as Node[]);
  return { bySlug, byHeading };
}
