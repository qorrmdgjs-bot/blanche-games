// Offline cache for 김밥 지켜. Pages: network first, files: cache first.
const CACHE='gimbap-guardians-ms-1.0.2.0-welcome';
const PRECACHE=["./", "./assets/game-D_yFQENd.js", "./assets/index-BfDQJ5MM.js", "./assets/index-DWODlG_V.css", "./icons/apple-touch-icon.png", "./icons/icon-144.png", "./icons/icon-192.png", "./icons/icon-384.png", "./icons/icon-48.png", "./icons/icon-512.png", "./icons/icon-96.png", "./icons/icon-maskable-192.png", "./icons/icon-maskable-512.png", "./index.html", "./manifest.webmanifest", "./screenshots/narrow-1.png", "./screenshots/narrow-2.png", "./screenshots/wide-1.png", "./sopung.css", "./sopung.js", "./sopung.png"];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(PRECACHE)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith("gimbap-guardians-ms-")&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const req=e.request;
  if(req.method!=='GET'||new URL(req.url).origin!==location.origin)return;
  if(req.mode==='navigate'){
    e.respondWith(fetch(req).then(res=>{const copy=res.clone();caches.open(CACHE).then(c=>c.put('./index.html',copy));return res}).catch(()=>caches.match('./index.html')));
    return;
  }
  e.respondWith(caches.match(req).then(hit=>hit||fetch(req).then(res=>{if(res.ok){const copy=res.clone();caches.open(CACHE).then(c=>c.put(req,copy))}return res})));
});
