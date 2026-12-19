// Fast reopen: app shell from cache while refreshing in the background. Weather data is never cached here.
const C='wx-v3',SHELL=['./','./index.html','./manifest.json','./icon-192.png','./icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET')return;
  const lib=/cdnjs\.cloudflare\.com|fonts\.(googleapis|gstatic)\.com|basemaps\.cartocdn\.com/.test(u.hostname);
  const shell=u.origin===location.origin;
  if(!lib&&!shell)return; // forecasts, radar: always live from the network
  e.respondWith(caches.open(C).then(async c=>{const hit=await c.match(e.request);
    const net=fetch(e.request).then(r=>{if(r&&(r.ok||r.type==='opaque'))c.put(e.request,r.clone());return r}).catch(()=>hit);
    if(shell)return net.then(r=>r||hit);return hit||net}))});
