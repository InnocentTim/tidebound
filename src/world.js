/* ================= WORLD: save state, scenes, farming, combat, bosses ================= */
const freshMem=()=>({attempts:0,wins:0,use:{},lastDeath:null,feared:null});
function newSave(){return{v:6,day:1,name:'',isle:'meadow',isles:{},terrainByIsland:{},st:null,min:360,gold:150,inv:{seed_sunfruit:6},furn:{},placed:[{t:'bed',x:1,y:1}],house:0,
  weapon:'driftwood',armor:'straw',weapons:['driftwood'],armors:['straw'],
  level:1,xp:0,mk:false,maxFloor:0,quests:[],lost:{b:0,g:[],p:[],cut:{},mx:[0,0,0],hw:0,hd:[0,0,0],bl:[0,0],fr:0,n:0,boat:{}},pots:[],rail:{b:0,cr:0,cd:0,el:0,ed:0,ore:{},big:{},cut:{}},stats:{days:1,deaths:0,kills:0,shipped:0,planted:0,watered:0,cooked:0,earned:0},
  mem:{warden:freshMem(),serpent:freshMem(),mother:freshMem(),keeper:freshMem(),titan:freshMem()},rain:false,rested:0,ending:false,seedSel:'sunfruit',met:false,spells:[],spell:null,offs:[],off:null,fr:{},talked:{},gifted:{},rew:{},rod:false,cls:null,sharp:0,blessing:0,can:0,reforge:0,forgeJob:null,log:[],tick:0,deco:[],gardenLv:0};}
function loadSave(){
  let s=store.get(SKEY,null);
  if(!s){s=newSave();const old=SKEY===plKey0&&!PLIST.length&&store.get('tb_bossmem',null);if(old&&old.attempts){s.mem.warden=Object.assign(freshMem(),old);s.mem.warden.use=Object.assign(freshMem().use,old.use||{});s.migrated=true;}}
  const fresh=!store.get(SKEY,null),d=newSave();if(!fresh&&!s.v)s.v=2;for(const k in d)if(s[k]===undefined)s[k]=d[k];for(const k in d.stats)if(s.stats[k]===undefined)s.stats[k]=d.stats[k];
  for(const k in d.mem)if(!s.mem[k])s.mem[k]=freshMem();
  /* One-time retirement of the old fishing-spot furniture. Refund its original 40-gold price. */
  let retiredFishingSpots=0;
  const stripFishingSpots=h=>{if(!h||!Array.isArray(h.deco))return;h.deco=h.deco.filter(o=>{if(o&&o.t==='rodrack'){retiredFishingSpots++;return false;}return true;});};
  stripFishingSpots(s);for(const h of Object.values(s.isles||{}))stripFishingSpots(h);
  if(retiredFishingSpots)s.gold=(Number(s.gold)||0)+retiredFishingSpots*40;
  s.placed=s.placed.filter(p=>p&&FURN[p.t]);if(!s.placed.some(p=>p.t==='bed')&&!(s.furn.bed>0)&&!(s.deco||[]).some(o=>o&&o.t==='f_bed')&&!Object.values(s.isles||{}).some(h=>h&&(h.deco||[]).some(o=>o.t==='f_bed')))s.placed.push({t:'bed',x:1,y:1});
  if((s.v||2)<3){const D0={sunfruit:2,aloe:3,pepper:3,papaya:5,starfruit:6};for(const p of s.plots||[])if(p.c)p.d=Math.min(1,p.d/D0[p.c])*CROPS[p.c].secs;
    if(s.forgeJob)s.forgeJob={kind:s.forgeJob.kind,id:s.forgeJob.id,ready:Date.now(),total:1};}
  if(s.forgeJob)s.forgeJob.ready=Math.min(s.forgeJob.ready,Date.now()+s.forgeJob.total*1000);
  s.deco=(Array.isArray(s.deco)?s.deco:[]).filter(o=>o&&DECO[o.t]&&Number.isInteger(o.x)&&Number.isInteger(o.y));fixIsle(s);fixGear(s);fixLook(s);fixLife(s);fixBag(s,fresh);fixBarn(s);fixGather(s,fresh);fixGuide(s,fresh);s.v=6;return s;
}
let S=loadSave(),HM=S;/* HM is the home on screen: yours, or a friend's while you visit */
applyLayout(S);
let noSave=false;/* set while a reset or a loaded code replaces the save */
function save(){if(noSave||!started||!ownSave())return;plCreate();S.bw=BUILD;store.set(SKEY,S);plTouch();}
for(const [t,ev] of [[document,'visibilitychange'],[window,'pagehide']])t.addEventListener(ev,()=>{if(started&&(ev==='pagehide'||document.hidden))save();});
const cnt=id=>S.inv[id]||0;
var KIDGET=null;/* set while a child works: what they pick goes into their basket, and you get half the experience */
function add(id,n){if(KIDGET){KIDGET[id]=(KIDGET[id]||0)+n;S.found[id]=1;return;}if(n>0){if(id==='lantern'&&scene==='dungeon')S.gotLamp=1;if(!id.startsWith('seed_'))S.found[id]=1;const r=bagRoom(id);if(n>r){overflow(id,n-r);n=r;}if(!n)return;}S.inv[id]=(S.inv[id]||0)+n;if(S.inv[id]<=0)delete S.inv[id];if(started){const f=bagFull();if(f!==add.f){add.f=f;updateTopbar();}if(n>0)planGain(id);}}
function canPay(cost,gold){if((gold||0)>S.gold)return false;for(const k in (cost||{}))if(avail(k)<cost[k])return false;return true;}
function pay(cost,gold){S.gold-=gold||0;for(const k in (cost||{}))spend(k,cost[k]);}
function earn(g){S.gold+=g;S.stats.earned+=g;}
/* the price as a small checklist: green when you have it, red with where to find it when you do not */
function costText(cost,gold){let s='';const li=(ok,t,w)=>{s+=`<span class="nd ${ok?'ok':'no'}">${ok?'✓':'✗'} ${t}${ok||!w?'':`<i>${w}</i>`}</span>`;};
  if(gold)li(S.gold>=gold,`💰 Gold ${Math.min(S.gold,gold)}/${gold}`,'Ship crops and fish, or sell old gear');for(const k in (cost||{}))li(avail(k)>=cost[k],`${ITEMS[k].e} ${ITEMS[k].n} ${Math.min(avail(k),cost[k])}/${cost[k]}${avail(k)>=cost[k]&&cnt(k)<cost[k]?' 📦':''}`,S.lock[k]&&have(k)>=cost[k]?'🔒 You have it, but it is locked. Unlock it in your bag':WHERE[k]);return`<span class="nds">${s}</span>`;}
function comfort(){let c=S.rew.mila4?15:0;for(const p of S.placed)c+=FURN[p.t].c;if(HM===S)for(const o of S.deco){const d=DECO[o.t];if(d.cat==='room'&&ROOMAT.has(gk(o.x,o.y)))c+=d.furn?FURN[d.furn].c:d.b;}return c;}
function comfortTier(c){let t=0;for(let i=0;i<COMFORT_TIERS.length;i++)if(c>=COMFORT_TIERS[i].at)t=i;return t;}

/* ---------- runtime globals ---------- */
let scene='island',time=0,started=false,paused=false,buildMode=false,dead=false;
let toastMsg=null,banner=null,camX=0,camY=0,zoom=1,shake=0,shX=0,shY=0,freezeT=0,sleepFade=0,questT=0;
let parts=[],fx=[],texts=[],proj=[];
let fighting=false,fightUse={},fightDmg={},fightCounters=0;
let D=null;
function toast(s){toastMsg={s,t:3.4};}
function showBanner(s,sub,col){if(started&&typeof BWAIT!=='undefined'&&bossUp()&&!/^B\d/.test(s)){if(BWAIT.length<3)BWAIT.push({s,sub,col:col||'#ffd166',t:2.8});return;}banner={s,sub,col:col||'#ffd166',t:2.8};}
function addShake(v){shake=Math.max(shake,v);}
function emit(x,y,n,col,spd,life,size,grav){for(let i=0;i<n;i++){const a=Math.random()*Math.PI*2,s=(spd||120)*(0.3+Math.random()*0.7);parts.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,life:life||0.5,max:life||0.5,col:Array.isArray(col)?pick(col):col,size:(size||3)*(0.6+Math.random()*0.8),grav:grav||0});}}
function popText(x,y,s,c,big){texts.push({x,y,s,c,t:big?1.2:0.9,T:big?1.2:0.9,big});}

/* ---------- player ---------- */
const P={x:0,y:0,r:14,hp:100,en:100,shieldT:0,healT:0,fx:1,fy:0,inv:0,cd:{},cryT:0,windT:0,dashV:900,swing:0,dashT:0,dashHit:new Set(),buff:null,lastHitBy:null,walk:0,moving:false,dustT:0};
const restB=()=>COMFORT_TIERS[S.rested||0];
const maxHp=()=>100+12*S.lost.bl[1]+(CLASSES[S.cls]?CLASSES[S.cls].hp:0)+(S.blessing||0)+Math.round(ARMORS[S.armor].hp*plusK(S.armor))+offHp()+(wishOn('grotto')?15:0)+(S.level-1)*5+((P.buff&&P.buff.hp)||0)+restB().hp;
const dmgMul=()=>(P.cryT>0?P.cryK||1.3:1)*(1+ringPerk('pow'))*(1+0.02*S.lost.bl[0])*(setOn()?1+SET_BONUS:1)*(1+((P.buff&&P.buff.dmg)||0)+(pot('pstr')?0.15:0)+restB().dmg);
const gearDmg=()=>weaponDmg()+(S.level-1)+(S.sharp||0)+3*(S.reforge||0);
const maxEn=()=>100+(feel('fresh')?30:0)+(CLASSES[S.cls]?CLASSES[S.cls].en:0)+Math.round(gearPerk('en'))+(S.level-1)*3+lifeOver()+restB().hp;
const xpNeed=l=>Math.round(60*Math.pow(l,1.45));
function gainXP(n){if(KIDGET&&n>4)n=Math.ceil(n/2);if(S.rew.ines4&&(S.min>=1170||S.min<330))n=Math.ceil(n*1.15);S.xp+=n;while(S.xp>=xpNeed(S.level)){S.xp-=xpNeed(S.level);S.level++;showBanner('LEVEL UP!',`Level ${S.level} · +5 HP · +1 damage${S.level%2?'':' · ⭐ skill point'}`,'#ffd166');SFX.level();P.hp=maxHp();}}
P.hp=maxHp();P.en=maxEn();

/* ---------- farm ---------- */
function farmRect(){let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(const p of PLOT_POS){x0=Math.min(x0,p.x);y0=Math.min(y0,p.y);x1=Math.max(x1,p.x);y1=Math.max(y1,p.y);}return PLOT_POS.length?{x:x0-20,y:y0-20,w:x1-x0+40,h:y1-y0+40}:{x:island.farm.x,y:island.farm.y,w:T,h:T};}

/* ---------- house ---------- */
function room(){const [cols,rows]=ROOMS[clamp((hGuest()?HM.house:S.house)||0,0,3)];return{cols,rows,w:cols*T,h:(rows+2)*T,door:{x:cols*T/2,y:(rows+2)*T-10}};}
function fdim(t,rot){const f=FURN[t];return rot&1?{w:f.h,h:f.w}:{w:f.w,h:f.h};}
function furnRect(p,pad){const d=fdim(p.t,p.r);pad=pad||0;return{x:p.x*T+pad,y:(p.y+2)*T+pad,w:d.w*T-pad*2,h:d.h*T-pad*2};}
function placeOK(t,x,y,ignore,rot){const R=room(),f=FURN[t],d=fdim(t,rot);if(x<0||y<0||x+d.w>R.cols||y+d.h>R.rows)return false;
  const dc=R.cols/2;if(!f.rug&&!f.flo&&y+d.h>=R.rows&&x<dc+1&&x+d.w>dc-1)return false;
  for(const p of S.placed){if(p===ignore)continue;const g=FURN[p.t],e=fdim(p.t,p.r);if(fLay(g)!==fLay(f))continue;if(x<p.x+e.w&&x+d.w>p.x&&y<p.y+e.h&&y+d.h>p.y)return false;}return true;}

/* ---------- scene changes ---------- */
/* walking into a door is enough, in and out. You have to walk towards it, so passing by or stepping out never throws you back in */
let DOORW=0;
function walkIn(dt){if(buildMode||paused||dead||!P.moving||P.hp<=0||sleepFade>0||HM!==S&&!hGuest()||handOn()){DOORW=0;return;}let go=null;
  if(scene==='island'){for(const d of homeDoors()){const s=d.r||0,a=s===1?P.x-d.x:s===3?d.x-P.x:P.y-d.y,b=s&1?P.y-d.y:P.x-d.x,v=s===1?-P.fx:s===3?P.fx:-P.fy;if(Math.abs(b)<18&&a>-20&&a<18&&v>0.6)go=()=>goHouse(false,d);}}
  else if(scene==='house'){const R=room();if(P.fy>0.6&&P.y>=R.h-P.r-1.5&&Math.abs(P.x-R.door.x)<24)go=()=>goIsland();}
  DOORW=go?DOORW+dt:0;if(DOORW>0.07){DOORW=0;SFX.door();go();return true;}}
function goIsland(at){hallOut();const h=at||spawnPoint();scene='island';zoom=1;buildMode=false;P.x=h.x;P.y=h.y;proj=[];parts=[];D=null;fighting=false;P.down=0;touchOff();if(CO.run)coLeave();updateTopbar();save();}
function goHouse(nearBed,door){if(door&&HM===S)S.lastDoor=[Math.round(door.x),Math.round(door.y)];scene='house';const R=room();proj=[];parts=[];D=null;
  const bed=hPl().find(p=>p.t==='bed');
  if(nearBed&&bed){const r=furnRect(bed);P.x=r.x+r.w+18;P.y=r.y+r.h/2;if(P.x>R.w-20)P.x=r.x-18;}else{P.x=R.door.x;P.y=R.h-34;}cotFree();
  SFX.door();updateTopbar();save();}

/* ---------- time & days ---------- */
const EVENING=1080;/* a night only counts for crops and visitors from 6pm on, so sleeping all day is no farm */
function dayInfo(){const h=S.min/60;const night=scene==='dungeon'||flatOn()?0:Math.max(xNight(h),clamp((h-19.2)/1.6,0,1)*clamp((30-h)/1.5,0,1));const dusk=clamp(1-Math.abs(h-18.3)/1.8,0,1),dawn=clamp(1-Math.abs(h-6.8)/1.3,0,1);return{h,night:EVE&&scene==='island'?0.85:HUNT&&scene==='island'&&HM===S&&!flatOn()?Math.max(night,Math.min(0.95,HUNT.t*0.7)):night,dusk,dawn,isNight:h>=19.5&&h<29.5};}
/* a day can start in bed (slept) or simply at sunrise while you keep playing */
function newDay(slept){
  const eve=S.min>=EVENING;S.day++;S.stats.days++;S.min=360;
  if(slept&&eve)growBy(600);if(slept&&S.forgeJob)S.forgeJob.ready=Math.min(S.forgeJob.ready,Date.now());/* a night is long enough for everything already growing or on the anvil */
  S.rain=rainToday();if(S.rain)for(const p of S.plots)if(p.c&&!plotReady(p))p.w=true;
  sprinkleAll(S);for(const k in S.isles)if(S.isles[k]&&S.isles[k].deco)sprinkleAll(S.isles[k]);
  S.rested=slept?comfortTier(comfort()):0;if(slept){P.buff=null;P.hp=maxHp();P.en=maxEn();}crossFlowers();const tips=slept&&!eve?0:Math.round(Math.min(gBeauty,2500)*0.5*((pk('build',6,0)?1.5:1)+(capeOn('build')?0.2:0)));if(tips>4){earn(tips);logIt('🌷',`Visitors loved your garden and left ${tips}g in tips.`);setTimeout(()=>toast(`🌷 Visitors left ${tips}g in tips for your garden.`),2600);}festDawn();palDawn();funDawn(slept);loveDawn();save();
  if(scene==='dungeon'){logIt('🌅',`Day ${S.day} began while you were in the Grotto.`);return;}
  if(dayNews())return;showBanner(`${SEAS[ownSea()].n.toUpperCase()} · DAY ${seaDay()}`,(S.rain?'🌧️ Rain watered your crops':'☀️ Sunny day')+(S.rested?` · ${COMFORT_TIERS[S.rested].n} rest bonus`:''),'#ffd166');
}
function doSleep(){SFX.sleep();sleepFade=1.6;const out=scene==='island';setTimeout(()=>{newDay(true);if(!out)goHouse(true);else save();},700);}
function checkSpells(){for(const id in UNLOCKS){if(S.spells.includes(id))continue;let ok=false;try{ok=UNLOCKS[id].ok();}catch(e){}if(ok){S.spells.push(id);if(!S.spell)S.spell=id;
  setTimeout(()=>{const k=SKILLS[kit().sp[id]];showBanner('NEW SKILL',`${k.e} ${k.n} · see 📖 Skills`,k.col);SFX.level();},900);save();}}}

/* ---------- farming ---------- */
function selSeed(){if(avail('seed_'+S.seedSel)>0)return S.seedSel;for(const c in CROPS)if(avail('seed_'+c)>0){S.seedSel=c;return c;}return null;}
function plant(i,crop){const p=S.plots[i];spend('seed_'+crop,1);p.c=crop;p.d=0;p.seen=0;delete p.rl;delete p.ti;p.w=autoWater(i)||!!p.fk||(pk('farm',6,1)&&Math.random()<0.4);delete p.fk;S.stats.planted++;lifeXP('farm',1);S.seedSel=crop;SFX.dig();const q=PLOT_POS[i];emit(q.x,q.y,8,['#6b4226','#8b5e3c'],80,0.4,3,200);checkQuests();save();}
const tideCan=()=>(S.can||0)>=3;
function canTargets(i){if(rareOn('flask'))return pourList(i);const lv=S.can||0,o=S.plots[i],a=[[0,0],[1,1],[2,2],[2,2]][lv]||[0,0],out=[];for(let y=-a[1];y<=a[1];y++)for(let x=-a[0];x<=a[0];x++){const k=BEDAT.get(gk(o.x+x,o.y+y));if(k!==undefined)out.push(k);}return out;}
function water(i){let n=0;const l=canTargets(i);for(const k of l){const p=S.plots[k];let t=0;if(tideCan()&&p.c&&!p.ti&&!plotReady(p)){p.ti=t=1;const q=PLOT_POS[k];emit(q.x,q.y-10,5,['#ffd166','#ade8f4'],60,0.7,3,-30);}if(wet(k)||t)n++;}if(rareOn('flask'))pourFx(l);lifeXP('farm',n);
  S.stats.watered+=Math.max(1,n);SFX.drip();checkQuests();save();}
function harvest(i){reap(i);save();}
function shipAll(){let g=0,n=0,fish=0;for(const k in S.inv){if(ITEMS[k]&&(ITEMS[k].k==='crop'||ITEMS[k].k==='fish')){if(S.lock[k])continue;const q=S.inv[k]-keepOf(k);if(q<=0)continue;g+=sellSum(k,q);mktSold(k,q);n+=q;if(ITEMS[k].k==='fish')fish+=q;S.inv[k]-=q;if(!S.inv[k])delete S.inv[k];}}
  if(!n){toast(Object.keys(S.inv).some(k=>keepOf(k))?'Nothing to ship: you keep everything that is in your bag.':'Nothing to ship. Harvest crops or catch fish first!');return;}earn(g);S.stats.shipped+=n-fish;SFX.coin();popText(island.bin.x,island.bin.y-30,`+${g}g`,'#ffd166',1);toast(`Shipped ${[n-fish?`${n-fish} crop${n-fish>1?'s':''}`:'',fish?`${fish} fish`:''].filter(Boolean).join(' and ')} for ${g}g`);checkQuests();save();}

/* ---------- dungeon generation ---------- */
/* B5 Warden, B10 Serpent, then the Abyss rotates: B15 Mother, B20 the Drowned Bell, B25 Warden, B30 Serpent, B35 Mother... */
function bossKind(n){if(n===RAIDF)return'titan';if(VF(n))return null;if(n%5)return null;if(n<=10)return n===5?'warden':'serpent';return['mother','keeper','warden','serpent'][(n/5-3)%4];}
function makeMob(t,x,y,sc){const m=MOBS[t],hk=sc*mobHpK();return{t,x,y,r:m.r,hp:m.hp*hk,max:m.hp*hk,dmg:Math.round(m.dmg*sc*mobDmK()),spd:m.spd*mobK()[3],hurtT:0,hitCd:0,wob:Math.random()*6,st:'move',stT:1+Math.random()*2,vx:0,vy:0,dir:Math.random()<0.5?1:-1,aggro:false,lx:0,ly:0};}
function makeBoss(kind,n){if(kind==='titan')return makeTitan();const Z=bossStats(kind,n);
  if(kind==='warden'){const mx=Z.hp;return{kind,x:17*T,y:7.5*T,r:34,hp:mx,max:mx,dm:Z.dm,atkT:2,atk:null,stance:null,stanceT:5,learned:[],speech:null,hurtT:0,contactCd:0,feared:false,enraged:false,alive:true};}
  if(kind==='keeper')return{kind,x:18*T,y:7.5*T,r:36,hp:Z.hp,max:Z.hp,dm:Z.dm,atkT:2.4,atk:null,stance:null,stanceT:5,learned:[],speech:null,hurtT:0,contactCd:0,feared:false,enraged:false,alive:true,summons:0,quiet:0};
  if(kind==='mother'){const mx=Z.hp;return{kind,x:18*T,y:7.5*T,r:36,hp:mx,max:mx,dm:Z.dm,atkT:2.2,atk:null,stance:null,stanceT:5,learned:[],speech:null,hurtT:0,contactCd:0,feared:false,enraged:false,alive:true,face:-1,dark:0,summons:0};}
  const mx=Z.hp;
  const b={kind,x:18*T,y:7.5*T,r:30,hp:mx,max:mx,dm:Z.dm,atkT:2.5,atk:null,stance:null,stanceT:6,learned:[],speech:null,hurtT:0,contactCd:0,feared:false,enraged:false,alive:true,ang:Math.PI,trail:[],tx:12*T,ty:7.5*T,tT:0,summons:0,spd:110};
  for(let i=0;i<200;i++)b.trail.push({x:b.x+i*2.5,y:b.y});return b;}
function enterFloor(n,seed,party){hallOut();CLEAN=0;DCAST={};const from=scene==='dungeon'&&D?D.floor:0;
  scene='dungeon';zoom=1;buildMode=false;proj=[];parts=[];fighting=false;
  const sd=seed||1+Math.floor(Math.random()*1.9e9),R=rand(sd),th=themeFor(n),bk=bossKind(n);
  D={floor:n,seed:sd,direct:from!==n-1,k:party||1,w:26*T,h:15*T,th,rocks:[],nodes:[],mobs:[],chest:null,zones:[],cleared:false,boss:null,bossIntro:bk?2:0,exit:{x:1.4*T,y:7.5*T},down:{x:24.5*T,y:7.5*T},crystals:[],lights:[]};
  if(n>S.maxFloor&&n<LV0)S.maxFloor=n;P.hp=Math.min(P.hp,maxHp());P.dashT=0;P.inv=1.2;artsReset();
  if(bk){D.boss=makeBoss(bk,n);if(n===RAIDF)setWells();else setTwist(D,n);bossArena(R);P.x=3.2*T;P.y=7.5*T;}else if(n===HALLF){bossArena(R);hallIn();}else fillMap(depOf(n),R,th);foesIn();cartsIn();
  D.bg=buildFloorBG(D,R);if(VF(n))volcMap(n);
  showBanner(n===HALLF?'PRACTICE HALL':n===RAIDF?'REEF TITAN':VF(n)?`LEVEL ${vLvl(n)}`:`B${n}`,(n===HALLF?'Nothing counts in here':th.name)+(bk?' · '+(twistOf()?twistOf().n.toUpperCase()+' ':'')+'BOSS':''),`rgb(${th.acc})`);SFX.portal();dgStart(n);checkQuests();updateTopbar();save();
}
function elevatorFloors(){const f=[1];for(let k=6;k<=S.maxFloor;k+=5)f.push(k);return f;}

/* ---------- boss memory ---------- */
function bossSay(b,s){if(b)b.speech={s,t:3.8};}
function startFight(b){fighting=true;FT0=performance.now();const m=S.mem[b.kind];m.attempts++;fightUse={};fightDmg={};fightCounters=0;
  b.learned=Object.keys(m.use).filter(s=>m.use[s]>=6&&classDmgSkills().includes(s)).sort((a,c)=>m.use[c]-m.use[a]).slice(0,2);
  bossSay(b,introLine(b));if(twistOf())toast(`${twistOf().e} ${twistOf().n} boss: ${twistOf().d.toLowerCase()}.`);if(b.kind==='warden')SFX.roar();else if(b.kind==='keeper')tollSound(1);else SFX.hiss();addShake(8);save();}
function introLine(b){const m=S.mem[b.kind],L=BOSSLINES[b.kind],a=m.attempts,fav=b.learned[0],o=[];
  if(a===1)return L.first;if(m.wins>0)o.push(L.won);if(m.lastDeath&&L.last[m.lastDeath])o.push(L.last[m.lastDeath]);if(fav)o.push(L.fav(SK[fav].name));if(a>=4)o.push(L.many(a));if(m.feared)o.push(L.fear(SK[m.feared].name));
  if(!o.length)o.push("Back again? Good. I was bored.");return pick(o);}
function deathLine(b,src){const m=S.mem[b.kind],L=BOSSLINES[b.kind];let top=null,tv=0;for(const s in fightUse)if(fightUse[s]>tv){tv=fightUse[s];top=s;}
  let jab='';if(fightCounters>=2)jab=`I countered your ${SK[top||'slash'].name} ${fightCounters} times. You never learn.`;else if(top&&tv>=2)jab=L.jab[top]||`All that ${SK[top].name} and you still fell.`;else if(!top)jab="You didn't even swing at me.";
  const n=m.attempts,next=ordinal(n+1);let bye;
  if(n<=1)bye="Good luck next time, farmer. You'll need it.";
  else if(n<=3)bye=pick(["Better luck next time. Maybe try something new?","Run home to your crops. I'll be here."]);
  else if(n<10)bye=pick([`Better luck next time... uhum, the ${next} time, I guess?`,`That's ${n} tries. I'm starting to enjoy this.`,`See you for round ${n+1}. I'll be waiting.`]);
  else bye=pick([L.rent(n),`Better luck next time... the ${next} time, I guess? I've stopped counting. No I haven't.`]);
  return [L.cause[src]||"Down already?",jab,bye].filter(Boolean).join(' ');}
function checkLearn(b,s){if(!DMG_SKILLS.includes(s)||b.learned.includes(s)||b.learned.length>=2)return;if(fightUse[s]>=6){b.learned.push(s);bossSay(b,BOSSLINES[b.kind].learn(SK[s].name));b.stanceT=Math.min(b.stanceT,1.5);}}
function endFightMemory(b){const m=S.mem[b.kind];let best=null,bv=0;for(const s in fightDmg)if(fightDmg[s]>bv){bv=fightDmg[s];best=s;}if(best)m.feared=best;}
/* the first bosses give twice the scales: they are what the second tier of gear waits for, and beating a boss must stay the shorter way to it */
const scaleK=()=>D.floor<=15?2:1;
function bossDefeated(b){
  const again=S.bossAt&&S.bossAt[D.floor]===S.day&&D.direct;b.alive=false;fighting=false;const m=S.mem[b.kind];if((D.taken||0)<3&&!HN('b3'))dUp('b3');if(!again)m.wins++;(S.bossAt=S.bossAt||{})[D.floor]=S.day;if(!again)(S.bossT=S.bossT||{})[D.floor]=Date.now();endFightMemory(b);const first=m.wins===1&&!again,cyc=Math.floor((D.floor-1)/10),pg=again||b.kind==='titan'?0:bossGold(b.kind,D.floor,D.direct);let sub;
  if(again)sub='You had your reward for it today. Thank you for helping!';
  else if(b.kind==='warden'){const ns=(2+cyc)*scaleK()+(first?1:0);add('scale',ns);add('core',2);earn(pg);sub=`+${ns} 🐉 · +2 🪨 · +${pg}g`;if(first){S.furn.trophy_warden=(S.furn.trophy_warden||0)+1;sub+=' · Warden Trophy';}}
  else if(b.kind==='titan')sub=titanWon(b,first);
  else if(b.kind==='keeper'){const nb=5+cyc;add('bronze',nb);add('scale',5+cyc);add('heart',1);earn(pg);sub=`+${nb} ${ITEMS.bronze.e} · +${5+cyc} 🐉 · +1 💙 · +${pg}g`;if(first){S.furn.trophy_bell=(S.furn.trophy_bell||0)+1;sub+=' · Drowned Bell Trophy';}}
  else if(b.kind==='mother'){add('lantern',5);add('ink',5);add('scale',(4+cyc)*scaleK());earn(pg);sub=`+5 🏮 · +5 🫧 · +${(4+cyc)*scaleK()} 🐉 · +${pg}g`;if(first){S.furn.trophy_mother=(S.furn.trophy_mother||0)+1;sub+=' · Lantern Trophy';}}
  else{add('heart',1);add('pearl',4);add('scale',(3+cyc)*scaleK());earn(pg);sub=`+1 💙 · +4 🔮 · +${(3+cyc)*scaleK()} 🐉 · +${pg}g`;if(first){S.furn.trophy_serpent=(S.furn.trophy_serpent||0)+1;sub+=' · Serpent Trophy';}}
  if(!again)bossThanks(b.kind);if(!again)rareRoll(b);if(!again)gainXP({warden:200,serpent:500,mother:700,keeper:900,titan:1100}[b.kind]);S.stats.kills++;
  bossSay(b,BOSSLINES[b.kind].defeat);showBanner(b.kind==='keeper'?'THE BELL IS QUIET':BOSSLINES[b.kind].name.toUpperCase()+' DEFEATED',sub,'#e0aaff');
  emit(b.x,b.y,70,['#c77dff','#e0aaff','#ffd60a','#ffffff','#4cc9f0'],340,1.3,5);addShake(14);SFX.win();
  proj=proj.filter(p=>p.from!=='b');D.cleared=true;for(const m of D.mobs)m.died=true;D.mobs=[];
  if(b.kind==='serpent'&&!S.ending){S.ending=true;setTimeout(()=>openEnding(),3400);}
  checkQuests();save();
}

/* ---------- combat ---------- */

function targets(){if(scene!=='dungeon'||!D)return[];const t=D.mobs.filter(m=>m.hp>0&&!hid(m));for(const n of D.nodes)if(n.hp>0&&!n.ore)t.push(n);if(D.boss&&D.boss.alive&&!D.bossIntro)t.push(D.boss);return t;}
function autoFace(){if(mouseFace())return;let best=null,bd=380;for(const t of targets()){if(t.node)continue;const d=dist(P,t);if(d<bd&&los(P,t)){bd=d;best=t;}}
  if(!best){bd=110;for(const t of targets()){const d=dist(P,t);if(d<bd&&los(P,t)){bd=d;best=t;}}}
  if(best){const d=Math.max(1,bd);P.fx=(best.x-P.x)/d;P.fy=(best.y-P.y)/d;}}
function leech(){const n=gearPerk('leech');if(n&&P.hp>0&&P.hp<maxHp()){P.hp=Math.min(maxHp(),P.hp+n);popText(P.x,P.y-34,'+'+n,'#95d5b2');}}
function hit(t,base,skill,mul){
  let d=(base+gearDmg())*dmgMul()*(mul||1)*(MAGIC.has(skill)?1+gearPerk('spell'):1)*rankMul(skill)*(t.node?1:clsMul(skill));const el=elOf(skill),ek=elMul(t,el);d*=ek;if(P.edgeEl&&el===P.edgeEl&&(P.edgeT>0||P.tipN>0||P.tipOff)&&(skill===primSkill()||SKILLS[skill].el==='w'))d*=1.15;if(t.mark>0)d*=t.mkm||1.2;d*=t.node?1:chainMul(t,skill);if(D&&t!==D.boss&&!t.node){d*=mobGuard(t);t.lel=el;}
  if(ek!==1&&!t.node){{const q=elBit(t,el);if(q&&(q===1||q===8)===ek>1)learnDex(kindOf(t),q);}if(!(t.tagT>time)){t.tagT=time+1.6;popText(t.x,t.y-t.r-26,ek>1?`WEAK ${ELS[el].e}`:`RESISTS ${ELS[el].e}`,ek>1?'#ffd166':'#adb5bd');}}
  if(el&&!t.node){d*=1+charms(el)*CHUP+(ward(el)?OFFUP:0);if(t.grit>0)d*=1.08;if(P.dimT>0)d*=0.88;d*=rankGuard(t,ek);if(el==='shadow'&&P.hp>0&&!(P.drT>time)){P.drT=time+0.5;P.hp=Math.min(maxHp(),P.hp+Math.max(1,maxHp()*0.008));}}
  const crit=Math.random()<gearPerk('crit');if(crit)d*=2;const col=el?ELS[el].col:SK[skill].col,small=(mul||1)<0.5;
  if(D&&D.hall&&!t.node){hallHit(t,d,skill,el,crit,small,col);return;}deedHit(t,skill);
  if(D&&t===D.boss){const b=t;if(!fighting)return;
    if(b.stance&&b.stance.skill===skill){
      b.stance=null;coHit(b,0,9);fightCounters++;bossSay(b,BOSSLINES[b.kind].counter(SK[skill].name));const a0=Math.atan2(P.y-b.y,P.x-b.x);
      for(let i=-1;i<=1;i++){const a=a0+i*0.18;proj.push({x:b.x,y:b.y,vx:Math.cos(a)*430,vy:Math.sin(a)*430,r:8,dmg:Math.round(14*b.dm),from:'b',src:'counter',life:2});}
      popText(b.x,b.y-b.r-14,'COUNTER!','#ff5d73',1);fx.push({type:'ring',x:b.x,y:b.y,t:0.35,col:'255,93,115'});SFX.counter();addShake(7);return;}
    if(S.mem[b.kind].feared===skill){d*=ek>1?1.2:1.4;if(!b.feared){b.feared=true;bossSay(b,BOSSLINES[b.kind].afraid);}}
    d*=b.stag>0?GUARD_OPEN:b.kind==='titan'?0.18:GUARD_UP;if(skill==='slash')leech();coHit(b,d,0,el);b.hp=coGuest()?Math.max(1,b.hp-d):Math.max(b.hp-d,phaseGate(b));b.hurtT=0.1;if(!coGuest())headHit(b,d);fightDmg[skill]=(fightDmg[skill]||0)+d;if(!small){freezeT=0.035;addShake(3);}emit(t.x,t.y,small?3:10,[col,'#ffffff'],220,0.35,3);SFX.hit();
    popText(t.x+rnd(-12,12),t.y-t.r,String(Math.round(d))+(crit?'!':''),crit?'#ffd166':ek>1?'#ffe08a':ek<1?'#ced4da':'#fff',crit);if(b.hp<=0)bossDefeated(b);else applyEl(b,el,d);return;}
  if(t.node){t.hp-=d;t.hurtT=0.1;emit(t.x,t.y,6,t.kind==='coral'?['#ff8fab','#ffc2d1']:['#c77dff','#e0aaff'],150,0.3,3);SFX.hit();
    if(t.hp<=0){const n=t.kind==='coral'?2+(Math.random()<0.4?1:0):1+(Math.random()<0.5?1:0);add(t.kind,n);popText(t.x,t.y-10,`+${n} ${ITEMS[t.kind].e}`,'#ffd166');SFX.breakit();emit(t.x,t.y,20,t.kind==='coral'?['#ff8fab','#ffc2d1','#ffffff']:['#9d4edd','#e0aaff','#ffffff'],220,0.6,4,300);}return;}
  if(skill==='slash')leech();t.hp-=d;coHit(t,d,0,el);t.hurtT=0.1;const k=Math.max(1,dist(P,t));if(t.t!=='golem'){const pu=small?(skill==='jet'?9:3):el==='wind'?28:16;if(skill!=='pool'&&skill!=='umbra'&&skill!=='cyclone')shove(t,(t.x-P.x)/k*pu,(t.y-P.y)/k*pu);}t.aggro=true;
  emit(t.x,t.y,small?3:7,[col,'#ffffff'],180,0.3,3);if(D.floor>5)for(const o of D.mobs)if(o.hp>0&&!o.aggro&&o.t!=='mender'&&!hid(o)&&dist(o,t)<190&&los(o,t)){o.aggro=true;o.stT=Math.max(o.stT,0.5);}/* it calls the others */
  SFX.hit();popText(t.x+rnd(-10,10),t.y-t.r,String(Math.round(d))+(crit?'!':''),crit?'#ffd166':ek>1?'#ffe08a':ek<1?'#ced4da':'#fff',crit);
  if(t.hp<=0)mobDie(t);else{breakOff(t,skill);applyEl(t,el,d);}
}
function mobDie(t){if(t.died)return;if(D&&D.hall){t.hp=t.max;return;}deedKill();t.died=true;if(D&&D.dg&&S.dg&&S.dg.k==='el'&&t.lel===S.dg.el)D.dg.k++;t.hp=Math.min(0,t.hp);const m=MOBS[t.t];if(t.t==='mender'){emit(t.x,t.y,16,['#80ed99','#ffffff'],200,0.6,4,300);SFX.gel();return;}if(!called(t))D.kc=(D.kc||0)+1;const RK1=RNK[t.rk]||{loot:1,gold:1,xp:1};let n=1+(Math.random()<0.3?1:0);if(pot('pluck')&&Math.random()<0.3)n*=2;n*=RK1.loot;if(Math.random()<ringPerk('luck'))n*=2;ringFeast();if(!RAREMAT.includes(m.drop)&&sharpEye()){n++;popText(t.x,t.y-46,'👁️','#fff');}add(m.drop,n);const g=Math.round(RK1.gold*(m.gold*(1+depOf(D.floor)*0.3)*(1+(mobHpK()-1)*0.25)+rnd(0,3))*(S.lucky?1.25:1));earn(g);gainXP(Math.round(RK1.xp*m.xp*(1+0.1*depOf(D.floor))*(1+(mobHpK()-1)*0.25)));S.stats.kills++;
  popText(t.x,t.y-12,`+${n}${ITEMS[m.drop].e} +${g}g`,'#9be564');emit(t.x,t.y,16,t.t==='slime'?['#7bd389','#b7efc5']:['#ffffff','#adb5bd',SK.slash.col],200,0.6,4,300);SFX.gel();
  foeDied(t);
  if(!D.boss&&!D.cleared&&D.kc>=D.need){D.cleared=true;toast(noDown(D.floor)?'The treasure of the mountain is open!':'The way down is open! Find the purple portal.');SFX.portal();}}
function dashHits(){if(!P.dashHit)return;for(const t of targets()){if(P.dashHit.has(t))continue;if(dist(P,t)<P.r+t.r+6){P.dashHit.add(t);hit(t,S.cls==='ranger'?16:24,P.dashS||'dash');}}}
function hurt(d,src,soft){
  if(P.dodT>0&&P.hp>0&&!dead&&!soft&&src!=='contact'&&src!=='puddle')perfect();
  if(P.inv>0||P.hp<=0||dead)return;d=Math.round(d*steady());
  if(P.parT>0){dUp('turn');parried();return;}
  if(P.shieldT>0){P.inv=0.3;if(src!=='puddle'&&!soft)dUp('turn');popText(P.x,P.y-30,'BLOCKED','#ff8fab');emit(P.x,P.y-10,8,['#ff8fab','#ffffff'],140,0.3,3);tone(900,0.06,'triangle',0.04);return;}
  if(D&&D.hall){hallHurt(d,src);return;}
  if(Math.random()<gearPerk('dodge')){P.inv=0.4;popText(P.x,P.y-30,'DODGED','#80ed99');return;}
  const HE=hurtEl(src);d=Math.max(1,Math.round(d*(ward(HE)?1-OFFWARD:1)*(P.crackT>0?1.1:1)*(1-gearPerk('guard'))*(P.holdT>0?0.7:1)*(pot('pstone')?0.75:1)));if(P.bub>0){const a=Math.min(P.bub,d);P.bub-=a;d-=a;popText(P.x+16,P.y-44,`${a} soaked`,'#bde0fe');if(P.bub<=0){P.bub=0;SFX.gel();emit(P.x,P.y-10,14,['#bde0fe','#ffffff'],180,0.5,3);}if(d<=0){P.inv=0.5;return;}}P.hp-=d;CLEAN=0;if(D){D.taken=(D.taken||0)+1;if(D.dg)D.dg.hits++;}P.inv=0.6;P.lastHitBy=src;addShake(6);rumble(Math.min(1,0.35+d/60),160);SFX.hurt();emit(P.x,P.y-10,10,['#ff5d73','#ffb3c1'],160,0.4,3);popText(P.x,P.y-30,'-'+d,'#ff5d73');if(HATT&&has(HATT,'vamp')&&HATT.hp>0&&!coGuest()){HATT.hp=Math.min(HATT.max,HATT.hp+HATT.max*0.07);popText(HATT.x,HATT.y-HATT.r,'+','#80ed99');}elTouch(HE,d);
  if(P.hp<=0)die(src);
}
function die(src){
  if(phoenix())return;
  if(coDown(src))return;
  dead=true;S.stats.deaths++;let msg,who='';
  if(fighting&&D&&D.boss&&D.boss.alive){const b=D.boss;S.mem[b.kind].lastDeath=src;endFightMemory(b);msg=deathLine(b,src);who=BOSSLINES[b.kind].name;b.speech=null;}
  else if(!D)msg='Too close to your own bomb. Teo carried you to bed.';
  else msg=pick([`The Grotto claimed you on ${flName(D?D.floor:1)}.`,`Knocked out on ${flName(D?D.floor:1)}. The slimes will talk about this for weeks.`,`${flName(D?D.floor:1)} was too much today. Eat something before going down!`]);
  fighting=false;toastMsg=null;banner=null;SFX.die();save();setTimeout(()=>showDeath(who,msg),800);
}
function respawn(){landOff();dead=false;P.en=maxEn();const lost=Math.floor(S.gold*0.1);S.gold-=lost;goIsland(homePoint());P.hp=maxHp();P.inv=1.5;P.buff=null;potsOff();
  toast(lost>0?`You wake up at home. Lost ${lost}g.`:'You wake up at home.');}
function openChest(c){if(VF(D.floor)){volcChest(c);return;}c.open=true;const f=D.floor,g=Math.round(25*f+rnd(0,30));earn(g);const pool=f<6?['gel','shell','wing','coral']:f<11?['coral','pearl','core','fang']:['pearl','core','fang','ink','lantern'];const got=[];
  for(let i=0;i<2+Math.floor(Math.random()*2);i++){const it=pick(pool),n=1+Math.floor(Math.random()*2);add(it,n);got.push(`${n}${ITEMS[it].e}`);}
  SFX.chest();emit(c.x,c.y,26,['#ffd166','#ffffff','#f77f00'],220,0.8,4,200);popText(c.x,c.y-30,`+${g}g ${got.join(' ')}`,'#ffd166',1);save();}

/* ---------- boss AI ---------- */
function endAtk(b){b.atk=null;b.atkT=(b.kind==='warden'?(b.enraged?1.0:1.5):b.kind==='mother'?(b.enraged?0.9:1.5):(b.enraged?1.25:1.9))*(D.twist==='restless'?0.62:1)*phaseWait(b);twistMark(b);}
function wchoose(b,opts){const m=S.mem[b.kind],w=opts.map(o=>o===m.lastDeath?3:1);let r=Math.random()*w.reduce((x,y)=>x+y,0);for(let i=0;i<opts.length;i++){r-=w[i];if(r<=0)return opts[i];}return opts[0];}
function bossStance(b,dt){
  guardTick(b,dt);
  if(b.stance){b.stance.t-=dt;if(b.stance.t<=0)b.stance=null;}
  else if(b.learned.length&&!coGuest()){b.stanceT-=dt;if(b.stanceT<=0){const s=pick(b.learned);b.stance={skill:s,t:2.4};b.stanceT=5+Math.random()*3;bossSay(b,BOSSLINES[b.kind].stance(SK[s].name));}}
  if(b.hp<b.max*0.5&&!b.enraged){b.enraged=true;bossSay(b,BOSSLINES[b.kind].enrage);if(b.kind==='serpent'){b.spd=150;SFX.hiss();}else SFX.roar();addShake(10);}
}
function updateWarden(b,dt){
  const Q=coBossTarget(b);
  b.hurtT=Math.max(0,b.hurtT-dt);b.contactCd=Math.max(0,b.contactCd-dt);bossStance(b,dt);
  if(b.enraged&&Math.random()<dt*12)emit(b.x+rnd(-30,30),b.y+20,1,['#c77dff','#9d4edd'],40,0.8,3,-60);
  const a=b.atk,dm=b.dm;
  if(!a){b.atkT=coGuest()?9:b.atkT-dt;const d=dist(Q,b);if(d>120){b.x+=(Q.x-b.x)/d*45*dt;b.y+=(Q.y-b.y)/d*45*dt;}
    if(b.atkT<=0){const c=wchoose(b,b.noSlam>time?['charge','ring']:['charge','ring','slam']);const d2=Math.max(1,dist(Q,b));
      b.atk=c==='charge'?{type:'charge',phase:'tele',t:0.75,dx:(Q.x-b.x)/d2,dy:(Q.y-b.y)/d2}:c==='ring'?{type:'ring',t:0.6}:{type:'slam',t:0.95,T:0.95,x:Q.x,y:Q.y,r:75};}}
  else{a.t-=dt;
    if(a.type==='charge'){if(a.phase==='tele'&&a.t<=0){a.phase='go';a.t=0.55;noise(0.3,0.08,500,'bandpass');}
      else if(a.phase==='go'){b.x+=a.dx*560*dt;b.y+=a.dy*560*dt;if(Math.random()<0.6)emit(b.x,b.y+20,1,'#5a4a6e',60,0.5,5);if(dist(P,b)<P.r+b.r)hurt(20*dm,'charge');const wl=b.x<=3*T+b.r+1||b.x>=D.w-b.r-11||b.y<=b.r+31||b.y>=D.h-b.r-31;if(wl&&a.hitW){endAtk(b);if(!coGuest()){b.stag=1.6;comboTxt(b,'DAZED!','#ffd166');}SFX.slam();addShake(9);}else{a.hitW=wl;if(a.t<=0)endAtk(b);}}}
    if(a.type==='ring'&&a.t<=0){const n=b.enraged?16:12;for(let i=0;i<n;i++){const ang=i/n*Math.PI*2+Math.random()*0.2;proj.push({x:b.x,y:b.y,vx:Math.cos(ang)*210,vy:Math.sin(ang)*210,r:9,dmg:Math.round(10*dm),from:'b',src:'ring',life:3});}SFX.ring();endAtk(b);}
    if(a.type==='slam'&&a.t<=0){if(Math.hypot(P.x-a.x,P.y-a.y)<a.r+P.r)hurt(25*dm,'slam');fx.push({type:'boom',x:a.x,y:a.y,r:a.r,t:0.35,col:'255,93,115'});emit(a.x,a.y,26,['#6c5a80','#a594bf','#ff5d73'],260,0.6,5,400);addShake(10);SFX.slam();endAtk(b);}}
  b.x=clamp(b.x,3*T+b.r,D.w-b.r-10);b.y=clamp(b.y,b.r+30,D.h-b.r-30);
  const charging=b.atk&&b.atk.type==='charge'&&b.atk.phase==='go';
  if(!charging&&dist(P,b)<P.r+b.r&&b.contactCd<=0){hurt(10*dm,'contact');b.contactCd=0.8;}
}
function updateSerpent(b,dt){
  const Q=coBossTarget(b);
  b.hurtT=Math.max(0,b.hurtT-dt);b.contactCd=Math.max(0,b.contactCd-dt);bossStance(b,dt);
  const a=b.atk,dm=b.dm;let spd=b.spd;
  if(a&&a.type==='lunge')spd=a.phase==='tele'?15:640;else if(a&&(a.type==='wave'||a.type==='spout'))spd=b.spd*0.6;
  if(!(a&&a.type==='lunge')){b.tT-=dt;if(b.tT<=0||Math.hypot(b.tx-b.x,b.ty-b.y)<40){b.tT=2+Math.random()*1.5;const toP=Math.random()<0.55;b.tx=toP?Q.x+rnd(-120,120):rnd(4*T,D.w-3*T);b.ty=toP?Q.y+rnd(-100,100):rnd(2.5*T,D.h-2.5*T);}
    b.ang+=clamp(angDiff(Math.atan2(b.ty-b.y,b.tx-b.x),b.ang),-2.6*dt,2.6*dt);}
  else if(a.phase==='tele')b.ang+=clamp(angDiff(Math.atan2(Q.y-b.y,Q.x-b.x),b.ang),-6*dt,6*dt);
  b.x+=Math.cos(b.ang)*spd*dt;b.y+=Math.sin(b.ang)*spd*dt;
  if(b.x<3.5*T||b.x>D.w-1.5*T)b.ang=Math.PI-b.ang;if(b.y<1.8*T||b.y>D.h-1.8*T)b.ang=-b.ang;
  b.x=clamp(b.x,3.5*T,D.w-1.5*T);b.y=clamp(b.y,1.8*T,D.h-1.8*T);
  /* one point for every 2.2 of way, so the body keeps its length and stays closed when it charges */
  for(let q=b.trail[0],g=0,l;g++<200&&(l=Math.hypot(b.x-q.x,b.y-q.y))>=2.2;q=b.trail[0])b.trail.unshift({x:q.x+(b.x-q.x)/l*2.2,y:q.y+(b.y-q.y)/l*2.2});if(b.trail.length>200)b.trail.length=200;
  if(!a){b.atkT=coGuest()?9:b.atkT-dt;if(b.atkT<=0){
      if(b.hp<b.max*0.6&&b.summons<2&&Math.random()<0.35)b.atk={type:'summon',t:0.8};
      else{const c=wchoose(b,['wave','spout','lunge']);
        if(c==='wave')b.atk={type:'wave',t:0.95,T:0.95,left:Q.x>D.w/2,gap:clamp(Q.y+rnd(-140,140),2.5*T,D.h-2.5*T)};
        else if(c==='spout'){const spots=[];const n=b.enraged?4:3;for(let i=0;i<n;i++)spots.push({delay:i*0.45,t:0.8,T:0.8,r:62,x:0,y:0,on:false,done:false});b.atk={type:'spout',spots};}
        else b.atk={type:'lunge',phase:'tele',t:0.7};}}}
  else{
    if(a.type==='lunge'){a.t-=dt;if(a.phase==='tele'&&a.t<=0){a.phase='go';a.t=0.55;noise(0.3,0.1,500,'bandpass');}else if(a.phase==='go'){if(dist(P,b)<P.r+b.r)hurt(26*dm,'lunge');if(a.t<=0)endAtk(b);}}
    if(a.type==='wave'){a.t-=dt;if(a.t<=0){const x0=a.left?2.4*T:D.w-1.2*T,vx=a.left?250:-250;for(let y=1.4*T;y<D.h-1.2*T;y+=34){if(Math.abs(y-a.gap)<72)continue;proj.push({x:x0,y,vx,vy:0,r:13,dmg:Math.round(18*dm),from:'b',src:'wave',life:6,wave:1});}SFX.splash();endAtk(b);}}
    if(a.type==='spout'){for(const s of a.spots){if(s.done)continue;if(!s.on){s.delay-=dt;if(s.delay<=0){s.on=true;s.x=P.x+rnd(-20,20);s.y=P.y+rnd(-20,20);}}else{s.t-=dt;if(s.t<=0){s.done=true;if(Math.hypot(P.x-s.x,P.y-s.y)<s.r+P.r)hurt(24*dm,'spout');fx.push({type:'boom',x:s.x,y:s.y,r:s.r,t:0.35,col:'76,201,240'});emit(s.x,s.y,22,['#4cc9f0','#90e0ef','#ffffff'],260,0.7,4,400);SFX.splash();addShake(6);}}}if(a.spots.every(s=>s.done))endAtk(b);}
    if(a.type==='summon'){a.t-=dt;if(a.t<=0){if(!coGuest())for(let i=0;i<2;i++){const e=makeMob('eel',clamp(b.x+rnd(-90,90),4*T,D.w-2*T),clamp(b.y+rnd(-90,90),2*T,D.h-2*T),mobScale(D.floor));e.aggro=true;D.mobs.push(e);emit(e.x,e.y,16,['#4cc9f0','#ffffff'],160,0.5,3);}b.summons++;bossSay(b,'Rise, my children!');SFX.splash();endAtk(b);}}
  }
  if(b.contactCd<=0&&!(a&&a.type==='lunge'&&a.phase==='go')){let h=dist(P,b)<P.r+b.r;if(!h)for(let i=14;i<b.trail.length;i+=12){const s=b.trail[i];if(Math.hypot(P.x-s.x,P.y-s.y)<P.r+17){h=true;break;}}if(h){hurt(12*dm,'contact');b.contactCd=0.8;}}
}

/* Lantern Mother: snuffs the light and bites, fires beams from her lure, sprays spirals of ink */
const lureOf=b=>({x:b.x+b.face*46,y:b.y-44});
const beamAngles=a=>a.fan?[a.ang-0.38,a.ang,a.ang+0.38]:[a.ang];
function updateMother(b,dt){
  const Q=coBossTarget(b);
  b.hurtT=Math.max(0,b.hurtT-dt);b.contactCd=Math.max(0,b.contactCd-dt);bossStance(b,dt);
  const a=b.atk,dm=b.dm,d=Math.max(1,dist(Q,b)),ux=(Q.x-b.x)/d,uy=(Q.y-b.y)/d;
  if(!(a&&a.phase==='go')&&Math.abs(Q.x-b.x)>12)b.face=Q.x<b.x?-1:1;
  b.dark=clamp(b.dark+(a&&a.type==='bite'?2.6:-1.6)*dt,0,roomLit()?0.1:b.burn>0?0.45:1);
  if(!a){b.atkT=coGuest()?9:b.atkT-dt;const k=d>210?1:d<130?-0.7:0;b.x+=(ux*k*55-uy*26)*dt;b.y+=(uy*k*55+ux*26)*dt;
    if(b.atkT<=0){
      if(b.hp<b.max*0.6&&b.summons<2&&Math.random()<0.4)b.atk={type:'summon',t:0.8};
      else{const c=wchoose(b,['bite','beam','ink']);
        b.atk=c==='bite'?{type:'bite',phase:'dark',t:1.3}:c==='beam'?{type:'beam',phase:'tele',t:1.05,ang:Math.atan2(uy,ux),fan:b.enraged}:{type:'ink',t:1.7,shot:0,ang:Math.random()*6.28};
        if(c==='bite')tone(420,0.8,'sine',0.05,-340);}}}
  else{a.t-=dt;
    if(a.type==='bite'){
      if(a.phase==='dark'){const k=d>190?1:d<150?-0.6:0;b.x+=(ux*k*150-uy*120)*dt;b.y+=(uy*k*150+ux*120)*dt;if(a.t<=0){a.phase='tele';a.t=b.enraged?0.55:0.7;a.dx=ux;a.dy=uy;tone(980,0.2,'square',0.04,200);}}
      else if(a.phase==='tele'){if(a.t<=0){a.phase='go';a.t=0.5;noise(0.3,0.1,500,'bandpass');}}
      else{b.x+=a.dx*640*dt;b.y+=a.dy*640*dt;if(dist(P,b)<P.r+b.r)hurt(24*dm,'bite');if(a.t<=0){if(b.enraged&&!a.again){b.atk={type:'bite',phase:'dark',t:0.7,again:1};}else endAtk(b);}}}
    else if(a.type==='beam'){const l=lureOf(b);
      if(a.phase==='tele'){if(a.t>0.4)a.ang+=clamp(angDiff(Math.atan2(Q.y-l.y,Q.x-l.x),a.ang),-3*dt,3*dt);else if(!a.lock){a.lock=true;a.x=l.x;a.y=l.y;}
        if(a.t<=0){a.phase='go';a.t=0.35;SFX.counter();addShake(6);}}
      else{for(const g of beamAngles(a)){const rx=P.x-a.x,ry=P.y-a.y,f=rx*Math.cos(g)+ry*Math.sin(g),s=Math.abs(-rx*Math.sin(g)+ry*Math.cos(g));if(f>0&&s<12+P.r)hurt(20*dm,'beam');}if(a.t<=0)endAtk(b);}}
    else if(a.type==='ink'){a.shot-=dt;if(a.shot<=0&&a.t>0){a.shot=b.enraged?0.13:0.17;a.ang+=0.36;for(let i=0;i<3;i++){const g=a.ang+i*Math.PI*2/3;proj.push({x:b.x,y:b.y,vx:Math.cos(g)*165,vy:Math.sin(g)*165,r:8,dmg:Math.round(11*dm),from:'b',src:'ink',life:3.4,ink:1});}tone(260,0.05,'sine',0.03,-90);}if(a.t<=0)endAtk(b);}
    else if(a.type==='summon'&&a.t<=0){if(!coGuest())for(let i=0;i<2;i++){const e=makeMob('jelly',clamp(b.x+rnd(-110,110),4*T,D.w-2*T),clamp(b.y+rnd(-110,110),2*T,D.h-2*T),mobScale(D.floor));e.aggro=true;D.mobs.push(e);emit(e.x,e.y,16,['#c77dff','#ffffff'],160,0.5,3);}b.summons++;bossSay(b,'Wake up, little ones.');SFX.splash();endAtk(b);}}
  b.x=clamp(b.x,3*T+b.r,D.w-b.r-10);b.y=clamp(b.y,b.r+50,D.h-b.r-30);
  if(!(b.atk&&b.atk.phase==='go'&&b.atk.type==='bite')&&dist(P,b)<P.r+b.r&&b.contactCd<=0){hurt(11*dm,'contact');b.contactCd=0.8;}
}

/* ---------- hidden monsters: the lantern fish. You see it faded with its little light, but nothing hits it before it launches its first strike ---------- */
const HIDR=112,lurks=m=>m.t==='angler'&&!m.aggro&&!pot('pnight'),hid=m=>m.t==='angler'&&!(m.aggro&&m.open)&&!pot('pnight');
/* solid from its first strike on, faded again once it has lost you. Runs for friends too */
function hidSeen(m){if(!m.aggro)m.open=0;else if(m.st==='lunge')m.open=1;if(hid(m)&&!S.stats.fade&&dist(m,P)<200&&los(m,P)){S.stats.fade=1;toast('🏮 A lantern fish lurks here. Nothing can hit it until it strikes.');}}
function hidWake(m,Q){m.aggro=true;m.st='tele';m.stT=0.6;const d=Math.max(1,dist(m,Q));m.lx=(Q.x-m.x)/d;m.ly=(Q.y-m.y)/d;popText(m.x,m.y-m.r-24,'!','#ffd166',1);fx.push({type:'ring',x:m.x,y:m.y,t:0.35,col:'255,209,102'});emit(m.x,m.y-10,14,['#ffe066','#ffffff'],150,0.5,3);tone(180,0.25,'sawtooth',0.05,260);}
function hidTick(m,dt,Q,d,see){if(d<HIDR&&see||m.taunt>0){hidWake(m,Q);return;}
  /* it creeps nearer while it can see you. Listen: a soft bubble tells that one is around */
  m.stT-=dt;let vx=m.vx,vy=m.vy;if(see&&d<330){vx=(Q.x-m.x)/d*34;vy=(Q.y-m.y)/d*34;m.hum=(m.hum||0)-dt;if(m.hum<=0){m.hum=1.9;tone(230+Math.random()*60,0.09,'sine',0.028,140);}}else if(m.stT<=0){m.stT=1+Math.random()*2;const a=Math.random()*6.28;m.vx=Math.cos(a)*25;m.vy=Math.sin(a)*25;}
  slide(m,vx*dt,vy*dt);collideRocks(m);collideWalls(m);}
/* ---------- mob AI ---------- */
const HOPR=40;
function collideRocks(o){for(const r of D.rocks){if(r.deco)continue;const d=dist(o,r);if(d<r.r+o.r&&d>0){o.x=r.x+(o.x-r.x)/d*(r.r+o.r);o.y=r.y+(o.y-r.y)/d*(r.r+o.r);}}for(const n of D.nodes){if(n.hp<=0)continue;const d=dist(o,n);if(d<n.r+o.r&&d>0){o.x=n.x+(o.x-n.x)/d*(n.r+o.r);o.y=n.y+(o.y-n.y)/d*(n.r+o.r);}}}
/* monsters keep a little distance from each other instead of standing in one heap */
function apart(ms){for(let i=0;i<ms.length;i++){const a=ms[i];if(a.hp<=0||!a.aggro)continue;for(let j=i+1;j<ms.length;j++){const b=ms[j];if(b.hp<=0)continue;const dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy),q=a.r+b.r+10;if(d<q&&d>0.1){const k=(q-d)*0.12/d;shove(a,-dx*k,-dy*k);shove(b,dx*k,dy*k);}}}}
function updateMob(m,dt){const n=proj.length,h=HATT;HATT=m;try{mobStep(m,dt);}finally{HATT=h;}for(let i=n;i<proj.length;i++)proj[i].am=m;}
function mobStep(m,dt){if(D.hall){hallMob(m,dt);return;}
  if(dt>0){dt*=statusTick(m,dt);if(m.hp<=0)return;}if(m.taunt>0)m.taunt-=dt;
  if(m.stun>0){m.stun-=dt;m.hurtT=Math.max(0,m.hurtT-dt);if(Math.random()<0.15)emit(m.x+rnd(-10,10),m.y-m.r-8,1,'#ffd166',20,0.5,3,-20);return;}
  m.hurtT=Math.max(0,m.hurtT-dt);m.hitCd=Math.max(0,m.hitCd-dt);const Q=decoy(m)||(m.taunt>0?P:coTarget(m)),d=dist(Q,m),see=d<420&&los(Q,m);if(m.t==='mender'&&!m.aggro){mendTick(m,dt);return;}if(lurks(m)){hidTick(m,dt,Q,d,see);return;}if(d<(D.floor<=4?300:250)&&see&&!m.aggro){m.aggro=true;/* a group wakes up together */if(m.pk)for(const o of D.mobs)if(o.pk===m.pk&&o.hp>0&&!o.aggro){o.aggro=true;o.stT=Math.max(o.stT,0.6);}}else if(m.aggro&&!see&&d>620)m.aggro=false;
  m.wob+=dt*(m.aggro?9:4);m.stT-=dt;const [tx,ty]=mobAim(m,d,see,Q),ax=see?(Q.x-m.x)/Math.max(1,d):tx,ay=see?(Q.y-m.y)/Math.max(1,d):ty;if(m.aggro&&!see&&m.st==='move')m.stT=Math.max(m.stT,0.35);let vx=0,vy=0;
  if(!m.aggro){if(m.stT<=0){m.stT=1+Math.random()*2;const a=Math.random()*Math.PI*2;m.vx=Math.cos(a)*25;m.vy=Math.sin(a)*25;}vx=m.vx;vy=m.vy;}
  /* slimes jump on the spot where you stood: the red circle is the one the Warden uses */
  else if(m.t==='slime'){if(m.st!=='move'&&Math.hypot(m.lx-m.x,m.ly-m.y)>420){/* a friend who joins halfway has not seen the start */m.lx=m.x;m.ly=m.y;}
    if(m.st==='move'){vx=tx*m.spd;vy=ty*m.spd;if(m.stT<=0&&d<165&&see){m.st='tele';m.stT=0.8;m.lx=Q.x;m.ly=Q.y;}}
    else if(m.st==='tele'){if(m.stT<=0){m.st='lunge';m.stT=0.28;m.hitCd=0.5;tone(260,0.16,'sine',0.04,260);}}
    else{const k=Math.max(dt||0.01,m.stT+dt);vx=clamp((m.lx-m.x)/k,-700,700);vy=clamp((m.ly-m.y)/k,-700,700);if(m.stT<=0){m.st='move';m.stT=2.6+Math.random()*1.6;if(Math.hypot(P.x-m.lx,P.y-m.ly)<HOPR+P.r*0.6)hurt(m.dmg*1.5,'slime');fx.push({type:'boom',x:m.lx,y:m.ly,r:HOPR,t:0.3,col:'255,93,115'});SFX.gel();}}}
  else if(m.t==='crab'){
    if(m.st==='move'){if(!see||(tx-ax)**2+(ty-ay)**2>0.01){vx=tx*m.spd;vy=ty*m.spd;}else{vx=(-ty*m.dir*0.8+tx*0.45)*m.spd;vy=(tx*m.dir*0.8+ty*0.45)*m.spd;}if(m.stT<=0&&d<240&&see){m.st='tele';m.stT=0.55;m.lx=ax;m.ly=ay;}else if(m.stT<=0){m.stT=1;m.dir*=-1;}}
    else if(m.st==='tele'){if(m.stT<=0){m.st='charge';m.stT=0.45;}}
    else{vx=m.lx*350;vy=m.ly*350;if(m.stT<=0){m.st='move';m.stT=1.6;m.dir=Math.random()<0.5?1:-1;}}}
  else if(m.t==='bat'){const k=time*3+m.wob;vx=tx*m.spd+Math.cos(k)*90;vy=ty*m.spd+Math.sin(k*1.3)*90;}
  else if(m.t==='golem'){if(d>130||!see){vx=tx*m.spd;vy=ty*m.spd;}
    if(m.st==='move'&&m.stT<=0&&d<440){m.st='tele';m.stT=0.6;}
    else if(m.st==='tele'&&m.stT<=0){m.st='move';m.stT=2.6;proj.push({x:m.x,y:m.y-10,vx:ax*260,vy:ay*260,r:11,dmg:Math.round(m.dmg*0.8),from:'b',src:fighting?'contact':'golem',life:2.5,rock:1});SFX.hit();}}
  else if(m.t==='jelly'){const k=time*1.6+m.wob*0.2;vx=(d>150||!see?tx*m.spd:-tx*m.spd*0.5)+Math.cos(k)*22;vy=(d>150||!see?ty*m.spd:-ty*m.spd*0.5)+Math.sin(k)*22;
    if(m.st==='move'&&m.stT<=0&&d<330){m.st='tele';m.stT=0.8;}
    else if(m.st==='tele'){vx=vy=0;if(m.stT<=0){m.st='move';m.stT=3.2+Math.random();const a0=Math.random()*Math.PI;for(let i=0;i<6;i++){const a=a0+i*Math.PI/3;proj.push({x:m.x,y:m.y,vx:Math.cos(a)*150,vy:Math.sin(a)*150,r:7,dmg:Math.round(m.dmg*0.8),from:'b',src:'jelly',life:2.2,ink:1});}SFX.ring();}}}
  else if(m.t==='angler'){
    if(m.st==='move'){vx=tx*m.spd;vy=ty*m.spd;if(m.stT<=0&&d<230){m.st='tele';m.stT=0.72;}}
    else if(m.st==='tele'){if(m.stT<=0){m.st='lunge';m.stT=0.45;m.lx=ax;m.ly=ay;}}
    else{vx=m.lx*450;vy=m.ly*450;if(m.stT<=0){m.st='move';m.stT=2.2;}}}
  else if(DEEPAI[m.t])[vx,vy]=DEEPAI[m.t](m,dt,{tx,ty,ax,ay,d,see,Q});
  else if(m.t==='eel'){
    if(m.st==='move'){vx=tx*m.spd;vy=ty*m.spd;if(m.stT<=0&&d<220){m.st='tele';m.stT=0.62;}}
    else if(m.st==='tele'){if(m.stT<=0){m.st='lunge';m.stT=0.4;m.lx=ax;m.ly=ay;}}
    else{vx=m.lx*480;vy=m.ly*480;if(m.stT<=0){m.st='move';m.stT=2;}}}
  /* blocked by a rock or crystal on the way: walk around it */
  if(m.aggro&&dt>0&&m.st==='move'&&(!see||(d>m.r+P.r+30&&Math.hypot(vx,vy)>m.spd*0.6&&m.t!=='jelly'))){m.ckT=(m.ckT||0)-dt;if(m.ckT<=0){m.ckT=0.5;if(m.ckX!==undefined&&Math.hypot(m.x-m.ckX,m.y-m.ckY)<m.spd*0.12){m.sideT=0.6;m.side=-(m.side||1);}m.ckX=m.x;m.ckY=m.y;}if(m.sideT>0){m.sideT-=dt;const q=vx;vx=-vy*m.side;vy=q*m.side;}}
  slide(m,vx*dt,vy*dt);if(vx<-1)m.face=-1;else if(vx>1)m.face=1;
  if(!MOBS[m.t].fly){collideRocks(m);collideWalls(m);}m.x=clamp(m.x,m.r+20,D.w-m.r-20);m.y=clamp(m.y,m.r+30,D.h-m.r-30);
  if(m.hitCd<=0&&dist(P,m)<m.r+P.r){hurt(m.dmg,fighting?(m.t==='eel'||m.t==='jelly'?m.t:'contact'):m.t,m.st!=='charge'&&m.st!=='lunge');m.hitCd=0.8;}
}

/* ---------- interactions ---------- */
/* the main places you can use from here, the nearest one. When a loose piece stands beside one, the nearest wins, and the quest you follow wins a tie */
function mainAct(){const I=island;let b=null;const see=(k,d,r)=>{if(d<r&&(!b||d<b.d))b={k,d};};if(!VIN||stSeen('forge'))see('forge',awayFrom([I.forge.x-4,I.forge.y-6,I.forge.w+8,I.forge.h+12]),42);if(!VIN||stSeen('bin'))see('bin',awayFrom([I.bin.x-27,I.bin.y-12,54,28]),36);if(!VIN||stSeen('stall'))see('stall',awayFrom([I.stall.x-58,I.stall.y-36,116,38]),42);if(!VIN||stSeen('cave'))see('cave',dist(P,{x:I.cave.x,y:I.cave.y+58}),54);return b;}
function getAct(){const no=buildMode||dead||P.hp<=0||scene==='dungeon'||handOn(),a=!no&&(secretAct()||xAct()||fwAct())||getAct1()||(no?null:wedAct()||duoAct()||funAct()||useAct()||palAct());return actInside(a)?a:null;}
function getAct1(){if(sitting())return useAct();
  if(P.hp<=0||dead||buildMode)return null;if(handOn())return{hand:1,l:HAND.er?'Pick up':'Place',f:handAct};
  if(scene==='island'){if(BOATMOVE)return{l:'Place boat',x:P.x+(P.fx||0)*60,y:P.y-58,f:boatPlace};if(away())return landAct();
    const guest=HM!==S;{const f=festAct(guest)||bellAct()||deepAct();if(f)return f;}if(!guest||coHelpOK()){const b=bedAct(guest);if(b)return b;}
    {const b=barnAct(guest),m=b&&b.f===openOrders&&mainAct();if(b&&!(m&&(guideWants(m.k)||m.d<Math.hypot(b.x-P.x,b.y+86-P.y))))return b;}
    const I=island;
    {const z=boatAct()||cartAct();if(z)return z;}
    if(!VIN&&P.y>I.pier.y+58&&Math.abs(P.x-I.pier.x)<0.75*T)return{l:'Fish',x:I.pier.x,y:I.pier.y+60,f:()=>{FISHAT=null;startFishing();}};
    {const w=washAct();if(w)return w;}
    let bn=null,bd=46;for(const id in NPCS){const st=npcState[id];if(!st.vis)continue;if(VIN&&!inSpot(st.x,st.y))continue;const d=dist(P,st);if(d<bd){bd=d;bn=id;}}
    if(bn){const st=npcState[bn];return{l:`Talk to ${NPCS[bn].n}`,x:st.x,y:st.y-86,in:1,f:()=>talkTo(bn)};}
    {const k=!guest&&kidAct();if(k)return k;}
    {const dr=homeDoors().find(d=>dist(P,d)<42&&(!VIN||inSpot(d.x,d.y)));if(dr&&(!guest||hGuest()))return{l:guest?'Go inside':'Enter home',x:dr.x,y:dr.y-56,in:1,f:()=>goHouse(false,dr)};if(dr)return{l:'Knock knock',x:dr.x,y:dr.y-56,in:1,f:()=>toast(`${homeName()}'s house. Decorating happens inside your own.`)};}
    {const bd=HM.deco.find(o=>DECO[o.t].sleep&&(!VIN||inPiece(o,dd(o)))&&edge(o)<36);if(bd&&!guest&&!overBed(bd))return{l:'Sleep',x:(bd.x+dd(bd).w/2)*T,y:bd.y*T-14,in:1,f:openSleep};}
    {const k=cookAct();if(k)return k;}if(I.stove&&(!VIN||stSeen('stove'))&&awayFrom([I.stove.x-32,I.stove.y-10,64,28])<36)return{l:'Kitchen',x:I.stove.x,y:I.stove.y-44,in:1,f:openKitchen};
    {const fc={x:I.forge.x+I.forge.w/2,y:I.forge.y+I.forge.h+10};if((!VIN||stSeen('forge'))&&awayFrom([I.forge.x-4,I.forge.y-6,I.forge.w+8,I.forge.h+12])<42)return{l:jobReady()?'Collect gear':'Forge',x:fc.x,y:I.forge.y-20,in:1,f:openForge};}
    {const h=hiveAct()||brewAct();if(h)return h;const mu=HM.deco.find(o=>o.t==='museum'&&(!VIN||inPiece(o,dd(o)))&&edge(o)<36);if(mu)return{l:'Shell House',x:(mu.x+1.5)*T,y:mu.y*T-46,in:1,f:()=>guest?toast(`${homeName()}'s Shell House. Yours shows what you found.`):openMuseum()};}
    {const z=showAct();if(z)return z;}
    {const bo=!guest&&boxAct();if(bo)return{l:boxWord(bo),x:(bo.x+dd(bo).w/2)*T,y:bo.y*T-20,in:1,f:()=>openBox(bo)};}

    if((!VIN||stSeen('bin'))&&awayFrom([I.bin.x-27,I.bin.y-12,54,28])<36)return{l:'Ship crops',x:I.bin.x,y:I.bin.y-38,in:1,f:openShip};
    if((!VIN||stSeen('stall'))&&awayFrom([I.stall.x-58,I.stall.y-36,116,38])<42)return{l:'Shop',x:I.stall.x,y:I.stall.y-78,in:1,f:()=>openShop('seeds')};
    if((!VIN||stSeen('cave'))&&dist(P,{x:I.cave.x,y:I.cave.y+58})<54)return{l:'Grotto',x:I.cave.x,y:I.cave.y-66,in:1,f:openElevator};
    if(!guest)return digAct()||herbAct()||wildAct()||potAct();
  } else if(scene==='house'){
    const R=room();if(dist(P,R.door)<40)return{l:'Go outside',x:R.door.x,y:R.door.y-40,f:()=>{SFX.door();goIsland();}};
    const bed=HM===S&&S.placed.find(p=>p.t==='bed');if(bed){const r=furnRect(bed);if(P.x>r.x-28&&P.x<r.x+r.w+28&&P.y>r.y-28&&P.y<r.y+r.h+28)return{l:'Sleep',x:r.x+r.w/2,y:r.y-12,f:openSleep};}
    return insideAct();
  } else if(scene==='dungeon'&&D){
    const exitOn=!D.boss||!D.boss.alive;{const z=hallAct()||brazAct()||gongAct()||volcAct();if(z)return z;}
    if(exitOn&&dist(P,D.exit)<46)return{l:'Return home',x:D.exit.x,y:D.exit.y-56,f:()=>{SFX.portal();goIsland({x:island.cave.x,y:island.cave.y+T*1.6});}};
    if(D.cleared&&!noDown(D.floor)&&dist(P,D.down)<46)return{l:VF(D.floor)?`Down to level ${vLvl(D.floor)+1}`:`Descend to B${D.floor+1}`,x:D.down.x,y:D.down.y-56,f:()=>coEnter(D.floor+1)};
    if(D.chest&&!D.chest.open&&dist(P,D.chest)<40)return{l:'Open chest',x:D.chest.x,y:D.chest.y-34,f:()=>openChest(D.chest)};
    {const o=capAct()||oreAct()||cartShip();if(o)return o;}
  }
  return null;
}

/* ---------- Marco ---------- */
function marcoAtForge(){const h=S.min/60;return h>=6&&h<18;}

/* ---------- quests ---------- */
const QTRACKS=[['Your story',['n_shop','plant','water','n_gather','n_piece','n_harvest','ship','n_marco','n_dive','n_lv2','coralblade','b3','shellarmor','n_lv5','warden','n_lv8','classgear','b9','n_lv12','serpent','abyss','n_lv17','mother','b20','keeper','trident','abyssset']],['Farm and friends',['plant','water','ship','cook','decor','meet','fish','friend3','sprinkler','can','mk','expand','comfort50','house','orders1','hen1','fruit','made','orders10','herd','orders30','tycoon','bigproj','comfort100','bestfriend','grouper','chop3','axe1']],['Out and about',['cart','stump5','ore15','crane','elder','herb10','brew1','bomb5','pot5','boat','lost1','fire5','shells6','pots5','crack5','fire10','anvil','pot10','mine8','shells24']],['Your garden',['gd1','gd2','gd3','gd4','gd5','gd6','gd7','gd8','deck8','wall3','lift6']],['The Grotto',null]];
const trackOf=id=>QTRACKS.findIndex(t=>!t[1]||t[1].includes(id));
/* the story goes in its own order, one step at a time */
function activeQuests(k){if(!k){const id=QTRACKS[0][1].find(q=>!S.quests.includes(q));return id?[QUESTS.find(q=>q.id===id)]:[];}return QUESTS.filter(q=>!S.quests.includes(q.id)&&trackOf(q.id)===k).slice(0,2);}
function checkQuests(){checkSpells();for(const q of QUESTS){if(S.quests.includes(q.id))continue;let ok=false;try{ok=q.ok();}catch(e){}if(ok){S.quests.push(q.id);if(q.g)earn(q.g);if(q.furn)S.furn[q.furn]=(S.furn[q.furn]||0)+1;
  const say=()=>bossUp()?setTimeout(say,1500):toast(`✅ Quest done: ${q.t}${q.g?` (+${q.g}g)`:''}${q.furn?' · got '+FURN[q.furn].n:''}`);setTimeout(say,300);SFX.coin();save();}}}

/* ---------- main update ---------- */
function pushOut(c,r){const nx=clamp(c.x,r.x,r.x+r.w),ny=clamp(c.y,r.y,r.y+r.h),dx=c.x-nx,dy=c.y-ny,d=Math.hypot(dx,dy);if(d<c.r){if(d>0){c.x=nx+dx/d*c.r;c.y=ny+dy/d*c.r;}else c.y=r.y+r.h+c.r;}}
function pushCircle(c,o,r){const d=dist(c,o);if(d<r+c.r&&d>0){c.x=o.x+(c.x-o.x)/d*(r+c.r);c.y=o.y+(c.y-o.y)/d*(r+c.r);}}
let clouds=[],flies=[];
for(let i=0;i<5;i++)clouds.push({x:Math.random()*island.w,y:Math.random()*island.h,r:70+Math.random()*60,s:10+Math.random()*10});
for(let i=0;i<6;i++)flies.push({x:Math.random()*island.w,y:Math.random()*island.h,ph:Math.random()*9,c:pick(['#ffffff','#ffd166','#f15bb5','#4cc9f0'])});
let chimneyT=0,saveT=0;
function updateCommon(dt){if(!PHO){shopTick();goalTick();snapTick();}
  if(toastMsg){toastMsg.t-=dt;if(toastMsg.t<=0)toastMsg=null;}
  if(banner){banner.t-=dt;if(banner.t<=0)banner=null;}
  if(sleepFade>0)sleepFade=Math.max(0,sleepFade-dt);
  for(const t of texts){t.t-=dt;t.y-=32*dt;}texts=texts.filter(t=>t.t>0);
  for(const f of fx)f.t-=dt;fx=fx.filter(f=>f.t>0);
  for(const p of parts){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=1-3*dt;p.vy=p.vy*(1-3*dt)+p.grav*dt;p.life-=dt;}parts=parts.filter(p=>p.life>0);if(parts.length>450)parts.splice(0,parts.length-450);
  shake=Math.max(0,shake-dt*40);
  if(D&&D.boss&&D.boss.speech){D.boss.speech.t-=dt;if(D.boss.speech.t<=0)D.boss.speech=null;}
}
function update(dt){
  updateCommon(dt);
  for(const c of clouds){c.x+=c.s*dt;if(c.x-c.r>island.w+200)c.x=-c.r-200;}
  for(const f of flies){f.ph+=dt;f.x+=Math.cos(f.ph*0.7)*30*dt;f.y+=Math.sin(f.ph*1.1)*24*dt;f.x=(f.x+island.w)%island.w;f.y=clamp(f.y,30,island.h-30);}
  if(dead)return;
  clockTick(dt);if(sleepFade>0)return;
  const cc=CLASSES[S.cls]||{};if(P.down>0){P.healT=0;P.dashT=0;P.shieldT=0;}P.en=Math.min(maxEn(),P.en+8*((cc.regen||1)+gearPerk('regen')+(feel('fresh')?0.2:0))*(P.wetT>0?0.6:1)*dt);
  P.cryT=Math.max(0,P.cryT-dt);P.windT=Math.max(0,P.windT-dt);P.swing=Math.max(0,P.swing-dt);if(P.shieldT>0)P.shieldT-=dt;if(P.healT>0){P.healT-=dt;P.hp=Math.min(maxHp(),P.hp+15*dt);if(Math.random()<0.4)emit(P.x+rnd(-14,14),P.y-30,1,['#95d5b2','#ffffff'],10,0.6,3,120);}
  landTick(dt);if(scene==='island')updateNPCs(dt);kidTick(dt);palTick(dt);habitTick();funTick(dt);xTick(dt);secretTick(dt);
  if(FISHING){updateFishing(dt);P.moving=false;return;}
  saveT+=dt;if(saveT>20){saveT=0;save();}
  questT+=dt;if(questT>1){questT=0;checkQuests();millTick();if(scene!=='dungeon'&&deepDue())taleStart('kiki','deep');}
  if(S.mk&&scene==='island'&&island.stove){chimneyT-=dt;if(chimneyT<=0){chimneyT=0.35;parts.push({x:island.stove.x+14,y:island.stove.y-38,vx:rnd(-5,5),vy:-26,life:2,max:2,col:'rgba(220,220,220,0.5)',size:6,grav:-4,smoke:1});}}

  let mx=0,my=0;
  if(keys.has('w')||keys.has('arrowup'))my-=1;if(keys.has('s')||keys.has('arrowdown'))my+=1;if(keys.has('a')||keys.has('arrowleft'))mx-=1;if(keys.has('d')||keys.has('arrowright'))mx+=1;
  if(joy.id!==null){mx=joy.dx;my=joy.dy;}else if(PAD.on&&(PAD.mx||PAD.my)){mx=PAD.mx;my=PAD.my;}
  const len=Math.hypot(mx,my);P.moving=false;useTick(dt,len);
  if(len>0.15&&P.dashT<=0&&P.hp>0){const n=Math.min(1,len);P.fx=mx/len;P.fy=my/len;const sp=175*n*((cc.move||1)+gearPerk('move')+(pot('pspeed')?0.2:0)+(P.windT>0?0.3:0)+(capeOn('gather')&&scene==='island'?0.06:0))*(P.slowT>0?0.55:P.coldT>0?0.8:1)*dt;if(scene==='island')islandMove(P,P.fx*sp,P.fy*sp);else if(scene==='dungeon')slide(P,P.fx*sp,P.fy*sp);else{P.x+=P.fx*sp;P.y+=P.fy*sp;}P.walk+=sp;P.moving=true;
    P.dustT-=dt;if(P.dustT<=0){P.dustT=0.18;emit(P.x,P.y+4,1,scene==='dungeon'?'rgba(120,110,140,0.6)':'rgba(200,170,110,0.6)',20,0.4,3,-10);}}
  if(P.dashT>0){P.dashT-=dt;if(scene==='dungeon')slide(P,P.fx*P.dashV*dt,P.fy*P.dashV*dt);else{P.x+=P.fx*P.dashV*dt;P.y+=P.fy*P.dashV*dt;}fx.push({type:'ghost',x:P.x,y:P.y,fl:P.fx<0,t:0.2});dashHits();}
  for(const k in P.cd)P.cd[k]=Math.max(0,P.cd[k]-dt);
  P.inv=Math.max(0,P.inv-dt);if(P.dodT>0)P.dodT-=dt;if(P.slowT>0)P.slowT-=dt;
  if(P.buff){P.buff.t-=dt;if(P.buff.t<=0){P.buff=null;toast('Meal buff wore off.');}}brewTick(dt);ringHeal(dt);
  P.hp=Math.min(P.hp,maxHp());

  if(scene==='island'){
    for(const id in NPCS){const st=npcState[id];if(st.vis)pushCircle(P,st,10);}
    solidsOut(P);if(!dry(P.x,P.y)){if(P.okX!==undefined&&dry(P.okX,P.okY)){P.x=P.okX;P.y=P.okY;}else pushAllOut();}else{P.okX=P.x;P.okY=P.y;}if(walkIn(dt))return;
  } else if(scene==='house'){
    const R=room();P.x=clamp(P.x,P.r+4,R.w-P.r-4);P.y=clamp(P.y,2*T+4,R.h-P.r);
    for(const p of hPl())if(FURN[p.t].block)pushOut(P,furnRect(p,6));if(walkIn(dt))return;
  } else if(scene==='dungeon'&&D){
    P.x=clamp(P.x,P.r+18,D.w-P.r-18);P.y=clamp(P.y,P.r+28,D.h-P.r-28);collideRocks(P);collideWalls(P);apart(D.mobs);updateDungeonMap(dt);
    for(const m of D.mobs)if(m.hp>0)updateMob(m,dt);
    if(D.boss&&D.boss.alive){if(D.bossIntro>0){D.bossIntro-=dt;if(D.bossIntro<=0){D.bossIntro=0;startFight(D.boss);}}else if(fighting){const dt0=dt,b=D.boss,bt=dt0*statusTick(b,dt0);if(!b.alive){}else if(b.stag>0){b.stag-=dt0;b.hurtT=Math.max(0,b.hurtT-dt0);if(Math.random()<dt0*14)emit(b.x+rnd(-26,26),b.y-b.r-12,1,'#ffd166',30,0.6,4,-20);}else if(D.boss.kind==='warden')updateWarden(D.boss,bt);else if(D.boss.kind==='mother')updateMother(D.boss,bt);else if(D.boss.kind==='keeper')updateKeeper(D.boss,bt);else if(D.boss.kind==='titan')updateTitan(D.boss,bt);else updateSerpent(D.boss,bt);}}
    artsTick(dt);if(!D)return;updateZones(dt);brazTick(dt);deepTick(dt);if(!D)return;titanTick(dt);volcTick(dt);foeTick(dt);if(!D)return;if(D.braz&&D.boss&&D.boss.alive)for(const z of D.braz)pushCircle(P,z,14);
    for(const p of proj){p.x+=p.vx*dt;p.y+=p.vy*dt;p.life-=dt;
      if(p.from==='b'&&Math.random()<0.5)parts.push({x:p.x,y:p.y,vx:0,vy:0,life:0.25,max:0.25,col:p.rock?'#8d8579':p.ink?'#7b2cbf':p.src==='counter'?'#ff5d73':'#90e0ef',size:p.r*0.8,grav:0});
      if(p.from==='p')playerProj(p);
      else if(p.from==='f')friendProj(p);
      else{if(dist(p,P)<p.r+P.r&&P.hp>0){HATT=p.am||null;hurt(p.dmg,p.src);HATT=null;p.life=0;}if(p.rock)for(const r of D.rocks)if(dist(p,r)<r.r){p.life=0;break;}}
      if(p.from==='b'&&D.walls&&solidAt(p.x,p.y,2)){p.life=0;emit(p.x,p.y,3,'#8d8579',60,0.3,3);}
      if(p.x<0||p.y<0||p.x>D.w||p.y>D.h)p.life=0;}
    proj=proj.filter(p=>p.life>0);
  }
}
