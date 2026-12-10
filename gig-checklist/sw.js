const PREFIX = 'gig-checklist-' + self.registration.scope + '-';
const CACHE = PREFIX + 'v1';
const ROOT = self.registration.scope;
const FILES = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png', './apple-touch-icon.png'];
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key.startsWith(PREFIX) && key !== CACHE).map(key => caches.delete(key)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET' || !req.url.startsWith(ROOT)) return;
  if (req.mode === 'navigate') {
    event.respondWith((async () => {
      try { const response = await fetch(req); if (response.ok) return response; }
      catch (_) {}
      return (await caches.open(CACHE)).match('./index.html');
    })());
  } else if (FILES.some(file => new URL(file,ROOT).href === req.url)) {
    event.respondWith((async () => (await (await caches.open(CACHE)).match(req)) || fetch(req))());
  }
});
