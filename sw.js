const CACHE_NAME = "mebel-calc-pwa-v57-2";
const PRECACHE_URLS = [
  "./",
  "./index.html",
  "./manifest.json",
  "./css/app.css",
  "./js/state.js",
  "./js/storage-idb.js",
  "./js/photos.js",
  "./js/modes.js",
  "./js/cutting-2d.js",
  "./js/isometric-3d.js",
  "./js/kitchen-engine.js",
  "./js/kitchen-render.js",
  "./js/wardrobe.js",
  "./js/cabinet.js",
  "./js/installation.js",
  "./js/workzone.js",
  "./js/hallway.js",
  "./js/dressing.js",
  "./js/leads.js",
  "./js/sync.js",
  "./js/bundle-kp.js",
  "./js/branded-kp.js",
  "./js/client-card.js",
  "./js/ui-kitchen.js",
  "./js/ui-k3d-editor.js",
  "./js/ui-wardrobe.js",
  "./js/ui-projects.js",
  "./js/ui-prices.js",
  "./js/selftest.js",
  "./js/ui-wizard.js",
  "./js/ui.js",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons/icon-maskable-512.png",
  "./icons/apple-touch-icon.png"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(PRECACHE_URLS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;

  const isHtml = event.request.mode === "navigate" ||
    (event.request.headers.get("accept") || "").includes("text/html");

  if (isHtml) {
    event.respondWith((async () => {
      const controller = typeof AbortController !== "undefined" ? new AbortController() : null;
      const timer = controller ? setTimeout(() => controller.abort(), 2500) : null;
      try {
        const resp = await fetch(event.request, controller ? { signal: controller.signal } : undefined);
        if (timer) clearTimeout(timer);
        if (resp && resp.status === 200) {
          const copy = resp.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put("./index.html", copy));
        }
        return resp;
      } catch (e) {
        if (timer) clearTimeout(timer);
        const cached = await caches.match("./index.html");
        return cached || (await caches.match(event.request, { ignoreSearch: true })) || (await caches.match("./")) || Response.error();
      }
    })());
    return;
  }

  // Stale-While-Revalidate для статических ресурсов (JS/CSS/иконки)
  event.respondWith(
    caches.open(CACHE_NAME).then((cache) =>
      cache.match(event.request).then((cached) => {
        const netFetch = fetch(event.request)
          .then((resp) => {
            if (resp && resp.status === 200) {
              cache.put(event.request, resp.clone());
            }
            return resp;
          })
          .catch(() => cached || Response.error());
        return cached || netFetch;
      })
    )
  );
});
