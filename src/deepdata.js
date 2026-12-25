/* ================= DEEP: what lives below B15, the fourth boss, its metal, and the big projects of a rich farm (the lists; how it works is in deep.js) ================= */
/* new kinds go at the end, so the numbers of the old ones stay the same */
Object.assign(MOBS,{
  hermit:{hp:135,spd:44,dmg:19,xp:36,r:18,drop:'core',gold:12},
  urchin:{hp:100,spd:32,dmg:15,xp:32,r:15,drop:'fang',gold:11},
  chimer:{hp:70,spd:80,dmg:14,xp:34,r:13,drop:'lantern',gold:11,fly:1},
  listener:{hp:145,spd:138,dmg:23,xp:40,r:17,drop:'ink',gold:14},
  mender:{hp:100,spd:120,dmg:18,xp:0,r:18,drop:'coral',gold:0}
});
const BOSSK=['warden','serpent','mother','keeper','titan'];
BOSSLINES.keeper={name:'Drowned Bell',
  first:"Dommm... Who walks there? I hear feet. I have not heard feet in so long.",
  won:"Your feet! I know your feet. Ring with me again. Louder this time!",
  last:{toll:"Last time my voice knocked you over. I was only calling.",slam:"I struck where you stood. I thought you were a rock. Rocks do not say ow.",walk:"I ran to you last time. You broke. Do not break.",counter:"You hit where I was waiting. I hear that coming, you know.",contact:"You were so warm last time. Come close again.",chimer:"My little ones sang for you. You fell asleep."},
  fav:s=>`I know that sound. That is ${s}. You always make that sound.`,many:a=>`Your ${ordinal(a)} time. I count the steps on the stairs.`,fear:s=>`Not the ${s}. It hurts inside the bell.`,
  cause:{toll:"Too loud? Everybody left when it was quiet, and now it is too loud.",slam:"Oh. Was that you, down there?",walk:"I only wanted to come closer.",counter:"I heard you breathe in.",contact:"So warm. So small.",chimer:"Hush, little ones. The feet have stopped."},
  jab:{wave:"Water, down here? It is all water.",storm:"Your lightning hums. I like the hum.",slash:"Ting, ting, ting. Your blade sings against me.",dash:"You ran and ran. Such a good drum.",arrow:"Tick, tick, tick. Like rain on a roof.",bolt:"Little pops. I counted them.",blink:"You were here. Then there. How do feet do that?"},
  defeat:"Dommm... It is quiet. And you... are still here?",enrage:"WHY DID IT GO QUIET? WHY DID YOU ALL GO?",
  learn:s=>`${cap(s)} again. I know that song now.`,stance:s=>pick([`I hear your ${s} before you do it.`,`Go on. Your ${s}. I am listening.`]),
  counter:s=>`I heard that ${s} coming!`,afraid:"That sound! Not that sound!",rent:n=>`${n} times on my stairs. The seventh step creaks for you.`};
WEAK.hermit=['storm','water','poison','earth'];WEAK.urchin=['fire','storm','shadow','poison'];WEAK.chimer=['frost','water','poison','wind'];WEAK.listener=['frost','fire','wind','shadow'];WEAK.keeper=['frost','water','poison','wind'];
WEAK.mender=['none','none'];Object.assign(MOBN,{mender:'Mender',hermit:'Anchor Crab',urchin:'Spine Urchin',chimer:'Chimer',listener:'Listener',keeper:'Drowned Bell'});

/* ---------- places ---------- */
Object.assign(BIOMES,{
  wrecks:{name:'Ship Graveyard',mobs:['hermit','hermit','urchin','urchin','angler'],shape:'cave',floor:'#5d6b62',alt:'#51604f',top:'#0c1416',face:'#5e4a3a',lip:'#a88a5e',acc:'255,190,110',dark:0.66,props:['mast','anchorp','wreck','barrels'],fine:['plank','plank','bone','pebble','shell','crack'],part:'#cfe3d2',mode:'bubble'},
  bells:{name:'Halls of the Bell',mobs:['chimer','chimer','listener','listener','hermit'],shape:'rooms',floor:'#3f6a66',alt:'#37605c',top:'#08161a',face:'#5a7a6a',lip:'#c9a85a',acc:'255,206,110',dark:0.64,props:['bellst','candles','column'],fine:['rune','crack','rubble','crack'],part:'#ffe6a6',mode:'ember'},
  belfry:{name:'Where It Listens',shape:'rooms',floor:'#33585c',alt:'#2c4e53',top:'#061015',face:'#4c6e68',lip:'#c9a85a',acc:'89,224,200',dark:0.7,props:['candles'],fine:['rune','crack','rubble','bone'],part:'#8ff0dc',mode:'snow'}
});
for(const k of ['wrecks','bells','belfry'])BIOMES[k].id=k;
/* below B20 the places take turns, two in every five floors */
const DEEPER=['ruins','gardens','works','bloom','trench','wrecks','bells'];
const deepTheme=n=>BIOMES[n<=17?'wrecks':n<=19?'bells':DEEPER[(Math.floor((n-21)/5)*2+((n-1)%5>1?1:0))%DEEPER.length]];
Object.assign(PROP_R,{mast:26,anchorp:27,barrels:28,bellst:27,candles:22});
LIT.candles=['255,200,110',84];
const DEEPPROP={
  mast:[84,120,(g,v)=>{strk(g,'#3a2a20',13,-6,-4,4,-104);strk(g,'#7a583c',8,-8,-4,2,-104);strk(g,'#3a2a20',7,-34,-70,34,-82);strk(g,'#7a583c',4,-34,-72,34,-84);if(v<2){poly(g,'#6f8078',-30,-68,-2,-74,-4,-34,-14,-40,-20,-26,-28,-36);poly(g,'#98aaa0',-28,-67,-10,-71,-13,-42,-20,-34,-26,-40);}strk(g,'#b89a6a',2.4,32,-80,24,-40,14,-6);poly(g,'#3a2a20',-30,0,-20,-14,20,-14,30,0);poly(g,'#5c4330',-24,-2,-17,-12,12,-12,18,-2);}],
  anchorp:[76,92,g=>{strk(g,'#2f3a40',11,-4,-8,8,-70);strk(g,'#66767c',6,-6,-8,6,-70);ell(g,10,-78,10,10,'#2f3a40');ell(g,10,-78,5,5,'#0c1416');strk(g,'#2f3a40',9,-14,-54,28,-62);strk(g,'#66767c',4,-14,-56,28,-64);strk(g,'#2f3a40',11,-34,-28,-24,-8,0,-4,22,-12,30,-34);strk(g,'#66767c',5,-34,-30,-24,-11,0,-7,20,-15,28,-35);poly(g,'#66767c',-40,-26,-34,-40,-26,-26);poly(g,'#66767c',24,-32,33,-44,37,-29);for(const [x,y] of [[-10,-20],[2,-40],[20,-14]])ell(g,x,y,4,3,'#b0673a');}],
  barrels:[84,70,(g,v)=>{const b=(x,y)=>{ell(g,x,y-4,17,8,'#3a2418');box(g,'#6b4328',x-16,y-34,32,30);box(g,'#96633c',x-13,y-34,9,30);box(g,'#4b2e1c',x+8,y-34,8,30);for(const q of [-29,-11])box(g,'#7c8a8e',x-17,y+q,34,4);ell(g,x,y-34,16,7,'#3a2418');ell(g,x,y-35,13,5,'#b98450');};b(-16,0);b(19,-2);if(v)b(1,-28);else{ell(g,2,-38,6,5,'#ffd166');ell(g,-4,-36,5,4,'#e0a52a');}}],
  bellst:[84,100,(g,v)=>{for(const x of [-30,30]){box(g,'#33454a',x-6,-78,12,78);box(g,'#6d8a86',x-6,-78,5,78);}box(g,'#33454a',-40,-88,80,12);box(g,'#6d8a86',-40,-88,80,5);ell(g,0,-56,15,13,'#6b4a12');poly(g,'#6b4a12',-15,-56,15,-56,24,-24,-24,-24);ell(g,-2,-56,11,10,v===1?'#5fae86':'#c98f2a');poly(g,v===1?'#5fae86':'#c98f2a',-13,-54,8,-54,14,-28,-21,-28);box(g,v===1?'#bfe6b8':'#ffe08a',-9,-58,4,26);box(g,'#6b4a12',-24,-28,48,4);ell(g,1,-20,5,5,'#33454a');}],
  candles:[62,64,g=>{ell(g,0,-4,26,8,'#33454a');for(const [x,h,w] of [[-14,26,8],[2,42,10],[16,18,8]]){box(g,'#b9a27a',x-w/2,-h,w,h-3);box(g,'#fff0cf',x-w/2,-h,w*0.45,h-3);ell(g,x,-h,w/2,3,'#fff0cf');ell(g,x,-h-8,4,7,'#ff9f1c');ell(g,x,-h-6,2.4,4,'#fff3b0');}}]
};

/* ---------- its metal, and what Marco makes of it: one weapon, one thing for the other hand and one armor for every path ---------- */
ITEMS.bronze={n:'Bell Bronze',e:'🔔',sell:160,k:'mat'};WHERE.bronze='The Drowned Bell on B20 gives it';
FORGE_SECS.weapon[5]=150;
{const W=(id,o)=>{WEAPONS[id]=Object.assign({hands:2,rank:5,tier:3,late:1},o);LINES[o.cls].two[1].push(id);},O=(id,o)=>{OFFHANDS[id]=Object.assign({tier:3,late:1},o);LINES[o.cls].off[1].push(id);},A=(id,o)=>{ARMORS[id]=Object.assign({tier:3,late:1},o);};
W('bellbreaker',{n:'Bellbreaker',cls:'warrior',look:'sword',dmg:62,reach:0.45,leech:5,slash:10,el:'earth',lend:'heavy',perk:'Slash +10 damage, reaches 45% further, heals 5 HP per enemy hit',cost:{bronze:6,scale:3,core:4},gold:4800,col:'#3fae8c'});
W('tollstaff',{n:'Staff of the Last Toll',cls:'mage',look:'staff',dmg:55,burst:66,spell:0.6,haste:0.28,att:'gust',lend:'nova',perk:'Huge bolt bursts · big spells +60% damage and 28% shorter cooldowns',cost:{bronze:6,scale:3,pearl:4},gold:4800,col:'#5fd0b0'});
W('echobow',{n:'Echo Longbow',cls:'ranger',look:'longbow',dmg:58,pierce:3,side:2,el:'frost',lend:'longs',perk:'Arrows pass through 3 enemies · fires 2 extra side arrows (40% damage)',cost:{bronze:6,scale:3,fang:4},gold:4800,col:'#d8b45a'});
O('bellshield',{n:'Bronze Bell Shield',cls:'warrior',hp:75,guard:0.18,el:'storm',lend:'bash',perk:'Take 18% less damage',cost:{bronze:4,scale:2,core:3},gold:3600,col:'#4fae8c'});
O('hymnal',{n:'Drowned Hymnal',cls:'mage',spell:0.52,en:45,haste:0.2,el:'wind',lend:'cyclone',perk:'Big spells +52% damage, 20% shorter cooldowns · +45 max energy',cost:{bronze:4,scale:2,ink:3},gold:3600,col:'#2f8a76'});
O('chimequiver',{n:'Quiver of Chimes',cls:'ranger',crit:0.32,move:0.08,el:'storm',lend:'lamp',perk:'32% chance to hit for double · move 8% faster',cost:{bronze:4,scale:2,fang:3},gold:3600,col:'#c9973a'});
A('bellplate',{n:'Bell Warden Plate',cls:'warrior',hp:160,guard:0.22,perk:'Take 22% less damage',cost:{bronze:5,scale:3,core:3},gold:4200,col:'#3f9a7c'});
A('bellrobe',{n:'Robe of the Deep Choir',cls:'mage',hp:108,en:75,regen:0.2,perk:'+75 max energy · energy refills 20% faster',cost:{bronze:5,scale:3,pearl:3},gold:4200,col:'#2a7f86'});
A('echocoat',{n:'Silent Step Coat',cls:'ranger',hp:125,move:0.14,dash:7,dodge:0.14,perk:'Move 14% faster · Dash costs 7 less · 14% chance to dodge a hit',cost:{bronze:5,scale:3,wing:6},gold:4200,col:'#4a6f7a'});}

/* ---------- big projects ---------- */
addDeco({
  glassh:{n:'Greenhouse',cat:'farm',w:6,h:5,rug:1,glass:1,p:0,b:120,aw:264,ah:264,made:'Mira has it built for you, under Land.'},
  tpost:{n:'Trading post',cat:'house',w:3,h:2,p:0,b:120,block:1,aw:152,ah:150,made:'Mira has it built for you, under Land.',glow:['255,210,130',120,-50]},
  gstat:{n:'Golden statue of you',cat:'fest',w:2,h:2,p:0,b:400,block:1,aw:104,ah:160,made:'Mira has it built for you, under Land.',glow:['255,224,120',130,-70]},
  obell:{n:'The old bell',cat:'fest',w:2,h:1,p:0,b:120,block:1,aw:104,ah:92,made:'Somebody far below gave it back to you.',glow:['120,235,205',90,-30]}});
Object.assign(GART,{
  glassh:g=>{glassBack(g,240,-52);glassFront(g,240,0);},
  tpost:g=>{box(g,'#4a2f1c',-66,-14,132,14);box(g,'#8a5a34',-66,-14,132,6);for(const x of [-60,54]){box(g,'#5a3420',x,-104,8,94);box(g,'#a9744a',x,-104,3,94);}box(g,'#6b4326',-58,-62,116,50);for(let x=-58;x<58;x+=14)box(g,'#8a5a34',x,-62,11,50);box(g,'#b98450',-64,-50,128,9);box(g,'#e0ad74',-64,-50,128,4);
    for(let i=0;i<8;i++)poly(g,i%2?'#fff3d6':'#1f7fa3',-72+i*18,-92,-54+i*18,-92,-50+i*15.5,-122,-64+i*15.5,-122);for(let i=0;i<8;i++)ell(g,-63+i*18,-92,9,7,i%2?'#e0cfa8':'#155f7c');box(g,'#5a3420',-62,-128,124,7);
    poly(g,'#6b4326',30,-128,33,-150,36,-128);poly(g,'#e63946',36,-149,58,-142,36,-135);for(const [x,c] of [[-42,'#ff9d1c'],[-26,'#e63946'],[-10,'#7bd389']]){ell(g,x,-55,8,6,shade(c,-0.25));ell(g,x-1,-57,6,4.4,c);}box(g,'#7c8a8e',18,-66,26,4);strk(g,'#ffd166',3,31,-78,31,-64);strk(g,'#ffd166',3,20,-76,42,-76);ell(g,20,-69,6,3,'#ffd166');ell(g,42,-69,6,3,'#ffd166');box(g,'#7a4a2b',38,-32,26,22);box(g,'#a9744a',38,-32,26,6);box(g,'#7a4a2b',-64,-28,24,18);box(g,'#a9744a',-64,-28,24,5);},
  gstat:g=>{ell(g,0,-6,48,13,'#5b6470');box(g,'#5b6470',-44,-22,88,18);box(g,'#8d97a5',-44,-22,88,7);box(g,'#6c7683',-34,-52,68,32);box(g,'#a4aebb',-34,-52,24,32);box(g,'#c3ccd6',-40,-60,80,10);box(g,'#e6ecf2',-40,-60,80,4);box(g,'#b8862a',-20,-44,40,14);box(g,'#ffd966',-20,-44,40,4);},
  obell:g=>{poly(g,'#4a3a2a',-46,0,-38,-12,40,-12,48,0);poly(g,'#7a5b3c',-42,-2,-36,-11,34,-11,40,-2);poly(g,'#1e4a46',-34,-10,-27,-40,-18,-64,-6,-74,10,-74,22,-62,29,-38,37,-10);poly(g,'#3f8f74',-31,-12,-24,-40,-15,-62,-4,-71,4,-71,8,-40,12,-12);poly(g,'#8fd0a0',-25,-16,-19,-42,-11,-60,-7,-60,-13,-40,-17,-16);box(g,'#1e4a46',-32,-22,66,4);box(g,'#d8c46a',-32,-26,62,3);strk(g,'#0e2624',3,18,-68,12,-54,20,-44,14,-30,22,-14);ell(g,1,-79,8,6,'#1e4a46');ell(g,1,-80,3.4,2.6,'#0e2624');for(const [x,y,r] of [[-20,-14,5],[-10,-11,4],[24,-34,4]]){ell(g,x,y,r,r*0.8,'#e2cfa8');ell(g,x,y,r*0.4,r*0.3,'#6b4a32');}}
});
/* a greenhouse has no roof on screen, like a house you stand in: glass at the back, a low glass wall in front with an open door */
function glassBack(g,W,y){const X=-W/2;box(g,'#7c4a2a',X,y-6,W,8);box(g,'#d7f1ee',X+4,y-70,W-8,64);for(let x=0;x<W-8;x+=26){poly(g,'#a9dcd8',X+8+x,y-8,X+22+x,y-8,X+30+x,y-66,X+16+x,y-66);poly(g,'#ffffff',X+9+x,y-40,X+13+x,y-40,X+21+x,y-64,X+17+x,y-64);}for(let x=0;x<=W-6;x+=(W-6)/6)box(g,'#ffffff',X+x,y-74,6,70);box(g,'#8fb7b4',X,y-42,W,4);poly(g,'#ffffff',X-4,y-72,0,y-92,W/2+4,y-72);poly(g,'#bfe8e4',X+16,y-74,0,y-87,W/2-16,y-74);box(g,'#ffffff',-3,y-90,6,18);}
function glassFront(g,W,y){const X=-W/2,D0=46;for(const [a,w] of [[X,W/2-D0/2],[D0/2,W/2-D0/2]]){box(g,'#7c4a2a',a,y-9,w,9);box(g,'#a9693c',a,y-9,w,3);box(g,'#c4e8e4',a+3,y-28,w-6,19);for(let x=8;x<w-14;x+=24)poly(g,'#ffffff',a+x,y-10,a+x+4,y-10,a+x+9,y-27,a+x+5,y-27);box(g,'#ffffff',a,y-31,w,5);for(const q of [0,w/2-3,w-6])box(g,'#ffffff',a+q,y-31,6,24);}}
