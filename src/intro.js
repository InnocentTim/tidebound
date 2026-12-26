/* ================= FIRST TIME: short introductions =================
   The first visit to a place gets one strip inside its window, spoken by an islander. It stops nothing and can be skipped. Items get a line that says what to do with them.
   S.intro = {p: {place: 1 = seen}, h: {item: 1 = told}, s: {item: 1 = its card was read}, off: 1 = no introductions} */
const INTROS={
  island:{w:'teo',t:'Your island',x:'Everything around here is yours: the beds, the trees, even the rocks. Not sure what a thing is for? Hold your finger on it in your bag or a chest. And ☰ Menu, Journal, Find tells you where things come from.'},
  forge:{w:'marco',t:"Marco's forge",m:"Marco's Forge",x:'Bring me what the monsters drop and I make you weapons and armor. Tools, rings and geodes have their own page up here. Yes, geodes. The stones that rattle. I open them.'},
  kitchen:{w:'nana',t:'The kitchen',m:'Kitchen',x:'Cook what you grow, child. A meal makes you stronger for a while, so eat it right before a fight and not after.'},
  stall:{w:'mira',t:'Market stall',m:'Market Stall',x:'Seeds, animals and furniture are here, and more land when you are ready. I buy minerals and old gear too. Your harvest goes in the bin over there.'+(MKT?' Want more for it? I also sell it to other players, at your own price.':'')},
  bin:{w:'mira',t:'Shipping bin',m:'Shipping Bin',x:'Whatever you put in here is paid right away. I pay less for a lot of the same, so mix it up. The order board pays much more.'},
  grotto:{w:'teo',t:'The Grotto',m:'The Grotto',x:'Beat enough of them and the way down opens. Every fifth floor has a boss, and it remembers how you fight. Take food. And go home whenever you like, nobody counts.'},
  build:{w:'teo',t:'Building',x:'Pick a piece, then tap where it goes. What you put away is never lost, it waits under 📦 Put away.'},
  chest:{w:'mira',t:'Chests',box:1,x:'The forge, the kitchen and your building use what is in here too, so no need to carry it. Lock a thing in your bag if nobody may touch it.'},
  orders:{w:'mira',t:'Order board',m:'Order board',x:'People ask for things here, and they pay better than the bin. There is no hurry.'},
  animals:{w:'kiki',t:'Animals',m:'My animals',x:'One feed gives one product. And pet them every day! They give more when they like you. The goat only pretends not to.'},
  pots:{w:'teo',t:'Crab pots',m:"Teo's crab pots",x:'Put a pot in shallow water, with bait in it, and come back later. What crawls in does not find the way out. Do not tell it I said that.'},
  cauldron:{w:'nana',t:'The cauldron',m:'Cauldron',x:'Three different things in the water. If they belong together you learn a potion. If not, you learn how close you were.'},
  cart:{w:'marco',t:'The minecart',m:'Minecart',x:'The Quarry is for ore, the Old Forest for hardwood. Everything there grows back after a while. Hold on to your hat in the second curve.'},
  lost:{w:'teo',t:'Lost Isle',x:'The mountain in the middle burns inside. And look around for golden shells, the parrots want them.'},
  peak:{w:'teo',t:'Fire Mountain',m:'Fire Mountain',x:'Lava lies on the way down there. Pour water on it and it turns to stone. The geodes from in there are warm. Marco opens them too.'},
  bed:{w:'nana',t:'Going to bed',m:'Bed',x:'Go to bed after six in the evening, and your crops grow a little further in the night. Do not stay up until two. You will wake up poorer.'},
  skills:{w:'teo',t:'Skills',m:'Skills',x:'Any skill of your path fits in any slot, so try them all. What you hold in your hands can lend you one more.'},
  plan:{w:'mira',t:'My plan',m:'My plan',x:'Put a pin on anything you want, and this list tells you what is still missing for it. I have one too. Mine is longer.'}
};
const INTROM={};for(const k in INTROS)if(INTROS[k].m)INTROM[INTROS[k].m]=k;
/* what to do with it, for things whose use you cannot guess. Kept short: it stands on top of the item card */
const HINTS={geode:'Bring it to Marco. He cracks it open for 25g, at the forge under Geodes.',fgeode:'Bring it to Marco. He cracks it open for 25g. Some minerals are only in these.',cpot:'Put it in shallow water with bait, and come back later.',bait:'Goes into a crab pot.',gbait:'Goes into a crab pot and brings in twice as much.',goldsh:'The parrots on Lost Isle trade for it.',bomb:'Put it down beside rock or monsters, and step back.',bigbomb:'Put it down beside rock or monsters, and step back. Far back.',feed:'Goes into the trough, or straight to an animal. One feed gives one product.',compost:'Put it on a bed where something grows.',vow:'For a friend you play with, or for a newcomer who trusts you completely.',acorn:'Build a tree with it.'};
const TOLD=['geode','fgeode','cpot','gbait','goldsh','bigbomb','bomb','compost','feed'];
const BREWH=['redcap','bluecap','fennel','moonfl','kelp','driftroot'];
function hintOf(id){if(HINTS[id])return HINTS[id];const it=ITEMS[id];if(!it||it.k==='seed'||POTIONS[id])return'';
  if(BREWH.includes(id)&&!Object.keys(POTIONS).some(k=>potKnown(k)&&POTIONS[k].need.includes(id)))return'Put it in a cauldron with two other things and see what happens.';
  if(usesOf(id).length)return'';if(it.k==='fish')return'Sell it in the shipping bin.'+(FISH[id]?' The first of each kind counts for your Collection.':'');if(it.mn)return'Sell it to Mira. The first of each kind counts for your Collection.';
  return it.sell?`Made for selling: ${it.k==='crop'?'put it in the shipping bin, or keep it for an order':'Mira buys it at the stall'}.`:'';}
function fixIntro(s,old){const q=s.intro&&typeof s.intro==='object'?s.intro:null,r=s.intro={p:{},h:{},s:{}},cp=(a,b,ok)=>{if(b&&typeof b==='object')for(const k in b)if(b[k]&&ok(k))a[k]=1;};
  if(q){cp(r.p,q.p,k=>INTROS[k]);cp(r.h,q.h,k=>HINTS[k]);cp(r.s,q.s,k=>itemOf(k));if(q.off)r.off=1;}
  else if(old){/* an island from before: the places introduce themselves once, but the bag does not light up */for(const k in s.found||{})if(itemOf(k))r.s[k]=1;for(const k in s.inv||{})if(itemOf(k))r.s[k]=1;for(const k of ['bomb','compost','feed'])r.h[k]=1;}}
const introOn=k=>started&&ALLIN&&!!S.intro&&!S.intro.off&&!S.intro.p[k]&&HM===S&&!INTRO&&!HELLO.making;
let INTROK=null;/* the strip on the screen now */
function introStrip(k,done){const q=INTROS[k],d=el('div','npc introb');d.innerHTML=`<span class="av">${faceImg(q.w,4)}</span><div><b>${FOLK[q.w].n}</b><br>“${q.x}”</div>`;d.style.cssText='margin-bottom:8px;flex-wrap:wrap';const a=el('div','actions'),g=el('button','btn','Got it'),o=el('button','btn ghost','Skip all');a.style.cssText='margin:0 0 0 auto;align-self:flex-end;justify-content:flex-end';
  g.onclick=e=>{e.stopPropagation();SFX.click();introSeen(k);done();};o.onclick=e=>{e.stopPropagation();SFX.click();S.intro.off=1;save();done();toast('No more introductions. ☰ Menu, Settings, Playing turns them on again.');};a.appendChild(g);a.appendChild(o);d.appendChild(a);return d;}
function introSeen(k){if(!S.intro.p[k]){S.intro.p[k]=1;save();}if(INTROK===k)INTROK=null;}
/* called for every window that opens. A strip stays while the window is redrawn, and counts as seen once the window is gone */
function introPanel(title,body){let k=INTROM[title.replace(/ *[\d()]+/g,'').trim()];if(!k&&introPanel.box)k='chest';introPanel.box=0;if(INTROK&&INTROK!==k)introSeen(INTROK);if(k&&introOn(k)){INTROK=k;const n=body.firstElementChild,q=n&&(n.matches('.npc')?n:n.querySelector('.npc')),twice=q&&n.children.length<2&&!n.querySelector('[data-left]')&&n.textContent.trim().startsWith(FOLK[INTROS[k].w].n),s=introStrip(k,()=>{s.remove();if(twice)n.style.display='';});if(twice)n.style.display='none';body.insertBefore(s,body.firstChild);}
  if(title==='Bag')introDots(body);}
function introClose(){if(INTROK)introSeen(INTROK);}
/* ---------- outside of windows: a small card on the island, for places without a window ---------- */
let IFLOAT=null;
/* where there is little height, and always while building, it starts as a small button under your health: it covers nothing and takes no drag */
const introSmall=k=>k==='build'||innerHeight<520;
function introPut(k,d,small){if(IFLOAT)IFLOAT.d.remove();d.id='introf';d.style.cssText+=';position:fixed;z-index:30;box-sizing:border-box;color:#4a2c14;font-size:13px;line-height:1.35;box-shadow:0 4px 0 rgba(42,21,8,.35);margin:0;';
  if(introSmall(k)){const dr=$('#drawer').getBoundingClientRect(),side=buildMode&&dr.width&&dr.left>200;d.style.left='calc(env(safe-area-inset-left,0px) + 10px)';d.style.top=(k==='build'&&!side?'calc(env(safe-area-inset-top,0px) + 112px)':side?'calc(env(safe-area-inset-top,0px) + 72px)':'calc(env(safe-area-inset-top,0px) + 92px)');if(!small)d.style.width=`min(430px,${side?Math.max(240,Math.floor(dr.left-24))+'px':'calc(100vw - 24px)'})`;}
  else{d.style.left='50%';d.style.transform='translateX(-50%)';d.style.top='calc(env(safe-area-inset-top,0px) + 58px)';d.style.width='min(430px,calc(100vw - 24px))';}
  for(const e of ['pointerdown','touchstart','mousedown'])d.addEventListener(e,q=>q.stopPropagation());document.body.appendChild(d);icoWalk(d);IFLOAT={k,d,t:0,sc:S.isle,small:!!small};}
function introFloat(k){introGone();if(!introSmall(k)){introPut(k,introStrip(k,introGone));return;}
  const c=el('button','npc introc',`<span class="av">${faceImg(INTROS[k].w,2)}</span><b>💬 ${FOLK[INTROS[k].w].n}</b>`);c.style.cssText='padding:4px 10px 4px 6px;align-items:center;gap:6px;cursor:pointer;width:auto';c.setAttribute('aria-label',`${FOLK[INTROS[k].w].n} has something to say`);
  c.onclick=e=>{e.stopPropagation();SFX.click();introPut(k,introStrip(k,introGone));};introPut(k,c,true);}
/* you start to draw: the open card has been read and makes room */
document.addEventListener('pointerdown',e=>{const f=IFLOAT;if(f&&!f.small&&introSmall(f.k)&&!f.d.contains(e.target)){introSeen(f.k);introGone();}},true);
function introGone(){if(!IFLOAT)return;IFLOAT.d.remove();IFLOAT=null;}
let introT=0,introH=20;
function introTick(dt){if(!started||!S.intro)return;const f=IFLOAT;
  if(f){f.t+=dt;if(f.small&&f.t>90){introSeen(f.k);introGone();return;}const bad=scene!=='island'||dead||INTRO||vis('#modal')||HM!==S||(f.k==='build')!==!!buildMode||f.k==='lost'&&!atLost();f.d.style.display=vis('#modal')?'none':'flex';if(bad&&!vis('#modal')){if(f.t>2)introSeen(f.k);introGone();}return;}
  introT-=dt;if(introT>0)return;introT=0.6;if(S.intro.off||scene!=='island'||vis('#modal')||dead||INTRO||HM!==S||FISHING||EVE||VIN||fighting)return;
  if(buildMode){if(introOn('build'))introFloat('build');return;}
  if(atLost()){if(introOn('lost'))introFloat('lost');return;}if(away())return;
  introH-=0.6;if(introH>0||toastMsg||banner)return;if(introOn('island')&&S.quests.length>0){introFloat('island');return;}
  /* at most one a minute: what you can do with something you have */const id=TOLD.find(i=>!S.intro.h[i]&&avail(i)>0);if(id){S.intro.h[id]=1;introH=60;save();toast(`${ITEMS[id].e} ${ITEMS[id].n}: ${HINTS[id]}`);}}
/* ---------- a dot on things whose card you have not read ---------- */
function introDots(body){if(!S.intro||S.intro.off)return;icoWalk(body);for(const i of body.querySelectorAll('.ic[data-i]')){const id=i.dataset.i,c=i.closest('.slotc,.cell');if(!c||c.closest('.introb')||S.intro.s[id]||id.includes(':')||id[0]==='#'||!itemOf(id)||id.startsWith('seed_')||MEALS[id])continue;c.classList.add('newdot');c.style.position='relative';if(!c.querySelector('.ndot'))c.appendChild(el('i','ndot'));}}
function introRead(id){if(S.intro&&itemOf(id)&&!S.intro.s[id]){S.intro.s[id]=1;for(const c of document.querySelectorAll('.newdot'))if([...c.querySelectorAll('.ic[data-i]')].some(q=>q.dataset.i===id)){c.classList.remove('newdot');const d=c.querySelector('.ndot');if(d)d.remove();}}}
/* the first tap reads the card, the next ones do what they always do */
document.addEventListener('click',e=>{const c=e.target.closest&&e.target.closest('.newdot');if(!c||!vis('#modal'))return;const i=c.querySelector('.ic[data-i]');if(!i)return;e.stopPropagation();e.preventDefault();SFX.click();if(tipShow(i.dataset.i,c.getBoundingClientRect(),c))tipEnd();introRead(i.dataset.i);save();},true);
/* ---------- to read again ---------- */
function openHow(){openPanel('How things work',b=>{const n=Object.keys(INTROS).filter(k=>S.intro.p[k]).length;note(b,`What the islanders told you about their places: ${n} of ${Object.keys(INTROS).length}.`);for(const k in INTROS){const q=INTROS[k],on=S.intro.p[k];row(b,{face:on?q.w:'',icon:'❔',title:on?q.t:'?',sub:on?`“${q.x}”`:'You have not been there yet.',dim:!on});}},openHow);}
const introRow=b=>row(b,{icon:'📖',title:'How things work',sub:'Everything the islanders told you about their places, to read again',btns:[{l:'Open',f:openHow}]});
