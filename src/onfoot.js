/* ================= ON FOOT: near and far view, walking while you build, choosing many things at once ================= */
/* ---------- how near the camera is. Whole steps only: one pixel of the game is always 2, 4 or 8 dots of the screen ---------- */
const ZOOMS=[1,2,3,4,5,6,8,10,12];
const zoomOk=n=>n/DPR/PS>=0.5||n===homeSize();
const playSize=()=>{const h=homeSize(),l=ZOOMS.filter(n=>n>1&&zoomOk(n)),i=clamp(l.indexOf(h)+(UIP.zm||0),0,l.length-1);/* the temple needs room: the wells must stay in sight */if(scene==='dungeon'&&D&&D.floor===RAIDF&&i>0&&l[i-1]/DPR>=1.2)return l[i-1];return l[i];};
const fishSize=()=>{const base=playSize(),want=base*1.32,l=ZOOMS.filter(n=>n>=base&&n/DPR/PS<=Math.min(W,H)/215);if(!l.length)return base;let b=base;for(const n of l)if(Math.abs(Math.log(n/want))<Math.abs(Math.log(b/want)))b=n;return Math.max(base,b);};
const zoomName=()=>{const h=homeSize(),n=playSize();return n>h?'Near':n<h?'Far':'Normal';};
/* one step nearer (1) or farther (-1). sx, sy: the spot on the screen that stays where it is */
function zoomStep(d,sx,sy){if(!started||EYE||ARR)return false;
  if(scene==='island'&&buildMode&&gCam){const i=ZOOMS.indexOf(sizeFor(gZoom,1)),n=ZOOMS[clamp(i+d,0,ZOOMS.length-1)];if(n===ZOOMS[i]||n/DPR/PS<0.3)return false;const a=sx===undefined?null:screenToWorld(sx,sy);gZoom=n/DPR/PS;setCamera();if(a){const b=screenToWorld(sx,sy);gCam.x=clamp(gCam.x+a.x-b.x,0,island.w);gCam.y=clamp(gCam.y+a.y-b.y,0,island.h);}return true;}
  if(scene==='house'){const z=clamp((UIP.hz||0)+d,-1,2);if(z===(UIP.hz||0))return false;UIP.hz=z;saveUI();return true;}
  const l=ZOOMS.filter(n=>n>1&&zoomOk(n)),h=l.indexOf(homeSize()),i=l.indexOf(playSize()),j=clamp(i+d,0,l.length-1);if(i===j)return false;UIP.zm=j-h;saveUI();return true;}
let WHEEL={a:0,t:-9};
cv.addEventListener('wheel',e=>{e.preventDefault();if(!started)return;const dy=e.deltaY||e.deltaX;if(e.shiftKey&&handOn()&&!HAND.er){if(time-WHEEL.t>0.12){WHEEL.t=time;handNext(dy>0?1:-1);}return;}
  if(time-WHEEL.t>0.4||Math.sign(dy)!==Math.sign(WHEEL.a))WHEEL.a=0;WHEEL.a+=dy*(e.deltaMode===1?33:1);if(Math.abs(WHEEL.a)<50||time-WHEEL.t<0.16)return;const d=WHEEL.a>0?-1:1;WHEEL.a=0;WHEEL.t=time;zoomStep(d,e.clientX,e.clientY);},{passive:false});

/* ---------- walking in build mode: a small stick on the left, or WASD and the arrows ---------- */
const BST={id:null,dx:0,dy:0,touch:false};
addEventListener('touchstart',()=>{BST.touch=true;},{capture:true,passive:true});cv.addEventListener('mousemove',e=>{if(e.movementX||e.movementY)BST.touch=BST.touch&&time-(BST.tt||0)<1;},true);
const gMini=()=>!!gPick||gTool==='area';/* the small bar */
/* the stick stays clear of the drawer and of the green and red bar */
function stickAt(){const R=46;let x=R+16,y=H-R-16;for(const q of ['#drawer','#plan']){const r=vis(q)&&$(q).getBoundingClientRect();if(r&&r.left<x+R+6&&r.bottom>y-R&&r.top<y+R+6)y=r.top-R-12;}return{x,y:Math.max(R+70,y),R};}
const stickOn=()=>buildMode&&BST.touch&&!paused&&started&&!PAD.on;
function stickDown(t){if(!stickOn()||BST.id!==null)return false;const s=stickAt();if(Math.hypot(t.clientX-s.x,t.clientY-s.y)>s.R+8)return false;BST.id=t.identifier;stickMove(t);return true;}
function stickMove(t){const s=stickAt(),x=(t.clientX-s.x)/(s.R-8),y=(t.clientY-s.y)/(s.R-8),m=Math.max(1,Math.hypot(x,y));BST.dx=x/m;BST.dy=y/m;}
function stickUp(){BST.id=null;BST.dx=BST.dy=0;}
/* the fingers that are not on the stick */
const buildFingers=e=>[...e.touches].filter(t=>t.identifier!==BST.id);
function drawStick(){if(!stickOn())return;const s=stickAt();cx.globalAlpha=BST.id===null?0.72:1;circle(s.x,s.y,s.R,'#2a1508');circle(s.x,s.y,s.R-3,'#a9693a');circle(s.x,s.y,s.R-7,'#5c3a1a');for(const [i,j] of [[1,0],[-1,0],[0,1],[0,-1]]){const x=s.x+i*(s.R-15),y=s.y+j*(s.R-15);cx.fillStyle='#e9c07a';cx.beginPath();cx.moveTo(x+i*5,y+j*5);cx.lineTo(x-j*5-i*2,y+i*5-j*2);cx.lineTo(x+j*5-i*2,y-i*5-j*2);cx.fill();}
  circle(s.x+BST.dx*18,s.y+BST.dy*18,17,'#2a1508');circle(s.x+BST.dx*18,s.y+BST.dy*18,14.5,'#f6d59a');label('🚶',s.x+BST.dx*18,s.y+BST.dy*18+6,16);cx.globalAlpha=1;}
function buildWalk(dt){boxTick();awayTick(dt);if(!buildMode||paused||sleepFade>0)return;let mx=BST.dx,my=BST.dy;if(keys.has('w')||keys.has('arrowup'))my-=1;if(keys.has('s')||keys.has('arrowdown'))my+=1;if(keys.has('a')||keys.has('arrowleft'))mx-=1;if(keys.has('d')||keys.has('arrowright'))mx+=1;
  const l=Math.hypot(mx,my);P.moving=false;if(l>0.15){P.fx=mx/l;P.fy=my/l;const sp=195*Math.min(1,l)*dt;
    if(scene==='island'){islandMove(P,P.fx*sp,P.fy*sp);solidsOut(P);if(!dry(P.x,P.y)){if(P.okX!==undefined&&dry(P.okX,P.okY)){P.x=P.okX;P.y=P.okY;}else pushAllOut();}else{P.okX=P.x;P.okY=P.y;}}
    else{const R=room();P.x=clamp(P.x+P.fx*sp,P.r+4,R.w-P.r-4);P.y=clamp(P.y+P.fy*sp,2*T+4,R.h-P.r);for(const p of hPl())if(FURN[p.t].block)pushOut(P,furnRect(p,6));}
    P.walk+=sp;P.moving=true;const c=scene==='island'?gCam:hCam;if(c){const k=Math.min(1,dt*7);c.x+=(P.x-c.x)*k;c.y+=(P.y-c.y)*k;if(gTouch&&!gTouch.two){gTouch.cx=c.x;gTouch.cy=c.y;gTouch.x=gTouch.lx||gTouch.x;gTouch.y=gTouch.ly||gTouch.y;}}}
  /* a finger resting at the edge keeps the view going while you drag something or pull a box */
  if(scene==='island'&&gTouch&&!gTouch.two&&gTouch.lx!==undefined&&(gTouch.a&&(gTouch.slid||gTouch.hb&&0)||gTouch.pd||gTouch.drag&&gTouch.drag.moved)){const x=gCam.x,y=gCam.y;gEdge(gTouch.lx,gTouch.ly,dt*60*0.7);if(gCam.x!==x||gCam.y!==y){setCamera();gMove(gTouch.lx,gTouch.ly,true);}}}
/* keys while building. Nothing here fights, eats or opens the bag */
function buildKey(k,e){if(!buildMode)return false;if(k==='+'||k==='='){zoomStep(1);return true;}if(k==='-'){zoomStep(-1);return true;}if(k==='escape'||k==='m')return false;
  if(e&&(e.ctrlKey||e.metaKey)&&k!=='z')return true;const isl=scene==='island',hit=t=>{const b=btnBy(t);if(b&&!b.disabled)b.click();};
  if(k==='f'&&isl)flatToggle();else if(k==='v'&&isl)mirToggle();else if(k==='r')hit('↻');else if(k==='c')hit('🎨');else if(k==='z'&&isl){gUndoLast();renderGarden();}else if((k==='x'||k==='delete'||k==='backspace')&&isl){if(gPick)pickAway();else if(gTool==='area'){if(selN())selAway();}else hit('🧽');}else if(k==='g'&&isl){if(gTool!=='area')selStart();}else if(k==='enter'&&isl){if(gPick){SFX.click();gPick=null;renderGarden();}else if(gTool==='area')selMove();}
  return true;}

/* ---------- choosing many things: boxes add up, a tap adds or takes away one ---------- */
const SEL={o:new Set(),st:new Set(),last:null,wild:false,sub:false};
const selN=()=>SEL.o.size+SEL.st.size;
function selClear(){SEL.o.clear();SEL.st.clear();SEL.last=null;SEL.sub=false;}
function selStart(keep){if(!keep)selClear();gTool='area';gSel=null;gGhost=null;gPick=null;SFX.click();if(!S.hsel){S.hsel=1;toast('Drag boxes over what you want. Each box adds more, a tap adds or takes away one piece. Two fingers slide the map.');}renderGarden();}
const selHas=h=>!!h&&(h.st?SEL.st.has(h.st):SEL.o.has(h.o));
function selPut(o,on){for(const q of [o,...attached(o)])on?SEL.o.add(q):SEL.o.delete(q);}
function selHit(x,y){const w=screenToWorld(x,y),g=gGround.get(gk(Math.floor(w.x/T),Math.floor(w.y/T)));return gHit(w.x,w.y)||(g?{o:g}:null);}
function selTap(x,y){const h=selHit(x,y);if(!h){gSay('Nothing stands there.');return;}const on=!selHas(h);if(h.st)on?SEL.st.add(h.st):SEL.st.delete(h.st);else{selPut(h.o,on);SEL.last=on?h.o:null;}tone(on?560:360,0.06,'triangle',0.05);renderGarden();}
/* a box takes everything that lies in it for at least half */
function selBox(x0,y0,x1,y1){const half=o=>{let n=0,m=0;eachT(o,(k,x,y)=>{m++;if(x>=x0&&y>=y0&&x<=x1&&y<=y1)n++;});return n*2>=m;},was=selN(),wild=o=>o.f&&!o.nw;
  let l=S.deco.filter(half);if(SEL.sub){for(const o of l)selPut(o,false);for(const k of [...SEL.st]){const q=sd(k),v=S.st[k];if(v&&v[0]+q.w>x0&&v[1]+q.h>y0&&v[0]<=x1&&v[1]<=y1)SEL.st.delete(k);}}
  else{const sts=Object.keys(ST).filter(k=>{if(!S.st[k])return false;const q=sd(k),[a,b]=S.st[k],w=Math.min(x1+1,a+q.w)-Math.max(x0,a),h=Math.min(y1+1,b+q.h)-Math.max(y0,b);return w>0&&h>0&&w*h*2>=q.w*q.h;}),own=l.filter(o=>!wild(o));if(!SEL.wild&&(own.length||sts.length||was))l=own;for(const o of l){const d=DECO[o.t];if((d.hang||d.top)&&!l.includes(gObj.get(gk(o.x,o.y))))continue;selPut(o,true);}for(const k of sts)SEL.st.add(k);SEL.last=null;}
  const n=selN()-was;if(!n)gSay(SEL.sub?'Nothing you chose lies in that box.':'Nothing new in that box.');else{popText((x0+x1+1)/2*T,(y0+y1+1)/2*T,(n>0?'+':'')+n,'#ffd166',1);tone(n>0?620:360,0.07,'triangle',0.05);}renderGarden();}
/* everything of the same kind that touches the last piece you tapped */
function selSame(){const o=SEL.last;if(!o)return;const jg=DECO[o.t].jg,same=q=>q&&(q.t===o.t||jg&&DECO[q.t].jg===jg),M=layOf(dd(o)),q=[o],seen=new Set(q);while(q.length){const c=q.pop();selPut(c,true);eachT(c,(k,x,y)=>{for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){const n=M.get(gk(x+i,y+j));if(same(n)&&!seen.has(n)){seen.add(n);q.push(n);}}});}SFX.click();renderGarden();}
function selGroup(){for(const o of [...SEL.o])if(!S.deco.includes(o))SEL.o.delete(o);for(const k of [...SEL.st])if(!S.st[k])SEL.st.delete(k);if(!selN())return null;return mkGroup([...SEL.o],[...SEL.st],'area');}
function selMove(){const g=selGroup();if(!g){gSay('Choose something first.');return false;}gPick=g;gTool='pan';SFX.click();renderGarden();if(!S.hmv){S.hmv=1;toast('Drag it, or tap where it should go.');}return true;}
function selAway(){const g=selGroup();if(!g)return;if(grpAway(g)){selClear();renderGarden();}}
function selAgain(){const g=gPick;selClear();for(const o of g.grp)SEL.o.add(o);for(const k of g.sts)SEL.st.add(k);selStart(true);}
/* the bar under the map while you choose */
function selBar(d){const n=selN(),t=el('div','dtop pickbar',`<span><b>${n?`${n} chosen`:'Choose pieces'}</b><small>${SEL.sub?'Boxes take away now':BST.touch?'Drag a box, or tap one':'Drag a box, or click one. Right button slides the map'}</small></span>`),q=el('div','dbtns');const K=(l,f,c,off)=>{const b=el('button','btn sm'+(c||''),l);b.disabled=!!off;b.onclick=()=>{audio();f();};q.appendChild(b);return b;};
  K('✥ Move',selMove,'',!n);K('🧽 Put away',selAway,' ghost',!n);K(SEL.sub?'➖ Take away':'➕ Add',()=>{SEL.sub=!SEL.sub;SFX.click();renderGarden();},SEL.sub?'':' ghost');if(SEL.last&&SEL.o.has(SEL.last))K('🔗 All that touch',selSame,' ghost');K('🌿 Wild',()=>{SEL.wild=!SEL.wild;SFX.click();toast(SEL.wild?'Boxes take wild trees and plants too.':'Boxes leave wild trees and plants alone.');renderGarden();},SEL.wild?'':' ghost');K('Clear',()=>{selClear();SFX.click();renderGarden();},' ghost',!n);K('↩',()=>{gUndoLast();renderGarden();},' ghost',!gUndo.length);K('✓ Done',()=>{selClear();SFX.click();gTool='pan';renderGarden();});t.appendChild(q);d.appendChild(t);}
function selDraw(){if(gTool!=='area'||!buildMode||scene!=='island')return;const k=0.3+0.1*Math.sin(time*5),tile=(x,y)=>{cx.fillStyle=`rgba(255,214,90,${k})`;cx.fillRect(x*T,y*T,T,T);};const on=new Set();for(const o of SEL.o)eachT(o,(q,x,y)=>on.add(q));for(const s of SEL.st)if(S.st[s]){const q=sd(s);for(let j=0;j<q.h;j++)for(let i=0;i<q.w;i++)on.add(gk(S.st[s][0]+i,S.st[s][1]+j));}
  for(const q of on){const x=Math.floor(q/1000),y=q%1000;if((x+2)*T<camX||(y+2)*T<camY||x*T>camX+W/zoom||y*T>camY+H/zoom)continue;tile(x,y);cx.fillStyle='#ffd166';if(!on.has(gk(x-1,y)))cx.fillRect(x*T,y*T,PS,T);if(!on.has(gk(x+1,y)))cx.fillRect((x+1)*T-PS,y*T,PS,T);if(!on.has(gk(x,y-1)))cx.fillRect(x*T,y*T,T,PS);if(!on.has(gk(x,y+1)))cx.fillRect(x*T,(y+1)*T-PS,T,PS);}
  const u=gTouch;if(u&&u.a&&(u.slid||u.hb)){const x=Math.min(u.a.x,u.b.x)*T,y=Math.min(u.a.y,u.b.y)*T,w=(Math.abs(u.a.x-u.b.x)+1)*T,h=(Math.abs(u.a.y-u.b.y)+1)*T;cx.fillStyle=SEL.sub?'rgba(230,57,70,0.25)':'rgba(255,209,102,0.25)';cx.fillRect(x,y,w,h);cx.strokeStyle=SEL.sub?'#ff5d73':'#ffd166';cx.lineWidth=4;cx.strokeRect(x,y,w,h);}}
