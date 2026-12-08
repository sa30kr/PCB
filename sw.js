/* Personal Credit Bank - offline support (Model 0.8) */
const CACHE='pcb-v8-0';
const FILES=['./','./index.html','./manifest.webmanifest','./icons/icon-192.png','./icons/icon-512.png','./icons/maskable-192.png','./icons/maskable-512.png','./icons/apple-touch-icon.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
 const req=e.request;
 if(req.method!=='GET')return;
 const url=new URL(req.url);
 const isPage=req.mode==='navigate'||url.pathname.endsWith('/')||url.pathname.endsWith('index.html');
 if(isPage){
  /* pages: try the network first so updates arrive, fall back to the saved copy when offline */
  e.respondWith(
   fetch(new Request(req.url,{cache:'no-cache'})).then(res=>{
    const copy=res.clone();caches.open(CACHE).then(c=>c.put('./index.html',copy));return res;
   }).catch(()=>caches.match('./index.html'))
  );
  return;
 }
 e.respondWith(caches.match(req,{ignoreSearch:true}).then(hit=>hit||fetch(req).then(res=>{
  const copy=res.clone();caches.open(CACHE).then(c=>c.put(req,copy));return res;
 })));
});
