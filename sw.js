const CACHE='evellyn-app-v0.27';
const HOME=new URL('./',self.location.href).href;
const FILES=['./','./manifest.webmanifest','./icons/icon-192.png','./icons/icon-512.png'];
self.addEventListener('install',event=>{event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(FILES)).then(()=>self.skipWaiting()));});
self.addEventListener('activate',event=>{event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('evellyn-app-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
self.addEventListener('fetch',event=>{
 const req=event.request,url=new URL(req.url),base=new URL(HOME);
 if(req.method!=='GET'||url.origin!==base.origin||!url.pathname.startsWith(base.pathname)||req.cache==='no-store')return;
 if(req.mode==='navigate'&&(url.pathname===base.pathname||url.pathname===base.pathname+'index.html')){
  event.respondWith((async()=>{const cache=await caches.open(CACHE);try{const res=await fetch(req);if(res.ok){await cache.put(HOME,res.clone());return res;}return await cache.match(HOME)||res;}catch{return await cache.match(HOME)||new Response('Abra o EvellynGame conectado à internet pela primeira vez.',{status:503,headers:{'Content-Type':'text/plain;charset=utf-8'}});}})());return;
 }
 if(url.pathname.startsWith(base.pathname+'assets/')){event.respondWith((async()=>{const cache=await caches.open(CACHE);const hit=await cache.match(req,{ignoreSearch:true});if(hit)return hit;try{const res=await fetch(req);if(res.ok)await cache.put(req,res.clone());return res;}catch{return new Response('',{status:503});}})());return;}
 if(FILES.slice(1).some(f=>new URL(f,HOME).pathname===url.pathname))event.respondWith((async()=>{const cache=await caches.open(CACHE);const hit=await cache.match(req,{ignoreSearch:true});if(hit)return hit;return fetch(req);})());
});
