/* ================= ISLES: natural coastlines, island types, and the main places you can move around ================= */
const IW=112,IH=62,OX=15,OY=9;/* world size in tiles, sea included. Until 1.12 it was 62 by 34: OX and OY say where that old map lies in the new one. Until 1.31 it was 92 by 52, with the same top left corner */
const elp=(cx,cy,rx,ry)=>(x,y)=>{const a=x-cx,b=y-cy,k0=Math.hypot(a/rx,b/ry),k1=Math.hypot(a/rx/rx,b/ry/ry);return k0<0.001?-Math.min(rx,ry):k0*(k0-1)/k1;};
const rbx=(cx,cy,hx,hy,r)=>(x,y)=>{const a=Math.abs(x-cx)-hx+r,b=Math.abs(y-cy)-hy+r;return Math.min(Math.max(a,b),0)+Math.hypot(Math.max(a,0),Math.max(b,0))-r;};
const smin=(a,b,k)=>{const h=clamp(0.5+0.5*(b-a)/k,0,1);return b+(a-b)*h-k*h*(1-h);},smax=(a,b,k)=>-smin(-a,-b,k);
const joinS=(k,...f)=>(x,y)=>f.reduce((m,q)=>smin(m,q(x,y),k),99),cutS=(k,a,...f)=>(x,y)=>f.reduce((m,q)=>smax(m,-q(x,y),k),a(x,y));
/* places: tile of the top left corner. trees: [kind, how many along the coast]; groves: [x, y, radius, kinds] */
const ISLES={
  meadow:{n:'Long Meadow',e:'🌿',d:'Wide green island with a big open meadow in the east. The easiest place to build a large farm village.',seed:3,rough:1,
    shape:rbx(30.5,16.5,27,13,9),sand:46,pal:{sand:'#f3dba6',wet:'#d9b877',grass:'#6cbd55',alt:'#82d06a',dark:'#3f8a3c',bank:'#8a6236',tuft:'#4a9a3c'},
    st:{house:[8,8],stove:[14,9],forge:[18,8],bin:[19,16],stall:[20,13],cave:[24,8],nbench:[24,14],farm:[8,15]},pier:18.5,coast:['tree','pine','palm'],trees:46,groves:[[50,22,4,['tree','blossom','bush']],[53,9,4,['pine','pine','bush']]],lawn:[33,14]},
  crescent:{n:'Crescent Bay',big:2.05,e:'🌙',d:'A moon-shaped island around a calm turquoise bay. Long beaches, palms and a pier right in the middle.',seed:11,rough:1.1,
    shape:cutS(3,elp(30.5,15.5,27.5,13.2),elp(31.5,30.5,11.5,10.5)),sand:76,pal:{sand:'#fbe7bd',wet:'#e4c98f',grass:'#79c45c',alt:'#93d873',dark:'#4c9a45',bank:'#a97c48',tuft:'#57a944'},
    st:{house:[10,7],stove:[16,8],forge:[21,5],bin:[20,14],stall:[25,10],cave:[36,5],nbench:[31,12],farm:[8,14]},pier:31.5,coast:['palm','palm','bush'],trees:44,groves:[[50,13,4,['palm','hibiscus','bush']],[45,21,3,['palm','palm','bush']]],lawn:[42,12]},
  twin:{n:'Twin Isles',big:1.92,e:'🏝️',d:'Two islands joined by a sandbank. Your farm on one side, the Grotto waiting on the other.',seed:29,rough:1,
    shape:joinS(1.5,elp(17.5,16.5,14.5,13),elp(47.5,16,11.5,11.5),rbx(34,17,7,2.1,2)),sand:62,pal:{sand:'#f8e0ac',wet:'#ddbc7c',grass:'#63b862',alt:'#7ccd74',dark:'#378247',bank:'#8f683a',tuft:'#43954a'},
    st:{house:[9,7],stove:[15,8],forge:[20,7],bin:[21,17],stall:[23,12],cave:[45,8],nbench:[25,16],farm:[8,14]},pier:16,coast:['palm','tree','bush'],trees:40,groves:[[52,17,4,['tree','pine','bush']],[42,20,3,['palm','bush']]],lawn:[48,16]},
  atoll:{n:'Palm Atoll',e:'🥥',d:'A sandy ring around a warm lagoon. Mostly beach, lots of palms, and water wherever you look.',seed:41,rough:0.9,
    shape:cutS(2.5,elp(30.5,16.5,28,14.5),elp(33.5,18,12,5.2)),sand:118,pal:{sand:'#ffedc6',wet:'#ecd29c',grass:'#8ccc62',alt:'#a4dd78',dark:'#5fa548',bank:'#c39a5e',tuft:'#6bb24c'},
    st:{house:[14,6],stove:[20,7],forge:[25,5],bin:[18,12],stall:[30,8],cave:[42,7],nbench:[36,8],farm:[6,13]},pier:31,coast:['palm','palm','palm','bush'],trees:56,groves:[[51,17,3,['palm','palm','hibiscus']],[24,26,3,['palm','bush']]],lawn:[46,23]},
  pines:{n:'Misty Pines',big:1.85,e:'🌲',d:'Cool northern woods with a quiet lake. Dense pines, grey pebble shores and mushrooms in the shade.',seed:53,rough:1.4,
    shape:cutS(1.5,joinS(4,elp(18.5,14.5,15.5,12),elp(40.5,13,16.5,10.5),elp(33.5,22,14,9)),elp(39.5,18,4.6,2.7)),sand:34,pal:{sand:'#c9c4b0',wet:'#a09b88',grass:'#4c9a5c',alt:'#60ad69',dark:'#2a6a45',bank:'#6b5a45',tuft:'#357f4b'},
    st:{house:[8,8],stove:[14,8],forge:[19,6],bin:[20,15],stall:[22,11],cave:[36,6],nbench:[28,12],farm:[8,14]},pier:33,coast:['pine','pine','pine','bush'],trees:84,groves:[[49,12,5,['pine','pine','shroom','bush']],[27,24,4,['pine','pine','boulder']],[44,8,3,['pine','boulder']]],lawn:[31,18]},
  ember:{n:'Ember Peak',big:1.86,e:'🌋',d:'Black sand and dark rock around an old volcano that still glows at night. Marco loves it here.',seed:67,rough:1.7,
    shape:elp(30.5,17,26,13.6),sand:60,pal:{sand:'#655e68',wet:'#474250',grass:'#7fa34a',alt:'#94b85a',dark:'#4d6e35',bank:'#3d3540',tuft:'#5f8438'},
    st:{house:[11,10],stove:[17,10],forge:[21,8],bin:[21,17],stall:[23,14],cave:[29,12],nbench:[28,17],farm:[9,16]},mount:{x:36.5,y:10.4,rx:6.2,ry:1.9},pier:29,coast:['palm','boulder','bush','cactus'],trees:46,groves:[[49,17,4,['boulder','cactus','palm']],[44,23,3,['boulder','bush']]],lawn:[42,18]}
  ,lost:{n:'Lost Isle',e:'🦜',wild:1,d:'A wild island under a volcano.',seed:89,rough:1.3,
    shape:joinS(3,elp(21,17,18,12.5),elp(48,17,10,10.5),rbx(36,18,6,2.4,2)),sand:54,pal:{sand:'#f2d6a2',wet:'#d6b176',grass:'#4fb35c',alt:'#6cc866',dark:'#2f7d46',bank:'#6b4a45',tuft:'#3a9450'},
    st:{cave:[19,13],farm:[8,20]},mount:{x:21,y:11.4,rx:6.2,ry:1.9},pier:17,coast:['palm','palm','bush','tree'],trees:60,groves:[[9,15,3,['palm','tree','hibiscus']],[31,14,3,['bamboo','bush','tree']],[50,14,4,['palm','blossom','bush']]],lawn:[30,22]}
  ,quarry:{n:'Quarry',e:'⛏️',wild:1,d:'Ore of every kind, and nobody to share it with',seed:97,rough:1.5,
    shape:elp(31,17,20,12),sand:40,pal:{sand:'#cfc3a8',wet:'#a89a80',grass:'#a08f74',alt:'#b09f83',dark:'#77694f',bank:'#5b5148',tuft:'#857a54'},
    st:{farm:[8,20]},pier:31,coast:['boulder','boulder','pine','bush','cactus'],trees:46,low:26,lows:['bush','daisy','boulder'],groves:[],lawn:[31,13],ways:[[33,20],[58,20],[46,17]],big:[[29,28],[35,18],[56,17],[62,26],[44,33],[53,33]]}
  ,wood:{n:'Old Forest',e:'🌳',wild:1,d:'The trees here are older than the islands',seed:103,rough:1.6,
    shape:joinS(4,elp(22,16,17,11.5),elp(42,17,14,12)),sand:26,pal:{sand:'#b9b08c',wet:'#8f8867',grass:'#3f8f52',alt:'#4fa35e',dark:'#23603c',bank:'#4f4334',tuft:'#2c7443'},
    st:{farm:[8,20]},pier:33,coast:['tree','tree','pine','pine','blossom','bush'],trees:230,low:90,lows:['shroom','bush','lavender','glowcap','bush'],groves:[],lawn:[33,13],ways:[[28,24],[62,23],[45,17]],stat:[[25,20],[66,28]],big:[[24,26],[31,17],[37,32],[56,18],[64,20],[60,31],[52,34],[42,16]]}

};
/* the numbers above are in tiles of the old map */
for(const k in ISLES){const I=ISLES[k];for(const p in I.st){I.st[p][0]+=OX;I.st[p][1]+=OY;}I.farm=I.st.farm;delete I.st.farm;I.pier+=OX;for(const g of I.groves){g[0]+=OX;g[1]+=OY;}I.lawn[0]+=OX;I.lawn[1]+=OY;if(I.mount){I.mount.x+=OX;I.mount.y+=OY;}
  /* more woods further out, now that there is room */
  for(const [x,y,r,l] of I.groves.slice()){I.groves.push([46+(x-46)*1.5+3,26+(y-26)*1.55,r+1,l],[46-(x-46)*1.35,26+(y-26)*1.4+2,r,l]);}}
/* ---------- the sea line ---------- */
const FC=10,FW=IW*T/FC+1,FH=IH*T/FC+1;
function vnoise(seed){const h=(a,b)=>{let n=(a*374761393+b*668265263+seed*1274126177)|0;n=(n^(n>>>13))*1274126177|0;return((n^(n>>>16))>>>0)/4294967295;};
  return(x,y)=>{const i=Math.floor(x),j=Math.floor(y),u=x-i,v=y-j,s=u*u*(3-2*u),t=v*v*(3-2*v);return lerp(lerp(h(i,j),h(i+1,j),s),lerp(h(i,j+1),h(i+1,j+1),s),t)*2-1;};}
const FIELDS={},FIELD0={},FIELD1={},GROW=1.48;
const isleField0=type=>{isleField(type);return FIELD0[type];};
/* how far inside the land a point is, in pixels (negative is sea) */
function isleField(type){if(FIELDS[type])return FIELDS[type];const I=ISLES[type],N=vnoise(I.seed),f=new Float32Array(FW*FH),f0=new Float32Array(FW*FH),f1=new Float32Array(FW*FH),G=I.wild?0:I.big||1.8,nz=(x,y)=>(N(x/5.5,y/5.5)*1.15+N(x/2.3+40,y/2.3)*0.5)*I.rough*0.85;
  for(let j=0;j<FH;j++)for(let i=0;i<FW;i++){const x=i*FC/T,y=j*FC/T,k=j*FW+i,u=x-OX,v=y-OY,a=I.shape(u,v)+nz(u,v),b=I.shape(31+(x-46)/GROW,17+(y-26)/GROW)*GROW+nz(x+90,y)*1.35;f0[k]=-a*T;f1[k]=-Math.min(a,b)*T;/* 1.32: bigger again, to the east and the south. Nothing that was land becomes sea */const lim=Math.max(4.5-x,x-IW+4.5,4-y,y-IH+4),c=G?Math.max(I.shape(31+(x-56)/G,17+(y-31)/G)*G+nz(x+170,y+60)*1.5,lim+nz(x+20,y+90)*0.5):99;f[k]=-Math.min(a,b,c)*T;}
  FIELD0[type]=f0;FIELD1[type]=f1;return FIELDS[type]=f;}
function pierY0(type,F0){const f=F0||isleField0(type),x=ISLES[type].pier*T;let y=F0?52*T-20:(OY+34)*T-20;while(y>200&&sampleF(f,x,y)<6)y-=4;return y;}
function sampleF(f,x,y){const a=clamp(x/FC,0,FW-1.001),b=clamp(y/FC,0,FH-1.001),i=a|0,j=b|0,u=a-i,v=b-j,k=j*FW+i;return(f[k]*(1-u)+f[k+1]*u)*(1-v)+(f[k+FW]*(1-u)+f[k+FW+1]*u)*v;}
let FLD=null;const coast=(x,y)=>sampleF(FLD,x,y);
/* outlines of the coast at some distance, used for the rolling foam */
function contour(f,lv){const p=[],seen=new Set();for(let j=0;j<FH-1;j++)for(let i=0;i<FW-1;i++){const k=j*FW+i,a=f[k]-lv,b=f[k+1]-lv,c=f[k+FW+1]-lv,d=f[k+FW]-lv,q=[];const e=(u,v,x0,y0,x1,y1)=>{if(u>0!==v>0){const t=u/(u-v);q.push((x0+(x1-x0)*t)*FC,(y0+(y1-y0)*t)*FC);}};
    e(a,b,i,j,i+1,j);e(b,c,i+1,j,i+1,j+1);e(c,d,i+1,j+1,i,j+1);e(d,a,i,j+1,i,j);for(let n=0;n+3<q.length;n+=4){const L=Math.ceil(Math.max(Math.abs(q[n+2]-q[n]),Math.abs(q[n+3]-q[n+1]))/PS);for(let s=0;s<=L;s++){const X=Math.round((q[n]+(q[n+2]-q[n])*s/Math.max(1,L))/PS),Y=Math.round((q[n+1]+(q[n+3]-q[n+1])*s/Math.max(1,L))/PS),K=Y*4096+X;if(!seen.has(K)){seen.add(K);p.push(X*PS,Y*PS);}}}}return p;}

/* ---------- the main places ---------- */
/* w/h ground tiles, front: tiles that must stay open so you can get to it, store: may be put away */
const ST={
  house:{n:'House',e:'🏠',w:5,h:4,front:[[2,4]],store:1},forge:{n:"Marco's forge",e:'🔨',w:4,h:3,front:[[1,3],[2,3]]},stall:{n:'Market stall',e:'🏪',w:3,h:2,front:[[0,2],[1,2],[2,2]]},
  cave:{n:'The Grotto',e:'🕳️',w:5,h:3,front:[[2,3]]},stove:{n:'Kitchen',e:'🍲',w:2,h:1,front:[[0,1],[1,1]],store:1},bin:{n:'Shipping bin',e:'📦',w:2,h:1,front:[[0,1],[1,1]]},nbench:{n:"Nana's bench",e:'👵🏾',w:2,h:1,front:[],store:1}
};
const island={w:IW*T,h:IH*T},PLOT_POS=[],NPC_SPOTS={};let SOLID=[],stTile=new Map(),navV=0;
function pierY(type){const f=isleField(type),x=ISLES[type].pier*T;let y=IH*T-20;while(y>200&&sampleF(f,x,y)<6)y-=4;return y;}
/* reads the island type and the places from the save (or from a friend you visit) and sets every position */
/* a place an island does not have lies far out of sight */
const OFFM={x:-9000,y:-9000};
function applyLayout(h){const Y=ISLES[h.isle],I=island,s=h.st;FLD=isleField(h.isle);I.type=h.isle;const at=k=>s[k]?{x:s[k][0]*T,y:s[k][1]*T}:null;let q;
  I.pier={x:Y.pier*T,y:pierY(h.isle)};
  q=at('house');I.house=q&&{x:q.x,y:q.y,w:5*T,h:3.5*T};I.door=q&&{x:q.x+2.5*T,y:q.y+3.5*T+4};
  q=at('forge')||OFFM;I.forge={x:q.x+1.2*T,y:q.y+0.4*T,w:2.2*T,h:1.6*T};q=at('stall')||OFFM;I.stall={x:q.x+1.5*T,y:q.y+1.4*T};q=at('cave')||OFFM;I.cave={x:q.x+2.5*T,y:q.y+1.8*T};
  q=at('stove');I.stove=q&&{x:q.x+T,y:q.y+0.5*T};q=at('bin')||OFFM;I.bin={x:q.x+T,y:q.y+0.6*T};q=at('nbench');I.nbench=q&&{x:q.x+T,y:q.y+0.5*T};
  Object.assign(NPC_SPOTS,{pier:{x:I.pier.x-1.1*T,y:I.pier.y-1.3*T},market:{x:I.stall.x-1.3*T,y:I.stall.y+1.35*T},forge:{x:I.forge.x-1.25*T,y:I.forge.y+2.3*T},beach:{x:I.pier.x+2.6*T,y:I.pier.y-1.9*T},farmside:{x:Y.lawn[0]*T,y:Y.lawn[1]*T},bench:I.nbench?{x:I.nbench.x,y:I.nbench.y+0.7*T}:{x:I.stall.x+2.3*T,y:I.stall.y+1.4*T}});
  const rect=layoutTurned(I,s,h);
  stTile=new Map();for(const k in ST)if(s[k]){const q=sdim(k,s[k][2]);for(let j=0;j<q.h;j++)for(let i=0;i<q.w;i++)stTile.set(gk(s[k][0]+i,s[k][1]+j),k);}
  const f=I.forge,v=I.cave;SOLID=[];const Q=(k,...l)=>s[k]&&SOLID.push(...(s[k][2]?[rect(k)]:l));Q('forge',{x:f.x-4,y:f.y-6,w:f.w+8,h:f.h+12},{x:f.x-48,y:f.y+f.h-10,w:42,h:18});Q('stall',{x:I.stall.x-58,y:I.stall.y-36,w:116,h:38});Q('cave',{x:v.x-92,y:v.y-24,w:184,h:66});if(I.stove)Q('stove',{x:I.stove.x-32,y:I.stove.y-10,w:64,h:28});Q('bin',{x:I.bin.x-27,y:I.bin.y-12,w:54,h:28});
  if(I.house)Q('house',I.house,{x:I.house.x+I.house.w,y:I.house.y+I.house.h-14,w:26,h:18});if(I.nbench)Q('nbench',{x:I.nbench.x-38,y:I.nbench.y-8,w:76,h:18});
  navV++;}
const inMount=(x,y,m)=>{const q=ISLES[island.type].mount;return !!q&&Math.hypot((x-q.x*T)/(q.rx*T+m),(y-q.y*T)/(q.ry*T+m))<1;};
const tileLand=(a,b)=>rawLand(a,b)||deckAt(a,b);
const atPier=(a,b)=>Math.abs((a+0.5)*T-island.pier.x)<T*1.1&&(b+0.5)*T>island.pier.y-T*1.3;
function stWhyNot(id,x,y,r=0){const d=sdim(id,r),tiles=[];for(let j=0;j<d.h;j++)for(let i=0;i<d.w;i++)tiles.push([x+i,y+j,1]);for(const [i,j] of d.front)tiles.push([x+i,y+j,0]);
  for(const [a,b,full] of tiles){const k=gk(a,b),o=gObj.get(k),g=gGround.get(k),t=stTile.get(k);if(!tileLand(a,b))return full?'It needs dry land under it.':'Leave some land in front of it.';if(t&&t!==id)return `Too close to: ${ST[t].n}.`;if(atPier(a,b))return 'Keep the pier free.';
    if(o&&(full||DECO[o.t].block))return `Pick up the ${DECO[o.t].n.toLowerCase()} there first.`;if(g&&(full&&id!=='nbench'&&g.t==='pond'))return 'There is water there.';}
  for(const k in ST)if(k!==id&&HM.st[k])for(const [i,j] of sd(k).front){const a=HM.st[k][0]+i,b=HM.st[k][1]+j;if(a>=x&&a<x+d.w&&b>=y&&b<y+d.h)return `That blocks the way to: ${ST[k].n}.`;}
  return null;}
function stMove(id,x,y){const r=gRot,why=stWhyNot(id,x,y,r);if(why){gSay(why);return false;}gUndo.push({st:id,from:S.st[id]});S.st[id]=r?[x,y,r]:[x,y];applyLayout(S);SFX.place();tone(180,0.15,'triangle',0.06,-60);const d=sdim(id,r);emit((x+d.w/2)*T,(y+d.h)*T,26,['#d9b877','#ffffff','#c9a566'],170,0.6,4);pushAllOut();save();return true;}
function stStore(id){if(!S.st[id]||!ST[id].store)return false;gUndo.push({st:id,from:S.st[id]});S.st[id]=null;applyLayout(S);SFX.pluck();toast(id==='house'?'House put away. Your furniture is safe. Build your own, or place a tent, hut, cabin or cottage to go inside.':`${ST[id].n} put away. Place it again any time.`);save();return true;}

/* ---------- walking on the island ---------- */
const onBridge=(x,y)=>{const o=gObj.get(gk(Math.floor(x/T),Math.floor(y/T)));return !!o&&!!DECO[o.t].bridge;};
const onPierAt=(x,y)=>Math.abs(x-island.pier.x)<0.55*T&&y>island.pier.y-30&&y<island.pier.y+72;
const dry=(x,y)=>coast(x,y)>5||deckAt(Math.floor(x/T),Math.floor(y/T))||onPierAt(x,y)||onBridge(x,y);
/* small steps; at the water line you slide along the shore */
function islandMove(o,dx,dy){const n=Math.max(1,Math.ceil(Math.hypot(dx,dy)/8));for(let i=0;i<n;i++){const ox=o.x,oy=o.y;o.x+=dx/n;o.y+=dy/n;if(!dry(o.x,o.y)){const c=coast(o.x,o.y),e=6,gx=coast(o.x+e,o.y)-coast(o.x-e,o.y),gy=coast(o.x,o.y+e)-coast(o.x,o.y-e),l=Math.hypot(gx,gy)||1,k=Math.min(12,5.5-c),nx=o.x+gx/l*k,ny=o.y+gy/l*k;
      if(c>-14&&dry(nx,ny)){o.x=nx;o.y=ny;}else if(dry(ox+dx/n,oy)){o.x=ox+dx/n;o.y=oy;}else if(dry(ox,oy+dy/n)){o.x=ox;o.y=oy+dy/n;}else{o.x=ox;o.y=oy;}}
    levelStop(o,ox,oy);const bx=o.x,by=o.y;solidsOut(o);levelStop(o,ox,oy);if(!dry(o.x,o.y)){o.x=ox;o.y=oy;if(!dry(bx,by))break;}}}
function solidsOut(o){for(const r of SOLID)pushOut(o,r);const m=ISLES[island.type].mount;if(m)for(let k=-2;k<=2;k++)pushCircle(o,{x:(m.x+k*m.rx*0.21*1.35)*T,y:m.y*T},(m.ry+(k?0.0:0.3))*T);gardenCollide(o);}
/* after something moved: nobody stays inside a wall */
function pushAllOut(){for(let k=0;k<6;k++)solidsOut(P);if(!dry(P.x,P.y)){const s=spawnPoint();P.x=s.x;P.y=s.y;}for(const id in npcState)npcState[id].nav=null;}
function homeDoors(){const a=[];if(island.door)a.push({x:island.door.x,y:island.door.y,r:0});for(const o of HM.deco)if(DECO[o.t].home){const d=dd(o),r=o.r||0;a.push(r&1?{x:(r===1?o.x+d.w:o.x)*T+(r===1?16:-16),y:(o.y+d.h*0.62)*T,r}:{x:(o.x+d.w/2)*T,y:(o.y+d.h)*T+2,r:0});}return a;}
function spawnPoint(){if(HM.wild)return{x:island.pier.x,y:island.pier.y-20};const ds=homeDoors(),l=S.lastDoor;let d=HM===S&&l&&ds.find(q=>Math.hypot(q.x-l[0],q.y-l[1])<30)||ds[0];if(d&&dry(d.x,d.y+24))return{x:d.x,y:d.y+24};return freeNear(island.gate,island.farm.y-0.5*T);}
/* people walk around things: shortest way over free tiles */
const freeTile=(a,b)=>{if(isBr(a,b))return true;if(!tileLand(a,b)||stTile.has(gk(a,b)))return false;const o=gObj.get(gk(a,b)),g=gGround.get(gk(a,b));return !(o&&DECO[o.t].block)&&!(g&&g.u)&&!(g&&g.t==='pond'&&!(o&&DECO[o.t].bridge));};
function navTo(x,y){const f=new Int16Array(IW*IH).fill(-1),s=Math.floor(y/T)*IW+Math.floor(x/T),q=[s];f[s]=0;for(let h=0;h<q.length;h++){const c=q[h],a=c%IW,b=(c-a)/IW;for(const [i,j] of [[1,0],[-1,0],[0,1],[0,-1]]){const u=a+i,v=b+j,k=v*IW+u;if(u<0||v<0||u>=IW||v>=IH||f[k]>=0||!freeTile(u,v))continue;f[k]=f[c]+1;q.push(k);}}return f;}
function walkNPC(st,tg,step){const key=Math.round(tg.x)+','+Math.round(tg.y)+','+navV;if(!st.nav||st.nav.key!==key)st.nav={key,f:navTo(tg.x,tg.y)};const a=Math.floor(st.x/T),b=Math.floor(st.y/T),f=st.nav.f,v=f[b*IW+a];let gx=tg.x,gy=tg.y;
  if(v>1){let bv=v;for(const [i,j] of [[1,0],[-1,0],[0,1],[0,-1]]){const w=f[(b+j)*IW+a+i];if(w>=0&&w<bv){bv=w;gx=(a+i+0.5)*T;gy=(b+j+0.5)*T;}}}else if(v<0&&Math.hypot(tg.x-st.x,tg.y-st.y)>T*1.5){/* walled in: appear at the other side */st.x=tg.x;st.y=tg.y;return;}
  const d=Math.hypot(gx-st.x,gy-st.y)||1,k=Math.min(d,step);st.x+=(gx-st.x)/d*k;st.y+=(gy-st.y)/d*k;if(Math.abs(gx-st.x)>2)st.face=gx<st.x?-1:1;}

/* ---------- saves, starting islands, moving to another island ---------- */
const freshSt=type=>JSON.parse(JSON.stringify(ISLES[type].st));
/* trees, paths and flowers an island starts with. Everything can be picked up, moved or built over */
function starterDeco(type,old){const Y=ISLES[type],s=old?old.st:Y.st,out=[],obj=new Set(),gr=new Set(),R=rand(Y.seed*31+5),keep=new Set();
  const save0=[FLD,island.type,stTile,island.pier];FLD=isleField(type);island.type=type;island.pier={x:Y.pier*T,y:pierY(type)};stTile=new Map();
  const near=new Set();for(const k in ST)if(s[k]){for(let j=-1;j<=ST[k].h;j++)for(let i=-1;i<=ST[k].w;i++){near.add(gk(s[k][0]+i,s[k][1]+j));if(i>=0&&j>=0&&i<ST[k].w&&j<ST[k].h)stTile.set(gk(s[k][0]+i,s[k][1]+j),k);}}
  /* a tall tree up to three tiles below a door would cover it */
  const low=new Set();for(const k in ST)if(s[k])for(const f of ST[k].front||[])for(let j=0;j<=3;j++)for(let i=-1;i<=1;i++)low.add(gk(s[k][0]+f[0]+i,s[k][1]+f[1]+j));
  for(let j=-1;j<=6;j++)for(let i=-1;i<=11;i++)near.add(gk(Y.farm[0]+i,Y.farm[1]+j));
  if(!old){out.push(...farmYard(Y.farm[0],Y.farm[1],0,[{n:6}]),{t:'scarecrow',x:Y.farm[0]+5,y:Y.farm[1]+2,f:1});for(const o of out)(DECO[o.t].g?gr:obj).add(gk(o.x,o.y));}
  if(old)for(const o of old.deco){const d=dd(o);if(d.g)gr.add(gk(o.x,o.y));else for(let j=0;j<d.h;j++)for(let i=0;i<d.w;i++)obj.add(gk(o.x+i,o.y+j));}
  const ok=(a,b)=>rawLand(a,b)&&!stTile.has(gk(a,b)),A=(t,x,y,v)=>{const d=DECO[t];if(d.ah>=100&&low.has(gk(x,y)))return false;for(let j=0;j<d.h;j++)for(let i=0;i<d.w;i++){const k=gk(x+i,y+j);if(!ok(x+i,y+j)||atPier(x+i,y+j)||(d.g?gr.has(k)||(obj.has(k)&&t==='pond'):obj.has(k)||(d.block&&(near.has(k)||keep.has(k)))||(gr.has(k)&&d.block&&!old)))return false;}
    for(let j=0;j<d.h;j++)for(let i=0;i<d.w;i++)(d.g?gr:obj).add(gk(x+i,y+j));const o={t,x,y,f:1};if(v)o.v=v;out.push(o);return true;};
  /* trodden paths between the places */
  const F=(k,i)=>{const f=ST[k].front[i||0];return[s[k][0]+f[0],s[k][1]+f[1]];},way=(a,b)=>{if(!a||!b)return;const f=new Int16Array(IW*IH).fill(-1),q=[b[1]*IW+b[0]];f[q[0]]=0;for(let h=0;h<q.length;h++){const c=q[h],x=c%IW,y=(c-x)/IW;for(const [i,j] of [[1,0],[0,1],[-1,0],[0,-1]]){const k=(y+j)*IW+x+i;if(x+i<0||x+i>=IW||y+j<0||y+j>=IH||f[k]>=0||!ok(x+i,y+j))continue;f[k]=f[c]+1;q.push(k);}}
    let [x,y]=a,g=0;if(f[y*IW+x]<0)return;let dir=null;while(f[y*IW+x]>=0&&g++<200){keep.add(gk(x,y));if(!gr.has(gk(x,y)))A('dirt',x,y);if(!f[y*IW+x])break;const o=[[1,0],[0,1],[-1,0],[0,-1]].filter(([i,j])=>f[(y+j)*IW+x+i]===f[y*IW+x]-1);const n=o.find(p=>dir&&p[0]===dir[0]&&p[1]===dir[1])||o[Math.floor(R()*o.length)];dir=n;x+=n[0];y+=n[1];}};
  const hub=F('stall',0),pr=[Math.floor(island.pier.x/T),Math.floor(island.pier.y/T)-1];if(s.house)way(F('house'),hub);way([Y.farm[0]+3,Y.farm[1]-1],hub);way(F('forge'),hub);way(F('stove'),hub);way(F('stall',2),F('cave'));way(hub,F('bin'));way(F('bin'),pr);way(F('stall',2),[Y.lawn[0],Y.lawn[1]]);
  if(!old){
    /* trees follow the coast, groves stand further in, the lawn stays open for building */
    const lawn=(x,y,r)=>Math.hypot((x-Y.lawn[0])*0.75,y-Y.lawn[1])<(r||5)*1.7;
    for(const [gx,gy,r,ks] of Y.groves)for(let k=0;k<r*6;k++){const a=R()*6.28,q=Math.sqrt(R())*r,t=ks[Math.floor(R()*ks.length)];A(t,Math.round(gx+Math.cos(a)*q),Math.round(gy+Math.sin(a)*q*0.8),t==='blossom'?Math.floor(R()*3):0);}
    let c=0;for(let k=0;k<7000&&c<Y.trees*2.5;k++){const x=1+Math.floor(R()*(IW-2)),y=1+Math.floor(R()*(IH-2)),q=coast((x+0.5)*T,(y+0.5)*T);if(q<34||q>170||lawn(x,y,4)||(obj.has(gk(x-1,y))&&R()<0.7)||(obj.has(gk(x,y-1))&&R()<0.7))continue;if(A(Y.coast[Math.floor(R()*Y.coast.length)],x,y))c++;}
    for(let k=0;k<2600&&c<Y.trees*2.5+190;k++){const x=1+Math.floor(R()*(IW-2)),y=1+Math.floor(R()*(IH-2));if(coast((x+0.5)*T,(y+0.5)*T)<Y.sand+30||lawn(x,y,3)||near.has(gk(x,y))||gr.has(gk(x,y)))continue;const t=['tulip','daisy','daisy','bush','lavender','berry','hibiscus'][Math.floor(R()*7)];if(R()<0.4&&A(t,x,y,DECO[t].vars>1?Math.floor(R()*DECO[t].vars):0))c++;}
    /* a small planted corner as an example */
    const [lx,ly]=Y.lawn;for(const [i,j] of [[-3,1],[-2,1],[-3,2],[-2,2],[-1,2],[-2,3]])A('pond',lx+i,ly+j);A('lily',lx-2,ly+2);A('lotus',lx-3,ly+2);A('bench',lx+1,ly-1);A('lamp',lx,ly-1);A('lamp',lx+3,ly-1);A('torch',lx,ly+3);A('flamingo',lx-4,ly+1);A('reeds',lx-1,ly+1);A('sign',hub[0]-2,hub[1]+1);
  }
  if(!old&&!Y.wild){const q=cartSpot(type,(a,b)=>ok(a,b)&&!obj.has(gk(a,b))&&!near.has(gk(a,b))&&!keep.has(gk(a,b)));if(q)A('cartst',q[0],q[1]);}
  [FLD,island.type,stTile,island.pier]=save0;return out;}
/* old saves lived on a square island: shift everything onto the new Long Meadow, which covers it all */
/* islands from before 1.20: starting trees that still cover a door of a place that was never moved go to storage */
function clearDoors(s){if(s.dr20)return;s.dr20=1;const run=(q,type)=>{if(!q||!q.st||!Array.isArray(q.deco)||!ISLES[type])return;const st0=ISLES[type].st;for(const k in ST){const a=q.st[k],b=st0[k];if(!a||!b||a[0]!==b[0]||a[1]!==b[1])continue;for(const f of ST[k].front||[])q.deco=q.deco.filter(o=>{const d=DECO[o.t];if(!(o.f&&!o.nw&&!o.u&&d&&d.cat==='tree'&&d.ah>=100&&Math.abs(o.x-a[0]-f[0])<2&&o.y>=a[1]+f[1]&&o.y<=a[1]+f[1]+3))return true;const n=o.t+vk(o.v);if(!s.bulbs)s.bulbs={};s.bulbs[n]=(s.bulbs[n]||0)+1;return false;});}};run(s,s.isle);for(const k in s.isles)run(s.isles[k],k);}
function fixIsle(s){fixBoxes(s);const v=s.v||2,v3=v<4;if(!ISLES[s.isle])s.isle='meadow';if(!s.isles)s.isles={};
  if(v3){for(const o of s.deco){o.x+=6+OX;o.y+=6+OY;}s.st=freshSt('meadow');s.isle='meadow';}
  else if(v<5){growIsle(s,s.isle);for(const k in s.isles)growIsle(s.isles[k],k);}
  if(!s.st||!s.st.forge)s.st=freshSt(s.isle);for(const k in ST)if(!s.st[k]&&!ST[k].store)s.st[k]=ISLES[s.isle].st[k].slice();
  s.deco=s.deco.filter(o=>o&&DECO[o.t]&&Number.isInteger(o.x)&&Number.isInteger(o.y));
  if(v3&&(s.gseed||s.deco.length)){const used=new Set();for(const k in ST)if(s.st[k])for(let j=0;j<ST[k].h;j++)for(let i=0;i<ST[k].w;i++)used.add(gk(s.st[k][0]+i,s.st[k][1]+j));const f=isleField('meadow');
    s.deco=s.deco.filter(o=>{const d=DECO[o.t];let ok=true;for(let j=0;j<d.h;j++)for(let i=0;i<d.w;i++)if(used.has(gk(o.x+i,o.y+j))||sampleF(f,(o.x+i+0.5)*T,(o.y+j+0.5)*T)<22)ok=false;if(!ok&&!o.f)s.gold+=d.p;return ok;});
    s.deco=s.deco.concat(starterDeco('meadow',s));const O={};for(const o of s.deco)if(!DECO[o.t].g)O[gk(o.x,o.y)]=1;for(const [x,y,t] of [[1,8,'palm'],[17,13,'palm'],[21,16,'palm'],[9,17,'palm'],[13,1,'palm'],[23,2,'palm'],[3,17,'palm'],[22,9,'cactus'],[1,14,'cactus'],[17,18,'cactus'],[14,16,'cactus'],[19,12,'cactus']])if(!O[gk(x+6+OX,y+6+OY)]&&!used.has(gk(x+6+OX,y+6+OY)))s.deco.push({t,x:x+6+OX,y:y+6+OY,f:1});s.newIsles=1;}
  else if(!s.gseed){s.gseed=1;s.deco=starterDeco(s.isle);const had=v<5&&Array.isArray(s.plots)&&s.plots.length>0;if(had)s.deco=s.deco.filter(o=>!['soil','fence','gate'].includes(o.t));fixFarm(s,had);s.dr20=1;return;}
  fixFarm(s,v<5);if(v<5){settleIsle(s,s,s.isle);for(const k in s.isles)if(ISLES[k]&&s.isles[k]&&s.isles[k].st)settleIsle(s,s.isles[k],k);s.newLand=1;}
  clearDoors(s);if(v<6)growAgain(s,v);}
/* every island keeps its own buildings, so you can travel back and forth without losing anything */
function goIsle(type){if(type===S.isle)return;S.isles[S.isle]={st:S.st,deco:S.deco};const q=S.isles[type];delete S.isles[type];S.isle=type;S.st=q?q.st:freshSt(type);S.deco=q?q.deco:starterDeco(type);S.lastDoor=null;setHome(S);if(scene==='island')goIsland();save();}
/* shows this home on screen: your own, or a friend's while you visit */
function setHome(h){HM=h;applyLayout(h);if(h===S)festTable(true);gIndex();buildIsland();gCv=null;gUndo=[];for(const id in npcState){npcState[id].nav=null;npcState[id].vis=false;}}
/* ---------- picture of an island for the chooser ---------- */
function isleThumb(c,type,s){const w=c.width=IW*2,h=c.height=IH*2;c.style.width=Math.min(picSize(w,150,1),picSize(w,150))+'px';const g=c.getContext('2d'),f=isleField(type),Y=ISLES[type],P0=Y.pal,im=g.createImageData(w,h),rgb=x=>{const n=parseInt(x.slice(1),16);return[n>>16,(n>>8)&255,n&255];},cs={sea:[26,119,165],sh:[95,195,205],sand:rgb(P0.sand),grass:rgb(P0.grass)};
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const q=sampleF(f,(x+0.5)*20,(y+0.5)*20),k=q<-34?cs.sea:q<0?cs.sh:q<Y.sand?cs.sand:cs.grass;im.data.set([k[0],k[1],k[2],255],(y*w+x)*4);}g.putImageData(im,0,0);
  if(Y.mount){g.fillStyle='#3d3540';g.beginPath();g.moveTo((Y.mount.x-6)*2,(Y.mount.y+1)*2);g.lineTo((Y.mount.x-1.5)*2,(Y.mount.y-6)*2);g.lineTo((Y.mount.x+1.5)*2,(Y.mount.y-6)*2);g.lineTo((Y.mount.x+6)*2,(Y.mount.y+1)*2);g.fill();g.fillStyle='#ff7b2e';g.fillRect((Y.mount.x-1.4)*2,(Y.mount.y-6.3)*2,6,3);}
  const st=s||Y.st,col={house:'#c1443a',forge:'#59616e',stall:'#ffd166',cave:'#3a2f4d'};if(!s){if(!Y.wild)g.fillStyle='#7a4e2d',g.fillRect(Y.farm[0]*2,Y.farm[1]*2,22,12);}for(const k in col)if(st[k]){g.fillStyle=col[k];{const q=sdim(k,st[k][2]);g.fillRect(st[k][0]*2,st[k][1]*2,q.w*2,q.h*2);}}g.fillStyle='#a47c52';g.fillRect(Y.pier*2-1,pierY(type)/20,3,5);}
