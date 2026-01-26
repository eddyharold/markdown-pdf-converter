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
  renderer: PDFRenderer;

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
    this.renderer.elIdList.push(0);

    // Group tokens into hierarchical sections for proper bookmark nesting
    const sections = this.groupIntoSections(tokens);
    const result = sections.map((section) => this.renderSection(section));

    this.renderer.elIdList.pop();
    return result.flat();
  }

  /**
   * Parses an array of tokens without section grouping.
   * Used for content within sections.
   */
  private parseTokens(tokens: Token[]): ReactNode[] {
    return tokens.map((token) => {
      switch (token.type) {
        case "space": {
          return null;
        }

        case "paragraph": {
          const paragraphToken = token as Tokens.Paragraph;
          return this.renderer.paragraph(this.parseInline(paragraphToken.tokens));
        }

        case "text": {
          const textToken = token as Tokens.Text;
          return textToken.tokens ? this.parseInline(textToken.tokens) : token.text;
        }

        case "blockquote": {
          const blockquoteToken = token as Tokens.Blockquote;
          const quote = this.parse(blockquoteToken.tokens);
          return this.renderer.blockquote(quote);
        }

        case "list": {
          const listToken = token as Tokens.List;

          this.renderer.elIdList.push(0);
          const children = listToken.items.map((item) => {
            const inlineContent: ReactNode[] = [];
            const blockContent: ReactNode[] = [];

            if (item.task) {
              inlineContent.push(this.renderer.checkbox(item.checked ?? false));
            }

            for (const itemToken of item.tokens) {
              // Block-level elements that need their own View container
              if (itemToken.type === "list" || itemToken.type === "code" || itemToken.type === "table") {
                blockContent.push(...this.parse([itemToken]));
              } else if (itemToken.type === "paragraph") {
                // Paragraphs contain inline tokens
                const paragraphToken = itemToken as Tokens.Paragraph;
                inlineContent.push(...this.parseInline(paragraphToken.tokens));
              } else {
                inlineContent.push(...this.parse([itemToken]));
              }
            }

            return this.renderer.listItem(inlineContent, blockContent);
          });
          this.renderer.elIdList.pop();

          return this.renderer.list(children, listToken.ordered, listToken.ordered ? listToken.start : undefined);
        }

        case "code": {
          const codeToken = token as Tokens.Code;
          return this.renderer.code(unescape(codeToken.text), codeToken.lang);
        }

        case "html": {
          const htmlToken = token as Tokens.HTML;
          return this.renderer.html(htmlToken.text);
        }

        case "table": {
          const tableToken = token as Tokens.Table;

          this.renderer.elIdList.push(0);
          const headerCells = tableToken.header.map((cell, index) => {
            return this.renderer.tableHeaderCell(this.parseInline(cell.tokens), {
              header: true,
              align: tableToken.align[index],
            });
          });
          this.renderer.elIdList.pop();

          const header = this.renderer.tableHeaderRow(headerCells);

          this.renderer.elIdList.push(0);
          const bodyChildren = tableToken.rows.map((row) => {
            this.renderer.elIdList.push(0);
            const rowChildren = row.map((cell, index) => {
              return this.renderer.tableBodyCell(this.parseInline(cell.tokens), {
                header: false,
                align: tableToken.align[index],
              });
            });
            this.renderer.elIdList.pop();

            return this.renderer.tableBodyRow(rowChildren);
          });
          this.renderer.elIdList.pop();

          const body = this.renderer.tableBody(bodyChildren);

          return this.renderer.table([header, body]);
        }

        case "hr": {
          return this.renderer.hr();
        }

        default: {
          console.warn(`Token with "${token.type}" type was not found`);
          return null;
        }
      }
    });
  }

  parseInline(tokens: Token[] = []): ReactNode[] {
    this.renderer.elIdList.push(0);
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

        default: {
          console.warn(`Inline token with "${token.type}" type was not found`);
          return null;
        }
      }
    });
    this.renderer.elIdList.pop();
    return result;
  }
}

export default PDFParser;
