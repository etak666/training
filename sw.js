const C='training-v2';
const ASSETS=['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png','./apple-touch-icon.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>Promise.allSettled(ASSETS.map(a=>c.add(a)))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
 const r=e.request;
 if(r.method!=='GET')return;
 if(new URL(r.url).origin!==location.origin)return;
 e.respondWith((async()=>{
  const c=await caches.open(C);
  const net=fetch(r).then(res=>{if(res&&res.ok)c.put(r,res.clone());return res});
  const cached=async()=>(await c.match(r,{ignoreSearch:true}))||(r.mode==='navigate'?await c.match('./index.html'):null);
  try{return await Promise.race([net,new Promise((_,rej)=>setTimeout(rej,3500))])}
  catch(_){const m=await cached();if(m)return m;try{return await net}catch(__){return new Response('Offline',{status:503})}}
 })())});
