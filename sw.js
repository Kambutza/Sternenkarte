// Macht die Sternenkarte offline nutzbar: erst Netz, sonst gespeicherte Kopie.
const LAGER = 'sternenkarte-1';
self.addEventListener('install', e => {
  e.waitUntil(caches.open(LAGER).then(c => c.addAll(['./', 'icon.png'])).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.registration.scope)) return;
  e.respondWith(fetch(e.request).then(r => {
    if (r.ok) { const k = r.clone(); e.waitUntil(caches.open(LAGER).then(c => c.put(e.request, k))); }
    return r;
  }).catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || (e.request.mode === 'navigate' ? caches.match('./') : Response.error()))));
});
