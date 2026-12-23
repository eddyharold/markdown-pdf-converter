import { parseMarkdown } from "./utils";

export type ImageSizes = Record<string, { width: number; height: number }>;

export const DOUBLE_DENSITY_TITLE = "@2x";

const isLoadableImage = (url: string) => /^(https?:\/\/|data:)/.test(url);

async function isSupportedFormat(blob: Blob): Promise<boolean> {
  const [first, second] = new Uint8Array(await blob.slice(0, 2).arrayBuffer());
  return (first === 0x89 && second === 0x50) || (first === 0xff && second === 0xd8);
}

export async function loadImageSizes(markdown: string): Promise<ImageSizes> {
  const urls = new Set<string>();
  parseMarkdown(markdown, (token) => {
    if (token.type === "image" && isLoadableImage(token.href)) urls.add(token.href);
  });

  const sizes: ImageSizes = {};
  await Promise.all(
    [...urls].map(async (url) => {
      try {
        const response = await fetch(url);
        if (!response.ok) throw new Error(`HTTP ${response.status}`);

        const blob = await response.blob();
        if (!(await isSupportedFormat(blob))) throw new Error("only PNG and JPEG are supported");

        const bitmap = await createImageBitmap(blob);
        sizes[url] = { width: bitmap.width, height: bitmap.height };
        bitmap.close();
      } catch (error) {
        console.warn(`Image not available in PDF: ${url.slice(0, 100)}`, error);
      }
    }),
  );
  return sizes;
}
