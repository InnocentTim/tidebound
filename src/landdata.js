/* ================= LOST ISLE, the lists: a second land you sail to, Fire Mountain in the middle of it, geodes, crab pots, golden shells. How it works is in land.js ================= */
const LV0=900,VF=n=>n>=LV0&&n<LV0+30,vLvl=n=>(n-LV0)%10+1,vHeat=n=>Math.floor((n-LV0)/10);
const HEATS=[{n:'Calm',e:'🌋',d:'The mountain only smokes a little.',b:6,k:0.7,g:1500},{n:'Rumbling',e:'🌋🌋',d:'More lava, and what lives in it is awake.',b:14,k:0.7,g:4000},{n:'Burning',e:'🌋🌋🌋',d:'For those who know the Abyss.',b:23,k:0.8,g:7000}];
/* how deep in the Grotto a floor of the mountain would be */
const HALLF=994,depOf=n=>n===HALLF?1:VF(n)?Math.round(HEATS[vHeat(n)].b+HEATS[vHeat(n)].k*vLvl(n)):n;
/* the end of a way: nothing leads further down from here */
const noDown=n=>n===HALLF||n===RAIDF||VF(n)&&vLvl(n)===10;
const LOSTTOUGH=[[0,2.4,1.8,1.25],[0,2.5,1.85,1.25],[0,2.4,1.8,1.25]];
Object.assign(MOBS,{
  cinder:{hp:92,spd:60,dmg:16,xp:26,r:15,drop:'coal',gold:10},
  salam:{hp:80,spd:58,dmg:15,xp:28,r:15,drop:'embers',gold:11},
  ashbat:{hp:48,spd:120,dmg:12,xp:18,r:12,drop:'wing',gold:7,fly:1}
});
WEAK.cinder=['water','fire','wind','poison'];WEAK.salam=['frost','fire','earth','poison'];WEAK.ashbat=['storm','fire','earth','wind'];
Object.assign(MOBN,{cinder:'Cinder Crab',salam:'Fire Salamander',ashbat:'Ash Bat'});
Object.assign(BIOMES,{
  ashcave:{name:'Fire Mountain',mobs:['cinder','cinder','ashbat','salam'],shape:'cave',floor:'#6a5a60',alt:'#5d4e55',top:'#170d12',face:'#54404a',lip:'#a0694f',acc:'255,150,80',dark:0.5,props:['rock','crystal','rock'],fine:['crack','rubble','pebble','crack','bone'],part:'#ffb45a',mode:'ember'},
  magma:{name:'The Glowing Halls',mobs:['salam','salam','cinder','ashbat'],shape:'rooms',floor:'#74525a',alt:'#66454e',top:'#1c0a0c',face:'#6b3a3a',lip:'#e0834a',acc:'255,120,60',dark:0.5,props:['pillar','crystal','rock'],fine:['crack','crack','rubble','bone'],part:'#ff8c42',mode:'ember'},
  heartm:{name:'Heart of the Mountain',mobs:['salam','cinder','ashbat','ashbat'],shape:'cave',floor:'#7d4a4c',alt:'#6f3f43',top:'#22090a',face:'#7a3530',lip:'#ffa24d',acc:'255,200,90',dark:0.46,props:['crystal','ribs'],fine:['crack','bone','rubble'],part:'#ffd166',mode:'ember'}
});
for(const k of ['ashcave','magma','heartm'])BIOMES[k].id=k;
const lostTheme=n=>BIOMES[vLvl(n)===10?'heartm':vLvl(n)<6?'ashcave':'magma'];
/* ---------- things ---------- */
const IT=(id,n,e,sell,k,w,x)=>{ITEMS[id]=Object.assign({n,e,sell,k},x);WHERE[id]=w;},M1='In geodes. Marco cracks them open',M2='In fire geodes from Fire Mountain. Marco cracks them open';
IT('geode','Geode','🪨',30,'mat','Ore in the Grotto and boulders on your island sometimes hide one',{mn:1});
IT('fgeode','Fire Geode','🌋',60,'mat','Ore and chests in Fire Mountain on Lost Isle',{mn:1});
IT('embers','Ember Shard','🔶',40,'mat','Fire Salamanders and ore in Fire Mountain on Lost Isle',{mn:1});
const GEM={geode:[['quartz',28],['agate',24],['jade',20],['amber',12],['ameth',8],['garnet',5],['aqua',2.4],['starsap',0.6]],fgeode:[['amber',16],['garnet',18],['obsid',20],['ameth',14],['opal',14],['aqua',12],['starsap',1.5],['dragon',2]]};
for(const [id,n,e,s,w] of [['quartz','Sea Quartz','🔹',45,M1],['agate','Beach Agate','🟠',60,M1],['jade','Jade','🟩',85,M1],['amber','Amber','🔸',120,M1],['ameth','Amethyst','🟣',150,M1],['garnet','Garnet','🔴',190,M1],['aqua','Aquamarine','💠',280,M1],['opal','Fire Opal','🔥',330,M2],['obsid','Obsidian','⬛',240,M2],['starsap','Star Sapphire','🌟',1300,M1+'. Very rare'],['dragon',"Dragon's Eye",'👁️',1800,M2+'. Very rare']])IT(id,n,e,s,'mat',w,{mn:1});
const MINS=['quartz','agate','jade','amber','ameth','garnet','aqua','opal','obsid','starsap','dragon'];
IT('shrimp','Shrimp','🦐',45,'fish','Crab pots');IT('mussel','Mussel','🐚',38,'fish','Crab pots');IT('cray','Crayfish','🦞',85,'fish','Crab pots');
IT('goldsh','Golden Shell','🐚',0,'mat','On Lost Isle, 24 of them. The parrots there want them',{mn:1,nt:1});
IT('cpot','Crab Pot','🧺',150,'farm','Teo makes them. Talk to Teo');IT('bait','Bait','🪱',6,'farm','Teo sells it. Talk to Teo');
/* ---------- what the trading parrot has: pieces for your own island ---------- */
addDeco({
  pierlamp:{n:'The lamp from the pier',cat:'light',p:0,b:25,block:1,aw:44,ah:92,made:'It hung on the last post of the pier for thirty years.',glow:['255,214,130',185,-64]},
  lavalamp:{n:'Lava lantern',cat:'light',p:0,b:22,block:1,aw:48,ah:76,made:'The trading parrot on Lost Isle has it.',glow:['255,140,60',120,-36]},
  tikit:{n:'Island totem',cat:'fest',p:0,b:35,block:1,aw:64,ah:120,made:'The trading parrot on Lost Isle has it.',glow:['255,170,80',90,-70]},
  pperch:{n:'Parrot perch',cat:'fest',p:0,b:40,block:1,aw:72,ah:104,vars:3,made:'The trading parrot on Lost Isle has it.'},
  dragsk:{n:'Dragon skull',cat:'fest',w:3,h:2,p:0,b:70,block:1,aw:150,ah:116,made:'The trading parrot on Lost Isle has it.',glow:['255,120,60',110,-40]},
  gparrot:{n:'The Golden Parrot',cat:'fest',w:2,h:2,p:0,b:300,block:1,aw:104,ah:150,made:'For whoever finds all 24 golden shells on Lost Isle.',glow:['255,224,120',130,-80]}});
const parrotG=(g,x,y,c,k)=>{const d=shade(c,-0.32),l=shade(c,0.32);k=k||1;g.save();g.translate(x,y);g.scale(k,k);poly(g,d,2,-10,14,8,8,12,-3,-4);poly(g,l,4,-8,11,6,7,8,-1,-4);ell(g,0,-14,10,13,d);ell(g,-1,-15,8.5,11.5,c);ell(g,-3,-12,5,8,l);poly(g,d,3,-22,11,-10,8,0,1,-8);ell(g,-3,-28,8.5,8.5,d);ell(g,-4,-29,7.4,7.4,c);ell(g,-7,-28,4,4,'#fff3d6');poly(g,'#4a3040',-10,-30,-18,-26,-12,-20,-9,-23);box(g,'#2a1c30',-8,-30,3,3);poly(g,l,-4,-37,3,-44,2,-34);g.restore();};
Object.assign(GART,{
  pierlamp:g=>{box(g,'#4a2f1c',-4,-84,8,82);box(g,'#7a5232',-4,-84,4,82);box(g,'#4a2f1c',-10,-8,20,8);box(g,'#7a5232',-10,-8,20,3);box(g,'#4a2f1c',-4,-86,24,6);box(g,'#7a5232',-4,-86,24,3);strk(g,'#6d7683',2,15,-80,15,-74);box(g,'#3d4654',8,-74,14,4);box(g,'#ffdf7a',9,-70,12,16);box(g,'#fff6cf',12,-67,5,10);box(g,'#3d4654',8,-54,14,4);box(g,'#3d4654',8,-70,2,16);box(g,'#3d4654',20,-70,2,16);ell(g,-4,-40,5,3,'#7a5232');strk(g,'#d8c08a',2,-6,-30,6,-26);strk(g,'#d8c08a',2,-6,-26,6,-22);},
  lavalamp:g=>{box(g,'#4a3a44',-15,-8,30,8);box(g,'#6c5862',-15,-8,30,3);poly(g,'#5a2a20',-12,-10,12,-10,9,-52,-9,-52);poly(g,'#ff7b2e',-10,-11,8,-11,6,-50,-7,-50);ell(g,-2,-20,6,7,'#ffd166');ell(g,2,-36,4,5,'#ffd166');ell(g,-3,-46,2.6,3,'#fff0b8');box(g,'#4a3a44',-12,-58,24,8);box(g,'#6c5862',-12,-58,24,3);strk(g,'#4a3a44',3,-6,-60,0,-70,6,-60);},
  tikit:g=>{for(const [y,c,w] of [[-34,'#a8622f',22],[-68,'#c98f3a',19],[-100,'#8c4a2a',17]]){box(g,shade(c,-0.4),-w-2,y,w*2+4,33);box(g,c,-w,y,w*2-6,31);box(g,shade(c,0.3),-w,y,6,31);for(const q of [-1,1]){box(g,'#fff0c8',q*8-5,y+6,9,8);box(g,'#3a2230',q*8-2,y+8,4,5);}box(g,'#3a2230',-10,y+19,20,7);for(let i=0;i<4;i++)box(g,'#fff0c8',-9+i*5,y+19,3,3);}poly(g,'#2fa36b',-20,-98,-30,-116,-10,-104,0,-120,10,-104,30,-116,20,-98);poly(g,'#7ee0a0',-14,-100,-20,-109,-6,-103);},
  pperch:(g,v)=>{box(g,'#5a3a22',-4,-60,8,60);box(g,'#a5713c',-4,-60,3,60);box(g,'#5a3a22',-24,-62,48,7);box(g,'#c98f5b',-24,-62,48,3);ell(g,0,-2,18,5,'#5a3a22');ell(g,0,-4,14,4,'#c98f5b');ell(g,18,-66,7,4,'#8a5a34');ell(g,18,-68,5,2,'#ffd166');parrotG(g,-2,-60,['#e8493a','#2f9fe0','#3fb45a'][v||0],1);},
  dragsk:g=>{ell(g,0,-6,66,12,'#54444c');poly(g,'#8d7f70',-60,-14,-52,-46,-20,-74,24,-78,52,-58,60,-22,40,-8,-30,-6);poly(g,'#e6dcc2',-56,-18,-48,-46,-18,-70,18,-73,40,-56,44,-26,10,-20,-30,-14);poly(g,'#fff6df',-46,-44,-18,-67,10,-69,-10,-52,-34,-36);for(const [x,y] of [[-14,-46],[24,-46]]){ell(g,x,y,10,9,'#3a2028');ell(g,x,y+1,5,5,'#ff7b2e');ell(g,x-1,y,2.4,2.4,'#ffe08a');}for(let i=0;i<6;i++)poly(g,'#fff6df',-46+i*15,-16+i%2*2,-38+i*15,-16,-42+i*15,-2);poly(g,'#8d7f70',-30,-68,-50,-104,-14,-74);poly(g,'#c9bda0',-30,-70,-47,-98,-20,-74);poly(g,'#8d7f70',30,-74,58,-104,46,-60);poly(g,'#c9bda0',32,-74,54,-97,43,-64);},
  gparrot:g=>{ell(g,0,-6,46,12,'#5b6470');box(g,'#5b6470',-40,-24,80,20);box(g,'#a4aebb',-40,-24,80,7);box(g,'#6c7683',-30,-46,60,24);box(g,'#c3ccd6',-30,-46,20,24);box(g,'#b8862a',-16,-40,32,12);box(g,'#ffd966',-16,-40,32,4);parrotG(g,0,-46,'#f0b429',2.05);}
});
/* ---------- the minecart station ---------- */
addDeco({cartst:{n:'Minecart station',cat:'mach',w:2,h:2,p:400,b:8,block:1,aw:120,ah:120}});
/* ---------- golden shells and parrots (needed by fixLost during initial loadSave) ---------- */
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
