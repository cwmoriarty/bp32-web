// Offline-first service worker for BrownBlaster32 / BP32
const CACHE_NAME = 'brownblaster-v11';
const ASSETS = [
  './',
  './index.html',
  './styles.css',
  './icon.png',
  './manifest.webmanifest',
  './js/init.js',
  './js/app.js',
  './js/audio-engine.js',
  './js/dsp-processor.js',
  './js/bach1024.js',
  './js/data.js',
  './js/midi-import.js'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;

  const cacheKey = url.search ? new Request(url.origin + url.pathname) : event.request;

  event.respondWith(
    caches.match(cacheKey).then((cached) => {
      const networkFetch = fetch(event.request)
        .then((res) => {
          if (res && res.ok && res.type === 'basic') {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((c) => c.put(cacheKey, copy)).catch(() => {});
          }
          return res;
        })
        .catch(() => cached || (event.request.mode === 'navigate' ? caches.match('./index.html') : undefined));
      if (cached) {
        event.waitUntil(networkFetch);
        return cached;
      }
      return networkFetch;
    })
  );
});
