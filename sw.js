const CACHE_NAME = 'horta-hero-v10';
const urlsToCache = [
  '/',
  '/index.html',
  '/app.js',
  '/edu.js',
  '/plantas.json',
  '/edu.json',
  '/manifest.json',
  '/index.part0.txt',
  '/index.part1.txt',
  '/index.part2.txt',
  '/index.part3.txt',
  '/index.part4.txt'
];
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => cache.addAll(urlsToCache).catch(function(){}))
  );
  self.skipWaiting();
});
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys => Promise.all(keys.map(k => k !== CACHE_NAME ? caches.delete(k) : null)))
  );
  self.clients.claim();
});
self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  event.respondWith(
    caches.match(event.request).then(cached => {
      const fetched = fetch(event.request).then(response => {
        if (response && response.status === 200) {
          const clone = response.clone();
          caches.open(CACHE_NAME).then(cache => cache.put(event.request, clone));
        }
        return response;
      }).catch(() => cached || new Response('Offline', {status:503}));
      return cached || fetched;
    })
  );
});
