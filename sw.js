/* Minimaler Service Worker: App offline verfügbar halten.
   Bei Änderungen an der App einfach V hochzählen. */
var V = 'wp-v2';
var ASSETS = ['./', './index.html', './manifest.webmanifest', './icon-180.png', './icon-192.png', './icon-512.png'];

self.addEventListener('install', function(e){
  e.waitUntil(caches.open(V).then(function(c){ return c.addAll(ASSETS); }).then(function(){ return self.skipWaiting(); }));
});
self.addEventListener('activate', function(e){
  e.waitUntil(caches.keys().then(function(k){
    return Promise.all(k.filter(function(n){ return n!==V; }).map(function(n){ return caches.delete(n); }));
  }).then(function(){ return self.clients.claim(); }));
});
self.addEventListener('fetch', function(e){
  var u = new URL(e.request.url);
  if(e.request.method!=='GET' || u.origin!==location.origin) return;  // Google-APIs nie cachen
  e.respondWith(
    fetch(e.request).then(function(r){
      if(r.ok){                       // keine 404/500 in den Cache legen
        var copy = r.clone();
        caches.open(V).then(function(c){ c.put(e.request, copy); });
      }
      return r;
    }).catch(function(){ return caches.match(e.request).then(function(m){ return m || caches.match('./index.html'); }); })
  );
});
