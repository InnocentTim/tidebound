
/* ================= WHAT IS THIS: hold any item and a card says what it is, where it comes from and what it is for =================
   Works wherever an item shows its icon: chests, bag, item bar, forge, kitchen, market, trades. Holding never moves or uses the item. */
const ABOUT={
  redcap:'Red with white dots. Nana says it warms you from inside.',bluecap:'It glows a little when nobody looks.',fennel:'Smells of salt and liquorice.',moonfl:'It opens when the sun is gone and closes before breakfast.',kelp:'Slippery, green and full of sea.',driftroot:'Tough as rope. It holds on to bare rock.',
  bomb:'Round, heavy, impatient. Put it down and step back.',bigbomb:'A shard of the mountain sits in the middle and cannot wait.',gbait:'Crabs come from far away to see what shines there.',
  vow:'Pearl, coral and one blue stone. It only means something on two hands.',geode:'A round stone that rattles. Something is inside.',fgeode:'Warm to the touch, even days later.',embers:'A piece of the mountain that never goes out.',goldsh:'It shines even at night. Parrots cannot resist it.',cpot:'A basket for the shallow water. What crawls in does not find the way out.',bait:'Small, wet and wriggling.',
  shrimp:'Tiny and quick.',mussel:'Shut tight until it meets hot water.',cray:'It walks backwards when you are not looking.',
  quartz:'Clear blue, like the sea at noon.',agate:'Every ring in it took a hundred years.',jade:'Smooth, green and cool.',amber:'Old resin. Sometimes there is a leaf in it.',ameth:'Violet all the way through.',garnet:'Dark red, like the last light of the day.',aqua:'A drop of the deep that turned to stone.',opal:'Fire that got lost inside a stone.',obsid:'Lava that cooled in a hurry.',starsap:'Hold it to the light and a star looks back.',dragon:'It seems to follow you with its gaze.',
  sunfruit:'A sweet yellow fruit that grows quickly.',aloe:'A thick, juicy leaf that loves the sun.',pepper:'Small, red and very hot.',papaya:'A soft orange fruit. Every plant gives two.',starfruit:'Cut it, and every slice is a star. Every plant gives two.',
  sorghum:'Tall red grain. The harvest songs are about it.',markusa:'Purple outside, golden and sour inside.',okra:'Green pods that make a thick soup.',batata:'Orange and sweet, grown under the ground.',
  flyfish:'It jumps out of the waves and glides.',needle:'Long, thin and quick.',dradu:'Green and gold, and very strong.',lobster:'It hides under the pier in summer.',lionfish:'Beautiful, but mind the spines.',octopus:'It pulls back with all its arms.',mula:'The fastest fish around the island.',barra:'All teeth.',
  tomato:'Red, ripe and full of juice.',corn:'Golden ears of corn. Your animals like it ground.',strawberry:'Small and sweet.',melon:'A big, heavy watermelon.',pineapple:'Prickly outside, sweet inside.',pampuna:'The island pumpkin, large and orange.',
  coconut:'Falls from your coconut palms.',banana:'Picked from your banana plants.',orange:'Fresh from a fruit tree.',cherry:'The little red cherry of the island.',lemon:'Yellow and very sour.',blueberry:'Dark berries from the bush.',
  egg:'Laid by your hens.',gegg:'A rare egg from a hen that is very fond of you.',milk:'Fresh milk from your goats.',wool:'Soft wool from your sheep.',jam:'A jar of fruit that keeps forever.',juice:'A bottle of pressed fruit.',cheese:'A wheel of goat cheese.',cloth:'Cloth woven from wool.',
  feed:'Food for the trough. Animals give something back after eating.',compost:'Put it on a bed: the crop grows 30% faster and gives one more.',honey:'Honey from a beehive.',fhoney:'Honey that tastes of flowers.',ghoney:'The finest honey there is.',
  gel:'Sticky goo that slimes leave behind.',shell:'A hard piece of crab armor.',wing:'A thin, leathery wing.',coral:'A pink branch of coral.',pearl:'A dark pearl that hums a little.',core:'The heavy heart of a golem.',fang:'A long, sharp tooth.',scale:'A hard scale from a boss of the Grotto.',heart:'The cold blue heart of the Tide Serpent.',ink:'Pitch-dark ink from the deep.',lantern:'The light an anglerfish hunts with.',bronze:'Green metal from an old bell. It still hums when you knock on it.',
  wood:'Plain wood, the start of almost everything you build.',stone:'Solid grey stone.',fiber:'Tough strands of grass and leaves.',clay:'Soft clay from the beach.',sandb:'Very fine, clean sand.',resin:'Sticky golden sap from pine trees.',acorn:'Grows into a tree when you build one.',hard:'Dense, dark wood from strong trees.',
  coal:'Burns hot. Every bar you smelt needs one.',cuore:'Rock with orange copper in it.',feore:'Rock with grey iron in it.',auore:'Rock with a golden glow.',gem:'A clear blue gem from deep in the rock.',plank:'Wood, sawn straight.',brickb:'Clay, baked hard.',glass:'Sand, melted clear.',cubar:'A bar of pure copper.',febar:'A bar of pure iron.',aubar:'A bar that shines like the sun.',
  sardine:'A small silver fish.',snapper:'A red fish that puts up a fight.',parrot:'As colourful as a parrot.',moon:'Pale and round, like the moon.',storm:'Only comes up when the weather is rough.',grouper:'The oldest fish in these waters.'};
for(const k in FISH2)ABOUT[k]=FISH2[k].a;
for(const k in POTIONS)ABOUT[k]=POTIONS[k].d+(POTIONS[k].secs?`, for ${clock(POTIONS[k].secs)}`:'')+'.';
const fishWhere=k=>{const f=FISH[k];if(FISH2[k])return(f.lost?'Fish on Lost Isle':'Fish at the pier')+(f.sea>=0?`, in ${SEAS[f.sea].n.toLowerCase()}`:'')+(fishWhen(f)==='all day'?'':', '+fishWhen(f));return'Fish at the pier'+(f.sea>=0?`, in ${SEAS[f.sea].n.toLowerCase()}`:f.day?', by day':f.night?', at night':f.rain?', when it rains':f.legend?', early in the morning. Ask around about it first':'');};
/* a few names, then how many more there are */
const someOf=(l,n,w)=>l.slice(0,n).join(', ')+(l.length>n?` and ${l.length-n} more${w||''}`:'');
/* everything one item goes into, read from the recipes themselves */
function usesOf(id){const out=[],put=(l,t,n,w)=>{l=[...new Set(l)];if(l.length)out.push(`${t} ${someOf(l,n,w)}`);};
  put(Object.keys(MEALS).filter(k=>(MEALS[k].need||{})[id]).map(k=>MEALS[k].n),'🍲 Cook:',3);
  put(Object.keys(MACH).filter(k=>machIns(k).includes(id)||id==='coal'&&MACH[k].fuel).map(k=>{const r=id==='coal'?null:machRec(MACH[k],id);return DECO[k].n+(r?` (${ITEMS[r[1]].n.toLowerCase()})`:'');}),'⚙️ Goes in:',3);
  const forge=[];for(const k in GEAR)for(const g in GEAR[k].t){const it=GEAR[k].t[g];if((it.cost||{})[id]&&canWear(it,curCls())&&!S[GEAR[k].own].includes(g))forge.push(it.n);}
  for(const k in TOOLS){const t=TOOLS[k][toolLv(k)+1];if(t&&t.cost[id])forge.push(t.n);}for(const t of [CANS[(S.can||0)+1],BAGS[(S.bag||0)+1],...SPRINKLERS])if(t&&t.cost[id])forge.push(t.n);put(forge,'🔨 Marco makes:',3);
  put(Object.keys(RC).filter(t=>DECO[t]&&recBase(t).m[id]).map(t=>DECO[t].n),'🏠 Build:',3,' pieces');
  put(Object.keys(POTIONS).filter(k=>potKnown(k)&&POTIONS[k].need.includes(id)).map(k=>POTIONS[k].n),'🧪 Brew:',3);put(BREWMAKE.filter(q=>q[2][id]).map(q=>ITEMS[q[0]].n),'🧪 At the cauldron:',3);
  put(TRADES.filter(t=>t[1]===id&&t[3]()).map(t=>ITEMS[t[0]].n),'💱 Mira swaps it for',3);return (l=>{if(l.length)out.push('★ Improves '+someOf(l,3));})(starUses(id)),out;}
/* what the card says: {icon, name, kind, lines} */
function aboutItem(id){const L=[];
  if(id[0]==='#'){const [t,v]=id.slice(1).split('|'),d=DECO[t],r=recOf(t,+v),ready=readyN(t,+v),c=Object.keys(r.m).map(k=>`${ITEMS[k].e} ${r.m[k]} ${ITEMS[k].n}`).concat(r.g?[`💰 ${r.g} gold`]:[]).join(', ');return{piece:[t,+v],n:d.n,k:'Building piece',L:[c?`Made from ${c}${r.n>1?`, for ${r.n} pieces`:''}`:'',ready?`You have ${ready} ready to place`:'',d.b?`🌷 +${d.b} garden beauty`:'',USE[t]?`👉 <b>${USEW[USE[t]][1]}</b>`:''].filter(Boolean)};}
  if(id.includes(':')){const [k,g]=id.split(':'),G=GEAR[k],it=G.t[g];const x=gearExtra(k,g);L.push(gearLine(k,it)||'Simple, but it is what you start with');if(x)L.push(...x.split('<br>'));if(it.cls)L.push(`For the ${CLASSES[it.cls].n} path`);L.push(S[G.own].includes(g)?(S[G.eq]===g?'✓ You are wearing this':'✓ Yours'):'Marco makes it at his forge');return{e:ICO[id],n:it.n,k:{weapon:'Weapon',armor:'Armor',off:'Other hand',ring:'Ring'}[k],L};}
  const it=itemOf(id);if(!it)return null;const sd=it.k==='seed'?id.slice(5):'';
  if(sd){const c=CROPS[sd];L.push(`Plant it in a garden bed and water it. Ready in ${clock(c.secs)}${c.give>1?`, and gives ${c.give}`:''}.`,`📍 Mira sells it for ${seedPrice(sd)}g${c.ok()?'':`. ${c.ul}`}`,c.sea?`Its season: ${seaNames(c.sea)}. In another season it grows at half speed.`:'Grows all year.');}
  else if(MEALS[id]){const m=MEALS[id];L.push(m.desc,m.buy?`📍 Mira sells it for ${m.buy}g`:`📍 Cook it from ${Object.keys(m.need).map(k=>`${ITEMS[k].e} ${m.need[k]} ${ITEMS[k].n}`).join(', ')}`);}
  else{{const h=hintOf(id);if(h)L.push(`👉 <b>${h}</b>`);}if(ABOUT[id])L.push(ABOUT[id]);const w=WHERE[id]||(FISH[id]&&fishWhere(id));if(w)L.push('📍 '+(FISH[id]?fishWhere(id):w));L.push(...usesOf(id));}
  if(it.sell)L.push(`💰 Sells for ${sellOf(id)}g`);const a=cnt(id),b=stored(id);L.push(`🎒 ${a} in your bag${b?` · 📦 ${b} in chests`:''}${S.lock[id]?' · 🔒 locked':''}`);
  {const n=shopNeeds(id);if(n)L.push(`📋 Your building plan needs ${n}`);const g=goalNeeds(id);if(g)L.push(`🎯 Your goals need ${g}`);}
  return{e:it.e,n:it.n,k:{seed:'Seeds',crop:'From the farm',fish:'Fish',farm:'Farm supplies',raw:'Building material',mat:'Material from the Grotto',meal:'Meal',brew:POTIONS[id]?'Potion':'For the cauldron'}[it.k],L};}

/* ---------- the card ---------- */
const TIP={ms:380,at:null,id:'',eat:false,t:0,end:0,pt:null,by:''};
const tipBox=(b=>{b.id='tip';b.setAttribute('role','tooltip');document.body.appendChild(b);return b;})(el('div'));
function tipHide(){clearTimeout(TIP.t);clearTimeout(TIP.end);TIP.t=0;TIP.at=null;TIP.id='';TIP.by='';tipBox.classList.remove('on');}
/* r: where the item is on the screen. The card goes above it, and beside it when there is no room, so a finger never covers it */
function tipShow(id,r,at,by){const a=aboutItem(id);if(!a)return false;introRead(id);tipHide();tipBox.innerHTML='';const h=el('div','tph',`<span>${a.e||''}</span><div><b>${a.n}</b><small>${a.k}</small></div>`);
  if(a.piece){const p=pieceArt(a.piece[0],a.piece[1]),c=document.createElement('canvas');c.width=p.width;c.height=p.height;c.getContext('2d').drawImage(p,0,0);const k=Math.min(2,44/p.width,44/p.height);c.style.width=p.width*k+'px';h.firstChild.appendChild(c);}
  tipBox.appendChild(h);for(const l of a.L)tipBox.appendChild(el('p','',l));icoWalk(tipBox);
  const w=tipBox.offsetWidth,t=tipBox.offsetHeight,vw=innerWidth,vh=innerHeight,cl=(v,a,b)=>Math.max(a,Math.min(b,v));let x=cl((r.left+r.right)/2-w/2,6,vw-w-6),y=r.top-t-12;
  if(y<6){const R=vw-r.right-16>=w,Lf=r.left-16>=w;if(R||Lf){x=Lf&&(!R||(r.left+r.right)/2>vw/2)?r.left-w-14:r.right+14;y=cl((r.top+r.bottom)/2-t,6,vh-t-6);}else y=vh-r.bottom-t>44?r.bottom+38:6;}
  tipBox.style.left=x+'px';tipBox.style.top=Math.min(y,vh-t-6)+'px';tipBox.classList.add('on');TIP.at=at||null;TIP.id=id;TIP.by=by||'';return true;}
const tipEnd=()=>{clearTimeout(TIP.end);TIP.end=setTimeout(tipHide,8000);};
/* which item is under the finger: the icon itself, or the box or row that belongs to one */
function tipFind(t){if(!t||!t.closest||!t.closest('#modal,#drawer'))return null;const i=t.closest('.ic[data-i]');if(i)return{id:i.dataset.i,e:i.closest('.slotc,.cell,.slot')||i};
  const c=t.closest('.slotc,.cell,.slot,.nd,.gch');if(c){const q=c.querySelector('.ic[data-i]');return q?{id:q.dataset.i,e:c}:null;}
  if(t.closest('button,input,textarea'))return null;const w=t.closest('.row'),q=w&&w.querySelector('.ri .ic[data-i]');return q?{id:q.dataset.i,e:q}:null;}
const tipFeel=()=>{SFX.click();try{if(navigator.vibrate)navigator.vibrate(12);}catch(e){}};
addEventListener('pointerdown',e=>{TIP.eat=false;tipHide();TIP.pt=null;if(e.button)return;const f=tipFind(e.target);if(!f)return;TIP.pt={id:e.pointerId,x:e.clientX,y:e.clientY};
  TIP.t=setTimeout(()=>{if(!TIP.pt||!f.e.isConnected)return;if(tipShow(f.id,f.e.getBoundingClientRect(),f.e)){TIP.eat=true;tipFeel();}},TIP.ms);},true);
addEventListener('pointermove',e=>{const p=TIP.pt;if(p&&p.id===e.pointerId&&!TIP.eat&&Math.hypot(e.clientX-p.x,e.clientY-p.y)>10){clearTimeout(TIP.t);TIP.pt=null;}},true);
/* the card stays a while after the finger is gone, so it can be read in peace */
addEventListener('pointerup',()=>{TIP.pt=null;if(TIP.id&&!TIP.by)tipEnd();else if(!TIP.id)clearTimeout(TIP.t);},true);
addEventListener('pointercancel',()=>{TIP.pt=null;if(TIP.id)tipEnd();else clearTimeout(TIP.t);},true);
addEventListener('click',e=>{if(!TIP.eat)return;TIP.eat=false;if(e.isTrusted){e.preventDefault();e.stopImmediatePropagation();}},true);
addEventListener('contextmenu',e=>{const f=tipFind(e.target);if(!f)return;e.preventDefault();if(!TIP.id&&e.button===2&&!TIP.pt)tipShow(f.id,f.e.getBoundingClientRect(),f.e);},true);
addEventListener('scroll',()=>{if(TIP.id&&TIP.at)tipHide();},true);
/* a mouse only has to rest on it */
addEventListener('pointerover',e=>{if(e.pointerType!=='mouse'||e.buttons)return;const f=tipFind(e.target);if(TIP.by==='mouse'&&(!f||f.e!==TIP.at))tipHide();if(!f||TIP.id||f.e.closest('.ic')&&!f.e.closest('.ri,.nd,.gch'))return;clearTimeout(TIP.t);TIP.t=setTimeout(()=>{if(f.e.isConnected&&!TIP.pt)tipShow(f.id,f.e.getBoundingClientRect(),f.e,'mouse');},450);},true);
addEventListener('pointerout',e=>{if(e.pointerType==='mouse'&&!TIP.pt&&!TIP.id)clearTimeout(TIP.t);},true);
/* the card goes when what it belongs to is gone */
setInterval(()=>{if(TIP.id&&TIP.at&&(!TIP.at.isConnected||!TIP.at.offsetWidth))tipHide();},120);
/* with a controller: the button that explains what is chosen */
function tipPad(){if(TIP.id){tipHide();return;}const f=PAD.f&&(tipFind(PAD.f)||(q=>q&&{id:q.dataset.i,e:PAD.f})(PAD.f.querySelector('.ic[data-i]')||(PAD.f.closest('.row')||PAD.f).querySelector('.ri .ic[data-i]')));if(f&&tipShow(f.id,f.e.getBoundingClientRect(),f.e))tipEnd();}

/* ---------- the bar at the bottom: a tap acts when the finger leaves, holding explains ---------- */
let BHOLD=null;
function barDown(k,id,i){clearTimeout(BHOLD&&BHOLD.t);const b=BHOLD={k,id,done:false};b.t=setTimeout(()=>{if(BHOLD!==b)return;const x=BAR.x+i*BAR.c;if(tipShow(id,{left:x,right:x+BAR.c,top:BAR.y,bottom:BAR.y+BAR.c})){b.done=true;tipFeel();}},TIP.ms);}
function barUp(k){const b=BHOLD;if(!b||b.k!==k)return;BHOLD=null;clearTimeout(b.t);if(b.done)tipEnd();else if(!paused&&!dead)barPick(b.id);}
function barDrop(){if(BHOLD){clearTimeout(BHOLD.t);BHOLD=null;}}
addEventListener('mouseup',()=>barUp('mouse'));
