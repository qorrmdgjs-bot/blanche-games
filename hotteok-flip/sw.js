const cacheName='hotteok-flip-hotteok-release-v1';
const files=["./index.html", "./card.css", "./manifest.webmanifest", "./icons/512.png", "./icons/192.png", "./assets/relief-CVfkkf_I.png", "./assets/index-DdYbOKab.css", "./assets/index-CGiQfpZI.js"];
self.addEventListener('install',event=>event.waitUntil(caches.open(cacheName).then(cache=>cache.addAll(files))));
self.addEventListener('activate',event=>event.waitUntil(self.clients.claim()));
self.addEventListener('fetch',event=>{if(event.request.method==='GET' && event.request.url.startsWith(self.registration.scope))event.respondWith(caches.open(cacheName).then(async cache=>await cache.match(event.request.mode==='navigate'?'./index.html':event.request)||fetch(event.request)));});
