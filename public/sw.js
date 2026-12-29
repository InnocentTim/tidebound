/* Keeps a copy of the game on the device, so the app opens without internet.
   With internet the newest version always comes first; cache writes happen in the background so startup is never stalled. */
const NAME='tidebound-4fd3f07abf9b',CORE=['/','/site.js','/supabase-2.121.0.js','/manifest.webmanifest','/icon-192.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(NAME).then(c=>c.addAll(CORE.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting()));});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(l=>Promise.all(l.filter(k=>k.startsWith('tidebound-')&&k!==NAME).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);if(r.method!=='GET'||u.origin!==location.origin)return;
  const key=u.pathname==='/index.html'?'/':u.pathname;if(!CORE.includes(key))return;/* accounts and everything else go straight to the network */
  e.respondWith((async()=>{const c=await caches.open(NAME).catch(()=>null),old=c?await c.match(key).catch(()=>null):null;
    const net=fetch(r).then(a=>{if(c&&a&&a.ok&&!a.redirected&&a.type==='basic'){const copy=a.clone();e.waitUntil(c.put(key,copy).catch(()=>{}));}return a;});
    if(!old)return net;net.catch(()=>{});
    try{const a=await Promise.race([net,new Promise((_,no)=>setTimeout(()=>no(0),2500))]);return a&&a.ok?a:old;}catch(q){return old;}})());});
