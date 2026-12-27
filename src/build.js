/* ================= BUILD: whole houses in one piece, decks over the sea, raised floors with stairs, and things on walls, tables and rugs ================= */
addDeco({
  deck:{n:'Raised deck',cat:'sea',g:1,p:12,b:1,sea:1,vars:4},drail:{n:'Deck railing',cat:'sea',p:6,b:1,block:1,join:1,aw:56,ah:48,vars:4},bollard:{n:'Mooring post',cat:'sea',p:8,b:1,block:1,aw:40,ah:48},docklamp:{n:'Dock lantern',cat:'sea',p:30,b:4,block:1,aw:44,ah:86,glow:['255,210,130',150,-66]},
  rodrack:{n:'Fishing spot',cat:'sea',p:40,b:4,block:1,aw:48,ah:66,rod:1},crabpot:{n:'Crab pots',cat:'sea',p:20,b:2,block:1,aw:50,ah:52},ring:{n:'Life ring post',cat:'sea',p:20,b:2,block:1,aw:42,ah:62},netrack:{n:'Drying nets',cat:'sea',w:2,h:1,p:30,b:3,block:1,aw:94,ah:64},
  rowboat:{n:'Rowing boat',cat:'sea',w:2,h:1,p:80,b:7,on:'pond',flat:1,block:1,aw:92,ah:46,vars:4},buoy:{n:'Buoy',cat:'sea',p:15,b:2,on:'pond',flat:1,block:1,aw:36,ah:50},
  lift:{n:'Raise the floor',cat:'level',p:4,b:0,tool:1,aw:46,ah:46},lower:{n:'Lower the floor',cat:'level',p:0,b:0,tool:1,made:'Tap a raised floor tile.',aw:46,ah:46},
  stair:{n:'Stairs',cat:'level',p:16,b:2,flat:1,step:1,aw:44,ah:74,vars:3},lrail:{n:'Log railing',cat:'level',p:6,b:1,block:1,join:1,aw:56,ah:52,vars:3}
});
Object.assign(RC,{deck:'wood:2',drail:'wood:1 x2',bollard:'wood:2 fiber:1',docklamp:'wood:2 cubar:1 coal:1',rodrack:'plank:2 cubar:1',crabpot:'wood:3 fiber:4',ring:'wood:2 cloth:1',netrack:'wood:3 fiber:8',rowboat:'plank:6 resin:4',buoy:'clay:3 resin:1',lift:'wood:1 x2',stair:'wood:3',lrail:'wood:1'});
/* ---------- layers: ground, rugs, objects, things on tables, things on walls ---------- */
let gHang=new Map(),gRug=new Map(),gTop=new Map();
const layOf=d=>d.g?gGround:d.hang?gHang:d.rug?gRug:d.top?gTop:gObj;
const eachT=(o,f,x,y,r)=>{const d=r===undefined?dd(o):dd({t:o.t,r});if(x===undefined){x=o.x;y=o.y;}for(let j=0;j<d.h;j++)for(let i=0;i<d.w;i++)f(gk(x+i,y+j),x+i,y+j);};
/* ---------- decks ---------- */
const rawLand=(a,b)=>coast((a+0.5)*T,(b+0.5)*T)>22&&!inMount((a+0.5)*T,(b+0.5)*T,12);
const deckAt=(a,b)=>{const g=gGround.get(gk(a,b));return !!g&&(g.t==='deck'||!!g.dk);};
const pierTile=(a,b)=>Math.abs((a+0.5)*T-island.pier.x)<T*1.02&&(b+0.5)*T>island.pier.y-T*0.4&&(b+0.5)*T<island.pier.y+T*2.6;
/* a deck needs the shore, the pier or another deck next to it */
const deckHeld=(a,b,skip)=>[[1,0],[-1,0],[0,1],[0,-1]].some(([i,j])=>{const x=a+i,y=b+j;if(skip&&skip.has(gk(x,y)))return false;return rawLand(x,y)||deckAt(x,y)||coast((x+0.5)*T,(y+0.5)*T)>5||pierTile(x,y);});
const deckBusy=(o)=>o&&(o.t==='deck'||o.dk)&&!rawLand(o.x,o.y)&&(gObj.has(gk(o.x,o.y))||gRug.has(gk(o.x,o.y)));
/* ---------- raised floors ---------- */
const lvAt=(a,b)=>{const g=gGround.get(gk(a,b));return g&&g.u||0;};
const stepAt=(a,b)=>{const o=gObj.get(gk(a,b));return !!o&&!!DECO[o.t].step;};
const FACE=[0,24,40];
/* you only change height on stairs */
function levelStop(o,ox,oy){const a0=Math.floor(ox/T),b0=Math.floor(oy/T),a=Math.floor(o.x/T),b=Math.floor(o.y/T),bad=(p,q,r,s)=>(p!==r||q!==s)&&(lvAt(p,q)!==lvAt(r,s)&&!stepAt(p,q)&&!stepAt(r,s)||brSide(p,q,r,s));
  if(bad(a0,b0,a,b)){if(!bad(a0,b0,a,b0))o.y=oy;else if(!bad(a0,b0,a0,b))o.x=ox;else{o.x=ox;o.y=oy;}}
  const i=Math.floor(o.x/T),j=Math.floor(o.y/T),u=lvAt(i,j-1)-lvAt(i,j);if(u>0&&!stepAt(i,j)&&o.y<j*T+15)o.y=j*T+15;}
function liftWhy(x,y,down){const g=gGround.get(gk(x,y));if(!g||['pond','soil'].includes(g.t))return down?'Nothing to lower here.':'Lay a floor or a path here first, then raise it.';if(down)return g.u?null:'Nothing to lower here.';return(g.u||0)>=2?'That is as high as it goes.':null;}
function liftTile(x,y,down,quiet){const g=gGround.get(gk(x,y)),k=gk(x,y);if(quiet&&gTouch){const s=gTouch.lifted=gTouch.lifted||new Set();if(s.has(k))return false;s.add(k);}const why=liftWhy(x,y,down);if(why){if(!quiet)gSay(why);return false;}
  if(!down){const q=needOf([{t:'lift',v:0}]),w=needWhy(q);if(w){gSay(w);return false;}needPay(q);stockTake('lift',0);}else stockAdd('lift',0,1);
  const set=n=>{if(n>0)g.u=n;else delete g.u;groundDirty(x,y);groundDirty(x,y+1);},was=g.u||0;set(was+(down?-1:1));gUndo.push({fn:()=>{if(gGround.get(k)!==g)return;set(was);stockAdd('lift',0,down?-1:1);}});tone(down?240:380,0.07,'triangle',0.05,down?-60:90);noise(0.05,0.06,900,'bandpass');gAfter();return true;}
/* the front of a raised floor, and of a deck that stands in the sea */
function paintFaces(g,x,y){const o=gGround.get(gk(x,y));if(!o)return;const X=x*T,Y=(y+1)*T,s=gGround.get(gk(x,y+1)),L=lvAt(x-1,y),Rr=lvAt(x+1,y),u=o.u||0,edge='#2b1a10';
  if(u){const v=o.t==='htile'||o.t==='cobble'?1:0,c=v?'#8f98a5':o.t==='hfloor'&&o.v===1?'#7a4c30':'#a9713f';g.fillStyle=`rgba(255,244,200,${0.07*u})`;g.fillRect(X,y*T,T,T);const N=lvAt(x,y-1);if(N<u&&!isKit(gObj.get(gk(x,y-1)))){box(g,shade(c,0.3),X,y*T,T,4);box(g,edge,X,y*T-1,T,2);}if(L<u){box(g,shade(c,0.25),X,y*T,4,T);box(g,edge,X-1,y*T,2,T);}if(Rr<u){box(g,shade(c,-0.2),X+T-4,y*T,4,T);box(g,edge,X+T-1,y*T,2,T);}
    const d=u-lvAt(x,y+1);if(d>0&&!isKit(gObj.get(gk(x,y+1)))){const h=FACE[d];box(g,shade(c,0.34),X,Y-5,T,5);box(g,edge,X,Y,T,h+2);if(v)for(let r=0;r*8<h;r++)for(let i=-1;i<3;i++){const a=Math.max(X,X+i*16+(r%2?8:0)+1),b=Math.min(X+T,X+i*16+(r%2?8:0)+15);if(b>a)box(g,shade(c,((x*3+i+r)%3)*0.1-0.12),a,Y+2+r*8,b-a,6.6);}else for(let r=0;r*8<h;r++){box(g,shade(c,-0.12+(r%2)*0.08),X,Y+2+r*8,T,7);box(g,shade(c,0.18),X,Y+2+r*8,T,2);box(g,shade(c,-0.4),X+((x*13+r*17)%30)+4,Y+2+r*8,2,7);}
      if(L<u)box(g,edge,X,Y,3,h+2);if(Rr<u||lvAt(x+1,y+1)>lvAt(x,y+1))box(g,edge,X+T-3,Y,3,h+2);const G2=g.createLinearGradient?null:0;box(g,'rgba(20,10,20,0.28)',X,Y+h+2,T,6);}}
  if((o.t==='deck'||o.dk)&&!deckAt(x,y+1)&&!(s&&s.t!=='pond')){const sea=!rawLand(x,y+1)&&coast(X+20,Y+16)<8,c=DECKC[o.t==='deck'?o.v||0:o.dk-1],h=sea?15:7;box(g,'#2b1a10',X,Y,T,h+2);box(g,shade(c,-0.3),X,Y+1,T,h);box(g,shade(c,-0.08),X,Y+1,T,4);
    if(sea){for(const p of [5,29]){box(g,'#2b1a10',X+p-1,Y+h,8,16);box(g,shade(c,-0.45),X+p,Y+h,6,14);box(g,shade(c,-0.2),X+p,Y+h,2,14);box(g,'rgba(230,250,250,0.75)',X+p-3,Y+h+13,12,2.5);}box(g,'rgba(8,40,70,0.35)',X,Y+h+2,T,5);}}}
const DECKC=['#c98d55','#8a5636','#e9d9bd','#9aa9ae'];
function paintDeck(g,o,x,y,N,E,So,Wt,R){const c=DECKC[o.v||0];box(g,shade(c,-0.5),x,y,T,T);for(let j=0;j<4;j++){const q=shade(c,(R()-0.5)*0.16);box(g,q,x,y+j*10,T,8.6);box(g,shade(c,0.3),x,y+j*10,T,2.4);const s=x+4+Math.floor(R()*30);if(R()<0.6){box(g,shade(c,-0.5),s,y+j*10,2,9);box(g,shade(c,-0.35),s-4,y+j*10+4,2,2);box(g,shade(c,-0.35),s+4,y+j*10+4,2,2);}else box(g,shade(c,-0.14),s-3,y+j*10+5,11,2);}
  const d=(a,b)=>deckAt(o.x+a,o.y+b)||((q=>q&&q.t!=='pond'&&q.t!=='soil')(gGround.get(gk(o.x+a,o.y+b))));if(!d(-1,0)){box(g,shade(c,-0.55),x,y,2.5,T);box(g,shade(c,0.15),x+2.5,y,4,T);}if(!d(1,0)){box(g,shade(c,-0.55),x+T-2.5,y,2.5,T);box(g,shade(c,-0.18),x+T-6.5,y,4,T);}if(!d(0,-1)){box(g,shade(c,-0.55),x,y,T,2.5);box(g,shade(c,0.2),x,y+2.5,T,4);}}
/* ---------- fishing from your own deck ---------- */
let FISHAT=null;
function deckFishAct(){let b=null;for(const o of HM.deco)if(o.t==='rodrack'&&dist(P,{x:(o.x+0.5)*T,y:(o.y+0.5)*T})<54)b=o;if(!b)return null;let w=null;for(let r=1;r<=3&&!w;r++)for(const [i,j] of [[0,1],[1,0],[-1,0],[0,-1]])if(!w&&!tileLand(b.x+i*r,b.y+j*r))w={x:(b.x+i*r+0.5)*T,y:(b.y+j*r+0.7)*T};
  return{l:'Fish',x:(b.x+0.5)*T,y:b.y*T-22,f:()=>{if(!w){toast('The water is too far away from here. Put the fishing spot at the edge of a deck.');return;}FISHAT=w;startFishing();}};}
/* ---------- things that hang and things that stand on tables ---------- */
const TBL={otable:41,kcounter:41,ksink:0,kbar:43,f_table:36,picnic:44};
const tblH=o=>o?DECO[o.t].tbl||TBL[o.t]||0:0;
/* a stretch of wall that shows its face to you */
const wallFace=(a,b)=>{const o=gObj.get(gk(a,b));return isKit(o)&&o.t!=='hdoor'&&!isKit(gObj.get(gk(a,b+1)));};
/* everything fixed to a piece: goes along when it moves, goes into storage when it is put away */
function attached(o){const out=[];if(isKit(o)){const h=gHang.get(gk(o.x,o.y));if(h)out.push(h);}else if(tblH(o))eachT(o,k=>{const t=gTop.get(k);if(t)out.push(t);});return out;}
function drawHang(o){const d=DECO[o.t],w=gObj.get(gk(o.x,o.y));if(!w||!isKit(w))return;const [hh]=wallHeights(w);if(hh<WH)return;const x=(o.x+d.w/2)*T,y=(o.y+1)*T-10-(d.up===undefined?18:d.up);const h=HWALL.get(gk(o.x,o.y));drawArt(decoArt(o.t,o.v||0,0),x,y);if(o.fi)boardDraw(o,x,y);if(d.fire&&!o.of)FIRE(x+d.fire[0],y+d.fire[1],d.fire[2]||1);
  /* daylight falls through a window onto the floor */if(d.beam&&!S.rain){const n=dayInfo();if(n.night<0.4)beam(x,(o.y+1)*T-8,d.w*T-14,0.3*(1-n.night*2));}}
function beam(x,y,w,a){cx.save();cx.globalCompositeOperation='lighter';for(let i=0;i<3;i++){cx.fillStyle=`rgba(255,236,170,${a*(0.42-i*0.1)})`;cx.beginPath();cx.moveTo(x-w/2+i*2,y);cx.lineTo(x+w/2-i*2,y);cx.lineTo(x+w/2+10+i*4,y+38+i*13);cx.lineTo(x-w/2-2-i*2,y+38+i*13);cx.fill();}cx.restore();}
function layerEnts(ents){gView((o,d)=>{if(d.rug&&!d.glass)drawRug(o);});}
function layerEnts2(ents){gView((o,d)=>{if(d.hang)ents.push({y:(o.y+1)*T-7.6,d:()=>drawHang(o)});else if(d.top){const b=gObj.get(gk(o.x,o.y));if(b)ents.push({y:(b.y+dd(b).h)*T-7.5,d:()=>drawTop(o)});}else if(o.t==='hwin'&&ROOMAT.has(gk(o.x,o.y+1))&&!S.rain){const h=HWALL.get(gk(o.x,o.y)),n=dayInfo().night;if(h&&h.a>0.5&&n<0.4)ents.push({y:o.y*T+T-7.4,d:()=>beam((o.x+0.5)*T,(o.y+1)*T-8,24,0.3*(1-n*2))});}});}
function drawTop(o,a){const b=gObj.get(gk(o.x,o.y)),d=DECO[o.t],x=(o.x+0.5)*T,y=(o.y+1)*T-2-tblH(b);cx.globalAlpha=a||1;drawArt(decoArt(o.t,o.v||0,0),x,y);if(d.fire&&!o.of)FIRE(x+d.fire[0],y+d.fire[1],d.fire[2]||1);if(o.fi)tankDraw(o,o.t,x,y);cx.globalAlpha=1;}
/* ---------- picking a whole building, or everything in an area ---------- */
function houseGroup(h){const T0=new Set([...h.walls.map(o=>gk(o.x,o.y)),...h.rooms.map(([x,y])=>gk(x,y))]),R0=new Set(h.rooms.map(([x,y])=>gk(x,y))),objs=[],sts=[];
  for(const o of S.deco){const d=DECO[o.t];let all=true;eachT(o,k=>{if(!T0.has(k))all=false;});if(!all||(d.g&&!R0.has(gk(o.x,o.y))))continue;if(d.g&&o.t==='deck')continue;objs.push(o);}
  for(const k in ST)if(S.st[k]){const q=sd(k);let all=true;for(let j=0;j<q.h;j++)for(let i=0;i<q.w;i++)if(!T0.has(gk(S.st[k][0]+i,S.st[k][1]+j)))all=false;if(all)sts.push(k);}
  return mkGroup(objs,sts,'house',h);}
function mkGroup(objs,sts,kind,h){let x0=1e9,y0=1e9,x1=-1,y1=-1;const see=(x,y,w,q)=>{x0=Math.min(x0,x);y0=Math.min(y0,y);x1=Math.max(x1,x+w);y1=Math.max(y1,y+q);};for(const o of objs){const d=dd(o);see(o.x,o.y,d.w,d.h);}for(const k of sts){const q=sd(k);see(S.st[k][0],S.st[k][1],q.w,q.h);}
  return{grp:objs,sts,kind,rc:h?h.rc:0,box:[x0,y0,x1-x0,y1-y0],set:new Set(objs)};}
const grpName=p=>p.kind==='house'?`Whole house · ${p.grp.length+p.sts.length} pieces`:p.kind==='set'?DECO[p.grp[0].t].n:`${p.grp.length+p.sts.length} pieces`;
/* everything lying in a rectangle of tiles. Wild plants stay unless there is nothing else */
const isInFloor=t=>t==='hfloor'||t==='htile'||t==='carpet';
function areaGroup(x0,y0,x1,y1){const inn=o=>{let ok=true;eachT(o,(k,x,y)=>{if(x<x0||y<y0||x>x1||y>y1)ok=false;});return ok;};let l=S.deco.filter(o=>!(o.f&&!o.nw)&&inn(o));const sts=Object.keys(ST).filter(k=>S.st[k]&&(q=>S.st[k][0]>=x0&&S.st[k][1]>=y0&&S.st[k][0]+q.w-1<=x1&&S.st[k][1]+q.h-1<=y1)(sd(k)));
  if(!l.length&&!sts.length)l=S.deco.filter(o=>inn(o));if(l.some(o=>!DECO[o.t].g)&&!l.some(isKit))l=l.filter(o=>!(isInFloor(o.t)&&ROOMAT.has(gk(o.x,o.y))));const set=new Set(l);l=l.filter(o=>{const d=DECO[o.t];if(d.hang)return set.has(gObj.get(gk(o.x,o.y)));if(d.top)return set.has(gObj.get(gk(o.x,o.y)));return true;});return l.length||sts.length?mkGroup(l,sts,'area'):null;}
/* new place and turn for everything in a group */
function grpPlan(p,dx,dy,turn){const [X,Y,,BH]=p.box,l=[],s=[],at=(x,y,w,h)=>turn?[X+BH-(y-Y+h)+dx,Y+(x-X)+dy]:[x+dx,y+dy];
  for(const o of p.grp){const d=dd(o),D0=DECO[o.t],[x,y]=at(o.x,o.y,d.w,d.h);let r=o.r||0;if(turn&&!D0.g&&!D0.join&&!D0.hang&&!D0.top)r=(r+3)&3;l.push({o,x,y,r});}
  for(const k of p.sts){const q=sd(k),v=S.st[k],[x,y]=at(v[0],v[1],q.w,q.h);s.push({k,x,y,r:turn?((v[2]||0)+3)&3:v[2]||0});}return{l,s,turn};}
/* what has to make room: wild plants and paths go by themselves */
const soft=o=>(o.f&&!o.nw&&['tree','flower','path'].includes(DECO[o.t].cat)&&!FRUIT[o.t])||(DECO[o.t].g&&DECO[o.t].cat==='path');
function grpCheck(p,plan){const set=p.set,clear=new Set(),bigs=p.grp.filter(o=>o.big!==undefined),sea=[],deckNew=new Set();if(bigs.some(o=>S.plots.filter(q=>q.big===o.big).some(q=>!set.has(q))))return{why:'A giant crop holds four beds together. Take all of them, or harvest it first.'};
  const save=[gObj,gGround,gHang,gRug,gTop,stTile];const cut=M=>new Map([...M].filter(([,o])=>!set.has(o)));gObj=cut(gObj);gGround=cut(gGround);gHang=cut(gHang);gRug=cut(gRug);gTop=cut(gTop);stTile=new Map([...stTile].filter(([,k])=>!p.sts.includes(k)));let why=null;
  /* a house that stood on a deck leaves the deck behind */
  if(p.kind==='house')for(const o of p.grp)if(o.dk)gGround.set(gk(o.x,o.y),{t:'deck',v:o.dk-1,x:o.x,y:o.y});
  const own=(d,o)=>{const m=layOf(d);return m;};
  try{for(const pass of [0,1]){for(const q of plan.l){const d=dd({t:q.o.t,r:q.r}),D0=DECO[q.o.t];if((pass===0)!==!!D0.g||D0.hang||D0.top)continue;for(let j=0;j<d.h&&!why;j++)for(let i=0;i<d.w&&!why;i++){const a=q.x+i,b=q.y+j,k=gk(a,b);if(a<1||b<1||a>=gCols()-1||b>=gRows()-1){why='That is off the map.';break;}
        const g=gGround.get(k),o=gObj.get(k);if(D0.g){if(g&&!soft(g)&&!(isInFloor(q.o.t)&&isInFloor(g.t))&&!(g.t==='deck'&&!D0.sea&&q.o.t!=='pond'))why=g.t==='soil'||g.t==='pond'?`There is ${g.t==='soil'?'a garden bed':'water'} in the way.`:`${DECO[g.t].n} is in the way.`;else if(g&&g.t!=='deck')clear.add(g);if(o){if(soft(o))clear.add(o);else why=`${DECO[o.t].n} is in the way.`;}
          const sb=D0.sea||(q.o.dk&&p.kind!=='house');if(!why&&!rawLand(a,b)){if(inMount((a+0.5)*T,(b+0.5)*T,12))why='The volcano is in the way.';else if(sb)deckNew.add(k);else if(!(g&&g.t==='deck'))why='That is in the sea. Lay a deck there first.';}if(sb)deckNew.add(k);
          if(!why&&stTile.has(k))why=`Too close to: ${ST[stTile.get(k)].n}.`;}
        else{const dk=deckNew.has(k)||(g&&(g.t==='deck'||g.dk));if(!D0.on&&!rawLand(a,b)&&!dk)why=inMount((a+0.5)*T,(b+0.5)*T,12)?'The volcano is in the way.':'That is in the sea. Lay a deck there first.';
          if(!why&&D0.on&&!D0.bridge&&rawLand(a,b)&&!plan.l.some(z=>z.o.t==='pond'&&z.x===a&&z.y===b)&&!(g&&g.t==='pond'))why=`${D0.n} needs water under it.`;const m=D0.rug?gRug.get(k):o;if(!why&&m){if(soft(m))clear.add(m);else why=`${DECO[m.t].n} is in the way.`;}
          if(!why&&!D0.rug&&!D0.on&&g&&(g.t==='soil'||g.t==='pond'))why=`There is ${g.t==='soil'?'a garden bed':'water'} in the way.`;if(!why&&stTile.has(k))why=`Too close to: ${ST[stTile.get(k)].n}.`;if(!why&&atPier(a,b)&&rawLand(a,b))why='Keep the pier free.';
          if(!why&&D0.block)for(const z in ST)if(S.st[z]&&!p.sts.includes(z))for(const [fi,fj] of sd(z).front)if(S.st[z][0]+fi===a&&S.st[z][1]+fj===b)why=`That blocks the way to: ${ST[z].n}.`;}}
      if(why)break;}if(why)break;}
    if(!why){const tk=new Set();for(const q of plan.l)eachT(q.o,k=>tk.add(k),q.x,q.y,q.r);const old=S.st;for(const q of plan.s){const w=sdim(q.k,q.r);for(let j=0;j<w.h&&!why;j++)for(let i=0;i<w.w&&!why;i++){const a=q.x+i,b=q.y+j,k=gk(a,b),g=gGround.get(k),o=gObj.get(k);if(!rawLand(a,b)&&!deckNew.has(k)&&!(g&&(g.t==='deck'||g.dk)))why='That is in the sea. Lay a deck there first.';else if(stTile.has(k))why=`Too close to: ${ST[stTile.get(k)].n}.`;else if(o){if(soft(o))clear.add(o);else why=`${DECO[o.t].n} is in the way.`;}else if(g&&g.t==='pond')why='There is water in the way.';}}}
    /* a deck out in the sea has to touch something */
    if(!why){const far=[...deckNew].filter(k=>!rawLand(Math.floor(k/1000),k%1000));if(far.length&&![...deckNew].some(k=>rawLand(Math.floor(k/1000),k%1000)||deckHeld(Math.floor(k/1000),k%1000,deckNew)))why='Keep it connected to the shore, the pier or another deck.';}
  }finally{[gObj,gGround,gHang,gRug,gTop,stTile]=save;}
  return{why,clear:[...clear].filter(o=>!set.has(o))};}
/* what hangs needs a wall that still faces you after a turn */
function grpDo(p,plan,clear){const back={o:p.grp.map(o=>[o,o.x,o.y,o.r||0,o.dk||0,o.big]),st:JSON.parse(JSON.stringify(S.st)),list:S.deco.slice(),bulbs:Object.assign({},S.bulbs),me:[P.x,P.y]},dirty=[],mark=()=>{for(const o of p.grp)if(DECO[o.t].g)dirty.push([o.x,o.y]);};mark();
  const [X,Y,BW,BH]=p.box,inn=P.x>X*T&&P.y>Y*T&&P.x<(X+BW)*T&&P.y<(Y+BH)*T&&inHouseSet(p);const drop=new Set(clear);for(const o of clear){if(o.nw)stockAdd(o.t,o.v||0,1);if(DECO[o.t].g)dirty.push([o.x,o.y]);}const add=[];
  if(p.kind==='house')for(const o of p.grp)if(o.dk){add.push({t:'deck',x:o.x,y:o.y,nw:1,...(o.dk>1?{v:o.dk-1}:{})});delete o.dk;}
  const D2=new Map();for(const o of S.deco)if(o.t==='deck'&&!p.set.has(o)&&!drop.has(o))D2.set(gk(o.x,o.y),o);for(const o of add)D2.set(gk(o.x,o.y),o);
  const bigs={};for(const q of plan.l)if(q.o.big!==undefined){const b=bigs[q.o.big]=bigs[q.o.big]||[1e9,1e9,[]];b[0]=Math.min(b[0],q.x);b[1]=Math.min(b[1],q.y);b[2].push(q.o);}
  for(const q of plan.l){const o=q.o;o.x=q.x;o.y=q.y;if((o.r||0)!==q.r)delete o.mf;if(q.r)o.r=q.r;else delete o.r;delete o.rl;if(DECO[o.t].g&&!DECO[o.t].sea&&p.kind==='house'){const d=D2.get(gk(o.x,o.y));if(d){o.dk=1+(d.v||0);drop.add(d);}}}
  for(const k in bigs)for(const o of bigs[k][2])o.big=gk(bigs[k][0],bigs[k][1]);
  S.deco=S.deco.concat(add).filter(o=>!drop.has(o));for(const q of plan.s)S.st[q.k]=q.r?[q.x,q.y,q.r]:[q.x,q.y];applyLayout(S);gIndex();
  let stored0=0;if(plan.turn){for(const o of p.grp.slice())if(DECO[o.t].hang){let ok=true;eachT(o,(k,a,b)=>{if(!wallFace(a,b))ok=false;});if(!ok){stored0++;S.deco.splice(S.deco.indexOf(o),1);p.grp.splice(p.grp.indexOf(o),1);p.set.delete(o);stockAdd(o.t,o.v||0,1);}}if(stored0)gIndex();}
  if(inn&&plan.l.length){const q=plan.l[0],b=back.o[0];if(!plan.turn){P.x+=(q.x-b[1])*T;P.y+=(q.y-b[2])*T;}else{const lx=P.x-X*T,ly=P.y-Y*T;P.x=X*T+BH*T-ly+(plan.dx||0)*T;P.y=Y*T+lx+(plan.dy||0)*T;}}
  for(const o of clear)dirty.push([o.x,o.y]);mark();for(const [x,y] of dirty){groundDirty(x,y);groundDirty(x,y+1);}const n=mkGroup(p.grp,p.sts,p.kind);p.box=n.box;
  gUndo.push({fn:()=>{for(const [o,x,y,r,dk,big] of back.o){if(DECO[o.t].g)groundDirty(o.x,o.y);o.x=x;o.y=y;if(r)o.r=r;else delete o.r;if(dk)o.dk=dk;else delete o.dk;if(big!==undefined)o.big=big;}S.deco=back.list;S.bulbs=back.bulbs;S.st=back.st;P.x=back.me[0];P.y=back.me[1];applyLayout(S);gIndex();gCv=null;}});
  if(gUndo.length>60)gUndo.shift();SFX.place();tone(150,0.18,'triangle',0.07,-60);addShake(3);const [bx,by,bw,bh]=p.box;for(let i=0;i<bw;i++)emit((bx+i+0.5)*T,(by+bh)*T,3,['#d9b877','#ffffff','#c9a566'],130,0.5,4);if(stored0)toast(`${stored0} thing${stored0>1?'s':''} from the walls went into storage: side walls have no room for them.`);pushAllOut();gAfter();save();}
const inHouseSet=p=>p.kind==='house'||p.grp.some(o=>DECO[o.t].g);
/* the answer for one spot is kept while your finger rests on it */
function grpWhy(p,x,y){const k=x+','+y+','+navV;if(p.ck===k)return p.cw;p.ck=k;return p.cw=grpCheck(p,grpPlan(p,x-p.box[0],y-p.box[1])).why;}
function grpTo(p,x,y,quiet){const dx=x-p.box[0],dy=y-p.box[1];if(!dx&&!dy)return true;const plan=grpPlan(p,dx,dy),c=grpCheck(p,plan);if(c.why){if(!quiet)gSay(c.why);return false;}grpDo(p,plan,c.clear);return true;}
function grpTurn(p){const near=[];for(let r=0;r<=7;r++)for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++)if(Math.max(Math.abs(i),Math.abs(j))===r)near.push([i,j]);const [,,w,h]=p.box,cx0=Math.round((w-h)/2),cy0=Math.round((h-w)/2);let first=null;for(const [i,j] of near){const plan=grpPlan(p,i+cx0,j+cy0,1),c=grpCheck(p,plan);if(!c.why){plan.dx=i+cx0;plan.dy=j+cy0;grpDo(p,plan,c.clear);tone(660,0.07,'triangle',0.04,120);renderGarden();return true;}first=first||c.why;}
  gSay(`No room to turn it around here. ${first}`);return false;}
function grpAway(p){const busy=p.grp.find(o=>o.m||o.sh||(o.t==='soil'&&o.c));if(busy){gSay(busy.sh?'Something is on display there. Take it down first.':busy.m?`${DECO[busy.t].n} is still working. Take out what is inside first.`:'Something is growing there. Harvest it first.');return false;}const skip=new Set(),l=[];const st0=JSON.parse(JSON.stringify(S.st));for(const k of p.sts)if(ST[k].store)S.st[k]=null;
  const list=S.deco.slice(),bulbs=Object.assign({},S.bulbs);for(const o of p.grp){awayAdd(o);if(o.nw)stockAdd(o.t,o.v||0,1);if(o.u)stockAdd('lift',0,o.u);if(o.dk){l.push({t:'deck',x:o.x,y:o.y,nw:1,...(o.dk>1?{v:o.dk-1}:{})});}}S.deco=S.deco.filter(o=>!p.set.has(o)).concat(l);applyLayout(S);gIndex();gCv=null;
  gUndo.push({fn:()=>{S.deco=list;S.bulbs=bulbs;S.st=st0;applyLayout(S);gIndex();gCv=null;}});SFX.pluck();pushAllOut();gAfter();save();return true;}
/* the ghost of a building while you drag it: the real one, drawn a second time where your finger is */
function drawGrpGhost(p,x,y,why){const dx=(x-p.box[0])*T,dy=(y-p.box[1])*T;cx.fillStyle=why?'rgba(230,57,70,0.38)':'rgba(128,237,153,0.36)';for(const o of p.grp)if(!DECO[o.t].hang&&!DECO[o.t].top&&!DECO[o.t].rug)eachT(o,(k,a,b)=>cx.fillRect(a*T+dx,b*T+dy,T,T));for(const k of p.sts){const q=sd(k);cx.fillRect(S.st[k][0]*T+dx,S.st[k][1]*T+dy,q.w*T,q.h*T);}
  cx.save();cx.translate(dx,dy);const l=p.grp.filter(o=>!DECO[o.t].g).sort((a,b)=>(a.y+dd(a).h)-(b.y+dd(b).h)||(DECO[a.t].top||DECO[a.t].hang?1:0)-(DECO[b.t].top||DECO[b.t].hang?1:0));GHOSTING=true;for(const o of l){const d=DECO[o.t];if(d.rug)drawRug(o,0.7);else if(d.hang)drawHang(o);else if(d.top)drawTop(o,0.8);else drawDeco(o,0.8);}GHOSTING=false;for(const k of p.sts)label(ST[k].e,(S.st[k][0]+sd(k).w/2)*T,(S.st[k][1]+sd(k).h/2)*T,30);cx.restore();}
let GHOSTING=false;
/* ---------- art for decks and levels ---------- */
Object.assign(GART,{
  bollard:g=>{ell(g,0,-3,11,4,'#3f2814');box(g,'#6b4526',-9,-34,18,32);box(g,'#a9744a',-9,-34,7,32);ell(g,0,-34,9,4,'#d9b27c');for(let i=0;i<3;i++)strk(g,i%2?'#d8c08a':'#f0dca4',4,-10,-22+i*5,10,-20+i*5);strk(g,'#e8d3a0',3.5,9,-14,15,-5,13,-1);},
  docklamp:g=>{box(g,'#6b4526',-14,-74,7,74);box(g,'#a9744a',-14,-74,3,74);strk(g,'#6b4526',5,-12,-72,8,-72);strk(g,'#3d2c1e',2,7,-70,7,-64);box(g,'#3f4650',0,-64,14,4);poly(g,'#ffd97a',1,-60,13,-60,12,-44,2,-44);box(g,'#fff6c9',4,-58,3,12);box(g,'#3f4650',0,-45,14,4);box(g,'#3f4650',6,-60,2,16);},
  rodrack:g=>{box(g,'#6b4526',-18,-12,36,12);box(g,'#b98250',-18,-14,36,5);strk(g,'#8a5a34',3.5,-10,-8,4,-58);strk(g,'#c98f5b',3.5,4,-8,17,-52);strk(g,'#e8eef2',1.6,4,-58,16,-38,18,-24);ell(g,-7,-20,4,4,'#c3c8cc');ell(g,7,-20,4,4,'#e63946');box(g,'#3a86b8',-16,-24,11,10);box(g,'#8ed1ee',-16,-24,11,3);ell(g,18,-23,3,3,'#ff5d73');},
  crabpot:g=>{for(const [x,y] of [[-10,0],[11,0],[0,-19]]){box(g,'#7a4f30',x-11,y-18,22,18);box(g,'#3d2614',x-8,y-15,16,12);for(let i=0;i<4;i++)strk(g,'#d8c08a',2,x-8+i*5.3,y-15,x-8+i*5.3,y-3);strk(g,'#d8c08a',2,x-8,y-9,x+8,y-9);}ell(g,0,-26,5,3.5,'#ff6b4a');},
  ring:g=>{box(g,'#6b4526',-3,-54,6,54);box(g,'#a9744a',-3,-54,2,54);ell(g,0,-36,15,15,'#e63946');for(const a of [0.78,2.35,3.92,5.5])ell(g,Math.cos(a)*11.5,-36+Math.sin(a)*11.5,5,5,'#ffffff');ell(g,0,-36,7,7,'#6b4526');box(g,'#a9744a',-3,-42,6,12);},
  netrack:g=>{for(const x of [-40,36])box(g,'#7a4f30',x,-54,5,54);box(g,'#a9744a',-42,-56,84,5);for(let i=0;i<9;i++)strk(g,i%2?'#9fd3c7':'#6fb3a5',2.2,-36+i*9,-51,-40+i*10,-30+Math.sin(i)*5,-34+i*8.5,-12-Math.sin(i*1.3)*6);for(let j=0;j<4;j++)strk(g,'#c9ece2',1.8,-36,-46+j*9,0,-40+j*9,36,-46+j*9);for(const x of [-26,-4,20])ell(g,x,-14,4,4,'#ff9f1c');},
  rowboat:(g,v)=>{const c=['#e63946','#2a9d8f','#ffb703','#4895ef'][v];ell(g,0,-8,42,8,'rgba(230,250,250,0.55)');poly(g,shade(c,-0.4),-42,-26,42,-26,32,-5,-32,-5);poly(g,c,-42,-28,42,-28,36,-13,-36,-13);ell(g,0,-28,42,8,'#7a4d2b');ell(g,0,-27,36,5.5,'#4f321c');box(g,'#c98f5b',-20,-31,9,9);box(g,'#c98f5b',10,-31,9,9);strk(g,'#e0a86c',3.5,-26,-34,18,-20);ell(g,21,-19,6,3,'#e0a86c');box(g,'#ffffff',-38,-20,74,2.5);},
  buoy:g=>{ell(g,0,-6,16,5,'rgba(230,250,250,0.6)');poly(g,'#e63946',-12,-8,12,-8,6,-30,-6,-30);poly(g,'#ff8a7a',-12,-8,-4,-8,-2,-30,-6,-30);box(g,'#ffffff',-9,-22,18,6);ell(g,0,-9,13,4,'#b3202c');box(g,'#3f4650',-2,-40,4,11);ell(g,0,-41,4,4,'#ffe066');},
  lift:g=>{box(g,'#6b4526',-18,-18,36,16);box(g,'#a9713f',-18,-34,36,18);box(g,'#d6a571',-18,-34,36,4);for(let i=0;i<3;i++)box(g,'#8a5a34',-18,-15+i*5,36,2);poly(g,'#7be08a',0,-46,11,-34,5,-34,5,-24,-5,-24,-5,-34,-11,-34);},
  lower:g=>{box(g,'#6b4526',-18,-10,36,8);box(g,'#a9713f',-18,-26,36,18);box(g,'#d6a571',-18,-26,36,4);poly(g,'#ff8a7a',0,-12,11,-24,5,-24,5,-38,-5,-38,-5,-24,-11,-24);},
  stair:(g,v)=>{const c=['#c08448','#7d4e31','#9aa3af'][v];box(g,'#2b1a10',-20,-66,40,64);for(let i=0;i<6;i++){const y=-12-i*10.4,w=39;box(g,shade(c,-0.34),-w/2,y,w,10.4);box(g,shade(c,0.05+i*0.03),-w/2,y,w,6.4);box(g,shade(c,0.35),-w/2,y,w,2.2);}box(g,shade(c,-0.5),-20,-66,3,64);box(g,shade(c,-0.5),17,-66,3,64);}
});
SIDE.stair=0;delete SIDE.stair;
function stairArt(v,r){const k='stairs'+v+r;if(r===1||r===3){const a=iart(k+'s',44,74,g=>{const c=['#c08448','#7d4e31','#9aa3af'][v],s=r===1?1:-1;g.scale(s,1);for(let i=0;i<4;i++){const h=14+i*9,x=20-(i+1)*10.2;box(g,'#2b1a10',x-1,-h-26,12,h+26);box(g,shade(c,-0.28+i*0.03),x,-h-1,10.2,h);box(g,shade(c,0.14),x,-h-25,10.2,25);box(g,shade(c,0.4),x,-h-25,10.2,2.4);box(g,shade(c,0.4),x+8,-h-25,2.2,25);}});return a;}return decoArt('stair',v,0);}
/* log railing and deck railing: posts with two rails, in the colour of the wood */
const RAILC={lrail:['#b3743c','#7a4a2c','#f0e6d2'],drail:DECKC};
const joinArt1=joinArt;joinArt=function(g,id,m,R,v){if(!RAILC[id])return joinArt1(g,id,m,R);const c=RAILC[id][v||0],log=id==='lrail',H=log?36:32,W1=log?10:7,rail=(x0,x1,y,h)=>{box(g,shade(c,-0.45),x0,y+h-1,x1-x0,3);box(g,shade(c,-0.08),x0,y,x1-x0,h);box(g,shade(c,0.3),x0,y,x1-x0,2.4);};
  if(m&4){box(g,shade(c,-0.45),-W1/2-1,-H-14,W1+2,20);box(g,shade(c,-0.12),-W1/2,-H-14,W1,18);box(g,shade(c,0.22),-W1/2,-H-14,3,18);}
  for(const [b,x0,x1] of [[2,-29,0],[1,0,29]])if(m&b){rail(x0,x1,-H+6,log?7:5);rail(x0,x1,-H+(log?20:19),log?7:4);if(!log)for(const k of [9,19])box(g,shade(c,-0.2),x0+k,-H+6,3,H-8);}
  for(const x of m&1&&m&2&&log&&!(m&4)?[-10,10]:[0]){box(g,'#2b1a10',x-W1/2-1.5,-H-2,W1+3,H+2);box(g,shade(c,-0.18),x-W1/2,-H,W1,H-1);box(g,shade(c,0.16),x-W1/2,-H,W1*0.42,H-1);ell(g,x,-H,W1/2+0.6,3.4,shade(c,-0.5));ell(g,x,-H-0.6,W1/2,2.8,shade(c,0.42));if(log)ell(g,x,-H-0.6,2,1.2,shade(c,-0.05));}};
