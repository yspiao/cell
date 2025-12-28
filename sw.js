/* Prism/Noise PWA sample service worker (v6) */
const VERSION = "pn-v6";
const CORE = [
  "./",
  "./index.html",
  "./manifest.json",
  "./sw.js",
  "./icons/icon-192.png",
  "./icons/icon-512.png"
];

self.addEventListener("install", (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(VERSION);
    await cache.addAll(CORE);
    self.skipWaiting();
  })());
});

self.addEventListener("activate", (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.map(k => (k !== VERSION) ? caches.delete(k) : Promise.resolve()));
    self.clients.claim();
  })());
});

self.addEventListener("fetch", (event) => {
  event.respondWith((async () => {
    const req = event.request;
    const url = new URL(req.url);

    if (url.origin !== self.location.origin) return fetch(req);

    const cache = await caches.open(VERSION);
    const cached = await cache.match(req);
    if (cached) return cached;

    try{
      const res = await fetch(req);
      if (req.method === "GET" && res && res.ok) cache.put(req, res.clone());
      return res;
    }catch(e){
      const fallback = await cache.match("./index.html");
      return fallback || new Response("offline", {status: 503, headers: {"Content-Type":"text/plain"}});
    }
  })());
});
