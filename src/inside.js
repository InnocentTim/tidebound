/* ================= INSIDE AND OUTSIDE: kitchens, chests, furniture and garden things go wherever you want them =================
   DECO f_* is furniture you can also put in a house you built yourself. FURN d_* is a garden thing you can also put in the cottage. */
addDeco({
  kstove:{n:'Kitchen stove',cat:'room',w:2,h:1,p:180,b:6,block:1,cook:1,aw:92,ah:84,fire:[-18,-8,0.55],glow:['255,170,90',110,-20]},
  ksink:{n:'Kitchen sink',cat:'room',p:45,b:3,block:1,aw:46,ah:58,vars:4},kcounter:{n:'Kitchen counter',cat:'room',p:25,b:2,block:1,aw:46,ah:58,vars:4},
  kfridge:{n:'Fridge',cat:'room',p:120,b:4,block:1,box:1,slots:24,aw:46,ah:88,vars:4},kpantry:{n:'Pantry shelf',cat:'room',w:2,h:1,p:160,b:5,block:1,box:1,slots:36,aw:88,ah:88},
  obath:{n:'Bathtub',cat:'room',w:2,h:1,p:160,b:6,block:1,aw:92,ah:56,vars:3},kbar:{n:'Bar table',cat:'room',w:2,h:1,p:70,b:4,block:1,aw:92,ah:52}
});
DECO.sbox.box=1;for(const k of ['obed','otable','ochair','oshelf','ohearth'])DECO[k].cat='room';
const KCOL=['#5f9ea0','#d9705a','#f0e2c0','#6f8f5a'];
const cupboard=(g,x,w,h,c)=>{box(g,shade(c,-0.35),x,-h,w,h);box(g,c,x+2,-h+2,w-4,h-6);for(let i=0;i<Math.round(w/20);i++){const a=x+3+i*20;box(g,shade(c,0.2),a,-h+11,14,h-20);box(g,shade(c,-0.12),a+2,-h+14,10,h-27);ell(g,a+11,-h/2+3,2,2,'#ffd166');}box(g,'#e9dcc3',x-1,-h-5,w+2,9);box(g,'#fff8ea',x-1,-h-5,w+2,3);box(g,'#b9a37c',x-1,-h+3,w+2,2);};
Object.assign(GART,{
  kcounter:(g,v,R)=>{cupboard(g,-20,40,36,KCOL[v]);box(g,'#b98250',-14,-46,15,6);box(g,'#e0a86c',-14,-46,15,2);ell(g,8,-44,5,5,'#e63946');ell(g,14,-43,4,4,'#ffb703');},
  ksink:(g,v)=>{cupboard(g,-20,40,36,KCOL[v]);ell(g,0,-37,13,4.5,'#7d8590');ell(g,0,-36.5,11,3.4,'#4cc9f0');strk(g,'#adb5bd',4,0,-41,0,-53,8,-53,8,-47);box(g,'#d5dbe1',-3,-43,6,3);},
  kfridge:(g,v)=>{const c=['#eef2f5','#f2a7b5','#8ecae6','#a7c98b'][v];box(g,shade(c,-0.35),-19,-80,38,80);box(g,c,-17,-78,34,48);box(g,c,-17,-28,34,24);box(g,shade(c,0.6),-17,-78,34,4);box(g,shade(c,-0.14),10,-78,7,48);box(g,shade(c,-0.14),10,-28,7,24);box(g,'#8d99ae',-14,-60,4,20);box(g,'#8d99ae',-14,-24,4,12);box(g,'#ffd166',2,-66,6,6);box(g,'#e63946',-3,-58,5,5);box(g,'#3d434d',-17,-4,34,4);},
  kpantry:(g,v,R)=>{box(g,'#5c3a1a',-40,-80,80,80);box(g,'#8a5a34',-36,-76,72,72);for(let r=0;r<3;r++){const y=-54+r*24;box(g,'#3d2614',-36,y-20,72,20);for(let k=0;k<6;k++){const x=-30+k*12,c=['#ffb703','#e63946','#7cb342','#ff9a3c','#c77dff','#4cc9f0'][(k*5+r*2)%6];if((k+r)%3){box(g,c,x-4,y-13,9,13);box(g,'#fff3d6',x-4,y-9,9,4);box(g,'#c98f5b',x-3,y-16,7,3);}else{ell(g,x,y-6,6,6,c);ell(g,x-2,y-8,2,2,'#ffffff');}}box(g,'#b98250',-38,y,76,4);}box(g,'#c98f5b',-42,-84,84,6);},
  kstove:(g)=>{box(g,'#3d434d',-41,-40,44,40);box(g,'#565e6a',-39,-38,40,34);box(g,'#15101a',-34,-24,30,18);box(g,'#adb5bd',-34,-28,30,3);for(const x of [-33,-24,-15,-6])ell(g,x,-33,2.4,2.4,'#ffd166');box(g,'#2b2f36',-42,-45,46,7);ell(g,-30,-46,8,3,'#ff7b2e');ell(g,-9,-46,8,3,'#22252b');box(g,'#c1443a',-18,-58,19,13);box(g,'#e76f51',-18,-58,19,4);box(g,'#7d2a22',-22,-55,4,4);box(g,'#7d2a22',1,-55,4,4);box(g,'#3d434d',-34,-80,8,34);box(g,'#565e6a',-34,-80,3,34);g.save();g.translate(23,0);cupboard(g,-19,38,38,'#5f9ea0');ell(g,4,-48,9,6,'#e8c48a');ell(g,2,-50,6,3,'#f6e0b4');g.restore();},
  obath:(g,v)=>{const c=['#eef2f5','#ffd1dc','#bfe3f5'][v];for(const x of [-34,28])box(g,'#d9a400',x,-8,7,8);g.fillStyle=shade(c,-0.2);g.beginPath();g.roundRect(-42,-36,84,32,12);g.fill();g.fillStyle=c;g.beginPath();g.roundRect(-42,-36,84,24,12);g.fill();ell(g,0,-36,40,8,shade(c,-0.1));ell(g,0,-35,35,6,'#5cc3e0');for(let i=0;i<9;i++)ell(g,-26+i*6.5,-38-(i%3)*3,5,4,'#ffffff');strk(g,'#ffd166',4,36,-36,36,-50,28,-50);ell(g,-14,-45,5,4,'#ffd166');box(g,'#f77f00',-10,-46,4,2);},
  kbar:(g)=>{for(const x of [-34,30])box(g,'#5c3a1a',x,-34,5,34);box(g,'#8a5a34',-40,-40,80,8);box(g,'#c98f5b',-41,-43,82,6);box(g,'#e0a86c',-41,-43,82,2);ell(g,-18,-45,10,4,'#fff8ea');ell(g,-18,-47,6,3,'#e76f51');box(g,'#4cc9f0',6,-54,7,10);box(g,'#bfeefa',6,-54,3,10);box(g,'#e63946',20,-52,6,8);}
});
/* furniture for houses you built */
for(const t in FURN){const f=FURN[t];if(f.rug)continue;const q={};q['f_'+t]={n:f.n,cat:'room',w:f.w,h:f.h,p:f.price||0,b:Math.round(f.c/2)||1,block:f.block,furn:t,aw:f.w*T+24,ah:f.h*T+42};if(!f.price)q['f_'+t].made=f.craft?'Marco crafts these at the forge, under Decor.':t==='bed'?'You have one bed. Pick it up inside the cottage to use it out here, or place the bed above.':'You get this for something special.';if(f.glow)q['f_'+t].glow=[f.glow,120,-20];if(t==='bed')q['f_'+t].sleep=1;addDeco(q);}
/* garden things for inside the cottage */
const INCATS=[['mine','📦 Put away'],['furn','🛋️ Furniture'],['room','🍲 Kitchen'],['store','🧰 Chests'],['mach','🫙 Machines'],['flower','🌷 Plants'],['light','🏮 Lights'],['fun','🦩 Fun']];
for(const k in DECO){const d=DECO[k];if(d.g||d.on||d.join||d.furn||d.wr||d.w*d.h>3||!['store','mach','room','flower','light','fun','tree'].includes(d.cat)||['campfire','hammock'].includes(k)||(d.cat==='tree'&&!['bush','berry','bamboo','cactus','topiary'].includes(k)))continue;
  FURN['d_'+k]={n:d.n,w:d.w,h:d.h,c:Math.min(12,d.b),price:d.p,block:d.block,deco:k,cat:d.cat==='tree'?'flower':d.cat,...(d.glow?{glow:d.glow[0]}:{})};}
/* what lies ready: flowers, beds and garden things per colour, furniture by kind */
const stockN=(t,v)=>DECO[t].furn?S.furn[DECO[t].furn]||0:S.bulbs[t+vk(v)]||0;
function stockAdd(t,v,n){const f=DECO[t].furn,M=f?S.furn:S.bulbs,k=f||t+vk(v);M[k]=(M[k]||0)+n;if(!(M[k]>0))delete M[k];}
const fStock=(t,v)=>FURN[t].deco?S.bulbs[FURN[t].deco+vk(v)]||0:S.furn[t]||0;
function fAdd(t,v,n){const d=FURN[t].deco,M=d?S.bulbs:S.furn,k=d?d+vk(v):t;M[k]=(M[k]||0)+n;if(!(M[k]>0))delete M[k];}
/* ---------- drawing ---------- */
function drawPlaced(p,x,y,w,h){const f=FURN[p.t];if(!f.deco){drawFurnR(p.t,x,y,w,h,p.r||0,p.mf);return;}const d=DECO[f.deco],X=x+w/2,Y=y+h-4;shadow(X+3,Y-2,Math.max(12,w*0.42),6);drawArt(decoArtR({t:f.deco,v:p.v||0,r:p.r||0,mf:p.mf},0),X,Y);{const q=fireAt(d,p.r||0,p.mf);if(q)FIRE(X+q[0],Y+q[1],q[2]||1);}
  if(d.box&&p.bx)boxLabel(p,X,Y-d.ah*0.8);
  if(FIND&&p.bx&&FIND.ids.includes(p.bx)){if(FIND.end<time)FIND=null;else label('👇',X,Y-d.ah-8+Math.sin(time*6)*6,24,'#fff');}}
/* ---------- things you use inside ---------- */
const mid=p=>{const r=furnRect(p);return{x:r.x+r.w/2,y:r.y+r.h/2,t:r.y,w:r.w};};
function insideAct(){let b=null,bd=64;for(const p of S.placed){const d=DECO[FURN[p.t].deco];if(!d||!(d.box||d.cook||d.sleep||d.mach||d.brew))continue;const m=mid(p),q=Math.hypot(Math.max(0,Math.abs(P.x-m.x)-m.w/2+20),P.y-m.y);if(q<bd){bd=q;b={p,d,m};}}
  if(!b)return null;const {p,d,m}=b,y=m.t-d.ah+40;return d.brew?{l:'Cauldron',x:m.x,y,f:openBrew}:d.mach?machAct(p,{x:m.x,y:m.t+20}):d.box?{l:boxWord(p),x:m.x,y,f:()=>openBox(p)}:d.cook?{l:'Kitchen',x:m.x,y,f:openKitchen}:{l:'Sleep',x:m.x,y,f:openSleep};}
/* a stove you built in anywhere cooks just like the old one */
function cookAct(){const o=HM.deco.find(o=>DECO[o.t].cook&&dist(P,{x:(o.x+dd(o).w/2)*T,y:(o.y+dd(o).h/2)*T})<58);return o?{l:'Kitchen',x:(o.x+dd(o).w/2)*T,y:o.y*T-34,f:openKitchen}:null;}
/* ---------- decorating the cottage: you stand still, the room slides ---------- */
/* the cottage uses the same recipes as the island */
const fNeed=(id,v)=>needOf([{t:FURN[id].deco||'f_'+id,v:v||0}]);
let buildV=0,inCat='mine',hCam=null,hZoom=1;
const inView=()=>{const L=land();return{w:L?W-292:W,h:L?H:H-(renderDrawer.h||190)};};
function buildDown(sx,sy){const t=tileAt(sx,sy);buildTouch={t,x:sx,y:sy,cx:hCam?hCam.x:0,cy:hCam?hCam.y:0};if(buildSel&&buildHover){const f=fdim(buildSel,buildRot);if(t.x>=buildHover.x&&t.x<buildHover.x+f.w&&t.y>=buildHover.y&&t.y<buildHover.y+f.h)buildTouch.grab={x:t.x-buildHover.x,y:t.y-buildHover.y};}}
const hoverAt=t=>{const f=fdim(buildSel,buildRot);return{x:t.x-Math.floor((f.w-1)/2),y:t.y-Math.floor((f.h-1)/2)};};
function buildMove(sx,sy){const u=buildTouch;if(!u)return;if(!u.moved&&Math.hypot(sx-(u.x||sx),sy-(u.y||sy))<8&&!u.held)return;u.moved=true;const t=tileAt(sx,sy);if(buildSel&&(u.held||u.grab)){buildHover=u.grab?{x:t.x-u.grab.x,y:t.y-u.grab.y}:hoverAt(t);return;}
  if(hCam){const R=room();hCam.x=clamp(u.cx-(sx-u.x)/zoom,0,R.w);hCam.y=clamp(u.cy-(sy-u.y)/zoom,0,R.h);}}
let HBACK=null;
/* lifts a piece off the floor. A chest keeps what is in it while you carry it */
function liftPiece(p){S.placed.splice(S.placed.indexOf(p),1);fAdd(p.t,p.v,1);if(p.bx&&boxes()[p.bx]){boxes()[p.bx].off=Date.now();PACK=p.bx;}buildSel=p.t;buildV=p.v||0;buildRot=p.r||0;buildHover={x:p.x,y:p.y};HBACK={t:p.t,x:p.x,y:p.y,r:p.r||0,v:p.v||0};}
function setPiece(t,x,y,r,v){const p={t,x,y,r};if(v)p.v=v;if(FURN[t].deco&&DECO[FURN[t].deco].box){const k=packFor(FURN[t].deco,v);if(k)p.bx=k;}S.placed.push(p);fAdd(t,v,-1);return p;}
function inPlace(){const f=FURN[buildSel];if(!fStock(buildSel,buildV)){const w=f.price?needWhy(fNeed(buildSel,buildV)):'You have none left.';if(w){toast(w);return;}needPay(fNeed(buildSel,buildV));}
    setPiece(buildSel,buildHover.x,buildHover.y,buildRot,buildV);HBACK=null;SFX.place();emit((buildHover.x+0.5)*T,(buildHover.y+2.5)*T,10,['#ffd166','#ffffff'],100,0.4,3);
    if(!fStock(buildSel,buildV)&&(!f.price||needWhy(fNeed(buildSel,buildV))||inCat==='mine')){buildSel=null;buildHover=null;}checkQuests();save();renderDrawer();return;}
function buildUp(sx,sy){const u=buildTouch;if(!u)return;buildTouch=null;if(u.held&&!u.moved){renderDrawer();return;}if(u.moved&&!u.held&&!u.grab)return;const raw=tileAt(sx,sy);
  if(buildSel&&!u.moved)buildHover=hoverAt(raw);
  if(buildSel&&!HBACK&&twoStep()&&placeOK(buildSel,buildHover.x,buildHover.y,null,buildRot)){const w=fStock(buildSel,buildV)?null:FURN[buildSel].price?needWhy(fNeed(buildSel,buildV)):'You have none left.';if(w){INP=false;buildHover=null;toast(w);return;}if(!INP)tone(420,0.06,'triangle',0.04);INP=true;PEND.ask=-9;planSaid();return;}
  if(buildSel&&placeOK(buildSel,buildHover.x,buildHover.y,null,buildRot)){inPlace();return;}
  const p=furnAt(raw.x,raw.y);if(p&&p.m){toast('Take out what is inside first.');return;}if(p){liftPiece(p);SFX.click();toast(`Picked up ${boxName(p)||FURN[p.t].n}. Drag it or tap a spot. ↻ turns it, Done puts it back.`);save();renderDrawer();return;}
  if(INP){INP=false;buildHover=null;}if(buildSel)toast("Can't place there (blocked, out of room, or in front of the door).");}
function startBuild(quiet){if(scene!=='house')return;buildMode=true;buildSel=null;buildHover=null;buildV=0;joy.id=null;const R=room();hCam={x:R.w>W?P.x:R.w/2,y:R.h/2};hZoom=0;$('#drawer').style.display='block';renderDrawer();updateTopbar();if(!quiet)toast('Pick something below and tap a spot. Tap what stands there to move it. Drag slides the room.');}
/* what was still in your hand goes back to where it stood */
function putBack(){if(HBACK&&buildSel===HBACK.t&&fStock(HBACK.t,HBACK.v)>0&&placeOK(HBACK.t,HBACK.x,HBACK.y,null,HBACK.r))setPiece(HBACK.t,HBACK.x,HBACK.y,HBACK.r,HBACK.v);HBACK=null;PACK=null;syncBoxes();}
function renderDrawer(){const d=$('#drawer'),old=d.querySelector('.dlist'),sc=old&&old.dataset.cat===inCat?old.scrollLeft:0,sy=old&&old.dataset.cat===inCat?old.scrollTop:0;listClass();d.innerHTML='';const c=comfort(),t=comfortTier(c),nt=COMFORT_TIERS[t+1];
  const top=el('div','dtop',`<span>💰 <b>${S.gold}</b> · 🏠 <b>${c}</b> comfort · ${COMFORT_TIERS[t].n}${nt?` · next at ${nt.at}`:''}</span>`),btns=el('div','dbtns');const B=(l,f,off,c)=>{const k=el('button','btn sm'+(c||''),l);k.disabled=!!off;k.onclick=()=>{audio();f();};btns.appendChild(k);return k;};
  B('↻ Turn',()=>{buildRot=(buildRot+1)%4;SFX.click();if(buildHover){const f=fdim(buildSel,buildRot),R=room();buildHover.x=Math.min(buildHover.x,R.cols-f.w);buildHover.y=Math.min(buildHover.y,R.rows-f.h);}renderDrawer();},!buildSel);
  if(buildSel&&FURN[buildSel].deco&&DECO[FURN[buildSel].deco].vars>1&&!HBACK&&!fStock(buildSel,buildV))B('🎨',()=>{buildV=(buildV+1)%DECO[FURN[buildSel].deco].vars;SFX.click();renderDrawer();});if(HBACK)B('🧽 Put away',()=>{HBACK=null;buildSel=null;buildHover=null;SFX.pluck();save();renderDrawer();},false,' ghost');B('Done',endBuild);top.appendChild(btns);d.appendChild(top);
  const tb=el('div','tabs');for(const [id,l] of INCATS){const k=el('button','tab'+(id===inCat?' on':''),l);k.onclick=()=>{inCat=id;SFX.click();renderDrawer();};tb.appendChild(k);}d.appendChild(tb);
  const list=el('div','dlist');list.dataset.cat=inCat;const card=(id,v,sub,lock)=>{const f=FURN[id],k=el('div','fcard gcard'+(buildSel===id&&buildV===v?' on':'')+(lock?' lock':'')),im=el('canvas');if(f.rug){const D=window.devicePixelRatio||1,N=Math.round(46*D),g=im.getContext('2d'),a=furnArt(id,f.w*T,f.h*T);im.width=im.height=N;im.style.width=im.style.height=N/D+'px';g.imageSmoothingEnabled=false;const s=[4,2,1,0.5].find(n=>a.width*n<=N&&a.height*n<=N)||0.5;g.drawImage(a,Math.round((N-a.width*s)/2),Math.round((N-a.height*s)/2),a.width*s,a.height*s);}else gThumb(im,f.deco||'f_'+id,v);k.appendChild(im);k.appendChild(el('b','',f.n));k.appendChild(el('small','',sub));k.onclick=()=>{audio();if(lock){toast(lock);return;}putHand();PACK=null;buildSel=id;buildV=v;buildRot=0;buildHover=null;SFX.click();renderDrawer();};list.appendChild(k);};
  if(inCat==='mine'){let n=0;for(const id in S.furn)if(FURN[id]&&S.furn[id]>0){card(id,0,`×${S.furn[id]} · +${FURN[id].c}`);n++;}packCards(list,b=>{const y=!!FURN['d_'+b.t];if(y)n++;return y;},(b,k)=>PACK===k&&buildSel==='d_'+b.t,(b,k)=>{putHand();buildSel='d_'+b.t;buildV=b.v||0;buildRot=0;buildHover=null;PACK=k;renderDrawer();});for(const k in S.bulbs){const t=stockT(k),id='d_'+t,v=stockV(k),q=S.bulbs[k]-packN(t,v);if(FURN[id]&&q>0){card(id,v,`×${q} · +${FURN[id].c}`);n++;}}if(!n)list.appendChild(el('div','note','Nothing in storage. Pick something from the other lists, or tap what stands here to move it.'));}
  else for(const id in FURN){const f=FURN[id];if(!f.price||(inCat==='furn'?f.deco:f.cat!==inCat))continue;const l=f.deco&&DECO[f.deco].lv>gLevel()?`${f.n} unlocks when your garden reaches ${GLEVELS[DECO[f.deco].lv].at} beauty.`:'';const n=fNeed(id,0);card(id,0,l?'🔒':`${needShort(n.m,n.g)||'✋ ready'} · +${f.c}`,l);}
  d.appendChild(list);list.scrollLeft=sc;list.scrollTop=sy;renderDrawer.h=d.offsetHeight;}
/* choosing something else puts what you carried back first */
function putHand(){if(HBACK&&buildSel===HBACK.t&&fStock(HBACK.t,HBACK.v)>0&&placeOK(HBACK.t,HBACK.x,HBACK.y,null,HBACK.r))setPiece(HBACK.t,HBACK.x,HBACK.y,HBACK.r,HBACK.v);HBACK=null;}
/* ---------- the cottage grows: four sizes ---------- */
const ROOMS=[[10,7],[14,9],[18,11],[24,13]],ROOMUP=[null,{n:'Bigger cottage',g:2500,c:{coral:10,shell:6}},{n:'Great hall',g:7000,c:{core:8,pearl:6}},{n:'Mansion',g:18000,c:{lantern:6,ink:8,scale:4}}];
function houseCam(){const R=room(),v=buildMode?inView():{w:W,h:H};if(buildMode&&hCam){zoom=clamp(Math.min((v.w-16)/R.w,(v.h-16)/R.h),0.72,1.1);camX=R.w*zoom<v.w?R.w/2-v.w/2/zoom:hCam.x-v.w/2/zoom;camY=R.h*zoom<v.h?R.h/2-v.h/2/zoom:hCam.y-v.h/2/zoom;return;}
  zoom=clamp(Math.min((W-16)/R.w,(H-(land()?16:120))/R.h),land()?0.95:0.9,1.25)*[0.75,1,1.4,1.9][(UIP.hz||0)+1];camX=R.w*zoom<W?R.w/2-W/2/zoom:clamp(P.x-W/2/zoom,-14,R.w-W/zoom+14);const lo=land()?(barItems(1).length?64:24):130;camY=R.h*zoom<H-lo?R.h/2-(H/2-(land()?0:20))/zoom:clamp(P.y-H/2/zoom,-82/zoom,Math.max(-82/zoom,R.h-H/zoom+lo/zoom));}
/* ---------- one tap room: walls, floor and a door, sharing walls with what already stands there ---------- */
const PLANS=[[5,5,'Small room'],[7,6,'Room'],[9,7,'Big room'],[13,9,'Hall'],[19,12,'Mansion hall']];
const planOf=id=>{const [w,h]=id.slice(1).split('x').map(Number);return{w,h,g:0,front:[]};};
/* the doors of a room: one in the middle, two when the width is even. Windows are the same from both sides */
const roomDoors=w=>w%2||w<4?[Math.floor(w/2)]:[w/2-1,w/2];
const roomWin=(x,w)=>{const m=Math.min(x,w-1-x);return m>0&&m%3===(w>8?1:2);};
function planTiles(x0,y0,w,h){const a=[],ds=roomDoors(w);for(let y=0;y<h;y++)for(let x=0;x<w;x++){const e=!x||!y||x===w-1||y===h-1,k=gk(x0+x,y0+y),o=gObj.get(k),g=gGround.get(k);if(e){if(isKit(o))continue;const win=(!y||y===h-1)&&roomWin(x,w);a.push({t:y===h-1&&ds.includes(x)?'hdoor':win?'hwin':'hwall',x:x0+x,y:y0+y});}if(!g||(g.t!=='hfloor'&&g.t!=='htile'&&g.t!=='carpet'))a.push({t:'hfloor',x:x0+x,y:y0+y,old:g});}return a.filter(q=>q.t!=='hfloor'||(q.x>x0&&q.y>y0&&q.x<x0+w-1&&q.y<y0+h-1));}
const planNeed=l=>needOf(l.map(q=>({t:q.t,v:DECO[q.t].g?0:gVar})));
/* a room on empty ground, for the price on its card */
const planList=(w,h)=>{const a=[];for(let y=0;y<h;y++)for(let x=0;x<w;x++){const e=!x||!y||x===w-1||y===h-1;a.push({t:!e?'hfloor':y===h-1&&roomDoors(w).includes(x)?'hdoor':(!y||y===h-1)&&roomWin(x,w)?'hwin':'hwall',v:0});}return a;};
let NOPAY=0;/* a plan may cost more than you have: it can go on the shopping list */
function planWhy(x,y,w,h){const l=planTiles(x,y,w,h);if(!l.length)return 'There is a room already.';for(const q of l){if(q.old&&q.old.c)return 'Something is growing there. Harvest it first.';if(DECO[q.t].g){if(gReserved(q.x,q.y,DECO[q.t]))return tileLand(q.x,q.y)?'That spot has to stay free.':'That is in the sea.';const o=gObj.get(gk(q.x,q.y));if(o&&DECO[o.t].cat==='tree')return `Pick up the ${DECO[o.t].n.toLowerCase()} there first.`;}else{const o=gObj.get(gk(q.x,q.y));if(o)return `Pick up the ${DECO[o.t].n.toLowerCase()} there first.`;const g=gGround.get(gk(q.x,q.y));if(g&&(g.t==='pond'||g.t==='soil'))return `There is ${g.t==='pond'?'water':'a garden bed'} there.`;const y2=gWhyNot(q.t,q.x,q.y);if(y2)return y2;}}
  return NOPAY?null:needWhy(planNeed(l));}
/* trees and flowers with no value that came with the island make room by themselves */
function planClear(x,y,w,h){const a=[];for(let j=0;j<h;j++)for(let i=0;i<w;i++){const o=gObj.get(gk(x+i,y+j));if(o&&o.f&&!o.nw&&!a.includes(o))a.push(o);}return a;}
function planPlace(x,y){const {w,h}=planOf(gSel),cl=planClear(x,y,w,h);for(const o of cl)gDel(o);const why=planWhy(x,y,w,h);if(why){for(const o of cl)gAdd(o);gSay(why);return false;}const l=planTiles(x,y,w,h),add=[],del=cl.slice();needPay(planNeed(l));for(const q of l){const r=putPiece(q.t,q.x,q.y,DECO[q.t].g?0:gVar,0);if(r.del)del.push(r.del);add.push(r.add);}
  gUndo.push({many:1,add,del});S.stats.built=(S.stats.built||0)+add.length;SFX.place();SFX.win();emit((x+w/2)*T,(y+h/2)*T,40,['#ffffff','#ffe066','#b5e48c'],260,0.7,4);pushAllOut();gAfter();return true;}
