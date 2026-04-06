import type { ReactNode } from "react";
import type { Token, Tokens } from "marked";

import PDFRenderer, { type HeadingLevels } from "./pdf-renderer";
import { unescape } from "./utils";

interface PDFParserOptions {
  renderer: PDFRenderer;
}

interface Section {
  headingToken: Tokens.Heading | null;
  content: Token[];
  children: Section[];
}

class PDFParser {
  private renderer: PDFRenderer;

  constructor(options: PDFParserOptions) {
    this.renderer = options.renderer;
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

    return root.children.length > 0 ? root.children : [{ headingToken: null, content: tokens, children: [] }];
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
      return this.renderer.section(headingContent, level, [...contentNodes, ...childNodes]);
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
          return this.renderer.paragraph(this.parseInline(paragraphToken.tokens));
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
            const inlineContent: ReactNode[] = [];
            const blockContent: ReactNode[] = [];

            if (item.task) {
              inlineContent.push(this.renderer.checkbox(item.checked ?? false));
            }

            for (const itemToken of item.tokens) {
              if (itemToken.type === "list" || itemToken.type === "code" || itemToken.type === "table" || itemToken.type === "blockquote") {
                blockContent.push(...this.parseTokens([itemToken]));
              } else if (itemToken.type === "paragraph") {
                const paragraphToken = itemToken as Tokens.Paragraph;
                inlineContent.push(...this.parseInline(paragraphToken.tokens));
              } else if (itemToken.type === "text") {
                const textToken = itemToken as Tokens.Text;
                if (textToken.tokens) {
                  inlineContent.push(...this.parseInline(textToken.tokens));
                } else {
                  inlineContent.push(this.renderer.text(unescape(textToken.text)));
                }
              } else {
                inlineContent.push(...this.parseInline([itemToken]));
              }
            }

            return this.renderer.listItem(inlineContent, blockContent);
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
            this.renderer.tableHeaderCell(this.parseInline(cell.tokens), {
              header: true,
              align: tableToken.align[index],
            })
          );
          const header = this.renderer.tableHeaderRow(headerCells);

          const bodyChildren = tableToken.rows.map((row) => {
            const rowChildren = row.map((cell, index) =>
              this.renderer.tableBodyCell(this.parseInline(cell.tokens), {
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
          const children = this.parseTokens(alertToken.tokens);
          return this.renderer.alert(alertToken.meta.variant, alertToken.meta.title, children);
        }

        case "footnotes": {
          const footnotesToken = token as Token & { items: Array<{ label: string; refs: Array<{ id: string }>; content: Token[] }> };
          if (!footnotesToken.items?.length) return [];
          const items = footnotesToken.items.map((item) => {
            const content = this.parseTokens(item.content);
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
