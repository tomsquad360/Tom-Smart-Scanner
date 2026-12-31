// অফলাইনে চালানোর জন্য পেজ ও OCR ফাইল জমা রাখে (index.html-এর পাশে রাখুন)
const CACHE = "tom-scanner-v1";
const LIBS = ["cdn.jsdelivr.net", "tessdata.projectnaptha.com", "fonts.googleapis.com", "fonts.gstatic.com"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE)
    .then(c => c.addAll(["./", "https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js"]))
    .then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  const save = (res) => {
    if (res.ok || res.type === "opaque") {
      const copy = res.clone();
      caches.open(CACHE).then(c => c.put(req, copy));
    }
    return res;
  };
  if (LIBS.includes(url.hostname)) {
    e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(save)));
  } else if (req.mode === "navigate") {
    e.respondWith(fetch(req).then(save).catch(() => caches.match(req).then(h => h || caches.match("./"))));
  }
});
