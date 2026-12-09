/* AlgoViz service worker: offline-first app shell with background updates. */
const CACHE = "algoviz-v1.3.1";
const ASSETS = [
  "./",
  "./index.html",
  "./styles.css",
  "./docs.css",
  "./app.js",
  "./labs.js",
  "./plugin-api.js",
  "./plugins/gnome-sort.js",
  "./embed.js",
  "./embed.html",
  "./favicon.svg",
  "./manifest.webmanifest",
  "./icon-192.png",
  "./icon-512.png",
  "./algorithms/index.html",
  "./algorithms/es/index.html",
  "./algorithms/bubble.html",
  "./algorithms/selection.html",
  "./algorithms/insertion.html",
  "./algorithms/merge.html",
  "./algorithms/quick.html",
  "./algorithms/heap.html",
  "./algorithms/gnome.html",
  "./algorithms/es/bubble.html",
  "./algorithms/es/selection.html",
  "./algorithms/es/insertion.html",
  "./algorithms/es/merge.html",
  "./algorithms/es/quick.html",
  "./algorithms/es/heap.html",
  "./algorithms/es/gnome.html",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then((cache) => cache.addAll(ASSETS))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(keys.filter((key) => key !== CACHE).map((key) => caches.delete(key))),
      )
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request)
        .then((response) => {
          const copy = response.clone();
          caches.open(CACHE).then((cache) => cache.put(request, copy));
          return response;
        })
        .catch(() =>
          caches
            .match(request)
            .then((cached) => cached || caches.match("./index.html") || caches.match("./")),
        ),
    );
    return;
  }

  event.respondWith(
    caches.match(request).then((cached) => {
      const network = fetch(request)
        .then((response) => {
          const copy = response.clone();
          caches.open(CACHE).then((cache) => cache.put(request, copy));
          return response;
        })
        .catch(() => cached);
      return cached || network;
    }),
  );
});
