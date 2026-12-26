/* ================= MINECART: a station on your island, and two places for work: the Quarry (ore) and the Old Forest (wood) =================
   S.rail: b track repaired, cr crane mended, cd day of its last load, el gifts the Elder Tree got (0 to 3), ed day of its last blessing,
   ore {vein: when it is back}, big {giant stump or rock: day it was split}, cut {tree: when it is back}. */
const VEINMS=25*60000,ELDC=[[{hard:15,fiber:40},1000],[{hard:40,resin:20,acorn:20},4000],[{hard:80,gem:4,cloth:6},12000]];
const ELDN=[['The forest remembers you','Trees you cut grow back twice as fast'],['Heartwood','One hardwood more from every tree'],['Under old branches','Once a day it gives you all your health and energy, and ten hardwood']];
const elder=n=>S.rail&&S.rail.el>=n;
function fixRail(s){const r=s.rail&&typeof s.rail==='object'?s.rail:{},N=v=>+v>0&&isFinite(+v)?Math.floor(+v):0,M=v=>v&&typeof v==='object'&&!Array.isArray(v)?v:{};s.rail={b:r.b?1:0,cr:r.cr?1:0,cd:N(r.cd),el:Math.min(3,N(r.el)),ed:N(r.ed),ore:M(r.ore),big:M(r.big),cut:M(r.cut)};}
/* 1.32: more land for everybody. What floated where land is now goes to Put away, the new shore gets its trees, and the station gets a place */
function growAgain(s){const homes=[[s,s.isle],...Object.keys(s.isles||{}).map(k=>[s.isles[k],k])];for(const [h,k] of homes){if(!h||!h.deco||!h.st||!ISLES[k]||ISLES[k].wild)continue;isleField(k);if((s.v||2)>=5)settleIsle(s,h,k,0,FIELD1[k]);
    if(h.deco.some(o=>o.t==='cartst'))continue;const used=new Set(),f=isleField(k);for(const o of h.deco){const d=dd(o);for(let j=0;j<d.h;j++)for(let i=0;i<d.w;i++)used.add(gk(o.x+i,o.y+j));}for(const p in ST)if(h.st[p]){const q=sdim(p,h.st[p][2]);for(let j=-1;j<=q.h+1;j++)for(let i=-1;i<=q.w;i++)used.add(gk(h.st[p][0]+i,h.st[p][1]+j));}
    const q=cartSpot(k,(a,b)=>sampleF(f,(a+0.5)*T,(b+0.5)*T)>30&&!used.has(gk(a,b)));if(q)h.deco.push({t:'cartst',x:q[0],y:q[1],f:1});}}
/* the first free ground beside the old pier, with room to stand in front of it */
function cartSpot(type,ok){const x0=Math.floor(ISLES[type].pier)+4,y0=Math.floor(pierY0(type)/T)-4;for(let r=0;r<26;r++)for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++){if(Math.max(Math.abs(i),Math.abs(j))!==r||Math.abs(x0+i-ISLES[type].pier)<3)continue;let g=true;for(let b=-1;b<4&&g;b++)for(let a=-1;a<3;a++)if(!ok(x0+i+a,y0+j+b)){g=false;break;}if(g)return[x0+i,y0+j];}return null;}

/* ---------- the two places ---------- */
let RPL=null;
const VKIND=[['stone',4],['clay',3],['coal',6],['cuore',9],['feore',8],['auore',4],['gem',0.5]];
function wildMake(type){const Y=ISLES[type],Q=type==='quarry';LAND={isle:type,st:{},deco:[],name:Y.n,sea:1,wild:1};HM=LAND;applyLayout(LAND);const R=rand(Y.seed*91+7),used=new Set(),px0=Math.floor(island.pier.x/T),py0=Math.floor(island.pier.y/T)-1,cx0=Y.lawn[0],cy0=Y.lawn[1],keep=new Set();
  const way=(x0,y0,x1,y1)=>{let x=x0,y=y0;for(let n=0;n<200;n++){for(let j=0;j<2;j++)for(let i=0;i<2;i++)keep.add(gk(x+i,y+j));if(x===x1&&y===y1)break;if(Math.abs(x1-x)>Math.abs(y1-y)||y===y1)x+=Math.sign(x1-x);else y+=Math.sign(y1-y);}};
  const L={veins:[],big:[],props:[],rails:[],type},at=(x,y,w,h)=>landSpot(x,y,w,h,used);way(px0,py0,cx0,cy0+3);for(const [x,y] of Y.ways)way(cx0,cy0+3,x,y);for(const k of keep)used.add(k);
  const c=at(px0+3,py0-4,2,2);if(c){LAND.deco.push({t:'cartst',x:c.a,y:c.b,f:1});L.cart={x:c.x,y:c.y};for(let i=-1;i<3;i++)for(let j=2;j<4;j++){used.add(gk(c.a+i,c.b+j));keep.add(gk(c.a+i,c.b+j));}}
  if(Q){L.crane=at(cx0,cy0-1,3,2);for(const [x,y,v] of [[cx0-6,cy0+1,0],[cx0+7,cy0+1,1],[31,27,3],[62,21,2],[36,37,1],[58,36,0]]){const q=at(x,y,2,1);if(q)L.props.push({t:'heap',x:q.x,y:q.y,v});}
    /* old rails between the station and the shaft */if(c){const rx=c.a+3,ry0=cy0+3,ry1=c.b+1;for(let y=ry0;y<=ry1;y++)if(rawLand(rx,y)){L.rails.push([(rx+0.5)*T,(y+0.5)*T,true]);used.add(gk(rx,y));}for(let x=cx0-9;x<=cx0+10;x++)if(rawLand(x,ry0-1)&&!(x>=cx0-1&&x<=cx0+3)){L.rails.push([(x+0.5)*T,(ry0-0.5)*T,false]);used.add(gk(x,ry0-1));}}
    for(let k=0;k<4000&&L.veins.length<30;k++){const x=4+Math.floor(R()*(IW-8)),y=4+Math.floor(R()*(IH-8));if(coast((x+0.5)*T,(y+0.5)*T)<Y.sand+14||used.has(gk(x,y))||Math.hypot(x-cx0-1,y-cy0)<5||L.veins.some(q=>Math.hypot(q.x/T-x,q.y/T-y)<3.2))continue;used.add(gk(x,y));L.veins.push({x:(x+0.5)*T,y:(y+0.8)*T,i:L.veins.length,r:17,hurtT:0,node:1,ore:1,v:Math.floor(R()*3)});}}
  else{L.elder=at(cx0-1,cy0-1,4,2);for(const [x,y] of Y.stat){const q=at(x,y,1,1);if(q)L.props.push({t:'statue',x:q.x,y:q.y});}}
  for(const [x,y] of Y.big){const q=at(x,y,2,1);if(q)L.big.push({x:q.x,y:q.y,i:L.big.length,hp:0,k:Q?'rock':'stump'});}
  RPLS[type]=RPL=L;
  /* what grows there */
  const obj=new Set(used),A=(t,x,y)=>{const d=DECO[t];if(!d)return false;for(let j=0;j<d.h;j++)for(let i=0;i<d.w;i++){const k=gk(x+i,y+j);if(!rawLand(x+i,y+j)||obj.has(k)||atPier(x+i,y+j))return false;}if(d.ah>=100)for(let j=1;j<=2;j++)if(used.has(gk(x,y-j))&&!keep.has(gk(x,y-j)))return false;for(let j=0;j<d.h;j++)for(let i=0;i<d.w;i++)obj.add(gk(x+i,y+j));LAND.deco.push({t,x,y,f:1});return true;};
  let n=0;for(let k=0;k<9000&&n<Y.trees;k++){const x=1+Math.floor(R()*(IW-2)),y=1+Math.floor(R()*(IH-2)),q=coast((x+0.5)*T,(y+0.5)*T);if(q<30||(obj.has(gk(x-1,y))&&R()<0.6)||(obj.has(gk(x,y-1))&&R()<0.6))continue;if(A(pick2(R,Y.coast),x,y))n++;}
  for(let k=0,m=0;k<1500&&m<Y.low;k++)if(A(pick2(R,Y.lows),1+Math.floor(R()*(IW-2)),1+Math.floor(R()*(IH-2))))m++;
  for(const k of keep){const x=Math.floor(k/1000),y=k%1000;if(rawLand(x,y)&&R()<0.72)LAND.deco.push({t:Q?'gravel':'dirt',x,y,f:1});}LAND.keep=[...keep];}
const RPLS={};
function wildShow(type){coAshore();if(!LANDS[type]){wildMake(type);LANDS[type]=LAND;const L=RPLS[type];openWays([...L.veins,...L.big,L.crane,L.elder&&{x:L.elder.x,y:L.elder.y+30}]);}LAND=LANDS[type];RPL=RPLS[type];const now=Date.now(),c=S.rail.cut;for(const k in c)if(!(c[k]>now))delete c[k];for(const o of LAND.deco){const q=c[type[0]+gk(o.x,o.y)];if(q)o.cut=q;}setHome(LAND);for(const v of RPL.veins)v.day=-1;wildSolids();}
function wildSolids(){const L=RPL,B=(q,w,h,u)=>{if(q)SOLID.push({x:q.x-w/2,y:q.y-h+(u||0),w,h});};B(L.crane,104,30);B(L.elder,120,36);for(const q of L.props)B(q,q.t==='heap'?70:36,18);for(const q of L.big)if(bigUp(q))B(q,54,24);for(const v of L.veins)if(veinUp(v))B(v,28,16,6);}
/* the same veins for everybody, other kinds every day */
function veinUp(v){const q='v'+v.i,t=S.rail.ore[q];if(t){if(t>Date.now())return false;delete S.rail.ore[q];v.day=-1;}if(v.day!==S.day){const R=rand(S.day*131+v.i*977+5);R();let s=R()*VKIND.reduce((a,x)=>a+x[1],0);v.kind='coal';for(const [k,w] of VKIND){s-=w;if(s<=0){v.kind=k;break;}}v.rich=R()<0.12?1:0;v.day=S.day;v.hp=v.max=ORES[v.kind].hp+2;}return true;}
const bigUp=q=>S.rail.big[RPL.type[0]+q.i]!==S.day,BIGLV={stump:['axe',1],rock:['pick',1]};
function redoSolids(){applyLayout(LAND);wildSolids();}
/* mined out: called when a vein of the quarry breaks */
function veinDone(v){if(scene!=='island'||!away()||LAND.isle!=='quarry'||v.i===undefined)return;S.rail.ore['v'+v.i]=Date.now()+VEINMS*(pk('mine',6,1)?0.5:1);S.stats.qore=(S.stats.qore||0)+1;redoSolids();}
function bigHit(q,pw){const st=q.k==='stump';if(q.day!==S.day){q.day=S.day;q.hp=16;}q.hp-=pw;q.hurtT=time+0.25;emit(q.x,q.y-20,8,st?['#c98f5b','#6cbd55','#e8c08c']:['#aeb5bd','#dfe3e7','#8b929c'],150,0.45,3,260);if(q.hp>0)return;TOOLHOLD=null;S.rail.big[RPL.type[0]+q.i]=S.day;const a=toolLv(st?'axe':'pick');
  give(q.x,q.y-10,st?{hard:4+a+ROLL(0.5),wood:4,resin:ROLL(0.5,2)}:{stone:14,coal:4,geode:2+ROLL(0.4),gem:ROLL(0.06)},pk('gather',3,st?0:1)&&Math.random()<0.3);SFX.breakit();SFX.slam();addShake(6);emit(q.x,q.y-14,34,st?['#c98f5b','#8a5a34','#6cbd55']:['#aeb5bd','#8b929c','#dfe3e7'],240,0.8,5,300);const k=st?'bigw':'bigr';S.stats[k]=(S.stats[k]||0)+1;lifeXP(st?'gather':'mine',12);gainXP(6);redoSolids();checkQuests();save();}

/* ---------- what you can do there ---------- */
function bigAct(){let b=null,bd=78;for(const q of RPL.big)if(bigUp(q)){const d=Math.hypot(P.x-q.x,(P.y-q.y+8)*1.2);if(d<bd){bd=d;b=q;}}if(!b)return null;const [k,l]=BIGLV[b.k],ok=toolLv(k)>=l;return{l:ok?b.k==='stump'?'Split':'Break':`Needs ${TOOLS[k][l].n}`,x:b.x,y:b.y-66,spin:ok&&rareOn(b.k==='stump'?'chop':'maul')?1:0,f:()=>ok&&rareOn(b.k==='stump'?'chop':'maul')?b.k==='stump'?spinChop():maulGo():ok?swing({big:b,q:b,kind:k}):(SFX.hurt(),toast(`Too tough for your ${TOOLS[k][toolLv(k)].n.toLowerCase()}. Marco can forge a ${TOOLS[k][l].n}.`))};}
function veinAct(){let b=null,bd=56;for(const n of RPL.veins)if(veinUp(n)){const d=dist(P,n);if(d<bd){bd=d;b=n;}}if(!b)return null;const O=ORES[b.kind],ok=toolLv('pick')>=O.lv;return{l:ok?'Mine':`Needs ${TOOLS.pick[O.lv].n}`,x:b.x,y:b.y-42,spin:ok&&rareOn('maul')?1:0,f:()=>ok&&rareOn('maul')?maulGo():ok?swing({ore:b,q:b,kind:'pick'}):(SFX.hurt(),toast(`${ITEMS[b.kind].n} is too hard for your ${TOOLS.pick[toolLv('pick')].n.toLowerCase()}. Marco can forge a ${TOOLS.pick[O.lv].n}.`))};}
/* what a held Act goes on with */
const toolAway=()=>atLost()?wildAct():bigAct()||veinAct()||wildAct();
function railAct(){const I=island,L=RPL;if(P.y>I.pier.y+16&&Math.abs(P.x-I.pier.x)<0.7*T)return{l:'Fish',x:I.pier.x,y:I.pier.y+20,f:()=>{FISHAT=null;startFishing();}};
  {const z=cartAct()||herbAct();if(z)return z;}
  if(L.crane&&Math.abs(P.x-L.crane.x)<78&&Math.abs(P.y-L.crane.y)<46)return{l:S.rail.cr?S.rail.cd===S.day?'Crane':'Empty the crane':'Broken crane',x:L.crane.x,y:L.crane.y-96,f:()=>S.rail.cr&&S.rail.cd!==S.day?craneLoad():openCrane()};
  if(L.elder&&Math.abs(P.x-L.elder.x)<118&&Math.abs(P.y-L.elder.y)<54)return{l:'Elder Tree',x:L.elder.x,y:L.elder.y-120,f:openElder};
  return toolAway()||potAct();}
/* ---------- the cart ---------- */
const stations=()=>S.deco.filter(o=>o.t==='cartst');
function cartAct(){if(VIN||HM!==S&&!away())return null;for(const o of HM.deco)if(o.t==='cartst'&&edge(o)<34){const m=mc(o);return{l:S.rail.b?'Minecart':'Broken minecart',x:m.x,y:m.y-84,f:()=>openCart(o)};}return null;}
const CARTC=[{wood:25,stone:25,cubar:3},500];
function openCart(o){openPanel('Minecart',b=>{if(!S.rail.b){note(b,sayBox('marco','<b>Marco</b><br>“The old miners laid tracks under the sea, from island to island. The rails still hold. It is only the cart that needs a new axle.”'));row(b,{icon:'🛤️',title:'Repair the cart',sub:'Then you can ride to the Quarry and to the Old Forest, as often as you like.'+costText(...CARTC),btns:[{l:'Repair',off:!canPay(...CARTC),f:()=>{work('🛤️ Repairing the cart',1.6,'hammer',0.3,()=>{pay(...CARTC);S.rail.b=1;SFX.win();showBanner('THE CART RUNS AGAIN','Where to?','#ffd166');logIt('🛤️','The old minecart runs again.');checkQuests();save();refresh();});}}]});return;}
    const here=away()?LAND.isle:'home',go=(t,q)=>()=>{closePanel();ride(t,q);},R=(i,t,s,f)=>row(b,{icon:i,title:t,sub:s,btns:[{l:'Ride',f}]});
    if(here!=='quarry'){const n=[...Array(30).keys()].filter(i=>!(S.rail.ore['v'+i]>Date.now())).length;R('⛏️','The Quarry',`Mining: ${n} of 30 veins are ready${S.rail.cr&&S.rail.cd!==S.day?' · the crane has a load for you':''}`,go('quarry'));}
    if(here!=='wood'){const n=[...Array(8).keys()].filter(i=>S.rail.big['w'+i]!==S.day).length;R('🌳','The Old Forest',`Woodcutting: ${n} of 8 giant stumps are left today`,go('wood'));}
    const l=stations().filter(q=>q!==o);if(l.length)l.forEach((q,i)=>R('🏝️',here==='home'?`Your other station${l.length>1?' '+(i+1):''}`:l.length>1?`Home, station ${i+1}`:'Home',isleNear(q),go('home',q)));else if(here!=='home')R('🏝️','Home','To the pier of your island',go('home'));
    if(here==='home')note(b,'You can build more stations under 🔨 Build, Machines, and ride from one end of your island to the other.');},()=>openCart(o));}
/* what stands close to a station, so you know which one it is */
function isleNear(q){let b='',d=1e9;for(const k in ST)if(S.st[k]){const e=Math.hypot(S.st[k][0]-q.x,S.st[k][1]-q.y);if(e<d){d=e;b=ST[k].n;}}const e=Math.hypot(ISLES[S.isle].pier-q.x,pierY(S.isle)/T-q.y);if(e<d){d=e;b='the pier';}return`${d<9?'Close to':'Some way from'} ${b.replace(/^The /,'the ').replace(/^(House|Kitchen|Market|Shipping)/,m=>'the '+m.toLowerCase())}`;}
let RIDE=0;
function ride(t,q){if(RIDE)return;RIDE=1;P.moving=false;sleepFade=1.4;SFX.door();for(let i=0;i<7;i++)setTimeout(()=>{noise(0.05,0.1,700+i%2*300,'bandpass');tone(120+i*9,0.06,'square',0.03);},i*95);setTimeout(()=>{RIDE=0;if(scene!=='island'||dead)return;const was=away()?LAND.isle:'home';if(t==='home'){landOff();const m=q&&mc(q);goIsland(m?{x:m.x,y:m.y+22}:{x:island.pier.x,y:island.pier.y-20});if(was!=='home')showBanner('HOME AGAIN','','#90e0ef');}
    else{wildShow(t);const c=RPL.cart;goIsland(c?{x:c.x,y:c.y+26}:{x:island.pier.x,y:island.pier.y-20});showBanner(ISLES[t].n.toUpperCase(),ISLES[t].d,t==='quarry'?'#ffb45a':'#95d5b2');}pushAllOut();addShake(4);updateTopbar();checkQuests();save();},700);}
/* ---------- the crane and the Elder Tree ---------- */
const CRANEC=[{hard:20,febar:5,cloth:2},1500];
function openCrane(){openPanel('The old crane',b=>{if(S.rail.cr){note(b,'The crane works on its own and brings up one load of ore a day. Today you had yours, come back tomorrow.');return;}note(b,'It stands over a deep shaft, but the arm is broken. With hardwood and iron it could work again, and bring up <b>one load of ore every day</b>. There are giant stumps full of hardwood in the Old Forest.');row(b,{icon:'🏗️',title:'Mend the crane',sub:costText(...CRANEC).replace(/^<br>/,''),btns:[{l:'Mend it',off:!canPay(...CRANEC),f:()=>{work('🏗️ Mending the crane',1.8,'hammer',0.3,()=>{pay(...CRANEC);S.rail.cr=1;SFX.win();showBanner('THE CRANE WORKS','One load of ore every day','#ffd166');checkQuests();save();closePanel();});}}]});},openCrane);}
function craneLoad(){S.rail.cd=S.day;const l={coal:4,cuore:5,feore:5,auore:2+ROLL(0.5),geode:1+ROLL(0.4),stone:8};SFX.slam();SFX.chest();addShake(3);give(RPL.crane.x,RPL.crane.y-20,l);emit(RPL.crane.x,RPL.crane.y-16,26,['#ffd166','#aeb5bd','#ff9a4a'],200,0.7,4,220);checkQuests();save();}
function openElder(){openPanel('The Elder Tree',b=>{const n=S.rail.el;note(b,sayBox('elder',`<b>The Elder Tree</b><br>“${['Hm. A small one. With an axe. Bring me wood that fell long ago, and I will forget the axe.','You again. The young trees talk about you. Bring more.','I have roots under every island. There is one gift I still keep.','Sit down, small one. There is time.'][n]}”`));
  ELDN.forEach(([t,d],i)=>row(b,{icon:'🌳',title:t,sub:d+(i<n?'<br><span class="okc">Yours</span>':i===n?costText(...ELDC[i]):''),dim:i>n,btns:i===n?[{l:'Give',off:!canPay(...ELDC[i]),f:()=>{pay(...ELDC[i]);S.rail.el++;SFX.win();SFX.magic();emit(P.x,P.y-20,40,['#95d5b2','#d8f3a8','#ffffff'],190,1.2,4,-40);showBanner(t.toUpperCase(),d,'#95d5b2');logIt('🌳',`The Elder Tree gave you something: ${d.toLowerCase()}.`);checkQuests();save();refresh();}}]:[]}));
  if(n>2)row(b,{icon:'🍃',title:'Rest under its branches',sub:S.rail.ed===S.day?'You rested here today.':'All your health and energy, and ten hardwood that fell on its own',btns:[{l:'Rest',off:S.rail.ed===S.day,f:()=>{S.rail.ed=S.day;P.hp=maxHp();P.en=maxEn();SFX.magic();emit(P.x,P.y-20,40,['#95d5b2','#ffffff'],150,1.2,4,-40);give(P.x,P.y,{hard:10});save();closePanel();}}]});},openElder);}

/* ---------- drawing ---------- */
const stand=(k,w,h,f)=>iart('rl'+k,w,h,f);
function drawBig(q){const h=q.hurtT>time?Math.sin(time*70)*2.4:0;if(q.k==='stump'){drawBigStump(q.x+h,q.y,false);}
  else drawArt(stand('rock',84,72,g=>{ell(g,0,-6,36,10,'#3a3f4a');poly(g,'#4a505b',-36,-4,-34,-32,-18,-56,8,-60,28,-44,36,-16,32,-3,0,2);poly(g,'#7d8792',-31,-8,-29,-31,-15,-52,6,-55,2,-30,-12,-12);poly(g,'#aeb8c2',-27,-32,-14,-51,3,-54,-6,-38);for(const [x,y,c] of [[14,-34,'#c77dff'],[20,-18,'#4fd8f0'],[-8,-20,'#ffd84a'],[6,-12,'#c77dff']]){poly(g,shade(c,-0.35),x-6,y,x,y-9,x+6,y,x,y+6);poly(g,c,x-4,y,x,y-7,x+2,y,x,y+3);}}),q.x+h,q.y);}
function railEnts(ents){if(!away()||atLost())return;const L=RPL,E=(y,d)=>ents.push({y,d}),see=(o,m)=>o&&o.x>camX-m&&o.x<camX+W/zoom+m&&o.y>camY-60&&o.y<camY+H/zoom+m*1.6;
  for(const v of L.veins)if(veinUp(v)){if(see(v,50)){if(v.hurtT>0)v.hurtT-=1/60;E(v.y,()=>drawNode(v));}}else if(see(v,50))E(v.y-20,()=>drawArt(stumpArt('boulder'),v.x,v.y+8));
  for(const q of L.big)if(see(q,60)){if(bigUp(q))E(q.y,()=>drawBig(q));else E(q.y-20,()=>q.k==='stump'?drawBigStump(q.x,q.y,true):drawArt(stumpArt('boulder'),q.x,q.y));}
  for(const q of L.rails)if(see({x:q[0],y:q[1]},50))E(-1e4+q[1],()=>drawRails(q[0],q[1],q[2]));
  if(see(L.crane,120))E(L.crane.y,()=>{const q=L.crane;if(P.y<q.y-20&&P.y>q.y-130&&Math.abs(P.x-q.x)<60)cx.globalAlpha=0.55;drawCrane(q.x,q.y);cx.globalAlpha=1;if(S.rail.cr&&S.rail.cd!==S.day&&Math.floor(time*1.5)%3===0)glint(q.x+26,q.y-40);});
  if(see(L.elder,190))E(L.elder.y,()=>{const q=L.elder;if(P.y<q.y-20&&P.y>q.y-270&&Math.abs(P.x-q.x)<130)cx.globalAlpha=0.5;drawElder(q.x,q.y);cx.globalAlpha=1;if(Math.random()<0.05)emit(q.x+rnd(-90,90),q.y-rnd(80,200),1,['#d8f3a8','#95d5b2'],20,2.2,3,12);});
  for(const q of L.props)if(see(q,80))E(q.y,()=>q.t==='heap'?drawOreHeap(q.x,q.y,q.v):drawMossStatue(q.x,q.y));}
