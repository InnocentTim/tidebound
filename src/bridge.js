/* ================= BRIDGE: bridges that reach from bank to bank, and stairs that meet what they lead to =================
   A bridge tile looks at its neighbours: it knows which way it runs, where it ends (there it gets steps) and which sides are open (there it gets a handrail). */
Object.assign(DECO.bridge,{n:'Bridge',cat:'sea',vars:4,step:1,p:15});
const BRH=16;/* how high a bridge stands */
const isBr=(a,b)=>{const o=gObj.get(gk(a,b));return !!o&&!!DECO[o.t].bridge;};
/* firm ground to step on at the end of a bridge */
const brLand=(a,b)=>{if(isBr(a,b))return false;const g=gGround.get(gk(a,b));return tileLand(a,b)&&!(g&&g.t==='pond');};
let BRC=new Map(),brV=-1,brHM=null;
/* v: runs up and down. a, b: the end to the left or top, and to the right or bottom: 0 goes on, 1 steps down, 2 level with a raised floor, 3 open end. s, t: a handrail at the top or left side, and at the other side */
function brInfo(o){if(brV!==navV||brHM!==HM){BRC=new Map();brV=navV;brHM=HM;}const k=gk(o.x,o.y),c=isBr(o.x,o.y)&&BRC.get(k);if(c)return c;
  const run=(i,j)=>{let x=o.x+i,y=o.y+j,n=0;while(isBr(x,y)&&n<60){x+=i;y+=j;n++;}return{n,ok:brLand(x,y)};},L=run(-1,0),R=run(1,0),U=run(0,-1),D=run(0,1),h=(L.ok?1:0)+(R.ok?1:0),v=(U.ok?1:0)+(D.ok?1:0),nh=L.n+R.n,nv=U.n+D.n;
  /* the way it runs is the way that has firm ground at both ends. When both do, the longer one, then the way you turned it */
  const V=h===2&&v===2?(nh===nv?!!((o.r||0)&1):nv>nh):h===2?false:v===2?true:nh!==nv?nv>nh:nh?!!((o.r||0)&1):v!==h?v>h:!!((o.r||0)&1);
  const end=(x,y)=>isBr(x,y)?0:brLand(x,y)?lvAt(x,y)>0?2:1:3,q=V?{v:1,a:end(o.x,o.y-1),b:end(o.x,o.y+1),s:!isBr(o.x-1,o.y),t:!isBr(o.x+1,o.y)}:{v:0,a:end(o.x-1,o.y),b:end(o.x+1,o.y),s:!isBr(o.x,o.y-1),t:!isBr(o.x,o.y+1)};
  if(isBr(o.x,o.y))BRC.set(k,q);return q;}
/* how high the bridge stands at 0..1 along the tile */
const brRise=(q,u)=>{u=clamp(u,0.05,0.95);const A=q.a===1?Math.min(1,(Math.floor(u*5)+1)/5*(q.b===1?2:1)):1,B=q.b===1?Math.min(1,(Math.floor((1-u)*5)+1)/5*(q.a===1?2:1)):1;return BRH*Math.min(A,B);};
const brArts={};
/* the walking part, with the front you see below it. The drawing is one tile wide and has room above for nothing and below for the front */
function brArt(q,c,wet){const k=[q.v,q.a,q.b,+q.s,+q.t,c,+wet].join();if(brArts[k])return brArts[k];const C=DECKC[c],D='#2b1a10',m=makeCanvas(T+12,T+50),g=m.getContext('2d');g.translate(6,6);
  /* where the bridge goes on, the drawing runs a little past the tile and is cut off there, so no seam shows */
  if(!q.v){for(let i=q.a?0:-1;i<(q.b?5:6);i++){const x=i*8,h=brRise(q,(i+0.5)/5),s=shade(C,(i%2?-0.04:0.05)-(1-h/BRH)*0.1);box(g,s,x,0,8,T);box(g,shade(C,-0.36),x+7,0,1.6,T);box(g,shade(C,0.28),x,0,1.8,T);box(g,shade(C,-0.42),x+3,6+((i+5)*11)%20,2,3);
      if(q.t){box(g,D,x,T,8,h+3);box(g,shade(C,-0.24),x,T+1,8,Math.min(h,8));box(g,shade(C,-0.02),x,T+1,8,3);box(g,shade(C,-0.5),x,T+9,8,Math.max(0,h-8));}}
    if(q.t&&!q.a&&!q.b||q.t&&wet)for(const x of q.a===1?[28]:q.b===1?[6]:[4,30]){box(g,D,x-1,T+8,8,wet?26:14);box(g,shade(C,-0.42),x,T+8,6,wet?24:12);box(g,shade(C,-0.18),x,T+8,2,wet?24:12);if(wet)box(g,'rgba(230,250,250,0.8)',x-3,T+31,12,2.6);}
    if(q.s)box(g,D,-6,0,T+12,2);}
  else{for(let i=q.a?0:-1;i<(q.b?5:6);i++){const y=i*8,h=brRise(q,(i+0.5)/5),s=shade(C,(i%2?-0.04:0.05)-(1-h/BRH)*0.16);box(g,s,0,y,T,8);box(g,shade(C,0.3),0,y,T,2);box(g,shade(C,q.b===1&&i>0?-0.5:-0.36),0,y+6.4,T,1.8);box(g,shade(C,-0.42),6+((i+5)*13)%26,y+3,3,2);}
    if(q.s)box(g,D,0,-6,2,T+12);if(q.t)box(g,D,T-2,-6,2,T+12);
    if(q.b===3){box(g,D,0,T,T,BRH+2);box(g,shade(C,-0.24),0,T+1,T,8);box(g,shade(C,-0.5),0,T+9,T,BRH-8);if(wet)for(const x of [3,31]){box(g,shade(C,-0.42),x,T+8,6,24);box(g,'rgba(230,250,250,0.8)',x-3,T+31,12,2.6);}}}
  return brArts[k]=crisp(m,true);}
function brDraw(o,a){const q=brInfo(o),wet=!rawLand(o.x,o.y+(q.v?0:1))||(z=>!!z&&z.t==='pond')(gGround.get(gk(o.x,o.y+1))),c=brArt(q,o.v||0,wet);cx.globalAlpha=(a||1)*0.22;cx.fillStyle='#06202c';if(!q.v&&q.t)cx.fillRect(o.x*T,(o.y+1)*T+BRH,T,10);if(q.v&&q.t)cx.fillRect((o.x+1)*T,o.y*T+4,9,T);cx.globalAlpha=a||1;brCut(q,o,()=>cx.drawImage(c,o.x*T-6-PS,o.y*T-6-PS,c.width*PS,c.height*PS));cx.globalAlpha=1;}
function brCut(q,o,f){const x=o.x*T,y=o.y*T,A=q.a?60:0,B=q.b?60:0;cx.save();cx.beginPath();if(q.v)cx.rect(x-60,y-A,T+120,T+A+B+(q.b?0:0.7));else cx.rect(x-A,y-60,T+A+B+(q.b?0:0.7),T+120);cx.clip();f();cx.restore();}
/* handrails: the far one stands behind you, the near one in front of you */
const RAILS={};
function brRail(q,c,near){const k=[q.v,q.a,q.b,c,+near].join();if(RAILS[k])return RAILS[k];const C=DECKC[c],D='#2b1a10',m=makeCanvas(T+16,T+36),g=m.getContext('2d');g.translate(8,30);const post=(x,y,h)=>{box(g,D,x-4,y-h-1,8,h+2);box(g,shade(C,-0.2),x-3,y-h,6,h);box(g,shade(C,0.2),x-3,y-h,2.4,h);box(g,shade(C,0.45),x-3.5,y-h-2,7,3);};
  if(!q.v){const y0=q.a===1?6:0,y1=q.b===1?6:0,p0=q.a?0:-8,p1=q.b?T:T+8,L=(y,w,s)=>{strk(g,D,w+2.6,p0,y+y0,T/2,y,p1,y+y1);strk(g,s,w,p0,y+y0,T/2,y,p1,y+y1);};const H=near?12:20;L(near?-9:-16,4,shade(C,0.18));if(!near)L(-8,2.6,shade(C,-0.12));post(T/2,0,H);if(q.a)post(2,q.a===1?6:0,H);if(q.b)post(T-2,q.b===1?6:0,H);}
  else{box(g,D,-3.6,-20,7.2,T+7);box(g,shade(C,-0.24),-2,-19,4,T+5);box(g,shade(C,0.25),-2,-19,1.6,T+5);post(0,8,22);post(0,T-8,22);if(q.b)post(0,T,20);}
  return RAILS[k]=crisp(m,true);}
function brRails(o,ents){const q=brInfo(o),c=o.v||0,put=(img,x,y)=>cx.drawImage(img,x-8-PS,y-30-PS,img.width*PS,img.height*PS),at=(img,x,y)=>q.v?put(img,x,y):brCut(q,o,()=>put(img,x,y));
  if(!q.v){if(q.s)ents.push({y:o.y*T+3,d:()=>at(brRail(q,c,0),o.x*T,o.y*T+3)});if(q.t)ents.push({y:(o.y+1)*T+6,d:()=>at(brRail(q,c,1),o.x*T,(o.y+1)*T-1)});}
  else{if(q.s)ents.push({y:(o.y+1)*T-2,d:()=>at(brRail(q,c,0),o.x*T+1,o.y*T)});if(q.t)ents.push({y:(o.y+1)*T-2,d:()=>at(brRail(q,c,0),(o.x+1)*T-1,o.y*T)});}}
/* you do not walk through a handrail */
const brSide=(a,b,c,d)=>{const f=(x,y,i,j)=>{const o=gObj.get(gk(x,y));if(!o||!DECO[o.t].bridge)return false;const q=brInfo(o);return q.v?i<0&&q.s||i>0&&q.t:j<0&&q.s||j>0&&q.t;};const p=isBr(a,b),q=isBr(c,d);return p!==q&&(p?f(a,b,c-a,d-b):f(c,d,a-c,b-d));};
/* ---------- a whole bridge with one tap: from the water you tap to firm ground on both sides ---------- */
const BRMAX=24;
function brSpan(x,y){const wet=(a,b)=>a>0&&b>0&&a<gCols()-1&&b<gRows()-1&&!inMount((a+0.5)*T,(b+0.5)*T,12)&&!brLand(a,b);if(!wet(x,y)||isBr(x,y))return null;const go=(i,j)=>{let a=x,b=y,n=0;while(wet(a+i,b+j)&&!isBr(a+i,b+j)&&n<BRMAX){a+=i;b+=j;n++;}return brLand(a+i,b+j)?[a+i,b+j,n]:null;};
  const A=go(-1,0),B=go(1,0),C=go(0,-1),D=go(0,1),h=A&&B&&A[2]+B[2]<BRMAX?A[2]+B[2]+1:0,v=C&&D&&C[2]+D[2]<BRMAX?C[2]+D[2]+1:0;if(!h&&!v)return null;let V=h&&v?v<h:!h;if(gRot&1&&h&&v)V=!V;const l=[],p=V?C:A,n=V?v:h;
  /* one more tile on each bank carries the steps, unless it lands on a raised floor or there is no room */
  const put=(a,b)=>l.push([a,b]),foot=(a,b)=>!lvAt(a,b)&&!gWhyNot('bridge',a,b,V?1:0);const q=V?D:B;if(foot(p[0],p[1]))put(p[0],p[1]);for(let i=1;i<=n;i++)put(p[0]+(V?0:i),p[1]+(V?i:0));if(foot(q[0],q[1]))put(q[0],q[1]);return{l,V};}
function brNeed(l){return needOf(l.map(()=>({t:'bridge',v:gVar})));}
function brWhy(x,y){const s=brSpan(x,y);if(!s)return isBr(x,y)?'There is a bridge already.':brLand(x,y)?'Tap the water, in the middle of where the bridge should go.':`The other side is too far. A bridge reaches ${BRMAX} tiles. Build a deck or another bank in between.`;
  for(const [a,b] of s.l){const w=gWhyNot('bridge',a,b,s.V?1:0);if(w)return w;}return needWhy(brNeed(s.l));}
function brPlace(x,y){const why=brWhy(x,y);if(why){gSay(why);return false;}const s=brSpan(x,y);needPay(brNeed(s.l));const del=[];for(const [a,b] of s.l){const o=gObj.get(gk(a,b));if(isLily(o)){o.nw=1;/* a lily the island came with is kept too */gDel(o);del.push(o);}}const add=s.l.map(([a,b])=>putPiece('bridge',a,b,gVar,s.V?1:0).add);gUndo.push({many:1,add,del});if(gUndo.length>60&&!COMMIT)gUndo.shift();S.stats.built=(S.stats.built||0)+add.length;SFX.place();SFX.win();for(const [a,b] of s.l)emit((a+0.5)*T,(b+0.5)*T,5,['#ffffff','#ffe066','#9be7ff'],130,0.6,4);pushAllOut();gAfter();return true;}
function brGhost(x,y){const why=brWhy(x,y),s=brSpan(x,y),l=s?s.l:[[x,y]];cx.fillStyle=why?'rgba(230,57,70,0.42)':'rgba(128,237,153,0.42)';for(const [a,b] of l)cx.fillRect(a*T,b*T,T,T);if(why&&!s)label(why,(x+0.5)*T,y*T-10,12,'#fff');}
function brThumb(){const c=el('canvas');c.width=c.height=44;const g=c.getContext('2d');box(g,'#8ccf5e',0,0,7,44);box(g,'#8ccf5e',37,0,7,44);box(g,'#2f9fd0',7,0,30,44);box(g,'#9be7ff',9,10,8,2);box(g,'#9be7ff',24,36,9,2);box(g,'#2b1a10',1,15,42,17);for(let i=0;i<8;i++)box(g,i%2?'#c98d55':'#e0ab72',2+i*5,16,4.4,12);for(const y of [12,27])box(g,'#8a5636',1,y,42,3);return c;}
/* ---------- stairs: they turn towards the higher floor by themselves and are exactly as high as it ---------- */
const DIRS=[[0,-1],[-1,0],[0,1],[1,0]];/* where the top is, by the way it was turned: up, left, down, right */
const isStair=(a,b)=>{const o=gObj.get(gk(a,b));return !!o&&o.t==='stair';};
function stairInfo(o){let best=null;for(let d=0;d<4;d++){const [i,j]=DIRS[d];let x=o.x+i,y=o.y+j,up=0,dn=0;while(isStair(x,y)&&up<5){x+=i;y+=j;up++;}const H=isBr(x,y)?1:lvAt(x,y);let u=o.x-i,v=o.y-j;while(isStair(u,v)&&dn<5){u-=i;v-=j;dn++;}const L=isBr(u,v)?1:lvAt(u,v);if(H>L&&(!best||H-L>best.k||(H-L===best.k&&d===(o.r||0))))best={d,k:H-L,h:FACE[H-L],n:up+dn+1,i:dn};}
  return best||{d:o.r||0,k:1,h:FACE[1],n:1,i:0,free:1};}
const STC=['#c08448','#7d4e31','#9aa3af'],stairArts={};
function stairPic(q,v){const k=[q.d,q.h,q.n,q.i,v].join();if(stairArts[k])return stairArts[k];const c=STC[v],D='#2b1a10',m=makeCanvas(T,T+FACE[2]+6),g=m.getContext('2d'),N=5,at=i=>q.h*(q.i+(i+1)/N)/q.n;
  if(q.d===1||q.d===3)for(let i=0;i<N;i++){const x=q.d===3?i*8:T-8-i*8,h=at(i),s=shade(c,-0.2+(q.i*N+i)/(q.n*N)*0.32);box(g,s,x,0,8,T);box(g,shade(c,0.42),q.d===3?x:x+5.6,0,2.4,T);box(g,D,x,T,8,h+3);box(g,shade(c,-0.42),x,T+1,8,h);box(g,shade(c,-0.12),x,T+1,8,3);box(g,D,x,0,8,1.6);}
  else for(let i=0;i<N;i++){const up=q.d===0,y=up?T-8-i*8:i*8,s=shade(c,-0.14+(q.i*N+i)/(q.n*N)*0.3);box(g,s,1,y,T-2,8);if(up){box(g,shade(c,-0.42),1,y+5,T-2,3.4);box(g,shade(c,0.42),1,y,T-2,2.2);}else{box(g,shade(c,0.34),1,y+6,T-2,2);box(g,shade(c,-0.4),1,y,T-2,1.6);}box(g,D,0,y,2,8);box(g,D,T-2,y,2,8);}
  return stairArts[k]=crisp(m,true);}
function stairDraw(o,a){const c=stairPic(stairInfo(o),o.v||0);cx.globalAlpha=a||1;cx.drawImage(c,o.x*T-PS,o.y*T-PS,c.width*PS,c.height*PS);cx.globalAlpha=1;}
