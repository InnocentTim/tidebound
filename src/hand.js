/* ================= HAND: build while you walk =================
   The bar at the bottom also holds your building pieces. A piece you pick stays in your hand: a tap, a line with the finger
   or a held Place button puts it down, and you keep walking all the time. */
let HAND=null,HTOUCH=null,HPUT=null,HMOUSE=null,hWarm=0;
const HSTART=[['dirt',0],['gravel',0],['fence',0],['tallgrass',0],['tulip',0],['bush',0],['fern',0]];
const handCan=()=>started&&scene==='island'&&HM===S&&!dead&&!ARR&&!EYE&&!FISHING;
const handOn=()=>!!HAND&&handCan()&&!buildMode;
/* the pieces used last keep their place in the bar, a new one comes in front */
function lastPieces(){if(!Array.isArray(S.qb))S.qb=HSTART.map(q=>q.slice());S.qb=S.qb.filter(q=>q&&DECO[q[0]]&&q[1]<Math.max(DECO[q[0]].vars,8)).slice(0,14);return S.qb;}
function lastAdd(t,v){if(!DECO[t]||DECO[t].tool)return;const l=lastPieces(),i=l.findIndex(q=>q[0]===t);if(i>=0){l[i][1]=v;if(i>5)l.unshift(l.splice(i,1)[0]);}else l.unshift([t,v]);if(l.length>14)l.length=14;}
const slotOf=q=>`#${q[0]}|${q[1]}`;
function handBar(n){return[...lastPieces().slice(0,Math.max(1,n-2)).map(slotOf),'#erase','#more'];}
function handTake(t,v,r){HAND=t==='erase'?{er:1}:{t,v:v||0,r:r||0};HTOUCH=HPUT=null;S.barm='build';if(t!=='erase'&&!lastPieces().slice(0,6).some(q=>q[0]===t&&q[1]===(v||0)))lastAdd(t,v||0);if(!S.hh){S.hh=1;toast('Tap where it goes, or draw a line with your finger. Holding Place while you walk works too.');}}
function handOff(){HAND=HTOUCH=HPUT=null;}
function handPick(id){SFX.click();if(HAND&&id===`#${HAND.t}|${HAND.v}`&&planAsk())return;if(id==='#more'){handOff();gCat='last';startGarden(true);return;}if(id==='#erase'){if(HAND&&HAND.er)handOff();else handTake('erase');return;}const [t,v]=id.slice(1).split('|');if(HAND&&HAND.t===t){handOff();return;}const w=gLevel()<DECO[t].lv&&!stockN(t,+v);if(w){toast(`${DECO[t].n} unlocks when your garden reaches ${GLEVELS[DECO[t].lv].at} beauty.`);return;}handTake(t,+v);}
function handNext(d){const l=lastPieces().slice(0,5),i=l.findIndex(q=>HAND&&q[0]===HAND.t),q=l[(i+d+l.length)%l.length];if(q){SFX.click();handTake(q[0],q[1]);}}
/* lends the piece in your hand to the building tools */
function handUse(f){const o=[gSel,gVar,gRot,gOwn];gSel=HAND.t;gVar=HAND.v;gRot=HAND.r;gOwn=false;try{return f();}finally{[gSel,gVar,gRot,gOwn]=o;}}
const handDim=()=>dd({t:HAND.t,r:HAND.r}),handSmall=()=>HAND.er||handDim().w*handDim().h===1;
const handAnchor=t=>HAND.er?t:handUse(()=>gAnchor(t));
/* the spot in front of you. Ground goes under your feet first, then ahead */
function handSpot(){const px=Math.floor(P.x/T),py=Math.floor(P.y/T),fx=P.fx||0,fy=P.fy||0,h=Math.abs(fx)>=Math.abs(fy),dx=h?(fx<0?-1:1):0,dy=h?0:fy<0?-1:1;if(HAND.er)return{x:px+dx,y:py+dy};const d=handDim();
  if(d.g&&!d.sea&&HAND.t!=='pond'){const o=gGround.get(gk(px,py));if(!o||o.t!==HAND.t||(o.v||0)!==HAND.v)return{x:px,y:py};}
  return{x:dx>0?px+1:dx<0?px-d.w:px-Math.floor((d.w-1)/2),y:dy>0?py+1:dy<0?py-d.h:py-(d.h-1)};}
function handPut(x,y,quiet,tog){if(!handOn())return false;if(HAND.er)return handErase(x,y,quiet);const ok=handUse(()=>twoStep()&&HAND.t!=='lower'?planPut(x,y,!quiet,tog):gPlace(x,y,quiet));if(ok&&twoStep()&&HAND.t!=='lower'){if(!quiet)rumble(0.08,15);return true;}if(ok){HAND.n=0;solidsOut(P);if(!quiet)rumble(0.12,20);}return ok;}
function handErase(x,y,quiet,wx,wy){if(planTake(x,y))return true;const h=wx===undefined?null:gHit(wx,wy),o=h?h.o:gTop.get(gk(x,y))||gObj.get(gk(x,y))||gRug.get(gk(x,y))||gGround.get(gk(x,y));if(o)return gTake(o);if(!quiet&&(h&&h.st||stTile.get(gk(x,y))))gSay('Hold your finger on it to move it.');return false;}
/* how many you can still put down with what you own */
function handLeft(){if(HAND.n&&time<HAND.nt)return HAND.n;const t=HAND.t,d=DECO[t];let n=readyN(t,HAND.v);if(!d.made&&HAND.v<d.vars){const r=recOf(t,HAND.v);let k=r.g?Math.floor(S.gold/r.g):999;for(const i in r.m)k=Math.min(k,Math.floor(avail(i)/r.m[i]));n+=k*r.n;}n=Math.max(0,n-PEND.l.filter(e=>e.t===t).length-(PEND.one&&PEND.one.t===t?1:0));HAND.n=n>990?'∞':String(n);HAND.nt=time+0.4;return HAND.n;}
/* ---------- the big button: press to place, hold and walk to lay a row ---------- */
function handAct(){const q=handSpot(),b=!HAND.er&&handDim().block;HPUT={k:'',px:Math.floor(P.x/T),py:Math.floor(P.y/T)};if(!(b&&P.moving))handPut(q.x,q.y);handEnd();}
function handEnd(){checkQuests();save();}
function handTick(){if(!handOn()){HTOUCH=HPUT=null;if(HAND&&!handCan())HAND=null;return;}if(!HPUT)return;if(!actHeld()||paused){HPUT=null;return;}const x=Math.floor(P.x/T),y=Math.floor(P.y/T);if(x===HPUT.px&&y===HPUT.py)return;const o={x:HPUT.px,y:HPUT.py};HPUT.px=x;HPUT.py=y;
  /* what you cannot walk through stays behind you, like a trail. Everything else goes under you or ahead */
  if(!HAND.er&&handDim().block){if(handSmall())handPut(o.x,o.y,true);}else{const q=handSpot();handPut(q.x,q.y,true);}handEnd();}
/* ---------- finger and mouse ---------- */
const handWalkZone=(x,y)=>x<W*(land()?0.36:0.42)&&y>H*0.42;
/* true: the touch belongs to the piece in your hand, not to walking */
function handDown(id,x,y,mouse){if(!handOn())return false;if(HTOUCH)return !handWalkZone(x,y);{const g=!HAND.er&&planGrab(x,y);if(g){HTOUCH={id,x,y,pd:g};return true;}}if(!mouse&&handWalkZone(x,y)){HTOUCH={id,x,y,tap:time};return false;}HTOUCH={id,x,y};handDraw(x,y,true);return true;}
function handDraw(x,y,first){const h=HTOUCH,t=handAnchor(gTile(x,y));if(!handSmall()){if(twoStep()){if(first||!h.last||h.last.x!==t.x||h.last.y!==t.y)handPut(t.x,t.y);h.last=t;}else h.g=t;return;}if(first){const w=screenToWorld(x,y);if(HAND.er)handErase(t.x,t.y,false,w.x,w.y);else handPut(t.x,t.y,false,true);}else if(h.last&&(h.last.x!==t.x||h.last.y!==t.y))gLine(h.last,t,(a,b)=>handPut(a,b,true));h.last=t;}
function handMove(id,x,y){const h=HTOUCH;if(!h||h.id!==id)return false;if(h.tap!==undefined){if(Math.hypot(x-h.x,y-h.y)>12)HTOUCH=null;return false;}if(!handOn()){HTOUCH=null;return true;}if(h.pd){planDrag(h.pd,x,y);return true;}handDraw(x,y);return true;}
function handUp(id){const h=HTOUCH;if(!h||h.id!==id)return false;HTOUCH=null;if(!handOn())return false;if(h.pd)return true;if(h.tap!==undefined){if(time-h.tap<0.4){const t=handAnchor(gTile(h.x,h.y)),w=screenToWorld(h.x,h.y);if(HAND.er)handErase(t.x,t.y,false,w.x,w.y);else handPut(t.x,t.y,false,true);handEnd();}return false;}if(h.g)handPut(h.g.x,h.g.y);handEnd();return true;}
/* ---------- buttons, keys ---------- */
const handTurns=()=>HAND.t&&!(d=>d.g||d.join||d.hang||d.top||d.rug&&d.w===d.h)(DECO[HAND.t]);
function handButtons(){const L=land(),s=Math.min(W,H),R=L?clamp(H*0.098,33,46):Math.max(30,s*0.085),bx=W-R*1.4,by=H-R*1.5-barLift(),X=W-R*1.75,Y=H-R*1.7,at=(d,g)=>arc(X,Y,R*d,g),c='#ffd166',b=[];
  const spots=L?[at(2.3,172),at(2.35,128),at(2.3,84),at(3.95,88)]:[{x:bx-R*2.5,y:by+R*0.2},{x:bx-R*1.75,y:by-R*1.75},{x:bx+R*0.2,y:by-R*2.2},{x:W-R*0.95,y:by-R*3.9}],r=L?R*0.74:R*0.68;
  b.push({id:'act',...(L?{x:X,y:Y,r:R*1.18}:{x:bx-R*0.1,y:by-R*0.1,r:R*1.05}),l:'Place',col:'#ffffff'},{id:'h:off',...spots[0],r,l:'Done',col:'#ffffff',emo:'🏁'},{id:'h:undo',...spots[2],r,l:'Undo',col:c,emo:'↩',off:!gUndo.length&&!pendN()});
  if(!HAND.er&&DECO[HAND.t].vars>1&&HAND.v<DECO[HAND.t].vars)b.push({id:'h:col',...spots[1],r,l:'Colour',col:c,emo:'🎨'});if(!HAND.er&&handTurns())b.push({id:'h:turn',...spots[b.length>3?3:1],r,l:'Turn',col:c,emo:'↻'});return b;}
function handBtn(k){if(k==='off'){SFX.click();if(!planAsk())handOff();}else if(k==='undo'){gUndoLast();HAND.n=0;save();}else if(k==='turn'&&handTurns()){HAND.r=(HAND.r+1)%4;planSync(HAND.t,HAND.v,HAND.r);SFX.click();}else if(k==='col'&&HAND.t&&DECO[HAND.t].vars>1){HAND.v=(HAND.v+1)%DECO[HAND.t].vars;HAND.n=0;lastAdd(HAND.t,HAND.v);planSync(HAND.t,HAND.v,HAND.r);SFX.click();}}
function handKey(k){const m={r:'turn',c:'col',z:'undo',escape:'off'}[k];if(!m)return false;handBtn(m);return true;}
/* ---------- on screen ---------- */
const HPIC={};
/* a piece in its own pixels: ground as one tile, the rest as it stands */
function pieceArt(id,v,r){const d=DECO[id];if(!d.g)return(r&&!d.join?decoArtR({t:id,v,r},0):decoArt(id,v,d.join?3:0)).c;const k=id+'|'+v;if(HPIC[k])return HPIC[k];const a=makeCanvas(T,T),q=a.getContext('2d'),o=gGround;gGround=new Map([[0,0],[1,0],[0,1],[-1,0],[0,-1]].map(([x,y])=>[gk(x,y),{t:id}]));try{paintGround(q,{t:id,x:0,y:0,v});}finally{gGround=o;}const m=makeCanvas(T/PS,T/PS);m.getContext('2d').drawImage(pixelate(a),0,0,m.width,m.height);return HPIC[k]=m;}
/* whole steps of the screen's own dots, as large as fits */
function drawPiece(id,v,x,y,q){const a=pieceArt(id,v),D=cx.getTransform().a,N=q*D;let s=0.5;for(const n of [1,2,4,8])if(a.width*n<=N&&a.height*n<=N)s=n;const w=a.width*s/D,h=a.height*s/D;cx.imageSmoothingEnabled=false;cx.drawImage(a,Math.round((x+(q-w)/2)*D)/D,Math.round((y+(q-h)/2)*D)/D,w,h);cx.imageSmoothingEnabled=true;}
function drawHandSlot(id,X,Y,q){if(id==='#more'){label('+',X+q/2,Y+q*0.7,q*0.6,'#5a3216','center',900);return;}if(id==='#erase'){label('🧽',X+q/2,Y+q*0.66,q*0.52,'#fff');return;}const [t,v]=id.slice(1).split('|');cx.save();rrg(cx,X+2,Y+2,q-4,q-4,4);cx.clip();if(gLevel()<DECO[t].lv)cx.globalAlpha*=0.4;drawPiece(t,+v,X+3,Y+3,q-6);cx.restore();}
function handGhost(){const h=HTOUCH;if(h&&h.g)return h.g;if(h&&h.last)return h.last;if(HMOUSE&&time-HMOUSE.t<6)return handAnchor(gTile(HMOUSE.x,HMOUSE.y));return handSpot();}
function handGrid(g,d){const b=isKit(HAND)||kitTile(HAND)?rulerBox():null;gridLines(Math.max(1,g.x-5),Math.max(1,g.y-4),Math.min(gCols()-1,g.x+d.w+5),Math.min(gRows()-1,g.y+d.h+4),b);drawRuler(b);}
function drawHand(){if(!handOn()||paused)return;const g=handGhost(),d=HAND.er?{w:1,h:1}:handDim(),X=g.x*T,Y=g.y*T;if(HAND.er){const o=gTop.get(gk(g.x,g.y))||gObj.get(gk(g.x,g.y))||gRug.get(gk(g.x,g.y))||gGround.get(gk(g.x,g.y));cx.fillStyle=o?'rgba(255,209,102,0.45)':'rgba(255,255,255,0.22)';cx.fillRect(X,Y,T,T);return;}
  if(twoStep()&&(PEND.one&&PEND.one.t===HAND.t||HTOUCH&&HTOUCH.last)){handGrid(g,d);return;}
  const same=DECO[HAND.t].g&&(o=>o&&o.t===HAND.t&&(o.v||0)===HAND.v)(gGround.get(gk(g.x,g.y))),bad=!same&&handUse(()=>swapOld(g.x,g.y)?null:gWhyNot(HAND.t,g.x,g.y));
  handGrid(g,d);
  cx.fillStyle=bad||handLeft()==='0'?'rgba(230,57,70,0.42)':'rgba(128,237,153,0.42)';cx.fillRect(X,Y,d.w*T,d.h*T);
  if(d.g){const a=pieceArt(HAND.t,HAND.v);cx.globalAlpha=0.7;cx.drawImage(a,X,Y,T,T);cx.globalAlpha=1;}else drawDeco({t:HAND.t,x:g.x,y:g.y,v:HAND.v,r:HAND.r,ghost:1},0.7);
  const n=handLeft(),none=n==='0';label(none?`0 · ${needShort(recOf(HAND.t,HAND.v).m,recOf(HAND.t,HAND.v).g)}`:n,X+d.w*T+5,Y+d.h*T+6,17,'#fff','left',900);}
/* ---------- wild plants, to fill a garden right up ---------- */
addDeco({
  tallgrass:{n:'Tall grass',cat:'wild',p:2,b:1,aw:50,ah:48,vars:5},fern:{n:'Fern',cat:'wild',p:4,b:1,aw:62,ah:44,vars:3},wildmix:{n:'Wildflowers',cat:'flower',p:4,b:2,aw:50,ah:46,vars:4},shrub:{n:'Flowering shrub',cat:'wild',p:8,b:2,block:1,aw:66,ah:58,vars:5},
  curl:{n:'Giant curly fern',cat:'wild',p:20,b:4,block:1,aw:70,ah:118,vars:3},toads:{n:'Toadstools',cat:'wild',p:6,b:2,aw:48,ah:38,vars:4},mlog:{n:'Mossy log',cat:'wild',w:2,p:14,b:3,block:1,aw:92,ah:44},bigleaf:{n:'Jungle leaves',cat:'wild',p:6,b:2,aw:72,ah:58,vars:2},
  lawn:{n:'Lush grass',cat:'path',g:1,p:2,b:1,vars:3},straw:{n:'Straw floor',cat:'path',g:1,p:3,b:1}
});
Object.assign(RC,{tallgrass:'fiber:1 x4',fern:'fiber:1 x2',wildmix:'fiber:1 x2',shrub:'fiber:3',curl:'fiber:4 resin:1',toads:'fiber:1 x2',mlog:'wood:3 fiber:1',bigleaf:'fiber:2',lawn:'fiber:1 x6',straw:'fiber:1 x4'});
Object.assign(GART,{
  tallgrass:(g,v,R)=>{const c=[['#2f7d35','#4faa41','#93dc5a'],['#b9781c','#e8ad34','#ffe07a'],['#23806c','#41b592','#a4f0c0'],['#a14c78','#dc83aa','#ffd0dc'],['#6a4fa8','#9b7fd8','#d9c8ff']][v];for(let r=0;r<2;r++)for(let i=0;i<8-r;i++){const x=-19+i*5.4+r*2.6,h=(r?20:30)+R()*11,b=R()*12-6;strk(g,c[r?i%2+1:i%2],4,x,0,x+b*0.3,-h*0.6,x+b,-h);if(v&&!r&&i%2)ell(g,x+b,-h-2,2.4,4.6,c[2]);}},
  fern:(g,v)=>{const [d,c,l]=[['#1f6636','#3f9f45','#8be060'],['#1c6460','#38a08c','#93ecc0'],['#7d3f22','#cc7a35','#ffcd70']][v];for(const [x,y] of [[-27,-9],[27,-8],[-21,-24],[21,-23],[-10,-35],[11,-34],[0,-40]]){const n=Math.hypot(x,y),a=-y/n,b=x/n;for(let k=1;k<=5;k++){const q=k/6,w=9*(1-q*0.75),X=x*q,Y=y*q-Math.sin(q*3.1)*5;strk(g,k%2?d:c,3.6,X-a*w,Y-b*w+2,X,Y,X+a*w,Y+b*w+2);}strk(g,l,2.8,0,-2,x*0.5,y*0.5-5,x,y);}},
  wildmix:(g,v,R)=>{const f=[['#ff6b9d','#ffd166','#ffffff'],['#9b5de5','#5cc8ff','#ffffff'],['#ff5d5d','#ff9f43','#ffe066'],['#ffffff','#ffe9a8','#ffc2dd']][v];for(let i=0;i<9;i++){const x=-19+i*4.8;strk(g,i%2?'#3f9a43':'#6cc55a',3.4,x,0,x+R()*6-3,-10-R()*9);}for(let i=0;i<6;i++){const x=-17+i*6.8,y=-19-(i%3)*8-R()*3;strk(g,'#3f9a43',2.6,x*0.9,0,x,y);FL(g,x,y,f[i%3],7);}},
  shrub:(g,v,R)=>{foliage(g,0,-24,29,23,['#3f9d3c','#4aa845','#2f9355','#57a83a','#3c9a4a'][v],R,['#ff6fa5','#ffd23f','#7cc4ff','#ffffff','#ff5a4f'][v]);},
  curl:(g,v)=>{const [d,c,l]=[['#1d6b45','#33a35a','#86e07a'],['#1c5f74','#2f9fa8','#8df0dc'],['#7a2f63','#c0559a','#ffb0dc']][v],p=[0,0,-3,-22,-6,-46,-4,-66],q=[-4,-66];for(let i=0;i<=15;i++){const a=Math.PI+i*0.48,r=19-i*1.12;q.push(14+Math.cos(a)*r-1,-80+Math.sin(a)*r);}strk(g,d,15,...p);strk(g,c,10,...p);strk(g,l,3.4,-3,-2,-6,-22,-9,-46,-7,-66);strk(g,d,11,...q);strk(g,c,7,...q);strk(g,l,2.6,...q.map((z,i)=>z-1.6));for(const [y,s] of [[-14,1],[-30,-1],[-46,1]]){poly(g,d,-4,y,s*22-3,y-12,s*17-4,y+4);poly(g,l,-4,y-2,s*20-3,y-11,s*13-4,y-2);}},
  toads:(g,v)=>{const c=['#e8413f','#c98348','#5b8def','#b06fe0'][v];for(const [x,h,r] of [[-11,15,8],[9,20,10.5],[0,8,6]]){box(g,'#f6ead2',x-3,-h,6,h);box(g,'#d3bfa6',x+1,-h,2,h);g.fillStyle=shadeHex(c,-0.25);g.beginPath();g.ellipse(x,-h,r,r*0.95,0,Math.PI,0);g.fill();g.fillStyle=c;g.beginPath();g.ellipse(x-1.4,-h-0.6,r-2,r*0.85,0,Math.PI,0);g.fill();for(const [a,b] of [[-0.45,-0.35],[0.25,-0.6]])box(g,'#fff6e0',x+a*r-1.3,-h+b*r-1.3,2.9,2.9);}},
  mlog:(g,v,R)=>{box(g,'#4c3020',-38,-22,70,22);box(g,'#7a4e30',-38,-25,70,18);box(g,'#9c6b42',-38,-25,70,5);for(let i=0;i<6;i++)box(g,'#5d3a25',-32+i*11,-15+(i%3)*4,8,2.6);ell(g,33,-13,8,12,'#6b4329');ell(g,33,-13,6,9.6,'#e2b27a');ell(g,33,-13,3,5,'#b97f4c');for(const [x,w] of [[-28,12],[-9,14],[12,11]]){ell(g,x,-25,w,6,'#3f8f3f');ell(g,x-2,-27,w*0.7,3.4,'#7fce58');}toadCap(g,-20,-30,'#ff9f43');toadCap(g,4,-31,'#ff9f43');},
  bigleaf:(g,v)=>{const [d,c,l]=[['#1f6b3f','#2f9a50','#7bd66a'],['#6b2f6b','#a54f98','#f09fd0']][v];for(const [a,n] of [[-2.85,30],[-0.3,30],[-2.3,36],[-0.85,36],[-1.57,40]]){const x=Math.cos(a)*n,y=Math.sin(a)*n*0.95-4,px=-Math.sin(a)*8,py=Math.cos(a)*8;poly(g,d,0,-2,x*0.5+px,y*0.5+py,x,y,x*0.5-px,y*0.5-py);poly(g,c,0,-3,x*0.5+px*0.7,y*0.5+py*0.7,x*0.93,y*0.93,x*0.5-px*0.2,y*0.5-py*0.2);strk(g,l,2.4,x*0.12,y*0.12-2,x*0.85,y*0.85);}}
});
function toadCap(g,x,y,c){box(g,'#f6ead2',x-1.6,y,3.4,6);ell(g,x,y,5,3.6,c);box(g,'#ffe0b0',x-2.6,y-2,2.6,2.6);}
