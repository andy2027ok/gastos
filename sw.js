var CACHE = 'gastos-v1';
var PROPIOS = ['./', 'index.html', 'config.js', 'manifest.json', 'icon-192.png'];
var EXTERNOS = ['cdn.tailwindcss.com', 'cdnjs.cloudflare.com', 'cdn.jsdelivr.net', 'fonts.googleapis.com', 'fonts.gstatic.com'];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(PROPIOS); }));
  self.skipWaiting();
});
self.addEventListener('activate', function (e) { e.waitUntil(self.clients.claim()); });

// Primero la red (para recibir cambios); sin señal, la copia guardada
self.addEventListener('fetch', function (e) {
  var url = new URL(e.request.url);
  if (e.request.method !== 'GET') return;
  if (url.origin !== location.origin && EXTERNOS.indexOf(url.hostname) === -1) return;
  e.respondWith(
    fetch(e.request).then(function (r) {
      if (r.ok || r.type === 'opaque') {
        var copia = r.clone();
        caches.open(CACHE).then(function (c) { c.put(e.request, copia); });
      }
      return r;
    }).catch(function () {
      return caches.match(e.request).then(function (r) { return r || Response.error(); });
    })
  );
});
