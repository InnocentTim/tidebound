/* ================= ISLAND LIFE: levels and perks for everyday work, island skills, honey, crossed flowers, giant crops, garden sets, the Shell House ================= */
/* ---------- four levels, each with a choice of two at 3, 6 and 9. A perk stays, and a reset costs gold ---------- */
const LIFE={
  farm:{n:'Farming',e:'🌱',how:'Crops, animals, fruit, machines and orders',perks:{3:[['🌿 Green thumb','30% chance of one more crop from every harvest'],['⏳ Patient hands','Crops and honey sell for 15% more']],6:[['🌾 Quick roots','Crops grow 20% faster'],['💧 Deep soil','40% of what you plant waters itself. Machines work 15% faster']],9:[['🎃 Giant hopes','Giant crops appear twice as often'],['🌰 Seed saver','30% chance to get the seed back when you harvest']]}},
  fish:{n:'Fishing',e:'🎣',how:'Catch fish at the pier',perks:{3:[['🌊 Calm line','The line gets tense a fifth slower'],['🌑 Deep bait','Rare fish bite almost twice as often']],6:[['⚡ Quick bite','Fish bite twice as fast'],['🐟 Double catch','25% chance of a second fish']],9:[['💰 Fishmonger','Fish sell for 25% more'],['🪸 Treasure line','20% chance to pull up something from the Grotto too']]}},
  cook:{n:'Cooking',e:'🍲',how:'Cook meals in the kitchen',perks:{3:[['🥘 Big pot','35% chance of two meals from one'],['🕯️ Slow simmer','Meal bonuses last 50% longer']],6:[['🧺 Thrifty','25% chance to keep the ingredients'],['❤️ Hearty','Meals give 40% more health and energy']],9:[['👨🏾‍🍳 Chef\'s touch','Meal bonuses are 25% stronger'],['🍽️ Second helping','30% chance that a meal is not used up']]}},
  build:{n:'Building',e:'🔨',how:'Make your garden bigger than it ever was',perks:{3:[['🖼️ Collector','Garden sets give 50% more beauty'],['🪵 Handy','Big pieces take 10% less material']],6:[['🌷 Good host','Visitors leave 50% more in tips'],['⚒️ Friend of the forge','Marco works 30% faster']],9:[['🐝 Beekeeper','Hives fill twice as fast'],['🌈 Grand plan','Your whole garden counts 10% more beauty']]}}
};
const LIFEK={farm:3,cook:3,gather:0.5,mine:0.5};/* above level 10: what you do all day asks for more, what is slow asks for less */
const lifeNeed=(l,k)=>l<=10?Math.round(25*Math.pow(l,1.7)):Math.round(1253+(1253*Math.pow(l/10,3)-1253)*(LIFEK[k]||1)),LIFEMAX=20,LIFE2={12:3,15:6,18:9};/* at 12, 15 and 18 the perk you did not take joins the one you took *//* total experience for a level */
const lifeLv=k=>{const x=S.life[k].x;let l=0;while(l<LIFEMAX&&x>=lifeNeed(l+1,k))l++;return l;};
/* once, for saves from 1.51: nobody loses a level, or the way they had made to the next one */
function fixLifeK(s){if(s.lk)return;s.lk=1;for(const k of ['farm','cook']){const q=s.life&&s.life[k];if(!q||!(q.x>1253))continue;let l=10;while(l<LIFEMAX&&q.x>=lifeNeed(l+1))l++;if(l>=LIFEMAX){q.x=Math.max(q.x,lifeNeed(LIFEMAX,k));continue;}const a=lifeNeed(l),z=lifeNeed(l+1),a2=lifeNeed(l,k),z2=lifeNeed(l+1,k);q.x=Math.ceil(a2+(z2-a2)*(q.x-a)/(z-a));}}
const lifeBoth=(k,l)=>lifeLv(k)>=(l===3?12:l===6?15:18),pk=(k,l,i)=>S.life[k].p[l]!==undefined&&(S.life[k].p[l]===i&&lifeLv(k)>=l||lifeBoth(k,l));
const lifeOver=()=>{let n=0;for(const k in LIFE)n+=Math.max(0,lifeLv(k)-10);return n;};
const openPerks=()=>{let n=0;for(const k in LIFE){const l=lifeLv(k);for(const q of [3,6,9])if(l>=q&&S.life[k].p[q]===undefined)n++;}return n;};
function fixLife(s){const st=s.stats||{},o=s.life&&typeof s.life==='object'?s.life:null,d={farm:(st.planted||0)*7,fish:(st.fished||0)*12,cook:(st.cooked||0)*9,build:0},L={};
  for(const k in LIFE){const q=o&&o[k]||{},p={};for(const l of [3,6,9])if(q.p&&(q.p[l]===0||q.p[l]===1))p[l]=q.p[l];L[k]={x:Math.max(0,+q.x||(k==='mine'&&!(o&&o.mine)?Math.min(500,(st.ore||0)*5):o?0:d[k])||0),p};}s.life=L;
  if(!s.found||typeof s.found!=='object'){s.found={};for(const i of [s.inv||{},...Object.values(s.boxes||{}).map(b=>b.inv||{})])for(const id in i)if(!id.startsWith('seed_'))s.found[id]=1;}
  s.shelf=s.shelf||{};s.gsets=s.gsets||{};s.bulbs=s.bulbs&&typeof s.bulbs==='object'?s.bulbs:{};s.lock=s.lock&&typeof s.lock==='object'?s.lock:{};}
function lifeXP(k,n){if(n>0&&!KIDGET&&k!=='build'&&feel('insp'))n+=ROLL1(n*0.1);if(!KIDGET&&S.kids&&S.kids.length)kidLearn(k,n);if(KIDGET&&n>4)n=Math.ceil(n/2);const a=lifeLv(k);S.life[k].x+=n;const b=lifeLv(k);if(b>a)lifeUp(k,b,a);}
function lifeUp(k,l,was){const L=LIFE[k],sk=ISK.find(q=>q.k===k&&q.lv<=l&&q.lv>was);showBanner(`${L.n.toUpperCase()} ${l}`,sk?`New island skill: ${sk.n}`:l%3===0&&l<10?'Choose a perk in ☰ Island life':l>10?`Now you have ${lifeNext(k,l)}`:L.how,'#b5e48c');SFX.level();logIt(L.e,`${L.n} is now level ${l}.`);updateTopbar();}
/* The island market always pays less than a thing is worth, and less and less the more of one thing it gets.
   It is the floor under later prices between players. The value (ITEMS[id].sell) stays the measure for orders, experience and trades. */
const MARKET={top:0.75,low:0.4,step:0.0035,back:2};/* back: pieces the market forgets each real minute */
const mktN=id=>{const q=S.mq&&S.mq[id];if(!q)return 0;const m=(Date.now()-q[1])/60000;return m<0?q[0]:Math.max(0,q[0]-m*MARKET.back);};
const sellPerk=it=>it.k==='crop'&&pk('farm',3,1)?1.15:it.k==='fish'&&pk('fish',9,0)?1.25:1;
const mktAt=(id,n)=>ITEMS[id].sell*sellPerk(ITEMS[id])*Math.max(MARKET.low,MARKET.top-MARKET.step*n);
/* what the next one sells for, and what q of them bring together */
const sellOf=id=>!ITEMS[id]||!ITEMS[id].sell?0:Math.max(1,Math.round(mktAt(id,mktN(id))));
function sellSum(id,q){let g=0;const n=mktN(id);for(let i=0;i<q;i++)g+=mktAt(id,n+i);return q>0?Math.max(1,Math.round(g)):0;}
function mktSold(id,q){if(!(q>0))return;S.mq=S.mq||{};S.mq[id]=[Math.min(160,Math.round((mktN(id)+q)*10)/10),Date.now()];}
const mktFull=id=>mktN(id)>=30;/* worth a word to the player */


/* ---------- island skills: small buttons, by the farm or anywhere on the island ---------- */
const ISK=[{id:'irain',n:'Rain Call',l:'Rain',e:'🌧️',k:'farm',lv:2,en:20,cd:45,d:'Waters every garden bed'},{id:'isweep',n:'Harvest Sweep',l:'Sweep',e:'🌾',k:'farm',lv:4,en:10,cd:15,d:'Picks everything ripe around you'},{id:'isong',n:'Growth Song',l:'Song',e:'🎶',k:'farm',lv:5,en:30,cd:90,d:'Everything growing is ready 30 seconds sooner'},{id:'igull',n:'Gull\'s Eye',l:'View',e:'🕊️',k:'build',lv:1,en:0,cd:0,d:'See the whole island from above, for planning and pictures'}];
const iskOn=q=>lifeLv(q.k)>=q.lv;
const nearPlots=r=>PLOT_POS.map((q,i)=>i).filter(i=>i<HM.plotCount&&dist(P,PLOT_POS[i])<r);
const iskUse=id=>{const ps=HM.plots.slice(0,HM.plotCount);return id==='irain'?ps.some(p=>p.c&&!p.w&&!plotReady(p)):id==='isweep'?nearPlots(190).some(i=>plotReady(HM.plots[i])):id==='isong'?HM===S&&ps.some(p=>p.c&&p.w&&!plotReady(p)):true;};
function iskButtons(at,r){if(VIN)return[{id:'ilook',...at(0),r,l:'Outside',emo:'🏠',col:'#b5e48c'}];const fm=nearFarm()&&(HM===S||coHelpOK());return ISK.filter(q=>iskOn(q)&&(q.id==='igull'?!fm:fm&&(q.id!=='isong'||HM===S))).map((q,i)=>({id:q.id,...at(i),r,l:q.l,emo:q.e,col:'#b5e48c',cdn:P.cd[q.id]||0,cdm:q.cd,off:!iskUse(q.id)||P.en<q.en}));}
function useIsk(id){const q=ISK.find(q=>q.id===id);if(!q||!iskOn(q)||scene!=='island'||P.cd[id]>0)return;if(id==='igull'){SFX.click();EYE=1;updateTopbar();joy.id=null;joy.dx=joy.dy=0;return;}
  if(!iskUse(id)){toast({irain:'Nothing needs water right now.',isweep:'Nothing ripe close to you.',isong:'Nothing is growing right now.'}[id]);return;}if(P.en<q.en){toast('⚡ Not enough energy! Wait a moment or eat something.');return;}
  P.en-=q.en;P.cd[id]=q.cd;const F=farmRect();
  if(id==='irain'){for(let i=0;i<70;i++)parts.push({x:F.x+Math.random()*F.w,y:F.y-130+Math.random()*(F.h+60),vx:-20,vy:330,life:0.55,max:0.55,col:pick(['#90e0ef','#4cc9f0']),size:4,grav:200});SFX.water();SFX.drip();const l=[];HM.plots.slice(0,HM.plotCount).forEach((p,i)=>{if(p.c&&!p.w&&!plotReady(p))l.push(i);});l.forEach(i=>HM===S?wet(i):coHelp('w',i));if(HM===S){S.stats.watered+=l.length;lifeXP('farm',l.length);checkQuests();}}
  else if(id==='isweep'){fx.push({type:'spin',x:P.x,y:P.y-8,r:190,t:0.36,col:'#b5e48c'});SFX.slash();for(const i of nearPlots(190))if(plotReady(HM.plots[i]))HM===S?harvest(i):coHelp('h',i);}
  else{SFX.ready();for(let i=0;i<26;i++)emit(F.x+Math.random()*F.w,F.y+Math.random()*F.h,1,['#b5e48c','#ffe066','#ffffff'],30,1.2,5,-50);growBy(30);tickT=1;}
  save();}
let EYE=0;

/* ---------- farming: one plot at a time, so your own hands, a sweep and a helping friend all use the same rules ---------- */
function wet(i){const p=S.plots[i];if(!p||!p.c||p.w||plotReady(p))return false;p.w=true;const q=PLOT_POS[i];if(scene==='island'&&HM===S)emit(q.x,q.y-6,12,['#4cc9f0','#90e0ef','#ffffff'],90,0.5,3,250);return true;}
/* four of the same crop in a square, all ripe: sometimes they turn out to be one */
function bigCheck(){if(HM!==S)return;for(const o of S.plots){if(!plotReady(o)||o.big!==undefined)continue;const i=gk(o.x,o.y),b=bigBlock(i);if(!b)continue;const ps=b.map(j=>S.plots[j]);if(!ps.every(p=>plotReady(p)&&p.c===ps[0].c&&p.big===undefined)||ps.every(p=>p.rl))continue;ps.forEach(p=>p.rl=1);
    if(Math.random()<(pk('farm',9,0)?0.24:0.12)){ps.forEach(p=>p.big=i);S.stats.giant=(S.stats.giant||0)+1;S.found.giant=1;logIt('🎃',`A giant ${ITEMS[ps[0].c].n} grew on your field!`);if(scene==='island'&&HM===S){toast(`🎃 A giant ${ITEMS[ps[0].c].n} grew on your field!`);SFX.win();}}}}
function reap(i){const p=S.plots[i];if(!p||!plotReady(p))return 0;const c=CROPS[p.c],id=p.c,q=PLOT_POS[i],show=scene==='island'&&HM===S,big=p.big!==undefined,all=big?bigBlock(p.big):[i];let n=big?12+((c.give||1)-1)*6:(c.give||1)+(Math.random()<0.25?1:0)+(pk('farm',3,0)&&Math.random()<0.3?1:0)+(p.cp?1:0)+prettyMore(p);
  add(id,n);if(pk('farm',9,1)&&Math.random()<0.3){add('seed_'+id,1);if(show)popText(q.x,q.y-44,'+1 seed','#b5e48c');}if(show){popText(q.x,q.y-24,`+${n} ${ITEMS[id].e}`,'#ffd166',big);emit(q.x,q.y-10,big?50:14,[c.col,'#52b788','#ffd166'],big?280:160,big?0.9:0.6,big?6:4,300);SFX.pluck();if(big){SFX.breakit();addShake(6);}}
  gainXP(Math.max(2,Math.round(ITEMS[id].sell*n/14)));lifeXP('farm',Math.round(4+ITEMS[id].sell/14)*(big?4:1));
  for(const j of all)clearBed(S.plots[j]);return n;}
const clearBed=o=>{for(const k of ['ti','c','d','w','seen','rl','big','cp'])delete o[k];};

/* ---------- honey: a hive fills on the real clock, better with more flowers close by ---------- */
Object.assign(ITEMS,{honey:{n:'Island Honey',e:'🍯',sell:40,k:'crop'},fhoney:{n:'Flower Honey',e:'🌼',sell:85,k:'crop'},ghoney:{n:'Golden Honey',e:'👑',sell:160,k:'crop'}});
Object.assign(WHERE,{honey:'A beehive on your island, with flowers around it',fhoney:'A beehive with 5 flowers around it',ghoney:'A beehive with 10 flowers of 3 kinds around it'});
MEALS.honeycake={n:'Honey Cake',e:'🍰',need:{honey:1,sunfruit:1},buff:{dmg:0.15,hp:25,t:420},heal:40,en:40,desc:'+15% damage and +25 max HP for 7 min, heals 40, +40 energy'};
const HIVE_SECS=240,HIVES=6,hiveSecs=()=>HIVE_SECS*(pk('build',9,0)?0.5:1);
const isFlower=t=>DECO[t]&&(DECO[t].cat==='flower'||t==='meadow'||t==='cart');
function aroundTile(x,y,r,f){for(let b=y-r;b<=y+r;b++)for(let a=x-r;a<=x+r;a++){const k=gk(a,b),o=gObj.get(k),g=gGround.get(k);if(o)f(o);if(g)f(g);}}
function hiveInfo(o){const s=new Set(),kinds=new Set();aroundTile(o.x,o.y,3,q=>{if(isFlower(q.t)){s.add(q);kinds.add(q.t+(q.v||0));}});const n=s.size;return{n,kinds:kinds.size,id:n>=10&&kinds.size>=3?'ghoney':n>=5?'fhoney':n?'honey':null};}
const myHives=()=>S.deco.filter(o=>o.t==='beehive').slice(0,HIVES);
const hiveLeft=o=>{const now=Date.now();if(!(o.hy<=now))o.hy=now;return Math.max(0,hiveSecs()-(now-o.hy)/1000);};
function hiveAct(){if(HM!==S)return null;let best=null,bd=36;for(const o of S.deco){if(o.t!=='beehive'||(VIN&&!inPiece(o,dd(o))))continue;const d=edge(o);if(d<bd){bd=d;best=o;}}if(!best)return null;const o=best,x=(o.x+0.5)*T,y=(o.y+0.5)*T,A=(l,f)=>({l,x,y:o.y*T-22,in:1,f});if(!myHives().includes(o))return A('Beehive',()=>toast(`The island has bees for ${HIVES} hives. This one stays empty.`));
    const h=hiveInfo(o),left=hiveLeft(o);if(!h.id)return A('Beehive',()=>toast('The bees need flowers. Plant some within 3 tiles of the hive.'));if(left>0)return A(clock(left),()=>toast(`${ITEMS[h.id].n} in ${clock(left)}. ${h.n} flowers of ${h.kinds} kinds nearby.${h.id==='ghoney'?'':h.n<5?' With 5 it gets better.':' With 10 of 3 kinds it turns golden.'}`));
    return A('Take honey',()=>{o.hy=Date.now();add(h.id,2);popText(x,y-30,`+2 ${ITEMS[h.id].e}`,'#ffd166');emit(x,y-20,16,['#ffd166','#f4a261','#ffffff'],130,0.7,4);SFX.pluck();gainXP(6);lifeXP('farm',6);save();});}

/* ---------- crossed flowers: two colours side by side sometimes grow a third, in the free grass next to them ---------- */
GCOLS.push('#2ec4b6','#4a3aa8','#ffb000');
const CROSS={tulip:1,daisy:1},MIX={'0,2':1,'0,6':3,'0,5':4,'3,5':4,'2,5':7,'4,5':8,'1,2':9},RARE={7:'Lagoon',8:'Midnight',9:'Golden'};
function crossFlowers(){let grown=0,rare='';const l=S.deco.filter(o=>CROSS[o.t]);for(let i=l.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[l[i],l[j]]=[l[j],l[i]];}
  for(const o of l){if(grown>=2)break;for(const [a,b] of [[1,0],[0,1]]){const q=gObj.get(gk(o.x+a,o.y+b));if(!q||q.t!==o.t||(q.v||0)===(o.v||0)||Math.random()>0.4)continue;
      const v=[o.v||0,q.v||0].sort((x,y)=>x-y),nv=MIX[v.join()];if(nv===undefined)continue;const spots=[];for(const p of [o,q])for(const [c,d] of [[1,0],[-1,0],[0,1],[0,-1]]){const x=p.x+c,y=p.y+d;if(!gObj.has(gk(x,y))&&!gGround.has(gk(x,y))&&!gReserved(x,y,DECO[o.t]))spots.push([x,y]);}
      if(!spots.length)continue;const [x,y]=pick(spots);S.bulbs[o.t+nv]=(S.bulbs[o.t+nv]||0)+1;gAdd({t:o.t,x,y,v:nv,nw:1});grown++;if(RARE[nv]){S.found['fl'+nv]=1;rare=`${RARE[nv]} ${DECO[o.t].n}`;}break;}}
  if(grown)logIt('🌷',rare?`Something new grew between your flowers: ${rare}!`:'Your flowers crossed and a new colour grew.');return grown;}

/* ---------- garden sets: pieces close together form a scene and give extra beauty, each scene once ---------- */
const FLW='cat:flower',PTH=['cobble','brick','plank','gravel','checker','mosaic','sand','dirt','steps'];
const GSETS=[
  {id:'camp',n:'Campsite',e:'🏕️',b:12,need:[['campfire',1],['tent',1],[['bench','ochair','hammock','hay'],1]]},
  {id:'tea',n:'Tea garden',e:'🫖',b:14,need:[['picnic',1],[['lantern','lamp','torch'],1],[FLW,4]]},
  {id:'harv',n:'Harvest corner',e:'🎃',b:12,need:[['scarecrow',1],['hay',2],['crate',1],['fence',3]]},
  {id:'dock',n:'Fishing dock',e:'🎣',b:14,need:[['barrel',1],['crate',1],['plank',4],['rope',2]]},
  {id:'bee',n:'Bee garden',e:'🐝',b:16,need:[['beehive',1],[FLW,8]]},
  {id:'dry',n:'Kadushi corner',e:'🌵',b:14,need:[['cactus',3],['boulder',2],[['sand','gravel'],4]]},
  {id:'beach',n:'Beach spot',e:'🏖️',b:16,need:[['umbrella',1],['sand',6],['palm',1],[['flamingo','turtle','crab'],1]]},
  {id:'read',n:'Reading nook',e:'📚',b:14,need:[['oshelf',1],['ochair',1],[['lamp','lantern','ohearth','torch'],1]]},
  {id:'moon',n:'Moon pond',e:'🌙',b:20,need:[['lotus',2],['pond',6],[['lantern','crystal','glowcap'],1],['boulder',1]]},
  {id:'rose',n:'Rose walk',e:'🌹',b:20,need:[['arch',1],['hedge',4],[PTH,4]]},
  {id:'fairy',n:'Fairy ring',e:'🍄',b:24,need:[['shroom',3],['glowcap',2],[FLW,3]]},
  {id:'square',n:'Village square',e:'⛲',b:28,need:[[['fountain','well'],1],['bench',1],['lamp',2],[['cobble','brick','checker','mosaic'],6]]}];
const fits=(q,t)=>q===FLW?isFlower(t):Array.isArray(q)?q.includes(t):q===t;
const needName=q=>q===FLW?'flowers':q===PTH?'path tiles':Array.isArray(q)?q.slice(0,3).map(t=>DECO[t].n.toLowerCase()).join(' or '):DECO[q].n.toLowerCase();
let gSets={};/* id -> best counts */
function setScan(){gSets={};let b=0;for(const s of GSETS){let best=null,bs=-1;const near=new Set();for(const o of HM.deco){if(!fits(s.need[0][0],o.t)||near.size>60)continue;near.add(o);const seen=new Set();aroundTile(o.x,o.y,4,q=>seen.add(q));const c=s.need.map(([q,n])=>{let k=0;for(const p of seen)if(!p.f&&fits(q,p.t))k++;return Math.min(n,k);}),sum=c.reduce((x,y)=>x+y,0);if(sum>bs){bs=sum;best=c;}}
    const done=!!best&&best.every((k,i)=>k>=s.need[i][1]);gSets[s.id]={c:best||s.need.map(()=>0),done};if(done)b+=s.b*(pk('build',3,0)?1.5:1);}return b;}
function setNews(){for(const s of GSETS)if(gSets[s.id]&&gSets[s.id].done&&!S.gsets[s.id]){S.gsets[s.id]=1;earn(100);SFX.win();showBanner(s.n.toUpperCase(),`Garden set complete · +${s.b} beauty · +100g`,'#b5e48c');logIt(s.e,`You made a "${s.n}" in your garden.`);}}
function setCards(list){for(const s of GSETS){const q=gSets[s.id]||{c:s.need.map(()=>0)};const c=el('div','fcard gset'+(q.done?' on':''),`<b>${s.e} ${s.n}</b><small>🌷 +${s.b}${q.done?' · done':''}</small>`+s.need.map(([k,n],i)=>`<small>${q.c[i]>=n?'✅':'⬜'} ${q.c[i]}/${n} ${needName(k)}</small>`).join(''));list.appendChild(c);}}

/* ---------- Shell House: every fish, crop, honey, material and meal you ever held ---------- */
Object.assign(DECO,{museum:{n:'Shell House',cat:'house',w:3,h:2,p:250,b:24,block:1,aw:144,ah:140,id:'museum',lv:0,vars:1}});
GART.museum=(g)=>{wallBoards(g,-54,-58,108,58,'#f3e3c3');box(g,'#8a6f4d',-58,-8,116,8);
  for(let k=0;k<7;k++){const a=Math.PI+k*Math.PI/6;poly(g,k%2?'#ff9eb5':'#ffc4d2',0,-56,Math.cos(a)*66,-56+Math.sin(a)*68,Math.cos(a+Math.PI/6)*66,-56+Math.sin(a+Math.PI/6)*68);}for(let k=0;k<=6;k++){const a=Math.PI+k*Math.PI/6;strk(g,'#d96b87',3,0,-56,Math.cos(a)*66,-56+Math.sin(a)*68);}ell(g,0,-57,12,8,'#d96b87');box(g,'#c98f5b',-62,-60,124,7);
  win(g,-45,-44,20,20);win(g,25,-44,20,20);box(g,'#5c3a1a',-15,-44,30,44);g.fillStyle='#2f8fbd';g.fillRect(-11,-40,22,40);box(g,'#90e0ef',-11,-40,22,6);ell(g,6,-19,2.5,2.5,'#ffd166');};
const SHELVES=[{id:'fish',n:'Fish',e:'🐟',g:400,l:()=>Object.keys(FISH)},{id:'crop',n:'Harvest',e:'🥭',g:400,l:()=>[...Object.keys(CROPS),'giant']},{id:'barn',n:'Orchard and barn',e:'🐔',g:600,l:()=>['coconut','banana','orange','cherry','lemon','blueberry','egg','gegg','milk','wool','jam','juice','cheese','cloth']},{id:'honey',n:'Honey and rare flowers',e:'🍯',g:500,l:()=>['honey','fhoney','ghoney','fl7','fl8','fl9']},{id:'mat',n:'From the Grotto',e:'🪸',g:800,l:()=>Object.keys(ITEMS).filter(k=>ITEMS[k].k==='mat'&&!ITEMS[k].mn)},{id:'min',n:'Minerals and shore',e:'💎',g:1500,l:()=>[...MINS,'geode','fgeode','embers','shrimp','mussel','cray']},{id:'brew',n:'Herbs and potions',e:'🧪',g:1200,l:()=>Object.keys(ITEMS).filter(k=>ITEMS[k].k==='brew')},{id:'meal',n:'Kitchen',e:'🍲',g:500,l:()=>Object.keys(MEALS).filter(k=>!MEALS[k].buy)}];
const foundName=id=>id==='giant'?['🎃','A giant crop','Plant the same crop on four beds in a square']:id.startsWith('fl')?['🌷',`${RARE[id.slice(2)]} flower`,{7:'Yellow and blue tulips or daisies side by side',8:'Purple and blue tulips or daisies side by side',9:'Orange and yellow tulips or daisies side by side'}[id.slice(2)]]:MEALS[id]?[MEALS[id].e,MEALS[id].n,'Cook it in the kitchen']:[ITEMS[id].e,ITEMS[id].n,FISH2[id]?fishWhere(id):FISH[id]?FISH[id].sea>=0?`Pier, in ${SEAS[FISH[id].sea].n.toLowerCase()}`:FISH[id].legend?'Pier, early morning, after Teo tells you about it':FISH[id].night?'Pier, at night':FISH[id].rain?'Pier, in the rain':'Pier, by day':WHERE[id]||''];
let shelfPick=null;
function openMuseum(){const own=S.deco.some(o=>o.t==='museum');openPanel(own?'Shell House':'Collection',b=>{colTabs(b);if(colTab==='best'){treasurePage(b);return;}if(colTab==='fish'){fishBook(b);return;}let tot=0,have=0;for(const s of SHELVES)for(const id of s.l()){tot++;if(S.found[id])have++;}
  note(b,`<b>${have} of ${tot}</b> found. Everything you hold for the first time gets a place here by itself. ${own?'A full shelf earns a reward.':'Build the 🐚 <b>Shell House</b> (🔨 Build, Buildings) to get a reward for every full shelf.'}`);
  if(shelfPick){const f=foundName(shelfPick);note(b,`${S.found[shelfPick]?f[0]:'❔'} <b>${S.found[shelfPick]?f[1]:'Not found yet'}</b> · ${f[2]}`,'warn');}
  for(const s of SHELVES){const l=s.l(),n=l.filter(id=>S.found[id]).length;b.appendChild(el('div','sh',`${s.e} ${s.n} · ${n}/${l.length}${S.shelf[s.id]?' · ✅':''}`));const g=el('div','grid');for(const id of l){const f=foundName(id),ok=S.found[id],c=el('button','cell'+(ok?'':' miss')+(shelfPick===id?' pick':''),`<span>${ok?f[0]:'❔'}</span><small>${ok?f[1]:'?'}</small>`);c.onclick=()=>{shelfPick=id;SFX.click();refresh();};g.appendChild(c);}b.appendChild(g);
    if(n===l.length&&!S.shelf[s.id]&&own){const r=el('div','actions'),k=el('button','btn big',`🎁 Full shelf: take ${s.g}g`);k.onclick=()=>{S.shelf[s.id]=1;earn(s.g);SFX.win();if(SHELVES.every(q=>S.shelf[q.id])){S.furn.statue=(S.furn.statue||0)+1;showBanner('COLLECTION COMPLETE','A Golden Statue for your home','#ffd166');}save();refresh();};r.appendChild(k);b.appendChild(r);}}},openMuseum);}

/* ---------- the panel ---------- */
let lifeTab='farm';
function openLife(){openPanel('Island life',b=>{tabs(b,Object.keys(LIFE).map(k=>[k,`${LIFE[k].e} ${LIFE[k].n} ${lifeLv(k)}`]),lifeTab,t=>{lifeTab=t;openLife();});const k=lifeTab,L=LIFE[k],l=lifeLv(k),x=S.life[k].x,a=l?lifeNeed(l,k):0,z=lifeNeed(l+1,k);
  b.appendChild(el('div','note',`<b>Level ${l}</b>${l<LIFEMAX?` · ${Math.floor(x-a)} / ${z-a} to the next · ${L.how}`:' · the highest level'}<div class="lbar"><i style="width:${l<LIFEMAX?Math.round((x-a)/(z-a)*100):100}%"></i></div>`));
  {const w=masterOf(k);row(b,{face:w,title:`${FOLK[w].n}, Master of ${L.n}`,sub:S.capes&&S.capes[k]?'The cape is yours.':l>=LIFEMAX?'The last lesson waits for you.':l>=10?`Next: ${lifeNext(k,l+1)}`:'How it works, a first lesson, and a cape for those who learn it all',btns:[{l:'🎓 Teach me',f:()=>openTeach(k)}]});}
  for(const q of [3,6,9]){const on=l>=q;b.appendChild(el('div','sh',`Level ${q}${on?S.life[k].p[q]===undefined?' · pick one':'':' · 🔒'}`));const g=el('div','perks');L.perks[q].forEach(([n,d],i)=>{const c=el('button','perk'+(on&&S.life[k].p[q]===i?' on':''),`<b>${n}</b><small>${d}</small>`);const got=S.life[k].p[q];c.disabled=!on||got!==undefined;if(got!==undefined&&got!==i)c.classList.add(lifeBoth(k,q)?'on':'lost');c.onclick=()=>{if(!c.sure){SFX.click();g.querySelectorAll('.perk').forEach(z=>{z.sure=0;z.classList.remove('ask');const s=z.querySelector('u');if(s)s.remove();});c.sure=1;c.classList.add('ask');c.appendChild(el('u','','Tap again to choose. It stays.'));return;}lifePick(k,q,i);refresh();};g.appendChild(c);});b.appendChild(g);
    if(on&&S.life[k].p[q]!==undefined&&!S.lifeFree){const r=el('div','actions'),t=el('button','btn sm ghost',`↺ Reset this pick · ${LRESET[q]}g`);t.disabled=S.gold<LRESET[q];t.onclick=()=>{if(!t.sure){askSure(t,`Pay ${LRESET[q]}g?`);return;}lifeReset([[k,q]]);refresh();};r.appendChild(t);b.appendChild(r);}}
  const sk=ISK.filter(q=>q.k===k);if(sk.length){b.appendChild(el('div','sh','Island skills'));for(const q of sk)row(b,{icon:q.e,title:q.n,sub:`${q.d}${q.en?` · ⚡${q.en}`:''}${q.cd?` · ${q.cd}s`:''}<br>${iskOn(q)?q.k==='farm'?'A button near your garden beds':'A button anywhere on the island':`🔒 ${L.n} level ${q.lv}`}`,dim:!iskOn(q)});}
  const all=lifePicks(),sum=all.reduce((a,z)=>a+LRESET[z[1]],0);b.appendChild(el('div','sh','Start over'));
  if(S.lifeFree&&all.length)row(b,{icon:'↺',title:'One free reset',sub:`Until now picks could be changed at any time. So you may take back all ${all.length} once and choose again. After that they stay.`,btns:[{l:'Reset all',sure:'Take all back?',f:()=>{lifeReset(all,1);refresh();}},{l:'Keep mine',cls:'ghost',sure:'Keep them?',f:()=>{delete S.lifeFree;save();refresh();}}]});
  else if(all.length)row(b,{icon:'↺',title:`Reset all ${all.length} picks`,sub:`In every part of island life · ${sum}g. You keep your levels.`,btns:[{l:sum+'g',off:short({},sum),sure:'Take all back?',f:()=>{lifeReset(all);refresh();}}]});
  note(b,'One pick for each level, and it stays. A reset costs more the more picks you take back, and the higher they are.');},openLife);}
/* a pick stays until it is bought back */
const LRESET={3:2000,6:6000,9:15000};
const lifePicks=()=>{const l=[];for(const k in LIFE)for(const q of [3,6,9])if(S.life[k].p[q]!==undefined)l.push([k,q]);return l;};
function lifePick(k,q,i){if(S.life[k].p[q]!==undefined||lifeLv(k)<q)return false;S.life[k].p[q]=i;SFX.level();gScore();save();updateTopbar();return true;}
function lifeReset(l,free){const g=free?0:l.reduce((a,z)=>a+LRESET[z[1]],0);if(S.gold<g)return false;S.gold-=g;for(const [k,q] of l)delete S.life[k].p[q];if(free)delete S.lifeFree;SFX.portal();gScore();save();updateTopbar();toast(`${l.length>1?l.length+' picks are':'That pick is'} open again. Choose well.`);return true;}
