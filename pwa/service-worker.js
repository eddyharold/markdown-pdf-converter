/* global __VERSION__, __FILES__ */
// Makes the app work offline. The two constants are filled in at build time by `service-worker-plugin.ts`.

const APP_CACHE = `md-to-pdf-app-${__VERSION__}`;
/** Kept across versions: the URLs are pinned, so a cached file never goes out of date. */
const ASSET_CACHE = "md-to-pdf-fonts";
/** Fonts, and the emoji of "Quick download". */
const ASSET_HOSTS = ["cdn.jsdelivr.net", "cdnjs.cloudflare.com"];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(APP_CACHE)
      // "reload" skips the HTTP cache, which may still hold the previous version
      .then((cache) => cache.addAll(__FILES__.map((url) => new Request(url, { cache: "reload" })))),
  );
});

// No `skipWaiting`: a new version waits until the app is closed, so that open
// pages never lose the files they have yet to load.
self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((names) =>
        Promise.all(
          names
            .filter((name) => name.startsWith("md-to-pdf-app-") && name !== APP_CACHE)
            .map((name) => caches.delete(name)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

async function cachedAsset(request) {
  const cache = await caches.open(ASSET_CACHE);
  const cached = await cache.match(request, { ignoreVary: true });
  if (cached) return cached;

  const response = await fetch(request);
  if (response.ok) await cache.put(request, response.clone());
  return response;
}

async function appFile(request) {
  const cache = await caches.open(APP_CACHE);
  return (await cache.match(request, { ignoreVary: true })) ?? fetch(request);
}

/** The newest page when online, the installed one otherwise. */
async function appPage(request) {
  try {
    return await fetch(request);
  } catch (error) {
    const page = await caches.match("/index.html", { cacheName: APP_CACHE, ignoreVary: true });
    if (page) return page;
    throw error;
  }
}

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (ASSET_HOSTS.includes(url.hostname)) event.respondWith(cachedAsset(request));
  else if (url.origin !== self.location.origin) return;
  else if (request.mode === "navigate") event.respondWith(appPage(request));
  else event.respondWith(appFile(request));
});
