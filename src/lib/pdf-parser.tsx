import type { ReactNode } from "react";
import type { Token, Tokens } from "marked";

import PDFRenderer, { type HeadingLevels } from "./pdf-renderer";
import { unescape } from "./utils";

interface PDFParserOptions {
  renderer: PDFRenderer;
}

class PDFParser {
  renderer: PDFRenderer;

  constructor(options: PDFParserOptions) {
    this.renderer = options.renderer;
  }

  parse(tokens: Token[]): ReactNode[] {
    this.renderer.elIdList.push(0);
    const result = tokens.map((token) => {
      switch (token.type) {
        case "space": {
          return null;
        }

        case "heading": {
          const headingToken = token as Tokens.Heading;
          const level = headingToken.depth as HeadingLevels;
          return this.renderer.heading(this.parseInline(headingToken.tokens), level);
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
            const textContent: ReactNode[] = [];
            const nestedLists: ReactNode[] = [];

            if (item.task) {
              textContent.push(this.renderer.checkbox(item.checked ?? false));
            }

            for (const itemToken of item.tokens) {
              if (itemToken.type === "list") {
                nestedLists.push(this.parse([itemToken]));
              } else {
                textContent.push(...this.parse([itemToken]));
              }
            }

            return this.renderer.listItem(textContent, nestedLists);
          });
          this.renderer.elIdList.pop();

          return this.renderer.list(children, listToken.ordered, listToken.ordered ? listToken.start : undefined);
        }

        case "code": {
          const codeToken = token as Tokens.Code;
          return this.renderer.code(unescape(codeToken.text));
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
    this.renderer.elIdList.pop();
    return result;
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
