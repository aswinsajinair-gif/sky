// Sky Almanac offline helper. It only touches its own files and its own cache.
const NAME='sky-almanac-v2.0',MINE=['sky-almanac-v2.html','sky-almanac-manifest-v2.json','sky-almanac-icon-192.png','sky-almanac-icon-512.png','sky-almanac-icon-mask.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(NAME).then(c=>c.addAll(MINE.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('sky-almanac-')&&n!==NAME).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url),f=u.pathname.split('/').pop();if(e.request.method!=='GET'||u.origin!==location.origin||!MINE.includes(f))return;
 e.respondWith((async()=>{const c=await caches.open(NAME),old=await c.match(f);const net=fetch(e.request).then(r=>{if(r.ok&&!r.redirected)c.put(f,r.clone());return r});if(!old)return net;if(!f.endsWith('.html')){e.waitUntil(net.catch(()=>{}));return old}
  e.waitUntil(net.catch(()=>{}));return Promise.race([net.catch(()=>old),new Promise(r=>setTimeout(()=>r(old),2500))])})())});
