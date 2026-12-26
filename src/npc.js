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
/* Everybody has at least one piece that players cannot pick (marked 1 in HOPT), so nobody else on the island ever looks quite like them */
const NPCLOOK={
  teo:{body:'m',build:'round',skin:'#c68642',hair:'short',hairC:'#8a8078',eye:'#2f6f8f',brow:'thick',beard:'wide',mouth:'calm',outfit:'oilskin',shirt:'#f0b83a',accC:'#b8681c',pants:'#3f6f9f',hat:'souwest',hatC:'#f0b83a',feet:'boots',shoe:'#3a5f6f',pack:'rod'},
  marco:{body:'m',build:'broad',skin:'#8d5524',hair:'short',hairC:'#2a1c22',eye:'#2b1d0e',brow:'stern',beard:'handle',outfit:'smith',shirt:'#e8dcc8',pants:'#4a4f7a',hat:'smithy',hatC:'#d64533',hand:'gloves',accC:'#5a4a5f',feet:'boots',shoe:'#4a3a4a',pack:'hammer'},
  kiki:{body:'n',skin:'#d9a066',hair:'pigtails',hairC:'#6b3a20',eye:'#2b1d0e',eyes:'bright',mark:'plaster',mouth:'grin',outfit:'overalls',shirt:'#ffdf3d',pants:'#2f9fe0',accC:'#ff8a3c',legs:'patched',hat:'scout',hatC:'#f15bb5',feet:'sneakers',shoe:'#ff8a3c',pack:'net'},
  nana:{body:'f',build:'round',tall:'short',lip:'#c4485c',skin:'#7a4a24',hair:'bun',hairC:'#e4e0ee',eye:'#2b1d0e',wear:'half',outfit:'tunic',shirt:'#8a4fd0',pants:'#5a3a8f',legs:'longskirt',accC:'#f2a03c',hat:'knit',hatC:'#8a4fd0',extra:'shawl',ear:'drops',mouth:'smile'},
  mira:{body:'f',lip:'#c4485c',skin:'#8d5524',hair:'sidebraid',hairC:'#4a2430',eye:'#2b1d0e',mouth:'smile',outfit:'puffs',shirt:'#1fa39a',pants:'#ffe08a',legs:'longskirt',accC:'#ff6fa5',hat:'florist',hatC:'#ff6fa5',extra:'apron',feet:'sandals'},...LOVELOOK};
const NPC_SPR={};function npcSprites(id){return NPC_SPR[id]||(NPC_SPR[id]=heroSprites(NPCLOOK[id],null,id.startsWith('kiki'),true));}
const npcState={};for(const id in NPCS)npcState[id]={x:NPC_SPOTS[NPCS[id].sched[0][1]].x,y:NPC_SPOTS[NPCS[id].sched[0][1]].y,vis:true,walk:0,face:1,moving:false};
function npcTarget(id){if(id==='marco'&&XE&&XE.k==='marco'&&HM===S&&!EVE)return null;const h=S.min/60,sc=NPCS[id].sched;{const q=loveTarget(id,h);if(q!==undefined)return q;}{const f=festStand(id,h);if(f)return f;}if(habitOn(id)&&HABITS[id].to)return{...HABITS[id].to()};let spot=sc[0][1];for(const [t,s] of sc)if(h>=t)spot=s;if(h<sc[0][0])spot='home';if(spot==='home')return null;const p=NPC_SPOTS[spot];return{x:p.x+(spot==='market'?MARKET_OFF[id]:0),y:p.y};}
function updateNPCs(dt){huntTick(dt);if(away()){for(const id in NPCS)npcState[id].vis=false;return;}for(const id in NPCS){const st=npcState[id],tg=npcTarget(id);if(!tg){st.vis=false;continue;}if(!st.vis){st.vis=true;st.x=tg.x;st.y=tg.y;}
  const d=Math.hypot(tg.x-st.x,tg.y-st.y);st.moving=d>4;if(st.moving){const sp=Math.min(d,60*dt);const ox=st.x,oy=st.y;walkNPC(st,tg,sp);st.walk+=sp;if(Math.hypot(st.x-ox,st.y-oy)>0.05){st.fx=st.x-ox;st.fy=st.y-oy;}}
  else{st.face=P.x<st.x?-1:1;const near=dist(P,st)<120;st.fx=near?P.x-st.x:0;st.fy=near?P.y-st.y:1;}}}
const frPts=id=>S.fr[id]||0,hearts=id=>heartsOf(frPts(id));
function addFr(id,n){if(n>0&&wishOn('love'))n=Math.round(n*1.25);if(n>0&&S.rew.dante4)n=Math.round(n*1.1);const before=hearts(id),was=frPts(id);if(n>0&&was<0)n=Math.round(n*1.5);S.fr[id]=clamp(was+n,-500,1000);moodStep(id,was,S.fr[id]);const after=hearts(id);if(after>before&&after>0){showBanner(`${FOLK[id].n} ❤ ${after}`,'Your friendship grew!','#ff8fab');SFX.level();}checkRewards();}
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
function npcLine(id){{const q=moodLine(id);if(q)return q;}{const q=habitLine(id);if(q)return q;}{const q=(LOVEP[id]?S.rew['hi'+id]:S.talked[id]||S.rew.teo0||id!=='teo')&&xLine(id);if(q)return q;}if(LOVEP[id])return loveLine(id);const w=S.mem.warden,sp=S.mem.serpent,h=hearts(id),st=S.stats,L=[];if(S.talked[id]||S.rew.teo0||id!=='teo'){const q=seaLine(id)||taleLine(id);if(q)return q;}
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
    if(w.wins)L.push('A Warden Scale! Hard as diamond. Every rank 2 weapon needs one.');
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
function giftReact(id,item,known){const n=FOLK[id],Q=PERS[id];if(n.hates.includes(item))return{d:giftHurt(id,known),s:pick(known?Q.known:Q.bad)};if(bdayOf(id)&&!n.hates.includes(item)){const q=tasteOf(id,item);return{d:q===2?400:q===1?90:40,s:BTHANKS[id]};}if(n.loves.includes(item))return{d:80,s:pick(['I LOVE this! How did you know?!',...Q.nice,...Q.nice])};if(n.likes.includes(item))return{d:45,s:pick(['Oh, nice! Thank you!',...Q.nice])};
  return{d:20,s:pick([...Q.ok,'Oh, for me? Thanks.'])};}
function talkTo(id){const first=S.talked[id]!==S.day;if(first){S.talked[id]=S.day;addFr(id,20);}wedTalk(id);openTalk(id);save();}
function openTalk(id){const n=FOLK[id];openPanel(n.n,b=>{
  note(b,sayBox(id,`<b>${n.n}</b> · <i>${n.role}</i><br><span class="hearts">${heartRow(id)}</span><br>${npcLine(id)}`));moodRow(b,id);taleRow(b,id);
  const r=el('div','actions');const g=el('button','btn',S.gifted[id]===S.day?'🎁 Gifted today':`🎁 Give a gift${bdayOf(id)?' 🎂':''}`);g.disabled=S.gifted[id]===S.day;g.onclick=()=>openGift(id);r.appendChild(g);
  if(id==='marco'){const f=el('button','btn','🔨 Forge services');f.onclick=()=>{closePanel();openForge();};r.appendChild(f);}
  if(id==='teo'){const f=el('button','btn','🧺 Crab pots');f.onclick=()=>teoShop();r.appendChild(f);if(!S.lost.b){const g=el('button','btn','⛵ The old boat');g.onclick=()=>openBoat();r.appendChild(g);}}
  if(id==='nana'){const f=el('button','btn','📖 Boss lore');f.onclick=()=>openLore();r.appendChild(f);const c=el('button','btn','🧭 Change path');c.onclick=()=>{if(moodShut('nana')){openLore();return;}closePanel();openCharacter(false);};r.appendChild(c);}
  teachBtns(id,r);loveRows(b,id,r);b.appendChild(r);
  const nx=REWARDS[id]?REWARDS[id].find(x=>!S.rew[id+x.h]&&x.h>0):null;if(nx)note(b,`Next gift from ${n.n} at ❤ ${nx.h}. Talk every day and bring presents!`);
});}
function openGift(id){openPanel(`Gift for ${FOLK[id].n}`,b=>{note(b,bdayOf(id)?`🎂 <b>It is ${FOLK[id].n}'s birthday!</b> Today a favorite counts five times.`:'Pick something to give. Everyone has favorites... and things they hate. A bad gift hurts, and one you know they hate hurts more.');let any=false;
  for(const k of usable()){const it=ITEMS[k]||MEALS[k];if(!it||k.startsWith('seed_'))continue;any=true;row(b,{icon:it.e,title:`${it.n} ×${inBag(k)}`,sub:[S.knows[id+':'+k]?TASTE[tasteOf(id,k)]:'',sellOf(k)>=100?`worth ${sellOf(k)}g`:''].filter(Boolean).join(' · '),btns:[{l:'Give',sure:S.knows[id+':'+k]&&tasteOf(id,k)<0?'They hate it. Give it?':sellOf(k)>=100?'Give it?':0,f:()=>{spend(k,1);S.gifted[id]=S.day;const kn=S.knows[id+':'+k];S.knows[id+':'+k]=1;const r=giftReact(id,k,kn);addFr(id,r.d);SFX[r.d>40?'win':r.d<0?'hurt':'coin']();save();
    openPanel(FOLK[id].n,bb=>{note(bb,sayBox(id,`<b>${FOLK[id].n}</b><br><span class="hearts">${heartRow(id)}</span><br>“${r.s}”`));});}}]});}
  if(!any)note(b,'You have nothing to give. Crops, fish, meals and materials all make gifts.');});}
function openLore(){openPanel('Nana\'s stories',b=>{if(moodGate(b,'nana'))return;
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
for(const k in FISH2)FISH[k]={e:'🐟',...FISH2[k]};
for(const k in FISH){FISH[k].e=ICO[k]||FISH[k].e;ITEMS[k]={n:FISH[k].n,e:FISH[k].e,sell:FISH[k].sell,k:'fish'};}
