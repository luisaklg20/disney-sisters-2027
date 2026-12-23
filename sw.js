/* Guarda la app para usarla sin conexión y conserva las partes del mapa que ya se vieron. */
var V = 'dsa2027-v10', SHELL = ['./', 'index.html', 'data.js', 'engine.js', 'app.js', 'leaflet/leaflet.js', 'leaflet/leaflet.css', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', function (e) { e.waitUntil(caches.open(V).then(function (c) { return c.addAll(SHELL); }).then(function () { return self.skipWaiting(); })); });
self.addEventListener('activate', function (e) { e.waitUntil(caches.keys().then(function (ks) { return Promise.all(ks.filter(function (k) { return k !== V && k !== 'tiles'; }).map(function (k) { return caches.delete(k); })); }).then(function () { return self.clients.claim(); })); });
self.addEventListener('fetch', function (e) {
  var u = new URL(e.request.url);
  if (e.request.method !== 'GET') return;
  if (u.hostname === 'tile.openstreetmap.org' || u.hostname.indexOf('fonts.g') === 0) {
    e.respondWith(caches.open('tiles').then(function (c) { return c.match(e.request).then(function (hit) { return hit || fetch(e.request).then(function (r) { if (r.ok || r.type === 'opaque') c.put(e.request, r.clone()); return r; }); }); }));
    return;
  }
  if (u.origin === location.origin) e.respondWith(fetch(e.request).then(function (r) { var cp = r.clone(); caches.open(V).then(function (c) { c.put(e.request, cp); }); return r; }).catch(function () { return caches.match(e.request, { ignoreSearch: true }).then(function (hit) { return hit || caches.match('index.html'); }); }));
});
