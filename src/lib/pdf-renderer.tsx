import { Text, View, Link, Image } from "@react-pdf/renderer";
import { Table, TH, TR, TD } from "@ag-media/react-pdf-table";
import type { Style } from "@react-pdf/types";
import type { ReactNode } from "react";

import { joinBase } from "./utils";
import { highlightCode, type HighlightedToken } from "./syntax-highlighter";
import type { BookmarkSettings, SyntaxTheme } from "@/types/pdf";

// ============================================================================
// Types
// ============================================================================

export type HeadingLevels = 1 | 2 | 3 | 4 | 5 | 6;

export interface TableFlags {
  header?: boolean;
  align?: "center" | "left" | "right" | null;
}

export type StyleSheet = Record<string, Style | Style[]>;

export interface PDFRendererOptions {
  baseURL?: string;
  styles?: StyleSheet;
  bookmark?: BookmarkSettings;
  syntaxTheme?: SyntaxTheme;
}

// ============================================================================
// PDFRenderer Class
// ============================================================================

class PDFRenderer {
  private keyCounter = 0;
  private baseURL: string | undefined;
  private styles: StyleSheet;
  private bookmark: BookmarkSettings;
  private syntaxTheme: SyntaxTheme | undefined;
  public elIdList: number[] = [];

  constructor(options: PDFRendererOptions = {}) {
    this.baseURL = options.baseURL;
    this.styles = options.styles || {};
    this.bookmark = options.bookmark || { enabled: false, levels: [] };
    this.syntaxTheme = options.syntaxTheme;
  }

  // ==========================================================================
  // Utility Methods
  // ==========================================================================

  private getKey(): string {
    return `pdf-${this.keyCounter++}`;
  }

  private getStyle(name: string): Style | Style[] | undefined {
    return this.styles[name];
  }

  private extractTextFromChildren(children: ReactNode): string {
    if (typeof children === "string") return children;
    if (typeof children === "number") return String(children);
    if (!children) return "";

    if (Array.isArray(children)) {
      return children.map((child) => this.extractTextFromChildren(child)).join("");
    }

    if (typeof children === "object" && children !== null && "props" in children) {
      const element = children as { props?: { children?: ReactNode } };
      if (element.props?.children) {
        return this.extractTextFromChildren(element.props.children);
      }
    }

    return "";
  }

  private shouldAddBookmark(level: HeadingLevels): boolean {
    return this.bookmark.enabled && this.bookmark.levels.includes(level);
  }

  // ==========================================================================
  // Block Elements
  // ==========================================================================

  /**
   * Renders a section with a heading and its content.
   * Wraps content in a View with bookmark prop to establish proper hierarchy.
   */
  section(headingChildren: ReactNode, level: HeadingLevels, content: ReactNode[]): ReactNode {
    const headingStyle = this.getStyle(`h${level}`) || this.getStyle("h4");
    const shouldBookmark = this.shouldAddBookmark(level);

    const heading = (
      <Text key={this.getKey()} style={headingStyle} minPresenceAhead={40}>
        {headingChildren}
      </Text>
    );

    if (shouldBookmark) {
      const bookmarkTitle = this.extractTextFromChildren(headingChildren);
      // bookmark prop exists at runtime but is missing from TypeScript types
      const bookmarkProps = { bookmark: { title: bookmarkTitle, fit: true } } as Record<string, unknown>;
      return (
        <View key={this.getKey()} {...bookmarkProps}>
          {heading}
          {content}
        </View>
      );
    }

    // No bookmark - return heading and content as fragment
    return [heading, ...content];
  }

  heading(children: ReactNode, level: HeadingLevels): ReactNode {
    const style = this.getStyle(`h${level}`) || this.getStyle("h4");
    const shouldBookmark = this.shouldAddBookmark(level);

    const bookmarkProps = shouldBookmark ? { bookmark: { title: this.extractTextFromChildren(children), fit: true } } : {};

    return (
      <Text key={this.getKey()} style={style} minPresenceAhead={40} {...bookmarkProps}>
        {children}
      </Text>
    );
  }

  paragraph(children: ReactNode): ReactNode {
    return (
      <Text key={this.getKey()} style={this.getStyle("paragraph")}>
        {children}
      </Text>
    );
  }

  blockquote(children: ReactNode): ReactNode {
    return (
      <View key={this.getKey()} style={this.getStyle("blockquote")} wrap={false} minPresenceAhead={20}>
        {children}
      </View>
    );
  }

  code(code: string, lang?: string): ReactNode {
    const blockStyle = this.getStyle("codeBlock") || {};
    const textStyle = this.getStyle("codeText");

    // Apply syntax highlighting if theme is available
    if (this.syntaxTheme) {
      const tokens = highlightCode(code, lang, this.syntaxTheme);
      return (
        <View key={this.getKey()} style={blockStyle} minPresenceAhead={20}>
          <Text style={textStyle}>
            {tokens.map((token: HighlightedToken, index: number) => (
              <Text key={index} style={{ color: token.color }}>
                {token.content}
              </Text>
            ))}
          </Text>
        </View>
      );
    }

    // Fallback to plain text rendering
    return (
      <View key={this.getKey()} style={blockStyle} minPresenceAhead={20}>
        <Text style={textStyle}>{code}</Text>
      </View>
    );
  }

  list(children: ReactNode[], ordered: boolean, start?: number | ""): ReactNode {
    return (
      <View key={this.getKey()} style={this.getStyle("list")}>
        {children.map((child, index) => {
          const bullet = ordered ? `${(start || 1) + index}.` : "•";
          return (
            <View key={`list-item-${index}`} style={this.getStyle("listItem")} wrap={false} minPresenceAhead={20}>
              <Text style={this.getStyle("bullet")}>{bullet}</Text>
              <View style={{ flex: 1 }}>{child}</View>
            </View>
          );
        })}
      </View>
    );
  }

  listItem(inlineContent: ReactNode[], blockContent: ReactNode[] = []): ReactNode {
    return (
      <View key={this.getKey()}>
        {inlineContent.length > 0 && <Text>{inlineContent}</Text>}
        {blockContent}
      </View>
    );
  }

  checkbox(checked: boolean): ReactNode {
    return (
      <Text key={this.getKey()} style={this.getStyle("checkbox")}>
        {checked ? "" : ""}{" "}
      </Text>
    );
  }

  // ==========================================================================
  // Table Elements
  // ==========================================================================

  table(children: ReactNode[]): ReactNode {
    return (
      <Table key={this.getKey()} style={this.getStyle("table")}>
        {children}
      </Table>
    );
  }

  tableHeaderRow(children: ReactNode): ReactNode {
    return (
      <TH key={this.getKey()} style={this.getStyle("tableHeaderRow")}>
        {children}
      </TH>
    );
  }

  tableHeaderCell(children: ReactNode, flags: TableFlags): ReactNode {
    const alignStyle = flags.align ? { textAlign: flags.align } : {};
    const baseStyle = this.getStyle("tableHeaderCell") || {};
    const style = Array.isArray(baseStyle) ? [...baseStyle, alignStyle] : { ...baseStyle, ...alignStyle };

    return (
      <TD key={this.getKey()} style={style}>
        <Text>{children}</Text>
      </TD>
    );
  }

  tableBody(children: ReactNode[]): ReactNode {
    return <>{children}</>;
  }

  tableBodyRow(children: ReactNode[]): ReactNode {
    return (
      <TR key={this.getKey()} style={this.getStyle("tableBodyRow")} wrap={false} minPresenceAhead={15}>
        {children}
      </TR>
    );
  }

  tableBodyCell(children: ReactNode, flags: TableFlags): ReactNode {
    const alignStyle = flags.align ? { textAlign: flags.align } : {};
    const baseStyle = this.getStyle("tableBodyCell") || {};
    const style = Array.isArray(baseStyle) ? [...baseStyle, alignStyle] : { ...baseStyle, ...alignStyle };

    return (
      <TD key={this.getKey()} style={style}>
        <Text>{children}</Text>
      </TD>
    );
  }

  // ==========================================================================
  // Inline Elements
  // ==========================================================================

  strong(children: ReactNode): ReactNode {
    return (
      <Text key={this.getKey()} style={this.getStyle("strong")}>
        {children}
      </Text>
    );
  }

  em(children: ReactNode): ReactNode {
    return (
      <Text key={this.getKey()} style={this.getStyle("em")}>
        {children}
      </Text>
    );
  }

  del(children: ReactNode): ReactNode {
    return (
      <Text key={this.getKey()} style={this.getStyle("del")}>
        {children}
      </Text>
    );
  }

  codespan(code: string): ReactNode {
    return (
      <Text key={this.getKey()} style={this.getStyle("code")}>
        {code}
      </Text>
    );
  }

  link(href: string, children: ReactNode): ReactNode {
    const url = joinBase(href, this.baseURL);
    return (
      <Link key={this.getKey()} src={url} style={this.getStyle("link")}>
        {children}
      </Link>
    );
  }

  image(src: string, alt: string): ReactNode {
    const url = joinBase(src, this.baseURL);

    if (!url.startsWith("http://") && !url.startsWith("https://")) {
      return null;
    }

    return (
      <View key={this.getKey()} wrap={false} minPresenceAhead={30}>
        <Image src={url} style={this.getStyle("image")} />
        {alt && <Text style={this.getStyle("imageCaption") || { fontSize: 9, color: "#666", marginTop: 4, textAlign: "center" }}>{alt}</Text>}
      </View>
    );
  }

  // ==========================================================================
  // Simple Elements
  // ==========================================================================

  text(text: string): ReactNode {
    return text;
  }

  html(html: string): ReactNode {
    if (/^<br\s*\/?>$/i.test(html.trim())) {
      return (
        <Text key={this.getKey()} style={{ fontSize: 4 }}>
          {"\n"}
        </Text>
      );
    }
    return <Text key={this.getKey()}>{html}</Text>;
  }

  hr(): ReactNode {
    return <View key={this.getKey()} style={this.getStyle("hr")} />;
  }

  br(): ReactNode {
    return (
      <Text key={this.getKey()} style={{ fontSize: 4 }}>
        {"\n"}
      </Text>
    );
  }
}

export default PDFRenderer;
