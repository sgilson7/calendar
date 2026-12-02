// The one service worker: it keeps the built page (never the calendar file)
// so the calendar opens offline.
// scripts/build.sh writes the build's name and its files into the two lines
// below.
const BUILD = "c8a13280da9d";
const FILES = ["./", "index.html", "manifest.webmanifest", "icons/icon-192.png", "icons/apple-touch-icon.png", "app.js?v=c8a13280da9d", "style.css?v=c8a13280da9d", "save/store.js?v=c8a13280da9d", "pkg/tool_shim.js?v=c8a13280da9d", "pkg/tool_shim_bg.wasm?v=c8a13280da9d"];

const CACHE = "calendar-" + BUILD;

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== self.location.origin) return;
  if (request.mode === "navigate") {
    event.respondWith(fetch(request).catch(() => caches.match("index.html")));
    return;
  }
  event.respondWith(caches.match(request).then((hit) => hit || fetch(request)));
});
