// Macht die Sternenkarte offline nutzbar: startet immer aus der gespeicherten Kopie
// und holt im Hintergrund die neue Version. Sie erscheint beim nächsten Öffnen.
const LAGER = 'sternenkarte-2';
const DATEIEN = ['./', 'icon.png'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(LAGER).then(c => c.addAll(DATEIEN.map(d => new Request(d, { cache: 'reload' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(n => Promise.all(n.filter(k => /^stern(en)?karte-/.test(k) && k !== LAGER).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || !r.url.startsWith(self.registration.scope)) return;
  const schluessel = r.mode === 'navigate' ? './' : r;
  const netz = fetch(r, { cache: 'no-cache' }).then(async a => {
    if (a.ok) await (await caches.open(LAGER)).put(schluessel, a.clone());
    return a;
  });
  e.waitUntil(netz.catch(() => {}));
  e.respondWith(caches.open(LAGER).then(c => c.match(schluessel, { ignoreSearch: true })).then(k => k || netz));
});
