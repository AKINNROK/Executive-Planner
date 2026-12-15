const VER="ep-v1.1.0";
const ASSETS=["./","index.html","style.css","app.js","manifest.json","logo.png"];
self.addEventListener("install",e=>e.waitUntil(caches.open(VER).then(c=>c.addAll(ASSETS)).then(()=>self.skipWaiting())));
self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==VER).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener("fetch",e=>{
  if(e.request.method!=="GET")return;
  e.respondWith(fetch(e.request).then(r=>{if(r.ok){const c=r.clone();caches.open(VER).then(ch=>ch.put(e.request,c));}return r;}).catch(()=>caches.match(e.request)));
});
