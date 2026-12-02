const cacheName='korean-body-scrub-20995530-v1';
const files=["./pace.js", "./game.js", "./index.html", "./sopung.css", "./card.css", "./sopung.png", "./sopung.js", "./audio.js", "./manifest.webmanifest", "./art.js", "./i18n.js", "./share.js", "./icons/512.png", "./icons/192.png"];
self.addEventListener('install',event=>event.waitUntil(caches.open(cacheName).then(cache=>cache.addAll(files))));
self.addEventListener('activate',event=>event.waitUntil(self.clients.claim()));
self.addEventListener('fetch',event=>{if(event.request.method==='GET' && event.request.url.startsWith(self.registration.scope))event.respondWith(caches.open(cacheName).then(async cache=>await cache.match(event.request.mode==='navigate'?'./index.html':event.request)||fetch(event.request)));});
