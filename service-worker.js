const CACHE='nan-money-shell-v1.4.3';
const SHELL=['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png','./icon-180.png','./icon-maskable-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('nan-money-shell-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
 const req=e.request,u=new URL(req.url),scope=new URL(self.registration.scope);
 if(req.method!=='GET'||u.origin!==scope.origin||!u.pathname.startsWith(scope.pathname))return;
 // Never intercept API calls or cache responses containing financial data.
 const staticURLs=new Set(SHELL.map(s=>new URL(s,scope).href));
 if(req.mode==='navigate'){
  if(u.search||u.hash)return; // never cache credential-bearing URLs
  e.respondWith(fetch(req).then(r=>{if(r.ok){const copy=r.clone();e.waitUntil(caches.open(CACHE).then(c=>c.put(new URL('./index.html',scope).href,copy)));}return r;}).catch(()=>caches.match(new URL('./index.html',scope).href)));
 }else if(staticURLs.has(u.href)){
  e.respondWith(caches.match(req).then(r=>r||fetch(req)));
 }
});
