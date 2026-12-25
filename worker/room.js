import {DurableObject} from 'cloudflare:workers';
/* One group of friends. Every game in it tells the others where its player is and what they do. This passes the messages
   on and adds who sent them, so nobody can speak for somebody else. It keeps nothing but the fact that the group exists.
   To a player:   ={"id","u","l":[[id,u]]}  welcome    +id,u  somebody came    -id  somebody left    >id{...}  their news
   u is the same for two devices of one account, and says nothing about who that is. */
const MAX=12,MINE=3,BIG=8000,DAY=864e5,KEEP=200*DAY;
const RATE=30,BURST=90;/* messages a second. The game sends eleven at most */
export class Room extends DurableObject{
  constructor(ctx,env){super(ctx,env);this.left=new WeakMap();ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('ping','pong'));}
  async start(){if(await this.ctx.storage.get('made'))return false;await this.ctx.storage.put({made:Date.now(),used:Date.now(),salt:crypto.randomUUID()});await this.ctx.storage.setAlarm(Date.now()+KEEP);return true;}
  async look(){if(!await this.ctx.storage.get('made'))return[404,'gone'];return this.open().length>=MAX?[409,'full']:[200,'',{n:this.open().length}];}
  open(){return this.ctx.getWebSockets().filter(w=>w.readyState===1);}
  /* a group that nobody opened for more than half a year is cleared away */
  async alarm(){const used=await this.ctx.storage.get('used')||0,left=used+KEEP-Date.now();if(this.open().length||left>0)await this.ctx.storage.setAlarm(Date.now()+Math.max(left,DAY));else await this.ctx.storage.deleteAll();}
  async fetch(req){const s=await this.ctx.storage.get(['made','used','salt']);if(!s.get('made'))return Response.json({why:'gone'},{status:404});
    const id=new URL(req.url).searchParams.get('id'),sum=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s.get('salt')+req.headers.get('x-user'))),u=[...new Uint8Array(sum)].slice(0,6).map(v=>v.toString(16).padStart(2,'0')).join('');
    const all=this.open().map(w=>[w,w.deserializeAttachment()]);let others=all;
    for(const[w,a]of all){if(a.id!==id)continue;if(a.u!==u)return Response.json({why:'id'},{status:409});/* the same game again after a lost connection */others=others.filter(o=>o[0]!==w);w.serializeAttachment({...a,gone:1});w.close(4000,'again');}
    if(others.filter(o=>o[1].u===u).length>=MINE)return Response.json({why:'devices'},{status:409});if(others.length>=MAX)return Response.json({why:'full'},{status:409});
    if(Date.now()-s.get('used')>DAY)await this.ctx.storage.put('used',Date.now());
    const[client,mine]=Object.values(new WebSocketPair());this.ctx.acceptWebSocket(mine);mine.serializeAttachment({id,u});
    mine.send('='+JSON.stringify({id,u,l:others.map(o=>[o[1].id,o[1].u])}));for(const[w]of others)this.tell(w,'+'+id+','+u);
    return new Response(null,{status:101,webSocket:client,headers:{'Sec-WebSocket-Protocol':'tidebound'}});}
  tell(w,t){try{w.send(t);}catch(e){}}
  webSocketMessage(ws,msg){const a=ws.deserializeAttachment();if(!a||a.gone)return;const now=Date.now(),l=this.left.get(ws)||{n:BURST,t:now};l.n=Math.min(BURST,l.n+(now-l.t)/1000*RATE)-1;l.t=now;this.left.set(ws,l);
    if(typeof msg!=='string'||msg.length>BIG||l.n<0){ws.close(1008,'too much');this.bye(ws);return;}
    if(msg[0]!=='{')return;const t='>'+a.id+msg;for(const w of this.open())if(w!==ws)this.tell(w,t);}
  webSocketClose(ws,code){try{ws.close(code===1005||code===1006?1000:code);}catch(e){}this.bye(ws);}
  webSocketError(ws){this.bye(ws);}
  bye(ws){const a=ws.deserializeAttachment();if(!a||a.gone)return;ws.serializeAttachment({...a,gone:1});for(const w of this.open())if(w!==ws)this.tell(w,'-'+a.id);}
}
