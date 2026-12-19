// «قِوام» — يعمل بدون إنترنت (ما عدا الذكاء الاصطناعي)
const C = "qiwam-v3";
const SHELL = ["./", "index.html", "style.css?v=3", "app.js?v=3", "data.js?v=3", "rig.js?v=3", "manifest.webmanifest", "icons/icon.svg", "icons/icon-192.png", "icons/apple-touch-icon.png",
  "fonts/thmanyahsans-Regular.woff2", "fonts/thmanyahsans-Medium.woff2", "fonts/thmanyahsans-Bold.woff2", "fonts/thmanyahsans-Black.woff2"];
self.addEventListener("install", (e) => { e.waitUntil(caches.open(C).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener("activate", (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== C).map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin) return;
  // الشبكة أولاً للصفحة حتى توصل التحديثات، والكاش للباقي
  if (e.request.mode === "navigate") { e.respondWith(fetch(e.request).then((r) => { caches.open(C).then((c) => c.put("index.html", r.clone())); return r; }).catch(() => caches.match("index.html"))); return; }
  e.respondWith(caches.match(e.request).then((m) => m || fetch(e.request).then((r) => { if (r.ok) { const cl = r.clone(); caches.open(C).then((c) => c.put(e.request, cl)); } return r; })));
});
