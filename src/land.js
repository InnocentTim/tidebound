/* ================= LOST ISLE: sail there, dive into Fire Mountain, crack geodes, set crab pots, find golden shells and spend them with the parrots =================
   S.lost: b boat mended, g golden shells found (ids), p parrots paid (ids), cut trees that still grow back, mx deepest level per heat, hw heats finished, hd day of the treasure per heat, bl blessings [strength, heart], fr day of the fruit basket.
   S.pots: crab pots in the water, i island, x, y, r when it is full (0 is without bait). */
let LAND=null,LPL=null,SONG=null;
/* on any wild island: Lost Isle, the quarry, the old forest */
const away=()=>LAND!==null&&HM===LAND,atLost=()=>away()&&LAND.isle==='lost',LANDS={};
const lost=()=>S.lost;
function fixLost(s,fresh){const l=s.lost&&typeof s.lost==='object'?s.lost:{},A=v=>Array.isArray(v)?v:[],N=v=>+v>0&&isFinite(+v)?Math.floor(+v):0;s.lost={b:l.b?1:0,g:[...new Set(A(l.g))].filter(k=>GSH[k]),p:[...new Set(A(l.p))].filter(k=>PARROTS[k]),cut:l.cut&&typeof l.cut==='object'?l.cut:{},mx:[0,1,2].map(i=>Math.min(10,N(A(l.mx)[i]))),hw:Math.min(3,N(l.hw)),hd:[0,1,2].map(i=>N(A(l.hd)[i])),bl:[0,1].map(i=>Math.min(5,N(A(l.bl)[i]))),fr:N(l.fr),n:N(l.n)};
  s.pots=A(s.pots).filter(q=>q&&(ISLES[q.i])&&isFinite(q.x)&&isFinite(q.y)).slice(0,40).map(q=>({i:q.i,x:+q.x,y:+q.y,r:+q.r>0?+q.r:0,g:q.g?1:0}));if(!s.n32){s.n32=1;if(!fresh)s.new32=1;}}

/* ---------- golden shells: 24 of them ---------- */
const GSH={};for(let i=0;i<9;i++)GSH['d'+i]=1;for(let i=0;i<6;i++)GSH['s'+i]=1;for(const k of ['v2','v4','v6','v8','v10','pot','fish','song','spring'])GSH[k]=1;
const GSN=Object.keys(GSH).length;
const PARROTS={
  gate:{n:'Rocky',c:3,col:'#e8493a',t:'the rocks',ask:'Rocks! Big rocks! Rocky knows how to roll them. The other side of the island for three golden shells!',done:'All gone! Rocky is strong. Go look at the other side!',d:'Opens the way to the east side'},
  spring:{n:'Bubbles',c:3,col:'#2f9fe0',t:'the hot spring',ask:'Dirty! Dirty spring! Three golden shells and Bubbles cleans it. Warm water, warm feet!',done:'Warm! Warm! Sit in it, you are pale.',d:'A hot spring that gives back health and energy'},
  fruit:{n:'Mango',c:4,col:'#ffb52e',t:'the fruit garden',ask:'Fruit? Fruit! Four golden shells and Mango shares his garden. One basket a day!',done:'One basket a day! Not two! Mango counts!',d:'A basket of fruit every day'},
  stair:{n:'Ember',c:5,col:'#ff7043',t:'the stairs',ask:'Hot down there. Ember knows stairs. Old stairs, to level 5. Five golden shells!',done:'Stairs are open. Mind your feathers.',d:'Start at level 5 of Fire Mountain'},
  trade:{n:'Peso',c:4,col:'#3fb45a',t:'the trade',ask:'Peso has things! Shiny things for your home. Four golden shells and Peso opens the shop!',done:'Buy! Buy! Shards for shiny things!',d:'Pieces for your own island, paid with Ember Shards'},
  gold:{n:'Old Gold',c:5,col:'#f0c040',t:'the last wish',ask:'I am the oldest here. Bring me the last five golden shells, and nobody will forget you.',done:'Now there are two of us in gold.',d:'The Golden Parrot, a statue for your own island'}
};
const gsHave=()=>lost().g.length-lost().p.reduce((n,k)=>n+PARROTS[k].c,0),paid=k=>lost().p.includes(k);
function gsGive(k,x,y){if(lost().g.includes(k))return false;lost().g.push(k);SFX.win();emit(x,y-14,26,['#ffd166','#fff3b0','#ffffff'],190,0.9,4,60);popText(x,y-46,'+1 GOLDEN SHELL','#ffd166',1);showBanner('GOLDEN SHELL',`${lost().g.length} of ${GSN} found · you hold ${gsHave()}`,'#ffd166');checkQuests();save();return true;}

/* ---------- the island ---------- */
const GATEX=57;
/* the nearest free spot of land around a wished tile */
function landSpot(x,y,w,h,used){for(let r=0;r<16;r++)for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++){if(Math.max(Math.abs(i),Math.abs(j))!==r)continue;let ok=true;for(let b=-1;b<=h&&ok;b++)for(let a=-1;a<=w;a++)if(!rawLand(x+i+a,y+j+b)||stTile.has(gk(x+i+a,y+j+b))||used.has(gk(x+i+a,y+j+b))){ok=false;break;}if(ok){for(let b=0;b<h;b++)for(let a=0;a<w;a++)used.add(gk(x+i+a,y+j+b));return{x:(x+i+w/2)*T,y:(y+j+h)*T-8,a:x+i,b:y+j};}}return null;}
function landMake(){LAND={isle:'lost',st:{cave:ISLES.lost.st.cave.slice()},deco:[],name:'Lost Isle',sea:1,wild:1};HM=LAND;applyLayout(LAND);const used=new Set(),R=rand(4711),c=LAND.st.cave;
  /* the way from the pier to the mountain and on to the east stays open */
  const keep=new Set(),px0=Math.floor(island.pier.x/T),py0=Math.floor(island.pier.y/T)-1;for(let y=c[1]+3;y<=py0;y++)for(let i=-1;i<=1;i++)keep.add(gk(px0+i,y));for(let x=c[0];x<=GATEX+16;x++)for(let j=0;j<3;j++)keep.add(gk(x,c[1]+4+j));for(let i=-1;i<6;i++)for(let j=2;j<5;j++)keep.add(gk(c[0]+i,c[1]+j));
  const at=(x,y,w,h)=>landSpot(x,y,w||1,h||1,used),L=LPL={birds:{},dig:[],seek:[],stones:[]};for(const k of keep)used.add(k);
  L.birds.trade=at(px0+4,py0-3);L.birds.gate=at(GATEX-4,c[1]+2);L.birds.stair=at(c[0]+7,c[1]+3);L.birds.fruit=at(18,30);L.birds.spring=at(74,18);L.birds.gold=at(px0-6,py0-6);
  L.basket=at(15,31,2,1);L.spring=at(77,17,3,2);L.stones=[0,1,2,3].map(i=>at(69+i*3,33+(i%3?1:0)));L.listen={x:(L.stones[1].x+L.stones[2].x)/2,y:L.stones[1].y+44};for(let i=-1;i<=1;i++)used.add(gk(Math.floor(L.listen.x/T)+i,Math.floor(L.listen.y/T)));
  L.seek=[['wreck',12,36,38],['statue',24,14,23],['ribs',44,34,36],['clam',66,14,29],['column',82,27,24],['statue',63,34,23]].map(([t,x,y,r],i)=>{const p=at(x,y,2,1);return p&&{type:t,v:i%3,x:p.x,y:p.y-6,r,i};});
  /* loose sand and leaves with something under it: five here, four behind the rocks */
  for(let i=0;i<9;i++){let p=null;for(let k=0;k<400&&!p;k++){const x=i<5?6+Math.floor(R()*(GATEX-10)):GATEX+4+Math.floor(R()*28),y=6+Math.floor(R()*40);if(!rawLand(x,y)||used.has(gk(x,y))||stTile.has(gk(x,y))||L.dig.some(q=>Math.hypot(q.x/T-x,q.y/T-y)<9))continue;used.add(gk(x,y));p={x:(x+0.5)*T,y:(y+0.5)*T,i};}if(p)L.dig.push(p);}
  /* the jungle */
  const Y=ISLES.lost,obj=new Set(used),A=(t,x,y,v)=>{const d=DECO[t];for(let j=0;j<d.h;j++)for(let i=0;i<d.w;i++){const k=gk(x+i,y+j);if(!rawLand(x+i,y+j)||obj.has(k)||stTile.has(k)||atPier(x+i,y+j))return false;}for(let j=0;j<d.h;j++)for(let i=0;i<d.w;i++)obj.add(gk(x+i,y+j));/* tall trees never hide what stands behind them */if(d.ah>=100)for(let j=1;j<=2;j++)if(used.has(gk(x,y-j))&&!keep.has(gk(x,y-j)))return false;const o={t,x,y,f:1};if(v)o.v=v;LAND.deco.push(o);return true;};
  for(const [x,y,r,l] of Y.groves)for(let k=0;k<r*5;k++){const a=R()*6.28,q=Math.sqrt(R())*r;A(l[Math.floor(R()*l.length)],Math.round(x+Math.cos(a)*q),Math.round(y+Math.sin(a)*q*0.8));}
  let n=0;for(let k=0;k<7000&&n<150;k++){const x=1+Math.floor(R()*(IW-2)),y=1+Math.floor(R()*(IH-2)),q=coast((x+0.5)*T,(y+0.5)*T);if(q<30||(q>190&&R()<0.6)||(obj.has(gk(x-1,y))&&R()<0.7))continue;if(A(pick2(R,['palm','palm','tree','bamboo','bush','hibiscus','boulder','fernb']),x,y))n++;}
  for(let k=0;k<900&&n<230;k++){const x=1+Math.floor(R()*(IW-2)),y=1+Math.floor(R()*(IH-2));if(coast((x+0.5)*T,(y+0.5)*T)>Y.sand+20&&A(pick2(R,['hibiscus','lavender','bush','daisy']),x,y))n++;}
  LAND.keep=[...keep];}
const pick2=(R,l)=>{const t=l[Math.floor(R()*l.length)];return DECO[t]?t:'bush';};
const FRUITS=[['banana',13,29],['citrus',16,28,0],['coconut',19,33],['citrus',13,33,2]];
/* what the parrots changed, trees that are still small, and the rocks on the way */
function landState(){const l=lost(),now=Date.now();LAND.deco=LAND.deco.filter(o=>!o.lf);if(paid('fruit'))for(const [t,x,y,v] of FRUITS)if(DECO[t]&&!LAND.deco.some(o=>Math.abs(o.x-x)<2&&Math.abs(o.y-y)<2&&DECO[o.t].ah>=100)&&rawLand(x,y))LAND.deco.push({t,x,y,v:v||0,f:1,lf:1});
  for(const k in l.cut)if(!(l.cut[k]>now))delete l.cut[k];for(const o of LAND.deco){const c=l.cut[gk(o.x,o.y)];if(c)o.cut=c;}}
/* nothing that matters may be grown over: clears what stands in the way of a place you cannot walk to */
function openWays(l){for(let n=0;n<5;n++){gIndex();const f=navTo(island.pier.x,island.pier.y-20),bad=l.filter(q=>{if(!q)return false;const a=Math.floor(q.x/T),b=Math.floor(q.y/T);for(const [i,j] of [[0,0],[1,0],[-1,0],[0,1],[0,-1]])if(f[(b+j)*IW+a+i]>=0)return false;return true;});if(!bad.length)break;LAND.deco=LAND.deco.filter(o=>o.t==='cartst'||DECO[o.t].g||!bad.some(q=>Math.hypot(o.x+0.5-q.x/T,o.y+0.5-q.y/T)<2.2+n*1.2));HM=LAND;}gIndex();}
function landSolids(){if(!paid('gate'))for(let y=0;y<IH;y++)if(coast(GATEX*T,(y+0.5)*T)>-40)SOLID.push({x:GATEX*T-30,y:y*T-4,w:60,h:T+8});
  for(const k in LPL.birds)if(LPL.birds[k])SOLID.push({x:LPL.birds[k].x-9,y:LPL.birds[k].y-10,w:18,h:12});for(const o of LPL.seek)if(o)SOLID.push({x:o.x-o.r*0.8,y:o.y-12,w:o.r*1.6,h:22});for(const o of LPL.stones)SOLID.push({x:o.x-14,y:o.y-12,w:28,h:16});if(!paid('spring'))SOLID.push({x:LPL.spring.x-46,y:LPL.spring.y-44,w:92,h:48});}
function landShow(){coAshore();if(!LANDS.lost){landMake();LANDS.lost=LAND;const L=LPL;openWays([...L.dig,...L.seek,...L.stones,...Object.values(L.birds),L.basket,L.listen]);}LAND=LANDS.lost;landState();setHome(LAND);landSolids();SONG=null;}
/* back to your own island, whatever happened */
function landOff(){if(!away())return;SONG=null;setHome(S);}
let SAILT=0;
function sail(){if(SAILT)return;SAILT=1;const out=!atLost();SFX.splash();tone(330,0.5,'sine',0.04,120);sleepFade=1.4;P.moving=false;setTimeout(()=>{SAILT=0;if(scene!=='island'||dead)return;if(out){landShow();goIsland({x:island.pier.x,y:island.pier.y-20});lost().n++;showBanner('LOST ISLE',lost().n===1?'Nobody has been here for a long time':`${lost().g.length} of ${GSN} golden shells found`,'#ffb45a');if(lost().n===1)logIt('🦜','You sailed to Lost Isle for the first time.');}
    else{landOff();goIsland({x:island.pier.x,y:island.pier.y-20});showBanner('HOME AGAIN','','#90e0ef');}SFX.splash();updateTopbar();checkQuests();save();},650);}
const BOATC=[{plank:15,resin:8,fiber:50,febar:3},2000];
function openBoat(){openPanel("Teo's old boat",b=>{note(b,sayBox('teo','<b>Teo</b><br>“My grandfather sailed her to an island nobody finds on a map. A mountain that burns, he said, and birds that talk. Mend her, and she is yours to use.”'));
  row(b,{icon:'⛵',title:'Mend the boat',sub:'New planks, a new sail and tar for the seams. After that you can sail to Lost Isle and back as often as you like.'+costText(...BOATC),btns:[{l:'Mend it',off:!canPay(...BOATC),f:()=>{work('⛵ Mending the boat',1.6,'hammer',0.3,()=>{pay(...BOATC);lost().b=1;SFX.win();showBanner('SHE FLOATS!','Walk onto the pier to sail to Lost Isle','#90e0ef');logIt('⛵',"Teo's old boat is mended.");checkQuests();save();closePanel();});}}]});},openBoat);}
const boatAt=()=>({x:island.pier.x+66,y:island.pier.y+84});
function boatAct(){const I=island;if(VIN||Math.abs(P.x-I.pier.x)>0.75*T||P.y<I.pier.y-26||P.y>I.pier.y+16)return null;if(!atLost()&&HM!==S)return null;return{l:atLost()?'Sail home':lost().b?'Sail to Lost Isle':'Old boat',x:I.pier.x+40,y:I.pier.y-30,f:atLost()||lost().b?sail:openBoat};}

/* ---------- what you can do there ---------- */
function landAct(){if(!atLost())return railAct();const L=LPL,I=island;{const z=boatAct();if(z)return z;}
  if(P.y>I.pier.y+16&&Math.abs(P.x-I.pier.x)<0.7*T)return{l:'Fish',x:I.pier.x,y:I.pier.y+20,f:()=>{FISHAT=null;startFishing();}};
  for(const k in L.birds){const q=L.birds[k];if(q&&dist(P,q)<52)return{l:PARROTS[k].n,x:q.x,y:q.y-74,f:()=>openParrot(k)};}
  for(const q of L.dig)if(!lost().g.includes('d'+q.i)&&dist(P,q)<40)return{l:'Dig',x:q.x,y:q.y-34,f:()=>{SFX.dig();P.toolT=P.toolM=0.36;P.toolK='pick';emit(q.x,q.y,20,['#f3dba6','#d9b877','#ffffff'],170,0.5,4,260);gsGive('d'+q.i,q.x,q.y);}};
  for(const o of L.seek)if(o&&!lost().g.includes('s'+o.i)&&Math.abs(P.x-o.x)<o.r+26&&Math.abs(P.y-o.y)<44)return{l:'Search',x:o.x,y:o.y-70,f:()=>{SFX.pluck();emit(o.x,o.y-20,14,['#c9b48a','#ffffff'],120,0.5,3,100);gsGive('s'+o.i,o.x,o.y);}};
  if(paid('fruit')&&dist(P,L.basket)<54&&lost().fr!==S.day)return{l:'Fruit basket',x:L.basket.x,y:L.basket.y-46,f:()=>{lost().fr=S.day;SFX.pluck();give(L.basket.x,L.basket.y-10,{banana:4,orange:3,coconut:3,lemon:2});lifeXP('gather',10);save();}};
  {const a=songAct();if(a)return a;}
  if(dist(P,{x:I.cave.x,y:I.cave.y+58})<56)return{l:'Fire Mountain',x:I.cave.x,y:I.cave.y-66,f:openPeak};
  return herbAct()||wildAct()||potAct();}
function openParrot(k){const q=PARROTS[k],p=()=>paid(k),n=PNOTE[k];openPanel(q.n,b=>{note(b,`<b>${q.n}</b><br>“${p()?q.done:q.ask}”`);goldShells(b);
  if(!p())row(b,{icon:'🦜',title:q.d,sub:`<span class="nds"><span class="nd ${gsHave()>=q.c?'ok':'no'}">${gsHave()>=q.c?'✓':'✗'} ${ITEMS.goldsh.e} Golden shells ${Math.min(gsHave(),q.c)}/${q.c}</span></span>`,btns:[{l:`Give ${q.c}`,off:gsHave()<q.c,f:()=>payParrot(k)}]});
  else if(k==='trade')tradeRows(b);else if(n)note(b,n());},()=>openParrot(k));}
const PNOTE={gate:()=>'The way to the east side is open.',spring:()=>'Stand in the hot spring for a moment and you are fit again.',fruit:()=>lost().fr===S.day?'Today you had your basket. Come back tomorrow.':'Your basket is full. Take it!',stair:()=>'You can start at level 5 of Fire Mountain now.',gold:()=>'The Golden Parrot waits under Build, Put away.'};
function goldShells(b){note(b,`${ITEMS.goldsh.e} <b>${lost().g.length} of ${GSN}</b> golden shells found, you hold <b>${gsHave()}</b>.<br>${gsHint()}`);}
/* where to look next, without giving the place away */
function gsHint(){const h=k=>lost().g.includes(k),w=[0,1,2,3,4].filter(i=>!h('d'+i)).length,e=[5,6,7,8].filter(i=>!h('d'+i)).length,s=[0,1,2,3,4,5].filter(i=>!h('s'+i)).length,v=['v2','v4','v6','v8','v10'].filter(i=>!h(i)),o=[];
  if(w)o.push(`${w} under loose ground that glitters, on this side`);if(e)o.push(`${e} under loose ground on the east side`);if(s)o.push(`${s} in old things that lie about`);if(v.length)o.push(`${v.length} in Fire Mountain, in the chests of level ${v.map(k=>k.slice(1)).join(', ')}`);if(!h('fish'))o.push('1 bites at the pier here');if(!h('pot'))o.push('1 crawls into a crab pot here');if(!h('song'))o.push('1 for whoever plays along with the four stones');if(!h('spring'))o.push('1 at the bottom of the hot spring');
  return o.length?'Still hidden: '+o.join(' · ')+'.':'You found them all!';}
function payParrot(k){const q=PARROTS[k];if(paid(k)||gsHave()<q.c)return;lost().p.push(k);closePanel();SFX.win();SFX.breakit();addShake(5);showBanner(q.n.toUpperCase(),q.d,q.col);logIt('🦜',`${q.n} opened ${q.t} on Lost Isle.`);if(k==='gold'){S.bulbs.gparrot0=(S.bulbs.gparrot0||0)+1;toast('🏆 The Golden Parrot waits under 🔨 Build, Put away.');}
  if(k==='gate')for(let y=0;y<IH;y++)if(coast(GATEX*T,(y+0.5)*T)>0)emit(GATEX*T,(y+0.5)*T,14,['#8b929c','#dfe3e7','#6b4a45'],220,0.8,5,200);landState();applyLayout(LAND);landSolids();gIndex();gCv=null;checkQuests();save();}
const WARES=[['lavalamp',0,12],['tikit',0,25],['pperch',0,30],['pperch',1,30],['pperch',2,30],['dragsk',0,60]];
function tradeRows(b){b.appendChild(el('div','sh','Shiny things'));for(const [t,v,c] of WARES)row(b,{icon:'🦜',title:DECO[t].n+(DECO[t].vars>1?` <small>${['red','blue','green'][v]}</small>`:''),sub:`Goes to 🔨 Build, Put away${S.bulbs[t+v]?` · ${S.bulbs[t+v]} there now`:''}`+costText({embers:c},0),btns:[{l:'Trade',off:!canPay({embers:c},0),f:()=>{pay({embers:c},0);S.bulbs[t+v]=(S.bulbs[t+v]||0)+1;SFX.buy();save();refresh();}}]});
  row(b,{icon:ITEMS.fgeode.e,title:'2 Fire Geodes',sub:costText({embers:5},0),btns:[{l:'Trade',off:!canPay({embers:5},0),f:()=>{pay({embers:5},0);add('fgeode',2);SFX.buy();save();refresh();}}]});}
/* the four stones: they sing, you play it back. Three rounds, one note more each time */
const SNOTE=[262,330,392,523],SCOL=['#ff7a8a','#ffd166','#7fe0a0','#7cc8ff'];
function songAct(){const L=LPL;if(SONG&&SONG.ph==='you'){let b=null,bd=54;for(let i=0;i<4;i++){const d=dist(P,L.stones[i]);if(d<bd){bd=d;b=i;}}if(b!==null)return{l:'Touch',x:L.stones[b].x,y:L.stones[b].y-62,f:()=>songTouch(b)};}
  if(!SONG&&dist(P,L.listen)<64)return{l:'Listen',x:L.listen.x,y:L.listen.y-30,f:()=>{SONG={seq:[],ph:'play',t:0.4,i:0,lit:-1,lt:0};songMore(3);}};return null;}
function songMore(n){while(SONG.seq.length<n){let k;do k=Math.floor(Math.random()*4);while(k===SONG.seq[SONG.seq.length-1]);SONG.seq.push(k);}SONG.ph='play';SONG.i=0;SONG.t=0.7;}
const songLit=i=>{SONG.lit=i;SONG.lt=0.45;tone(SNOTE[i],0.5,'triangle',0.09);emit(LPL.stones[i].x,LPL.stones[i].y-40,5,[SCOL[i],'#ffffff'],70,0.6,3,-30);};
function songTouch(i){if(!SONG||SONG.ph!=='you')return;songLit(i);if(SONG.seq[SONG.i]!==i){SFX.hurt();toast('Not quite. Stand between the stones and listen again.');SONG=null;return;}SONG.i++;if(SONG.i<SONG.seq.length)return;
  if(SONG.seq.length<5){const n=SONG.seq.length+1;toast('That was it! Now a longer one.');songMore(n);SONG.t=1.3;return;}SONG=null;SFX.win();if(!gsGive('song',LPL.listen.x,LPL.listen.y))toast('The stones hum along with you.');}
function landTick(dt){if(!atLost()||scene!=='island')return;if(SONG){SONG.lt-=dt;if(SONG.lt<=0)SONG.lit=-1;if(dist(P,LPL.listen)>330)SONG=null;else if(SONG.ph==='play'){SONG.t-=dt;if(SONG.t<=0){if(SONG.i<SONG.seq.length){songLit(SONG.seq[SONG.i++]);SONG.t=0.62;}else{SONG.ph='you';SONG.i=0;popText(P.x,P.y-50,'Your turn!','#ffd166');}}}}
  if(paid('spring')&&dist(P,LPL.spring)<58){const h=maxHp(),e=maxEn();if(P.hp<h||P.en<e){P.hp=Math.min(h,P.hp+h*0.3*dt);P.en=Math.min(e,P.en+e*0.3*dt);if(Math.random()<dt*8)emit(P.x+rnd(-16,16),P.y-10,1,['#dff6ff','#ffffff'],20,0.9,4,-50);}if(!lost().g.includes('spring'))gsGive('spring',LPL.spring.x,LPL.spring.y);}}
function landFish(){if(atLost()&&!lost().g.includes('fish')&&Math.random()<0.4)setTimeout(()=>gsGive('fish',P.x,P.y),1500);}
function landCut(o){if(atLost())lost().cut[gk(o.x,o.y)]=o.cut;else if(LAND&&HM===LAND)S.rail.cut[LAND.isle[0]+gk(o.x,o.y)]=o.cut;}

/* ---------- Fire Mountain ---------- */
const heatOpen=h=>lost().hw>=h;
function openPeak(){openPanel('Fire Mountain',b=>{const l=lost();note(b,'Ten levels, and no lift: every time you start at the top. Lava lies on the way. <b>Pour water on it</b> (Act at the edge, or any water skill) and it turns to stone. Breaking ore sometimes opens a shaft that drops you a few levels. At the bottom waits a treasure, once a day for each heat.');
  HEATS.forEach((H,h)=>{const ok=heatOpen(h),a=depOf(LV0+h*10),z=depOf(LV0+h*10+9),go=n=>{closePanel();coEnter(n);},w=wantLv(a);row(b,{icon:'🌋',title:`${H.n} <small>like B${a} to B${z}</small>`,sub:ok?`${H.d}<br><span class="${S.level>=w&&myTier()>=wantTier(a)?'okc':'noc'}">Good from level ${w} with tier ${wantTier(a)} gear</span> · deepest: ${l.mx[h]||'none yet'}${l.hd[h]===S.day?' · treasure taken today':''}`:`🔒 Reach the treasure while it is ${HEATS[h-1].n.toLowerCase()} first.`,dim:!ok,btns:ok?[...(paid('stair')?[{l:'Level 5',cls:'alt',f:()=>go(LV0+h*10+4)}]:[]),{l:'Go in',f:()=>go(LV0+h*10)}]:[]});});
  note(b,`${ITEMS.embers.e} You have <b>${have('embers')}</b> Ember Shards. The anvil on level 10 turns them into strength that stays, and a parrot trades them for pieces for your island.`);goldShells(b);},openPeak);}
/* the last level: treasure, and an anvil that takes shards */
const BLESS=[{n:'Fire in your arms',d:'2% more damage, for good',e:'⚔️'},{n:'Fire in your heart',d:'12 more health, for good',e:'❤️'}],BLC=[15,30,50,75,100];
function openAnvil(){openPanel('The Ember Anvil',b=>{note(b,'The old smiths of this island melted shards here and drank the glow. It never leaves you again.');BLESS.forEach((q,i)=>{const n=lost().bl[i],c=BLC[n];row(b,{icon:q.e,title:`${q.n} <small>${n}/5</small>`,sub:q.d+(n<5?costText({embers:c},0):'<br><span class="okc">Complete</span>'),btns:n<5?[{l:'Forge',off:!canPay({embers:c},0),f:()=>{pay({embers:c},0);lost().bl[i]++;SFX.win();SFX.magic();emit(P.x,P.y-20,30,['#ffd166','#ff7b2e','#ffffff'],200,0.9,4,-40);showBanner(q.n.toUpperCase(),q.d,'#ffb45a');checkQuests();save();refresh();}}]:[]});});},openAnvil);}
/* lava, cooled or not, and what is special on a level. Same seed, same places for everybody in the group */
function volcMap(n){const R=rand(D.seed%1e6+77),l=vLvl(n),h=vHeat(n),f=D.fromStart,cand=[];D.lava=[];D.burst=[];
  const top=f[Math.floor(D.down.y/T)*D.cols+Math.floor(D.down.x/T)];for(let j=2;j<D.rows-2;j++)for(let i=2;i<D.cols-2;i++){const v=f[j*D.cols+i];if(v>7&&v<Math.max(top,12)+30&&isOpen((i+0.5)*T,(j+0.5)*T))cand.push([i,j]);}
  for(let k=0,want=3+Math.floor(l/2)+h*2;k<300&&D.lava.length<want&&cand.length;k++){const [i,j]=cand[Math.floor(R()*cand.length)],r=34+R()*(14+h*5),x=(i+0.5)*T,y=(j+0.5)*T;if([D.exit,D.down,...(D.chest?[D.chest]:[])].some(o=>Math.hypot(o.x-x,o.y-y)<r+74)||D.lava.some(o=>Math.hypot(o.x-x,o.y-y)<r+o.r+50)||D.nodes.some(o=>Math.hypot(o.x-x,o.y-y)<r+20))continue;D.lava.push({x,y,r:Math.round(r/PS)*PS,c:0,v:D.lava.length});D.lights.push({x,y,r:r*2.4,rgb:'255,120,50',lv:1});}
  if(l===10){const p=[[-84,0],[84,0],[0,-70],[0,76],[-60,56],[60,56]].map(([a,b])=>({x:D.down.x+a,y:D.down.y+b})).find(q=>!solidAt(q.x,q.y,26)&&![...D.rocks,...D.nodes].some(o=>dist(o,q)<o.r+30));D.anvil=p||{x:D.exit.x+90,y:D.exit.y};D.lights.push({x:D.anvil.x,y:D.anvil.y,r:130,rgb:'255,170,80'});}
  else if(l%2===0&&!D.chest){const r=D.rooms.find(q=>q!==D.start&&q!==D.end)||D.end;let p={x:(r.cx+0.5)*T,y:(r.cy+0.5)*T};for(const o of [[0,0],[60,0],[-60,0],[0,60],[0,-60]]){const q={x:p.x+o[0],y:p.y+o[1]};if(!solidAt(q.x,q.y,20)&&!D.rocks.some(z=>dist(z,q)<z.r+24)){p=q;break;}}D.chest={x:p.x,y:p.y,open:false};D.lava=D.lava.filter(o=>dist(o,p)>o.r+30);}
  const m=lost().mx;if(l>m[h])m[h]=l;}
function coolLava(o,q){if(o.c)return;o.c=1;o.ct=0.5;D.lights=D.lights.filter(z=>!(z.lv&&z.x===o.x&&z.y===o.y));SFX.sizzle();if(!q){SFX.water();}emit(o.x,o.y,26,['#ffffff','#dfe7ee','#b9c4cf'],130,1,6,-70);S.stats.cooled=(S.stats.cooled||0)+1;}
function volcCast(s){if(!D||!D.lava||scene!=='dungeon'||!SKILLS[s]||SKILLS[s].el!=='water')return;for(const o of D.lava)if(!o.c&&dist(P,o)<o.r+130)coolLava(o,1);}
function volcTick(dt){if(!D||!VF(D.floor))return;if(!store.get('tb_lava',0)&&D.lava.some(o=>!o.c&&Math.hypot(o.x-P.x,o.y-P.y)<o.r+70)){store.set('tb_lava',1);toast('Lava lies across the way. Go to its edge and tap Act to pour water on it, then you can walk over the stone.');}for(const o of D.lava){if(o.c){if(o.ct>0)o.ct-=dt;continue;}if(Math.random()<dt*1.6)emit(o.x+rnd(-o.r,o.r)*0.6,o.y+rnd(-o.r,o.r)*0.35,1,['#ffd166','#ff7b2e'],36,0.9,4,-60);
    if(P.hp>0&&!(P.dashT>0)&&lavaIn(o,P.x,P.y+6,-4)){hurt(6+depOf(D.floor),'lava',true);if(Math.random()<0.3)emit(P.x,P.y,3,['#ff7b2e','#ffd166'],90,0.5,3,-40);}}
  for(const m of D.mobs)if(m.t==='cinder'&&m.hp<=0&&!m.bst){m.bst=1;D.burst.push({x:m.x,y:m.y,t:0.85,T:0.85,r:52,d:Math.round(m.dmg*0.9)});}
  for(const b of D.burst){b.t-=dt;if(b.t<=0&&!b.done){b.done=1;SFX.breakit();fx.push({type:'boom',x:b.x,y:b.y,r:b.r,t:0.3,col:'255,123,46'});emit(b.x,b.y,20,['#ffd166','#ff7b2e','#4a3040'],230,0.6,4,200);if(Math.hypot(P.x-b.x,P.y-b.y)<b.r+P.r*0.6)hurt(b.d,'cinder');}}D.burst=D.burst.filter(b=>!b.done);}
const lavaIn=(o,x,y,m)=>Math.hypot((x-o.x)/(o.r+m),(y-o.y)/((o.r+m)*0.72))<1;
function volcAct(){if(!VF(D.floor))return null;if(D.shaft&&dist(P,D.shaft)<44)return{l:'Jump down',x:D.shaft.x,y:D.shaft.y-46,f:shaftGo};
  if(D.anvil&&dist(P,D.anvil)<54)return{l:'Ember Anvil',x:D.anvil.x,y:D.anvil.y-56,f:openAnvil};
  if(noDown(D.floor)&&!D.tre&&dist(P,D.down)<52)return{l:D.cleared?'Open the treasure':'Still locked',x:D.down.x,y:D.down.y-62,f:()=>D.cleared?treasure():toast(`It opens when ${Math.max(1,leftN())} more are beaten.`)};
  if(dist(P,D.exit)<46)return null;let b=null,bd=34;for(const o of D.lava){if(o.c)continue;const d=Math.hypot(P.x-o.x,(P.y+6-o.y)/0.72)-o.r;if(d<bd){bd=d;b=o;}}return b?{l:'Pour water',x:b.x,y:b.y-34,f:()=>{if(P.toolT>0.1)return;P.toolT=P.toolM=0.3;P.toolK='pick';coolLava(b);}}:null;}
function shaftGo(){if(coGuest()&&mates().length){toast('Only the one who leads can jump first. Take the portal together.');return;}const l=vLvl(D.floor),k=Math.min(9,l+2+(Math.random()<0.35?1:0));const n=D.floor+k-l;toast(`You drop ${k-l} levels!`);SFX.slam();coEnter(n);P.hp=Math.max(1,P.hp-Math.round(maxHp()*0.06));addShake(10);}
/* ore in the mountain. A shaft can open under it */
function volcOre(n){const v=D&&VF(D.floor);if(v){const l={};if(Math.random()<0.55)l.embers=1+(vHeat(D.floor)&&Math.random()<0.4?1:0);if(Math.random()<0.2)l.fgeode=1;give(n.x,n.y+14,l);if(vLvl(D.floor)<8&&!D.shaft&&Math.random()<0.13){D.shaft={x:n.x,y:n.y+8};D.lights.push({x:n.x,y:n.y,r:80,rgb:'255,200,120'});toast('A shaft opens under the ore. Jump in to skip a few levels.');SFX.slam();}}
  else if(Math.random()<0.13)give(n.x,n.y+14,{geode:1});}
function volcChest(c){const l=vLvl(D.floor),h=vHeat(D.floor),g=Math.round(25*depOf(D.floor)+rnd(0,30)),q={embers:3+h*2+ROLL(0.5,2),fgeode:1+ROLL(0.4)};c.open=true;earn(g);for(const k in q)add(k,q[k]);SFX.chest();emit(c.x,c.y,26,['#ffd166','#ffffff','#f77f00'],220,0.8,4,200);popText(c.x,c.y-30,`+${g}g ${Object.keys(q).map(k=>q[k]+ITEMS[k].e).join(' ')}`,'#ffd166',1);if(l%2===0)gsGive('v'+l,c.x,c.y);save();}
function treasure(){const h=vHeat(D.floor),l=lost(),first=l.hw<h+1,day=l.hd[h]!==S.day;D.tre=1;l.hd[h]=S.day;l.hw=Math.max(l.hw,h+1);const g=day?HEATS[h].g:Math.round(HEATS[h].g*0.15),q=day?{embers:12+h*8,fgeode:3+h,scale:1+h}:{embers:4,fgeode:1};earn(g);for(const k in q)add(k,q[k]);SFX.win();SFX.chest();addShake(8);emit(D.down.x,D.down.y-10,70,['#ffd166','#ffffff','#ff7b2e'],320,1.2,5,120);
  showBanner('HEART OF THE MOUNTAIN',`+${g}g · ${Object.keys(q).map(k=>'+'+q[k]+' '+ITEMS[k].e).join(' · ')}`,'#ffb45a');logIt('🌋',`You reached the treasure of Fire Mountain (${HEATS[h].n.toLowerCase()}).`);if(first&&h<2)setTimeout(()=>toast(`🌋 The mountain can burn hotter now: ${HEATS[h+1].n}.`),2500);gsGive('v10',P.x,P.y);checkQuests();save();}
/* how they fight */
Object.assign(DEEPAI,{
  /* scuttles to you and snaps. When it breaks, its shell bursts: step back */
  cinder(m,dt,q){if(m.st==='move'){if(m.stT<=0&&q.d<170&&q.see){m.st='tele';m.stT=0.5;m.lx=q.ax;m.ly=q.ay;}return[(q.tx*0.85-q.ty*m.dir*0.5)*m.spd,(q.ty*0.85+q.tx*m.dir*0.5)*m.spd];}
    if(m.st==='tele'){if(m.stT<=0){m.st='charge';m.stT=0.38;}return[0,0];}if(m.stT<=0){m.st='move';m.stT=1.8;m.dir=Math.random()<0.5?1:-1;return[0,0];}return[m.lx*360,m.ly*360];},
  /* keeps its distance and spits three embers */
  salam(m,dt,q){const far=q.d>190||!q.see?1:q.d<120?-0.85:0;if(m.st==='move'){if(m.stT<=0&&q.d<300&&q.see){m.st='tele';m.stT=0.62;}return[(q.tx*far-q.ty*m.dir*0.45)*m.spd,(q.ty*far+q.tx*m.dir*0.45)*m.spd];}
    if(m.stT<=0){m.st='move';m.stT=2.4+Math.random();m.dir*=-1;const a=Math.atan2(q.ay,q.ax);for(let i=-1;i<=1;i++)proj.push({x:m.x,y:m.y-8,vx:Math.cos(a+i*0.24)*215,vy:Math.sin(a+i*0.24)*215,r:8,dmg:Math.round(m.dmg*0.8),from:'b',src:'salam',life:1.9,fire:1});SFX.sizzle();}return[0,0];},
  /* circles above you, then dives in a straight line */
  ashbat(m,dt,q){if(m.st==='move'){if(m.stT<=0&&q.d<190&&q.see){m.st='tele';m.stT=0.42;m.lx=q.ax;m.ly=q.ay;}const k=q.d>130?0.95:0.1;return[(q.tx*k-q.ty*m.dir*0.9)*m.spd,(q.ty*k+q.tx*m.dir*0.9)*m.spd];}
    if(m.st==='tele'){m.lx=q.ax;m.ly=q.ay;if(m.stT<=0){m.st='lunge';m.stT=0.42;tone(700,0.12,'sawtooth',0.03,-300);}return[0,0];}if(m.stT<=0){m.st='move';m.stT=1.5+Math.random()*1.5;m.dir*=-1;return[0,0];}return[m.lx*430,m.ly*430];}
});

/* ---------- geodes ---------- */
const CRACKG=25;
function crackOne(id){const r=Math.random();if(r<0.32&&!pk('mine',9,1)){const l=id==='geode'?[['cuore',4],['coal',5],['feore',3],['stone',6]]:[['feore',5],['auore',3],['embers',3],['coal',6]];const [k,n]=pick(l);return[k,n];}const l=GEM[id];let q=Math.random()*l.reduce((a,x)=>a+x[1],0);for(const [k,w] of l){q-=w;if(q<=0)return[k,1];}return[l[0][0],1];}
let CRACK=null;
const crackG=()=>capeOn('mine')?0:CRACKG;
function crack(id,n){n=Math.min(n,avail(id),Math.floor(S.gold/crackG()),25);if(n<1)return;work(`🔨 Cracking ${n>1?n+' geodes':'a geode'}`,Math.min(2.4,0.9+n*0.08),'hammer',0.25,()=>{pay({[id]:n},crackG()*n);const got={},was={};for(let i=0;i<n;i++){const [k,c]=crackOne(id);was[k]=was[k]||!!S.found[k];got[k]=(got[k]||0)+c;}for(const k in got)add(k,got[k]);CRACK=Object.keys(got).sort((a,b)=>ITEMS[b].sell-ITEMS[a].sell).map(k=>[k,got[k],!was[k]&&MINS.includes(k)]);S.stats.crack=(S.stats.crack||0)+n;lifeXP('mine',n*3);if(CRACK[0]&&ITEMS[CRACK[0][0]].sell>=400){SFX.win();showBanner(ITEMS[CRACK[0][0]].n.toUpperCase(),'What a find!','#ffd166');}else SFX.breakit();checkQuests();save();refresh();});}
function geodeRows(b){note(b,`Marco cracks a geode open for ${crackG()}g. There is ore in it, or a mineral. New minerals get a place in your Collection.`);if(CRACK){const g=el('div','grid');for(const [k,n,nw] of CRACK)g.appendChild(el('div','cell'+(nw?' pick':''),`<span>${ITEMS[k].e}</span><small>${ITEMS[k].n}${n>1?' ×'+n:''}${nw?' <b>new!</b>':''}</small>`));b.appendChild(el('div','sh','What was in it'));b.appendChild(g);}
  for(const id of ['geode','fgeode']){const h=avail(id);row(b,{icon:ITEMS[id].e,title:`${ITEMS[id].n} ×${h}`,sub:WHERE[id],dim:!h,btns:h?[{l:'Crack 1',off:S.gold<crackG(),f:()=>crack(id,1)},...(h>1?[{l:`${Math.min(h,25)}`,cls:'alt',off:S.gold<crackG()*2,f:()=>crack(id,25)}]:[])]:[]});}
  note(b,`Minerals found: <b>${MINS.filter(k=>S.found[k]).length} of ${MINS.length}</b>. Mira buys them, and other players like them too.`);}

/* ---------- crab pots ---------- */
const POTT=600,POTM=8,potIsle=()=>atLost()?'lost':S.isle,potsHere=()=>S.pots.filter(q=>q.i===potIsle());
const POTC=[{wood:10,cuore:2,fiber:6},180],BAITC=[5,50];
/* the water in front of you, a little way out */
function potSpot(){let b=null;for(const [a,c] of [[P.fx,P.fy],[0,1],[1,0],[-1,0],[0,-1]])for(const d of [30,40,50]){const l=Math.hypot(a,c)||1,x=P.x+a/l*d,y=P.y+c/l*d,q=coast(x,y);if(q<-12&&q>-80&&!onPierAt(x,y)&&!deckAt(Math.floor(x/T),Math.floor(y/T))&&Math.abs(x-island.pier.x)>64&&!S.pots.some(o=>o.i===potIsle()&&Math.hypot(o.x-x,o.y-y)<58)){b={x:Math.round(x),y:Math.round(y)};break;}if(b)break;}return b;}
function potAct(){if(HM!==S&&!atLost()||VIN)return null;let b=null,bd=66;for(const q of potsHere()){const d=dist(P,q);if(d<bd){bd=d;b=q;}}
  if(b){const full=b.r&&b.r<=Date.now();return{l:!b.r?baitN()?'Bait the pot':'Crab pot':full?'Empty the pot':clock(Math.ceil((b.r-Date.now())/1000)),x:b.x,y:b.y-34,f:()=>full?potTake(b):!b.r&&baitN()?potBait(b):openPot(b)};}
  if(cnt('cpot')>0&&coast(P.x,P.y)<30&&potsHere().length<POTM){const q=potSpot();if(q)return{l:'Set crab pot',x:q.x,y:q.y-24,f:()=>{spend('cpot',1);const o={i:potIsle(),x:q.x,y:q.y,r:0};S.pots.push(o);SFX.splash();emit(q.x,q.y,16,['#90e0ef','#ffffff'],130,0.5,3,250);if(baitN())potBait(o);else toast('It needs bait. Teo sells some.');save();}};}
  return null;}
const baitN=()=>cnt('bait')+cnt('gbait');
function potBait(o){o.g=cnt('gbait')?1:0;spend(o.g?'gbait':'bait',1);o.r=Date.now()+POTT*1000;SFX.splash();popText(o.x,o.y-24,`🪱 ${clock(POTT)}`,'#90e0ef');save();}
function potTake(o){const w=[['shrimp',40],['mussel',30],['cray',20],['lobster',atLost()?22:10]],l={};for(let i=0,n=(2+ROLL(0.5)+(lifeLv('fish')>=5?ROLL(0.5):0))*(o.g?2:1);i<n;i++){let q=Math.random()*w.reduce((a,x)=>a+x[1],0);for(const [k,p] of w){q-=p;if(q<=0){l[k]=(l[k]||0)+1;break;}}}if(Math.random()<0.25)l.kelp=1;if(Math.random()<0.06)l[atLost()?'fgeode':'geode']=1;o.r=0;give(o.x,o.y-14,l);SFX.splash();SFX.pluck();emit(o.x,o.y,16,['#90e0ef','#ffffff'],140,0.5,3,250);lifeXP('fish',5);gainXP(4);S.stats.pots=(S.stats.pots||0)+1;if(atLost()&&!lost().g.includes('pot')&&Math.random()<0.5)gsGive('pot',o.x,o.y);if(baitN())potBait(o);checkQuests();save();}
function openPot(o){openPanel('Crab pot',b=>{note(b,o.r?`Full in <b>${clock(Math.max(0,Math.ceil((o.r-Date.now())/1000)))}</b>. Something always crawls in.`:'It needs bait. Teo sells some at the pier.');const r=el('div','actions'),k=el('button','btn ghost','Take it out of the water');k.onclick=()=>{S.pots.splice(S.pots.indexOf(o),1);add('cpot',1);closePanel();SFX.splash();save();};r.appendChild(k);b.appendChild(r);});}
function teoShop(){openPanel("Teo's crab pots",b=>{if(moodGate(b,'teo'))return;note(b,`Set a pot in shallow water anywhere along the shore, put bait in it, and come back after ${POTT/60} minutes. Up to ${POTM} pots on an island. You have ${S.pots.filter(q=>q.i!=='lost').length} in the water, ${cnt('cpot')} pots and ${cnt('bait')} bait with you.`);goldLine(b);
  row(b,{icon:ITEMS.cpot.e,title:'Crab Pot',sub:'Shrimp, mussels, crayfish and sometimes a lobster.'+costText(...POTC),btns:[{l:'Make one',off:!canPay(...POTC),f:()=>{pay(...POTC);add('cpot',1);SFX.buy();save();refresh();}}]});
  row(b,{icon:ITEMS.bait.e,title:`${BAITC[0]} Bait`,sub:`${BAITC[1]}g`,btns:[1,4].map(n=>({l:`Buy ${BAITC[0]*n}`,off:S.gold<BAITC[1]*n,cls:n>1?'alt':'',f:()=>{S.gold-=BAITC[1]*n;add('bait',BAITC[0]*n);SFX.buy();save();refresh();}}))});
  row(b,{icon:'🐟',title:`${BAITC[0]} Bait for a sardine`,sub:costText({sardine:1},0),btns:[{l:'Swap',off:!canPay({sardine:1},0),f:()=>{pay({sardine:1},0);add('bait',BAITC[0]);SFX.buy();save();refresh();}}]});},teoShop);}

/* ---------- drawing ---------- */
const PCOL={gate:0,fruit:3,spring:2,trade:1,stair:4,gold:3};
const urnG=g=>{ell(g,0,-4,14,5,'#4a2f28');poly(g,'#a8562f',-13,-8,-15,-22,-8,-34,8,-34,15,-22,12,-6,0,-2);poly(g,'#d9824a',-12,-12,-13,-22,-7,-32,-1,-32,-4,-10);box(g,'#a8562f',-9,-40,18,7);box(g,'#d9824a',-9,-40,10,3);box(g,'#ffe08a',-13,-24,26,3);};
function landEnts(ents){if(VIN)return;brewEnts(ents);railEnts(ents);const E=(y,d)=>ents.push({y,d}),see=(o,m)=>o.x>camX-m&&o.x<camX+W/zoom+m&&o.y>camY-m&&o.y<camY+H/zoom+m;
  if(HM===S||atLost())for(const q of potsHere())if(see(q,60))E(q.y-14,()=>drawPot(q.x,q.y,!q.r?0:q.r<=Date.now()?2:1));
  if(!atLost())return;const L=LPL,l=lost();
  for(const k in L.birds){const q=L.birds[k];if(q&&see(q,60))E(q.y,()=>{drawArt(iart('pstump',52,34,g=>{poly(g,'#5a3a22',-20,0,-14,-22,14,-22,20,0);poly(g,'#a5713c',-16,-1,-12,-20,2,-20,0,-1);ell(g,0,-22,15,6,'#5a3a22');ell(g,0,-23,13,5,'#e2b77f');ell(g,0,-23,7,2.6,'#c98f5b');}),q.x,q.y);drawParrot(q.x,q.y-20,PCOL[k],time+q.x*0.13,false);if(!paid(k)&&dist(P,q)<230)label(`${gsHave()>=PARROTS[k].c?'✓ ':''}${ITEMS.goldsh.e} ${PARROTS[k].c}`,q.x,q.y-66,10,gsHave()>=PARROTS[k].c?'#ffe066':'#ffffff');});}
  for(const q of L.dig)if(!l.g.includes('d'+q.i)&&see(q,40))E(q.y-30,()=>{drawArt(iart('dig',44,26,g=>{ell(g,0,-6,18,7,'#c9a566');ell(g,0,-9,14,6,'#f3dba6');ell(g,-3,-11,7,3,'#fff3cf');box(g,'#8a6236',5,-9,6,3);}),q.x,q.y+8);const k=(time*0.7+q.i*0.37)%1.8;if(k<0.8){const s=Math.round(Math.sin(k/0.8*Math.PI)*5);cx.fillStyle='#ffe9a0';cx.fillRect(q.x+3,q.y-12-s,3,s*2);cx.fillRect(q.x+4-s,q.y-13,s*2,3);}});
  for(const o of L.seek)if(o&&see(o,90))E(o.y+4,()=>{drawArt(propArt(o.type,o.v,BIOMES.ruins),o.x,o.y+8);if(!l.g.includes('s'+o.i)&&Math.floor(time*1.5+o.i)%5===0)glint(o.x+8,o.y-24);});
  if(!paid('gate'))for(let y=0,i=0;y<IH;y++)if(coast(GATEX*T,(y+0.5)*T)>-46){i++;const Y=(y+1)*T,X=GATEX*T+(i%2?-9:9),v=i%3;if(see({x:X,y:Y},70))E(Y,()=>drawArt(propArt('rock',v,BIOMES.ashcave),X,Y));}
  if(paid('fruit')&&see(L.basket,60))E(L.basket.y,()=>drawArt(iart('fbask'+(l.fr===S.day?0:1),70,48,g=>{ell(g,0,-6,28,8,'#5a3a22');poly(g,'#8a5a30',-28,-20,28,-20,22,-3,-22,-3);poly(g,'#c98f4b',-26,-19,8,-19,4,-5,-20,-5);for(let i=0;i<6;i++)box(g,'#8a5a30',-22+i*8,-18,2,13);if(l.fr!==S.day)for(const [x,y,c] of [[-16,-24,'#ff9d2e'],[-4,-27,'#ffd84a'],[9,-25,'#ff9d2e'],[18,-22,'#ffe873'],[2,-21,'#8a5a3a']]){ell(g,x,y,8,7,shade(c,-0.28));ell(g,x-1,y-1,6.4,5.6,c);ell(g,x-3,y-3,2,1.6,'#fff3c8');}}),L.basket.x,L.basket.y));
  for(let i=0;i<4;i++){const o=L.stones[i],on=SONG&&SONG.lit===i;if(see(o,60))E(o.y,()=>{drawArt(iart('sing'+i+(on?1:0),44,66,g=>{const c=SCOL[i];ell(g,0,-4,18,6,'#3c3a4a');poly(g,'#565a6c',-16,-3,-13,-44,-4,-58,8,-56,15,-40,17,-3);poly(g,'#8a90a4',-13,-5,-11,-43,-4,-54,3,-53,0,-6);poly(g,on?'#fff8dc':shade(c,-0.2),-6,-40,0,-48,6,-40,3,-24,0,-14,-3,-24);poly(g,c,-3,-38,0,-44,3,-38,1,-26,0,-20,-1,-26);if(on)for(const [x,y] of [[-18,-52],[18,-50],[0,-63]])box(g,c,x-2,y-2,4,4);}),o.x,o.y);if(on)glow(o.x,o.y-32,60,hexRgb(SCOL[i]).join(),0.5);});}
  if(see(L.spring,110))E(paid('spring')?L.spring.y-60:L.spring.y,()=>{const q=L.spring;if(paid('spring')){drawArt(iart('hspring',150,94,g=>{for(let i=0;i<16;i++){const a=i/16*6.283;ell(g,Math.cos(a)*60,-42+Math.sin(a)*32,11,9,'#54505e');ell(g,Math.cos(a)*60-2,-45+Math.sin(a)*32,8,6,i%2?'#8b8796':'#a5a1ae');}ell(g,0,-42,54,28,'#1f8fa8');ell(g,-3,-44,48,23,'#4fcad0');ell(g,-10,-49,30,11,'#9af0e4');ell(g,-20,-52,10,3,'#f0fffb');}),q.x,q.y+22);if(Math.random()<0.3)parts.push({x:q.x+rnd(-40,40),y:q.y-rnd(5,40),vx:rnd(-5,5),vy:-20,life:1.8,max:1.8,col:'rgba(240,250,255,0.55)',size:6,grav:-4,smoke:1});}
    else for(const [x,y,v] of [[-34,0,0],[0,-20,1],[32,2,2],[2,6,0]])drawArt(propArt('rock',v,BIOMES.ashcave),q.x+x,q.y+y);});}
function glint(x,y){cx.fillStyle='#fff6c8';cx.fillRect(px3(x),px3(y)-3,3,9);cx.fillRect(px3(x)-3,px3(y),9,3);}
function volcDraw(ents){for(const o of D.lava)if(o.x>camX-90&&o.x<camX+W/zoom+90&&o.y>camY-80&&o.y<camY+H/zoom+80)drawLava(o.x,o.y,o.r,!!o.c&&!(o.ct>0.25));
  for(const b of D.burst){const k=1-b.t/b.T;cx.fillStyle='rgba(255,110,50,0.16)';cx.beginPath();cx.arc(b.x,b.y,b.r,0,7);cx.fill();cx.fillStyle='rgba(255,110,50,0.3)';cx.beginPath();cx.arc(b.x,b.y,b.r*k,0,7);cx.fill();cx.strokeStyle='#ff7b2e';cx.lineWidth=3;cx.beginPath();cx.arc(b.x,b.y,b.r,0,7);cx.stroke();}
  if(D.shaft){const q=D.shaft;drawArt(iart('shaft',76,50,g=>{ell(g,0,-20,34,18,'#3a2a34');for(let i=0;i<12;i++){const a=i/12*6.283;ell(g,Math.cos(a)*30,-20+Math.sin(a)*15,7,5,i%2?'#8a7680':'#6d5a66');}ell(g,0,-19,25,12,'#160c14');ell(g,2,-15,18,7,'#ff8c42');ell(g,3,-13,11,4,'#ffd166');}),q.x,q.y+22);}
  if(noDown(D.floor))ents.push({y:D.down.y,d:()=>{const q=D.down,o=D.tre;shadow(q.x,q.y+8,40,9);drawArt(iart('tchest'+(o?1:0),104,86,g=>{poly(g,'#3a1f2a',-42,0,-42,-34,42,-34,42,0);box(g,'#8a4a2a',-39,-32,78,30);box(g,'#b8693a',-39,-32,78,8);for(const x of [-39,-5,29]){box(g,'#b8862a',x,-34,10,34);box(g,'#ffd966',x,-34,4,34);}if(o){poly(g,'#3a1f2a',-42,-36,-38,-70,38,-70,42,-36);box(g,'#5c3020',-36,-66,72,26);ell(g,0,-36,34,7,'#ffd966');ell(g,-6,-38,18,4,'#fff3b0');}else{poly(g,'#3a1f2a',-44,-32,-42,-52,-26,-64,26,-64,42,-52,44,-32);poly(g,'#a8582f',-40,-35,-38,-50,-24,-60,24,-60,38,-50,40,-35);poly(g,'#d98a4a',-38,-44,-36,-50,-24,-59,10,-59,4,-52,-24,-51);for(const x of [-34,24])box(g,'#ffd966',x,-58,8,23);box(g,'#b8862a',-9,-44,18,18);box(g,'#ffd966',-9,-44,18,5);box(g,'#3a1f2a',-2,-37,4,7);}}),q.x,q.y+8);}});
  if(D.anvil)ents.push({y:D.anvil.y,d:()=>{const q=D.anvil;shadow(q.x,q.y+7,28,7);drawArt(iart('eanvil',84,62,g=>{ell(g,0,-4,28,8,'#3a2a34');poly(g,'#3a3644',-18,-2,-10,-18,10,-18,18,-2);poly(g,'#5c586c',-14,-4,-8,-17,2,-17,0,-4);poly(g,'#3a3644',-38,-42,30,-42,30,-24,14,-16,-14,-16,-20,-28);poly(g,'#7d7a90',-34,-41,28,-41,28,-34,-26,-33);box(g,'#ff8c42',-14,-46,28,6);box(g,'#ffd166',-10,-47,18,4);for(const x of [-6,6])poly(g,'#ff8c42',x-5,-47,x,-58,x+5,-47);}),q.x,q.y+8);}});}
