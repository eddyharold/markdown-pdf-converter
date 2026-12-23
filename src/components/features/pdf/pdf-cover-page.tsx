import { Page, View, Text } from "@react-pdf/renderer";
import type { Style } from "@react-pdf/types";
import type { CoverLayout } from "@/types/pdf";

export interface CoverData {
  title: string;
  subtitle?: string;
  author?: string;
  date?: string;
  accent: string;
  layout: CoverLayout;
}

interface PDFCoverPageProps {
  cover: CoverData;
  /** Width and height in points. */
  size: [number, number];
  fontFamily: string | string[];
  titleFontFamily: string | string[];
}

type LayoutProps = Omit<PDFCoverPageProps, "size">;

const baseStyles: Record<string, Style> = {
  page: {
    padding: 56,
    backgroundColor: "#ffffff",
    flexDirection: "column",
  },
  pageMinimal: {
    justifyContent: "space-between",
  },
  pageCentered: {
    justifyContent: "center",
    alignItems: "center",
    textAlign: "center",
  },
  topBlock: {
    paddingTop: 80,
  },
  title: {
    fontSize: 36,
    fontWeight: 700,
    color: "#0f172a",
    lineHeight: 1.15,
    marginBottom: 16,
  },
  titleCentered: {
    fontSize: 40,
    fontWeight: 700,
    color: "#0f172a",
    lineHeight: 1.15,
    marginBottom: 20,
    textAlign: "center",
  },
  underline: {
    width: 64,
    height: 4,
    marginBottom: 24,
  },
  underlineCentered: {
    width: 80,
    height: 4,
    marginBottom: 28,
    marginHorizontal: "auto",
  },
  subtitle: {
    fontSize: 16,
    color: "#475569",
    lineHeight: 1.4,
    maxWidth: "85%",
  },
  subtitleCentered: {
    fontSize: 16,
    color: "#475569",
    lineHeight: 1.4,
    maxWidth: 380,
    textAlign: "center",
  },
  bottomBlock: {
    borderTopWidth: 0.5,
    borderTopColor: "#cbd5e1",
    paddingTop: 16,
  },
  centeredMeta: {
    marginTop: 56,
    flexDirection: "column",
    alignItems: "center",
    gap: 12,
  },
  metaRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 4,
  },
  metaItem: {
    flexDirection: "column",
  },
  metaLabel: {
    fontSize: 9,
    color: "#94a3b8",
    textTransform: "uppercase",
    letterSpacing: 1,
  },
  metaValue: {
    fontSize: 11,
    color: "#334155",
    marginTop: 2,
  },
};

const MinimalLayout = ({ cover, fontFamily, titleFontFamily }: LayoutProps) => {
  const titleStyle = { ...baseStyles.title, fontFamily: titleFontFamily };
  const subtitleStyle = { ...baseStyles.subtitle, fontFamily };
  const metaLabelStyle = { ...baseStyles.metaLabel, fontFamily };
  const metaValueStyle = { ...baseStyles.metaValue, fontFamily };

  return (
    <>
      <View style={baseStyles.topBlock}>
        <Text style={titleStyle}>{cover.title}</Text>
        <View style={[baseStyles.underline, { backgroundColor: cover.accent }]} />
        {cover.subtitle && <Text style={subtitleStyle}>{cover.subtitle}</Text>}
      </View>

      {(cover.author || cover.date) && (
        <View style={baseStyles.bottomBlock}>
          <View style={baseStyles.metaRow}>
            {cover.author && (
              <View style={baseStyles.metaItem}>
                <Text style={metaLabelStyle}>Author</Text>
                <Text style={metaValueStyle}>{cover.author}</Text>
              </View>
            )}
            {cover.date && (
              <View style={baseStyles.metaItem}>
                <Text style={metaLabelStyle}>Date</Text>
                <Text style={metaValueStyle}>{cover.date}</Text>
              </View>
            )}
          </View>
        </View>
      )}
    </>
  );
};

const CenteredLayout = ({ cover, fontFamily, titleFontFamily }: LayoutProps) => {
  const titleStyle = { ...baseStyles.titleCentered, fontFamily: titleFontFamily };
  const subtitleStyle = { ...baseStyles.subtitleCentered, fontFamily };
  const metaLabelStyle = { ...baseStyles.metaLabel, fontFamily, textAlign: "center" as const };
  const metaValueStyle = { ...baseStyles.metaValue, fontFamily, textAlign: "center" as const };

  return (
    <>
      <Text style={titleStyle}>{cover.title}</Text>
      <View style={[baseStyles.underlineCentered, { backgroundColor: cover.accent }]} />
      {cover.subtitle && <Text style={subtitleStyle}>{cover.subtitle}</Text>}

      {(cover.author || cover.date) && (
        <View style={baseStyles.centeredMeta}>
          {cover.author && (
            <View>
              <Text style={metaLabelStyle}>Author</Text>
              <Text style={metaValueStyle}>{cover.author}</Text>
            </View>
          )}
          {cover.date && (
            <View>
              <Text style={metaLabelStyle}>Date</Text>
              <Text style={metaValueStyle}>{cover.date}</Text>
            </View>
          )}
        </View>
      )}
    </>
  );
};

export const PDFCoverPage = ({ cover, size, fontFamily, titleFontFamily }: PDFCoverPageProps) => {
  const pageStyle =
    cover.layout === "centered"
      ? [baseStyles.page, baseStyles.pageCentered]
      : [baseStyles.page, baseStyles.pageMinimal];

  return (
    <Page size={size} style={pageStyle}>
      {cover.layout === "centered" ? (
        <CenteredLayout cover={cover} fontFamily={fontFamily} titleFontFamily={titleFontFamily} />
      ) : (
        <MinimalLayout cover={cover} fontFamily={fontFamily} titleFontFamily={titleFontFamily} />
      )}
    </Page>
  );
};
