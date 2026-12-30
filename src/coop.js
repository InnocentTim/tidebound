/* ================= CO-OP: friends on your island and in the Grotto =================
   Everyone who has the game open meets in one room. Each player only sends their own state ("presence").
   - Visiting: the host shares a picture of the island (type, places, garden) in small pieces; the visitor's save is never touched.
   - Grotto: all players build the same floor from one seed. The leader's game decides where monsters are and how much health
     they have; everyone else runs the same monsters locally and is corrected ten times a second. Dodging is judged on your own
     screen, so it stays fair with a slow connection. If the leader leaves, the next player takes over.
   Everything that arrives from others is checked before use. */
const BUILD='1.54',MAXP=4,CO={room:null,state:'wait',id:'',peers:new Map(),run:null,lead:false,leader:null,visit:null,isl:null,parts:{},seq:0,log:[],ack:{},rq:null,sk:null,em:null,skn:0,emn:0,sendT:0,tick:0,noLead:0,invited:{},hq:[],hk:{},help:store.get('tb_help',true),open:store.get('tb_visits',true)};
const EMOTES=['👋','❤️','😂','👍','❗','🍲'];
const E36=(v,w)=>clamp(Math.round(v)||0,0,Math.pow(36,w)-1).toString(36).padStart(w,'0'),D36=(s,i,w)=>{const n=parseInt(s.substr(i,w),36);return isFinite(n)?n:0;};
const num=(v,a,b,d)=>typeof v==='number'&&isFinite(v)?clamp(v,a,b):d;
const MOBK=Object.keys(MOBS),MSTS=['move','tele','charge','lunge'],DECOK=Object.keys(DECO),CROPK=Object.keys(CROPS),SKK=Object.keys(SKILLS);
const live=o=>Date.now()-o.t<4500;
const mates=()=>{const a=[];if(CO.run)for(const o of CO.peers.values())if(o.inn===CO.run.id&&o.fs===CO.run.s&&live(o))a.push(o);return a;};
const mateUp=()=>mates().filter(o=>o.hp>0);
const coGuest=()=>!!CO.run&&!CO.lead&&scene==='dungeon';
const coBusy=()=>scene==='dungeon'&&!!CO.run&&mates().length>0;/* the world cannot pause while others are playing */
const homeId=()=>away()?LAND.isle:CO.visit||CO.id;/* everybody who travels to a wild island meets there */
const here=()=>[...CO.peers.values()].filter(o=>o.at===homeId());
const homeName=()=>{const o=CO.peers.get(CO.visit);return o?o.nm:'Friend';};
/* who a monster goes for: the nearest player who is still standing */
function coTarget(m){if(!CO.run)return P;let b=P.hp>0&&!dead?P:null,bd=b?dist(P,m):1e9;for(const o of mateUp()){const d=dist(o,m);if(d<bd){bd=d;b=o;}}return b||P;}
function coBossTarget(b){const dq=decoy(b);if(dq&&!b.atk)return dq;if(!CO.run)return P;const up=mateUp(),me=P.hp>0&&!dead;if(!b.atk&&b.tgA!==b.aid){b.tgA=b.aid;if(!coGuest()){const l=[...(me?[CO.id]:[]),...up.map(o=>o.id)];b.tg=l.length?pick(l):CO.id;}}
  if(b.tg===CO.id&&me)return P;return up.find(o=>o.id===b.tg)||(me?P:up[0]||P);}
function flowOf(q){if(q===P||!q.id)return D.flow;const now=time;if(!q.flow||now-q.flowT>0.35||q.flowS!==D.seed){q.flow=flowMap(Math.floor(q.x/T),Math.floor(q.y/T));q.flowT=now;q.flowS=D.seed;}return q.flow;}

/* ---------- the room ---------- */
async function coInit(){if(ON){CO.state='none';return;}/* on the website GRP hands over the room */try{const c=window.claude,room=c&&c.use?await c.use('room'):null;if(!room){CO.state='none';return;}
    CO.room=room;CO.state='on';const bad=()=>{CO.state='none';CO.room=null;CO.peers.clear();if(CO.visit)coLeaveVisit();updateTopbar();};
    room.onPeers(()=>{},bad);updateTopbar();}catch(e){CO.state='none';}}
function readPeers(){const list=CO.room.peers(),seen=new Set();for(const p of list){if(p.kind==='agent')continue;if(p.sameTab){CO.id=p.peer;continue;}const q=p.presence;if(!q||q.b===undefined)continue;seen.add(p.peer);let o=CO.peers.get(p.peer);
    if(!o){o={id:p.peer,x:0,y:0,tx:0,ty:0,fx:1,fy:0,r:14,hp:1,mh:1,walk:0,t:0,sc:'',at:'',nm:'Friend',skn:-1,emn:-1,lv:1,cls:'warrior',me:p.isMe};CO.peers.set(p.peer,o);}
    if(o.raw===q)continue;o.raw=q;o.t=Date.now();coParse(o,q);}
  for(const id of CO.peers.keys())if(!seen.has(id)){const o=CO.peers.get(id);CO.peers.delete(id);if(started&&o.greeted)toast(`${o.nm} went offline.`);updateTopbar();}}
function coParse(o,q){o.old=q.b!==BUILD;const I=q.i&&typeof q.i==='object'?q.i:{},k=JSON.stringify(I);
  if(k!==o.ik){o.ik=k;o.nm=cleanName(I.n)||'Friend';o.cls=CLASSES[I.c]?I.c:'warrior';o.lv=Math.round(num(I.l,1,999,1));o.wp=WEAPONS[I.w]?I.w:null;o.look=cleanLook(I.k);o.spr=heroSprites(o.look,ARMORS[I.a]?I.a:'straw');o.pal=palParse(I.z);mateParse(o,I.u);rareParse(o,I.r);o.mf=Math.round(num(I.f,1,999,1));o.open=I.o!==0;o.help=I.h!==0;updateTopbar();}
  const v=Array.isArray(q.p)?q.p:[],sc=['island','house','dungeon'][v[5]]||'island',x=num(v[0],0,9000,0),y=num(v[1],0,9000,0),jump=sc!==o.sc||o.at!==q.at||Math.hypot(x-o.tx,y-o.ty)>150;
  o.tx=x;o.ty=y;sitParse(o,q.j);fishParse(o,q.fi);{const v=typeof q.cs==='string'&&Object.hasOwn(MCAPE,q.cs)?q.cs:null;if(v&&o.cs!==v)o.csT=time;o.cs=v;}if(q.tr!==o.w0){o.w0=q.tr;o.w=tresParse(q.tr);}if(jump){o.x=x;o.y=y;}const a=num(v[2],-7,7,0);o.fx=Math.cos(a);o.fy=Math.sin(a);o.mv=!!v[3];o.sc=sc;o.sh=!!v[4];o.hp=num(v[6],0,99999,1);o.mh=num(v[7],1,99999,1);
  const at=typeof q.at==='string'?q.at:'';if(started&&at!==o.at&&at===CO.id&&!CO.visit){toast(`${o.nm} came to visit your island!`);SFX.portal();o.greeted=1;}o.at=at;o.want=Array.isArray(q.w)?q.w:null;
  const r=q.r;o.run=r&&typeof r==='object'&&typeof r.id==='string'?{id:r.id.slice(0,20),e:num(r.e,0,1e6,0),f:Math.round(num(r.f,1,999,1)),s:Math.round(num(r.s,1,2e9,1)),k:Math.round(num(r.k,1,MAXP,1))}:null;
  o.inn=Array.isArray(q.in)?String(q.in[0]).slice(0,20):null;o.fs=o.inn?q.in[1]:0;o.fl=o.inn?Math.round(num(q.in[2],1,999,1)):0;
  o.mb=q.m&&typeof q.m==='object'?q.m:null;o.ht=q.h&&typeof q.h==='object'?q.h:null;o.rq=q.q&&typeof q.q==='object'?q.q:null;o.il=q.l&&typeof q.l==='object'?q.l:null;
  o.hq=Array.isArray(q.t)?q.t:null;if(o.at===CO.id)coHelpHost(o);if(CO.visit===o.id&&q.u&&typeof q.u==='object'){const a=num(q.u[CO.id],0,1e9,0);CO.hq=CO.hq.filter(e=>e[0]>a);}
  {const y=Array.isArray(q.y)?q.y:[0,0];if(o.mln!==undefined&&y[0]!==o.mln)coMealFrom(o,y[1]);o.mln=y[0];const g=Array.isArray(q.g)?q.g:[0];if(o.pgn!==undefined&&g[0]!==o.pgn&&scene==='dungeon'&&coSame(o)&&D)addPing(num(g[1],0,D.w,0),num(g[2],0,D.h,0),o.nm);o.pgn=g[0];}
  if(Array.isArray(q.e)&&q.e[0]!==o.emn){if(o.emn!==-1&&EMOTES[q.e[1]]){o.emo=EMOTES[q.e[1]];o.emT=3.5;if(coSame(o))SFX.click();}o.emn=q.e[0];}else if(o.emn===-1)o.emn=0;
  if(Array.isArray(q.s)&&q.s[0]!==o.skn){if(o.skn!==-1&&coSame(o)&&scene==='dungeon'&&SKK[q.s[1]])friendSkill(o,SKK[q.s[1]],num(q.s[2],-7,7,0),num(q.s[3],0,9000,o.tx),num(q.s[4],0,9000,o.ty));o.skn=q.s[0];}else if(o.skn===-1)o.skn=0;}
const coSame=o=>scene==='dungeon'?!!CO.run&&o.inn===CO.run.id&&o.fs===CO.run.s:(scene==='island'||scene==='house')&&o.sc===scene&&o.at===homeId();
function coSend(){const sc={island:0,house:1,dungeon:2}[scene],busy=scene==='dungeon'&&mates().length>0;CO.tick=(CO.tick+1)%1e6;
  const d={b:BUILD,i:{n:myName(),c:S.cls||'warrior',l:S.level,w:S.weapon,a:S.armor,k:packLook(S.look),f:S.maxFloor,z:palCode(),u:mateCode(),r:rareCode(),o:CO.open?1:0,h:CO.help?1:0},p:[Math.round(P.x),Math.round(P.y),+Math.atan2(P.fy,P.fx).toFixed(2),P.moving||P.dashT>0?1:0,P.shieldT>0?1:0,sc,Math.max(0,Math.ceil(P.hp)),maxHp()],at:homeId(),w:CO.want||null,e:CO.em,s:CO.sk,
    in:CO.run?[CO.run.id,CO.run.s,CO.run.f]:null,r:CO.run&&CO.lead?CO.run:null,q:CO.rq,h:CO.log.length?{s:CO.run?CO.run.s:0,l:CO.log.slice(0,40)}:null,m:busy&&CO.lead&&D?coSnap():null,l:coChunk(),t:CO.visit&&CO.hq.length?CO.hq:null,u:Object.keys(CO.hk).length?CO.hk:null,y:CO.ml||null,j:sitCode(),fi:fishCode(),cs:CSHOW?CSHOW.k:0,tr:tresCode(),g:CO.pg||null,n:CO.run?CO.tick:Math.floor(time/2)};
  const j=JSON.stringify(d);if(j===CO.last)return;if(j.length>3900)d.l=null;CO.last=j;try{const r=CO.room.presence(d);if(r&&r.catch)r.catch(()=>{});}catch(e){}}

/* ---------- visiting an island ---------- */
function isleCode(){const pl=S.plots.map(p=>p.c?E36(CROPK.indexOf(p.c),1)+E36(plotReady(p)?9:Math.min(8,Math.floor(p.d/CROPS[p.c].secs*4)*2),1)+(p.big!==undefined?(p.big===gk(p.x,p.y)?2:3):p.w?1:0):'---').join('');
  return JSON.stringify([S.isle,S.st,0,0,S.mk?1:0,ownSea(),terrainEncode(S.isle)])+'|'+pl+'|'+S.deco.slice(0,4500).map(o=>E36(DECOK.indexOf(o.t),2)+E36(o.x,2)+E36(o.y,2)+E36((o.v||0)+36*(o.r||0)+144*((o.u||0)+(o.dk?3:0)),2)).join('')+'|'+roofCode()+'|'+cotCode()+'|'+showCode()+'|'+useCode();}
/* the roofs: one wall of every house that has its own, with colour, shape and covering */
function roofCode(){const l=[],seen=new Set();if(HM===S){findHouses();for(const h of HOUSES){const o=h.walls.find(w=>w.rc!==undefined);if(o&&!seen.has(o)){seen.add(o);l.push(E36(o.x,2)+E36(o.y,2)+E36(o.rc||0,1)+E36(o.rs||0,1)+E36(o.rm||0,1));}}}return l.slice(0,40).join('');}
const hashOf=s=>{let h=7;for(let i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))|0;return(h>>>0).toString(36);};
function coChunk(){const ask=[...CO.peers.values()].filter(o=>o.want&&o.want[0]===CO.id);if(!ask.length||!CO.open){CO.code=null;return null;}
  if(!CO.code||time-CO.codeT>2){const c=isleCode();CO.code=c;CO.codeV=hashOf(c);CO.codeT=time;}
  if(ask.every(o=>o.want[1]===CO.codeV))return{v:CO.codeV};const n=Math.ceil(CO.code.length/1300),i=Math.floor(time*5)%n;return{v:CO.codeV,i,n,d:CO.code.substr(i*1300,1300)};}
function coVisit(id){const o=CO.peers.get(id);if(!o)return;if(o.old){toast(`${o.nm} plays another version. Both reload the game and try again.`);return;}if(!o.open){toast(`${o.nm} is not taking visitors right now.`);return;}
  if(scene==='dungeon'){toast('Leave the Grotto first.');return;}if(buildMode)endBuild();CO.going=id;CO.want=[id,''];CO.parts={v:''};CO.goT=20;toast(`Sailing to ${o.nm}'s island...`);}
function coReceive(o,dt){const l=o.il;if(CO.going){CO.goT-=dt;if(CO.goT<=0){CO.going=null;CO.want=null;toast('No answer. Is the game open on their screen?');return;}}
  if(!l||typeof l.v!=='string')return;if(l.v!==CO.parts.v&&l.v!==CO.want[1])CO.parts={v:l.v,n:0,a:[]};if(typeof l.d!=='string'||l.v!==CO.parts.v||CO.parts.done)return;const n=Math.round(num(l.n,1,60,1));CO.parts.n=n;CO.parts.a[Math.round(num(l.i,0,59,0))]=l.d.slice(0,1400);
  for(let i=0;i<n;i++)if(CO.parts.a[i]===undefined)return;const h=isleFrom(CO.parts.a.slice(0,n).join(''),o);CO.parts.done=1;if(!h){return;}CO.want=[o.id,l.v];coShow(h,o);}
function isleFrom(c,o){try{const a=c.split('|'),q=JSON.parse(a[0]);if(!ISLES[q[0]])return null;const h={isle:q[0],st:{},mk:!!q[4],deco:[],name:o.nm,sea:Math.round(num(q[5],0,3,1)),terrainByIsland:{[q[0]]:terrainDecode(q[6]||'')}};
    for(const k in ST){const p=q[1]&&q[1][k];if(Array.isArray(p)){const r=Math.round(num(p[2],0,3,0)),d=sdim(k,r);h.st[k]=[Math.round(num(p[0],0,IW-d.w,1)),Math.round(num(p[1],0,IH-d.h,1))];if(r)h.st[k].push(r);}else h.st[k]=ST[k].store?null:ISLES[h.isle].st[k].slice();}
    for(let i=0;i+8<=a[2].length;i+=8){const t=DECOK[D36(a[2],i,2)],x=D36(a[2],i+2,2),y=D36(a[2],i+4,2),vr=D36(a[2],i+6,2),v=vr%36,r=Math.floor(vr/36)&3,xt=Math.floor(vr/144);if(t&&t!=='rodrack'&&x<IW&&y<IH){const o={t,x,y};if(v&&okCol(t,v))o.v=v;if(r)o.r=r;if(DECO[t].g&&xt%3)o.u=xt%3;if(xt>2)o.dk=1;h.deco.push(o);}}
    for(let i=0;a[3]&&i+7<=a[3].length;i+=7){const x=D36(a[3],i,2),y=D36(a[3],i+2,2),w=h.deco.find(q=>isKit(q)&&q.x===x&&q.y===y);if(w){w.rc=D36(a[3],i+4,1)%ROOFC.length;w.rs=D36(a[3],i+5,1)%ROOFS_.length;w.rm=D36(a[3],i+6,1)%ROOFM.length;}}
    /* what grows in the beds, in the same order */
    h.deco.filter(p=>p.t==='soil').forEach((p,i)=>{const s=a[1].substr(i*3,3),id=s[0]&&s[0]!=='-'?CROPK[parseInt(s[0],36)]:null;if(!id)return;Object.assign(p,{c:id,d:s[1]==='9'?CROPS[id].secs:CROPS[id].secs*(parseInt(s[1],36)||0)/8,w:s[2]==='1',seen:1});if(s[2]==='2')p.big=gk(p.x,p.y);});
    cotFrom(h,a[4],a[5]);useFrom(h,a[6]);
    for(const p of h.deco.filter(p=>p.big!==undefined))for(const q of h.deco)if(q.t==='soil'&&q.c===p.c&&(q.x===p.x||q.x===p.x+1)&&(q.y===p.y||q.y===p.y+1))q.big=p.big;
    return h;}catch(e){return null;}}
function coShow(h,o){const first=CO.visit!==o.id;if(first)CO.hq=[];else for(const q of CO.hq)helpLocal(h,q[1],q[2]);CO.visit=o.id;CO.going=null;if(scene==='dungeon'){CO.isl=h;return;}if(first&&scene!=='island')goIsland();setHome(h);if(first){closePanel();goIsland({x:island.pier.x,y:island.pier.y-34});SFX.portal();showBanner(`${o.nm.toUpperCase()}'S ISLAND`,'You are visiting. Shop, cook, forge and dive as usual.','#90e0ef');}else if(scene==='island')pushAllOut();updateTopbar();}
/* who travels on to a wild island is no guest any more: news from the island they came from must not pull them back */
function coAshore(){CO.visit=CO.want=CO.going=CO.isl=null;CO.hq=[];}
function coLeaveVisit(msg){CO.visit=null;CO.hq=[];CO.want=null;CO.going=null;CO.isl=null;setHome(S);if(scene!=='dungeon')goIsland();updateTopbar();if(msg)toast(msg);}

/* ---------- the Grotto together ---------- */
/* every way into a floor goes through here */
function coEnter(n){if(!CO.room){enterFloor(n);return;}const deep=scene==='dungeon'&&CO.run;
  if(deep&&!CO.lead&&mates().length){CO.rq={f:n,s:CO.run.s};toast('Going down together...');return;}
  const k=Math.min(MAXP,1+(deep?mates():here().filter(o=>o.sc!=='dungeon')).length);
  CO.run={id:deep?CO.run.id:Math.random().toString(36).slice(2,10),e:deep?CO.run.e+1:1,f:n,s:1+Math.floor(Math.random()*1.9e9),k};CO.lead=true;CO.leader=null;coFloor();}
function coFloor(){const r=CO.run;CO.log=[];CO.ack={};CO.rq=null;CO.pend={};CO.fresh=true;CO.noLead=0;if(paused)closePanel();if(P.hp<=0){P.hp=Math.round(maxHp()*0.4);}P.down=0;enterFloor(r.f,r.s,r.k);coScale();
  if(mates().length||!CO.lead){P.x+=rnd(-16,16);P.y+=rnd(-10,16);if(D.walls)collideWalls(P);}}
function coJoin(id){const o=CO.peers.get(id);if(!o||!o.inn)return;if(o.old){toast('You play different versions. Both reload the game and try again.');return;}const l=[...CO.peers.values()].find(q=>q.run&&q.run.id===o.inn);if(!l){toast('That dive is just ending. Try again.');return;}
  if([...CO.peers.values()].filter(q=>q.inn===o.inn).length>=MAXP){toast(`That group is full (${MAXP} players).`);return;}if(buildMode)endBuild(true);CO.run=Object.assign({},l.run);CO.lead=false;CO.leader=l;coFloor();}
function coLeave(){CO.run=null;CO.lead=false;CO.leader=null;CO.log=[];CO.rq=null;P.down=0;if(CO.isl){const h=CO.isl;CO.isl=null;setHome(h);}}
/* more players: tougher monsters. Follows the group when somebody joins or leaves */
const coHpK=p=>1+0.6*(p-1),coDmgK=p=>1+0.12*(p-1);
function coScale(){if(!D||!CO.run)return;const p=Math.min(MAXP,1+mates().length);if(D.party===p&&D.scaled===D.mobs.length)return;D.party=p;D.scaled=D.mobs.length;
  for(const m of D.mobs){if(!m.max0){m.max0=m.max;m.dmg0=m.dmg;}const f=m.hp/m.max;m.max=m.max0*coHpK(p);m.hp=f*m.max;m.dmg=Math.round(m.dmg0*coDmgK(p));}
  const b=D.boss;if(b){if(!b.max0){b.max0=b.max;b.dm0=b.dm;}const f=b.hp/b.max;b.max=Math.round(b.max0*(1+0.8*(p-1)));b.hp=f*b.max;b.dm=b.dm0*coDmgK(p);}}
/* the leader's picture of the floor */
function coSnap(){const m=D.mobs.map(m=>E36(m.x,3)+E36(m.y,3)+E36(m.hp>0?Math.max(1,m.hp/m.max*1295):0,2)+E36(Math.max(0,MSTS.indexOf(m.st)),1)+E36(clamp(m.stT,0,60)*20,2)+E36((m.aggro?1:0)+(m.stun>0?2:0)+4*stBits(m),3)+E36(MOBK.indexOf(m.t),1)+E36(m.gen||0,1)+E36(rankCode(m),2)).join('');
  const b=D.boss,a=b&&b.atk;return{s:CO.run.s,c:D.cleared?1:0,kc:D.kc||0,a:CO.ack,m,b:b?{l:b.alive?1:0,x:Math.round(b.x),y:Math.round(b.y),h:+(b.hp/b.max).toFixed(4),m:b.max0||b.max,i:b.aid||0,a:a?trimAtk(a):null,s:b.stance?[SKK.indexOf(b.stance.skill),+b.stance.t.toFixed(1)]:null,g:+(b.ang||0).toFixed(2),t:b.tg||'',n:b.learned.map(s=>SKK.indexOf(s)),x2:Math.round(b.tx||0),y2:Math.round(b.ty||0),w:D.bossIntro>0?1:0,k:[+((b.brk||0)/b.max).toFixed(3),+Math.max(0,b.stag||0).toFixed(1),stBits(b)],u:titanSnap(b),z:D.braz?D.braz.map(z=>+z.t.toFixed(1)):0}:null,v:CO.ev||null};}
const trimAtk=a=>JSON.parse(JSON.stringify(a,(k,v)=>k==='id'?undefined:typeof v==='number'?+v.toFixed(2):v));
const ATKS=['toll','walk','charge','ring','slam','wave','spout','lunge','summon','bite','beam','ink'];
function cleanAtk(a){if(!a||typeof a!=='object'||!ATKS.includes(a.type))return null;const o={type:a.type};for(const k of ['t','T','dx','dy','x','y','r','gap','ang','shot'])if(a[k]!==undefined)o[k]=num(a[k],-3000,3000,0);for(const k of ['left','fan','again','lock'])if(a[k])o[k]=true;if(['tele','go','dark'].includes(a.phase))o.phase=a.phase;
  if(a.type==='spout')o.spots=(Array.isArray(a.spots)?a.spots:[]).slice(0,6).map(s=>({delay:num(s.delay,-9,9,0),t:0.8,T:0.8,r:num(s.r,10,120,62),x:0,y:0,on:false,done:false}));return o;}
/* a hit by someone who is not the leader: shown at once, and reported until the leader has counted it */
const ELK=Object.keys(ELS);
function coHit(t,d,flag,el){if(!coGuest())return;const i=t===D.boss?-1:D.mobs.indexOf(t);if(i<-1||(i===-1&&t!==D.boss))return;CO.log.push([++CO.seq,i,Math.ceil(d),flag||0,el?ELK.indexOf(el)+1:0]);if(CO.log.length>150)CO.log.shift();}
function coApplyHits(o){const h=o.ht;if(!h||h.s!==CO.run.s||!Array.isArray(h.l))return;for(const q of h.l.slice(0,60)){if(!Array.isArray(q))continue;const n=num(q[0],0,1e9,0);if(n<=(CO.ack[o.id]||0))continue;CO.ack[o.id]=n;const d=num(q[2],0,20000,0),fl=num(q[3],0,9,0),el=ELK[num(q[4],0,ELK.length,0)-1]||null;
    if(q[1]===-1){const b=D.boss;if(!b||!b.alive)continue;if(fl===9){b.stance=null;continue;}if(fl===3){b.mark=8;continue;}if(fl===4){D.gongs?gongHit(Math.round(d)?1:0):lightBraz(Math.round(d)?1:0);continue;}if(!fighting)continue;if(fl===6){HITBY=o.nm;guardHit(b,d);HITBY=null;continue;}b.hp=Math.max(b.hp-d,phaseGate(b));b.hurtT=0.1;if(b.hp<=0){bossDefeated(b);return;}headHit(b,d);HITBY=o.nm;applyEl(b,el,d);HITBY=null;if(!D.boss.alive)return;continue;}
    const m=D.mobs[q[1]];if(!m||m.hp<=0)continue;if(fl===3)m.mark=8;else if(fl===4){if(m.st==='tele'||m.st==='wind'||m.st==='aim'){m.st='move';m.stT=1.2;}}else if(fl){m.stun=Math.max(m.stun||0,fl===2?2:1.3);}if(!d)continue;m.hp-=d;m.hurtT=0.1;m.aggro=true;if(m.t!=='golem'){const k=Math.max(1,dist(o,m));shove(m,(m.x-o.x)/k*16,(m.y-o.y)/k*16);}if(m.hp<=0)mobDie(m);else{HITBY=o.nm;applyEl(m,el,d);HITBY=null;}}}
const stBits=t=>(t.burn>0?1:0)+(t.soak>0?2:0)+(t.chill>0?4:0)+(t.mark>0?8:0)+(t.zap>0?16:0)+(t.wnd>0?32:0)+(t.grit>0?64:0)+(t.tox>0?128:0)+(t.hex>0?256:0),setBits=(t,f)=>{if(f&1)t.burn=Math.max(t.burn||0,0.4);else t.burn=0;if(f&2)t.soak=Math.max(t.soak||0,0.4);else t.soak=0;if(f&4)t.chill=Math.max(t.chill||0,0.4);else t.chill=0;if(f&8)t.mark=Math.max(t.mark||0,0.4);else if(!(t.markL>time))t.mark=0;t.zap=f&16?Math.max(t.zap||0,0.4):0;t.wnd=f&32?Math.max(t.wnd||0,0.4):0;t.grit=f&64?Math.max(t.grit||0,0.4):0;t.tox=f&128?Math.max(t.tox||0,0.4):0;t.hex=f&256?Math.max(t.hex||0,0.4):0;};
function coApply(o){const q=o.mb;if(!q||q.s!==CO.run.s||q===CO.lastM)return;CO.lastM=q;const first=CO.fresh;CO.fresh=false;if(Array.isArray(q.v)&&q.v[0]!==CO.evs){if(!first&&COMBOS[q.v[1]]){const a=cleanName(q.v[4]),c=cleanName(q.v[5]);popText(num(q.v[2],0,D.w,0),num(q.v[3],0,D.h,0)-18,COMBOS[q.v[1]]+(a&&c?` ${a} + ${c}`:''),COMBOC[q.v[1]],1);}CO.evs=q.v[0];}
  const ak=q.a&&num(q.a[CO.id],0,1e9,0)||0;CO.log=CO.log.filter(e=>e[0]>ak);const pend={};for(const e of CO.log)pend[e[1]]=(pend[e[1]]||0)+e[2];coScale();
  const s=typeof q.m==='string'?q.m:'',n=Math.min(60,Math.floor(s.length/18));
  for(let i=0;i<n;i++){const k=i*18,x=D36(s,k,3),y=D36(s,k+3,3),f=D36(s,k+6,2)/1295,st=MSTS[D36(s,k+8,1)]||'move',stT=D36(s,k+9,2)/20,fl=D36(s,k+11,3),ty=MOBK[D36(s,k+14,1)]||'slime',gen=D36(s,k+15,1),rc=D36(s,k+16,2);let m=D.mobs[i];
    /* somebody new stands in this place, or it turned out to be a rare one */if(m&&((m.gen||0)!==gen||rankCode(m)!==rc||m.t!==ty)&&f>0){m=rankFrom(freshMob(ty,clamp(x,60,D.w-60),clamp(y,60,D.h-60)),rc);m.gen=gen;D.mobs[i]=m;pend[i]=0;D.scaled=-1;coScale();}
    if(!m){m=rankFrom(freshMob(ty,clamp(x,60,D.w-60),clamp(y,60,D.h-60)),rc);m.gen=gen;m.aggro=true;D.mobs[i]=m;coScale();emit(m.x,m.y,14,['#4cc9f0','#ffffff'],160,0.5,3);}
    if(f<=0){if(first)m.died=true;if(m.hp>0||!m.died){m.hp=0;if(!m.died)mobDie(m);}continue;}
    m.hp=f*m.max-(pend[i]||0);if(m.hp<=0){m.hp=0;if(!m.died)mobDie(m);continue;}
    const e=Math.hypot(x-m.x,y-m.y),w=first||e>130?1:e>50?0.45:0.22;m.x+=(x-m.x)*w;m.y+=(y-m.y)*w;m.aggro=!!(fl&1);if(first)m.open=m.aggro?1:0;if(fl&2)m.stun=Math.max(m.stun||0,0.25);setBits(m,fl>>2);
    if(st!==m.st){/* let the monster make this step itself, so it also throws, aims and sounds */if(!first&&!(m.stun>0)){m.stT=0;updateMob(m,0);}m.st=st;}m.stT=stT;}
  D.kc=Math.max(first?0:D.kc||0,num(q.kc,0,9999,0));if(!D.boss&&q.c&&!D.cleared){D.cleared=true;SFX.portal();}
  const b=D.boss,B=q.b;if(b&&B&&typeof B==='object'&&b.alive){if(!B.l){if(first){b.alive=false;D.cleared=true;fighting=false;D.bossIntro=0;}else bossDefeated(b);return;}
    const mx=num(B.m,1,1e7,b.max0);if(mx!==b.max0){b.max0=mx;D.party=0;coScale();}b.hp=Math.max(1,num(B.h,0,1,1)*b.max-(pend[-1]||0));b.tg=typeof B.t==='string'?B.t:'';
    const x=num(B.x,0,D.w,b.x),y=num(B.y,0,D.h,b.y),e=Math.hypot(x-b.x,y-b.y),w=first||e>170?1:0.25;b.x+=(x-b.x)*w;b.y+=(y-b.y)*w;if(b.kind==='serpent'){b.ang+=angDiff(num(B.g,-1e4,1e4,b.ang),b.ang)*0.35;b.tx=num(B.x2,0,D.w,b.tx);b.ty=num(B.y2,0,D.h,b.ty);b.tT=9;}
    b.learned=(Array.isArray(B.n)?B.n:[]).map(i=>SKK[i]).filter(Boolean).slice(0,2);if(!B.w&&D.bossIntro>0){D.bossIntro=0;startFight(b);}
    if(Array.isArray(B.s)&&SKK[B.s[0]]&&!CO.log.some(e=>e[3]===9)){if(!b.stance)bossSay(b,BOSSLINES[b.kind].stance(SK[SKK[B.s[0]]].name));b.stance={skill:SKK[B.s[0]],t:num(B.s[1],0,3,1)};}else b.stance=null;
    titanTake(b,B.u);if(Array.isArray(B.k)){b.brk=num(B.k[0],0,1,0)*b.max;const g=num(B.k[1],0,9,0);if(g>0&&!(b.stag>0)){b.stag=g;b.atk=null;b.stance=null;if(b.kind!=='titan')comboTxt(b,g>2?'GUARD BROKEN!':'DAZED!','#ffd166');SFX.breakit();}else b.stag=g;setBits(b,num(B.k[2],0,511,0));}
    if(D.braz&&Array.isArray(B.z))D.braz.forEach((z,i)=>{const t=num(B.z[i],0,BURN,0);if(t>0&&!(z.t>0))lightBraz(i);if(t>0)z.t=t;});
    const id=num(B.i,0,1e9,0);if(id!==b.gid){b.gid=id;const a=cleanAtk(B.a);if(a&&!(b.atk&&b.atk.type===a.type&&a.again))b.atk=a;else if(!a)b.atk=null;}}}
/* called every frame */
function coTick(dt){if(!CO.room)return;readPeers();helpNews();for(const o of CO.peers.values()){const k=Math.min(1,dt*13),dx=o.tx-o.x,dy=o.ty-o.y;o.x+=dx*k;o.y+=dy*k;if(o.mv)o.walk+=Math.hypot(dx,dy)*k+dt*60;if(o.emT>0)o.emT-=dt;}palPeers(dt);mateTick(dt);
  if(started){
    if(CO.want){const o=CO.peers.get(CO.want[0]);if(!o||(CO.visit&&!o.open)){const n=o?`${o.nm} closed the island to visitors.`:'Your friend went offline. You sailed back home.';if(CO.visit){if(scene==='dungeon'){CO.isl=null;CO.visit=null;CO.want=null;HM=S;setHome(S);}else coLeaveVisit(n);}else{CO.want=null;CO.going=null;}}else coReceive(o,dt);}
    if(CO.run)coRun(dt);else coInvite();}
  CO.sendT-=dt;if(CO.sendT<=0){CO.sendT=coBusy()?0.09:CO.peers.size?0.12:0.6;coSend();}}
function coRun(dt){if(scene!=='dungeon'||!D){coLeave();return;}
  let best=null;for(const o of CO.peers.values())if(o.run&&o.run.id===CO.run.id&&live(o)&&(!best||o.run.e>best.run.e||(o.run.e===best.run.e&&o.id<best.id)))best=o;
  if(best&&CO.lead&&(best.run.e>CO.run.e||(best.run.e===CO.run.e&&best.id<CO.id))){CO.lead=false;}
  if(!CO.lead){
    if(best){CO.noLead=0;CO.leader=best;if(best.run.s!==CO.run.s){if(dead)return;CO.run=Object.assign({},best.run);coFloor();showBanner(flName(CO.run.f),`${best.nm} leads the way`,`rgb(${D.th.acc})`);return;}CO.run.e=best.run.e;coApply(best);}
    else{CO.noLead+=dt;const ids=[CO.id,...mates().map(o=>o.id)].sort();if(CO.noLead>0.6+ids.indexOf(CO.id)*0.8){CO.lead=true;/* alone because the own line is down: whoever still has the group stays its leader */CO.run.e+=CO.room.up===false?-0.5:1;CO.log=[];CO.ack={};if(D.boss&&D.boss.alive){D.boss.aid=(D.boss.gid||0)+1;D.boss.atkT=1.5;}}}
  }else{for(const o of mates()){coApplyHits(o);if(o.rq&&o.rq.s===CO.run.s&&o.rq.f===D.floor+1&&D.cleared){coEnter(D.floor+1);return;}}
    const b=D.boss;if(b&&b.atk&&!b.atk.id){b.aid=(b.aid||0)+1;b.atk.id=b.aid;}}
  coScale();
  if(P.down>0){P.healT=0;if(P.hp>0){P.down=0;return;}const up=mateUp();P.dnT+=dt;if(!up.length){if(P.dnT>1){P.down=0;die(P.lastHitBy);}}else{P.helped=up.some(o=>dist(o,P)<62);P.down-=dt*(P.helped?3:1);if(P.down<=0){P.down=0;P.hp=Math.round(maxHp()*0.4);P.inv=2;SFX.level();popText(P.x,P.y-40,'BACK UP!','#95d5b2',1);emit(P.x,P.y-10,24,['#95d5b2','#ffffff'],180,0.7,4);}}}}
/* instead of losing: wait for a teammate */
function coDown(src){if(!coBusy()||!mateUp().length||P.down>0)return P.down>0;P.down=10;P.dnT=0;P.hp=0;P.lastHitBy=src;P.moving=false;SFX.die();S.stats.deaths++;toast('You are down! A teammate next to you gets you up faster.');return true;}
/* a friend on the same island goes in: ask to come along */
function coInvite(){for(const o of CO.peers.values()){if(!o.inn||o.old||CO.invited[o.inn]||o.at!==homeId())continue;if(scene!=='island'||dead||FISHING||buildMode||paused)continue;CO.invited[o.inn]=1;const id=o.id;openPanel('Dive together?',b=>{note(b,`<b>${esc(o.nm)}</b> went down to <b>${flName(o.fl)}</b>. Come along? Monsters get tougher with every player, and everyone gets their own loot.`);const r=el('div','actions');const n=el('button','btn ghost','Not now');n.onclick=closePanel;const y=el('button','btn big','⚔️ Join');y.style.flex='1';y.onclick=()=>{closePanel();coJoin(id);};r.appendChild(n);r.appendChild(y);b.appendChild(r);});return;}}

/* ---------- drawing the others ---------- */
function coSkill(s,a){if(CO.room)CO.sk=[++CO.skn,SKK.indexOf(s),+a.toFixed(2),Math.round(P.x),Math.round(P.y)];}
function friendSkill(o,s,a,x,y){const w=o.wp?WEAPONS[o.wp]:WEAPONS[S.weapon],col=w.col,sh=(da,v,q)=>proj.push(Object.assign({x:x+Math.cos(a+da)*16,y:y-8+Math.sin(a+da)*16,vx:Math.cos(a+da)*v,vy:Math.sin(a+da)*v,from:'f',r:7,life:0.85,col},q));
  const cl=dist(P,{x,y})<230&&P.hp>0;
  if(s==='slash')fx.push({type:'arc',x,y:y-8,a,t:0.16,col,k:1.1});else if(s==='whirl')fx.push({type:'spin',x,y:y-8,r:95,t:0.32,col});else if(s==='bolt')sh(0,440,{look:'bolt'});else if(s==='orb')sh(0,250,{look:'orb',r:13,life:1.1,boom:78});
  else if(s==='arrow')sh(0,600,{look:'arrow',life:0.8});else if(s==='volley')for(let i=-2;i<=2;i++)sh(i*0.16,600,{look:'arrow',life:0.8});else if(s==='cleave')sh(0,430,{look:'cleave',life:1.1,thru:1});else if(s==='gale')sh(0,760,{look:'gale',life:0.9,col:'#ffe066',thru:1});
  else if(s==='blink'){o.x=o.tx=x;o.y=o.ty=y;boom(x,y,84,'199,125,255');emit(x,y-12,16,['#e0aaff','#ffffff'],200,0.5,4);}else if(s==='quake'){boom(x,y,140,'251,133,0');addShake(5);}else if(s==='wave')fx.push({type:'wave',x,y:y-8,a,t:0.4});
  else if(s==='warcry'){fx.push({type:'ring',x,y,t:0.35,col:'255,93,115'});popText(x,y-40,'WAR CRY!','#ff5d73');if(cl){P.cryT=8;P.cryK=1.3;}}else if(s==='storm')boom(x,y,200,'255,224,102');else if(s==='rain'||s==='breeze'){emit(x,y-14,18,['#95d5b2','#ffffff'],140,0.8,3,-60);if(cl){if(s==='rain')P.healT=3;else{P.windT=6;P.hp=Math.min(maxHp(),P.hp+20);}}}
  else if(['ember','shard','inkd','venom'].includes(s))sh(0,460,{look:s});else if(s==='gust')sh(0,520,{look:s,r:14,life:0.55,thru:1});else if(s==='rock')sh(0,470,{look:s,r:12,boom:74});else if(s==='reap')fx.push({type:'spin',x,y:y-8,r:100,t:0.36,col:'#a883f0'});else if(s==='cyclone')zone({type:'cyc',x:x+Math.cos(a)*50,y:y+Math.sin(a)*50,vx:Math.cos(a)*105,vy:Math.sin(a)*105,r:92,t:2.6,fr:1});else if(s==='spikes'){for(let k=1;k<=3;k++)zone({type:'rockup',x:x+Math.cos(a)*62*k,y:y+Math.sin(a)*62*k,r:20,t:0.4+k*0.1,fr:1});}else if(s==='shells')for(const o of [-0.13,0,0.13])sh(o,680,{look:s,r:5,life:0.55});else if(s==='jet')fx.push({type:'jet',x,y:y-8,a,r:200,t:0.2});else if(s==='spark'){const e=targets().filter(t=>!t.node&&Math.hypot(t.x-x,t.y-y)<270).sort((p,q)=>Math.hypot(p.x-x,p.y-y)-Math.hypot(q.x-x,q.y-y))[0];fx.push({type:'arcline',x,y:y-10,x2:e?e.x:x+Math.cos(a)*90,y2:e?e.y-8:y-10+Math.sin(a)*90,t:0.18});}
  else if(['pool','geyser','boil','snare','umbra','miasma','vial'].includes(s))friendZone(s,x,y,a);else if(s==='lamp')zone({type:'lamp',x:x+Math.cos(a)*30,y:y+Math.sin(a)*30,r:230,t:10,fr:1});else if(s==='buoy')zone({type:'buoy',x:x+Math.cos(a)*50,y:y+Math.sin(a)*50,r:300,t:5,fr:1});
  else if(s==='fring')boom(x,y,140,'191,233,255');else if(s==='leap'||s==='parry')boom(x,y,104,'251,133,0');else if(s==='spin'||s==='heavy')fx.push({type:'spin',x,y:y-8,r:100,t:0.36,col});else if(s==='bash')fx.push({type:'arc',x,y:y-8,a,t:0.16,col,k:1.25});
  else if(s==='bubble'){emit(x,y-10,18,['#bde0fe','#ffffff'],150,0.6,3);if(cl){P.bub=Math.max(P.bub||0,40+o.lv*2);P.bubT=12;}}else if(s==='anchor')sh(0,640,{look:'anchor',life:0.5});else if(s==='net')sh(0,420,{look:'net',boom:92});else if(s==='nova')sh(0,300,{look:'orb',r:18,life:1.2,boom:112});else if(s==='hop')for(const d of [-0.18,0,0.18])sh(d,600,{look:'arrow',life:0.8});else if(s==='longs')sh(0,900,{look:'gale',life:0.8,col:'#ffd166',thru:1});
  else if(s==='trap')D.zones.push({type:'trap',x,y:y+4,r:62,t:8,arm:0.4,fr:1});else if(s==='arain')D.zones.push({type:'arain',x:x+Math.cos(a)*150,y:y+Math.sin(a)*150,r:88,t:2.1,tick:9,fr:1});}
function friendZone(s,x,y,a){const e=targets().filter(t=>!t.node&&Math.hypot(t.x-x,t.y-y)<340).sort((p,q)=>Math.hypot(p.x-x,p.y-y)-Math.hypot(q.x-x,q.y-y))[0],q=e||{x:x+Math.cos(a)*130,y:y+Math.sin(a)*130};zone({type:{umbra:'pool',miasma:'mias',vial:'mias'}[s]||s,sk:s,x:q.x,y:q.y,r:{pool:130,umbra:130,geyser:74,boil:84,snare:86,miasma:92,vial:82}[s],t:{pool:1.7,umbra:1.7,geyser:0.55,boil:4,snare:2,miasma:5,vial:5}[s],fr:1});}
function friendProj(p){if(p.thru?false:targets().some(t=>dist(p,t)<p.r+t.r))p.life=0;if(solidAt(p.x,p.y,3))p.life=0;if(p.life<=0){if(p.boom)boom(p.x,p.y,p.boom,'76,201,240');else emit(p.x,p.y,4,p.col,90,0.3,3);}}
function coEnts(ents){if(!CO.room)return;for(const o of CO.peers.values())if(o.spr&&coSame(o)&&inSpot(o.x,o.y)&&(scene!=='dungeon'||live(o)))ents.push({y:o.st?sitY(o.st):o.y,d:()=>drawMate(o)});}
function drawMate(o){if(o.cs&&time-o.csT<2.4)capeSign(o.x,o.y,o.cs,2.4-(time-o.csT));if(o.fi&&scene==='island'){mateFish(o);if(o.emT>0)label(o.emo,o.x,o.y-104,24,'#fff');return;}if(o.st&&scene!=='dungeon'){sitDraw(o.spr,o.st);nameTag(heartName(o),o.st.x,o.st.b+17,'#ffe9a8',2);if(o.emT>0)label(o.emo,o.st.x,o.st.b-92-Math.sin(time*6)*3,24,'#fff');return;}const l=o.fx<0,fr=o.mv?beat(4,10):beat(2,1.6,1)?5:4,img=sprOf(o.spr,o,fr),down=scene==='dungeon'&&o.hp<=0;shadow(o.x,o.y+5,15,5);
  if(down){drawLying(o.spr.r[4],o.x,o.y,l?-1:1);label('HELP!',o.x,o.y-30,12,'#ff8fab','center',800);}
  else{const w=o.wp&&WEAPONS[o.wp],rest=w&&w.hands===2,arm=()=>{if(w&&w.look)drawClassWeapon(w,o.x+(l?-1:1)*(rest?18:14),o.y-17,l?-1:1,0);};if(rest)arm();putSpr(img,o.x,o.y+9);if(!rest)arm();if(o.sh){cx.strokeStyle='rgba(255,143,171,0.7)';cx.lineWidth=3;cx.beginPath();cx.arc(o.x,o.y-26,40,0,7);cx.stroke();}}
  nameTag(heartName(o),o.x,o.y+17,'#ffe9a8',2);if(o.emT>0){label(o.emo,o.x,o.y-88-Math.sin(time*6)*3,24,'#fff');}}
function drawSelfCo(){if(CO.emT>0){CO.emT-=0.016;label(EMOTES[CO.em[1]],P.x,P.y-88-Math.sin(time*6)*3,24,'#fff');}if(P.down>0){label(`${Math.ceil(P.down/(P.helped?3:1))}`,P.x,P.y-34,22,'#ffd166','center',900);}}
/* health of your teammates */
function drawParty(x,y){if(!CO.run||scene!=='dungeon')return;let i=0;for(const o of mates()){const Y=y+i*25;rrg(cx,x,Y,122,22,8);cx.fillStyle='rgba(61,36,16,0.8)';cx.fill();label(`${CLASSES[o.cls].e} ${o.nm}`,x+7,Y+10,10,'#fff','left',800);rrg(cx,x+7,Y+14,108,4,2);cx.fillStyle='rgba(0,0,0,0.5)';cx.fill();if(o.hp>0){rrg(cx,x+7,Y+14,108*clamp(o.hp/o.mh,0,1),4,2);cx.fillStyle='#ff7f9c';cx.fill();}else label('down',x+116,Y+10,10,'#ff8fab','right',800);i++;}}

/* ---------- friends panel ---------- */
function coEmote(i){CO.em=[++CO.emn,i];CO.emT=3.5;SFX.click();}
function openFriends(){openPanel('Friends',b=>{
  mateRow(b,1);
  if(GRP&&!grpPanel(b)){if(GRP.code)grpLeave(b);return;}
  if(!CO.room){note(b,CO.state==='wait'?'Connecting... this can take a moment.':'<b>Playing together works in the online version.</b> Open the game from its claude.ai link while signed in, and have your friends open the same link. In this copy you play solo, and everything else works as usual.');return;}
  const L=[...CO.peers.values()];if(CO.visit){const r=row(b,{icon:'🏝️',title:`You are visiting ${esc(homeName())}`,sub:'Your own island is safe and waits for you.',btns:[{l:'Go home',f:()=>{closePanel();coLeaveVisit('Home again!');},off:scene==='dungeon'}]});r.classList.add('hot');}
  if(L.length){const g=el('div','chips');EMOTES.forEach((e,i)=>{const q=el('button','chip',e);q.style.fontSize='22px';q.onclick=()=>{coEmote(i);closePanel();};g.appendChild(q);});b.appendChild(g);b.appendChild(el('div','sh','Online now'));}
  else note(b,GRP?'Nobody else is online right now. Friends show up here as soon as they play too.':'Nobody else is online right now. Friends show up here as soon as they open the game from the same link. The owner of the game invites them here:');if(!GRP){const r=el('div','actions');r.innerHTML='<claude-share></claude-share>';b.appendChild(r);}
  for(const o of L){const bt=[],same=CO.run&&o.inn===CO.run.id;if(o.inn&&!same&&scene!=='dungeon')bt.push({l:`Join ${flName(o.fl)}`,f:()=>{closePanel();coJoin(o.id);}});if(scene!=='dungeon'&&CO.visit!==o.id&&!o.inn)bt.push({l:'Visit',cls:'alt',off:o.open?'':'Closed now',f:()=>{closePanel();coVisit(o.id);}});
    bt.push(...vowBtn(o));const w=o.inn?`Fighting, ${flName(o.fl)}`:o.at&&ISLES[o.at]&&ISLES[o.at].wild?`${o.at==='lost'?'On':'In the'} ${ISLES[o.at].n}`:o.at===o.id||!o.at?(o.sc==='house'?'At home, inside':'On their own island'):o.at===CO.id?'Visiting you':'Visiting a friend';row(b,{icon:CLASSES[o.cls].e,title:`${esc(o.nm)}${o.mu?' ❤️':''}${o.me?' (your other device)':''}`,sub:`${CLASSES[o.cls].n} · Level ${o.lv} · ${w}${o.open?'':' · no visitors'}${o.old?' · needs to reload the game':''}${tresLine(o.w)}`,btns:bt});}
  mateRow(b);b.appendChild(el('div','sh','Your island'));row(b,{icon:CO.open?'🔓':'🔒',title:CO.open?'Friends may visit':'Closed to visitors',sub:'Visitors can look around, shop, cook and dive. They cannot move or take anything.',btns:[{l:CO.open?'Close':'Open',cls:'alt',f:()=>{CO.open=!CO.open;store.set('tb_visits',CO.open);openFriends();}}]});
  row(b,{icon:'🤝',title:CO.help?'Friends may help on your farm':'Only you work on your farm',sub:'A visitor can water and harvest. Everything they pick goes into your bag.',btns:[{l:CO.help?'Turn off':'Turn on',cls:'alt',f:()=>{CO.help=!CO.help;store.set('tb_help',CO.help);openFriends();}}]});
  note(b,`Go into the Grotto while a friend is on the same island and they are asked to join, up to ${MAXP} players. Cook in the kitchen while friends are on the island and everyone gets the bonus. Tap the map in the Grotto to show your group a spot. Monsters get more health and hit harder with each player. If you go down, you get back up as long as a teammate stands.`);if(GRP)grpLeave(b);},openFriends);}
