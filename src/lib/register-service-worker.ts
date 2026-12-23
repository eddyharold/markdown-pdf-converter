import { DEFAULT_SETTINGS, PDF_FONTS } from "@/constants/pdf";

const FONT_CACHE = "md-to-pdf-fonts";

async function keepDefaultFont() {
  const cache = await caches.open(FONT_CACHE);
  const fonts = PDF_FONTS[DEFAULT_SETTINGS.fontFamily].registration?.fonts ?? [];
  await Promise.all(fonts.map(async ({ src }) => (await cache.match(src)) ?? cache.add(src)));
}

export function registerServiceWorker() {
  if (!import.meta.env.PROD || !("serviceWorker" in navigator)) return;

  window.addEventListener("load", () => {
    navigator.serviceWorker
      .register("/sw.js")
      .then(keepDefaultFont)
      .catch((error) => console.warn("Offline support is not available:", error));
  });
}
