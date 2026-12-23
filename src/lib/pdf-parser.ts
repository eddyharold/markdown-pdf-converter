import type { ReactNode } from "react";
import type { Token, Tokens } from "marked";

import PDFRenderer, { type BlockImage, type HeadingLevels } from "./pdf-renderer";
import { DOUBLE_DENSITY_TITLE } from "./pdf-images";
import { unescape } from "./utils";

interface PDFParserOptions {
  renderer: PDFRenderer;
  /** Where links to each heading lead. */
  headingIds?: Map<Tokens.Heading, string>;
}

interface Section {
  headingToken: Tokens.Heading | null;
  content: Token[];
  children: Section[];
}

type InlineLine = { type: "text"; tokens: Token[] } | { type: "images"; images: BlockImage[] };

const isBlank = (token: Token) => token.type === "text" && token.raw.trim() === "";

/** Returns the image for `![alt](src)` or `[![alt](src)](link)`, otherwise null. */
function asImage(token: Token): BlockImage | null {
  if (token.type === "image") {
    return { src: token.href, alt: token.text, density: token.title === DOUBLE_DENSITY_TITLE ? 2 : 1 };
  }
  if (token.type === "link" && token.tokens?.length === 1) {
    const image = asImage(token.tokens[0]);
    return image && { ...image, link: token.href };
  }
  return null;
}

/**
 * Separates lines made only of images from lines of text. An image inside a
 * <Text> is shrunk to the line height, so standalone ones need their own block.
 */
function splitImageLines(tokens: Token[] = []): InlineLine[] {
  const lines: Token[][] = [[]];
  for (const token of tokens) {
    if (token.type === "br") lines.push([]);
    else lines[lines.length - 1].push(token);
  }

  const result: InlineLine[] = [];
  for (const line of lines) {
    const content = line.filter((token) => !isBlank(token));
    const images = content.map(asImage).filter((image) => image !== null);

    if (images.length > 0 && images.length === content.length) {
      result.push({ type: "images", images });
      continue;
    }

    const previous = result[result.length - 1];
    if (previous?.type === "text") {
      previous.tokens.push({ type: "br", raw: "\n" }, ...line);
    } else {
      result.push({ type: "text", tokens: [...line] });
    }
  }
  return result;
}

class PDFParser {
  private renderer: PDFRenderer;
  private headingIds: Map<Tokens.Heading, string>;

  constructor(options: PDFParserOptions) {
    this.renderer = options.renderer;
    this.headingIds = options.headingIds ?? new Map();
  }

  /**
   * Groups tokens into a hierarchical section structure based on heading levels.
   * This enables proper nested bookmarks in the PDF outline.
   */
  private groupIntoSections(tokens: Token[]): Section[] {
    const root: Section = { headingToken: null, content: [], children: [] };
    const stack: { section: Section; level: number }[] = [{ section: root, level: 0 }];

    for (const token of tokens) {
      if (token.type === "heading") {
        const headingToken = token as Tokens.Heading;
        const level = headingToken.depth;

        const newSection: Section = {
          headingToken,
          content: [],
          children: [],
        };

        while (stack.length > 1 && stack[stack.length - 1].level >= level) {
          stack.pop();
        }

        stack[stack.length - 1].section.children.push(newSection);

        stack.push({ section: newSection, level });
      } else {
        stack[stack.length - 1].section.content.push(token);
      }
    }

    // Content before the first heading has no section of its own.
    return root.content.length > 0
      ? [{ headingToken: null, content: root.content, children: [] }, ...root.children]
      : root.children;
  }

  /**
   * Renders a section and its children recursively.
   * Wraps sections in bookmark containers to establish hierarchy.
   */
  private renderSection(section: Section): ReactNode {
    const contentNodes = this.parseTokens(section.content);
    const childNodes = section.children.map((child) => this.renderSection(child));

    if (section.headingToken) {
      const level = section.headingToken.depth as HeadingLevels;
      const headingContent = this.parseInline(section.headingToken.tokens);
      const id = this.headingIds.get(section.headingToken);
      return this.renderer.section(headingContent, level, [...contentNodes, ...childNodes], id);
    }

    // No heading - just return content and children
    return [...contentNodes, ...childNodes];
  }

  parse(tokens: Token[]): ReactNode[] {
    const sections = this.groupIntoSections(tokens);
    return sections.flatMap((section) => this.renderSection(section));
  }

  /**
   * Parses an array of tokens without section grouping.
   * Used for content within sections.
   */
  private parseTokens(tokens: Token[]): ReactNode[] {
    return tokens.flatMap((token) => {
      switch (token.type) {
        case "space":
        case "def": {
          return [];
        }

        case "paragraph": {
          const paragraphToken = token as Tokens.Paragraph;
          return splitImageLines(paragraphToken.tokens).map((line) =>
            line.type === "images"
              ? this.renderer.blockImages(line.images)
              : this.renderer.paragraph(this.parseInline(line.tokens))
          );
        }

        case "text": {
          const textToken = token as Tokens.Text;
          if (textToken.tokens) {
            return this.renderer.paragraph(this.parseInline(textToken.tokens));
          }
          return this.renderer.paragraph(this.renderer.text(unescape(textToken.text)));
        }

        case "blockquote": {
          const blockquoteToken = token as Tokens.Blockquote;
          const quote = this.parse(blockquoteToken.tokens);
          return this.renderer.blockquote(quote);
        }

        case "list": {
          const listToken = token as Tokens.List;

          const children = listToken.items.map((item) => {
            const content: ReactNode[] = [];
            let pendingCheckbox = item.task ? this.renderer.checkbox(item.checked ?? false) : null;

            const pushText = (inline: ReactNode[]) => {
              content.push(this.renderer.listItemText([pendingCheckbox, ...inline], content.length > 0));
              pendingCheckbox = null;
            };

            const pushLines = (tokens: Token[]) => {
              for (const line of splitImageLines(tokens)) {
                if (line.type === "images") content.push(this.renderer.blockImages(line.images));
                else pushText(this.parseInline(line.tokens));
              }
            };

            for (const itemToken of item.tokens) {
              if (itemToken.type === "checkbox") {
                continue; // drawn from item.task above
              } else if (itemToken.type === "paragraph") {
                pushLines((itemToken as Tokens.Paragraph).tokens);
              } else if (itemToken.type === "text") {
                pushLines((itemToken as Tokens.Text).tokens ?? [itemToken]);
              } else {
                content.push(...this.parse([itemToken]));
              }
            }

            if (pendingCheckbox) pushText([]);

            return this.renderer.listItem(content);
          });

          return this.renderer.list(children, listToken.ordered, listToken.ordered ? listToken.start : undefined);
        }

        case "code": {
          const codeToken = token as Tokens.Code;
          return this.renderer.code(codeToken.text, codeToken.lang);
        }

        case "html": {
          const htmlToken = token as Tokens.HTML;
          return this.renderer.html(htmlToken.text);
        }

        case "table": {
          const tableToken = token as Tokens.Table;

          const headerCells = tableToken.header.map((cell, index) =>
            this.renderer.tableHeaderCell(this.parseCell(cell.tokens), {
              header: true,
              align: tableToken.align[index],
            })
          );
          const header = this.renderer.tableHeaderRow(headerCells);

          const bodyChildren = tableToken.rows.map((row) => {
            const rowChildren = row.map((cell, index) =>
              this.renderer.tableBodyCell(this.parseCell(cell.tokens), {
                header: false,
                align: tableToken.align[index],
              })
            );
            return this.renderer.tableBodyRow(rowChildren);
          });
          const body = this.renderer.tableBody(bodyChildren);

          return this.renderer.table([header, body]);
        }

        case "hr": {
          return this.renderer.hr();
        }

        case "blockMath": {
          const mathToken = token as Token & { text: string };
          return this.renderer.blockMath(mathToken.text);
        }

        case "alert": {
          const alertToken = token as Token & { meta: { variant: string; title: string }; tokens: Token[] };
          const children = this.parse(alertToken.tokens);
          return this.renderer.alert(alertToken.meta.variant, alertToken.meta.title, children);
        }

        case "footnotes": {
          const footnotesToken = token as Token & { items: Array<{ label: string; refs: Array<{ id: string }>; content: Token[] }> };
          if (!footnotesToken.items?.length) return [];
          const items = footnotesToken.items.map((item) => {
            const content = this.parse(item.content);
            const id = item.refs[0]?.id || item.label;
            return this.renderer.footnoteItem(id, content);
          });
          return this.renderer.footnotes(items);
        }

        case "footnote": {
          return [];
        }

        default: {
          return [];
        }
      }
    });
  }

  private parseCell(tokens: Token[]): ReactNode {
    const lines = splitImageLines(tokens);
    if (lines.length === 1 && lines[0].type === "images") {
      return this.renderer.blockImages(lines[0].images);
    }
    return this.renderer.cellText(this.parseInline(tokens));
  }

  parseInline(tokens: Token[] = []): ReactNode[] {
    const result = tokens.map((token) => {
      switch (token.type) {
        case "text": {
          const textToken = token as Tokens.Text;
          if (textToken.tokens && textToken.tokens.length > 0) {
            return this.parseInline(textToken.tokens);
          }
          return this.renderer.text(unescape(textToken.text));
        }

        case "strong": {
          const strongToken = token as Tokens.Strong;
          return this.renderer.strong(this.parseInline(strongToken.tokens));
        }

        case "em": {
          const emToken = token as Tokens.Em;
          return this.renderer.em(this.parseInline(emToken.tokens));
        }

        case "del": {
          const delToken = token as Tokens.Del;
          return this.renderer.del(this.parseInline(delToken.tokens));
        }

        case "codespan": {
          const codespanToken = token as Tokens.Codespan;
          return this.renderer.codespan(unescape(codespanToken.text));
        }

        case "link": {
          const linkToken = token as Tokens.Link;
          return this.renderer.link(linkToken.href, this.parseInline(linkToken.tokens));
        }

        case "image": {
          const imageToken = token as Tokens.Image;
          return this.renderer.image(imageToken.href, imageToken.text);
        }

        case "html": {
          const htmlToken = token as Tokens.HTML;
          return this.renderer.html(htmlToken.text);
        }

        case "br": {
          return this.renderer.br();
        }

        case "escape": {
          const escapeToken = token as Tokens.Escape;
          return this.renderer.text(escapeToken.text);
        }

        case "inlineMath": {
          const mathToken = token as Token & { text: string };
          return this.renderer.inlineMath(mathToken.text);
        }

        case "footnoteRef": {
          const refToken = token as Token & { id: string };
          return this.renderer.footnoteRef(refToken.id);
        }

        default: {
          return null;
        }
      }
    });
    return result;
  }
}

export default PDFParser;
