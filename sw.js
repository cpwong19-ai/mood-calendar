const CACHE='mood-calendar-84e3d16f95b1';
const ARCHIVE='mc-releases-v1';
const core=['./','./index.html','./christmas.html','./apple-touch-icon.png','./manifest.webmanifest','./versions.json'];
self.addEventListener('install',event=>event.waitUntil((async()=>{
  const cache=await caches.open(CACHE);
  await cache.addAll(core.map(p=>new Request(p,{cache:'reload'})));
  await self.skipWaiting();
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
  await self.clients.claim();
  for(const key of await caches.keys()) if(key.startsWith('mood-calendar-') && key!==CACHE) await caches.delete(key);
})()));
self.addEventListener('fetch',event=>{
  const request=event.request,url=new URL(request.url);
  if(request.method!=='GET'||!url.href.startsWith(self.registration.scope))return;
  const file=url.pathname.split('/').pop();
  if(file==='versions.json'){
    event.respondWith(fetch(request,{cache:'no-store'}).catch(async()=> (await caches.open(CACHE)).match('./versions.json')));
  } else if(/^v\d+\.html$/.test(file)){
    event.respondWith((async()=>await (await caches.open(ARCHIVE)).match('./'+file)||fetch(request))());
  } else if(core.includes('./'+file)){
    event.respondWith((async()=>await (await caches.open(CACHE)).match('./'+file)||fetch(request))());
  }
});