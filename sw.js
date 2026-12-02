const CACHE_NAME = "venkatesa-crackers-pwa-v9";
const CORE_ASSETS = [
  "./",
  "./index.html",
  "./brochure.html",
  "./manifest.webmanifest",
  "./css/styles.css?v=9",
  "./js/config.js?v=9",
  "./js/catalog-data.js?v=9",
  "./js/app.js?v=9",
  "./data/members.json",
  "./assets/venkatesa-logo.png",
  "./icons/icon-192.png",
  "./icons/icon-512.png"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(CORE_ASSETS))
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;

  // Cache-first for static image icons/logos
  if (url.pathname.includes("/icons/") || url.pathname.includes("/assets/")) {
    event.respondWith(
      caches.match(event.request).then((cached) => cached || fetch(event.request))
    );
    return;
  }

  // Network-first with cache fallback for HTML, JS, CSS, and JSON so updates show immediately
  event.respondWith(
    fetch(event.request)
      .then((res) => {
        if (res && res.ok) {
          const clone = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
        }
        return res;
      })
      .catch(() => caches.match(event.request))
  );
});
