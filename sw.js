const CACHE = 'belanja-anak-v4';
const CORE = ['./', './index.html', './manifest.json', './icon.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// Papar dari cache dahulu, kemudian kemas kini dari rangkaian (stale-while-revalidate)
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const u = new URL(e.request.url);
  const sama = u.origin === self.location.origin;
  const firebaseCdn = u.hostname.endsWith('gstatic.com');
  if (!sama && !firebaseCdn) return;
  e.respondWith(
    caches.match(e.request).then(hit => {
      const rangkaian = fetch(e.request).then(r => {
        if (r.ok) caches.open(CACHE).then(c => c.put(e.request, r.clone()));
        return r;
      }).catch(() => hit);
      return hit || rangkaian;
    })
  );
});
