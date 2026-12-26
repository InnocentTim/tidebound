/* ================= FIGHT: boss guard, chains, class combos, perfect dodges, reactions and swapping setups =================
   A boss has a guard. While it is up most damage bounces off. Reactions, chains, combos and dodges at the last moment break it. */
const GUARD_UP=0.6,GUARD_OPEN=1.6,CHAIN_T=4,CHAIN_MAX=5;
/* boss health and strength per floor: B5, B10, B15 and so on */
const BOSS_HP=[1900,3700,14600,20800,23800],BOSS_DM=[1,1.05,1.85,1.9,1.93];
function bossStats(kind,n){const i=Math.max(0,Math.round(n/5)-1),k=Math.min(i,4),x=Math.max(0,i-4);return{hp:Math.round((BOSS_HP[k]+(x?x*6000-5600:0))*(1+0.05*Math.min((S.mem[kind]||{}).wins||0,3))),dm:+(BOSS_DM[k]+(x?x*0.2-0.18:0)).toFixed(2)};}
/* monsters get tougher a little faster than your gear does */
const mobScale=n0=>{const n=depOf(n0);return 1+0.18*(n-1)+0.075*Math.max(0,n-5)*Math.min(10,Math.max(0,n-5))/10;};
/* how much tougher common monsters are on top of the scale: [up to this floor, health, damage, walking speed]. Measured per floor, because B18 and B19 are hard by themselves.
   Helpers a boss calls stay as they were */
const TOUGH=[[1,1.15,1.1,1.1],[2,1.4,1.25,1.25],[5,2.4,1.8,1.25],[12,3,2.2,1.25],[17,1.8,1.5,1.25],[19,1.2,1.05,1.25],[22,2.1,1.65,1.25],[24,2.8,2,1.25],[29,1.8,1.4,1.25],[999,1.5,1.2,1.25]],
  mobK=()=>D&&VF(D.floor)?LOSTTOUGH[vHeat(D.floor)]:D&&!D.boss?TOUGH.find(q=>D.floor<=q[0]):[0,1,1,1],mobHpK=()=>mobK()[1],mobDmK=()=>mobK()[2];
/* what each path is best at. Warrior: tough up close, no reach. Mage: groups. Ranger: one target */
const ONEHIT=new Set(['bolt','ember','jet','shells','shard','spark','inkd','venom','gust']),AIMED=new Set(['arrow','gale','longs']);
const clsMul=k=>S.cls==='mage'?(ONEHIT.has(k)?0.8:1.25):S.cls==='ranger'?(AIMED.has(k)?1.2:k==='volley'||k==='arain'?0.75:1):1;
const steady=()=>!D||D.boss&&(S.cls!=='warrior'||D.boss.kind!=='titan')?1:S.cls==='warrior'?0.7:S.cls==='ranger'?0.85:1;
function breakOff(t,k){if(S.cls!=='warrior'||(k!=='slash'&&k!=='whirl')||t.hp<=0||D.boss||!(t.st==='tele'||t.st==='wind'||t.st==='aim'))return;t.st='move';t.stT=1.2;coHit(t,0,4);if(!(t.brT>time)){t.brT=time+0.8;popText(t.x,t.y-t.r-22,'INTERRUPTED','#ffd166');}}
/* what a floor expects, shown where you pick one */
const wantLv=n=>n<6?Math.max(1,n):n+2,wantTier=n=>n<3?0:n<6?1:n<11?2:3;
const myTier=()=>Math.min(WEAPONS[S.weapon].tier||0,ARMORS[S.armor].tier||0);
/* older weapons learn from your best one, so holding a lower wand for its element is a real choice */
function bestDmg(){let m=0;for(const id of S.forged||[]){const w=WEAPONS[id];if(w&&w.cls===curCls())m=Math.max(m,w.dmg*plusK(id));}return m;}
const weaponDmg=(id=S.weapon)=>{const d=Math.round(WEAPONS[id].dmg*plusK(id));return d+Math.round(Math.max(0,bestDmg()-d)*0.6);};

/* ---------- reactions: two elements meet ---------- */
const REACT={steam:{n:'Steam',e:'♨️',a:'water',b:'fire',d:'Bursts and hurts everything close by'},freeze:{n:'Freeze',e:'🧊',a:'water',b:'frost',d:'Monsters stand still, bosses slow down'},shock:{n:'Shock',e:'⚡',a:'water',b:'storm',d:'Lightning jumps to everything nearby'},shatter:{n:'Shatter',e:'💥',a:'frost',b:'fire',d:'Sudden heat cracks it: one heavy hit'},
  blaze:{n:'Firestorm',e:'🔥',a:'wind',b:'fire',d:'The fire jumps to everything close by'},hail:{n:'Hail',e:'🌨️',a:'wind',b:'frost',d:'Ice rains on the whole group and slows it'},mud:{n:'Mud',e:'🟤',a:'water',b:'earth',d:'It is stuck for 2 seconds, bosses slow down'},dust:{n:'Sandstorm',e:'🏜️',a:'wind',b:'earth',d:'Blinds everything around it for a moment'},
  toxic:{n:'Toxic Blast',e:'💥',a:'poison',b:'fire',d:'The poison blows up and hits the whole group'},plague:{n:'Plague',e:'🦠',a:'wind',b:'poison',d:'The poison spreads to everything close by'},magnet:{n:'Magnet',e:'🧲',a:'earth',b:'storm',d:'Pulls everything near it together and shocks it'},eclipse:{n:'Eclipse',e:'🌘',a:'shadow',b:'storm',d:'Lightning out of the dark: one heavy hit'},decay:{n:'Decay',e:'💀',a:'shadow',b:'poison',d:'Hits harder the weaker it already is'}};
/* what waits on a monster, and what comes of it when this element arrives. New reactions only at the end of REACT: the Titan's shields use the first four */
const MEET={fire:[['soak','steam'],['chill','shatter'],['tox','toxic'],['wnd','blaze']],water:[['burn','steam'],['zap','shock'],['chill','freeze'],['grit','mud']],frost:[['soak','freeze'],['burn','shatter'],['wnd','hail']],storm:[['soak','shock'],['hex','eclipse'],['grit','magnet']],
  wind:[['burn','blaze'],['chill','hail'],['tox','plague'],['grit','dust']],earth:[['soak','mud'],['zap','magnet'],['wnd','dust']],poison:[['burn','toxic'],['hex','decay'],['wnd','plague']],shadow:[['zap','eclipse'],['tox','decay']]};
const REACT2={
  blaze(t,d){t.burn=t.wnd=0;SFX.sizzle();emit(t.x,t.y,22,['#ff8c42','#ffe066'],240,0.7,5,-40);const l=near(t.x,t.y,120,t);for(const q of l){q.burnD=Math.max(q.burnD||0,d*0.1);q.burn=3;rawHit(q,d*0.3,'#ff8c42');}rawHit(t,d*(l.length?0.3:0.5),'#ff8c42');},
  hail(t,d){t.chill=t.wnd=0;SFX.counter();emit(t.x,t.y-40,24,['#d8fbff','#ffffff'],150,0.7,4,320);for(const q of near(t.x,t.y,115)){rawHit(q,d*0.4,'#d8fbff');if(q.hp>0)q.chill=3;}},
  mud(t,d,boss){t.soak=t.grit=0;SFX.gel();emit(t.x,t.y,18,['#8d6a44','#d9a066'],120,0.7,5,200);if(boss)t.chill=5;else t.stun=Math.max(t.stun||0,2);},
  dust(t,d,boss){t.wnd=t.grit=0;noise(0.4,0.08,900,'bandpass');emit(t.x,t.y,30,['#e9d8a6','#d9a066'],260,0.8,4);for(const q of near(t.x,t.y,125)){if(q!==D.boss)q.stun=Math.max(q.stun||0,1);rawHit(q,d*(boss&&q===t?0.4:0.25),'#e9d8a6');}},
  toxic(t,d){t.burn=t.tox=0;boom(t.x,t.y,110,'200,255,90');SFX.slam();emit(t.x,t.y,24,['#c8ff5a','#ff8c42'],260,0.6,5);for(const q of near(t.x,t.y,110))rawHit(q,d*0.5,'#c8ff5a');},
  plague(t,d){t.wnd=0;SFX.gel();emit(t.x,t.y,22,['#a5e84a','#8ff0b8'],220,0.7,4);const l=near(t.x,t.y,140,t),k=Math.max(t.toxD||0,d*0.06);t.tox=6;t.toxD=k;for(const q of l){q.tox=6;q.toxD=Math.max(q.toxD||0,k);}rawHit(t,d*(l.length?0.2:0.4),'#a5e84a');},
  magnet(t,d){t.zap=t.grit=0;tone(180,0.25,'square',0.04,240);const l=near(t.x,t.y,180,t);for(const q of l){if(q!==D.boss){const g=dist(q,t),n=Math.max(0,Math.floor((g-t.r-q.r-6)/8*0.8));for(let i=0;i<n;i++)shove(q,(t.x-q.x)/g*8,(t.y-q.y)/g*8);}fx.push({type:'arcline',x:t.x,y:t.y-8,x2:q.x,y2:q.y-8,t:0.22});rawHit(q,d*0.35,'#ffd166');}rawHit(t,d*0.4,'#ffd166');},
  eclipse(t,d){t.zap=t.hex=0;SFX.breakit();emit(t.x,t.y,24,['#3a1d6e','#c9b0ff','#ffe066'],240,0.7,5);fx.push({type:'bolt',x:t.x,y:t.y,t:0.3});rawHit(t,d*0.75,'#c9b0ff');},
  decay(t,d){t.hex=t.tox=0;SFX.gel();emit(t.x,t.y,22,['#5a2f8a','#a5e84a'],160,0.8,5);rawHit(t,d*(0.4+0.8*(1-clamp(t.hp/t.max,0,1))),'#c77dff');}
};
const RK=Object.keys(REACT),COMBOS=RK.map(r=>REACT[r].n.toUpperCase()+'!'),COMBOC=['#ffffff','#bfe9ff','#ffe066','#ffb38a','#ff8c42','#d8fbff','#d9a066','#e9d8a6','#c8ff5a','#a5e84a','#ffd166','#c9b0ff','#c77dff'];
/* which reaction breaks each boss's guard fastest */
const WEAKR={warden:'steam',serpent:'shock',mother:'shatter',keeper:'freeze'},WEAKR2={warden:'blaze',serpent:'magnet',mother:'eclipse',keeper:'toxic'};
const reactTag=r=>`${REACT[r].e} ${REACT[r].n}`,reactHow=r=>`${elTag(REACT[r].a)} + ${elTag(REACT[r].b)}`;
const knowsR=k=>k!=='titan'&&(!!((S.dex||{})[k]&4)||(!!S.mem[k]&&!!(S.secrets||S.mem[k].lastDeath||S.mem[k].wins)));
function reaction(t,r,d){deedReact(r);const boss=t===D.boss,good=boss&&t.kind!=='titan'&&(WEAKR[t.kind]===r||WEAKR2[t.kind]===r);if(boss&&t.kind==='titan')shieldHit(t,r);t.cmbT=time+1.4;coCombo(t,RK.indexOf(r));
  if(r==='steam'){t.soak=t.burn=0;emit(t.x,t.y,18,['#ffffff','#dfe7ee'],170,0.7,5,-60);SFX.sizzle();for(const q of near(t.x,t.y,80))rawHit(q,d*0.5,'#ffffff');}
  else if(r==='freeze'){t.soak=0;SFX.counter();emit(t.x,t.y,16,['#bfe9ff','#ffffff'],150,0.6,4);if(boss)t.chill=5;else t.stun=Math.max(t.stun||0,1.6);}
  else if(r==='shock'){t.soak=t.zap=0;tone(900,0.12,'sawtooth',0.04,-500);const l=near(t.x,t.y,180,t).slice(0,3);for(const q of l){fx.push({type:'arcline',x:t.x,y:t.y-8,x2:q.x,y2:q.y-8,t:0.22});rawHit(q,d*0.6,'#ffe066');}if(!l.length)rawHit(t,d*0.35,'#ffe066');}
  else if(REACT2[r])REACT2[r](t,d,boss);
  else{t.chill=t.burn=0;SFX.breakit();emit(t.x,t.y,18,['#ffb38a','#bfe9ff','#ffffff'],220,0.6,5,200);rawHit(t,d*0.7,'#ffb38a');}
  if(boss&&t.alive){if(good){learnDex(t.kind,4);comboTxt({x:t.x,y:t.y-20,r:t.r},'GUARD CRACKS!','#ffd166');}guardHit(t,good?42:10);}}
/* guard damage in percent. Bigger groups face a sturdier guard */
function guardHit(b,pts){if(!b||b.kind==='titan'||!b.alive||b.stag>0||!fighting)return;if(coGuest()){coHit(b,pts,6);return;}b.gT=time+4;b.brk=(b.brk||0)+b.max*0.15*pts/100/(1+0.4*((CO.run?mates().length+1:1)-1));if(b.brk>=b.max*0.15)stagger(b);}
function guardTick(b,dt){if(!(b.stag>0)&&b.brk>0&&!(b.gT>time))b.brk=Math.max(0,b.brk-b.max*0.15*0.04*dt);
  /* a boss cannot be burst past these points: it changes how it fights */
  const ph=b.hp<=b.max/3+1?2:b.hp<=b.max*2/3+1?1:0;if(ph>(b.ph||0)){b.ph=(b.ph||0)+1;if(b.hp>0)phaseUp(b);}}
const phaseGate=b=>b.ph===2?-1e9:b.max*(b.ph?1/3:2/3);
function phaseUp(b){comboTxt(b,b.ph===2?'LAST STAND!':'IT CHANGES!','#ff8fab');fx.push({type:'ring',x:b.x,y:b.y,t:0.4,col:'255,93,115'});addShake(9);SFX.roar();if(b.stag>0)return;b.atk=null;b.atkT=0.9;
  const n=b.ph===2?14:10;for(let i=0;i<n;i++){const a=i/n*Math.PI*2;proj.push({x:b.x,y:b.y,vx:Math.cos(a)*190,vy:Math.sin(a)*190,r:8,dmg:Math.round(9*b.dm),from:'b',src:'ring',life:2.6});}}
/* attacks follow each other faster, and later on some come in pairs */
const phaseWait=b=>(b.ph&&Math.random()<b.ph*0.2?0.35:1)*(1-0.1*(b.ph||0));

/* ---------- chains and class combos ---------- */
const CLASSCOMBOS={
  mage:[['blink','orb','Tidefall'],['wave','storm','Thunderhead'],['pool','nova','Maelstrom'],['fring','boil','Hot and Cold'],['boil','wave','Scalding Tide'],['geyser','storm','Skyfall'],['estep','orb','Fire and Foam'],['fring','orb','Iceberg'],['cyclone','boil','Fire Tornado'],['miasma','boil','Swamp Gas'],['spikes','storm','Lodestone']],
  warrior:[['dash','whirl','Riptide'],['whirl','quake','Shorebreak'],['leap','whirl','Breaker Spin'],['anchor','heavy','Keelhaul'],['bash','cleave','Open the Gates'],['quake','cleave','Split the Sea'],['parry','whirl','The Answer'],['spin','leap','Waterspout'],['quake','spin','Dust Devil'],['reap','whirl','Harvest Moon']],
  ranger:[['dash','volley','Drive-by'],['trap','volley','Shooting Gallery'],['hop','arain','Falling Back'],['mark','gale','Marked for the Storm'],['net','volley','Full Net'],['arain','gale','Eye of the Storm'],['mark','longs','One Shot'],['hop','volley','Kick Off'],['vial','arain','Poison Rain'],['rock','volley','Landslide']]
};
let HIST=[],CAST={},LANDED={},CHAIN={n:0,t:0,r:[]},CMBO=null,CMBCD={},PERF=null,SLOWMO=0,swapCd=0,perfCd=0;
function fightReset(){HIST=[];CAST={};LANDED={};CHAIN={n:0,t:0,r:[]};CMBO=null;CMBCD={};PERF=null;SLOWMO=0;P.dodT=0;}
function noteCast(s){volcCast(s);HIST.push({s,t:time});if(HIST.length>8)HIST.shift();CAST[s]=(CAST[s]||0)+1;}
/* called when a skill lands. Only the first hit of a cast counts */
function chainMul(t,s){const c=CAST[s]||0;let k=1;
  if(c&&LANDED[s]!==c){LANDED[s]=c;if(time>CHAIN.t){CHAIN.n=0;CHAIN.r=[];}
    if(!CHAIN.r.includes(s)){CHAIN.n=Math.min(CHAIN_MAX,CHAIN.n+1);CHAIN.r=[...CHAIN.r,s].slice(-2);CHAIN.t=time+CHAIN_T;if(CHAIN.n>1){tone(420+CHAIN.n*90,0.06,'triangle',0.03);if(t===D.boss)guardHit(t,2+CHAIN.n);}}
    const m=CLASSCOMBOS[curCls()].find(q=>q[1]===s&&!(CMBCD[q[2]]>time)&&HIST.some(h=>h.s===q[0]&&time-h.t<3.2));
    if(m){CMBCD[m[2]]=time+7;CMBO={s,c};S.combos=S.combos||{};const nw=!S.combos[m[2]];S.combos[m[2]]=(S.combos[m[2]]||0)+1;popText(P.x,P.y-56,m[2].toUpperCase()+'!','#ffd166',1);SFX.level();P.en=Math.min(maxEn(),P.en+8);if(t===D.boss)guardHit(t,14);if(nw){gainXP(20);toast(`New combo: ${m[2]} (${SKILLS[m[0]].n}, then ${SKILLS[m[1]].n})`);}}
    if(PERF&&PERF.end>time&&!PERF.s){PERF.s=s;PERF.c=c;}}
  if(CMBO&&CMBO.s===s&&CMBO.c===c)k*=1.45;if(PERF&&PERF.s===s&&PERF.c===c)k*=1.5;return k*(1+0.08*Math.max(0,(time<CHAIN.t?CHAIN.n:0)-1));}
/* moving out of a blow at the last moment */
function threatAt(x,y){for(const p of proj)if(p.from==='b'&&Math.hypot(p.x-x,p.y-y)<62)return true;const b=D&&D.boss,a=b&&b.alive&&b.atk;
  if(a){const d=Math.hypot(b.x-x,b.y-y);if(a.type==='slam'&&a.t<0.4&&Math.hypot(a.x-x,a.y-y)<a.r+14)return true;
    if(a.type==='spout'&&a.spots.some(s=>s.on&&!s.done&&s.t<0.4&&Math.hypot(s.x-x,s.y-y)<s.r+14))return true;
    if(['charge','lunge','bite','walk'].includes(a.type)&&(a.phase==='go'&&d<150||a.phase==='tele'&&a.t<0.16&&d<230))return true;
    if(a.type==='beam'&&(a.phase==='go'||a.t<0.3)){const l=lureOf(b);if(beamAngles(a).some(g=>Math.abs(angDiff(Math.atan2(y-l.y,x-l.x),g))<0.25))return true;}}
  if(ringNear(x,y))return true;return !!D&&D.mobs.some(m=>m.hp>0&&(m.st==='charge'||m.st==='lunge')&&Math.hypot(m.x-x,m.y-y)<72);}
function perfect(){if(perfCd>time)return;perfCd=time+2;PERF={end:time+3,s:null};SLOWMO=0.28;P.en=Math.min(maxEn(),P.en+16);popText(P.x,P.y-44,'PERFECT DODGE!','#80ed99',1);fx.push({type:'ring',x:P.x,y:P.y,t:0.35,col:'128,237,153'});tone(1250,0.16,'triangle',0.05,350);rumble(0.3,60);if(inHall())hallPerfect();else S.stats.perfect=(S.stats.perfect||0)+1;if(D&&D.boss&&D.boss.alive)guardHit(D.boss,11);}

/* ---------- two setups, each with its own weapon. Swap them in the middle of a fight ---------- */
function gearSets(){const L=loadout();if(!Array.isArray(L.gear))L.gear=[null,null];const g=L.gear[L.on];if(!g||g[0]!==S.weapon||g[1]!==S.off)L.gear[L.on]=[S.weapon,S.off];return L;}
function swapSet(){if(swapCd>time||P.hp<=0||dead)return false;const L=gearSets(),j=L.on?0:1,g=L.gear[j];L.on=j;
  if(g&&WEAPONS[g[0]]&&S.weapons.includes(g[0])&&canWear(WEAPONS[g[0]],curCls())){S.weapon=g[0];S.off=g[1]&&S.offs.includes(g[1])?g[1]:g[1]?S.off:null;}
  slotKey='';swapCd=time+(capeOn('warrior')?0.5:1.5);buildPlayerSprites();gearSets();P.hp=Math.min(P.hp,maxHp());P.en=Math.min(P.en,maxEn());SFX.click();SFX.magic();const e=ELS[weaponEl()],c=e?e.col:'#ffffff';popText(P.x,P.y-42,`${j?'B':'A'} · ${WEAPONS[S.weapon].n}`,c,1);emit(P.x,P.y-12,14,[c,'#ffffff'],150,0.5,3);save();return true;}
/* the chain counter under the status bar */
function drawChain(x,y){if(scene!=='dungeon'||CHAIN.n<2||time>CHAIN.t)return;const u=(CHAIN.t-time)/CHAIN_T;olabel(`CHAIN ×${CHAIN.n}`,x,y,15,CHAIN.n>=CHAIN_MAX?'#ffd166':'#ffffff','rgba(0,0,0,0.75)','left');rrg(cx,x,y+5,74,4,2);cx.fillStyle='rgba(0,0,0,0.5)';cx.fill();rrg(cx,x,y+5,Math.max(2,74*u),4,2);cx.fillStyle='#ffd166';cx.fill();}
/* ---------- in the menus ---------- */
function comboList(b){const kn=knownSkills(),l=CLASSCOMBOS[curCls()];b.appendChild(el('div','sh','Combos'));const g=el('div','weak combos');
  for(const [a,c,n] of l){const has=[a,c].every(s=>kn.includes(s)),f=(S.combos||{})[n];g.appendChild(el('div',has?'':'dimmed',`<b>${f?'✓ ':''}${n}</b><span>${SKILLS[a].e} ${SKILLS[a].n}</span><span>then ${SKILLS[c].e} ${SKILLS[c].n}</span>`));}b.appendChild(g);
  note(b,'Land the second skill within 3 seconds of the first: +45% damage, some energy back, and a boss loses guard. Different skills one after another build a <b>chain</b>, up to +32%.');}
function reactList(b){b.appendChild(el('div','sh','Reactions'));const g=el('div','weak');for(const r of RK)g.appendChild(el('div','',`<b>${reactTag(r)}</b><span>${reactHow(r)}</span><span>${REACT[r].d}</span>`));b.appendChild(g);}
const FIGHTTIPS='A boss has a <b>guard</b>, the yellow bar. While it holds, most of your damage bounces off. Break it with the right reaction, combos, chains and dodges at the last moment, then hit as hard as you can.';
