const CACHE='evellyn-app-v0.28';
const HOME=new URL('./',self.location.href);
const FILES=['./','./manifest.webmanifest','./icons/icon-192.png','./icons/icon-512.png',
  './game/character.js','./game/play.js','./game/rooms.js','./game/sound.js','./game/style.css',
  './assets/fonts/nunito.woff2','./assets/scenes/vila.webp','./assets/manifest.json'];

self.addEventListener('install',event=>{
  event.waitUntil((async()=>{
    const cache=await caches.open(CACHE);
    // Keep one coherent release offline. Do not download the original sheets.
    await cache.addAll(FILES.map(file=>new Request(new URL(file,HOME),{cache:'reload'})));
    const manifest=await (await cache.match('./assets/manifest.json')).json();
    const sprites=manifest.assets.filter(a=>a.type==='extracted_sprite');
    for(let i=0;i<sprites.length;i+=6){
      await cache.addAll(sprites.slice(i,i+6).map(a=>new Request(new URL(a.path,HOME),{cache:'reload'})));
    }
    await self.skipWaiting();
  })());
});
self.addEventListener('activate',event=>{
  event.waitUntil((async()=>{
    const keys=await caches.keys();
    await Promise.all(keys.filter(k=>k.startsWith('evellyn-app-')&&k!==CACHE).map(k=>caches.delete(k)));
    await self.clients.claim();
  })());
});
self.addEventListener('fetch',event=>{
  const req=event.request,url=new URL(req.url);
  if(req.method!=='GET'||url.origin!==HOME.origin||!url.pathname.startsWith(HOME.pathname)||req.cache==='no-store')return;
  const page=req.mode==='navigate'&&[HOME.pathname,HOME.pathname+'index.html'].includes(url.pathname);
  event.respondWith((async()=>{
    const cache=await caches.open(CACHE);
    const hit=await cache.match(page?HOME.href:req,{ignoreSearch:true});
    return hit||fetch(req);
  })());
});
