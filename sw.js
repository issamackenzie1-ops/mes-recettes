// Mes recettes hors ligne : on prend la version en ligne si elle répond vite, sinon la dernière gardée sur le téléphone.
const C='mes-recettes-1',F=['./','index.html','recettes.js','manifest.webmanifest','icone-180.png','icone-192.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('mes-recettes-')&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;
  e.respondWith((async()=>{
    const c=await caches.open(C),garde=await c.match(e.request,{ignoreSearch:true});
    const net=fetch(e.request.url,{cache:'no-cache'}).then(async r=>{if(r.ok)await c.put(e.request,r.clone());return r});
    e.waitUntil(net.catch(()=>{}));
    if(!garde)return net;
    try{const r=await Promise.race([net,new Promise((_,n)=>setTimeout(n,3000))]);return r.ok?r:garde}catch(x){return garde}
  })());
});
