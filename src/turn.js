/* ================= TURN: every object in four directions, and holding a finger on something to pick it up =================
   r: 0 as drawn, 1 turned to the right, 2 mirrored, 3 turned to the left. A quarter turn swaps the width and depth on the ground. */
const TURNED={};
/* the object as it lies on the ground now */
function dd(o){const d=DECO[o.t],r=o.r||0;if(!(r&1)||d.w===d.h)return d;return TURNED[o.t]||(TURNED[o.t]=Object.assign(Object.create(d),{w:d.h,h:d.w}));}
const STT={};
/* a main place: front tiles turn along. The field only has a wide and a tall form, with the gate always on top */
function sdim(k,r){const d=ST[k];r=r||0;if(!r)return d;const key=k+r;if(STT[key])return STT[key];const q=Object.assign(Object.create(d),r&1?{w:d.h,h:d.w}:{});
  q.front=d.front.map(([i,j])=>r===1?[j,d.w-1-i]:r===3?[d.h-1-j,i]:[d.w-1-i,j]);return STT[key]=q;}
const sd=(k,h)=>sdim(k,((h||HM).st[k]||[])[2]);
/* mirrored copy of a drawing */
function flipArt(a){const c=makeCanvas(1,1);c.width=a.c.width;c.height=a.c.height;const g=c.getContext('2d');g.translate(c.width,0);g.scale(-1,1);g.drawImage(a.c,0,0);return{c,w:a.w,h:a.h};}
function turnArt(k,v,a,r){if(r===2)return flipArt(a);const s=SIDE[k]?sideOf(k,v):slimArt(a);return r===3?flipArt(s):s;}
const TARTS={};
function decoArtR(o,m){const d=DECO[o.t],r=o.r||0,v=o.v||0;if(d.glass)return decoArt(o.t,0,0);if(d.rug)return rugArt(o);if(!r||d.join)return decoArt(o.t,v,m);if(d.furn)return decoArt(o.t,v,0);const k=o.t+'|'+v+'|'+r+(o.mf?'m':'');if(TARTS[k])return TARTS[k];if(o.mf&&r===2&&!isGrown(d))return TARTS[k]=flipArt(decoArt(o.t,v,0));
  if(o.t==='bridge'&&r&1){const a=decoArt(o.t,v,0),n=a.c.width,c=makeCanvas(1,1);c.width=n;c.height=a.c.height;const g=c.getContext('2d');g.imageSmoothingEnabled=false;g.translate(n/2,c.height/2);g.rotate(Math.PI/2);g.scale(c.height/n,n/c.height);g.drawImage(a.c,-n/2,-c.height/2);return TARTS[k]={c,w:a.w,h:a.h};}
  return TARTS[k]=faceArt(o.t,v,r);}
/* ---------- main places that were turned ---------- */
function stArt(k){warmPlaces();const one={house:houseArt,nbench:()=>decoArt('bench',0,0),forge:()=>IART.forge,cave:()=>IART.cave,stove:()=>IART['stove'+!!HM.mk],bin:()=>IART.bin}[k];if(one&&one())return one();return iart('st_'+k+(k==='stove'?!!HM.mk:''),k==='house'?290:k==='cave'?210:k==='nbench'?92:140,k==='house'?226:k==='nbench'?48:154,g=>{const save=[cx,time],P2=(a,dx,dy)=>{g.save();g.imageSmoothingEnabled=false;drawArt(a,dx||0,dy||0,g);g.restore();};
  if(k==='house')P2(houseArt());else if(k==='nbench')P2(decoArt('bench',0,0));else{for(const n of ({forge:['forge'],stall:['stallback','stall'],cave:['cave'],stove:['stove'+!!HM.mk],bin:['bin']})[k]){if(n==='stall')putSpr(npcSprites('mira').r[4],0,-14,g);if(IART[n])P2(IART[n]);}}cx=save[0];},true);}
/* makes sure the straight drawings exist before one is turned */
function warmPlaces(){if(warmPlaces.k===!!HM.mk)return;warmPlaces.k=!!HM.mk;const oc=cx,q=makeCanvas(4,4).getContext('2d'),n=parts.length,d0=deferText;cx=q;deferText=false;try{drawForge();drawStall();drawCave();drawStove();drawBin();}finally{cx=oc;deferText=d0;}parts.length=n;}
const STARTS={};
function drawTurned(k){warmPlaces();const s=HM.st[k],r=s[2],q=sd(k),x=(s[0]+q.w/2)*T,y=(s[1]+q.h)*T-3,id=k+r+(k==='stove'?!!HM.mk:'');const a=STARTS[id]||(STARTS[id]=turnArt(k,k==='stove'&&HM.mk?1:0,stArt(k),r));shadow(x+5,y-4,q.w*T*0.5,10);cx.globalAlpha=behind(x,y,a.w,a.h)?0.5:1;drawArt(a,x,y);cx.globalAlpha=1;
  if(r===2&&(k==='forge'||k==='stove'))FIRE(x,y-6,0.9);if(k==='forge'&&Math.random()<0.12)parts.push({x:x+(r===1?-30:r===3?30:-28),y:y-(r&1?190:142),vx:rnd(-5,5),vy:-22,life:2.2,max:2.2,col:'rgba(110,110,115,0.5)',size:6,grav:-4,smoke:1});}
/* the spot right in front of a place, and the way it faces */
function frontOf(k,h){const s=(h||HM).st[k],r=s[2]||0,q=sdim(k,r);let x=0,y=0;const f=q.front.length?q.front:[[q.w/2-0.5,q.h]];for(const [i,j] of f){x+=i;y+=j;}return{x:(s[0]+x/f.length+0.5)*T,y:(s[1]+y/f.length+0.5)*T,dx:r===1?1:r===3?-1:0,dy:r&1?0:1};}
/* after the normal layout: put the turned places where they belong */
function layoutTurned(I,s,h){const F=k=>s[k]&&s[k][2]&&!(k==='stall'&&s[k][2]===2)?frontOf(k,h):null,drop=[];let f;const rect=k=>{const q=sdim(k,s[k][2]);return{x:s[k][0]*T+5,y:s[k][1]*T+T*0.55,w:q.w*T-10,h:q.h*T-T*0.6};};
  if((f=F('house'))){I.house=rect('house');I.door={x:f.x-f.dx*T*0.42,y:f.y-f.dy*T*0.42};}
  if((f=F('forge'))){I.forge={x:f.x-1.1*T,y:f.y-10-1.6*T,w:2.2*T,h:1.6*T};}
  if((f=F('stall')))I.stall={x:f.x,y:f.y-18};if((f=F('cave')))I.cave={x:f.x,y:f.y-54};if((f=F('stove')))I.stove={x:f.x,y:f.y-28};if((f=F('bin')))I.bin={x:f.x,y:f.y-24};
  if((f=F('nbench'))){const q=sdim('nbench',s.nbench[2]);I.nbench={x:(s.nbench[0]+q.w/2)*T,y:(s.nbench[1]+q.h/2)*T};}
  return rect;}
const turnedNow=k=>!!(HM.st[k]&&HM.st[k][2]&&!(k==='stall'&&HM.st[k][2]===2));
/* ---------- picking up: hold a finger still on something ---------- */
const HOLD_T=0.45;let HOLDIN=false,HOLD=null,gPick=null,gRot=0;
const pickName=p=>p?p.grp?grpName(p):p.st?ST[p.st].n:boxName(p.o)||DECO[p.o.t].n:'';
/* what is under the finger: the tile first, then tall things whose picture is there */
function gHit(wx,wy){if(VIN&&!inSpot(wx,wy)&&!inSpot(wx,wy+66)){if(!buildMode)return null;insWide(true);}const i=Math.floor(wx/T),j=Math.floor(wy/T),k=gk(i,j);if(flatOn()){const o=gTop.get(k)||gHang.get(k)||gObj.get(k)||gRug.get(k);return o?{o}:stTile.get(k)?{st:stTile.get(k)}:null;}{const t=gTop.get(k);if(t)return{o:t};for(let q=j;q<=j+1;q++){const h=gHang.get(gk(i,q));if(h&&wy>(q+1)*T-66&&wy<(q+1)*T-16)return{o:h};}for(let q=j;q<=j+1;q++){const t=gTop.get(gk(i,q));if(t&&wy<(q+1)*T-22&&wy>(q+1)*T-78)return{o:t};}}let o=gObj.get(k)||gRug.get(k);if(o)return{o};const st=stTile.get(k);if(st)return{st};
  let b=null,by=-1;for(const q of HM.deco){const d=dd(q);if(d.g||d.flat||d.hang||d.top||d.rug)continue;const x0=q.x*T,x1=x0+d.w*T,y1=(q.y+d.h)*T;if(wx>x0-4&&wx<x1+4&&wy<y1&&wy>y1-Math.max(d.h*T,DECO[q.t].ah*0.86)&&y1>by){b=q;by=y1;}}
  for(const s in ST){if(!HM.st[s])continue;const d=sd(s),x0=HM.st[s][0]*T,y1=(HM.st[s][1]+d.h)*T;if(wx>x0&&wx<x0+d.w*T&&wy<y1&&wy>y1-d.h*T-T*1.2&&y1>by)return{st:s};}
  return b?{o:b}:null;}
const samePick=(a,b)=>!!a&&!!b&&(b.grp?a.o?b.set.has(a.o):b.sts.includes(a.st):a.grp?false:a.st?a.st===b.st:a.o===b.o);
function holdStart(id,x,y){HOLD=null;if(paused||dead||!started||buildMode||EYE||ARR||FISHING||HM!==S||sleepFade)return;const w=screenToWorld(x,y);
  if(scene==='island'){let h=gHit(w.x,w.y);{findHouses();const q=houseAt(w.x,w.y);if(q&&q.ro<0.5)h={o:q.walls[0]};}if(h)HOLD={id,x,y,t:0,h};}else if(scene==='house'){const t=tileAt(x,y),p=furnAt(t.x,t.y);if(p&&!FURN[p.t].flo)HOLD={id,x,y,t:0,p};}}
function holdMove(id,x,y){if(HOLD&&HOLD.id===id&&Math.hypot(x-HOLD.x,y-HOLD.y)>9)HOLD=null;}
function holdEnd(id){if(HOLD&&(id===undefined||HOLD.id===id))HOLD=null;}
function holdTick(dt){if(!HOLD)return;if(buildMode||paused||dead||P.moving||scene==='dungeon'){HOLD=null;return;}HOLD.t+=dt;if(HOLD.t<HOLD_T)return;const h=HOLD;HOLD=null;joy.id=null;joy.dx=joy.dy=0;rumble(0.3,40);tone(520,0.08,'triangle',0.05,200);
  if(h.h){startGarden(true);HOLDIN=true;gZoom=zoom;gSelect(h.h);{const L=land();gCam={x:camX+W/2/zoom,y:camY+(L?H:H-(renderGarden.h||210))/2/zoom};}gTouch={x:h.x,y:h.y,cx:gCam.x,cy:gCam.y,drag:gGrab(h.x,h.y)};mouseDown=true;}
  else if(h.p&&S.placed.includes(h.p)){startBuild(true);const p=h.p;liftPiece(p);{const t=tileAt(h.x,h.y);buildTouch={t,x:h.x,y:h.y,held:p,grab:{x:t.x-p.x,y:t.y-p.y}};}mouseDown=true;renderDrawer();toast(`Moving: ${FURN[p.t].n}. Drag it, or let go and use ↻ Turn.`);}}
function drawHold(){if(!HOLD||HOLD.t<0.14)return;const u=clamp((HOLD.t-0.14)/(HOLD_T-0.14),0,1);cx.lineWidth=7;cx.strokeStyle='rgba(43,24,10,0.55)';cx.beginPath();cx.arc(HOLD.x,HOLD.y,36,0,7);cx.stroke();cx.strokeStyle='#ffd166';cx.lineWidth=5;cx.beginPath();cx.arc(HOLD.x,HOLD.y,36,-Math.PI/2,-Math.PI/2+u*Math.PI*2);cx.stroke();}
/* ---------- moving what you picked ---------- */
function gSelect(p){if(p.o&&!p.grp){findHouses();const o=p.o,h=isKit(o)&&HWALL.get(gk(o.x,o.y));if(h){p=houseGroup(h);p.tap=o;}else if(!DECO[o.t].g){const l=attached(o);if(l.length)p=mkGroup([o,...l],[],'set');}}gPick=p;gTool='pan';gSel=null;gGhost=null;renderGarden();}
const pickPos=p=>p.grp?{x:p.box[0],y:p.box[1],r:0}:p.st?{x:S.st[p.st][0],y:S.st[p.st][1],r:S.st[p.st][2]||0}:{x:p.o.x,y:p.o.y,r:p.o.r||0};
const pickDim=(p,r)=>p.grp?{w:p.box[2],h:p.box[3]}:p.st?sdim(p.st,r):dd({t:p.o.t,r});
function gGrab(sx,sy){const t=gTile(sx,sy),q=pickPos(gPick);return{ox:t.x-q.x,oy:t.y-q.y,moved:false};}
/* takes the piece out of the way while its new place is checked */
function gFree(o,f){const d=dd(o),M=layOf(d),ks=[];for(let j=0;j<d.h;j++)for(let i=0;i<d.w;i++){const k=gk(o.x+i,o.y+j);if(M.get(k)===o){M.delete(k);ks.push(k);}}const v=f();for(const k of ks)M.set(k,o);return v;}
function pickWhy(p,x,y,r){if(p.grp)return grpWhy(p,x,y);if(p.o&&deckBusy(p.o)&&(p.o.x!==x||p.o.y!==y))return 'Something stands on it. Choose all of it with ⬚ Select to move it.';if(p.o&&p.o.big!==undefined)return 'A giant crop holds these four beds together. Harvest it first.';return p.st?stWhyNot(p.st,x,y,r):gFree(p.o,()=>gWhyNot(p.o.t,x,y,r,true));}
function pickTo(p,x,y,r,quiet){if(p.grp)return grpTo(p,x,y,quiet);const q=pickPos(p);if(q.x===x&&q.y===y&&q.r===r)return true;const why=pickWhy(p,x,y,r);if(why){if(!quiet)gSay(why);return false;}
  if(p.st){gUndo.push({st:p.st,from:S.st[p.st]});S.st[p.st]=r?[x,y,r]:[x,y];applyLayout(S);}
  else{const o=p.o;gUndo.push({mv:o,from:[o.x,o.y,o.r||0]});moveDeco(o,x,y,r);}
  if(gUndo.length>60)gUndo.shift();const d=pickDim(p,r);SFX.place();emit((x+d.w/2)*T,(y+d.h)*T-4,14,['#ffffff','#ffe066','#b5e48c'],110,0.4,3);pushAllOut();gAfter();save();return true;}
function moveDeco(o,x,y,r){const d=dd(o),M=layOf(d);if(o.dk){const k={t:'deck',x:o.x,y:o.y,nw:1};if(o.dk>1)k.v=o.dk-1;delete o.dk;M.delete(gk(o.x,o.y));S.deco.push(k);gIndexAdd(k);}for(let j=0;j<d.h;j++)for(let i=0;i<d.w;i++){const k=gk(o.x+i,o.y+j);if(M.get(k)===o)M.delete(k);}if(d.g)groundDirty(o.x,o.y);delete o.rl;o.x=x;o.y=y;if((o.r||0)!==r)delete o.mf;if(r)o.r=r;else delete o.r;gIndexAdd(o);}
function pickTurn(){if(!gPick)return;if(gPick.grp){grpTurn(gPick);return;}const q=pickPos(gPick),n=(q.r+1)%4;if(gPick.o&&DECO[gPick.o.t].join){gSay('Fences and walls turn by themselves to meet their neighbours.');return;}if(gPick.o&&(DECO[gPick.o.t].g||DECO[gPick.o.t].hang||DECO[gPick.o.t].top)){gSay('This looks the same from every side.');return;}
  const d=pickDim(gPick,n);for(const [a,b] of [[0,0],[-1,0],[1,0],[0,-1],[0,1],[-1,-1],[1,1],[-2,0],[0,-2],[2,0],[0,2],[-1,1],[1,-1],[-3,0],[0,-3],[3,0],[0,3]])if(pickTo(gPick,q.x+a,q.y+b,n,true)){tone(660,0.07,'triangle',0.04,120);renderGarden();return;}
  gSay(pickWhy(gPick,q.x,q.y,n)||'No room to turn it here.');}
function pickAway(){if(!gPick)return;if(gPick.grp){if(!grpAway(gPick))return;gPick=null;renderGarden();return;}if(gPick.st){if(!ST[gPick.st].store){gSay(`${ST[gPick.st].n} can be moved, not put away.`);return;}stStore(gPick.st);}else{const o=gPick.o;if(!gTake(o))return;}gPick=null;renderGarden();}
function drawPick(){if(!gPick)return;const p=gPick,q=pickPos(p),g=gTouch&&gTouch.drag&&gTouch.drag.moved?gGhost:null,d=pickDim(p,q.r),x=(g||q).x,y=(g||q).y,why=g?pickWhy(p,x,y,q.r):null,k=2+Math.sin(time*6)*1.5;
  if(g){cx.fillStyle=why?'rgba(230,57,70,0.4)':'rgba(128,237,153,0.4)';cx.fillRect(x*T,y*T,d.w*T,d.h*T);if(p.grp)drawGrpGhost(p,x,y,why);else if(p.o)drawDeco(Object.assign({},p.o,{x,y,bx:0}),0.8);else label(d.e,(x+d.w/2)*T,(y+d.h/2)*T+10,30);if(why)label(why,(x+d.w/2)*T,y*T-10,12,'#fff');}
  cx.strokeStyle=why?'#ff5d73':'#ffd166';cx.lineWidth=4;const X=x*T-k,Y=y*T-k,w=d.w*T+k*2,h=d.h*T+k*2,L=13;for(const [a,b,sx,sy] of [[X,Y,1,1],[X+w,Y,-1,1],[X,Y+h,1,-1],[X+w,Y+h,-1,-1]]){cx.beginPath();cx.moveTo(a+sx*L,b);cx.lineTo(a,b);cx.lineTo(a,b+sy*L);cx.stroke();}}
