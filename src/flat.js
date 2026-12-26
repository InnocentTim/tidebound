/* ================= FLOOR PLAN: the island from straight above while you build =================
   Every wall, window and door is exactly one filled tile, and nothing tall covers what is behind it.
   It is a map made of plain blocks, not a second set of drawings. By itself it opens for house building; the button keeps it on or off.
   Also here: drawing a room as a box, holding to choose many pieces, the big list, and where put away pieces go. */
const houseWork=()=>gCat==='kit'&&gTool!=='pan'&&gTool!=='area'||!!gSel&&(gSel[0]==='%'&&gSel!=='%bridge'||!!DECO[gSel]&&(DECO[gSel].cat==='kit'||!!DECO[gSel].hang));
const flatOn=()=>buildMode&&scene==='island'&&(UIP.flat===undefined||UIP.flat===null?FLATK:!!UIP.flat);
let FLATK=false;/* the plan that opened by itself stays until you choose something else to build */
function flatAuto(){if(houseWork())FLATK=true;else if(gSel||gTool==='erase'&&gCat!=='kit')FLATK=false;}
function flatToggle(){const on=!flatOn();UIP.flat=on;saveUI();SFX.click();gGhost=null;toast(on?'Floor plan: every wall is one tile, seen from straight above.':'Normal view. The floor plan button brings the plan back.');renderGarden();}
const FLATC={ink:'#33200f',wall:'#7a4a26',glass:'#8fdcff',door:'#ffd166',item:'#e8c898',tree:'#3f8f46',tree2:'#6cbd55',stone:'#8b929c',fence:'#a9744a'};
const fbox=(x,y,w,h,c)=>{cx.fillStyle=c;cx.fillRect(x,y,w,h);};
/* one piece as blocks. o may also be a piece that is only planned */
function flatPiece(o,a){const d=dd(o),X=o.x*T,Y=o.y*T,w=d.w*T,h=d.h*T,C=FLATC,p=PS;cx.globalAlpha=a||1;
  if(isKit(o)){const c=WCOL[o.v||0],nb=(i,j)=>isKit(gObj.get(gk(o.x+i,o.y+j)))||PENDK.has(gk(o.x+i,o.y+j)),side=nb(0,-1)&&nb(0,1)||(nb(0,-1)||nb(0,1))&&!(nb(-1,0)||nb(1,0));
    fbox(X,Y,T,T,C.wall);fbox(X+p*3,Y+p*3,T-p*6,T-p*6,c);fbox(X+p*3,Y+p*3,T-p*6,p,shade(c,0.35));
    if(!nb(0,-1))fbox(X,Y,T,p,C.ink);if(!nb(0,1))fbox(X,Y+T-p,T,p,C.ink);if(!nb(-1,0))fbox(X,Y,p,T,C.ink);if(!nb(1,0))fbox(X+T-p,Y,p,T,C.ink);
    if(o.t==='hwin'){side?(fbox(X+T/2-p*3,Y,p*6,T,C.ink),fbox(X+T/2-p*2,Y+p,p*4,T-p*2,C.glass)):(fbox(X,Y+T/2-p*3,T,p*6,C.ink),fbox(X+p,Y+T/2-p*2,T-p*2,p*4,C.glass));}
    if(o.t==='hdoor'){fbox(X,Y,T,T,'#c48e5b');side?(fbox(X,Y,T,p*2,C.ink),fbox(X,Y+T-p*2,T,p*2,C.ink),fbox(X+T/2-p*2,Y+p*2,p*4,T-p*4,C.door)):(fbox(X,Y,p*2,T,C.ink),fbox(X+T-p*2,Y,p*2,T,C.ink),fbox(X+p*2,Y+T/2-p*2,T-p*4,p*4,C.door));}
    cx.globalAlpha=1;return;}
  if(d.hang){fbox(X+p,Y+T-p*5,w-p*2,p*4,C.ink);fbox(X+p*2,Y+T-p*4,w-p*4,p*2,C.door);cx.globalAlpha=1;return;}
  if(d.rug){fbox(X+p,Y+p,w-p*2,h-p*2,'#8c2f3c');fbox(X+p*2,Y+p*2,w-p*4,h-p*4,'#d9606a');fbox(X+p*4,Y+p*4,w-p*8,h-p*8,'#c8434f');cx.globalAlpha=1;return;}
  if(d.top){circle(X+T/2,Y+T/2,p*3.4,C.ink);circle(X+T/2,Y+T/2,p*2.4,'#fff3d6');cx.globalAlpha=1;return;}
  if(d.cat==='tree'||d.cat==='flower'||d.cat==='wild'||WILD[o.t]){const st=o.t==='boulder',big=d.cat==='tree'||st,r=Math.min(w,h)/2-(big?p*2:p*4.5);circle(X+w/2,Y+h/2,r,C.ink);circle(X+w/2,Y+h/2,r-p,st?C.stone:d.cat==='flower'?'#e87aa5':C.tree);circle(X+w/2-p,Y+h/2-p,r*0.55,st?'#b5bbc1':d.cat==='flower'?'#ffd1e0':C.tree2);cx.globalAlpha=1;return;}
  if(d.join){fbox(X+p*3,Y+p*3,T-p*6,T-p*6,C.ink);fbox(X+p*4,Y+p*4,T-p*8,T-p*8,C.fence);cx.globalAlpha=1;return;}
  fbox(X+p,Y+p,w-p*2,h-p*2,C.ink);fbox(X+p*2,Y+p*2,w-p*4,h-p*4,C.item);const q=Math.min(w,h)-p*4;if(!d.furn)drawPiece(o.t,o.v||0,X+(w-q)/2,Y+(h-q)/2,q);else label(FURN[d.furn].e||'🪑',X+w/2,Y+h/2+7,18);
  /* the front of it: a small yellow edge */const r=o.r||0;cx.fillStyle=C.door;if(r===0)cx.fillRect(X+w/2-p*3,Y+h-p*2,p*6,p);else if(r===2)cx.fillRect(X+w/2-p*3,Y+p,p*6,p);else if(r===1)cx.fillRect(X+w-p*2,Y+h/2-p*3,p,p*6);else cx.fillRect(X+p,Y+h/2-p*3,p,p*6);cx.globalAlpha=1;}
let PENDK=new Set();
function drawFlat(){PENDK=new Set();for(const e of PEND.l)if(e.t==='hwall'||e.t==='hwin'||e.t==='hdoor')PENDK.add(gk(e.x,e.y));const x0=camX/T-4,y0=camY/T-4,x1=(camX+W/zoom)/T+1,y1=(camY+H/zoom)/T+1,see=o=>o.x>x0&&o.y>y0&&o.x<x1&&o.y<y1,L=[[],[],[],[]];
  for(const o of HM.deco){if(!see(o))continue;const d=DECO[o.t];if(d.g||WILD[o.t]&&isCut(o))continue;L[d.rug?0:d.hang?2:d.top?3:1].push(o);}
  for(const l of L.slice(0,1))for(const o of l)flatPiece(o);
  for(const k in ST){const v=HM.st[k];if(!v||k==='farm')continue;const d=sd(k),X=v[0]*T,Y=v[1]*T;fbox(X,Y,d.w*T,d.h*T,FLATC.ink);fbox(X+PS,Y+PS,d.w*T-PS*2,d.h*T-PS*2,'#b98a5a');label(ST[k].e,X+d.w*T/2,Y+d.h*T/2+4,24);if(d.w>1)label(ST[k].n,X+d.w*T/2,Y+d.h*T-6,12,'#fff');}
  for(const l of L.slice(1))for(const o of l)flatPiece(o);
  circle(P.x,P.y,13,FLATC.ink);circle(P.x,P.y,10.5,'#ffd166');label('🧍',P.x,P.y+6,15);}
/* the tile under the mouse or the finger, with its row and its column, so walls end up in line */
let MPOS=null;cv.addEventListener('mousemove',e=>{MPOS={x:e.clientX,y:e.clientY};});cv.addEventListener('mouseleave',()=>{MPOS=null;});cv.addEventListener('touchstart',()=>{MPOS=null;},{passive:true});
function aimTile(){if(gTouch&&!gTouch.two&&gTouch.lx!==undefined&&(gTool!=='pan'||gTouch.a))return gTile(gTouch.lx,gTouch.ly);if(gTool==='pan')return null;if(MPOS)return gTile(MPOS.x,MPOS.y);const e=PEND.l[PEND.l.length-1];return e?{x:e.x,y:e.y}:null;}
function aimDraw(x0,y0,x1,y1){const t=aimTile();if(!t||!flatOn()&&!houseWork())return;const c='rgba(255,236,150,0.24)';cx.fillStyle=c;cx.fillRect(x0*T,t.y*T,(x1-x0)*T,T);cx.fillRect(t.x*T,y0*T,T,(y1-y0)*T);cx.fillStyle='#fff';const p=PS;for(const [a,b,w,h] of [[0,0,T,p],[0,T-p,T,p],[0,0,p,T],[T-p,0,p,T]])cx.fillRect(t.x*T+a,t.y*T+b,w,h);}
/* in the normal view: the tiles a piece really stands on, drawn over everything */
function footDraw(){if(flatOn()||!buildMode)return;const f=(x,y,w,h)=>{cx.strokeStyle='rgba(43,24,10,0.8)';cx.lineWidth=PS*3;cx.strokeRect(x*T+PS,y*T+PS,w*T-PS*2,h*T-PS*2);cx.strokeStyle='#eafff0';cx.lineWidth=PS;cx.strokeRect(x*T+PS,y*T+PS,w*T-PS*2,h*T-PS*2);};if(gGhost&&gSel){const d=gDef();f(gGhost.x,gGhost.y,d.w,d.h);}for(const e of PEND.l)if(!DECO[e.t]||!DECO[e.t].g){const d=pdim(e);f(e.x,e.y,d.w,d.h);}}
/* ---------- draw a room as a box ---------- */
const roomBox=()=>{const u=gTouch;if(gTool!=='room'||!u||!u.a||!u.slid)return null;return[Math.min(u.a.x,u.b.x),Math.min(u.a.y,u.b.y),Math.abs(u.a.x-u.b.x)+1,Math.abs(u.a.y-u.b.y)+1];};
function roomTool(){gSel=null;gPick=null;gGhost=null;gRot=0;gVar=kitCol();gOwn=false;gPaint=false;gTool='room';SFX.click();toast('Drag from one corner to the other. Walls, floor and a door come along.');renderGarden();}
function roomEnd(b){const [x,y,w,h]=b;if(w<3||h<3){gSay('A room needs at least 3 tiles each way.');return;}if(w>30||h>30){gSay('That is too large. 30 tiles is the most.');return;}gSel=`%${w}x${h}`;gAsk(x,y,false,true);checkQuests();save();renderGarden();}
function roomDraw(){const b=roomBox();if(!b)return;const [x,y,w,h]=b,ok=w>2&&h>2;for(let j=0;j<h;j++)for(let i=0;i<w;i++){const e=!i||!j||i===w-1||j===h-1,dr=j===h-1&&roomDoors(w).includes(i);cx.fillStyle=!ok?'rgba(230,57,70,0.45)':dr?'rgba(255,209,102,0.85)':e?'rgba(122,74,38,0.8)':'rgba(214,165,113,0.5)';cx.fillRect((x+i)*T,(y+j)*T,T,T);}}
/* ---------- hold still, then drag: a box that chooses pieces ---------- */
function boxFrom(x,y){const p=gPick;selClear();if(p){if(p.grp){for(const o of p.grp)SEL.o.add(o);for(const k of p.sts)SEL.st.add(k);}else if(p.st)SEL.st.add(p.st);else selPut(p.o,true);}
  gPick=null;gSel=null;gGhost=null;gTool='area';HOLDIN=false;renderGarden();setCamera();const t=gTile(x,y);gTouch={x,y,lx:x,ly:y,cx:gCam.x,cy:gCam.y,a:t,b:t,has:false,hb:true};tone(520,0.08,'triangle',0.05,200);rumble(0.2,25);}
function boxTick(){shopTick();goalTick();snapTick();if(!buildMode||scene!=='island'||paused||gTool!=='pan')return;const u=gTouch;if(!u||u.two||u.slid||u.drag||u.pd||u.t0===undefined||time-u.t0<0.34)return;boxFrom(u.lx,u.ly);}
/* ---------- the list: rows that a mouse can pull and roll, or a big grid ---------- */
const finePtr=()=>{try{return matchMedia('(pointer:fine)').matches;}catch(e){return false;}};
const bigList=()=>UIP.list===undefined?finePtr():!!UIP.list;
function listClass(){document.body.classList.toggle('dgrid',bigList());}
function listToggle(){UIP.list=bigList()?0:1;saveUI();SFX.click();listClass();scene==='island'?renderGarden():renderDrawer();}
const rowOf=e=>{const r=e.target.closest&&e.target.closest('.dlist,.tabs');return r&&r.scrollWidth>r.clientWidth+2?r:null;};
addEventListener('wheel',e=>{const r=rowOf(e);if(!r||e.ctrlKey||r.scrollHeight>r.clientHeight+2&&r.matches('.dlist'))return;const d=Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:e.deltaY;r.scrollLeft+=d*(e.deltaMode===1?33:1);e.preventDefault();},{passive:false});
let RDRAG=null;
addEventListener('mousedown',e=>{const r=e.button===0&&rowOf(e);RDRAG=r?{r,x:e.clientX,s:r.scrollLeft,on:false}:null;});
addEventListener('mousemove',e=>{if(!RDRAG)return;const d=e.clientX-RDRAG.x;if(Math.abs(d)>6)RDRAG.on=true;if(RDRAG.on){RDRAG.r.scrollLeft=RDRAG.s-d;e.preventDefault();}});
addEventListener('mouseup',()=>{if(RDRAG&&RDRAG.on){const stop=e=>{e.stopPropagation();e.preventDefault();};addEventListener('click',stop,{capture:true,once:true});setTimeout(()=>removeEventListener('click',stop,true),40);}RDRAG=null;});
/* the two view buttons beside your gold */
function viewBtns(top){const w=el('span','vbt'),f=el('button','btn sm'+(flatOn()?'':' ghost'),W<400||land()&&top.querySelector('.walkb')?'🗺️':land()||W<500?'🗺️ Plan':'🗺️ Floor plan');f.title='See the island from straight above (F)';f.onclick=()=>{audio();flatToggle();};w.appendChild(f);if(!land()){const l=el('button','btn sm ghost',W<500?bigList()?'☰':'⊞':bigList()?'☰ One row':'⊞ Show all');l.title='How the pieces below are shown';l.onclick=()=>{audio();listToggle();};w.appendChild(l);}if(HOUSES.length&&!flatOn()&&!(land()&&top.querySelector('.walkb'))){const o=el('button','btn sm'+(UIP.wup?'':' ghost'),W<500||land()?(UIP.wup?'🧱⬇':'🧱⬆'):UIP.wup?'🧱 Walls down':'🧱 Walls up');o.title=UIP.wup?'Put the walls down, so you can reach everything':'Put the walls up, so you see the house as it is';o.onclick=()=>{audio();SFX.click();UIP.wup=UIP.wup?0:1;WSEE=0;saveUI();toast(UIP.wup?'Walls are up while you build.':'Walls are down while you build.');renderGarden();};w.appendChild(o);}if(INS.on&&!flatOn()){const o=el('button','btn sm'+(INS.wide?' ghost':''),W<500||land()?'🏠':INS.wide?'🏠 Only inside':'🏠 Inside');o.title=INS.wide?'Show only the house':'Show the island around it';o.onclick=()=>{audio();SFX.click();if(INS.wide){const h=inHouse();if(h)gCam={x:(h.x0+h.x1+1)/2*T,y:(h.y0+h.y1+1)/2*T};}insWide(!INS.wide);};w.appendChild(o);}top.appendChild(w);}
/* ---------- put away: one place that shows everything ---------- */
const awayList=()=>{const l=[];for(const k in S.bulbs){const id=stockT(k);if(S.bulbs[k]>0&&DECO[id])l.push([id,stockV(k),S.bulbs[k]]);}for(const f in S.furn)if(S.furn[f]>0&&DECO['f_'+f])l.push(['f_'+f,0,S.furn[f]]);return l;};
const awayN=()=>awayList().reduce((a,q)=>a+q[2],0);
const AWAY={n:0,t:0,m:new Map(),off:0};
function awayAdd(o){if(AWAY.off||!started||!o.nw&&!o.t.startsWith('f_'))return;AWAY.n++;AWAY.t=0.18;const n=DECO[o.t].n;AWAY.m.set(n,(AWAY.m.get(n)||0)+1);}
function awayTick(dt){if(!AWAY.n)return;AWAY.t-=dt;if(AWAY.t>0)return;const [n,q]=[...AWAY.m][0];toast(`📦 ${AWAY.m.size>1?`${AWAY.n} pieces`:q>1?`${q} × ${n}`:n} put away. Take ${AWAY.n>1?'them':'it'} out again in 🔨 Build, 📦 Put away.`);AWAY.n=0;AWAY.m.clear();}
function openAway(){closePanel();if(scene!=='island'){toast('Go outside first. In the cottage it is under 📦 in the building list.');return;}startGarden(true);if(!buildMode)return;gCat='own';renderGarden();}
