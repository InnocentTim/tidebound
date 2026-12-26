/* ================= AN ISLANDER TO MARRY =================
   S.came={id:day they came}. S.wed={k,d,on}: whom you asked, the day of the wedding, and on once it has happened. S.wed.g and S.wed.h are the days of the last present and the last hug.
   A friend as a partner (mate.js) is a different thing, and you can have both. */
const loveHere=id=>!!(S.came&&S.came[id]);
const wedOn=id=>!!S.wed&&!!S.wed.on&&(!id||S.wed.k===id);
const wedReady=id=>HM===S&&!!S.wed&&!S.wed.on&&S.wed.k===id&&S.day>=S.wed.d;
function fixLove(s){const c={};for(const id of LOVES){const d=Math.floor(+(s.came||{})[id]);if(d>0)c[id]=d;}s.came=c;const q=s.wed;if(!q||typeof q!=='object'||!LOVES.includes(q.k)||!c[q.k])delete s.wed;else{const n=v=>Math.max(0,Math.floor(+v)||0);s.wed={k:q.k,d:Math.max(1,n(q.d)),...(q.on?{on:1}:{}),...(n(q.g)?{g:n(q.g)}:{}),...(n(q.h)?{h:n(q.h)}:{})};}}
Object.assign(TALES,LOVETALES);
Object.assign(BDAY,{mila:[3,6],ines:[2,1],elio:[1,6],yara:[2,6],soraya:[3,4],dante:[0,4]});
for(const id of LOVES)BTHANKS[id]=LOVL[id].bday;
Object.assign(ASK,{mila:['I sewed all night. Feed me','Something nice, and no stains please'],ines:['Breakfast. Yes, I know it is evening','For a long clear night'],elio:['I am out of everything, and it is only seven','For the oven. And a little for me'],yara:['I forgot to eat again. Since Tuesday','For a long day at the saw'],soraya:['Something that does not taste of salt','For when I come up'],dante:['A song costs a dinner. Fair is fair','I was playing, and then it was night']});
Object.assign(REWARDS,{
  mila:[{h:2,t:'Three pieces of good cloth',f:()=>add('cloth',3)},{h:4,t:'Lali mends your curtains: your home is 15 comfort cosier',f:()=>{}},{h:6,t:'The blanket of ten families',f:()=>loveGift('quilt')}],
  ines:[{h:2,t:'Two geodes that fell from somewhere',f:()=>add('geode',2)},{h:4,t:'Inés teaches you to use the night: 15% more experience after sunset',f:()=>{}},{h:6,t:'Her old telescope',f:()=>loveGift('scope')}],
  elio:[{h:2,t:'Three pastechi, still warm',f:()=>add('pastechi',3)},{h:4,t:'Elio\'s recipes: what a meal does for you lasts 30% longer',f:()=>{}},{h:6,t:'Bread oven for your island',f:()=>loveGift('boven')}],
  yara:[{h:2,t:'Twelve planks, planed by hand',f:()=>add('plank',12)},{h:4,t:'Yara\'s way to cut: one more wood each time you get wood',f:()=>{}},{h:6,t:'The door without a house',f:()=>loveGift('ydoor')}],
  soraya:[{h:2,t:'Two pearls from below the third buoy',f:()=>add('pearl',2)},{h:4,t:'Soraya\'s map: rare fish bite more often',f:()=>{}},{h:6,t:'Her first diving helmet',f:()=>loveGift('dhelm')}],
  dante:[{h:2,t:'Four coffees, for a long night',f:()=>add('coffee',4)},{h:4,t:'He plays while you talk: every friendship grows 10% faster',f:()=>{}},{h:6,t:'Gramophone for your island',f:()=>loveGift('gramo')}]
});
function loveGift(t){S.bulbs[t+'0']=(S.bulbs[t+'0']||0)+1;setTimeout(()=>toast(`📦 ${DECO[t].n} waits under 🔨 Build, Put away.`),3600);}
/* everybody with a birthday: the five, and whoever has come since */
const bdayFolk=()=>[...FOLKS,...LOVES.filter(loveHere)];
/* ---------- the mail boat ---------- */
function loveDawn(){wedDawn();capeDawn();hallDawn();const l=Object.values(S.came);if(l.length&&S.day-Math.max(...l)<1||festNow()>=0)return;const id=LOVES.find(k=>!loveHere(k)&&LOVECOME[k]());if(!id)return;S.came[id]=S.day;logIt('⛵',LOVEIN[id]);const tell=()=>{if(!started||S.day!==S.came[id])return;if(paused||scene==='dungeon'){setTimeout(tell,4000);return;}showBanner('SOMEBODY NEW',`${FOLK[id].n} came with the mail boat and waits at the pier`,'#ffd1ea');};setTimeout(tell,5200);}
/* ---------- where they stand ---------- */
const LSPOT={};
const LFEST={mila:[-3.4,1.7],ines:[3.4,1.7],elio:[-4.3,0.8],yara:[4.3,0.8],soraya:[-5.2,-0.2],dante:[5.2,-0.2]};
const loveSpot=(id,spot)=>loveNear(id,spot,NPC_SPOTS[spot],LOVEP[id].off);
/* the stall can be put away: then everybody meets at the pier */
const onMap=p=>p.x>0&&p.y>0&&p.x<island.w&&p.y<island.h&&coast(p.x,p.y)>0;
const wedPlace=()=>onMap(island.stall)?'market':'pier';
function loveNear(id,spot,p,o){if(!onMap(p))p=NPC_SPOTS.pier;const k=[id,spot,navV,S.isle,Math.round(p.x),Math.round(p.y)].join();const c=LSPOT[id+spot];if(c&&c.k===k)return{x:c.x,y:c.y};
  const f=navTo(...(spot==='fest'?[island.pier.x,island.pier.y-34]:[p.x,p.y])),a=Math.floor(p.x/T+o[0]),b=Math.floor(p.y/T+o[1]);let q=p;out:for(let r=0;r<7;r++)for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++){const u=a+i,v=b+j;if(Math.max(Math.abs(i),Math.abs(j))!==r||u<0||v<0||u>=IW||v>=IH||!(f[v*IW+u]>=0)||!freeTile(u,v)||BEDAT.has(gk(u,v))||ROOMAT.has(gk(u,v)))continue;q={x:(u+0.5)*T,y:(v+0.6)*T};break out;}
  LSPOT[id+spot]={k,x:q.x,y:q.y};return{x:q.x,y:q.y};}
/* a bed in a house you built, or the door of your first one */
function wedBed(){const o=S.deco.find(o=>DECO[o.t].sleep&&ROOMAT.has(gk(o.x,o.y)));if(!o)return null;const d=dd(o);for(const [i,j] of [[-1,d.h-1],[d.w,d.h-1],[0,d.h],[-1,0],[d.w,0]])if(freeTile(o.x+i,o.y+j)&&ROOMAT.has(gk(o.x+i,o.y+j)))return{x:(o.x+i+0.5)*T,y:(o.y+j+0.6)*T};return null;}
function wedDoor(){const d=homeDoors()[0];if(!d)return loveSpot(S.wed.k,'farmside');const q=freeNear(d.x+40,d.y+30);return q;}
const WEDHOME=18;/* from six in the evening they are at home */
/* asked by npcTarget: undefined = the ordinary day, null = not outside */
function loveTarget(id,h){if(!LOVEP[id])return undefined;if(HM!==S||!loveHere(id))return null;
  if(FESTAT&&FESTAT.t==='festt'&&h>=8&&h<24){const m=festMid(),o=LFEST[id];return loveNear(id,'fest',m,o);}
  if(S.came[id]===S.day&&S.talked[id]===undefined)return h>=6&&h<22?loveSpot(id,'pier'):null;
  if(wedReady(id)&&h>=8&&h<22)return loveSpot(id,'market');
  if(wedOn(id)){if(h>=WEDHOME||h<6.2)return wedBed()||(island.door?null:wedDoor());if(h<9)return wedDoor();}
  let spot='home';for(const [t,s] of LOVEP[id].sched)if(h>=t)spot=s;return spot==='home'?null:loveSpot(id,spot);}
/* in your first house, when no other house has a bed */
const WEDIN={x:0,y:0};
function wedInside(){if(scene!=='house'||HM!==S||!wedOn()||buildMode)return null;const h=S.min/60;if(h>=7&&h<WEDHOME||FESTAT&&h>=8&&h<24||wedBed())return null;const R=room();WEDIN.x=R.door.x+58;WEDIN.y=R.door.y-34;const b=S.placed.find(p=>p.t==='bed');if(b){const r=furnRect(b),l=[[r.x+r.w+50,r.y+r.h-4],[r.x-50,r.y+r.h-4],[r.x+r.w/2,r.y+r.h+50]].find(([x,y])=>x>20&&x<R.w-20&&y<R.h-24&&!hPl().some(p=>{const f=FURN[p.t];if(p===b||f.rug||f.flo)return false;const q=furnRect(p);return x>q.x-12&&x<q.x+q.w+12&&y>q.y&&y<q.y+q.h+8;}));if(l){WEDIN.x=l[0];WEDIN.y=l[1];}}return WEDIN;}
function wedEnts(ents){const q=wedInside();if(!q)return;const id=S.wed.k;ents.push({y:q.y,d:()=>{const near=dist(P,q)<130,img=sprOf(npcSprites(id),{fx:near?P.x-q.x:0.01,fy:near?P.y-q.y:1},beat(2,1.6,id.length)?5:4);shadow(q.x,q.y+5,12,4);putSpr(img,q.x,q.y+9);if(dist(P,q)>46)nameTag(FOLK[id].n,q.x,q.y-78,'#fff3d6',1);}});}
function wedAct(){const q=wedInside();if(!q||dist(P,q)>52)return null;const id=S.wed.k;return{l:`Talk to ${FOLK[id].n}`,x:q.x,y:q.y-86,f:()=>talkTo(id)};}
/* ---------- what they say ---------- */
const LOVEHI={mila:'Hi! No, stay like that, the light is good. I am Lali. I sew. That sleeve of yours has a story, and I want to hear it.',ines:'Oh. Good evening. It is morning? That explains the birds. Inés. I look at the sky. If I bump into you, it is nothing personal.',elio:'Hello. Elio. I bake. I also have a paper with me that I will not show you today. Do you like bread? Good. Then we start with bread.',yara:'Do not say it. Yes, it is a door. No, there is no house. I am Yara, I build boats. Hold this for a moment, please.',soraya:'You are the one who goes down there on purpose. I like you already. Soraya. I dive. We should compare.',dante:'Wait. ... Did you hear that? The gate. Whose gate is that? Yours? I am Dante, and I think I will stay here for a while.'};
function loveLine(id){const q=LOVL[id],h=hearts(id);if(S.rew['hi'+id]===undefined){S.rew['hi'+id]=1;return LOVEHI[id];}if(bdayOf(id))return'Today? Yes, today. I did not want to make a thing of it. ... You may make a thing of it.';if(festNow()>=0)return q.fest;const t=taleLine(id);if(t&&!wedOn(id))return t;if(S.rain&&Math.random()<0.4)return q.rain;const l=wedOn(id)?[...q.wed,...q.wed,...q.warm]:h>=8?[...q.close,...q.close,...q.warm,...q.any]:h>=4?[...q.warm,...q.warm,...q.any]:q.any;return pick(l);}
/* ---------- the ring ---------- */
const loveCan=id=>LOVES.includes(id)&&!S.wed&&hearts(id)>=8&&taleHeard(id)===4;
const ringNeed=()=>have('vow')<1&&(!S.mate||!S.wed);
function loveAsk(id){if(!loveCan(id)||have('vow')<1)return false;spend('vow',1);if(S.vow&&have('vow')<1)delete S.vow;S.wed={k:id,d:S.day+1};SFX.level();logIt('💍',`You asked ${FOLK[id].n}. The answer was yes.`);save();let i=0;const show=()=>openPanel(FOLK[id].n,b=>{const l=LOVEYES[id][i],n=l[0]==='*';note(b,sayBox(id,`<b>${FOLK[id].n}</b><br>${n?`<i>${l.slice(1)}</i>`:`“${l}”`}`));const r=el('div','actions'),g=el('button','btn big',i<LOVEYES[id].length-1?'Next':'❤️ Until tomorrow');g.onclick=()=>{SFX.click();if(++i<LOVEYES[id].length){show();return;}closePanel();emit(P.x,P.y-40,30,['#ff8fab','#ffd1e0','#ffd166'],150,1.4,4,-70);showBanner('THE WEDDING IS TOMORROW',`Look for ${FOLK[id].n} at the ${wedPlace()}`,'#ff8fab');};r.appendChild(g);b.appendChild(r);});show();return true;}
function wedDawn(){const w=S.wed;if(!w)return;if(!w.on){if(S.day>=w.d)setTimeout(()=>{if(started&&S.wed===w&&!w.on)toast(`💍 Today is the wedding. ${FOLK[w.k].n} waits at the ${wedPlace()} until ten in the evening.`);},3400);return;}
  /* the early one waters what is dry */let n=0;for(const p of S.plots)if(n<12&&p.c&&!p.w&&!plotReady(p)){p.w=true;n++;}if(n)logIt('💧',`${FOLK[w.k].n} was up before you and watered ${n} plant${n===1?'':'s'}.`);}
/* first talk of the day: something small. Then a hug, which gives you your energy back */
function wedTalk(id){const w=S.wed;if(!wedOn(id)||HM!==S||w.g===S.day||moodOf(id)>0)return;w.g=S.day;const [k,n]=LOVEDAY[id][S.day%LOVEDAY[id].length];add(k,n);SFX.coin();const it=ITEMS[k]||MEALS[k];toast(`${it.e} ${FOLK[id].n} kept ${n>1?n+' × ':''}${it.n} for you.`);save();}
function wedHug(id){const w=S.wed;if(!wedOn(id)||w.h===S.day||moodOf(id)>0)return;w.h=S.day;P.en=maxEn();P.hp=maxHp();addFr(id,10);SFX.win();closePanel();emit(P.x,P.y-44,22,['#ff8fab','#ffd1e0','#fff3d8'],110,1.2,4,-70);toast(`❤️ ${FOLK[id].n} holds you for a moment. All your energy is back.`);save();}
function loveRows(b,id,r){if(!LOVES.includes(id)||HM!==S)return;
  if(wedOn(id)){const g=el('button','btn',S.wed.h===S.day?'❤️ Hugged today':'❤️ Hug');g.disabled=S.wed.h===S.day||moodOf(id)>0;g.onclick=()=>wedHug(id);r.prepend(g);const n=S.day-S.wed.d+1;note(b,`Married for ${n} day${n===1?'':'s'}.`);return;}
  if(S.wed&&S.wed.k===id){if(!wedReady(id))note(b,`💍 The wedding is tomorrow, at the ${wedPlace()}.`);return;}
  if(hearts(id)<8)return;if(S.wed){return;}
  if(taleHeard(id)<4){note(b,`💍 ${FOLK[id].n} has not told you everything yet. After the fourth story you can offer a Promise Ring.`);return;}
  row(b,{icon:ICO.vow,title:`Ask ${FOLK[id].n} to marry you`,sub:have('vow')?'With your Promise Ring. The wedding is on the next day.':'You need a Promise Ring. Marco makes one at his forge, under 💍 Rings.',btns:have('vow')?[{l:'💍 Ask',sure:'Really ask?',f:()=>loveAsk(id)}]:[goalB('up/vow0')]}).classList.add('hot');}
/* ---------- the wedding, told like a story with everybody around the table ---------- */
function wedDone(q,i){S.wed.on=1;S.wed.d=S.day;S.taleD[q.id]=S.day;S.tale[q.id+'wed']=i+1;logIt('💒',`You and ${FOLK[q.id].n} got married at the market.`);}
function wedOver(id){SFX.level();showBanner(`${FOLK[id].n.toUpperCase()} AND YOU`,'Married. From tonight you share a home.','#ff8fab');emit(P.x,P.y-40,40,['#ff8fab','#ffd1e0','#ffd166','#fff3d8'],170,1.6,4,-70);addFr(id,100);setTimeout(()=>toast(`❤️ ${FOLK[id].n} is at home in the evening and in the morning, and wakes up early to water your plants.`),4200);}
function wedPart(){const id=S.wed.k,on=S.wed.on;delete S.wed;S.fr[id]=Math.min(frPts(id),on?500:700);SFX.click();logIt('💔',on?`You and ${FOLK[id].n} went separate ways.`:`You called off the wedding with ${FOLK[id].n}.`);toast(on?`${FOLK[id].n} packs a small bag and finds a room at the market.`:`${FOLK[id].n} nods, and looks at the water for a while.`);save();}
/* ---------- in the journal ---------- */
function lovePeople(b){const l=LOVES.filter(loveHere);b.appendChild(el('div','sh','The newcomers'));
  if(S.wed){const n=FOLK[S.wed.k].n,on=S.wed.on;row(b,{face:S.wed.k,title:on?`Married to ${n}`:`${n} said yes`,sub:on?`Since day ${S.wed.d}. One hug a day gives all your energy back, and up to 12 dry plants are watered every morning.`:`The wedding is at the ${wedPlace()}. Speak to each other there.`,btns:[{l:on?'Part ways':'Call it off',cls:'ghost',sure:'Really?',f:()=>{wedPart();refresh();}}]});}
  for(const id of l){const n=FOLK[id];row(b,{face:id,title:`${n.n} · ${n.role}${wedOn(id)?' ❤️':''}`,sub:`<span class="hearts">${heartRow(id)}</span>${taleReady(id)?' · 📖 has something to tell':S.talked[id]===S.day?' · talked today':' · 💬 not talked today'}<br>🎂 ${SEAS[BDAY[id][0]].n}, day ${BDAY[id][1]} · ${taleHeard(id)} of 4 stories`});}
  if(l.length<LOVES.length)row(b,{icon:'⛵',title:l.length?'The mail boat still comes':'The mail boat',sub:'Mira wrote to the families who left. When your farm and your name grow, somebody reads the letter and comes.',dim:true});}
function loveTales(b){for(const id of LOVES.filter(loveHere)){b.appendChild(el('div','sh',FOLK[id].n));for(const h of TALEH){const k=S.tale[id+h],e=TALES[id][h];row(b,k?{face:id,title:e.t,sub:`You: ${esc((e.a[k-1]||e.a[0])[0].replace(/^\*/,''))}`,btns:[{l:'Read',cls:'ghost',f:()=>taleStart(id,h,true)}]}:{icon:'🔒',title:'Not heard yet',sub:hearts(id)>=h?S.taleD[id]===S.day?'Tomorrow. One story a day.':`Speak to ${FOLK[id].n}`:`At ❤ ${h}`,dim:true});}
  if(S.tale[id+'wed'])row(b,{face:id,title:'The wedding',sub:'At the market, with everybody',btns:[{l:'Read',cls:'ghost',f:()=>taleStart(id,'wed',true)}]});}}
/* dressed for the day */
Object.assign(NPCLOOK,{mila_w:{...LOVELOOK.mila,neck:'none',extra:'none',outfit:'dress',shirt:'#fff3d8',pants:'#ff9ac0',feet:'shoes',hat:'flowers'},ines_w:{...LOVELOOK.ines,hat:'flowerpin',accC:'#ffd166',pack:'none',outfit:'dress',shirt:'#c9a7f0',pants:'#fff3d8',feet:'shoes'},elio_w:{...LOVELOOK.elio,hat:'none',neck:'none',mark:'none',outfit:'suit',shirt:'#f4ead6',pants:'#8a5a34',extra:'none'},yara_w:{...LOVELOOK.yara,hat:'flowers',hatC:'#ffd166',hair:'locs',extra:'none',hand:'none',build:'mid',outfit:'dress',shirt:'#fff3d8',pants:'#ffd166',feet:'shoes'},soraya_w:{...LOVELOOK.soraya,hat:'flowerpin',accC:'#ff9ac0',outfit:'dress',shirt:'#bfe8ec',pants:'#fff3d8',legs:'long'},dante_w:{...LOVELOOK.dante,hat:'none',pack:'none',feet:'shoes',outfit:'suit',shirt:'#8f3f5f',pants:'#3a3f5f'}});
const wedSpr=id=>npcSprites(EVE&&EVE.who===id?id+'_w':xHat(id));
