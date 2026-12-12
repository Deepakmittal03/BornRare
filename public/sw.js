const CACHE_NAME = "bornrare-static-v1";
const STATIC_URLS = ["/", "/about", "/methodology", "/data-sources", "/icon.svg"];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(STATIC_URLS)).catch(() => {})
  );
});

self.addEventListener("fetch", (event) => {
  const url = new URL(event.request.url);
  // Never cache private routes, API responses, or admin views
  if (
    event.request.method !== "GET" ||
    url.pathname.startsWith("/api/") ||
    url.pathname.startsWith("/results") ||
    url.pathname.startsWith("/share/") ||
    url.pathname.startsWith("/admin")
  ) {
    return;
  }

  event.respondWith(
    fetch(event.request).catch(() => caches.match(event.request))
  );
});
