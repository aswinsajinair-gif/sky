// Offline support for version 2. It looks after only the version 2 page, so version 1 keeps working.
const APP='kbd2-1',IMG='klbird-img',PAGE='kerala-bird-diary-v2.html';
const FILES=[PAGE,'kerala-bird-diary-v2-manifest.json','kerala-bird-diary-v2-icon-192.png','kerala-bird-diary-v2-icon-512.png','kerala-bird-diary-v2-icon-maskable-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(APP).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))));self.skipWaiting()});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('kbd2-')&&n!==APP).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
async function photo(req,url){
 const c=await caches.open(IMG),hit=await c.match(url);if(hit)return hit;
 let r;try{r=await fetch(url,{credentials:'omit'})}catch(e){r=await fetch(req)}
 if(r.ok||r.type==='opaque')c.put(url,r.clone()).catch(()=>{});return r;
}
async function app(e){
 const c=await caches.open(APP),key=e.request.mode==='navigate'?PAGE:e.request,hit=await c.match(key,{ignoreSearch:true});
 const net=fetch(e.request,{cache:'no-cache'}).then(async r=>{if(r.ok)await c.put(key,r.clone());return r});
 if(hit){e.waitUntil(net.catch(()=>{}));return hit}return net;
}
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url);if(e.request.method!=='GET')return;
 if(e.request.destination==='image'&&/^(upload|thumb)\.wikimedia\.org$/.test(u.hostname))e.respondWith(photo(e.request,u.href));
 else if(u.origin===location.origin&&FILES.some(f=>u.pathname.endsWith('/'+f)))e.respondWith(app(e));
});
