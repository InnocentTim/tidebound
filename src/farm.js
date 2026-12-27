/* ================= FARM: single garden beds you put anywhere, sprinklers, and moving an old field over =================
   A bed is a ground piece that carries its own crop, so moving the bed moves the crop with it. */
const addDeco=o=>{for(const k in o){const d=DECO[k]=o[k];d.id=k;d.w=d.w||1;d.h=d.h||1;d.lv=d.lv||0;d.vars=d.vars||1;}};
addDeco({
  soil:{n:'Garden bed',cat:'farm',g:1,p:45,b:0},
  sprink:{n:'Sprinkler',cat:'farm',p:250,b:2,block:1,aw:40,ah:40,wr:1,made:'Marco builds these at the forge. It waters the 8 beds around it.'},
  sprink2:{n:'Reef sprinkler',cat:'farm',p:900,b:4,block:1,aw:44,ah:50,wr:2,made:'Marco builds these at the forge. It waters 24 beds, two steps in every direction.'}
});
DECO.scarecrow.cat='farm';
GART.sprink=(g)=>{ell(g,0,-4,15,6,'#5c6470');box(g,'#7d8590',-9,-14,18,10);box(g,'#adb5bd',-9,-14,18,3);box(g,'#d5dbe1',-3,-24,6,12);box(g,'#adb5bd',-14,-27,28,5);box(g,'#eef2f5',-14,-27,28,2);for(const x of [-13,13])ell(g,x,-25,4,4,'#4cc9f0');ell(g,0,-29,4,4,'#4cc9f0');};
GART.sprink2=(g)=>{ell(g,0,-4,18,7,'#5c6470');box(g,'#2a7f9e',-12,-18,24,14);box(g,'#4cc9f0',-12,-18,24,4);box(g,'#d5dbe1',-3,-32,6,15);for(const [x,y] of [[-15,-30],[15,-30],[-9,-38],[9,-38]]){strk(g,'#adb5bd',4,0,-30,x,y);ell(g,x,y,4.5,4.5,'#ff8fab');ell(g,x-1,y-1,2,2,'#ffe0e8');}ell(g,0,-34,6,6,'#ffd166');};
let BEDAT=new Map(),farBeds=[];
const bedMax=()=>30+Math.min(10,lifeLv('farm'))*6;
/* the beds of a home, in a fixed order. S.plots and PLOT_POS always follow the pieces on the ground */
function bindBeds(h,early){const l=h.deco.filter(o=>o.t==='soil');Object.defineProperty(h,'plots',{value:l,enumerable:false,writable:true,configurable:true});Object.defineProperty(h,'plotCount',{value:l.length,enumerable:false,writable:true,configurable:true});
  if(early||h!==HM)return;PLOT_POS.length=0;BEDAT=new Map();l.forEach((o,i)=>{PLOT_POS.push({x:(o.x+0.5)*T,y:(o.y+0.5)*T});BEDAT.set(gk(o.x,o.y),i);});
  const I=island,L=ISLES[I.type].lawn;if(l.length){const x=Math.min(...l.map(o=>o.x)),y=Math.min(...l.filter(o=>o.x<=x+3).map(o=>o.y));I.farm={x:x*T,y:y*T};}else I.farm={x:L[0]*T,y:L[1]*T};I.gate=I.farm.x+1.5*T;const q=freeNear(I.gate,I.farm.y-0.5*T);NPC_SPOTS.farmside=q;
  farBeds=[];if(h===S)for(const k in S.isles)for(const o of (S.isles[k]&&S.isles[k].deco)||[])if(o.t==='soil')farBeds.push(o);}
/* the closest open tile to a point */
function freeNear(x,y){const a=Math.floor(x/T),b=Math.floor(y/T);for(let r=0;r<14;r++)for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++)if(Math.max(Math.abs(i),Math.abs(j))===r&&freeTile(a+i,b+j)&&!BEDAT.has(gk(a+i,b+j))&&!isKit(gObj.get(gk(a+i,b+j))))return{x:(a+i+0.5)*T,y:(b+j+0.5)*T};return{x,y};}
/* the four beds of a square, from the top left one */
const bigBlock=k=>{const x=Math.floor(k/1000),y=k%1000,a=[[0,0],[1,0],[0,1],[1,1]].map(([i,j])=>BEDAT.get(gk(x+i,y+j)));return a.includes(undefined)?null:a;};
/* does something water this bed by itself? */
function wateredAt(h,x,y){for(const o of h.deco){const w=DECO[o.t].wr;if(w&&Math.abs(o.x-x)<=w&&Math.abs(o.y-y)<=w)return true;}return false;}
const autoWater=i=>S.rain||wateredAt(S,S.plots[i].x,S.plots[i].y)||underGlass(S.plots[i]);
function sprinkleAll(h){const l=h.deco.filter(o=>DECO[o.t].wr);if(!l.length)return 0;let n=0;for(const p of h.deco){if(p.t!=='soil'||!p.c||p.w||plotReady(p))continue;if(l.some(o=>Math.abs(o.x-p.x)<=DECO[o.t].wr&&Math.abs(o.y-p.y)<=DECO[o.t].wr)){p.w=true;n++;}}return n;}
const sprinkN=()=>S.deco.filter(o=>DECO[o.t].wr).length+(S.bulbs.sprink0||0)+(S.bulbs.sprink20||0);
/* a fenced yard with beds in blocks of three by three. fields: how many beds in each block, 8 leaves the middle for a sprinkler */
function farmYard(x0,y0,r,fields,free){const W=r?6:11,H=r?11:6,out=[],A=(t,x,y)=>{const o={t,x,y};if(free)o.f=1;else{o.nw=1;o.yd=1;}/* yd: came with the farm, so it is no garden work of yours */out.push(o);return o;};
  for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(!x||!y||x===W-1||y===H-1)A(x===(r?2:3)&&!y?'gate':'fence',x0+x,y0+y);
  fields.forEach((f,k)=>{if(!f)return;let n=0;for(let j=0;j<3;j++)for(let i=0;i<3;i++){const x=x0+1+(r?0:k*3)+i,y=y0+1+(r?k*3:0)+j;if(f.s&&i===1&&j===1)A(f.s,x,y);else if(n<f.n){const o=A('soil',x,y),c=f.c&&f.c[n];if(c)Object.assign(o,c);n++;}}});return out;}
/* 1.13: the field of 18 fixed plots becomes loose beds, fences and sprinklers. Everything that grew goes along */
function fixFarm(s,old){for(const h of [s,...Object.values(s.isles||{})])if(h&&h.deco)for(const o of h.deco)if(o.t==='soil'){if(!CROPS[o.c]){for(const k of ['c','d','w','seen','rl','big'])delete o[k];}else o.d=Math.max(0,+o.d||0);}
  if(old){const n=clamp(Math.round(+s.plotCount||6),6,18),sp=clamp(Math.round(+s.sprinklers||0),0,3),P0=Array.isArray(s.plots)?s.plots:[],gone=new Set();
    P0.forEach((p,i)=>{if(p&&p.c&&p.big===i){s.inv[p.c]=(s.inv[p.c]||0)+12+((CROPS[p.c].give||1)-1)*6;P0.forEach((q,j)=>{if(q&&q.big===i)gone.add(j);});}});
    const mk=own=>[0,1,2].map(k=>k*6>=n?null:{n:k<sp?8:9,s:k<sp?'sprink':0,c:own?P0.slice(k*6,k*6+6).map((p,j)=>p&&CROPS[p.c]&&!gone.has(k*6+j)?{c:p.c,d:Math.max(0,+p.d||0),w:!!p.w,seen:p.seen?1:0}:null):null});
    const put=(h,at,own)=>{const y=farmYard(at[0],at[1],at[2]&1,mk(own),!own),g=new Set(),b=new Set();for(const o of h.deco){const d=dd(o);if(d.g)g.add(gk(o.x,o.y));else for(let j=0;j<d.h;j++)for(let i=0;i<d.w;i++)b.add(gk(o.x+i,o.y+j));}h.deco=h.deco.concat(y.filter(o=>!(DECO[o.t].g?g:b).has(gk(o.x,o.y))));};
    put(s,s.st.farm||ISLES[s.isle].farm,true);delete s.st.farm;for(const k in s.isles||{}){const h=s.isles[k];if(!h||!h.st||!ISLES[k])continue;put(h,h.st.farm||ISLES[k].farm,false);delete h.st.farm;}
    delete s.plots;delete s.plotCount;delete s.sprinklers;s.news13={beds:n>6?1:0};}
  else{delete s.plots;delete s.plotCount;}
  /* a giant crop needs its whole square */
  const at=new Map(s.deco.filter(o=>o.t==='soil').map(o=>[gk(o.x,o.y),o]));for(const o of at.values())if(o.big!==undefined){const x=Math.floor(o.big/1000),y=o.big%1000,q=[[0,0],[1,0],[0,1],[1,1]].map(([i,j])=>at.get(gk(x+i,y+j)));if(!q.includes(o)||!q.every(p=>p&&p.big===o.big&&p.c===o.c))delete o.big;}
  bindBeds(s,true);}
/* the tide rose less than people feared: every island is bigger from 1.13 on. Old things keep their place on the map */
function growIsle(h,type){if(!h||!h.deco||!ISLES[type])return;for(const o of h.deco){o.x+=OX;o.y+=OY;}for(const k in h.st||{})if(Array.isArray(h.st[k])){h.st[k][0]+=OX;h.st[k][1]+=OY;}}
/* after everything found its place: water plants that ended up on land go back in the bag of the builder, and the new shore gets its trees */
function settleIsle(s,h,type,own,F0){const f=isleField(type),f0=F0||isleField0(type),Y=ISLES[type],obj=new Set(),R=rand(Y.seed*17+3);
  h.deco=h.deco.filter(o=>{const d=DECO[o.t];if(d.on&&!d.bridge&&sampleF(f,(o.x+0.5)*T,(o.y+0.5)*T)>22&&!h.deco.some(q=>q.t==='pond'&&q.x===o.x&&q.y===o.y)){if(!o.f||o.nw){s.bulbs=s.bulbs||{};const n=o.t+vk(o.v);s.bulbs[n]=(s.bulbs[n]||0)+1;}return false;}return true;});
  for(const o of h.deco){const d=dd(o);for(let j=0;j<d.h;j++)for(let i=0;i<d.w;i++)obj.add(gk(o.x+i,o.y+j));}for(const k in ST)if(h.st&&h.st[k]){const q=sdim(k,h.st[k][2]);for(let j=-1;j<=q.h;j++)for(let i=-1;i<=q.w;i++)obj.add(gk(h.st[k][0]+i,h.st[k][1]+j));}
  const px=Math.floor(Y.pier),py0=Math.floor(pierY0(type,F0)/T),py1=Math.floor(pierY(type)/T);for(let y=py0-1;y<py1;y++){for(let i=-1;i<=1;i++)obj.add(gk(px+i,y));if(!h.deco.some(o=>o.x===px&&o.y===y))h.deco.push({t:'dirt',x:px,y,f:1});}
  let c=0;for(let k=0;k<9000&&c<Y.trees*1.5;k++){const x=1+Math.floor(R()*(IW-2)),y=1+Math.floor(R()*(IH-2)),X=(x+0.5)*T,Z=(y+0.5)*T,q=sampleF(f,X,Z);if(q<34||sampleF(f0,X,Z)>10||(q>200&&R()<0.8)||obj.has(gk(x,y))||obj.has(gk(x,y-1))||obj.has(gk(x-1,y)))continue;const m=Y.mount;if(m&&Math.hypot((x-m.x)/(m.rx+1),(y-m.y)/(m.ry+1))<1)continue;obj.add(gk(x,y));h.deco.push({t:Y.coast[Math.floor(R()*Y.coast.length)],x,y,f:1});c++;}}
/* ---------- what you see ---------- */
const WETV=new WeakMap();
function drawFarm(){gView2((o,i)=>{const w=o.c&&o.w?1:0;if((WETV.get(o)||0)!==w){WETV.set(o,w);groundDirty(o.x,o.y);}if(o.c&&!plotReady(o)&&dist(P,PLOT_POS[i])<150){const g=o.d/CROPS[o.c].secs,x=o.x*T+6,y=o.y*T+T-7;cx.fillStyle='rgba(30,14,6,0.6)';cx.fillRect(x,y,28,5);cx.fillStyle=o.w?'#95d5b2':'#e9c46a';cx.fillRect(x,y,28*g,5);}});
  if(dayInfo().h<7.2)for(const o of HM.deco)if(DECO[o.t].wr&&Math.random()<0.5){const x=(o.x+0.5)*T,y=(o.y+0.5)*T;if(x>camX-60&&x<camX+W/zoom+60&&y>camY-60&&y<camY+H/zoom+60)emit(x,y-22,2,['rgba(144,224,239,0.9)','#ffffff'],DECO[o.t].wr*75,0.5,3,220);}}
function gView2(f){const x0=camX-60,x1=camX+W/zoom+60,y0=camY-60,y1=camY+H/zoom+120;HM.plots.forEach((o,i)=>{const X=o.x*T,Y=o.y*T;if(X>x0&&X<x1&&Y>y0&&Y<y1&&(!VIN||inTile(o.x,o.y))&&!(gPick&&gPick.o===o&&gTouch&&gTouch.drag&&gTouch.drag.moved))f(o,i);});}
function paintSoil(g,o,x,y,N,E,So,Wt,R){const wt=o.c&&o.w,b=wt?'#4e2f1c':'#80532f',i=3,X=x+(Wt?0:i),Y=y+(N?0:i),X1=x+T-(E?0:i),Y1=y+T-(So?0:i),r=[!N&&!Wt?9:0,!N&&!E?9:0,!So&&!E?9:0,!So&&!Wt?9:0];
  g.fillStyle=shade(b,-0.42);g.beginPath();g.roundRect(X,Y,X1-X,Y1-Y,r);g.fill();g.fillStyle=b;g.beginPath();g.roundRect(X+(Wt?0:3),Y+(N?0:3),X1-X-(Wt?0:3)-(E?0:3),Y1-Y-(N?0:3)-(So?0:5),r.map(q=>q?6:0));g.fill();
  for(let k=0;k<4;k++){const a=x+(Wt?0:7),e=x+T-(E?0:7),q=y+4+k*10;g.fillStyle=shade(b,-0.24);g.fillRect(a,q+4,e-a,3);g.fillStyle=shade(b,0.17);g.fillRect(a,q,e-a,3);}
  for(let k=0;k<7;k++){g.fillStyle=shade(b,R()<0.5?0.32:-0.4);g.fillRect(x+8+R()*24,y+6+R()*26,3,3);}if(wt)for(let k=0;k<3;k++){g.fillStyle='rgba(150,205,255,0.35)';g.fillRect(x+7+R()*22,y+7+R()*24,6,3);}}
function cropEnts(ents){gView2((p,i)=>{if(!p.c)return;const q=PLOT_POS[i];if(p.big!==undefined){if(p.big===gk(p.x,p.y))ents.push({y:q.y+T*1.4,d:()=>{const x=q.x+T/2,y=q.y+T*1.35,k=Math.sin(time*2)*0.03;shadow(x+4,y-4,46,14);cx.save();cx.translate(x,y);cx.transform(1,0,k,1,0,0);cx.scale(2.4,2.4);drawArt(cropArt(p.c,2),0,0);cx.restore();if(Math.random()<0.08)emit(x+rnd(-34,34),y-50+rnd(-30,30),1,'#fff6b0',20,0.8,4,-30);}});return;}
  ents.push({y:q.y+8,d:()=>{const ready=plotReady(p),st=ready?2:p.d/CROPS[p.c].secs<0.4?0:1,k=Math.sin(time*2+q.x)*(ready?0.06:0.03),y=q.y+11;cx.save();cx.transform(1,0,k,1,-k*y,0);drawArt(cropArt(p.c,st),q.x,y);cx.restore();
    if(ready){if(Math.random()<0.02)emit(q.x+rnd(-12,12),q.y-24,1,'#fff6b0',20,0.7,3,-30);}else if(!p.w&&!buildMode){cx.globalAlpha=0.7+Math.sin(time*5)*0.3;label('💧',q.x+12,q.y-10,11);cx.globalAlpha=1;}}});});}
/* ---------- which bed your hands are at: something useful to do comes first ---------- */
function bedAct(guest){const x=P.x,y=P.y+4;let best=null,bs=1e9;const s=guest?null:selSeed(),a=Math.floor(x/T),b=Math.floor(y/T);
  for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){const n=BEDAT.get(gk(a+i,b+j));if(n===undefined)continue;const p=HM.plots[n],q=PLOT_POS[n],d=Math.hypot(x-q.x,y-q.y);if(d>52)continue;const k=!p.c?(guest?null:s?'plant':'none'):plotReady(p)?'pick':!p.w||!guest&&tideCan()&&!p.ti?'water':!guest&&!p.cp&&avail('compost')>0?'comp':'wait';if(!k||d>44&&(k==='wait'||k==='none'))continue;if(FARMHOLD&&k!==FARMHOLD)continue;const v=d+(k==='wait'||k==='none'?60:k==='comp'?30:0)+(i||j?6:0);if(v<bs){bs=v;best={n,p,q,k};}}
  if(!best)return null;const {n,p,q,k}=best,X=q.x,Y=q.y-44,A=(l,f)=>({l,x:X,y:Y,f,farm:k,bx:q.x,by:q.y});
  if(k==='plant')return A(`Plant ${ITEMS[s].n}`,()=>plant(n,s));if(k==='none')return A('No seeds',()=>toast(Object.keys(CROPS).some(c=>have('seed_'+c))?'Your seeds are locked. Unlock them in your bag.':'Buy seeds from Mira at the market stall.'));
  if(k==='comp')return A('Compost',()=>{spend('compost',1);p.cp=1;SFX.dig();emit(q.x,q.y,8,['#6b4226','#7cb342'],70,0.5,3,200);save();});if(k==='pick')return A('Harvest',()=>guest?coHelp('h',n):rareOn('scythe')?spinReap():bagStop(p.c)||harvest(n));if(k==='water')return A('Water',()=>guest?coHelp('w',n):water(n));
  return A(`Ripe in ${clock(cropLeft(p))}`,()=>toast(`${ITEMS[p.c].n} is growing: ready in ${clock(cropLeft(p))}.${inSea(p.c)?'':` It grows at half speed now. Its season: ${seaNames(CROPS[p.c].sea)}.`}`));}
/* keep Act pressed and walk: the same job goes on along the row */
let FARMHOLD=null,farmHoldT=0;
const actHeld=()=>keys.has('e')||keys.has(' ')||Object.values(HELD).includes('act')||!!PAD.actHeld;
function farmHoldStart(k){if(['plant','pick','water','comp','pet'].includes(k)){FARMHOLD=k;farmHoldT=0.3;}}
function farmHoldTick(dt){if(!FARMHOLD)return;if(!actHeld()||scene!=='island'||paused||buildMode){FARMHOLD=null;return;}farmHoldT-=dt;if(farmHoldT>0)return;const a=FARMHOLD==='pet'?petAct():bedAct(HM!==S);if(a&&a.farm===FARMHOLD){farmHoldT=0.11;a.f();}}
/* nothing is picked when it does not fit in the bag */
function bagStop(id){if(bagRoom(id)>0)return false;FARMHOLD=null;SFX.hurt();toast('🎒 Your bag is full. Put things in a chest or ship them, then pick the rest.');return true;}
