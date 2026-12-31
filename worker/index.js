/* Tidebound's own server. The game itself is plain files; only /co/ and /market come here.
   /market        the market between players: one request in JSON, one answer
   /co/new        a logged-in player starts a group and gets its code
   /co/<code>     without an upgrade: does this group exist? With one: the line that the group's games talk over */
import {who} from './login.js';
export {Room} from './room.js';
export {Market} from './market.js';

const ABC='ABCDEFGHJKMNPQRSTUVWXYZ23456789';/* no letters or digits that look alike */
const CODE=/^[A-HJKMNP-Z2-9]{8}$/;
const newCode=()=>[...crypto.getRandomValues(new Uint8Array(32))].filter(v=>v<248).slice(0,8).map(v=>ABC[v%31]).join('');
const say=(status,why,more)=>Response.json({why,...more},{status,headers:{'Cache-Control':'no-store'}});

export default{async fetch(req,env){
  const path=new URL(req.url).pathname;if(path!=='/market'&&!path.startsWith('/co/'))return new Response('Not found',{status:404});
  const live=req.headers.get('Upgrade')==='websocket';
  /* a browser cannot add its own headers to a live connection, so there the login travels as the second protocol name */
  const token=live?(req.headers.get('Sec-WebSocket-Protocol')||'').split(',')[1]:(req.headers.get('Authorization')||'').replace(/^Bearer /,'');
  const me=await who((token||'').trim(),env.SUPABASE_URL);if(!me)return say(401,'login');
  const shop=path==='/market';if(env.PREVIEW_MODE!=='true'&&!(await(shop?env.TRADES:env.LIMIT).limit({key:me})).success)return say(429,'slow');
  if(shop){if(req.method!=='POST'||+req.headers.get('Content-Length')>2000)return say(405,'post');const m=await req.json().catch(()=>null),r=await env.MARKET.getByName('all')[m&&m.op==='forget'?'forget':'do'](me,m);return say(200,r.why,r);}
  if(path==='/co/new'){if(req.method!=='POST')return say(405,'post');
    for(let i=0;i<5;i++){const code=newCode();if(code.length===8&&await env.ROOM.getByName(code).start())return say(200,'',{code});}
    return say(503,'busy');}
  const code=path.slice(4);if(!CODE.test(code))return say(404,'gone');
  const room=env.ROOM.getByName(code);if(!live)return say(...(await room.look()));
  const id=new URL(req.url).searchParams.get('me')||'';if(!/^[a-z0-9]{8}$/.test(id))return say(400,'id');
  return room.fetch('https://room/?id='+id,{headers:{Upgrade:'websocket','x-user':me}});
}};
