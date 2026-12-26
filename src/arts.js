/* ================= ARTS: elements, weaknesses, mage attacks per wand, learnable skills and skill slots ================= */
/* ---------- eight elements. New ones only at the end: friends send them as a number ---------- */
const ELS={fire:{n:'Fire',e:'🔥',col:'#ff8c42'},water:{n:'Water',e:'💧',col:'#48cae4'},frost:{n:'Frost',e:'❄️',col:'#bfe9ff'},storm:{n:'Storm',e:'⚡',col:'#ffe066'},wind:{n:'Wind',e:'🌪️',col:'#8ff0b8'},earth:{n:'Earth',e:'🪨',col:'#d9a066'},poison:{n:'Poison',e:'☠️',col:'#a5e84a'},shadow:{n:'Shadow',e:'🌑',col:'#a883f0'}};
const elTag=e=>ELS[e]?`${ELS[e].e} ${ELS[e].n}`:'Plain';
/* [weak to, resists, also weak to, also resists]. The smaller monsters before a boss share its weakness, so you can learn it on the way down */
const WEAK={slime:['fire','water','earth','poison'],bat:['storm','frost','earth','wind'],golem:['water','fire','wind','earth'],jelly:['fire','storm','shadow','poison'],crab:['fire','frost','poison','earth'],eel:['storm','fire','earth','water'],angler:['fire','storm','wind','shadow'],warden:['fire','frost','wind','earth'],serpent:['storm','fire','earth','water'],mother:['fire','storm','wind','shadow']};
const EL_UP=1.35,EL_DOWN=0.75,MOBN={slime:'Slime',crab:'Crab',bat:'Bat',golem:'Golem',eel:'Eel',jelly:'Jelly',angler:'Angler',warden:'Grotto Warden',serpent:'Tide Serpent',mother:'Lantern Mother'};
const kindOf=t=>t.node?null:t.kind||t.t;
/* what the journal knows: S.dex[kind] bit 1 = weakness seen, bit 2 = resistance seen */
const knows=(k,b)=>!!((S.dex||{})[k]&b)||(!!S.mem[k]&&(S.secrets||(b===1||b===8)&&!!(S.mem[k].lastDeath||S.mem[k].wins)));
function learnDex(k,b){if(D&&D.hall)return;S.dex=S.dex||{};if(!(S.dex[k]&b))S.dex[k]=(S.dex[k]||0)|b;}
const elMul=(t,el)=>{const w=WEAK[kindOf(t)];if(!w||!el)return 1;const k=t.rk&&rankMulEl(t,el);return k||(w[0]===el||w[2]===el?EL_UP:w[1]===el||w[3]===el?EL_DOWN:1);};
const elBit=(t,el)=>[1,2,8,16][(WEAK[kindOf(t)]||[]).indexOf(el)]||0;

/* ---------- skills ---------- */
Object.assign(SKILLS,{
  /* mage main attacks: the wand or staff in your hand decides */
  ember:{n:'Ember Dart',e:'🔥',l:'Ember',cost:0,cd:0.45,col:'#ff8c42',name:'ember dart',el:'fire',desc:'A bolt that sets its target on fire'},
  jet:{n:'Water Jet',e:'🚿',l:'Jet',cost:0,cd:0.2,col:'#48cae4',name:'water jet',el:'water',desc:'Hold for a stream that hits everything in line and pushes it back'},
  shells:{n:'Shell Bullets',e:'🐚',l:'Bullets',cost:0,cd:0.5,col:'#ffd6a5',name:'shell bullets',el:'earth',desc:'Three hard shells that crack armor. Up close they all hit'},
  shard:{n:'Frost Shard',e:'❄️',l:'Shard',cost:0,cd:0.5,col:'#bfe9ff',name:'frost shard',el:'frost',desc:'Ice that flies through one enemy and slows it'},
  spark:{n:'Spark',e:'⚡',l:'Spark',cost:0,cd:0.5,col:'#ffe066',name:'spark',el:'storm',desc:'Never misses up close, and hops to a second enemy'},
  inkd:{n:'Ink Lance',e:'🖋️',l:'Ink',cost:0,cd:0.5,col:'#a883f0',name:'ink lance',el:'shadow',desc:'A lance of dark ink. Every hit gives you a little health back'},
  venom:{n:'Venom Glob',e:'🧪',l:'Venom',cost:0,cd:0.55,col:'#a5e84a',name:'venom glob',el:'poison',desc:'Splashes on what it hits and poisons it for 6 seconds'},
  gust:{n:'Wind Blade',e:'🌬️',l:'Wind',cost:0,cd:0.5,col:'#8ff0b8',name:'wind blade',el:'wind',desc:'A wide blade of wind that flies through two enemies and pushes them back'},
  /* mage */
  cyclone:{n:'Cyclone',e:'🌪️',cost:30,cd:9,col:'#8ff0b8',name:'cyclone',el:'wind',desc:'A whirlwind walks ahead of you and drags monsters along'},
  spikes:{n:'Stone Spikes',e:'⛰️',l:'Spikes',cost:26,cd:7,col:'#d9a066',name:'stone spikes',el:'earth',desc:'Three rocks shoot out of the ground in a line and stun'},
  miasma:{n:'Poison Mist',e:'☠️',l:'Mist',cost:28,cd:9,col:'#a5e84a',name:'poison mist',el:'poison',desc:'A cloud that poisons everything in it for 5 seconds'},
  umbra:{n:'Black Hole',e:'🌑',l:'Hole',cost:30,cd:9,col:'#a883f0',name:'black hole',el:'shadow',desc:'Pulls monsters into the dark, and gives you health back'},
  pool:{n:'Whirlpool',e:'🌀',cost:30,cd:9,col:'#48cae4',name:'whirlpool',el:'water',desc:'Pulls monsters together and soaks them'},
  geyser:{n:'Geyser',e:'⛲',cost:24,cd:6,col:'#90e0ef',name:'geyser',el:'water',desc:'Bursts under the nearest enemy, soaks and stuns it'},
  boil:{n:'Boiling Ground',e:'♨️',l:'Boil',cost:28,cd:8,col:'#ff8c42',name:'boiling ground',el:'fire',desc:'The ground under your enemy burns for 4 seconds'},
  fring:{n:'Frost Ring',e:'❄️',l:'Frost',cost:26,cd:8,col:'#bfe9ff',name:'frost ring',el:'frost',desc:'Hits and slows everything around you'},
  estep:{n:'Ember Step',e:'🔥',l:'Step',cost:16,cd:2.4,col:'#ff8c42',name:'ember step',el:'fire',desc:'Slide away and leave a line of fire behind you'},
  lamp:{n:'Jelly Lamp',e:'🪼',l:'Lamp',cost:35,cd:16,col:'#ffe066',name:'jelly lamp',el:'storm',desc:'A little jelly floats in place and zaps monsters for 10 seconds'},
  bubble:{n:'Shared Bubble',e:'🫧',l:'Bubble',cost:32,cd:14,col:'#bde0fe',name:'shared bubble',el:'water',desc:'Soaks up 40 damage or more, for you and friends close by'},
  /* warrior */
  anchor:{n:'Anchor Throw',e:'⚓',l:'Anchor',cost:20,cd:6,col:'#adb5bd',name:'anchor throw',el:'frost',desc:'Throw an ice-cold anchor and drag what it hits to you: 30 + weapon damage'},
  parry:{n:'Turn the Tide',e:'🤺',l:'Turn',cost:14,cd:5,col:'#4cc9f0',name:'turn the tide',desc:'Brace for 0.7 seconds. If you are hit, you take nothing and strike back very hard'},
  leap:{n:'Breaker Leap',e:'🦘',l:'Leap',cost:18,cd:4,col:'#ffe066',name:'breaker leap',el:'storm',desc:'Jump at your enemies and land like a thunderclap that stuns them'},
  edge:{n:'Ember Edge',e:'🔥',l:'Edge',cost:22,cd:14,col:'#ff8c42',name:'ember edge',desc:'For 8 seconds your weapon burns: fire instead of its own element, +15% damage'},
  hold:{n:'Hold the Line',e:'🪨',l:'Hold',cost:25,cd:14,col:'#e9c46a',name:'hold the line',desc:'Monsters turn to you, and you take 30% less damage for 5 seconds'},
  spin:{n:'Cyclone Spin',e:'🌪️',l:'Spin',cost:28,cd:8,col:'#48cae4',name:'cyclone spin',el:'wind',desc:'Keep moving while you spin for 1.5 seconds'},
  bane:{n:'Viper Edge',e:'🐍',l:'Viper',cost:22,cd:14,col:'#a5e84a',name:'viper edge',desc:'For 8 seconds your weapon poisons instead of its own element, +15% damage'},
  reap:{n:'Dark Reaping',e:'🌘',l:'Reap',cost:28,cd:9,col:'#a883f0',name:'dark reaping',el:'shadow',desc:'A black swing all around you. Every enemy it hits heals you by 4%'},
  /* ranger */
  rock:{n:'Boulder Shot',e:'🪨',l:'Boulder',cost:22,cd:6,col:'#d9a066',name:'boulder shot',el:'earth',desc:'A heavy stone that bursts, cracks armor and stuns for a moment'},
  vial:{n:'Poison Flask',e:'⚗️',l:'Flask',cost:24,cd:9,col:'#a5e84a',name:'poison flask',el:'poison',desc:'Breaks at your target and leaves a cloud of poison for 5 seconds'},
  tipped:{n:'Frost Arrows',e:'🧊',l:'Frost',cost:20,cd:10,col:'#bfe9ff',name:'frost arrows',desc:'Your next 8 shots are ice instead of your bow\'s own element, +15% damage'},
  hop:{n:'Backstep Shot',e:'↩️',l:'Backstep',cost:16,cd:3,col:'#80ed99',name:'backstep shot',el:'w',desc:'Hop away and fire three arrows'},
  gull:{n:'Gull Friend',e:'🐦',l:'Gull',cost:32,cd:18,col:'#ffffff',name:'gull',el:'wind',desc:'A gull dives at your target for 12 seconds'},
  buoy:{n:'Decoy Buoy',e:'🛟',l:'Buoy',cost:22,cd:12,col:'#ff5d73',name:'decoy buoy',desc:'Monsters go after a bobbing buoy for 5 seconds'},
  mark:{n:'Mark Prey',e:'🎯',l:'Mark',cost:18,cd:12,col:'#ff5d73',name:'mark prey',desc:'The marked enemy takes 20% more damage from everyone for 8 seconds'},
  net:{n:'Kelp Net',e:'🕸️',l:'Net',cost:22,cd:8,col:'#52b788',name:'kelp net',el:'water',desc:'Slows and soaks a whole group'},
  /* lent by held gear */
  bash:{n:'Shield Bash',e:'🛡️',l:'Bash',cost:12,cd:5,col:'#a47c52',name:'shield bash',el:'o',desc:'Shove what is in front of you with the element of your shield and stun it for 1 second'},
  heavy:{n:'Heavy Swing',e:'⚔️',l:'Heavy',cost:20,cd:4.5,col:'#ffb703',name:'heavy swing',el:'w',desc:'One huge swing all around you: 45 + weapon damage'},
  snare:{n:'Kelp Snare',e:'🌿',l:'Snare',cost:18,cd:7,col:'#52b788',name:'kelp snare',el:'earth',desc:'Roots hold the nearest group for 2 seconds'},
  nova:{n:'Staff Burst',e:'☄️',l:'Burst',cost:34,cd:7,col:'#ff8c42',name:'staff burst',el:'w',desc:'A huge orb of your staff\'s own element'},
  longs:{n:'Long Shot',e:'🎯',l:'Long',cost:26,cd:7,col:'#ffd166',name:'long shot',el:'w',desc:'Half a second of aiming, then an arrow through everything: 70 + weapon damage'}
});
Object.assign(SKILLS.orb,{el:'water'});Object.assign(SKILLS.wave,{el:'water'});Object.assign(SKILLS.storm,{el:'storm'});Object.assign(SKILLS.gale,{el:'storm'});for(const s of ['slash','whirl','dash','arrow','volley','arain'])SKILLS[s].el='w';Object.assign(SKILLS.cleave,{el:'water'});Object.assign(SKILLS.quake,{el:'earth',desc:'The ground breaks open around you: 30 + weapon damage, stuns monsters'});Object.assign(SKILLS.breeze,{el:'wind'});Object.assign(SKILLS.rain,{el:'water'});Object.assign(SKILLS.trap,{el:'fire',desc:'Set a fire trap at your feet: 34 + weapon damage, holds monsters for 2 seconds'});
for(const k in SKILLS)SK[k]=SKILLS[k];
DMG_SKILLS.push('ember','jet','shells','shard','spark','pool','geyser','boil','fring','estep','lamp','anchor','parry','leap','spin','hop','gull','net','bash','heavy','snare','nova','longs','inkd','venom','gust','cyclone','spikes','miasma','umbra','reap','rock','vial');
for(const s of ['ember','shells','shard','spark','inkd','venom','gust'])QUICK.add(s);QUICK.add('jet');
for(const s of ['pool','geyser','boil','fring','estep','lamp','nova','snare','cyclone','spikes','miasma','umbra'])MAGIC.add(s);
/* what you can learn with skill points: one point at every second level */
const LEARN={mage:['fring','boil','pool','geyser','lamp','estep','bubble','cyclone','spikes','miasma'],warrior:['edge','anchor','parry','leap','spin','hold','bane','reap'],ranger:['tipped','hop','buoy','net','gull','mark','rock','vial']};
/* skills that come with the piece in your hand */
for(const [t,m] of [[WEAPONS,{cleaver:'heavy',tidebreaker:'heavy',leviathan:'heavy',wand:'nova',moonstaff:'nova',scepter:'nova',longspear:'longs',stormcaster:'longs',deepfang:'longs'}],[OFFHANDS,{oakshield:'bash',reefshield:'bash',abyssshield:'bash',kelpbook:'snare',pearlbook:'bubble',voidbook:'umbra',reedquiver:'tipped',galequiver:'gull',deepquiver:'net'}]])for(const id in m)t[id].lend=m[id];
/* the attack or element each weapon comes with */
for(const [id,a] of Object.entries({driftwand:'bolt',shellwand:'shells',pearlwand:'jet',inkwand:'inkd',tidewand:'spark',wand:'ember',moonstaff:'shard',scepter:'venom'}))WEAPONS[id].att=a;
for(const [id,e] of Object.entries({coral:'fire',reef:'water',abyss:'shadow',trident:'storm',cleaver:'wind',tidebreaker:'frost',leviathan:'poison',shellbow:'water',stingbow:'poison',abyssbow:'shadow',tempest:'wind',longspear:'fire',stormcaster:'storm',deepfang:'earth'}))WEAPONS[id].el=e;
/* what you hold in the other hand has an element too: it makes that element stronger and guards you against it */
for(const [id,e] of Object.entries({oakshield:'earth',reefshield:'water',abyssshield:'shadow',kelpbook:'earth',pearlbook:'water',voidbook:'shadow',reedquiver:'frost',galequiver:'wind',deepquiver:'water'}))OFFHANDS[id].el=e;
const OFFUP=0.1,OFFWARD=0.15;
const MAGE_ATT=['bolt','ember','jet','shells','shard','spark','inkd','venom','gust'];
const curCls=()=>KITS[S.cls]?S.cls:'warrior';
/* every weapon keeps its own element for good */
const tuneOf=id=>{const w=WEAPONS[id];return w.cls==='mage'?w.att||'bolt':w.el||null;};
const primSkill=()=>curCls()==='mage'?(SKILLS[tuneOf(S.weapon)]?tuneOf(S.weapon):'bolt'):kit().prim;
const weaponEl=()=>{const t=tuneOf(S.weapon);return WEAPONS[S.weapon].cls==='mage'?(SKILLS[t]&&SKILLS[t].el)||null:t;};
function elOf(s){if((P.edgeT>0||P.tipN>0)&&P.edgeEl&&(s===primSkill()||SKILLS[s].el==='w'))return P.edgeEl;const e=SKILLS[s]?SKILLS[s].el:null;return e==='w'?weaponEl():e==='o'?(offOn()&&offOn().el)||null:e||null;}
const gearEl=(kind,id)=>kind==='weapon'?(WEAPONS[id].cls==='mage'?(SKILLS[tuneOf(id)]||{}).el:tuneOf(id))||null:kind==='off'?OFFHANDS[id].el||null:null;
const weaponTag=id=>{const w=WEAPONS[id],t=tuneOf(id);return w.cls==='mage'?`${SKILLS[t].e} ${SKILLS[t].n}${SKILLS[t].el?` · ${elTag(SKILLS[t].el)}`:''}`:t?elTag(t):'';};

/* ---------- which skills you know, and the three free buttons ---------- */
const ranksOf=c=>{S.ranks=S.ranks||{};return S.ranks[c]=S.ranks[c]||{};};
const ptsSpent=c=>Object.values(ranksOf(c)).reduce((a,b)=>a+b,0),skillPts=()=>Math.max(0,Math.floor(S.level/2)+(S.scroll||0)+hallPt()-ptsSpent(curCls()));
const canLearn=s=>LEARN[curCls()].includes(s),rankMax=s=>canLearn(s)?3:2;
const rankUps=s=>{const r=ranksOf(curCls())[s]||0;return canLearn(s)?Math.max(0,r-1):r;};
const rankMul=s=>1+0.15*rankUps(s);
function lentSkills(){const a=[],w=WEAPONS[S.weapon],o=offOn();if(w.lend)a.push([w.lend,w.n]);if(o&&o.lend)a.push([o.lend,o.n]);return a;}
function knownSkills(){const k=kit(),a=[k.sec,k.mob];for(const id in k.sp)if(S.spells.includes(id))a.push(k.sp[id]);for(const s of LEARN[curCls()])if(ranksOf(curCls())[s])a.push(s);for(const [s] of lentSkills())a.push(s);return[...new Set(a)];}
function loadout(){const c=curCls();S.load=S.load||{};let L=S.load[c];if(!L||!Array.isArray(L.sets)){const k=kit(),f=[k.sec,k.mob,S.spell?k.sp[S.spell]:null];L=S.load[c]={on:0,sets:[f,f.slice()]};}return L;}
const SLOTS=['sec','mob','spell'];
/* what is really on the three buttons now: your choice, or another skill you know if a lent one is gone */
let slotKey='',slotVal=[];
function slotNow(){const L=loadout(),set=L.sets[L.on]||L.sets[0],key=[curCls(),set.join(),S.weapon,S.off,S.spells.length,ptsSpent(curCls())].join('|');if(key===slotKey)return slotVal;slotKey=key;
  const kn=knownSkills(),out=set.map(s=>kn.includes(s)?s:null);for(let i=0;i<3;i++)if(!out[i])out[i]=kn.find(s=>!out.includes(s)&&!set.includes(s))||kn.find(s=>!out.includes(s))||null;return slotVal=out;}
function setSlot(i,s){const L=loadout(),now=slotNow().slice(),j=now.indexOf(s);if(j>=0&&j!==i)now[j]=now[i];now[i]=s;L.sets[L.on]=now;slotKey='';save();}
function learnRank(s){if(skillPts()<1)return false;const r=ranksOf(curCls());if((r[s]||0)>=rankMax(s))return false;r[s]=(r[s]||0)+1;slotKey='';SFX.level();save();return true;}

/* ---------- elements on a target. The leader (or a solo player) decides, others see the result ---------- */
function rawHit(t,d,col){if(t.node||!(t.hp>0))return;if(D&&D.hall){hallHit(t,d,null,null,false,true,col);return;}const b=t===D.boss;if(b&&!fighting)return;t.hp-=d;t.hurtT=0.08;popText(t.x+rnd(-10,10),t.y-t.r,String(Math.max(1,Math.round(d))),col);if(b){if(t.hp<=0)bossDefeated(t);}else if(t.hp<=0)mobDie(t);}
function near(x,y,r,skip){return targets().filter(t=>!t.node&&t!==skip&&Math.hypot(t.x-x,t.y-y)<r+t.r&&los({x,y},t));}
let HITBY=null;/* the friend whose hit the leader is counting right now */
/* two people made it: both names */
function coCombo(t,i){const who=HITBY||(CO.run&&mates().length?myName():''),by=t.by&&who&&t.by!==who?t.by:'';comboTxt(t,COMBOS[i]+(by?` ${by} + ${who}`:''),COMBOC[i]);if(CO.run)CO.ev=[(CO.evn=(CO.evn||0)+1),i,Math.round(t.x),Math.round(t.y-t.r),by,who];}
function comboTxt(t,s,col){popText(t.x,t.y-t.r-18,s,col,1);}
function applyEl(t,el,d){if(!el||t.node||coGuest())return;const boss=t===D.boss;
  if(boss&&t.alive)elOpening(t,el);if(boss&&(el===WEAK[t.kind][0]||el===WEAK[t.kind][2])&&t.alive&&!(t.stag>0)){t.gT=time+4;t.brk=(t.brk||0)+d*0.6;if(t.brk>=t.max*0.15)stagger(t);}
  if(t.hp<=0)return;const calm=t.cmbT>time;
  const m=!calm&&MEET[el].find(q=>t[q[0]]>0);if(m){reaction(t,m[1],d);if(m[1]==='freeze'&&el==='water')t.chill=0;if(t.hp>0&&el==='frost')t.by=HITBY||myName();return;}
  t.by=HITBY||myName();
  if(el==='fire'){t.burnD=Math.max(t.burn>0?t.burnD:0,d*0.09);t.burn=3;}else if(el==='water')t.soak=5;else if(el==='frost')t.chill=Math.max(t.chill||0,3);else if(el==='storm')t.zap=4;
  else if(el==='wind')t.wnd=4;else if(el==='earth')t.grit=5;else if(el==='poison'){t.toxD=Math.max(t.tox>0?t.toxD:0,d*0.055);t.tox=6;}else if(el==='shadow')t.hex=4;}
/* enough hits with the right element break a boss's guard: the attack stops and it stands open */
function stagger(b){dUp('g');b.brk=0;b.stag=3.8;b.stance=null;b.atk=null;b.dark=0;b.atkT=0.9;if(coGuest())return;comboTxt(b,'GUARD BROKEN!','#ffd166');addShake(8);SFX.breakit();SFX.slam();emit(b.x,b.y,30,[ELS[WEAK[b.kind][0]].col,'#ffffff','#ffd166'],260,0.8,5);}
/* burning, soaked and chilled run down. Returns how fast the target may move */
function statusTick(t,dt){if(t.soak>0){t.soak-=dt;if(Math.random()<dt*5)emit(t.x+rnd(-t.r,t.r),t.y,1,'#48cae4',10,0.5,3,160);}if(t.zap>0){t.zap-=dt;if(Math.random()<dt*6)emit(t.x+rnd(-t.r,t.r),t.y-6,1,'#ffe066',60,0.25,3);}if(t.chill>0){t.chill-=dt;if(Math.random()<dt*5)emit(t.x+rnd(-t.r,t.r),t.y-8,1,'#e8f7ff',12,0.6,3);}
  for(const k of ['wnd','grit','hex'])if(t[k]>0){t[k]-=dt;if(Math.random()<dt*4)emit(t.x+rnd(-t.r,t.r),t.y-6,1,ELS[k==='wnd'?'wind':k==='grit'?'earth':'shadow'].col,24,0.5,3,k==='grit'?120:-20);}
  if(t.tox>0){t.tox-=dt;if(Math.random()<dt*6)emit(t.x+rnd(-t.r,t.r)*0.7,t.y-8,1,'#a5e84a',18,0.6,3,-50);t.pT=(t.pT||0.6)-dt;if(t.pT<=0){t.pT=0.6;if(!coGuest())rawHit(t,t.toxD||1,'#a5e84a');if(t.hp<=0)return 1;}}
  if(t.mark>0)t.mark-=dt;if(t.burn>0){t.burn-=dt;if(Math.random()<dt*9)emit(t.x+rnd(-t.r,t.r)*0.7,t.y-6,1,['#ff8c42','#ffd166'],20,0.5,4,-120);t.bT=(t.bT||0.5)-dt;if(t.bT<=0){t.bT=0.5;if(!coGuest())rawHit(t,t.burnD||1,'#ff8c42');}}
  return t.chill>0?(t===D.boss?0.82:0.65):1;}
const foe=r=>targets().filter(t=>!t.node&&dist(P,t)<r&&los(P,t)).sort((a,b)=>dist(P,a)-dist(P,b))[0]||null;
const aheadOf=d=>{const e=foe(340);if(e)return{x:e.x,y:e.y};let o={x:P.x,y:P.y};for(let q=10;q<=d;q+=10){const x=P.x+P.fx*q,y=P.y+P.fy*q;if(D.walls&&!tileFloor(Math.floor(x/T),Math.floor(y/T)))break;o={x,y};}return o;};/* never past a wall */
const zone=o=>{D.zones=D.zones||[];D.zones.push(Object.assign({tick:0.05},o));if(D.zones.length>40)D.zones.shift();};
/* the drawing of a jet or a spark; also used for friends */
function useArt(s,fa,w){
  const nm=0.42;
  if(s==='ember'||s==='shard'){shoot({a:fa,v:s==='ember'?450:520,r:7,dmg:primBase(),skill:s,life:0.85,look:s,col:SKILLS[s].col,burst:gearPerk('burst'),pierce:s==='shard'?1:0});SFX.magic();if(s==='shard')tone(1500,0.08,'triangle',0.02,400);else noise(0.12,0.04,1200,'bandpass');}
  else if(s==='shells'){for(const o of [-0.13,0,0.13])shoot({a:fa+o,v:680,r:5,dmg:primBase(),skill:s,life:0.55,look:s,col:'#ffd6a5',mul:nm,burst:gearPerk('burst')*0.7});noise(0.06,0.09,1900,'bandpass');tone(520,0.05,'square',0.03,-240);}
  else if(s==='jet'){const R=200+gearPerk('burst')*0.8;fx.push({type:'jet',x:P.x,y:P.y-8,a:fa,r:R,t:0.2});if(Math.random()<0.6)noise(0.16,0.05,1300,'bandpass');
    for(const t of targets()){const d=dist(P,t);if(d>R+t.r||!los(P,t))continue;const g=angDiff(Math.atan2(t.y-P.y,t.x-P.x),fa);if(Math.abs(Math.sin(g))*d<t.r+14&&Math.cos(g)>0||d<t.r+P.r+4){hit(t,primBase(),'jet',0.4);}}}
  else if(s==='spark'){const R=250;let from={x:P.x,y:P.y},prev=[],m=1;const n=2+(gearPerk('burst')?1:0);for(let k=0;k<n;k++){const e=targets().filter(t=>!prev.includes(t)&&(k||!t.node||true)&&Math.hypot(t.x-from.x,t.y-from.y)<(k?150:R)+t.r&&los(from,t)).sort((a,b)=>(a.node?999:0)-(b.node?999:0)+dist(from,a)-dist(from,b))[0];if(!e){if(!k)fx.push({type:'arcline',x:P.x,y:P.y-10,x2:P.x+Math.cos(fa)*90,y2:P.y-10+Math.sin(fa)*90,t:0.15});break;}
      fx.push({type:'arcline',x:from.x,y:from.y-10,x2:e.x,y2:e.y-8,t:0.18});hit(e,primBase(),'spark',m);m*=0.5;prev.push(e);from=e;}tone(1200,0.07,'sawtooth',0.035,-800);noise(0.06,0.05,4000);}
  else if(s==='inkd'||s==='venom'||s==='gust'){const g=s==='gust';shoot({a:fa,v:s==='inkd'?560:g?520:430,r:g?14:7,dmg:primBase(),skill:s,life:g?0.55:0.8,look:s,col:SKILLS[s].col,mul:g?0.85:1,burst:s==='venom'?Math.max(34,gearPerk('burst')):gearPerk('burst'),pierce:g?2:s==='inkd'?1:0});SFX.magic();if(g)noise(0.18,0.05,1500,'bandpass');else tone(s==='inkd'?220:360,0.1,'triangle',0.04,-120);}
  else if(s==='umbra'){const q=aheadOf(170);zone({type:'pool',sk:'umbra',x:q.x,y:q.y,r:130,t:1.7});tone(110,0.6,'sine',0.08,-50);}
  else if(s==='cyclone'){zone({type:'cyc',x:P.x+Math.cos(fa)*50,y:P.y+Math.sin(fa)*50,vx:Math.cos(fa)*105,vy:Math.sin(fa)*105,r:92,t:2.6});noise(0.9,0.09,700,'bandpass');}
  else if(s==='spikes'){for(let k=1;k<=3;k++){const x=P.x+Math.cos(fa)*62*k,y=P.y+Math.sin(fa)*62*k;if(!tileFloor(Math.floor(x/T),Math.floor(y/T)))break;zone({type:'spike',x,y,r:52,t:0.12+k*0.13,on:0});}SFX.dig();}
  else if(s==='miasma'||s==='vial'){const q=aheadOf(s==='vial'?200:140);zone({type:'mias',sk:s,x:q.x,y:q.y,r:s==='vial'?82:92,t:5});SFX.gel();if(s==='vial')SFX.breakit();}
  else if(s==='reap'){const r=slashReach()*1.55;fx.push({type:'spin',x:P.x,y:P.y-8,r,t:0.36,col:'#a883f0'});SFX.slash();tone(120,0.4,'sine',0.07,-40);const n=near(P.x,P.y,r).length;areaHit(P.x,P.y,r,34,'reap');if(n&&P.hp>0){const h=Math.round(maxHp()*0.04*Math.min(n,4)*rankMul('reap'));P.hp=Math.min(maxHp(),P.hp+h);popText(P.x,P.y-36,'+'+h,'#c9b0ff');}}
  else if(s==='rock'){shoot({a:fa,v:470,r:12,dmg:36,skill:'rock',life:0.85,look:'rock',col:'#d9a066',boom:74,stun:0.8});SFX.arrow();noise(0.12,0.1,300,'lowpass');}
  else if(s==='pool'){const q=aheadOf(170);zone({type:'pool',x:q.x,y:q.y,r:tqp(s,165,125,130),t:tqp(s,1.7,2.1,1.7),fo:tq(s)===1?1:0});SFX.splash();}
  else if(s==='geyser'){const q=aheadOf(150);zone({type:'geyser',x:q.x,y:q.y,r:74,t:0.55});SFX.water();}
  else if(s==='boil'){const q=aheadOf(130);zone({type:'boil',x:q.x,y:q.y,r:84,t:4});SFX.sizzle();}
  else if(s==='fring'){const q=tq(s)===1?aheadOf(170):P,r=tqp(s,175,118,140);boom(q.x,q.y,r,'191,233,255');emit(q.x,q.y,30,['#bfe9ff','#ffffff'],260,0.6,4);tone(1400,0.3,'triangle',0.05,-700);areaHit(q.x,q.y,r,24,'fring',tq(s)===0?0.93:1);}
  else if(s==='estep'){P.dashT=0.22;P.dashV=780;P.trail='fire';P.trT=0;P.inv=Math.max(P.inv,0.32);P.dashHit=new Set();P.dashS='estep';SFX.dash();SFX.sizzle();}
  else if(s==='lamp'){zone({type:'lamp',x:P.x+P.fx*30,y:P.y+P.fy*30,r:230,t:10,tick:0.4});SFX.orb();}
  else if(s==='bubble'){P.bub=Math.round((40+S.level*2)*rankMul(s)*tqp(s,1.5,0.75,1));P.bubT=tqp(s,7,25,12);SFX.counter();emit(P.x,P.y-10,18,['#bde0fe','#ffffff'],150,0.6,3);}
  else if(s==='anchor'){shoot({a:fa,v:640,r:14,dmg:30,skill:s,life:0.5,look:'anchor',col:'#adb5bd',drag:1,ox:P.x,oy:P.y});noise(0.2,0.1,400,'lowpass');tone(200,0.15,'square',0.03,-60);}
  else if(s==='parry'){P.parT=P.parMax=tqp(s,0.45,1.05,0.7);tone(660,0.12,'triangle',0.05,200);}
  else if(s==='leap'){P.dashT=0.34;P.dashV=460;P.inv=Math.max(P.inv,0.4);P.dashHit=null;P.leap=1;SFX.dash();}
  else if(s==='edge'||s==='bane'){P.edgeEl=s==='bane'?'poison':'fire';P.edgeT=8;P.tipN=0;SFX.magic();popText(P.x,P.y-40,`${elTag(P.edgeEl)} edge`,ELS[P.edgeEl].col,1);}
  else if(s==='tipped'){P.edgeEl='frost';P.tipN=8;P.edgeT=0;SFX.magic();popText(P.x,P.y-40,`${elTag(P.edgeEl)} arrows`,ELS[P.edgeEl].col,1);}
  else if(s==='hold'){P.holdT=5;SFX.roar();fx.push({type:'ring',x:P.x,y:P.y,t:0.35,col:'233,196,106'});for(const m of D.mobs)if(m.hp>0&&!hid(m)&&dist(m,P)<360){m.aggro=true;m.taunt=5;}popText(P.x,P.y-40,'HOLD!','#e9c46a',1);}
  else if(s==='spin'){P.spinT=1.5;P.spinK=0;SFX.slash();}
  else if(s==='hop'){for(const o of [-0.18,0,0.18])shoot({a:fa+o,v:600,r:6,dmg:primBase(),skill:'hop',life:0.8,look:'arrow',col:w.col,mul:0.75});P.fx=-Math.cos(fa);P.fy=-Math.sin(fa);P.hopBack=1;P.dashT=0.16;P.dashV=820;P.inv=Math.max(P.inv,0.28);P.dashHit=null;SFX.arrow();SFX.dash();}
  else if(s==='gull'){P.gullT=12;P.gull={x:P.x-60,y:P.y-120,k:0.3,to:null};tone(1300,0.12,'triangle',0.05,-400);tone(1100,0.16,'triangle',0.05,-300,0.14);}
  else if(s==='buoy'){const q=spotFree({x:P.x+P.fx*50,y:P.y+P.fy*50,r:14})?{x:P.x+P.fx*50,y:P.y+P.fy*50}:P;zone({type:'buoy',x:q.x,y:q.y,r:300,t:tqp(s,8,4,5),bz:tq(s)===1?1:0});SFX.splash();}
  else if(s==='mark'){const e=foe(460);if(e){e.mark=8;e.mkm=tqp(s,1.28,1.14,1.2);if(tq(s)===1){e.chill=Math.max(e.chill||0,8);coHit(e,0,0,'frost');}e.markL=time+1.5;coHit(e,0,3);popText(e.x,e.y-e.r-12,'MARKED','#ff5d73',1);}SFX.click();}
  else if(s==='net'){shoot({a:fa,v:420,r:12,dmg:14,skill:'net',life:0.8,look:'net',col:'#52b788',boom:92,slow:4.5});SFX.arrow();}
  else if(s==='bash'){fx.push({type:'arc',x:P.x,y:P.y-8,a:fa,t:0.16,col:'#e9c46a',k:1.25});SFX.slam();for(const t of targets())if(dist(P,t)<t.r+86&&los(P,t)&&(Math.abs(angDiff(Math.atan2(t.y-P.y,t.x-P.x),fa))<1.1||dist(P,t)<t.r+P.r+6)){hit(t,22,'bash');if(!t.node&&t!==D.boss){t.stun=1;coHit(t,0,1);if(t.t!=='golem')shove(t,Math.cos(fa)*46,Math.sin(fa)*46);}}}
  else if(s==='heavy'){const r=slashReach()*1.7;fx.push({type:'spin',x:P.x,y:P.y-8,r,t:0.36,col:w.col});SFX.slash();SFX.slam();addShake(7);areaHit(P.x,P.y,r,45,'heavy');}
  else if(s==='snare'){const q=aheadOf(150);zone({type:'snare',x:q.x,y:q.y,r:86,t:2});SFX.dig();for(const t of near(q.x,q.y,86)){hit(t,12,'snare',0.5);if(t!==D.boss){t.stun=2;coHit(t,0,2);}}}
  else if(s==='nova'){const e=weaponEl();shoot({a:fa,v:300,r:18,dmg:42,skill:'nova',life:1.2,look:'orb',col:ELS[e]?ELS[e].col:'#e0aaff',boom:112});SFX.orb();}
  else if(s==='longs'){P.aimT=0.5;P.aimMax=0.5;tone(300,0.5,'sine',0.03,300);}
}
/* once per frame in the Grotto */
function artsTick(dt){
  for(const k of ['edgeT','parT','holdT','bubT'])if(P[k]>0)P[k]-=dt;if(!(P.bubT>0))P.bub=0;
  if(P.trail){if(P.dashT>0){P.trT-=dt;if(P.trT<=0){P.trT=0.04;zone({type:'boil',x:P.x,y:P.y,r:34,t:2.6,sm:1,tick:0.2});}}else P.trail=null;}
  if(P.leap&&P.dashT<=0){P.leap=0;if(P.hp>0){boom(P.x,P.y,104,'251,133,0');addShake(8);SFX.slam();emit(P.x,P.y,22,['#8d8579','#fb8500'],240,0.6,5,300);areaHit(P.x,P.y,104,28,'leap',1,null,0.8);}}
  if(P.hopBack&&P.dashT<=0){P.hopBack=0;P.fx=-P.fx;P.fy=-P.fy;}
  if(P.spinT>0){P.spinT-=dt;P.spinK-=dt;if(P.spinK<=0){P.spinK=0.25;const r=slashReach()*1.35;fx.push({type:'spin',x:P.x,y:P.y-8,r,t:0.24,col:'#90e0ef'});SFX.slash();areaHit(P.x,P.y,r,16,'spin',0.42);}}
  if(P.aimT>0){P.aimT-=dt;if(P.aimT<=0&&P.hp>0){autoFace();shoot({a:Math.atan2(P.fy,P.fx),v:900,r:15,dmg:70,skill:'longs',life:0.8,look:'gale',col:'#ffd166',pierce:99});SFX.arrow();noise(0.3,0.1,1800);addShake(5);}}
  if(P.gullT>0){P.gullT-=dt;const g=P.gull;g.k-=dt;if(!g.to&&g.k<=0){const e=foe(420);if(e)g.to=e;else g.k=0.3;}
    if(g.to&&g.to.hp>0){const d=Math.hypot(g.to.x-g.x,g.to.y-14-g.y);if(d<16){hit(g.to,16,'gull',0.7);g.to=null;g.k=0.9;tone(1300,0.07,'triangle',0.03,-300);}else{g.x+=(g.to.x-g.x)/d*430*dt;g.y+=(g.to.y-14-g.y)/d*430*dt;}}
    else{g.to=null;const hx=P.x+Math.cos(time*2)*46,hy=P.y-74+Math.sin(time*4)*8;g.x+=(hx-g.x)*Math.min(1,dt*5);g.y+=(hy-g.y)*Math.min(1,dt*5);}}
  /* keep the main attack going while its button is held */
  if(!paused&&(keys.has('j')||Object.values(HELD).includes('prim'))&&!(P.cd[primSkill()]>0)&&!(P.aimT>0))useSkill('prim');}
const HELD={};
function artsReset(){fightReset();for(const k of ['edgeT','parT','holdT','bubT','bub','tipN','spinT','aimT','gullT','leap','hopBack'])P[k]=0;touchOff();P.trail=null;for(const k in HELD)delete HELD[k];}
/* zones of the learnable skills; called for every zone that is not a trap or arrow rain */
function artZone(z,dt){z.tick-=dt;if(z.type==='buoy'&&z.bz&&z.t<=0&&!z.fr){z.bz=0;boom(z.x,z.y,105,'255,93,115');SFX.slam();addShake(5);areaHit(z.x,z.y,105,38,'buoy');}
  if(z.type==='slowg'){for(const m of near(z.x,z.y,z.r))m.chill=Math.max(m.chill||0,0.4);return;}if(z.type==='haz'){hazZone(z,dt);return;}
  if(z.fr&&z.type!=='pool'&&z.type!=='cyc')return;
  if(z.type==='pool'){if(z.fo){const d=dist(P,z);if(d>40){z.x+=(P.x-z.x)/d*95*dt;z.y+=(P.y-z.y)/d*95*dt;}}for(const m of D.mobs)if(m.hp>0&&!hid(m)){const d=dist(m,z);if(d<z.r&&d>12&&los(z,m)){const k=(m.t==='golem'?60:170)*dt/d;shove(m,(z.x-m.x)*k,(z.y-m.y)*k);}}if(z.tick<=0&&!z.fr){z.tick=0.5;areaHit(z.x,z.y,z.r,14,z.sk||'pool',0.4);}}
  else if(z.type==='cyc'){z.x+=z.vx*dt;z.y+=z.vy*dt;if(solidAt(z.x,z.y,10)){z.x-=z.vx*dt;z.y-=z.vy*dt;z.vx=z.vy=0;}if(z.fr)return;for(const m of D.mobs)if(m.hp>0&&!hid(m)){const d=dist(m,z);if(d<z.r&&d>10&&los(z,m)){const k=(m.t==='golem'||m.rk===2?80:210)*dt/d;shove(m,(z.x-m.x)*k,(z.y-m.y)*k);}}if(z.tick<=0){z.tick=0.45;areaHit(z.x,z.y,z.r,14,'cyclone',0.36);}}
  else if(z.type==='mias'){if(z.tick<=0){z.tick=0.6;areaHit(z.x,z.y,z.r,9,z.sk||'miasma',0.36);}}
  else if(z.type==='spike'){if(z.t<=0&&!z.on){z.on=1;SFX.slam();addShake(3);emit(z.x,z.y,14,['#d9a066','#8d6a44','#ffffff'],210,0.5,4,420);fx.push({type:'boom',x:z.x,y:z.y,r:z.r,t:0.3,col:'217,160,102'});zone({type:'rockup',x:z.x,y:z.y,r:20,t:0.45,fr:1});areaHit(z.x,z.y,z.r,34,'spikes',0.75,null,0.9);}}
  else if(z.type==='boil'){if(z.tick<=0){z.tick=0.5;areaHit(z.x,z.y,z.r,9,z.sm?'estep':'boil',z.sm?0.13:0.36);}}
  else if(z.type==='geyser'){if(z.t<=0){boom(z.x,z.y,z.r,'144,224,239');SFX.splash();addShake(5);emit(z.x,z.y,34,['#90e0ef','#ffffff','#48cae4'],300,0.8,5,500);areaHit(z.x,z.y,z.r,34,'geyser',1,null,1);}}
  else if(z.type==='lamp'){if(z.tick<=0){z.tick=0.9;const e=near(z.x,z.y,z.r).sort((a,b)=>dist(z,a)-dist(z,b))[0];if(e){fx.push({type:'arcline',x:z.x,y:z.y-26,x2:e.x,y2:e.y-8,t:0.18});tone(1100,0.05,'sawtooth',0.025,-600);hit(e,15,'lamp',0.5);}}}}
const decoy=m=>{const z=D.zones&&D.zones.find(z=>z.type==='buoy'&&z.t>0&&dist(z,m)<z.r);return z?{x:z.x,y:z.y,r:12}:null;};
/* a blow that was turned */
function parried(){P.parT=0;P.inv=0.6;P.cd.parry=1.2;popText(P.x,P.y-40,'TURNED!','#4cc9f0',1);SFX.counter();SFX.slam();addShake(9);boom(P.x,P.y,130,'76,201,240');if(tq('parry')===1){P.en=Math.min(maxEn(),P.en+45);popText(P.x,P.y-56,'+45 ⚡','#ffd166');return;}areaHit(P.x,P.y,130,70,'parry',tq('parry')===0?1.85:1.3,null,1);}

/* ---------- drawing ---------- */
function drawArtZone(z){if(z.type==='haz'){drawHaz(z);return;}
  if(z.type==='pool'){cx.save();cx.translate(z.x,z.y);cx.scale(1,0.7);const um=z.sk==='umbra';cx.fillStyle=um?'rgba(34,14,64,0.62)':'rgba(72,202,228,0.22)';cx.beginPath();cx.arc(0,0,z.r,0,7);cx.fill();cx.strokeStyle=um?'rgba(190,150,255,0.85)':'rgba(200,245,255,0.8)';cx.lineWidth=4;for(let k=0;k<3;k++){cx.beginPath();cx.arc(0,0,z.r*(0.3+k*0.28),time*7+k*2,time*7+k*2+3.6);cx.stroke();}cx.restore();}
  else if(z.type==='boil'){cx.fillStyle='rgba(255,110,40,0.28)';cx.beginPath();cx.ellipse(z.x,z.y,z.r,z.r*0.7,0,0,7);cx.fill();const n=z.sm?3:11;for(let k=0;k<n;k++){const a=k*2.4+z.x,rr=z.r*0.8*Math.sqrt(((k*37+11)%100)/100),h=9+5*Math.sin(time*11+k*1.7),x=z.x+Math.cos(a)*rr,y=z.y+Math.sin(a)*rr*0.7;cx.fillStyle='#ff8c42';cx.beginPath();cx.moveTo(x-5,y);cx.lineTo(x,y-h-5);cx.lineTo(x+5,y);cx.fill();cx.fillStyle='#ffe066';cx.fillRect(x-2,y-h*0.5,4,h*0.5);}}
  else if(z.type==='cyc'){shadow(z.x,z.y,z.r*0.45,z.r*0.2);for(let k=0;k<6;k++){const w=8+k*8,y=z.y-k*15,x=z.x+Math.round(Math.sin(time*7+k*0.8)*6/PS)*PS;cx.strokeStyle=k%2?'#e6fff0':'#8ff0b8';cx.lineWidth=PS*2;cx.beginPath();cx.ellipse(x,y,w,w*0.34,0,time*12+k,time*12+k+4.4);cx.stroke();}}
  else if(z.type==='mias'){cx.fillStyle='rgba(110,170,40,0.24)';cx.beginPath();cx.ellipse(z.x,z.y,z.r,z.r*0.7,0,0,7);cx.fill();for(let k=0;k<9;k++){const a=k*2.4+z.x,rr=z.r*0.8*Math.sqrt(((k*37+11)%100)/100),u=(time*0.6+k*0.23)%1,s=PS*(u<0.5?3:2),x=z.x+Math.cos(a)*rr,y=z.y+Math.sin(a)*rr*0.7-u*26;cx.fillStyle=k%3?'#7fbf3a':'#c8f07a';cx.fillRect(Math.round(x/PS)*PS,Math.round(y/PS)*PS,s,s);}}
  else if(z.type==='spike'){cx.strokeStyle='#d9a066';cx.lineWidth=PS;cx.beginPath();cx.ellipse(z.x,z.y,z.r*0.7,z.r*0.45,0,0,7);cx.stroke();}
  else if(z.type==='rockup'){const h=z.t>0.3?1:z.t>0.15?0.75:0.4;for(const [x,w,H] of [[-14,16,30],[4,20,46],[18,13,24]]){cx.fillStyle='#6b4f35';cx.beginPath();cx.moveTo(z.x+x-w/2,z.y+6);cx.lineTo(z.x+x,z.y-H*h);cx.lineTo(z.x+x+w/2,z.y+6);cx.fill();cx.fillStyle='#d9a066';cx.beginPath();cx.moveTo(z.x+x-w/2,z.y+6);cx.lineTo(z.x+x,z.y-H*h);cx.lineTo(z.x+x,z.y+6);cx.fill();}}
  else if(z.type==='geyser'){cx.strokeStyle='#90e0ef';cx.lineWidth=3;cx.fillStyle='rgba(144,224,239,0.3)';cx.beginPath();cx.ellipse(z.x,z.y,z.r*(1-z.t),z.r*0.7*(1-z.t),0,0,7);cx.fill();cx.stroke();}
  else if(z.type==='snare'){cx.strokeStyle='#52b788';cx.lineWidth=4;for(let k=0;k<9;k++){const a=k*0.7,x=z.x+Math.cos(a)*z.r*0.7,y=z.y+Math.sin(a)*z.r*0.5;cx.beginPath();cx.moveTo(x,y);cx.quadraticCurveTo(x+8*Math.sin(time*4+k),y-12,x,y-24);cx.stroke();}}
  else if(z.type==='lamp'){const y=z.y-26+Math.sin(time*3)*4;shadow(z.x,z.y,10,4);circle(z.x,y,11,'rgba(255,224,102,0.9)');circle(z.x-3,y-3,4,'#ffffff');cx.strokeStyle='#ffe066';cx.lineWidth=2;for(let k=-1;k<2;k++){cx.beginPath();cx.moveTo(z.x+k*5,y+9);cx.lineTo(z.x+k*5+Math.sin(time*6+k)*3,y+20);cx.stroke();}}
  else if(z.type==='buoy'){const q=[0,0.2,0,-0.2][beat(4,5)];shadow(z.x,z.y+4,13,5);cx.save();cx.translate(z.x,z.y);cx.rotate(q);cx.fillStyle='#ff5d73';cx.fillRect(-10,-16,20,18);cx.fillStyle='#fff';cx.fillRect(-10,-10,20,5);cx.fillStyle='#5c3a1a';cx.fillRect(-2,-30,4,14);circle(0,-32,4,Math.sin(time*12)>0?'#ffe066':'#ff8c42');cx.restore();}}
/* burning, soaked, chilled, marked */
function drawStatus(t){const a=[];if(t.burn>0)a.push('🔥');if(t.soak>0)a.push('💧');if(t.chill>0)a.push('❄️');if(t.zap>0)a.push('⚡');if(t.wnd>0)a.push('🌪️');if(t.grit>0)a.push('🪨');if(t.tox>0)a.push('☠️');if(t.hex>0)a.push('🌑');if(t.mark>0)a.push('🎯');if(a.length)label(a.join(''),t.x,t.y-t.r-(t===D.boss?26:20),11,'#fff');}
function drawArtsPlayer(){{const s=touchSigns();if(s&&P.hp>0)label(s,P.x,P.y-70,11,'#fff');}if(P.bub>0){cx.strokeStyle='rgba(189,224,254,0.9)';cx.fillStyle='rgba(189,224,254,0.16)';cx.lineWidth=3;cx.beginPath();cx.arc(P.x,P.y-12,25,0,7);cx.fill();cx.stroke();}
  if(P.parT>0){cx.strokeStyle='#4cc9f0';cx.lineWidth=5;cx.beginPath();cx.arc(P.x,P.y-10,27,-Math.PI/2,-Math.PI/2+Math.PI*2*P.parT/P.parMax);cx.stroke();}
  if((P.edgeT>0||P.tipN>0)&&P.edgeEl){cx.fillStyle=ELS[P.edgeEl].col;for(let k=0;k<3;k++){const a=time*5+k*2.1;cx.fillRect(P.x+Math.cos(a)*20-2,P.y-10+Math.sin(a)*9-2,4,4);}}
  if(P.holdT>0){cx.strokeStyle='rgba(233,196,106,0.8)';cx.lineWidth=3;cx.beginPath();cx.ellipse(P.x,P.y+6,23,9,0,0,7);cx.stroke();}
  if(P.aimT>0){cx.strokeStyle='rgba(255,209,102,0.6)';cx.lineWidth=2;cx.setLineDash([8,6]);cx.beginPath();cx.moveTo(P.x,P.y-8);cx.lineTo(P.x+P.fx*300,P.y-8+P.fy*300);cx.stroke();cx.setLineDash([]);}
  if(P.gullT>0&&P.gull){const g=P.gull,f=Math.sin(time*16)*7,d=g.to&&g.to.x<g.x?-1:1;cx.strokeStyle='#ffffff';cx.lineWidth=4;cx.beginPath();cx.moveTo(g.x-13,g.y-f);cx.lineTo(g.x,g.y);cx.lineTo(g.x+13,g.y-f);cx.stroke();circle(g.x,g.y,5,'#ffffff');cx.fillStyle='#f4a261';cx.fillRect(g.x+(d>0?4:-8),g.y-1,4,3);}}
function drawArtFx(f){if(f.type==='arcline'){const n=6,dx=(f.x2-f.x)/n,dy=(f.y2-f.y)/n;for(const [w,c] of [[6,'rgba(255,224,102,0.5)'],[2.5,'#ffffff']]){cx.strokeStyle=c;cx.lineWidth=w;cx.beginPath();cx.moveTo(f.x,f.y);for(let i=1;i<n;i++)cx.lineTo(f.x+dx*i+Math.sin(i*7+f.x+time*60)*7,f.y+dy*i+Math.cos(i*5+time*60)*7);cx.lineTo(f.x2,f.y2);cx.stroke();}return true;}
  if(f.type==='jet'){const c=Math.cos(f.a),s=Math.sin(f.a),k=Math.min(1,(0.2-f.t)*14+0.35)*f.r;for(const [w,q] of [[17,'rgba(72,202,228,0.55)'],[9,'#90e0ef'],[3.5,'#ffffff']]){cx.strokeStyle=q;cx.lineWidth=w;cx.lineCap='round';cx.beginPath();cx.moveTo(f.x+c*16,f.y+s*16);cx.lineTo(f.x+c*k,f.y+s*k);cx.stroke();}if(Math.random()<0.7)emit(f.x+c*k,f.y+s*k,2,['#90e0ef','#ffffff'],120,0.35,4);return true;}return false;}
