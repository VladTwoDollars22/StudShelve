// StudShelve service worker: caches the app shell so the app opens without a network.
// Data (Supabase, /api/parse) is never cached — it loads when the network is back.
// Bump VERSION to drop old caches after a breaking change to this file.
const VERSION = "v2";
const SHELL_CACHE = `studshelve-shell-${VERSION}`;
const STATIC_CACHE = `studshelve-static-${VERSION}`;
const SHELL_ROUTES = ["/", "/week", "/subjects", "/settings"];
// Build files (/_next/static/…) have hashed names, so they are found in each page's HTML.
const ASSET_RE = /\/_next\/static\/[^"'\s\\)]+/g;

/** Caches the CSS/JS/fonts a page's HTML refers to (only the ones not cached yet). */
async function cachePageAssets(html) {
  const cache = await caches.open(STATIC_CACHE);
  const urls = [...new Set(html.match(ASSET_RE) || [])];
  await Promise.all(
    urls.map(async (url) => {
      if (await cache.match(url)) return;
      try {
        const response = await fetch(url);
        if (response.ok) await cache.put(url, response);
      } catch {
        // Offline or gone: the next visit retries.
      }
    }),
  );
}

const SHELL_ASSETS = [
  "/manifest.webmanifest",
  "/brand/studshelve-lockup.svg",
  "/brand/studshelve-icon.svg",
  "/brand/png/icon-192.png",
  "/brand/png/apple-touch-icon.png",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(SHELL_CACHE);
      // One failing URL must not break the install.
      await Promise.all(
        [...SHELL_ROUTES, ...SHELL_ASSETS].map((url) =>
          cache.add(new Request(url, { cache: "reload" })).catch(() => {}),
        ),
      );
      for (const route of SHELL_ROUTES) {
        const page = await cache.match(route);
        if (page) await cachePageAssets(await page.text());
      }
      await self.skipWaiting();
    })(),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const keep = new Set([SHELL_CACHE, STATIC_CACHE]);
      for (const key of await caches.keys()) {
        if (key.startsWith("studshelve-") && !keep.has(key)) await caches.delete(key);
      }
      await self.clients.claim();
    })(),
  );
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  // Only our own origin; never API routes (Supabase is another origin anyway).
  if (url.origin !== self.location.origin || url.pathname.startsWith("/api/")) return;

  // Pages: network first (fresh deploys), cached shell when offline.
  if (request.mode === "navigate") {
    event.respondWith(
      (async () => {
        try {
          const response = await fetch(request);
          if (response.ok) {
            const copy = response.clone();
            event.waitUntil(
              (async () => {
                const cache = await caches.open(SHELL_CACHE);
                await cache.put(url.pathname, copy.clone());
                await cachePageAssets(await copy.text());
              })(),
            );
          }
          return response;
        } catch {
          const cache = await caches.open(SHELL_CACHE);
          return (
            (await cache.match(url.pathname)) ||
            (await cache.match("/")) ||
            new Response("You're offline.", { status: 503, headers: { "Content-Type": "text/plain" } })
          );
        }
      })(),
    );
    return;
  }

  // Build assets and brand files: cache first (file names are content-hashed / stable).
  if (url.pathname.startsWith("/_next/static/") || url.pathname.startsWith("/brand/")) {
    event.respondWith(
      (async () => {
        const hit = await caches.match(request, { ignoreSearch: url.pathname.startsWith("/brand/") });
        if (hit) return hit;
        const cache = await caches.open(STATIC_CACHE);
        const response = await fetch(request);
        if (response.ok) cache.put(request, response.clone());
        return response;
      })(),
    );
  }
});
