/* رَكِّز — تخزين مؤقت للعمل بدون إنترنت */
var CACHE = 'rakkez-v1';
var FILES = [
  './', 'index.html', 'manifest.webmanifest', 'css/app.css', 'img/logo.png',
  'icon-192.png', 'icon-512.png',
  'js/web.js', 'js/content.js', 'js/core.js', 'js/screens.js', 'js/tools.js',
  'js/tools2.js', 'js/exercises.js', 'js/more.js', 'js/actions.js'
];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(FILES); }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k.indexOf('rakkez-') === 0 && k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

self.addEventListener('fetch', function (e) {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    caches.match(e.request).then(function (hit) {
      if (hit) return hit;
      return fetch(e.request).then(function (res) {
        var copy = res.clone();
        caches.open(CACHE).then(function (c) { c.put(e.request, copy); }).catch(function () {});
        return res;
      }).catch(function () { return caches.match('index.html'); });
    })
  );
});
