/* Cache only this draft's encrypted shell. Audio and image packets use their own on-demand cache. */
const root=new URL(self.registration.scope);
const cacheName='pilat-preview19325-shell-'+root.pathname;
const index=new URL('index.html',root).href;
const shell=[index,new URL('icon.png',root).href,new URL('manifest.webmanifest',root).href];
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(cacheName);
 await cache.addAll(shell);await self.skipWaiting();
})()));
self.addEventListener('activate',event=>event.waitUntil(self.clients.claim()));
self.addEventListener('fetch',event=>{
 const req=event.request,url=new URL(req.url);
 if(req.method!=='GET'||url.origin!==root.origin)return;
 url.search='';url.hash='';
 const canonical=url.href===root.href?index:url.href;
 if(!shell.includes(canonical))return;
 event.respondWith((async()=>{
  const cache=await caches.open(cacheName);
  const found=await cache.match(canonical);
  if(canonical!==index&&found)return found;
  try{
   const r=await fetch(req);
   if(r.ok&&!r.redirected)await cache.put(canonical,r.clone()).catch(()=>{});
   if(!r.ok&&found)return found;
   return r
  }catch(e){if(found)return found;throw e}
 })())
});
