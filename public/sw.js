/* Keeps a copy of the game on the device, so the app opens without internet.
   With internet the newest version always comes first; the copy is only used when the network fails or is very slow. */
const NAME='tidebound-5a4c856ea766',CORE=['/','/site.js','/supabase-2.121.0.js','/manifest.webmanifest','/icon-192.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(NAME).then(c=>c.addAll(CORE.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting()));});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(l=>Promise.all(l.filter(k=>k.startsWith('tidebound-')&&k!==NAME).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);if(r.method!=='GET'||u.origin!==location.origin)return;
  const key=u.pathname==='/index.html'?'/':u.pathname;if(!CORE.includes(key))return;/* accounts and everything else go straight to the network */
  e.respondWith((async()=>{const c=await caches.open(NAME),old=await c.match(key);
    const net=fetch(r).then(async a=>{if(a.ok&&!a.redirected)await c.put(key,a.clone());return a;});
    if(!old)return net;net.catch(()=>{});
    try{const a=await Promise.race([net,new Promise((_,no)=>setTimeout(()=>no(0),5000))]);return a.ok?a:old;}catch(q){return old;}})());});
