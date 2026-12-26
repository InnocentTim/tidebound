/* ================= NPCs, friendship, fishing, classes ================= */
const cls=()=>CLASSES[S.cls]||{hp:0,en:0};

/* ---------- townspeople ---------- */
const NPCS={
  teo:{n:'Teo',role:'Fisherman',e:'🎣',pal:{h:'#264653',H:'#1b3a44',s:'#c68642',S:'#a0522d',e:'#1b1b1b',t:'#e9c46a',T:'#c9a227',p:'#457b9d',b:'#3d2c2e'},
    loves:['papaya','starfruit','feast','grouper'],likes:['stew','pepperpot','sunfruit','fishstew','ink'],hates:['gel','wing'],sched:[[6,'pier'],[12,'market'],[16,'pier'],[21,'home']]},
  marco:{n:'Marco',role:'Blacksmith',e:'🔨',pal:{h:'#3d2c2e',H:'#2b1d0e',s:'#8d5524',S:'#6b3e1c',e:'#1b1b1b',t:'#6c757d',T:'#495057',p:'#3d2c2e',b:'#2b1d0e'},
    loves:['core','fang','pearl','lantern'],likes:['coral','shell','pepperpot','grill'],hates:['aloe','tonic'],sched:[[6,'forge'],[18,'market'],[21,'home']]},
  kiki:{n:'Kiki',role:'Island kid',e:'🧒🏽',pal:{h:'#f15bb5',H:'#c9184a',s:'#d9a066',S:'#b5835a',e:'#1b1b1b',t:'#fee440',T:'#f4a261',p:'#00bbf9',b:'#3d2c2e'},
    loves:['starfruit','sunfruit','starpie'],likes:['shell','papaya','smoothie','sardine'],hates:['pepper','core','coffee'],sched:[[7,'beach'],[11,'farmside'],[15,'market'],[19,'home']]},
  nana:{n:'Nana Wil',role:'Storyteller',e:'👵🏾',pal:{h:'#f8f9fa',H:'#ced4da',s:'#6b3e1c',S:'#4a2a12',e:'#1b1b1b',t:'#9b5de5',T:'#7b52c4',p:'#7b52c4',b:'#3d2c2e'},
    loves:['tonic','smoothie','starpie','moon'],likes:['aloe','stew','coffee','snapper'],hates:['gel','fang'],sched:[[7,'bench'],[13,'market'],[17,'bench'],[20,'home']]},
  ...LOVEP
};
/* everybody who has hearts. Mira stays at her stall, so she is not among those who walk about */
const FOLK={...NPCS,mira:{n:'Mira',role:'Shopkeeper',e:'🧺',loves:['papaya','jam','smoothie','markusa'],likes:['banana','orange','cloth','honey','tomato','coffee'],hates:['gel','ink','fang']}},FOLKS=Object.keys(FOLK).filter(id=>!LOVEP[id]);
const MARKET_OFF={teo:-30,marco:30,kiki:0,nana:58};
/* everybody on the island is drawn the same way as you */
const NPCLOOK={teo:{body:'m',skin:'#c68642',hair:'short',hairC:'#6b4a35',eye:'#2b1d0e',outfit:'overalls',shirt:'#f0c348',pants:'#3f7fae',hat:'beanie',hatC:'#2f5f8f',extra:'beard'},marco:{body:'m',skin:'#8d5524',hair:'short',hairC:'#3a2430',eye:'#2b1d0e',outfit:'vest',shirt:'#6b4326',pants:'#4a4f7a',hat:'bandana',hatC:'#d64533',extra:'stache'},kiki:{body:'n',skin:'#d9a066',hair:'braids',hairC:'#6b3a20',eye:'#2b1d0e',outfit:'shirt',shirt:'#ffdf3d',pants:'#2f9fe0',hat:'cap',hatC:'#f15bb5',extra:'freckles'},nana:{body:'f',lip:'#c4485c',skin:'#7a4a24',hair:'bun',hairC:'#e4e0ee',eye:'#2b1d0e',outfit:'dress',shirt:'#9b5de5',pants:'#ffd166',hat:'none',hatC:'#9b5de5',extra:'glasses'},mira:{body:'f',lip:'#c4485c',skin:'#8d5524',hair:'long',hairC:'#4a2430',eye:'#2b1d0e',outfit:'dress',shirt:'#1fa39a',pants:'#ffe08a',hat:'flowers',hatC:'#ff6fa5',extra:'earring'},...LOVELOOK};
const NPC_SPR={};function npcSprites(id){return NPC_SPR[id]||(NPC_SPR[id]=heroSprites(NPCLOOK[id],null,id.startsWith('kiki')));}
const npcState={};for(const id in NPCS)npcState[id]={x:NPC_SPOTS[NPCS[id].sched[0][1]].x,y:NPC_SPOTS[NPCS[id].sched[0][1]].y,vis:true,walk:0,face:1,moving:false};
function npcTarget(id){if(id==='marco'&&XE&&XE.k==='marco'&&HM===S&&!EVE)return null;const h=S.min/60,sc=NPCS[id].sched;{const q=loveTarget(id,h);if(q!==undefined)return q;}{const f=festStand(id,h);if(f)return f;}if(habitOn(id)&&HABITS[id].to)return{...HABITS[id].to()};let spot=sc[0][1];for(const [t,s] of sc)if(h>=t)spot=s;if(h<sc[0][0])spot='home';if(spot==='home')return null;const p=NPC_SPOTS[spot];return{x:p.x+(spot==='market'?MARKET_OFF[id]:0),y:p.y};}
function updateNPCs(dt){huntTick(dt);if(away()){for(const id in NPCS)npcState[id].vis=false;return;}for(const id in NPCS){const st=npcState[id],tg=npcTarget(id);if(!tg){st.vis=false;continue;}if(!st.vis){st.vis=true;st.x=tg.x;st.y=tg.y;}
  const d=Math.hypot(tg.x-st.x,tg.y-st.y);st.moving=d>4;if(st.moving){const sp=Math.min(d,60*dt);const ox=st.x,oy=st.y;walkNPC(st,tg,sp);st.walk+=sp;if(Math.hypot(st.x-ox,st.y-oy)>0.05){st.fx=st.x-ox;st.fy=st.y-oy;}}
  else{st.face=P.x<st.x?-1:1;const near=dist(P,st)<120;st.fx=near?P.x-st.x:0;st.fy=near?P.y-st.y:1;}}}
const frPts=id=>S.fr[id]||0,hearts=id=>Math.min(10,Math.floor(frPts(id)/100));
function addFr(id,n){if(n>0&&wishOn('love'))n=Math.round(n*1.25);if(n>0&&S.rew.dante4)n=Math.round(n*1.1);const before=hearts(id);S.fr[id]=clamp(frPts(id)+n,0,1000);const after=hearts(id);if(after>before){showBanner(`${FOLK[id].n} ❤ ${after}`,'Your friendship grew!','#ff8fab');SFX.level();}checkRewards();}
const REWARDS={
  teo:[{h:0,t:'Fishing rod',f:()=>{S.rod=true;}},{h:2,t:'Tasty bait: fish bite faster',f:()=>{S.bait=true;}},{h:4,t:'Aquarium (furniture)',f:()=>{S.furn.aquarium=(S.furn.aquarium||0)+1;}},{h:6,t:'Golden Rod: bigger catch bar',f:()=>{S.goldrod=true;}},{h:8,t:'Secret: the Old Grouper bites at dawn',f:()=>{S.grouper=true;}}],
  marco:[{h:2,t:'Blade sharpening: +2 damage forever',f:()=>{S.sharp=(S.sharp||0)+2;}},{h:4,t:'Friend price: 25% off forge gold costs',f:()=>{S.discount=true;}},{h:6,t:'Master sharpening: +4 more damage',f:()=>{S.sharp=(S.sharp||0)+4;}},{h:8,t:'Marco\'s spare rank 2 weapon, made for your class',f:()=>{if(!S.weapons.includes('reef'))grantRank(S,2);else add('scale',1);}}],
  kiki:[{h:2,t:'Kiki\'s seed stash (3 aloe, 3 pepper seeds)',f:()=>{add('seed_aloe',3);add('seed_pepper',3);}},{h:4,t:'Lucky Shell: +25% gold from monsters',f:()=>{S.lucky=true;}},{h:6,t:'Cactus pot + round rug',f:()=>{S.furn.kadushi=(S.furn.kadushi||0)+1;S.furn.rug_round=(S.furn.rug_round||0)+1;}},{h:8,t:'Kiki\'s drawing of you (furniture, +20 comfort)',f:()=>{S.furn.drawing=(S.furn.drawing||0)+1;}}],
  mira:[{h:2,t:'Five seeds that love this season',f:()=>{const c=Object.keys(CROPS).filter(k=>CROPS[k].ok()&&inSea(k)).sort((p,q)=>CROPS[q].seed-CROPS[p].seed)[0]||'sunfruit';add('seed_'+c,5);}},{h:4,t:'Friend price: 10% off all seeds',f:()=>{S.miraOff=true;}},{h:6,t:'Market parasol for your island',f:()=>{S.bulbs.mparas0=(S.bulbs.mparas0||0)+1;}},{h:8,t:'Harvest cart for your island',f:()=>{S.bulbs.fcart0=(S.bulbs.fcart0||0)+1;}}],
  nana:[{h:2,t:'Nana teaches you your third special early',f:()=>{learnSpell('rain');}},{h:4,t:'Nana\'s blessing: +15 max HP forever',f:()=>{S.blessing=(S.blessing||0)+15;}},{h:6,t:'Boss secrets: see what bosses fear before fighting',f:()=>{S.secrets=true;}},{h:8,t:'Nana teaches you your strongest special early',f:()=>{learnSpell('storm');}}]
};
function learnSpell(id){if(!S.spells.includes(id))S.spells.push(id);if(!S.spell)S.spell=id;slotKey='';}
function checkRewards(){for(const id in REWARDS)for(const r of REWARDS[id]){const k=id+r.h;if(S.rew[k])continue;if(hearts(id)>=r.h&&(r.h>0||S.talked[id])){S.rew[k]=1;r.f();setTimeout(()=>toast(`🎁 ${FOLK[id].n}: ${r.t}`),700);SFX.chest();save();}}}

/* ---------- dialogue (characters remember you) ---------- */
function npcLine(id){{const q=habitLine(id);if(q)return q;}{const q=(LOVEP[id]?S.rew['hi'+id]:S.talked[id]||S.rew.teo0||id!=='teo')&&xLine(id);if(q)return q;}if(LOVEP[id])return loveLine(id);const w=S.mem.warden,sp=S.mem.serpent,h=hearts(id),st=S.stats,L=[];if(S.talked[id]||S.rew.teo0||id!=='teo'){const q=seaLine(id)||taleLine(id);if(q)return q;}
  const lastBoss=sp.attempts&&sp.lastDeath?'serpent':w.attempts&&w.lastDeath?'warden':null;
  if(id==='teo'){
    if(!S.talked[id]&&!S.rew.teo0)return "New farmer, eh? Name's Teo. Here, take my old rod. The pier is down by the water. Hold to reel, let go to let the fish run!";
    if(S.rain)L.push('Rain day! Stormfish only bite when it rains. Big money, big fight.');
    if(dayInfo().isNight)L.push('Moonfish come out at night. Silver, like the moon. Worth a lot to Mira.');
    if(w.attempts&&!w.wins)L.push(`They say the Warden got you ${w.attempts} time${w.attempts>1?'s':''}. Even my worst fishing day isn't that bad, haha.`);
    if(w.wins&&!sp.wins)L.push('The Warden, beaten! Now the sea feels... angry. The Tide Serpent sleeps on B10. My father saw it once.');
    if(sp.wins)L.push('Since you bound the Serpent, the fish are back! The whole island owes you, farmer.');
    if(st.deaths>5)L.push(`${st.deaths} times knocked out... You're stubborn. I like that. Eat before you go down.`);
    L.push('Sardines are easy. Snappers fight a bit. The Old Grouper... nobody has ever caught it.','Hold the button to lift the green bar, let go to drop it. Keep the fish inside!');
    if(h>=6)L.push("You're like family now. My boat is your boat.");
  }
  if(id==='marco'){
    L.push(`That ${WEAPONS[S.weapon].n} of yours... ${WEAPONS[S.weapon].dmg<10?'it needs work. Bring me coral and I\'ll show you something better.':'fine work. Keep it oiled.'}`);
    if(have('core')<4&&S.maxFloor>=6)L.push('Golem cores, farmer! The rock golems on B6 and deeper drop them. I need them for Abyss steel.');
    if(w.attempts>2&&!w.wins)L.push(`${w.attempts} tries on the Warden? Your blade isn't the problem. It's your pattern. Mix up your moves.`);
    if(w.wins)L.push('A Warden Scale! Hard as diamond. Every rank 2 weapon needs one. Coral Mail too.');
    if(sp.attempts&&!sp.wins)L.push('The Serpent\'s coils hurt more than its bite. Hit the head, stay off the body.');
    L.push('Iron, fire, patience. That\'s smithing. Same as farming, really.');if(h>=6)L.push('Want me to look at that weapon again? For you, always.');
  }
  if(id==='kiki'){
    if(w.attempts&&!w.wins)L.push(`Is it true the Warden has TENTACLES? And it beat you ${w.attempts} times?! Can I come next time? Pleeeease?`);
    if(w.wins)L.push('YOU BEAT THE WARDEN! I told everyone! Even the crab! Nobody believed me!');
    if(sp.wins)L.push('I drew you fighting the Tide Serpent! You have muscles in my drawing. Big ones.');
    if(comfort()<20)L.push('Your house is SO boring. You need a rug. And a lamp. And a fish tank!');
    else L.push(`Your house is cozy now! ${comfort()} comfort points! Mine is only like... 3.`);
    L.push('Do you have any sunfruit? It\'s my favorite. Don\'t tell my mom.','I found a shell that sounds like the ocean! Wait... it IS the ocean. We live on an island.');
  }
  if(id==='nana'){
    if(!w.attempts)L.push('The Grotto Warden guards B5, child. It remembers every farmer who ever fought it. Every single one.');
    if(w.attempts&&!w.wins){const fav=Object.keys(w.use).sort((a,c)=>w.use[c]-w.use[a])[0];L.push(`The Warden has seen you ${w.attempts} time${w.attempts>1?'s':''}. It knows your ${SK[fav]?SK[fav].name:'tricks'} by now. When it glows, change what you do.`);}
    if(w.feared&&!w.wins)L.push(`The spirits whisper the Warden flinches from your ${SK[w.feared].name}. Use that.`);
    if(w.wins&&!sp.attempts)L.push('Below the Warden, the water grows cold. On B10 sleeps the Tide Serpent. Watch the green gap in its wave.');
    if(sp.attempts&&!sp.wins)L.push(`The Serpent remembers ${sp.attempts} meetings with you. The sea remembers longer than stone does.`);
    if(sp.wins)L.push('You bound the tide, child. My grandmother\'s grandmother sang about this day. Now the Abyss... that is another story.');
    {const lm=S.mem.mother;if(lm.wins)L.push('The Lantern Mother is dark at last. Leave a lamp on for the ones who followed her, child.');else if(S.maxFloor>10)L.push('Sailors spoke of a kind light under the Abyss, on B15. None of them came back to say it was kind.');}
    if(lastBoss)L.push(`${BOSSLINES[lastBoss].name} still laughs about the last time. Make it stop laughing.`);
    L.push('You do not have to go down there, you know. A path, a pond, a tree in bloom. That also makes an island strong.');L.push('Sleep in a warm home and you fight better. That is not magic. That is just good sense.');
  }
  return pick(L);}
function giftReact(id,item){const n=FOLK[id];if(bdayOf(id)&&!n.hates.includes(item)){const q=tasteOf(id,item);return{d:q===2?400:q===1?90:40,s:BTHANKS[id]};}if(n.loves.includes(item))return{d:80,s:pick(['I LOVE this! How did you know?!','Oh! This is my favorite thing in the world!'])};if(n.likes.includes(item))return{d:45,s:pick(['Oh, nice! Thank you!','This is great, thanks!'])};
  if(n.hates.includes(item))return{d:-20,s:pick(['...Why would you give me this?','Ew. No thank you.'])};return{d:20,s:pick(['Oh, for me? Thanks.','That\'s kind of you.'])};}
function talkTo(id){const first=S.talked[id]!==S.day;if(first){S.talked[id]=S.day;addFr(id,20);}wedTalk(id);openTalk(id);save();}
function heartRow(id){const h=hearts(id);let s='';for(let i=0;i<10;i++)s+=i<h?'❤️':'🤍';return s;}
function openTalk(id){const n=FOLK[id];openPanel(n.n,b=>{
  note(b,sayBox(id,`<b>${n.n}</b> · <i>${n.role}</i><br><span class="hearts">${heartRow(id)}</span><br>${npcLine(id)}`));taleRow(b,id);
  const r=el('div','actions');const g=el('button','btn',S.gifted[id]===S.day?'🎁 Gifted today':`🎁 Give a gift${bdayOf(id)?' 🎂':''}`);g.disabled=S.gifted[id]===S.day;g.onclick=()=>openGift(id);r.appendChild(g);
  if(id==='marco'){const f=el('button','btn','🔨 Forge services');f.onclick=()=>{closePanel();openForge();};r.appendChild(f);}
  if(id==='teo'){const f=el('button','btn','🧺 Crab pots');f.onclick=()=>teoShop();r.appendChild(f);if(!S.lost.b){const g=el('button','btn','⛵ The old boat');g.onclick=()=>openBoat();r.appendChild(g);}}
  if(id==='nana'){const f=el('button','btn','📖 Boss lore');f.onclick=()=>openLore();r.appendChild(f);const c=el('button','btn','🧭 Change path');c.onclick=()=>{closePanel();openCharacter(false);};r.appendChild(c);}
  loveRows(b,id,r);b.appendChild(r);
  const nx=REWARDS[id]?REWARDS[id].find(x=>!S.rew[id+x.h]&&x.h>0):null;if(nx)note(b,`Next gift from ${n.n} at ❤ ${nx.h}. Talk every day and bring presents!`);
});}
function openGift(id){openPanel(`Gift for ${FOLK[id].n}`,b=>{note(b,bdayOf(id)?`🎂 <b>It is ${FOLK[id].n}'s birthday!</b> Today a favorite counts five times.`:'Pick something to give. Everyone has favorites... and things they hate.');let any=false;
  for(const k of usable()){const it=ITEMS[k]||MEALS[k];if(!it||k.startsWith('seed_'))continue;any=true;row(b,{icon:it.e,title:`${it.n} ×${inBag(k)}`,sub:[S.knows[id+':'+k]?TASTE[tasteOf(id,k)]:'',sellOf(k)>=100?`worth ${sellOf(k)}g`:''].filter(Boolean).join(' · '),btns:[{l:'Give',sure:sellOf(k)>=100?'Give it?':0,f:()=>{spend(k,1);S.gifted[id]=S.day;S.knows[id+':'+k]=1;const r=giftReact(id,k);addFr(id,r.d);SFX[r.d>40?'win':r.d<0?'hurt':'coin']();save();
    openPanel(FOLK[id].n,bb=>{note(bb,sayBox(id,`<b>${FOLK[id].n}</b><br><span class="hearts">${heartRow(id)}</span><br>“${r.s}”`));});}}]});}
  if(!any)note(b,'You have nothing to give. Crops, fish, meals and materials all make gifts.');});}
function openLore(){openPanel('Nana\'s stories',b=>{
  note(b,'<b>The Grotto Warden</b> (B5): it learns the move you use most and glows in that color when it is ready to counter. Switch moves when you see the glow. It charges in straight lines, so step sideways. Fire on something wet makes steam, and steam gets under its armor.');
  note(b,'<b>The Tide Serpent</b> (B10): only its head can be hurt. Its coils burn on touch. When the sea gathers on one side, look for the green gap. Rings of water rise where you stand, so keep moving. Soak it and call lightning: the shock breaks its guard.');
  if(S.maxFloor>10)note(b,'<b>The Abyss</b> (B11 and below): a small light in the dark is an angler. It lies still until you come close, then lunges in a straight line. Jellies swell up and turn pink before they burst ink in six directions. Marco can make the finest gear from what they drop.');
  if(S.maxFloor>15)note(b,'<b>Below the Mother</b> (B16 and below): the anchor crab blocks with its anchor, so hit it from behind or right after it ran. A spine urchin swells before its spines fly. The chimer rings: step into the gap of the ring. The listener is only stone while you stand still.');
  if(S.maxFloor>15)note(b,'<b>The Drowned Bell</b> (B20): it is blind, child. It goes where the noise is. Stand still and it loses you. Strike a gong and it runs there, and hits its head. When it rings, look for the gap. Water and then ice: a frozen bell does not sing.');
  if(S.maxFloor>10)note(b,'<b>The Lantern Mother</b> (B15): when she puts out the lights, watch her lantern. It turns red just before she bites, so step sideways. Her beam follows you until it turns red, then it stays where it is. Ice and then fire, or fire and then ice: her lamp cannot take it.');
  if(S.secrets){for(const k of deepK()){const m=S.mem[k];note(b,`🔮 <b>${BOSSLINES[k].name}</b> fears your <b>${m.feared?SK[m.feared].name:'...nothing yet'}</b> and expects your <b>${(()=>{const f=Object.keys(m.use).sort((a,c)=>m.use[c]-m.use[a])[0];return m.use[f]?SK[f].name:'nothing yet';})()}</b>.`);}}
  else note(b,'<i>Become closer to Nana (❤ 6) to learn what each boss fears.</i>');});}

/* ---------- fishing ---------- */
const FISH={sardine:{n:'Sardine',e:'🐟',sell:25,diff:0.25,w:30},snapper:{n:'Red Snapper',e:'🐠',sell:60,diff:0.45,w:22},parrot:{n:'Parrotfish',e:'🐡',sell:85,diff:0.55,w:14,day:1},
  flyfish:{n:'Flying Fish',e:'🐟',sell:70,diff:0.45,w:18,sea:0},needle:{n:'Needlefish',e:'🐟',sell:115,diff:0.62,w:12,sea:0},dradu:{n:'Mahi-mahi',e:'🐠',sell:120,diff:0.62,w:13,sea:1},lobster:{n:'Spiny Lobster',e:'🦞',sell:75,diff:0.4,w:15,sea:1},
  lionfish:{n:'Lionfish',e:'🐡',sell:80,diff:0.5,w:16,sea:2},octopus:{n:'Octopus',e:'🐙',sell:125,diff:0.65,w:12,sea:2},mula:{n:'Wahoo',e:'🐟',sell:130,diff:0.67,w:12,sea:3},barra:{n:'Barracuda',e:'🐟',sell:72,diff:0.48,w:16,sea:3},
  moon:{n:'Moonfish',e:'🌕',sell:150,diff:0.7,w:12,night:1},storm:{n:'Stormfish',e:'🌩️',sell:180,diff:0.75,w:12,rain:1},grouper:{n:'Old Grouper',e:'👑',sell:700,diff:0.93,w:4,legend:1}};
for(const k in FISH){FISH[k].e=ICO[k]||FISH[k].e;ITEMS[k]={n:FISH[k].n,e:FISH[k].e,sell:FISH[k].sell,k:'fish'};}
let FISHING=null;const barH=()=>(S.goldrod?0.34:0.26)*(pk('fish',3,0)?1.25:1)*(pot('pfish')?1.2:1);
function rollFish(){const dn=dayInfo(),pool=[];for(const k in FISH){const f=FISH[k];if(f.day&&dn.isNight)continue;if(f.night&&!dn.isNight&&!rareOn('lure'))continue;if(f.rain&&!S.rain||f.sea>=0&&f.sea!==ownSea())continue;if(f.legend&&!(S.grouper&&S.min<9*60))continue;pool.push([k,f.w*(f.diff>0.5&&pk('fish',3,1)?1.9:1)*(f.diff>0.5&&pot('pfish')?1.6:1)*(f.diff>0.5&&S.rew.soraya4?1.3:1)]);}
  let r=Math.random()*pool.reduce((a,b)=>a+b[1],0);for(const [k,w] of pool){r-=w;if(r<=0)return k;}return'sardine';}
function startFishing(){if(!S.rod){toast('You need a fishing rod. Talk to Teo the fisherman!');return;}if(P.en<6){toast('Too tired to cast. Eat something or rest.');return;}
  P.en-=6;FISHING={phase:'wait',t:rnd(1.2,3.5)*(S.bait?0.6:1)*(pk('fish',6,0)?0.5:1)*(wishOn('sea')?0.75:1)*(pot('pfish')?0.6:1),fish:rollFish(),bar:0.6,bv:0,fy:0.5,fv:0,ft:0.5,prog:0.3,hold:false};SFX.splash();joy.id=null;joy.dx=joy.dy=0;
  /* look at the water */const q=FISHAT||{x:island.pier.x,y:island.pier.y+150},dx=q.x-P.x,dy=q.y-P.y;P.moving=false;if(Math.abs(dy)>Math.abs(dx)){P.fx=0;P.fy=dy>0?1:-1;}else{P.fx=dx<0?-1:1;P.fy=0;}}
let FSTOP=null;
/* reels the line in again before anything has bitten */
function fishStop(){if(!FISHING)return;if(FISHING.phase==='wait')P.en=Math.min(maxEn(),P.en+6);FISHING=null;SFX.click();}
function fishPress(down,x,y){if(!FISHING)return;if(down&&x!==undefined&&FSTOP&&FISHING.phase!=='done'&&Math.hypot(x-FSTOP.x,y-FSTOP.y)<FSTOP.r+8){fishStop();return;}if(FISHING.phase==='bite'&&down){FISHING.phase='reel';SFX.counter();return;}if(FISHING.phase==='done'&&down){FISHING=null;return;}FISHING.hold=down;}
function updateFishing(dt){const F=FISHING;if(!F)return;F.t-=dt;
  if(F.phase==='wait'&&F.t<=0){F.phase='bite';F.t=0.9;tone(880,0.1,'square',0.05);tone(1100,0.1,'square',0.05,0,0.1);}
  else if(F.phase==='bite'&&F.t<=0){F.phase='done';F.res='escaped';F.t=1.6;}
  else if(F.phase==='reel'){const f=FISH[F.fish],bh=barH();
    F.bv+=(F.hold?-2.6:2.1)*dt;F.bv=clamp(F.bv,-1.4,1.4);F.bar+=F.bv*dt;if(F.bar<0){F.bar=0;F.bv=0;}if(F.bar>1-bh){F.bar=1-bh;F.bv=0;}
    if(Math.random()<dt*(0.6+f.diff*3))F.ft=clamp(F.fy+rnd(-0.6,0.6)*(0.4+f.diff),0.03,0.97);F.fv+=(F.ft-F.fy)*(4+f.diff*14)*dt;F.fv*=1-3*dt;F.fy=clamp(F.fy+F.fv*dt,0.02,0.98);
    const inside=F.fy>=F.bar&&F.fy<=F.bar+bh;F.prog+=(inside?0.3:-0.2*(0.6+f.diff))*dt;
    if(F.prog>=1){F.phase='done';F.res='caught';F.t=2;F.n=pk('fish',6,1)&&Math.random()<0.25?2:1;F.n=Math.min(3,F.n+lureN());if(F.fish==='grouper')S.caughtGrouper=true;add(F.fish,F.n);festFish(F.fish,F.n);landFish();lifeXP('fish',Math.round(7+f.diff*16));if(pk('fish',9,1)&&Math.random()<0.2){F.ex=pick(['coral','shell','pearl','fang']);add(F.ex,1);}SFX.win();S.stats.fished=(S.stats.fished||0)+1;gainXP(Math.round(5+f.diff*30));checkQuests();save();}
    else if(F.prog<=0){F.phase='done';F.res='lost';F.t=1.6;SFX.hurt();}}
  else if(F.phase==='done'&&F.t<=0)FISHING=null;}
function drawFishing(){const F=FISHING;FSTOP=null;if(!F)return;if(F.phase!=='done'){const r=26,x=W-r-16,y=H-r-18;FSTOP={x,y,r};circle(x,y,r+2.5,'#2a1508');circle(x,y,r,'#a9433a');circle(x,y,r-5,'#c65a4c');label('✕',x,y+3,17,'#fff','center',900);label('Stop',x,y+16,10,'#fff','center',800);}
  if(F.phase==='wait'||F.phase==='bite'){const x=land()?W/2-190:W/2,y=H-(land()?34:120);rrg(cx,x-90,y-30,180,52,4);cx.fillStyle='rgba(92,58,26,0.92)';cx.fill();cx.strokeStyle='#f3d9a4';cx.lineWidth=2;cx.stroke();
    label(F.phase==='wait'?'🎣 Waiting'+'.'.repeat(1+Math.floor(time*2)%3):'❗ TAP NOW!',x,y+2,F.phase==='bite'?20:15,F.phase==='bite'?'#ffd166':'#f3d9a4','center',900);return;}
  if(F.phase==='done'){const f=FISH[F.fish],x=W/2,y=H-(land()?46:130);rrg(cx,x-140,y-34,280,70,4);cx.fillStyle='rgba(92,58,26,0.94)';cx.fill();cx.strokeStyle='#f3d9a4';cx.lineWidth=2;cx.stroke();
    if(F.res==='caught'){label(`${f.e} Caught ${F.n>2?'three':F.n>1?'two':'a'} ${f.n}!${F.ex?` + ${ITEMS[F.ex].e}`:''}`,x,y,17,'#ffd166','center',900);label(`Sells for ${sellOf(F.fish)}g · tap to continue`,x,y+22,12,'#f3d9a4');}
    else label(F.res==='escaped'?'Too slow, it got away!':'The fish escaped...',x,y+6,16,'#f3d9a4','center',800);return;}
  const f=FISH[F.fish],bh=barH(),th=Math.min(H*0.5,340),tw=44,tx=W/2-40,ty=H*0.2;
  cx.fillStyle='rgba(0,0,0,0.35)';cx.fillRect(0,0,W,H);
  box(cx,'#2a1508',tx-18,ty-18,tw+78,th+36);box(cx,'#a9693a',tx-14,ty-14,tw+70,th+28);box(cx,'#d39a5b',tx-14,ty-14,tw+70,4);box(cx,'#7d4a24',tx-14,ty+th+10,tw+70,4);
  box(cx,'#2a1508',tx-4,ty-4,tw+8,th+8);for(let i=0;i<8;i++)box(cx,['#2f86ad','#2b7ca2','#277297','#23688c','#1f5e81','#1c5576','#194c6b','#164360'][i],tx,ty+i*th/8,tw,th/8+0.5);for(let i=0;i<5;i++)box(cx,'#7cc7e0',tx+6+((i*13+Math.floor(time*3)*4)%30),ty+Math.floor((i+0.4)*th/5/4)*4,8,2);
  {const Y=Math.round((ty+F.bar*th)/2)*2,h=Math.round(bh*th/2)*2,on=F.fy>=F.bar&&F.fy<=F.bar+bh;box(cx,'#1d5a34',tx+2,Y,tw-4,h);box(cx,on?'#6fd66a':'#4d9a55',tx+4,Y+2,tw-8,h-4);box(cx,on?'#b8f29a':'#77ba74',tx+4,Y+2,tw-8,4);}
  label(f.e,tx+tw/2,ty+F.fy*th+8,24,'#fff');
  box(cx,'#2a1508',tx+tw+12,ty-2,18,th+4);const pg=clamp(F.prog,0,1),ph=Math.round(th*pg/4)*4;box(cx,pg>0.6?'#6fd66a':pg>0.3?'#ffc94a':'#ef5a63',tx+tw+14,ty+th-ph,14,ph);box(cx,'#fff3c4',tx+tw+16,ty+th-ph,3,ph);
  label(F.hold?'HOLDING':'HOLD anywhere to lift the bar',W/2,ty+th+42,14,'#fff','center',800);label(`${f.n}${f.diff>0.7?' · tough one!':''}`,W/2,ty-24,13,'#ffd166','center',800);}
