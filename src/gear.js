/* ================= CLASS GEAR: weapons and armor only one path can wear =================
   Perk keys (weapon + armor are added together by gearPerk):
   slash flat slash damage · reach slash range · leech HP per slash hit · guard damage taken reduction
   bolt slash also fires a water bolt (share of slash) · spell spell damage · haste shorter spell cooldowns · en max energy · regen energy refill
   pierce extra enemies an arrow passes through · side number of side arrows (40% damage) · move speed · dodge chance to avoid a hit · dash cheaper dash */
Object.assign(ITEMS,{ink:{n:'Abyss Ink',e:'🫧',sell:70,k:'mat'},lantern:{n:'Angler Light',e:'🏮',sell:110,k:'mat'}});
/* Weapon trees. Each class has a one-handed line (leaves a hand for a shield, spell book or quiver) and a two-handed line. */
const LINES={
  warrior:{one:['Swords',['driftwood','coral','reef','abyss','trident']],two:['Greatswords · two hands',['cleaver','tidebreaker','leviathan']],off:['Shields',['oakshield','reefshield','abyssshield']]},
  mage:{one:['Wands',['driftwand','shellwand','pearlwand','inkwand','tidewand']],two:['Staffs · two hands',['wand','moonstaff','scepter']],off:['Spell books',['kelpbook','pearlbook','voidbook']]},
  ranger:{one:['Crossbows',['driftbow','shellbow','stingbow','abyssbow','tempest']],two:['Longbows · two hands',['longspear','stormcaster','deepfang']],off:['Quivers',['reedquiver','galequiver','deepquiver']]}
};
{const names={mage:['Driftwood Wand','Shell Wand','Pearl Wand','Inkwood Wand','Tidecaller Wand'],ranger:['Driftwood Crossbow','Shell Crossbow','Stinger Crossbow','Abyss Crossbow','Tempest Crossbow']},base=LINES.warrior.one[1];
  Object.assign(WEAPONS.driftwood,{perk:'Your first sword'});
  for(const c in LINES)LINES[c].one[1].forEach((id,k)=>{const b=WEAPONS[base[k]],w=c==='warrior'?b:WEAPONS[id]=Object.assign({},b,{n:names[c][k],perk:null});Object.assign(w,{cls:c,rank:k,tier:[0,1,2,2,3][k],hands:1,look:{warrior:'blade',mage:'wandlet',ranger:'crossbow'}[c],speed:k?0.12:0,perk:k?'Attacks 12% faster · one hand':'One hand'});});}
Object.assign(WEAPONS,{
  cleaver:{n:'Riptide Greatsword',cls:'warrior',look:'sword',dmg:12,reach:0.25,perk:'Reaches 25% further',cost:{coral:8,shell:8},gold:180,col:'#ffb703'},
  tidebreaker:{n:'Tidebreaker',cls:'warrior',look:'sword',dmg:22,reach:0.35,leech:2,perk:'Reaches 35% further · Slash heals 2 HP per enemy hit',cost:{scale:1,core:3,shell:10},gold:650,col:'#fb8500'},
  leviathan:{n:'Leviathan Greatsword',cls:'warrior',look:'sword',dmg:54,reach:0.45,leech:4,slash:8,perk:'Slash +8 damage, reaches 45% further, heals 4 HP per enemy hit',cost:{lantern:6,ink:4,scale:2},gold:2400,col:'#ff5d73'},
  wand:{n:'Coral Staff',cls:'mage',look:'staff',dmg:10,burst:46,spell:0.15,perk:'Bolts burst and hurt nearby enemies · big spells +15% damage',cost:{coral:8,gel:10},gold:180,col:'#ff8fab'},
  moonstaff:{n:'Moonpearl Staff',cls:'mage',look:'staff',dmg:20,burst:54,spell:0.3,haste:0.15,perk:'Wider bolt bursts · big spells +30% damage and 15% shorter cooldowns',cost:{scale:1,pearl:4,coral:8},gold:650,col:'#bde0fe'},
  scepter:{n:'Voidtide Staff',cls:'mage',look:'staff',dmg:48,burst:64,spell:0.5,haste:0.25,perk:'Huge bolt bursts · big spells +50% damage and 25% shorter cooldowns',cost:{ink:8,lantern:2,scale:2},gold:2400,col:'#c77dff'},
  longspear:{n:'Driftline Longbow',cls:'ranger',look:'longbow',dmg:11,pierce:1,perk:'Arrows pass through 1 enemy',cost:{coral:6,wing:8},gold:180,col:'#80ed99'},
  stormcaster:{n:'Stormcaster Longbow',cls:'ranger',look:'longbow',dmg:21,pierce:1,side:1,perk:'Arrows pass through 1 enemy · fires an extra side arrow (40% damage)',cost:{scale:1,fang:4,wing:10},gold:650,col:'#4cc9f0'},
  deepfang:{n:'Deepfang Greatbow',cls:'ranger',look:'longbow',dmg:51,pierce:2,side:2,perk:'Arrows pass through 2 enemies · fires 2 extra side arrows (40% damage)',cost:{lantern:4,ink:6,fang:6},gold:2400,col:'#06d6a0'}
});
for(const c in LINES)LINES[c].two[1].forEach((id,k)=>Object.assign(WEAPONS[id],{hands:2,rank:[1,2,4][k],tier:k+1}));
const OFFHANDS={
  oakshield:{n:'Driftoak Shield',cls:'warrior',tier:1,hp:15,guard:0.06,perk:'Take 6% less damage',cost:{shell:6,coral:4},gold:140,col:'#a47c52'},
  reefshield:{n:'Reef Bulwark',cls:'warrior',tier:2,hp:30,guard:0.1,perk:'Take 10% less damage',cost:{scale:1,shell:10},gold:500,col:'#4cc9f0'},
  abyssshield:{n:'Abyss Wall',cls:'warrior',tier:3,hp:55,guard:0.16,perk:'Take 16% less damage',cost:{core:6,ink:4,scale:1},gold:1800,col:'#9d4edd'},
  kelpbook:{n:'Kelp Primer',cls:'mage',tier:1,spell:0.15,en:10,perk:'Big spells +15% damage · +10 max energy',cost:{gel:8,wing:4},gold:140,col:'#52b788'},
  pearlbook:{n:'Pearl Codex',cls:'mage',tier:2,spell:0.28,en:20,haste:0.1,perk:'Big spells +28% damage, 10% shorter cooldowns · +20 max energy',cost:{scale:1,pearl:3},gold:500,col:'#e0aaff'},
  voidbook:{n:'Book of the Void',cls:'mage',tier:3,spell:0.45,en:35,haste:0.18,perk:'Big spells +45% damage, 18% shorter cooldowns · +35 max energy',cost:{ink:6,pearl:6,scale:1},gold:1800,col:'#7b2cbf'},
  reedquiver:{n:'Reed Quiver',cls:'ranger',tier:1,crit:0.1,perk:'10% chance to hit for double',cost:{wing:6,coral:4},gold:140,col:'#e9c46a'},
  galequiver:{n:'Gale Quiver',cls:'ranger',tier:2,crit:0.18,move:0.04,perk:'18% chance to hit for double · move 4% faster',cost:{scale:1,wing:8},gold:500,col:'#219ebc'},
  deepquiver:{n:'Deepsea Quiver',cls:'ranger',tier:3,crit:0.28,move:0.06,perk:'28% chance to hit for double · move 6% faster',cost:{fang:6,ink:4,lantern:1},gold:1800,col:'#06d6a0'}
};
/* rings: every path can wear every ring, one at a time. mend = health a second, feast = health for every monster that falls, luck = chance of double loot, glow = you see farther, pow = all damage */
const RINGS={
  slimering:{n:'Slime Band',tier:1,mend:0.6,perk:'Heals you a little all the time in the Grotto',cost:{gel:30,coral:10},gold:300,col:'#7ddf64'},
  crabring:{n:'Crab Claw Ring',tier:1,guard:0.05,perk:'Take 5% less damage',cost:{shell:30,coral:10},gold:300,col:'#f27a4f'},
  batring:{n:'Bat Wing Ring',tier:1,move:0.07,perk:'Walk 7% faster',cost:{wing:30,gel:15},gold:300,col:'#8a7ad8'},
  coralring:{n:'Coral Ring',tier:1,feast:4,perk:'Every monster you beat gives 4 health',cost:{coral:30,shell:10},gold:400,col:'#ff8fab'},
  pearlring:{n:'Void Pearl Ring',tier:2,en:30,regen:0.1,perk:'+30 max energy · energy refills 10% faster',cost:{pearl:24,coral:20},gold:1200,col:'#c77dff'},
  corering:{n:'Golem Ring',tier:2,hp:40,perk:'+40 max HP',cost:{core:24,shell:20},gold:1200,col:'#b0a89c'},
  fangring:{n:'Fang Ring',tier:2,crit:0.06,perk:'6% more chance to hit for double',cost:{fang:28,wing:20},gold:1200,col:'#e8f0f2'},
  magpiering:{n:'Magpie Ring',tier:2,luck:0.15,perk:'15% chance of double loot from a monster',cost:{quartz:6,jade:4,amber:3},gold:1500,col:'#7ae0c0'},
  inkring:{n:'Ink Ring',tier:3,dodge:0.06,perk:'6% chance to dodge a hit',cost:{ink:26,pearl:16},gold:3000,col:'#5a4ab8'},
  lampring:{n:'Lantern Ring',tier:3,glow:80,haste:0.05,perk:'You see much farther in the dark · skills come back 5% sooner',cost:{lantern:16,fang:16},gold:3000,col:'#ffd166'},
  emberring:{n:'Ember Ring',tier:3,pow:0.06,perk:'6% more damage',cost:{embers:24,garnet:3},gold:3500,col:'#ff7b2e'},
  echoring:{n:'Ring of Echoes',tier:3,speed:0.08,haste:0.05,perk:'Main attack 8% faster · skills come back 5% sooner',cost:{bronze:8,ink:16,core:16},gold:5000,col:'#d8b45a'},
  serpentring:{n:"Serpent's Heart Ring",tier:3,pow:0.05,hp:30,feast:3,perk:'5% more damage · +30 max HP · 3 health for every monster you beat',cost:{heart:1,pearl:30,fang:30,lantern:10},gold:8000,col:'#4cc9f0'}
};
const GEAR={weapon:{t:WEAPONS,own:'weapons',eq:'weapon',stat:'dmg'},armor:{t:ARMORS,own:'armors',eq:'armor',stat:'hp'},off:{t:OFFHANDS,own:'offs',eq:'off',stat:'tier'},ring:{t:RINGS,own:'rings',eq:'ring',stat:'tier'}};
/* S.forged remembers every piece you ever had, so selling an old one never locks the next one */
const everOwned=id=>S.forged.includes(id);
function gotGear(kind,id){const o=S[GEAR[kind].own];S.sold=(S.sold||[]).filter(q=>q[1]!==id);if(!o.includes(id))o.push(id);if(!S.forged.includes(id))S.forged.push(id);}
const gearCount=()=>S.weapons.length+S.offs.length+S.armors.length;
function gearValue(kind,id){const it=GEAR[kind].t[id];let v=(it.gold||0)*0.5;for(const k in it.cost||{})v+=ITEMS[k].sell*it.cost[k]*0.5;return Math.round(v);}
/* everything you may sell: not what you are wearing, and not the free starter pieces */
function sellable(){const a=[];for(const kind in GEAR){const G=GEAR[kind];for(const id of S[G.own])if(G.t[id].cost&&S[G.eq]!==id)a.push([kind,id]);}return a.sort((x,y)=>gearValue(...x)-gearValue(...y));}
function sellGear(kind,id){const G=GEAR[kind];if(!S[G.own].includes(id)||S[G.eq]===id||!G.t[id].cost)return false;S[G.own]=S[G.own].filter(q=>q!==id);earn(gearValue(kind,id));S.sold=[[kind,id],...(S.sold||[]).filter(q=>q[1]!==id)].slice(0,4);return true;}
function buyBack(kind,id){const v=gearValue(kind,id);if(S.gold<v)return false;S.gold-=v;S.stats.earned-=v;gotGear(kind,id);S.sold=S.sold.filter(q=>q[1]!==id);return true;}
/* what must be forged first */
function gearNeeds(kind,id){for(const l of ['one','two','off']){const a=LINES[GEAR[kind].t[id].cls]?.[l][1],k=a?a.indexOf(id):-1;if(k>0)return everOwned(a[k-1])?null:a[k-1];}return null;}
const maxRank=()=>Math.max(...S.forged.map(id=>WEAPONS[id]?WEAPONS[id].rank||0:0));
function grantRank(s,k){for(const c in LINES){const id=LINES[c].one[1][k];if(!s.weapons.includes(id))s.weapons.push(id);if(s.forged&&!s.forged.includes(id))s.forged.push(id);}}
Object.assign(ARMORS,{
  barnacle:{n:'Barnacle Guard',cls:'warrior',tier:1,hp:40,guard:0.08,perk:'Take 8% less damage',cost:{shell:8,coral:4},gold:160,col:'#8d99ae'},
  wardenplate:{n:'Warden Plate',cls:'warrior',tier:2,hp:80,guard:0.14,perk:'Take 14% less damage',cost:{scale:1,shell:8,core:2},gold:600,col:'#7b2cbf'},
  leviplate:{n:'Leviathan Plate',cls:'warrior',tier:3,hp:130,guard:0.2,perk:'Take 20% less damage',cost:{lantern:4,core:6,scale:2},gold:2200,col:'#c1121f'},
  kelprobe:{n:'Kelp Robe',cls:'mage',tier:1,hp:20,en:20,perk:'+20 max energy',cost:{gel:8,coral:4},gold:160,col:'#52b788'},
  pearlrobe:{n:'Pearl Robe',cls:'mage',tier:2,hp:50,en:40,regen:0.1,perk:'+40 max energy · energy refills 10% faster',cost:{scale:1,pearl:3,wing:6},gold:600,col:'#e0aaff'},
  voidrobe:{n:'Voidtide Robe',cls:'mage',tier:3,hp:85,en:60,regen:0.15,perk:'+60 max energy · energy refills 15% faster',cost:{ink:6,pearl:6,scale:2},gold:2200,col:'#5a189a'},
  scoutvest:{n:'Reef Scout Vest',cls:'ranger',tier:1,hp:30,move:0.05,perk:'Move 5% faster',cost:{wing:6,coral:4},gold:160,col:'#e9c46a'},
  galecloak:{n:'Gale Cloak',cls:'ranger',tier:2,hp:60,move:0.08,dash:4,perk:'Move 8% faster · Dash costs 4 less',cost:{scale:1,wing:10,fang:2},gold:600,col:'#219ebc'},
  stalker:{n:'Deep Stalker Coat',cls:'ranger',tier:3,hp:100,move:0.12,dash:6,dodge:0.12,perk:'Move 12% faster · Dash costs 6 less · 12% chance to dodge a hit',cost:{ink:4,lantern:3,fang:6},gold:2200,col:'#0b525b'}
});
const SET_BONUS=0.1;
const gearFor=(tbl,cls)=>Object.keys(tbl).filter(id=>tbl[id].cls===cls);
const canWear=(it,cls)=>!it.cls||it.cls===cls;
const offOn=()=>S.off&&WEAPONS[S.weapon].hands===1?OFFHANDS[S.off]:null;
function gearPerk(k){const o=offOn();return (WEAPONS[S.weapon][k]||0)+(ARMORS[S.armor][k]||0)+(o&&k!=='hp'?(o[k]||0)*plusK(S.off):0)+ringPerk(k);}
const offHp=()=>{const o=offOn();return Math.round((o?(o.hp||0)*plusK(S.off):0)+ringPerk('hp'));};
function setOn(){const w=WEAPONS[S.weapon],a=ARMORS[S.armor];return !!a.cls&&w.cls===a.cls&&w.tier===a.tier;}
/* strongest owned piece this class can wear; class armor wins close calls because of its perks */
function bestGear(tbl,owned,stat,cls,plus=S.plus){let best=null,bv=-1;for(const id of owned){const it=tbl[id];if(!it||!canWear(it,cls))continue;const v=it[stat]*(1+0.04*((plus&&plus[id])||0))+(stat==='hp'&&it.cls?25:0);if(v>bv){bv=v;best=id;}}return best;}
/* keeps a save valid: known ids only, every class has its starter, and never another class's gear in hand */
function fixGear(s){
  const cls=s.cls||'warrior';s.offs=(s.offs||[]).filter(id=>OFFHANDS[id]);
  if((s.v||2)<3){/* before 1.7 every class shared the blades: give each class its own weapon of the same rank */
    LINES.warrior.one[1].forEach((id,k)=>{if(s.weapons.includes(id))grantRank(s,k);});
    for(const b in s.mem){const m=s.mem[b];if(m.use&&m.use.harpoon){m.use.arrow=(m.use.arrow||0)+m.use.harpoon;delete m.use.harpoon;}if(m.feared==='harpoon')m.feared='arrow';}}
  s.weapons=[...new Set(s.weapons)].filter(id=>WEAPONS[id]);s.armors=[...new Set(s.armors)].filter(id=>ARMORS[id]);
  /* on the list of sold pieces and still in the bag: the sale counts */
  fixHoard(s,!s.cls);s.sold=(s.sold||[]).filter(q=>Array.isArray(q)&&GEAR[q[0]]&&GEAR[q[0]].t[q[1]]);for(const [k,id] of s.sold)s[GEAR[k].own]=s[GEAR[k].own].filter(q=>q!==id);
  grantRank(s,0);if(!s.armors.includes('straw'))s.armors.unshift('straw');
  if(!s.weapons.includes(s.weapon)||!canWear(WEAPONS[s.weapon],cls))s.weapon=bestGear(WEAPONS,s.weapons,'dmg',cls,s.plus);
  if(!s.armors.includes(s.armor)||!canWear(ARMORS[s.armor],cls))s.armor=bestGear(ARMORS,s.armors,'hp',cls,s.plus);
  if(!s.offs.includes(s.off)||!canWear(OFFHANDS[s.off],cls))s.off=bestGear(OFFHANDS,s.offs,'tier',cls,s.plus);
  fixHoard(s,!s.cls);s.forged=[...new Set([...(s.forged||[]),...s.weapons,...s.armors,...s.offs,...s.rings])];
  if(s.forgeJob&&!(GEAR[s.forgeJob.kind]&&GEAR[s.forgeJob.kind].t[s.forgeJob.id]))s.forgeJob=null;
  return s;
}
function equipGear(kind,id){const G=GEAR[kind],it=G.t[id];if(!it||!S[G.own].includes(id)||!canWear(it,S.cls||'warrior'))return false;S[G.eq]=id;
  if(kind==='off'&&WEAPONS[S.weapon].hands===2){S.weapon=bestGear(WEAPONS,S.weapons.filter(w=>WEAPONS[w].hands===1),'dmg',S.cls||'warrior');toast(`${WEAPONS[S.weapon].n} in one hand, ${it.n} in the other.`);}
  gearSets();P.hp=Math.min(P.hp,maxHp());P.en=Math.min(P.en,maxEn());buildPlayerSprites();return true;}
/* a path is a choice: locked at first, and each change costs twice the last one */
const CLSLV=20,clsCost=()=>Math.min(160000,10000*Math.pow(2,S.clsN||0));
const clsWhy=()=>S.level<CLSLV?`Level ${CLSLV}`:short({},clsCost());
/* changing path: gear is kept, and the best pieces the new path can wear go on */
function changeClass(id){
  const had=S.cls&&S.cls!==id;S.cls=id;
  if(had){S.weapon=bestGear(WEAPONS,S.weapons,'dmg',id);S.armor=bestGear(ARMORS,S.armors,'hp',id);S.off=bestGear(OFFHANDS,S.offs,'tier',id);}
  fixGear(S);buildPlayerSprites();updateTopbar();
}
function gearLine(kind,it){return [kind==='weapon'?`+${it.dmg} damage`:it.hp?`+${it.hp} max HP`:'',it.perk||''].filter(Boolean).join(' · ');}
const gearIcon=(kind,it)=>ICO[kind+':'+Object.keys(GEAR[kind].t).find(i=>GEAR[kind].t[i]===it)]||'⚔️';
