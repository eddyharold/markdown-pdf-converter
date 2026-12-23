import { DEFAULT_SETTINGS, PDF_FONTS } from "@/constants/pdf";

/** The cache the service worker serves fonts from. */
const FONT_CACHE = "md-to-pdf-fonts";

/**
 * The first visit loads the default font before the service worker is in place,
 * so it is stored here. Other fonts are stored by the worker when first used.
 */
async function keepDefaultFont() {
  const cache = await caches.open(FONT_CACHE);
  const fonts = PDF_FONTS[DEFAULT_SETTINGS.fontFamily].registration?.fonts ?? [];
  await Promise.all(fonts.map(async ({ src }) => (await cache.match(src)) ?? cache.add(src)));
}

export function registerServiceWorker() {
  // Not in development, where cached files would hide changes to the code
  if (!import.meta.env.PROD || !("serviceWorker" in navigator)) return;

  window.addEventListener("load", () => {
    navigator.serviceWorker
      .register("/sw.js")
      .then(keepDefaultFont)
      .catch((error) => console.warn("Offline support is not available:", error));
  });
}
