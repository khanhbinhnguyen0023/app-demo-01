const CACHE_NAME = 'idol-livestream-offline-v1';
const ASSETS = [
  './',
  './index.html',
  './style.css',
  './logo.png',
  './background.jpg',
  './Build/cee3bfd5589651a8b16e2a12b8abe5b3.loader.js',
  './Build/cc9b730e154e4494da2a31502587a815.framework.js.unityweb',
  './Build/08b0ec6ab5152206864949038e809356.wasm.unityweb',
  './Build/bdfbe6e38d50a9b0e5e6297517633a26.data.unityweb',
  './StreamingAssets/UnityServicesProjectConfiguration.json',
  './StreamingAssets/aa/catalog.json',
  './StreamingAssets/aa/settings.json'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;

  event.respondWith(
    caches.match(event.request).then((cached) => {
      if (cached) return cached;
      return fetch(event.request).then((response) => {
        if (response && response.ok) {
          const clone = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
        }
        return response;
      });
    })
  );
});
