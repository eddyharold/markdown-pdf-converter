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
// Helpers
// ============================================================================

/**
 * Indentation handling for code blocks.
 *
 * @react-pdf/renderer collapses consecutive leading whitespace inside <Text>
 * (HTML-like `white-space: normal` behavior). Character-level workarounds
 * (NBSP, ZWNJ) are unreliable: NBSPs collapse, ZWNJ has no glyph in many
 * monospace fonts and renders as a visible fallback char.
 *
 * Robust approach: render each line as its own <Text> with explicit
 * `paddingLeft` proportional to the leading whitespace count.
 */
const NBSP = String.fromCharCode(0x00a0);

// Approximate monospace char width as a fraction of fontSize.
// Geist Mono (and most monospace fonts) sit around 0.6 of the font size.
const MONO_CHAR_WIDTH_RATIO = 0.6;

function getCodeFontSize(textStyle: Style | Style[] | undefined): number {
  const fallback = 9;
  if (!textStyle) return fallback;
  const styles = Array.isArray(textStyle) ? textStyle : [textStyle];
  for (const s of styles) {
    if (s && typeof s === "object" && "fontSize" in s && typeof s.fontSize === "number") {
      return s.fontSize;
    }
  }
  return fallback;
}

/**
 * Split tokens at newline boundaries.
 * Each returned line is the list of tokens that compose it (without `\n`).
 */
function splitTokensByNewline(tokens: HighlightedToken[]): HighlightedToken[][] {
  const lines: HighlightedToken[][] = [[]];
  for (const token of tokens) {
    const parts = token.content.split("\n");
    parts.forEach((part, i) => {
      if (part.length > 0) {
        lines[lines.length - 1].push({
          content: part,
          type: token.type,
          color: token.color,
        });
      }
      if (i < parts.length - 1) {
        lines.push([]);
      }
    });
  }
  return lines;
}

/**
 * Extract the leading whitespace from a line's tokens.
 * Returns the indent count (in chars, with tabs expanded to 4 spaces)
 * and the remaining tokens after the leading whitespace.
 */
function extractLeadingIndent(line: HighlightedToken[]): { indent: number; tokens: HighlightedToken[] } {
  let indent = 0;
  let i = 0;
  while (i < line.length) {
    const tok = line[i];
    const m = tok.content.match(/^([ \t]+)([\s\S]*)$/);
    if (!m) {
      return { indent, tokens: line.slice(i) };
    }
    const ws = m[1].replace(/\t/g, "    ");
    const rest = m[2];
    indent += ws.length;
    if (rest.length > 0) {
      return {
        indent,
        tokens: [{ ...tok, content: rest }, ...line.slice(i + 1)],
      };
    }
    i++;
  }
  return { indent, tokens: [] };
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

  paragraph(children: ReactNode): ReactNode {
    return (
      <Text key={this.getKey()} style={this.getStyle("paragraph")}>
        {children}
      </Text>
    );
  }

  blockquote(children: ReactNode): ReactNode {
    return (
      <View key={this.getKey()} style={this.getStyle("blockquote")} minPresenceAhead={20}>
        {children}
      </View>
    );
  }

  code(code: string, lang?: string): ReactNode {
    const blockStyle = this.getStyle("codeBlock") || {};
    const textStyle = this.getStyle("codeText");
    const fontSize = getCodeFontSize(textStyle);
    const charWidthPt = fontSize * MONO_CHAR_WIDTH_RATIO;

    // Tokenize (with syntax highlighting if available, otherwise as a single token).
    const tokens: HighlightedToken[] = this.syntaxTheme
      ? highlightCode(code, lang, this.syntaxTheme)
      : [{ content: code, type: null, color: "#e2e8f0" }];

    const lines = splitTokensByNewline(tokens);

    return (
      <View key={this.getKey()} style={blockStyle} minPresenceAhead={20}>
        {lines.map((line, idx) => {
          const { indent, tokens: bodyTokens } = extractLeadingIndent(line);
          const lineStyle = indent > 0
            ? Array.isArray(textStyle)
              ? [...textStyle, { paddingLeft: indent * charWidthPt }]
              : { ...(textStyle as object), paddingLeft: indent * charWidthPt }
            : textStyle;

          return (
            <Text key={idx} style={lineStyle}>
              {bodyTokens.length > 0
                ? bodyTokens.map((token, ti) => (
                    <Text key={ti} style={{ color: token.color }}>
                      {token.content}
                    </Text>
                  ))
                : NBSP /* preserve empty line height */}
            </Text>
          );
        })}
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
        {inlineContent.length > 0 && <Text style={this.getStyle("listItemText")}>{inlineContent}</Text>}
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
    // minPresenceAhead pushes the table to the next page if there isn't
    // enough vertical room here — avoids tables stranded at page bottom
    // with only the header visible.
    return (
      <Table key={this.getKey()} style={this.getStyle("table")} minPresenceAhead={60}>
        {children}
      </Table>
    );
  }

  tableHeaderRow(children: ReactNode): ReactNode {
    // wrap={false} keeps the header row intact;
    // minPresenceAhead={50} guarantees at least one body row follows
    // the header on the same page (no orphan header).
    return (
      <TH key={this.getKey()} style={this.getStyle("tableHeaderRow")} wrap={false} minPresenceAhead={50}>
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

    // Anchor-only links don't work in PDFs — render as plain text
    if (url.startsWith("#")) {
      return (
        <Text key={this.getKey()}>
          {children}
        </Text>
      );
    }

    return (
      <Link key={this.getKey()} src={url} style={this.getStyle("link")}>
        {children}
      </Link>
    );
  }

  image(src: string, alt: string): ReactNode {
    const url = joinBase(src, this.baseURL);

    if (
      !url.startsWith("http://") &&
      !url.startsWith("https://") &&
      !url.startsWith("data:")
    ) {
      return null;
    }

    return (
      <View key={this.getKey()} wrap={false} minPresenceAhead={30}>
        <Image src={url} style={this.getStyle("image")} />
        {alt && (
          <Text
            style={this.getStyle("imageCaption") || { fontSize: 9, color: "#666", marginTop: 4, textAlign: "center" }}
          >
            {alt}
          </Text>
        )}
      </View>
    );
  }

  // ==========================================================================
  // Alert Elements
  // ==========================================================================

  private readonly alertColors: Record<string, { border: string; bg: string; title: string }> = {
    note: { border: "#3b82f6", bg: "#eff6ff", title: "#1d4ed8" },
    tip: { border: "#22c55e", bg: "#f0fdf4", title: "#16a34a" },
    important: { border: "#a855f7", bg: "#faf5ff", title: "#7c3aed" },
    warning: { border: "#f59e0b", bg: "#fffbeb", title: "#d97706" },
    caution: { border: "#ef4444", bg: "#fef2f2", title: "#dc2626" },
  };

  alert(variant: string, title: string, children: ReactNode): ReactNode {
    const colors = this.alertColors[variant] || this.alertColors.note;
    return (
      <View
        key={this.getKey()}
        style={{
          borderLeftWidth: 3,
          borderLeftColor: colors.border,
          backgroundColor: colors.bg,
          paddingLeft: 12,
          paddingRight: 10,
          paddingVertical: 8,
          marginBottom: 10,
        }}
        minPresenceAhead={20}
      >
        <Text style={{ fontWeight: 700, fontSize: 10, color: colors.title, marginBottom: 4 }}>
          {title}
        </Text>
        {children}
      </View>
    );
  }

  // ==========================================================================
  // Footnote Elements
  // ==========================================================================

  footnoteRef(id: string): ReactNode {
    return (
      <Text key={this.getKey()} style={this.getStyle("footnoteRef") || { fontSize: 8, color: "#3b82f6" }}>
        [{id}]
      </Text>
    );
  }

  footnotes(items: ReactNode[]): ReactNode {
    return (
      <View key={this.getKey()} style={{ marginTop: 20 }}>
        <View style={this.getStyle("hr")} />
        <Text style={{ fontSize: 10, fontWeight: 700, marginTop: 8, marginBottom: 6, color: "#374151" }}>
          Footnotes
        </Text>
        {items}
      </View>
    );
  }

  footnoteItem(id: string, children: ReactNode): ReactNode {
    return (
      <View key={this.getKey()} style={{ flexDirection: "row", marginBottom: 4 }} wrap={false}>
        <Text style={{ fontSize: 8, color: "#3b82f6", width: 20 }}>[{id}]</Text>
        <View style={{ flex: 1 }}>{children}</View>
      </View>
    );
  }

  // ==========================================================================
  // Math Elements
  // ==========================================================================

  inlineMath(text: string): ReactNode {
    return (
      <Text key={this.getKey()} style={this.getStyle("inlineMath")}>
        {text}
      </Text>
    );
  }

  blockMath(text: string): ReactNode {
    return (
      <View key={this.getKey()} style={this.getStyle("blockMath")} wrap={false}>
        <Text style={this.getStyle("blockMathText")}>{text}</Text>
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
        <Text key={this.getKey()} style={{ fontSize: 6 }}>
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
      <Text key={this.getKey()} style={{ fontSize: 6 }}>
        {"\n"}
      </Text>
    );
  }
}

export default PDFRenderer;
