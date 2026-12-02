const C='app-v3';
const ASSETS=['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png','./apple-touch-icon.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>Promise.allSettled(ASSETS.map(a=>c.add(new Request(a,{cache:'reload'}))))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
 const r=e.request;
 if(r.method!=='GET')return;
 if(new URL(r.url).origin!==location.origin)return;
 e.respondWith((async()=>{
  const c=await caches.open(C);
  const m=(await c.match(r,{ignoreSearch:true}))||(r.mode==='navigate'?await c.match('./index.html'):null);
  const net=fetch(r).then(res=>{if(res&&res.ok)c.put(r,res.clone());return res});
  if(m){e.waitUntil(net.catch(()=>{}));return m}
  try{return await net}catch(_){return new Response('Offline',{status:503})}
 })())});
