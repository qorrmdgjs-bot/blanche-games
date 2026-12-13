// Offline cache for 칼퇴 슛. Pages: network first, files: cache first.
const CACHE='clock-out-toss-ms-21345567-nextgoal';
const PRECACHE=["./", "./card.css?v=pc5", "./daily-face.png?v=pc5", "./daily-visit.js?v=pc5", "./icons/apple-touch-icon.png", "./icons/icon-144.png", "./icons/icon-192.png", "./icons/icon-384.png", "./icons/icon-48.png", "./icons/icon-512.png", "./icons/icon-96.png", "./icons/icon-maskable-192.png", "./icons/icon-maskable-512.png", "./index.html", "./manifest.webmanifest", "./sopung-cameo.png?v=pc5", "./sopung.css?v=pc5", "./sopung.js?v=pc5", "./throw-haptics.mjs?v=pc5"];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(PRECACHE.map(path => new Request(path, { cache: 'reload' })))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith("clock-out-toss-ms-")&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const req=e.request;
  if(req.method!=='GET'||new URL(req.url).origin!==location.origin)return;
  if(req.mode==='navigate'){
    e.respondWith(fetch(req,{cache:"no-cache"}).then(res=>{const copy=res.clone();caches.open(CACHE).then(c=>c.put('./index.html',copy));return res}).catch(()=>caches.match('./index.html')));
    return;
  }
  e.respondWith(caches.match(req).then(hit=>hit||fetch(req).then(res=>{if(res.ok){const copy=res.clone();caches.open(CACHE).then(c=>c.put(req,copy))}return res})));
});
