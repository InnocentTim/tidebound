/* Who is asking? The login is a signed note from Supabase. It is checked here with Supabase's public keys. */
const raw=s=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
const read=s=>JSON.parse(new TextDecoder().decode(raw(s)));
let keys=[],from='',asked=0;
async function keyFor(kid,base){const hit=()=>from===base&&keys.find(k=>k.kid===kid&&k.alg==='ES256');
  /* an unknown key may be a new one, but do not ask again for every made-up note */
  if((!hit()&&Date.now()-asked>30000)||Date.now()-asked>3600000){const r=await fetch(base+'/auth/v1/.well-known/jwks.json');if(r.ok){keys=(await r.json()).keys||[];from=base;asked=Date.now();}}
  return hit();}
/* the player's id, or null */
export async function who(token,base){try{if(token.length>8000)return null;const[h,b,s]=token.split('.');if(!s)return null;const head=read(h);if(head.alg!=='ES256')return null;
    const k=await keyFor(head.kid,base);if(!k)return null;const key=await crypto.subtle.importKey('jwk',{kty:k.kty,crv:k.crv,x:k.x,y:k.y},{name:'ECDSA',namedCurve:'P-256'},false,['verify']);
    if(!await crypto.subtle.verify({name:'ECDSA',hash:'SHA-256'},key,raw(s),new TextEncoder().encode(h+'.'+b)))return null;
    const c=read(b);return c.iss===base+'/auth/v1'&&c.aud==='authenticated'&&c.role==='authenticated'&&c.exp*1000>Date.now()&&/^[0-9a-f-]{36}$/.test(c.sub)?c.sub:null;}
  catch(e){return null;}}
