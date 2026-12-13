var CACHE = 'oefeningentimer-v8';
var ASSETS = [
  './', 'index.html', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png',
  'sounds/gong.mp3', 'sounds/bell.mp3', 'sounds/paging.mp3', 'sounds/horn.mp3',
  'sounds/ambient.mp3', 'sounds/energetic.wav'
];

self.addEventListener('install', function(e){
  e.waitUntil(
    caches.open(CACHE).then(function(c){ return c.addAll(ASSETS); })
      .then(function(){ return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function(e){
  e.waitUntil(
    caches.keys().then(function(keys){
      return Promise.all(keys.filter(function(k){ return k !== CACHE; })
        .map(function(k){ return caches.delete(k); }));
    }).then(function(){ return self.clients.claim(); })
  );
});

self.addEventListener('fetch', function(e){
  if(e.request.method !== 'GET') return;
  e.respondWith(
    caches.match(e.request).then(function(cached){
      if(cached) return cached;
      return fetch(e.request).then(function(resp){
        return caches.open(CACHE).then(function(c){
          try { c.put(e.request, resp.clone()); } catch(err){}
          return resp;
        });
      }).catch(function(){ return caches.match('index.html'); });
    })
  );
});
