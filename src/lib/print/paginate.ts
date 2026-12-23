import type { PDFSettings } from "@/types/pdf";

/**
 * Cuts the preview into the pages "Save as PDF" will print.
 *
 * The browser breaks columns by the same rules as printed pages (`break-inside`,
 * `break-after`, orphans and widows, repeated table headers), so the document is
 * laid out as one column per page, and each sheet shows its own column.
 */

/** Wider than the page margins, so that the neighbouring columns stay out of sight. */
const COLUMN_GAP_PX = (100 * 96) / 25.4;

/** The same text as the `@page` counters of `build-print-html.ts`. */
function pageNumber({ pagination, cover }: PDFSettings, index: number, count: number): string {
  if (!pagination.enabled || (cover.enabled && index === 0)) return "";

  const skipCover = cover.enabled && !pagination.countCover;
  const page = skipCover ? index : index + 1;
  const of = skipCover ? undefined : count;
  switch (pagination.format) {
    case "number":
      return `${page}`;
    case "x-of-n":
      return of ? `${page} / ${of}` : `${page}`;
    case "page-x":
      return `Page ${page}`;
    case "page-x-of-n":
      return of ? `Page ${page} of ${of}` : `Page ${page}`;
  }
}

/** Takes over the body of a freshly written preview. `refresh` returns the number of pages. */
export function paginate(page: Document, settings: PDFSettings) {
  // Without its sheet, an in-page link would scroll to the wrong place
  for (const link of page.querySelectorAll('a[href^="#"]')) link.removeAttribute("href");

  const element = (className: string) => {
    const node = page.createElement("div");
    node.className = className;
    return node;
  };

  // The whole document, laid out out of sight. The sheets show copies of it.
  const flow = element("flow");
  flow.style.columnGap = `${COLUMN_GAP_PX}px`;
  flow.append(...page.body.childNodes);
  const source = element("flow-source");
  source.append(flow);
  const sheets = element("sheets");
  // Sheets first, so that an id is found in a visible copy
  page.body.append(sheets, source);

  let stride = 0;

  /** Copies are made when a sheet comes into view: a long document has many pages. */
  const fill = (index: number) => {
    const sheet = sheets.children[index];
    if (!sheet || sheet.querySelector(":scope > .flow")) return;
    const copy = flow.cloneNode(true) as HTMLElement;
    copy.style.transform = `translateX(${-index * stride}px)`;
    sheet.prepend(copy);
  };

  const observer = new IntersectionObserver((entries) => {
    for (const { isIntersecting, target } of entries) {
      if (!isIntersecting) continue;
      const index = Number((target as HTMLElement).dataset.page);
      [index - 1, index, index + 1].forEach(fill);
    }
  });

  const createSheets = (count: number) => {
    observer.disconnect();
    sheets.replaceChildren(
      ...Array.from({ length: count }, (_, index) => {
        const sheet = element("sheet");
        sheet.dataset.page = `${index}`;
        const number = element(`page-number ${settings.pagination.position}`);
        number.textContent = pageNumber(settings, index, count);
        sheet.append(number);
        return sheet;
      }),
    );
    for (const sheet of sheets.children) observer.observe(sheet);
  };

  /** Fills the sheets on screen at once, so that typing does not make them flash. */
  const fillVisible = () => {
    const { scrollTop, clientHeight } = page.documentElement;
    for (const [index, sheet] of [...sheets.children].entries()) {
      const { offsetTop, offsetHeight } = sheet as HTMLElement;
      if (offsetTop < scrollTop + clientHeight && offsetTop + offsetHeight > scrollTop) fill(index);
    }
  };

  return {
    /** To call again once fonts and images have loaded, as they move the breaks. */
    refresh(): number {
      const { width } = flow.getBoundingClientRect();
      // Nothing is laid out while the preview is hidden
      if (width === 0) return sheets.children.length;

      stride = width + COLUMN_GAP_PX;
      const count = Math.max(1, Math.round((flow.scrollWidth + COLUMN_GAP_PX) / stride));
      if (count !== sheets.children.length) createSheets(count);
      else {
        for (const [index, sheet] of [...sheets.children].entries()) {
          sheet.querySelector(":scope > .page-number")!.textContent = pageNumber(settings, index, count);
        }
      }
      fillVisible();
      return count;
    },
    fillVisible,
    dispose: () => observer.disconnect(),
  };
}

export type PreviewPages = ReturnType<typeof paginate>;

/** Resolves when what can still move a page break has loaded, or given up. */
export async function whenSettled(page: Document): Promise<void> {
  const stylesheets = [...page.querySelectorAll<HTMLLinkElement>('link[rel="stylesheet"]')];
  // Polled, as events are not sure to fire in a frame that runs no scripts
  for (let waited = 0; waited < 5000 && stylesheets.some((link) => !link.sheet); waited += 100) {
    await new Promise((resolve) => setTimeout(resolve, 100));
  }
  await Promise.allSettled([...page.images].map((image) => image.decode()));
  await page.fonts.ready;
}
