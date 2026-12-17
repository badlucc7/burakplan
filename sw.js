const CACHE = "tp-v3";
const FILES = ["./","index.html","manifest.webmanifest","css/app.css","js/logo-data.js","js/data.js","js/core.js","js/i18n.js","js/chart.js","js/preview.js","js/fonts.js","js/export-pdf.js","js/export-docx.js","js/ui.js","vendor/jspdf.umd.min.js","vendor/docx.umd.js","assets/logo-premium.png","assets/icon-192.png","assets/icon-512.png"];
self.addEventListener("install", (e) => { e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener("activate", (e) => { e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((x) => x !== CACHE).map((x) => caches.delete(x)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET") return;
  e.respondWith(fetch(e.request).then((r) => { const cp = r.clone(); caches.open(CACHE).then((c) => c.put(e.request, cp)); return r; }).catch(() => caches.match(e.request)));
});
