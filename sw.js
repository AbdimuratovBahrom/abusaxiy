// Сервис-воркер: работа приложения без интернета.
// HTML, скрипты и данные — сначала из сети (свежие), без сети — из сохранённой копии.
// Картинки и значки — сначала из сохранённой копии (они меняются редко).
const CACHE = 'abusaxiy-v1';
const PRECACHE = [
  "./",
  "./index.html",
  "./posts.html",
  "./shields.html",
  "./css/design-system.css",
  "./css/style.css",
  "./css/posts.css",
  "./css/shields.css",
  "./js/translations.js",
  "./js/script.js",
  "./js/posts-data.js",
  "./js/posts.js",
  "./js/shields-data.js",
  "./js/shields.js",
  "./js/pwa.js",
  "./manifest.webmanifest",
  "./css/images/logo.jpg",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons/icon-maskable-512.png",
  "./icons/apple-touch-icon.png",
  "./icons/favicon-48.png"
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE)
      .then(cache => Promise.all(PRECACHE.map(url =>
        cache.add(new Request(url, { cache: 'reload' })).catch(() => null))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys
        .filter(k => k.startsWith('abusaxiy-') && k !== CACHE)
        .map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

function isImage(url) {
  return /\.(png|jpe?g|gif|webp|svg|ico)$/i.test(url.pathname);
}

async function networkFirst(request) {
  const cache = await caches.open(CACHE);
  try {
    const response = await fetch(request);
    if (response && response.ok) cache.put(request, response.clone());
    return response;
  } catch (e) {
    const cached = await cache.match(request) || await cache.match(request, { ignoreSearch: true });
    if (cached) return cached;
    if (request.mode === 'navigate') {
      const page = await cache.match('./index.html') || await cache.match('./');
      if (page) return page;
    }
    throw e;
  }
}

async function cacheFirst(request) {
  const cache = await caches.open(CACHE);
  const cached = await cache.match(request) || await cache.match(request, { ignoreSearch: true });
  if (cached) return cached;
  const response = await fetch(request);
  if (response && response.ok) cache.put(request, response.clone());
  return response;
}

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  event.respondWith(isImage(url) ? cacheFirst(request) : networkFirst(request));
});
