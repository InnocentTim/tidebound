/* ================= PACK: the bag on one page, with you and what you wear beside it, and the treasures you can show =================
   S.show: up to five treasures beside your picture, friends see them too. Without it the best ones stand there by themselves. */
/* ---------- how rare a thing is: 0 common, 1 fine, 2 rare, 3 epic, 4 legendary ---------- */
const RARN=['Common','Fine','Rare','Epic','Legendary'],RARC=['#7a5a34','#3f8a34','#2f6fb8','#7d3fc0','#c97a00'],RAREX={goldsh:4,vow:4,bronze:3,embers:1,cloth:2,pampuna:2,scale:3};
function rarOf(id){if(RAREX[id]!==undefined)return RAREX[id];const it=ITEMS[id];if(!it||it.k==='seed')return 0;const v=it.sell||0;return v>=500?4:v>=240?3:v>=110?2:v>=45?1:0;}
function rarGear(kind,id){const it=GEAR[kind].t[id];if(!it||!it.cost)return 0;const t=it.tier||(it.gold>=600?2:1),c=it.cost;return t>=3?(c.heart||c.bronze?4:3):t===2||c.scale?(c.scale&&it.gold>=600?3:2):1;}
const rarTag=r=>`<b class="rt${r}">${RARN[r]}</b>`;
/* ---------- treasures. A key says what it is, so a friend's game can draw it from its own tables ---------- */
const decoPic=(t,v)=>`<img class="fpic dpic" alt="" src="${picOf('deco|'+t+v,()=>decoArt(t,v,0).c)}">`;
const SECT={t:['turtlen','A night with the old turtle'],s:['','The ship without a crew'],f:['','A star that fell on your island']};
function treasureInfo(key){const [a,b,c]=String(key).split(':'),H=(o,k)=>Object.hasOwn(o,k);
  if(a==='g'&&H(GEAR,b)&&H(GEAR[b].t,c||''))return{e:gearIcon(b,GEAR[b].t[c]),n:GEAR[b].t[c].n,r:rarGear(b,c),d:gearLine(b,GEAR[b].t[c])};
  if(a==='t'&&H(RAREBY,b)){const q=BRARE[RAREBY[b]];return{e:ICO[b]||'⭐',n:q.n,r:4,d:q.s};}
  if(a==='i'&&H(ITEMS,b))return{e:itemOf(b).e,n:itemOf(b).n,r:rarOf(b),d:''};
  if(a==='f'&&FESTS[+b]&&RIBBON[+c])return{e:FESTS[b].e,n:`${FESTS[b].n}: ${RIBBON[c]}`,r:Math.min(4,1+ +c),d:'Won at the festival'};
  if(a==='c'&&H(ELS,b)&&c>0&&c<=CHMAX)return{e:ELS[b].e,n:`${ELS[b].n} charm ×${+c}`,r:c>=5?4:c>=3?3:2,d:'From rare and epic monsters'};
  if(a==='o'&&['giant','fl7','fl8','fl9'].includes(b)){const f=foundName(b);return{e:f[0],n:f[1],r:3,d:'You grew it'};}
  if(a==='d'&&SECL[b]&&H(ISLES,SECL[b]))return{e:decoPic('idol',+b),n:'Old sea idol',r:4,d:'It slept under the ground of '+ISLES[SECL[b]].n,x:1};
  if(a==='s'&&H(SECT,b))return{e:SECT[b][0]?decoPic(SECT[b][0],0):b==='s'?'⛵':'🌠',n:SECT[b][1],r:4,d:'Few people have seen this',x:1};
  return null;}
function treasures(){const l=[],P0=k=>{const q=treasureInfo(k);if(q&&(q.r>1||q.x))l.push({k,...q});};
  for(const kind in GEAR)for(const id of S[GEAR[kind].own])P0(`g:${kind}:${id}`);for(const b of RAREK)if(rareHas(BRARE[b].id))P0('t:'+BRARE[b].id);
  for(const id in ITEMS)if(rarOf(id)>2&&(S.found[id]||have(id)>0))P0('i:'+id);for(const i in S.ribb||{})if(S.ribb[i]>0)P0(`f:${i}:${S.ribb[i]}`);for(const e in S.charm||{})if(S.charm[e]>0)P0(`c:${e}:${S.charm[e]}`);
  for(const k of ['giant','fl7','fl8','fl9'])if(S.found[k])P0('o:'+k);SECL.forEach((k,i)=>{if(S.sec.i[k])P0('d:'+i);});for(const k of ['t','s','f'])if(S.sec[k]>0)P0('s:'+k);
  return l.sort((a,b)=>b.r-a.r||(b.x||0)-(a.x||0));}
function fixTres(s){if(s.show===undefined)return;const l=(Array.isArray(s.show)?s.show:[]).filter(k=>typeof k==='string'&&k.length<40&&/^[\w:]+$/.test(k));s.show=[...new Set(l)].slice(0,5);}
/* what stands beside your picture: what you chose and still have, or the best by itself */
function tresNow(l){l=l||treasures();if(!S.show)return l.slice(0,5);const kd=k=>k.replace(/^([cf]:\w+):\d+$/,'$1');return S.show.map(k=>l.find(q=>q.k===k)||l.find(q=>kd(q.k)===kd(k))).filter(Boolean);}
let SHC={t:-9,c:''};
function tresCode(){if(time-SHC.t<5&&time>=SHC.t)return SHC.c;const l=treasures(),n=r=>l.filter(q=>q.r===r).length;SHC={t:time,c:[n(4),n(3),...tresNow(l).map(q=>q.k)].join(',')};return SHC.c;}
function tresParse(v){if(typeof v!=='string'||v.length>260)return null;const [a,b,...k]=v.split(','),N=x=>clamp(Math.floor(+x)||0,0,999);return{l:N(a),e:N(b),k:k.slice(0,5).filter(q=>treasureInfo(q))};}
const showFrames=l=>l.map(q=>`<span class="tf q${q.r}" title="${q.n}">${q.e}</span>`).join('');
function tresLine(w){if(!w||!w.k.length&&!w.l&&!w.e)return'';return`<br><span class="tfs">${showFrames(w.k.map(treasureInfo))}</span> 🏆 ${w.l} legendary · ${w.e} epic`;}
/* ---------- the pages one tap away, along the top of every one of them ---------- */
const MAINP=[['Bag','🎒','Bag',()=>openBag()],['Skills','📖','Skills',()=>openSpellbook()],['Journal','📜','Journal',()=>openJournal()],['My plan','🎯','My plan',()=>openPlan()],['Island life','🌴','Island life',()=>openLife()],['Collection','🏆','Collection',()=>openMuseum()],['Friends','👥','Friends',()=>openFriends()],['Menu','☰','Everything else',()=>openMenu()]];
function mainStrip(h,title){const t=title==='Shell House'?'Collection':title;if(!started||!MAINP.some(q=>q[0]===t))return;const s=el('div','mst');for(const [k,e,l,f] of MAINP){const b=el('button','mt'+(k===t?' on':''),e);b.setAttribute('aria-label',l);b.title=l;b.onclick=()=>{SFX.click();if(k===t)return;NAV=[];NOWP=null;f();};s.appendChild(b);}h.appendChild(s);h.classList.add('hst');}
/* ---------- you, with what you wear on both sides ---------- */
let bagTab='items',bagKind='weapon',bagItem=null,bagGear=null;
function dollPic(){const c=el('canvas','doll');c.width=40;c.height=44;const g=c.getContext('2d');let t=0;const draw=()=>{if(!c.isConnected&&t)return;const s=['#a9dff0','#7cc8ec','#e8c088','#cfe0f0'][ownSea()],f=['#7cc653','#5db14a','#c98a4c','#eef4fa'][ownSea()],q=PSET.d[t%8<4?4:5];t++;g.fillStyle=s;g.fillRect(0,0,40,44);g.fillStyle='rgba(255,255,255,.5)';g.fillRect(4,6,9,2);g.fillRect(6,5,5,1);g.fillRect(27,10,8,2);g.fillStyle=f;g.fillRect(0,33,40,11);g.fillStyle='rgba(40,30,60,.25)';g.fillRect(12,38,16,3);g.drawImage(q,20-Math.round(q.width/2),40-q.height+1);setTimeout(draw,180);};draw();return c;}
function heroCard(R){const c=el('div','bgh'),two=(WEAPONS[S.weapon]||{}).hands===2,slot=k=>{const G=GEAR[k],id=S[G.eq],it=k==='off'&&!offOn()?null:G.t[id],b=el('button','slot sq'+(bagTab==='gear'&&bagKind===k?' on':'')+(it?' q'+rarGear(k,id):''),`<span>${it?gearIcon(k,it):k==='off'&&two?'✋':'➕'}</span>`);b.setAttribute('aria-label',{weapon:'Weapon',off:'Other hand',armor:'Armor',ring:'Ring'}[k]+': '+(it?it.n:k==='off'&&two?'both hands full':'empty'));b.onclick=()=>{bagKind=k;bagTab='gear';bagGear=it?id:null;SFX.click();openBag();};return b;},col=(...k)=>{const d=el('div','bgc');for(const q of k)d.appendChild(slot(q));return d;};
  c.appendChild(el('div','bgn',`<b>${esc(myName())}</b><i>${setOn()?`✨ Set +${Math.round(SET_BONUS*100)}% · `:''}${CLASSES[curCls()].e} Level ${S.level}</i>`));c.appendChild(col('weapon','off'));c.appendChild(dollPic());c.appendChild(col('armor','ring'));
  c.appendChild(el('div','bgs',`<i>💰 ${S.gold}</i><i>❤ ${maxHp()}</i><i>⚡ ${maxEn()}</i><i>🗡️ +${gearDmg()}</i><i>${SEAS[ownSea()].e} Day ${seaDay()}</i>`));R.appendChild(c);
  const l=treasures(),b=el('button','tfb',l.length?`<span class="tfs">${showFrames(tresNow(l))}</span><small>🏆 ${l.length} treasure${l.length>1?'s':''}</small>`:'<small>🏆 Your treasures will stand here</small>');b.onclick=()=>{SFX.click();colTab='best';openMuseum();};R.appendChild(b);}
/* ---------- the bag ---------- */
function openBag(){openPanel('Bag',b=>{const full=!['items','gear'].includes(bagTab),k=el('div','bgk'+(full?' one':'')),L=el('div','bgl'),R=el('div','bgr');k.appendChild(L);k.appendChild(R);b.appendChild(k);
  tabs(L,[['items','🎒 Items'],['gear','🛡️ Gear'],['boxes','📦 Chests'],['furn','🛋️ Furniture'],['find','🔎 Find']],bagTab,t=>{bagTab=t;openBag();});
  if(!full)heroCard(R);
  if(bagTab==='items')packItems(L,R);if(bagTab==='gear')packGear(L,R);if(bagTab==='find')findBody(L);if(bagTab==='boxes')boxTab(L);
  if(bagTab==='furn'){const f=Object.keys(S.furn).filter(k=>S.furn[k]>0);if(f.length){const g=el('div','grid');for(const id of f)g.appendChild(el('div','cell',`<span class="fps">${furnImg(id)}</span><b>${S.furn[id]}</b><small>${FURN[id].n}</small>`));L.appendChild(g);note(L,'Place it inside your house with 🛋️.');}else note(L,'No furniture waiting. Mira sells some, and Marco crafts glowing pieces.');}
},openBag);}
function packItems(L,R){const all=sorted(S.inv),gr=grpNow(all),l=gr==='all'?all:all.filter(id=>grpOf(id)===gr);grpRow.ic=1;grpRow(L,all,gr,k=>{bagGrp=k;refresh();});grpRow.ic=0;if(l.length&&!l.includes(bagItem))bagItem=l[0];
  L.appendChild(slotGrid(S.inv,bagSlots(),l.length?bagItem:null,id=>{bagItem=id;SFX.click();refresh();},false,gr));bagBar(L);
  if(l.length){const id=bagItem,it=itemOf(id),r0=rarOf(id),c=el('div','gc',`<div class="gch"><span>${it.e}</span><b>${it.n}</b></div><p>${r0?rarTag(r0)+' · ':''}In your bag: <b>${S.inv[id]}</b>${stored(id)?` · in chests: <b>${stored(id)}</b>`:''}${it.sell?` · sells for ${sellOf(id)}g`:''}</p>${MEALS[id]?`<p>${MEALS[id].desc}</p>`:''}${POTIONS[id]?`<p>${POTIONS[id].d}</p>`:''}${WHERE[id]?`<p>📍 ${WHERE[id]}</p>`:''}`),r=el('div','actions');
    const B=(t,f,cl)=>{const k=el('button','btn'+(cl||''),t);k.onclick=()=>{f();};r.appendChild(k);};if(it.k==='seed'){const s=id.slice(5);B(S.seedSel===s?'✓ You plant this':'🌱 Plant this one',()=>{S.seedSel=s;SFX.click();save();refresh();});}if(MEALS[id])B('Eat',()=>{eatMeal(id);refresh();});if(POTIONS[id])B('Drink',()=>{drink(id);refresh();});if(BOMBR[id])B(S.brew.bs===id?'✓ On the 💣 button':'Put on the 💣 button',()=>{S.brew.bs=id;SFX.click();save();refresh();});
    B(S.lock[id]?'🔓 Unlock':'🔒 Lock',()=>{if(S.lock[id])delete S.lock[id];else S.lock[id]=1;SFX.click();toast(S.lock[id]?`${it.n} is locked: never used, sold or put away.`:`${it.n} can be used again.`);save();refresh();},' ghost');c.insertBefore(r,c.children[1]);const Z=el('div','detail');Z.appendChild(c);R.appendChild(Z);}
  bagUpRow(L);const n=awayN();row(L,{icon:'📦',title:`Building pieces put away: ${n}`,sub:'They have their own place and take no room in your bag.',btns:n?[{l:'Show',f:openAway}]:[]});}
/* gear as pictures. A tap tells what it does, the button puts it on */
function packGear(L,R){const G=GEAR[bagKind],cl=curCls(),c0=el('div','chips tight kinds');for(const [k,t] of [['weapon','🗡️ Weapon'],['off','🛡️ Other hand'],['armor','👕 Armor'],['ring','💍 Ring']]){const q=el('button','chip'+(k===bagKind?' on':''),t);q.onclick=()=>{bagKind=k;bagGear=null;SFX.click();refresh();};c0.appendChild(q);}L.appendChild(c0);
  const on=id=>S[G.eq]===id&&(bagKind!=='off'||!!offOn()),own=S[G.own].filter(id=>canWear(G.t[id],cl)).sort((x,y)=>on(y)-on(x)||(G.t[y][G.stat]||0)-(G.t[x][G.stat]||0)),oth=S[G.own].filter(id=>!canWear(G.t[id],cl));if(!S[G.own].includes(bagGear))bagGear=own[0]||null;
  const g=el('div','tray gearg');for(const id of [...own,...oth]){const it=G.t[id],c=el('button','slotc q'+rarGear(bagKind,id)+(bagGear===id?' pick':'')+(oth.includes(id)?' none':''),`<span>${gearIcon(bagKind,it)}</span>${on(id)?'<i>✅</i>':''}${starsOf(id)?`<b>★${starsOf(id)}</b>`:''}<small>${it.n}</small>`);c.setAttribute('aria-label',it.n);c.onclick=()=>{bagGear=id;SFX.click();refresh();};g.appendChild(c);}
  if(!own.length&&!oth.length)note(L,'Nothing for this slot yet. Marco makes it at his forge.');else L.appendChild(g);if(oth.length)note(L,`Grey pieces are for other paths. Mira buys what you do not need, under 💱 Sell.`);
  if(bagGear){const id=bagGear,it=G.t[id],x=gearExtra(bagKind,id),d=gearDiff(bagKind,id),r0=rarGear(bagKind,id),can=!oth.includes(id),c=el('div','gc',`<div class="gch"><span>${gearIcon(bagKind,it)}</span><b>${it.n}</b></div><p>${r0?rarTag(r0)+' · ':''}${gearLine(bagKind,it)}</p>${x?`<p>${x.replace(/<br>/g,' · ')}</p>`:''}${!on(id)&&can&&d?`<p>${d}</p>`:''}`),r=el('div','actions'),k=el('button','btn',on(id)?'✓ On':can?'Put on':`Only for the ${CLASSES[it.cls]?CLASSES[it.cls].n:'other path'}`);k.disabled=on(id)||!can;k.onclick=()=>{equipGear(bagKind,id);SFX.click();save();refresh();};r.appendChild(k);c.insertBefore(r,c.children[1]);const Z=el('div','detail');Z.appendChild(c);R.appendChild(Z);}}
/* ---------- treasures, a page of the collection ---------- */
let colTab='shelf',colPick=null;
function colTabs(b){tabs(b,[['best','🏆 Treasures'],['shelf','🐚 Shelves'],['fish','🎣 Fish book']],colTab,t=>{colTab=t;openMuseum();});}
function treasurePage(b){const l=treasures(),now=tresNow(l),k=el('div','bgk'),L=el('div','bgl'),R=el('div','bgr');k.appendChild(L);k.appendChild(R);b.appendChild(k);if(!l.some(q=>q.k===colPick))colPick=l.length?l[0].k:null;
  const n=r=>l.filter(q=>q.r===r).length,grid=q=>{const g=el('div','tray');for(const o of q){const c=el('button','slotc q'+o.r+(o.k===colPick?' pick':''),`<span>${o.e}</span>${now.some(z=>z.k===o.k)?'<i>⭐</i>':''}`);c.setAttribute('aria-label',o.n);c.onclick=()=>{colPick=o.k;SFX.click();refresh();};g.appendChild(c);}L.appendChild(g);};
  for(const r of [4,3,2]){const q=l.filter(o=>o.r===r&&!o.x);if(q.length){L.appendChild(el('div','sh rh'+r,`${RARN[r]} · ${q.length}`));grid(q);}}
  const x=l.filter(o=>o.x);L.appendChild(el('div','sh rh4','Secret finds'+(x.length?` · ${x.length}`:'')));if(x.length)grid(x);else note(L,'Nothing yet. This world hides things that no list tells you about.');
  R.appendChild(el('div','tst',`<b class="rt4">${n(4)} legendary</b><b class="rt3">${n(3)} epic</b><b class="rt2">${n(2)} rare</b>`));R.appendChild(el('div','sh','Your showcase'));const f=el('div','tfs big');for(let i=0;i<5;i++){const q=now[i],s=el('button','tf'+(q?' q'+q.r:' free'),q?q.e:'');s.setAttribute('aria-label',q?q.n:'Free place');if(q)s.onclick=()=>{colPick=q.k;SFX.click();refresh();};f.appendChild(s);}R.appendChild(f);
  const o=l.find(q=>q.k===colPick);if(o){const at=now.some(q=>q.k===o.k),c=el('div','gc',`<div class="gch"><span>${o.e}</span><b>${o.n}</b></div><p>${rarTag(o.r)}${o.d?' · '+o.d:''}</p>`),r=el('div','actions'),y=el('button','btn'+(at?' ghost':''),at?'Take it away':'⭐ Show it');if(!at&&now.length>4)y.disabled=true;y.onclick=()=>{const c=now.map(q=>q.k);S.show=at?c.filter(q=>q!==o.k):[...c,o.k];SHC.t=-9;SFX.click();save();refresh();};r.appendChild(y);c.appendChild(r);if(y.disabled)c.appendChild(el('small','','Five places are full. Take one away first.'));R.appendChild(c);}
  note(R,'Friends see your showcase in their 👥 Friends list.');}
