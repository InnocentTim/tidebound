/* ================= DATA: items, crops, meals, gear, furniture, mobs, quests ================= */
const ITEMS={
  sunfruit:{n:'Sunfruit',e:'🍈',sell:30,k:'crop'},aloe:{n:'Aloe',e:'🌿',sell:60,k:'crop'},pepper:{n:'Island Pepper',e:'🌶️',sell:90,k:'crop'},
  papaya:{n:'Papaya',e:'🥭',sell:105,k:'crop'},starfruit:{n:'Starfruit',e:'⭐',sell:210,k:'crop'},
  gel:{n:'Slime Gel',e:'🟢',sell:8,k:'mat'},shell:{n:'Crab Shell',e:'🦀',sell:13,k:'mat'},wing:{n:'Bat Wing',e:'🦇',sell:13,k:'mat'},
  coral:{n:'Coral',e:'🪸',sell:18,k:'mat'},pearl:{n:'Void Pearl',e:'🔮',sell:50,k:'mat'},core:{n:'Golem Core',e:'🪨',sell:45,k:'mat'},
  fang:{n:'Eel Fang',e:'🦷',sell:45,k:'mat'},scale:{n:'Warden Scale',e:'🐉',sell:450,k:'mat'},heart:{n:'Serpent Heart',e:'💙',sell:1500,k:'mat'}
};
/* where each thing comes from, shown wherever something is still missing */
const WHERE={gel:'Slimes, Grotto B1 to B4',shell:'Crabs, Grotto B3 and B4',wing:'Bats, Grotto B1 to B7',coral:'Pink coral on every Grotto floor. Hit it to break it',pearl:'Purple crystals from Grotto B6 down',core:'Golems, Grotto B6 and B7',fang:'Eels, Grotto B8 and B9',scale:'Beat the Grotto Warden on B5. Every later boss drops them too',heart:'Beat the Tide Serpent on B10',ink:'Jellies, Grotto B11 and B12',lantern:'Anglers, Grotto B13 and B14, and the Lantern Mother on B15',
  sunfruit:'Grow it. Mira sells the seeds',aloe:'Grow it. Mira sells the seeds',pepper:'Grow it. Mira sells the seeds after you reach B3 or 60 garden beauty',papaya:'Grow it. Mira sells the seeds after the Warden or at 180 garden beauty',starfruit:'Grow it. Mira sells the seeds after B9 or at 450 garden beauty',
  sardine:'Fish at the pier',snapper:'Fish at the pier'};
const CROPS={
  sunfruit:{secs:40,seed:12,col:'#ffb703',ok:()=>true,ul:''},
  aloe:{secs:75,seed:18,col:'#d8f3dc',ok:()=>true,ul:''},
  pepper:{secs:100,seed:24,col:'#e63946',ok:()=>S.maxFloor>=3||gLevel()>=1,ul:'Reach B3, or 60 garden beauty'},
  papaya:{secs:180,seed:55,col:'#f77f00',give:2,ok:()=>S.mem.warden.wins>0||gLevel()>=2,ul:'Defeat the Grotto Warden, or reach 180 garden beauty'},
  starfruit:{secs:300,seed:95,col:'#ffe066',give:2,ok:()=>S.maxFloor>=9||gLevel()>=3,ul:'Reach B9, or 450 garden beauty'}
};
const MEALS={
  stew:{n:'Island Stew',e:'🍲',need:{sunfruit:2},buff:{dmg:0.2,t:180},heal:30,desc:'+20% damage for 3 min, heals 30, +30 energy',en:30},
  tonic:{n:'Aloe Tonic',e:'🧪',need:{aloe:2},heal:70,en:60,desc:'Heals 70 HP and 60 energy instantly'},
  pepperpot:{n:'Pepper Pot',e:'🥘',need:{pepper:1,sunfruit:1},buff:{dmg:0.3,t:180},heal:30,en:30,desc:'+30% damage for 3 min, +30 energy'},
  smoothie:{n:'Papaya Smoothie',e:'🥤',need:{papaya:1,aloe:1},buff:{hp:40,t:240},heal:999,en:50,desc:'+40 max HP for 4 min, full heal, +50 energy'},
  feast:{n:'Reef Feast',e:'🍱',need:{papaya:1,pepper:1,gel:2},buff:{dmg:0.5,hp:40,t:300},heal:999,master:1,en:60,desc:'+50% dmg, +40 max HP for 5 min, +60 energy'},
  starpie:{n:'Starfruit Pie',e:'🥧',need:{starfruit:1,papaya:1,coral:1},buff:{dmg:0.75,hp:70,t:300},heal:999,master:1,en:80,desc:'+75% dmg, +70 max HP for 5 min, +80 energy'}
  ,grill:{n:'Grilled Sardines',e:'🍢',need:{sardine:2},heal:50,en:45,desc:'Heals 50 HP and 45 energy'}
  ,fishstew:{n:'Fisherman\'s Stew',e:'🍛',need:{snapper:1,pepper:1},buff:{dmg:0.4,hp:40,t:300},heal:999,en:50,desc:'+40% dmg, +40 max HP for 5 min, +50 energy'}
  ,coffee:{n:'Island Coffee',e:'☕',buy:40,en:60,desc:'+60 energy right away'}
};
const WEAPONS={
  driftwood:{n:'Driftwood Blade',dmg:0,col:'#a47c52'},
  coral:{n:'Coral Blade',dmg:6,cost:{gel:6,coral:5},gold:80,col:'#ff8fab'},
  reef:{n:'Reef Blade',dmg:14,cost:{scale:1,coral:10,shell:6},gold:300,col:'#4cc9f0'},
  abyss:{n:'Abyss Blade',dmg:26,cost:{pearl:8,core:4,scale:2},gold:900,col:'#9d4edd'},
  trident:{n:'Tide Trident',dmg:42,cost:{heart:1,pearl:10,fang:8},gold:2000,col:'#ffd166'}
};
const ARMORS={
  straw:{n:'Straw Vest',hp:0},
  shell:{n:'Shell Armor',hp:30,cost:{shell:6,wing:4},gold:80},
  coralmail:{n:'Coral Mail',hp:60,cost:{coral:8,wing:6},gold:300},
  abyssplate:{n:'Abyss Plate',hp:100,cost:{pearl:8,fang:6,scale:1},gold:900}
};
const FURN={
  bed:{n:'Bed',w:2,h:2,c:5,block:1},
  rug_round:{n:'Round Rug',w:2,h:2,c:4,price:120,rug:1},
  rug_long:{n:'Woven Rug',w:3,h:2,c:6,price:200,rug:1},
  chair:{n:'Chair',w:1,h:1,c:2,price:60,block:1},
  table:{n:'Table',w:2,h:1,c:4,price:150,block:1},
  plant:{n:'Potted Plant',w:1,h:1,c:3,price:50,block:1},
  kadushi:{n:'Cactus Pot',w:1,h:1,c:4,price:80,block:1},
  lamp:{n:'Lamp',w:1,h:1,c:3,price:90,block:1,glow:'255,214,140'},
  radio:{n:'Radio',w:1,h:1,c:5,price:110,block:1},
  wardrobe:{n:'Wardrobe',w:1,h:1,c:7,price:240,block:1},
  bookshelf:{n:'Bookshelf',w:2,h:1,c:8,price:260,block:1},
  sofa:{n:'Sofa',w:2,h:1,c:10,price:320,block:1},
  hammock:{n:'Hammock',w:3,h:1,c:12,price:380,block:1},
  coral_lamp:{n:'Coral Lamp',w:1,h:1,c:8,craft:{coral:3,gel:2},gold:40,block:1,glow:'255,143,171'},
  aquarium:{n:'Aquarium',w:2,h:1,c:18,craft:{pearl:4,coral:4},gold:200,block:1,glow:'76,201,240'},
  trophy_warden:{n:'Warden Trophy',w:1,h:1,c:15,reward:1,block:1},
  trophy_serpent:{n:'Serpent Trophy',w:1,h:1,c:30,reward:1,block:1},
  trophy_mother:{n:'Lantern Trophy',w:1,h:1,c:35,reward:1,block:1,glow:'255,224,102'},
  statue:{n:'Golden Statue',w:1,h:1,c:25,reward:1,block:1},
  drawing:{n:"Kiki's Drawing",w:1,h:1,c:20,reward:1,block:1}
};
const MOBS={
  slime:{hp:30,spd:75,dmg:8,xp:5,r:13,drop:'gel',gold:2},
  crab:{hp:50,spd:60,dmg:12,xp:8,r:14,drop:'shell',gold:3},
  bat:{hp:22,spd:120,dmg:7,xp:6,r:12,drop:'wing',gold:3,fly:1},
  golem:{hp:150,spd:34,dmg:18,xp:25,r:20,drop:'core',gold:8},
  eel:{hp:75,spd:55,dmg:16,xp:18,r:14,drop:'fang',gold:6},
  jelly:{hp:55,spd:38,dmg:11,xp:20,r:15,drop:'ink',gold:8,fly:1},
  angler:{hp:105,spd:62,dmg:11,xp:28,r:17,drop:'lantern',gold:10}
};
const COMFORT_TIERS=[{at:0,n:'Bare',hp:0,dmg:0},{at:20,n:'Cozy',hp:10,dmg:0},{at:50,n:'Comfy',hp:20,dmg:0.1},{at:100,n:'Luxurious',hp:30,dmg:0.2}];
const QUESTS=[
  {id:'plant',t:'Plant 3 seeds on your farm',ok:()=>S.stats.planted>=3,g:50},
  {id:'water',t:'Water your crops',ok:()=>S.stats.watered>=3,g:30},
  {id:'ship',t:'Ship 5 crops in the shipping bin',ok:()=>S.stats.shipped>=5,g:100},
  {id:'cook',t:'Cook a meal in the kitchen',ok:()=>S.stats.cooked>=1,g:50},
  {id:'decor',t:'Buy furniture and reach 15 comfort at home',ok:()=>comfort()>=15,g:100},
  {id:'meet',t:'Talk to every islander: Mira, Teo, Marco, Kiki, Nana',ok:()=>['teo','marco','kiki','nana'].every(k=>S.talked[k]),g:80},
  {id:'fish',t:'Catch 3 fish at the pier',ok:()=>(S.stats.fished||0)>=3,g:120},
  {id:'b3',t:'Reach floor B3 in the Grotto',ok:()=>S.maxFloor>=3,g:150},
  {id:'coralblade',t:'Have Marco forge your first real weapon',ok:()=>maxRank()>=1,g:120},
  {id:'shellarmor',t:'Have Marco forge you Shell Armor, or better',ok:()=>S.forged.some(id=>ARMORS[id]&&ARMORS[id].hp>=20&&id!=='straw'),g:120},
  {id:'classgear',t:'Forge class armor, or something for your other hand',ok:()=>S.forged.some(id=>OFFHANDS[id]||ARMORS[id]&&ARMORS[id].cls),g:200},
  {id:'gd1',t:'Build 10 things outside',ok:()=>gMine().length>=10,g:100},
  {id:'gd2',t:'Lay 25 path tiles',ok:()=>gMine().filter(o=>DECO[o.t].cat==='path').length>=25,g:120},
  {id:'gd3',t:'Reach 60 garden beauty',ok:()=>gBeauty>=60,g:150},
  {id:'gd4',t:'Dig a pond of 9 tiles and float a lily on it',ok:()=>gMine().filter(o=>o.t==='pond').length>=9&&gMine().some(o=>o.t==='lily'||o.t==='lotus'),g:200},
  {id:'gd5',t:'Light the night with 8 garden lights',ok:()=>gMine().filter(o=>DECO[o.t].cat==='light').length>=8,g:250},
  {id:'gd6',t:'Put up your first big building',ok:()=>gMine().some(o=>DECO[o.t].cat==='house'&&DECO[o.t].w>=3),g:400},
  {id:'gd7',t:'Reach 450 garden beauty',ok:()=>gBeauty>=450,g:800},
  {id:'gd8',t:'Reach 1000 garden beauty',ok:()=>gBeauty>=1000,g:2000},
  {id:'friend3',t:'Reach 3 hearts with any islander',ok:()=>['teo','marco','kiki','nana'].some(k=>hearts(k)>=3),g:200},
  {id:'warden',t:'Defeat the Grotto Warden on B5',ok:()=>S.mem.warden.wins>0,g:400},
  {id:'sprinkler',t:'Have Marco build a sprinkler for your farm',ok:()=>sprinkN()>=1,g:150},
  {id:'can',t:'Upgrade your watering can at the forge',ok:()=>(S.can||0)>=1,g:120},
  {id:'mk',t:'Upgrade to the Master Kitchen',ok:()=>S.mk,g:150},
  {id:'expand',t:'Have 16 garden beds (🔨 Build, 🌱 Farm)',ok:()=>S.plots.length>=16,g:150},
  {id:'reef',t:'Forge a rank 2 weapon from your weapon tree',ok:()=>maxRank()>=2,g:250},
  {id:'comfort50',t:'Reach 50 comfort at home',ok:()=>comfort()>=50,g:300},
  {id:'classset',t:'Wear a matching class weapon and armor',ok:()=>setOn(),g:300},
  {id:'b9',t:'Reach floor B9',ok:()=>S.maxFloor>=9,g:500},
  {id:'abyss',t:'Forge a rank 3 weapon or the Abyss Plate',ok:()=>maxRank()>=3||everOwned('abyssplate'),g:500},
  {id:'serpent',t:'Defeat the Tide Serpent on B10',ok:()=>S.mem.serpent.wins>0,g:1000},
  {id:'house',t:'Upgrade your house',ok:()=>S.house>=1,g:300},
  {id:'tycoon',t:'Earn 10,000 gold in total',ok:()=>S.stats.earned>=10000,g:0,furn:'statue'},
  {id:'comfort100',t:'Reach 100 comfort at home',ok:()=>comfort()>=100,g:800},
  {id:'bestfriend',t:'Reach 8 hearts with any islander',ok:()=>['teo','marco','kiki','nana'].some(k=>hearts(k)>=8),g:1000},
  {id:'grouper',t:'Catch the legendary Old Grouper',ok:()=>!!S.caughtGrouper,g:1500},
  {id:'abysslight',t:'Bring an Angler Light up from the Abyss (B11+)',ok:()=>!!S.gotLamp,g:600},
  {id:'mother',t:'Defeat the Lantern Mother on B15',ok:()=>S.mem.mother.wins>0,g:1500},
  {id:'cart',t:'Repair the minecart on your island',ok:()=>S.rail.b,g:200},
  {id:'stump5',t:'Split 5 giant stumps in the Old Forest',ok:()=>(S.stats.bigw||0)>=5,g:400},
  {id:'ore15',t:'Mine 15 veins in the Quarry',ok:()=>(S.stats.qore||0)>=15,g:400},
  {id:'crane',t:'Mend the crane in the Quarry',ok:()=>S.rail.cr>0,g:600},
  {id:'elder',t:'Bring the Elder Tree a gift',ok:()=>S.rail.el>0,g:600},
  {id:'herb10',t:'Pick 10 herbs (they glitter near the beach, in the Old Forest and in the Quarry)',ok:()=>(S.stats.herb||0)>=10,g:200},
  {id:'brew1',t:'Build a cauldron and brew a potion',ok:()=>(S.stats.brew||0)>=1,g:300},
  {id:'bomb5',t:'Set off 5 bombs',ok:()=>(S.stats.bomb||0)>=5,g:300},
  {id:'pot5',t:'Know 5 potions',ok:()=>S.brew.k.length>=5,g:600},
  {id:'pot10',t:'Know all ten potions',ok:()=>S.brew.k.length>=10,g:2000},
  {id:'mine8',t:'Reach level 8 in Mining',ok:()=>lifeLv('mine')>=8,g:800},
  {id:'boat',t:"Mend Teo's old boat at the pier",ok:()=>S.lost.b,g:400},
  {id:'lost1',t:'Sail to Lost Isle',ok:()=>S.lost.n>0,g:200},
  {id:'fire5',t:'Reach level 5 of Fire Mountain',ok:()=>S.lost.mx.some(n=>n>=5),g:800},
  {id:'shells6',t:'Find 6 golden shells on Lost Isle',ok:()=>S.lost.g.length>=6,g:600},
  {id:'pots5',t:'Empty 5 crab pots (Teo makes the pots)',ok:()=>(S.stats.pots||0)>=5,g:400},
  {id:'crack5',t:'Let Marco crack 5 geodes',ok:()=>(S.stats.crack||0)>=5,g:300},
  {id:'fire10',t:'Open the treasure of Fire Mountain',ok:()=>S.lost.hw>=1,g:1500},
  {id:'anvil',t:'Use the Ember Anvil on level 10',ok:()=>S.lost.bl.some(n=>n>0),g:500},
  {id:'shells24',t:'Find all 24 golden shells',ok:()=>S.lost.g.length>=24,g:5000},
  {id:'b20',t:'Reach B20 in the Abyss',ok:()=>S.maxFloor>=20,g:2000},
  {id:'keeper',t:'Find out who rings the bell on B20',ok:()=>S.mem.keeper.wins>0,g:2500},
  {id:'bellgear',t:'Have Marco make something from Bell Bronze',ok:()=>S.forged.some(id=>[WEAPONS,OFFHANDS,ARMORS].some(t=>t[id]&&t[id].late)),g:1500},
  {id:'bigproj',t:'Finish a big project for your island',ok:()=>Object.values(S.proj||{}).some(n=>n>0),g:2000},
  {id:'trident',t:'Forge a rank 4 weapon, the top of your tree',ok:()=>maxRank()>=4,g:1500},
  {id:'abyssset',t:'Wear your class\'s full Abyss set',ok:()=>setOn()&&WEAPONS[S.weapon].tier===3,g:2500}
];
const SK={};/* filled from SKILLS in skills.js */

/* ---------- boss personalities (templates; AI HOOK: swap for API replies later) ---------- */
const BOSSLINES={
  warden:{name:'Grotto Warden',
    first:"A farmer in my grotto? Go back to your crops.",
    won:"You beat me once. I remember every bruise. Not again.",
    last:{charge:"Still can't dodge my charge? It worked last time.",ring:"Still can't dance through my tide ring? Let's see.",slam:"Watch the ground, farmer. Last time it flattened you.",counter:"You walked right into my counter last time. Again?",contact:"You came too close last time. Bold. Foolish, but bold."},
    fav:s=>`Let me guess... ${s} again? I've been practicing.`,many:a=>`Attempt number ${a}. Your kitchen will stay small, farmer.`,fear:s=>`Keep that ${s} away from me this time...`,
    cause:{charge:"Too slow!",ring:"The tide takes everyone eventually.",slam:"Flat as a tortilla.",counter:"You should have known better by now!",contact:"Too close, farmer. Much too close.",slime:"Even the slimes laugh at you."},
    jab:{wave:"A little splash? I live in a GROTTO, farmer.",storm:"Lightning down here? You'll bring the roof down on us both.",slash:"All that slashing and I'm barely scratched.",dash:"Dash, dash, dash... and you still couldn't outrun me.",arrow:"Poking me with twigs from far away? How brave.",bolt:"Little sparks. My grotto has bigger glow-worms.",blink:"Popping in and out like a hiccup. Stand still!"},
    defeat:"Impossible... I will remember this, farmer.",enrage:"Enough playing. The tide rises!",
    learn:s=>`${cap(s)}, ${s}, ${s}... I'm learning your tricks, farmer.`,stance:s=>pick([`I know your ${s}. Try it.`,`Go on, use ${s}. I dare you.`,`${cap(s)}? Not this time.`]),
    counter:s=>`That ${s} again? You should have known better by now!`,afraid:"Not that again...",rent:n=>`${n} times... Should I start charging you rent?`},
  serpent:{name:'Tide Serpent',
    first:"Little farmer... I have drowned kings. Kneel, and it will be quick.",
    won:"So you are the one who bound the tide. Once. The sea does not forgive.",
    last:{wave:"My wave swallowed you last time. The sea is patient.",spout:"The water rose beneath your feet. It will again.",lunge:"You never saw my fangs coming. You won't now.",counter:"You struck into my guard last time. Predictable.",contact:"You tangled in my coils. Delicious.",eel:"My children found you last time."},
    fav:s=>`Your ${s}... I have tasted it before. Bring something new.`,many:a=>`The ${ordinal(a)} time... The tide does not tire. Do you?`,fear:s=>`That ${s}... keep it from my scales, farmer.`,
    cause:{wave:"Swept away.",spout:"Drowned from below.",lunge:"Too slow for the deep.",counter:"You struck my guard. Fool.",contact:"Crushed in my coils.",eel:"My children send their regards."},
    jab:{wave:"You throw water at the SEA? Bold.",storm:"Lightning... the old gods tried that too.",slash:"Slashing at water? Cute.",dash:"Dash all you like. The sea is wider.",arrow:"Your little arrows tickle my scales.",bolt:"Sparks, in the sea? They go out.",blink:"Vanish all you like. The sea is everywhere."},
    defeat:"The tide... recedes... bound by a farmer...",enrage:"ENOUGH. Feel the full weight of the ocean!",
    learn:s=>`${cap(s)} again and again. The current learns, farmer.`,stance:s=>pick([`Come, use your ${s}. I am waiting.`,`The deep knows your ${s}.`,`${cap(s)}? The tide turns it back.`]),
    counter:s=>`Your ${s} breaks on me like a wave on rock!`,afraid:"That stings... like salt in a wound.",rent:n=>`${n} times you've sunk here. Shall I name a reef after you?`},
  mother:{name:'Lantern Mother',
    first:"Oh... a little light, all the way down here. Come closer, dear. Closer.",
    won:"You put out my light once, dear. I have lit it again. Just for you.",
    last:{bite:"You followed my light right into my teeth last time. Will you do it again?",beam:"My light touched you last time. It was so warm, wasn't it?",ink:"You were so pretty, covered in my ink.",counter:"You struck exactly where I wanted last time, dear.",contact:"You came for a hug last time. Come again.",jelly:"My little ones still talk about you."},
    fav:s=>`I watched you in the dark, dear. Always the ${s}.`,many:a=>`The ${ordinal(a)} visit! You must be so fond of me.`,fear:s=>`Leave that ${s} outside, dear. It hurts my eyes.`,
    cause:{bite:"You followed the light. They always follow the light.",beam:"Too bright for you, dear?",ink:"Hush now. The ink is soft.",counter:"I saw that coming in the dark.",contact:"Such a short hug.",jelly:"My little ones were hungry."},
    jab:{wave:"Pushing water at me, all the way down here?",storm:"You brought lightning? I prefer my own light.",slash:"Swinging in the dark, dear. How brave.",dash:"You ran in circles around my light like a moth.",arrow:"So many little needles.",bolt:"Such pretty little sparks, dear.",blink:"You kept vanishing, dear. So rude."},
    defeat:"Who... turned off... the light...",enrage:"NO MORE GENTLE LIGHT.",
    learn:s=>`Another ${s}. I can see you perfectly, dear.`,stance:s=>pick([`Go on, dear. Your ${s}. I am waiting.`,`I dimmed the light for your ${s}.`]),
    counter:s=>`I knew you would ${'use that '+s}, dear!`,afraid:"Too bright! Too bright!",rent:n=>`${n} visits, dear. I keep a little light on for you.`}
};

const CLASSES={
  warrior:{n:'Tide Warrior',e:'⚔️',desc:'<b>Best up close:</b> takes 30% less damage from common monsters, and Slash and Whirlwind stop their attacks. No reach. · Slash, Whirlwind and a heavy Dash · +30 max HP · swords with a shield, or two-handed greatswords',hp:30,en:0,dashCost:10},
  mage:{n:'Tide Mage',e:'🔮',desc:'<b>Best against groups:</b> spells that hit an area do 25% more. Weaker against one strong enemy. · Magic Bolt, Tide Orb and a Teleport that blasts where you land · +40 energy, -15 HP · wand with a spell book, or a two-handed staff',hp:-15,en:40,spellCost:0.7,regen:1.1},
  ranger:{n:'Reef Ranger',e:'🏹',desc:'<b>Best against one target:</b> aimed arrows do 20% more, and common monsters hurt you 15% less. Volley and Arrow Rain do less against groups. · Arrows, Volley and a quick Dash · move 10% faster · crossbow with a quiver, or a two-handed longbow',hp:0,en:10,move:1.1}
};

/* ---------- Marco's forge services ---------- */
const CANS=[{n:'Old Watering Can',desc:'Waters 1 bed'},{n:'Shell Can',desc:'Waters 9 beds around you',cost:{shell:3,gel:2},gold:120},{n:'Reef Can',desc:'Waters 25 beds around you',cost:{pearl:3,coral:8},gold:600},{n:'Tide Can',desc:'Waters 25 beds around you, and what you water with it grows 15% faster. Beds beside a sprinkler too',cost:{lantern:4,pearl:6},gold:1800}];
const SPRINKLERS=[{id:'sprink',n:'Sprinkler',desc:'Waters the 8 beds around it',cost:{coral:4,gel:4},gold:220},{id:'sprink2',n:'Reef sprinkler',desc:'Waters 24 beds, two steps in every direction',cost:{pearl:3,core:3},gold:850}];
const reforgeCost=n=>({cost:Object.assign({coral:3*n},n>=5?{ink:6}:n>=4?{fang:6}:{shell:2*n},n>=3?{core:n-2}:{} ,n>=5?{scale:1}:{}),gold:150*n});
