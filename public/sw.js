/* Service worker for the public site (Darkhan-Uul Children's Council).
 *
 * - Cache-first for immutable/static assets: /_next/static, /brand, /photos, /icons, /mascot.
 * - Network-first for public pages, falling back to the cached copy, then to /offline.
 * - NEVER caches /admin, /account, /api, /login, /register, /auth or any non-GET request:
 *   those requests are not intercepted at all.
 * - Visiting an auth-related page clears cached pages so a page rendered for one
 *   signed-in state is not shown later to someone else on a shared device.
 */
const VERSION = "v1";
const STATIC_CACHE = `dcc-static-${VERSION}`;
const PAGE_CACHE = `dcc-pages-${VERSION}`;
const OFFLINE_URL = "/offline";
const MAX_PAGES = 30;
const MAX_STATIC = 300;

const NEVER = [/^\/admin(\/|$)/, /^\/account(\/|$)/, /^\/api(\/|$)/, /^\/login(\/|$)/, /^\/register(\/|$)/, /^\/auth(\/|$)/];
const STATIC_PREFIXES = ["/_next/static/", "/brand/", "/photos/", "/icons/", "/mascot/"];

self.addEventListener("install", (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(PAGE_CACHE);
      try {
        const res = await fetch(new Request(OFFLINE_URL, { cache: "reload", credentials: "omit" }));
        if (res.ok) await cache.put(OFFLINE_URL, res);
      } catch {
        /* offline during install: fallback will be retried on next install */
      }
      await self.skipWaiting();
    })(),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const keep = new Set([STATIC_CACHE, PAGE_CACHE]);
      for (const key of await caches.keys()) if (key.startsWith("dcc-") && !keep.has(key)) await caches.delete(key);
      await self.clients.claim();
    })(),
  );
});

self.addEventListener("message", (event) => {
  if (event.data === "CLEAR_PAGES") event.waitUntil(clearPages());
});

async function clearPages() {
  const cache = await caches.open(PAGE_CACHE);
  for (const req of await cache.keys()) {
    if (new URL(req.url).pathname !== OFFLINE_URL) await cache.delete(req);
  }
}

async function trim(cacheName, max) {
  const cache = await caches.open(cacheName);
  const keys = await cache.keys();
  for (let i = 0; i < keys.length - max; i++) {
    if (new URL(keys[i].url).pathname !== OFFLINE_URL) await cache.delete(keys[i]);
  }
}

async function cacheFirst(request) {
  const cache = await caches.open(STATIC_CACHE);
  const hit = await cache.match(request);
  if (hit) return hit;
  const res = await fetch(request);
  if (res.ok && res.type === "basic") {
    await cache.put(request, res.clone());
    trim(STATIC_CACHE, MAX_STATIC);
  }
  return res;
}

async function networkFirstPage(request) {
  const cache = await caches.open(PAGE_CACHE);
  try {
    const res = await fetch(request);
    if (res.ok && res.type === "basic" && !res.redirected && (res.headers.get("content-type") || "").includes("text/html")) {
      await cache.put(request, res.clone());
      trim(PAGE_CACHE, MAX_PAGES);
    }
    return res;
  } catch {
    return (await cache.match(request, { ignoreVary: true })) || (await cache.match(OFFLINE_URL)) || Response.error();
  }
}

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  if (NEVER.some((re) => re.test(url.pathname))) {
    if (request.mode === "navigate") event.waitUntil(clearPages());
    return; // straight to the network, never cached
  }

  if (STATIC_PREFIXES.some((p) => url.pathname.startsWith(p))) {
    event.respondWith(cacheFirst(request));
    return;
  }

  // Only full page navigations; RSC/data requests and everything else pass through.
  if (request.mode === "navigate") {
    event.respondWith(networkFirstPage(request));
  }
});
