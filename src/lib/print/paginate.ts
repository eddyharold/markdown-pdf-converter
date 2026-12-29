import { findAnchor } from "@/lib/heading-anchors";
import { contentsPageNumber, footerSide, runningText } from "@/lib/page-text";
import type { PDFSettings } from "@/types/pdf";

const COLUMN_GAP_PX = (100 * 96) / 25.4;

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

function createFlow(page: Document) {
  const flow = page.createElement("div");
  flow.className = "flow";
  flow.style.columnGap = `${COLUMN_GAP_PX}px`;
  flow.append(...page.body.childNodes);
  return flow;
}

const columnOf = (flow: HTMLElement, rect: DOMRect) => {
  const start = flow.getBoundingClientRect();
  return Math.floor((rect.left - start.left + 1) / (start.width + COLUMN_GAP_PX));
};

function fillContentsNumbers(flow: HTMLElement, settings: PDFSettings): boolean {
  let changed = false;
  for (const number of flow.querySelectorAll<HTMLElement>(".toc-page")) {
    const heading = flow.querySelector(`#${CSS.escape(number.dataset.heading!)}`);
    const rect = heading?.getClientRects()[0];
    if (!rect) continue;
    const text = `${contentsPageNumber(settings, columnOf(flow, rect))}`;
    if (number.textContent === text) continue;
    number.textContent = text;
    changed = true;
  }
  return changed;
}

export function numberContents(page: Document, settings: PDFSettings) {
  if (!page.querySelector(".toc-page")) return;
  const flow = createFlow(page);
  page.body.append(flow);
  fillContentsNumbers(flow, settings);
  page.body.append(...flow.childNodes);
  flow.remove();
}

export function paginate(page: Document, settings: PDFSettings) {
  for (const link of page.querySelectorAll('a[href^="#"]')) {
    link.setAttribute("data-target", link.getAttribute("href")!.slice(1));
    link.removeAttribute("href");
  }

  const element = (className: string) => {
    const node = page.createElement("div");
    node.className = className;
    return node;
  };

  const flow = createFlow(page);
  const source = element("flow-source");
  source.inert = true;
  source.append(flow);
  const sheets = element("sheets");
  page.body.append(sheets, source);

  let stride = 0;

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
        const { header, footer } = runningText(settings);
        const isCover = settings.cover.enabled && index === 0;
        const addText = (className: string, text: string) => {
          if (!text || isCover) return;
          const node = element(`running ${className}`);
          node.textContent = text;
          sheet.append(node);
        };
        addText("header", header);
        addText(`footer ${footerSide(settings.pagination)}`, footer);
        return sheet;
      }),
    );
    for (const sheet of sheets.children) observer.observe(sheet);
  };

  const topOf = (element: Element | null | undefined): number | null => {
    const target = element?.getClientRects()[0];
    if (!target) return null;

    const start = flow.getBoundingClientRect();
    const sheet = sheets.children[columnOf(flow, target)] as HTMLElement | undefined;
    if (!sheet) return null;

    fill(0);
    const { offsetTop } = sheets.querySelector<HTMLElement>(":scope > .sheet > .flow")!;
    return sheet.offsetTop + offsetTop + target.top - start.top;
  };

  const scrollToFragment = (fragment: string) => {
    const top = topOf(findAnchor(fragment, (id) => flow.querySelector(`#${CSS.escape(id)}`)));
    if (top !== null) page.documentElement.scrollTop = top - 24;
  };

  const headings = () =>
    [...flow.querySelectorAll("h1, h2, h3, h4, h5, h6")]
      .filter((heading) => !heading.closest(".cover, .toc, .footnotes"))
      .flatMap((heading) => {
        const top = topOf(heading);
        return top === null ? [] : [{ text: heading.textContent ?? "", top }];
      });

  sheets.addEventListener("click", (event) => {
    const link = (event.target as Element).closest("[data-target]");
    if (link) scrollToFragment(link.getAttribute("data-target")!);
  });

  const fillVisible = () => {
    const { scrollTop, clientHeight } = page.documentElement;
    for (const [index, sheet] of [...sheets.children].entries()) {
      const { offsetTop, offsetHeight } = sheet as HTMLElement;
      if (offsetTop < scrollTop + clientHeight && offsetTop + offsetHeight > scrollTop) fill(index);
    }
  };

  return {
    refresh(): number {
      const { width } = flow.getBoundingClientRect();
      if (width === 0) return sheets.children.length;

      stride = width + COLUMN_GAP_PX;
      if (fillContentsNumbers(flow, settings)) {
        for (const copy of sheets.querySelectorAll(":scope > .sheet > .flow")) copy.remove();
      }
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
    headings,
    dispose: () => observer.disconnect(),
  };
}

export type PreviewPages = ReturnType<typeof paginate>;

export async function whenSettled(page: Document): Promise<void> {
  const stylesheets = [...page.querySelectorAll<HTMLLinkElement>('link[rel="stylesheet"]')];
  for (let waited = 0; waited < 5000 && stylesheets.some((link) => !link.sheet); waited += 100) {
    await new Promise((resolve) => setTimeout(resolve, 100));
  }
  await Promise.allSettled([...page.images].map((image) => image.decode()));
  await page.fonts.ready;
}
