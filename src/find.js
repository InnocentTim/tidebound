/* ================= FIND: everything in groups, and one search that says where a thing is or where to get it ================= */
/* the groups, in the order they are shown everywhere. A new item needs no work: it falls into the group of its kind */
const IGRP=[['seed','🌱','Seeds'],['crop','🥭','Crops and fruit'],['animal','🥚','Animals and honey'],['fish','🐟','Fish'],['meal','🍲','Meals'],['herb','🌿','Herbs'],['brew','🧪','Potions and bombs'],['raw','🪵','Wood and stone'],['ore','⛏️','Ores and bars'],['mat','🪸','Monster loot'],['boss','👑','Boss loot'],['gem','💎','Geodes and gems'],['farm','🧺','Supplies'],['gear','⚔️','Gear'],['piece','🔨','To build']];
const GRPN=Object.fromEntries(IGRP.map(g=>[g[0],`${g[1]} ${g[2]}`])),GRPAT=Object.fromEntries(IGRP.map((g,i)=>[g[0],i]));
const GRPOF={};for(const [g,l] of [['animal','egg gegg milk wool jam juice cheese cloth honey fhoney ghoney'],['ore','coal cuore feore auore gem cubar febar aubar'],['boss','scale heart bronze'],['gem','geode fgeode quartz agate jade amber ameth garnet aqua opal obsid starsap dragon goldsh embers']])for(const id of l.split(' '))GRPOF[id]=g;
function grpOf(id){if(id[0]==='#')return'piece';if(id.includes(':'))return'gear';if(GRPOF[id])return GRPOF[id];const it=itemOf(id);if(!it)return'farm';if(it.k==='brew')return HERBS[id]?'herb':'brew';return GRPAT[it.k]===undefined?'farm':it.k;}
const grpRank=id=>GRPAT[grpOf(id)];
/* the row of groups: only those there is something of */
let bagGrp='all';const GFEW=9;/* fewer things than this need no groups */
function grpRow(b,ids,cur,set){const gs=[...new Set(ids.map(grpOf))].sort((x,y)=>GRPAT[x]-GRPAT[y]);if(gs.length<2||new Set(ids).size<GFEW)return;const r=el('div','tabs subs grps');for(const k of ['all',...gs]){const c=el('button','chip'+(k===cur?' on':''),k==='all'?'All':GRPN[k]);c.dataset.g=k;c.onclick=()=>{SFX.click();set(k);};r.appendChild(c);}
  r.scrollLeft=grpRow.x||0;r.onscroll=()=>{grpRow.x=r.scrollLeft;};b.appendChild(r);r.scrollLeft=grpRow.x||0;}
const grpNow=ids=>new Set(ids).size>=GFEW&&ids.some(id=>grpOf(id)===bagGrp)?bagGrp:'all';
/* ---------- the search ---------- */
const plain=s=>String(s).replace(/<[^>]*>/g,' ').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,' ').trim();
/* how many letters differ, for a name that is typed a little wrong. Gives up after two */
function offBy(a,b){if(Math.abs(a.length-b.length)>2)return 3;let p=[...Array(b.length+1).keys()];for(let i=1;i<=a.length;i++){const q=[i];for(let j=1;j<=b.length;j++)q[j]=Math.min(p[j]+1,q[j-1]+1,p[j-1]+(a[i-1]===b[j-1]?0:1));p=q;}return p[b.length];}
const nameOf=id=>{if(id[0]==='#')return DECO[id.slice(1).split('|')[0]].n;if(id.includes(':')){const [k,g]=id.split(':');return GEAR[k].t[g].n;}return itemOf(id).n;};
/* where a thing comes from, in one line */
function fromOf(id){if(id[0]==='#')return'Build '+(GCATS.find(c=>c[0]===DECO[id.slice(1).split('|')[0]].cat)||['',''])[1];if(id.includes(':'))return"Marco's forge";if(id.startsWith('seed_'))return'Mira market stall';if(MEALS[id])return MEALS[id].buy?'Mira market stall':'Kitchen cook '+Object.keys(MEALS[id].need||{}).map(k=>ITEMS[k].n).join(' ');return WHERE[id]||(FISH[id]?fishWhere(id):'');}
let FINDL=null;
function findAll(){if(FINDL)return FINDL;const l=[...Object.keys(CROPS).map(c=>'seed_'+c),...Object.keys(ITEMS),...Object.keys(MEALS).filter(k=>!ITEMS[k])];for(const k in GEAR)for(const g in GEAR[k].t)l.push(k+':'+g);for(const t in DECO)if(RC[t])l.push('#'+t+'|0');
  const seen=new Set();FINDL=l.filter(id=>!seen.has(id)&&seen.add(id)&&(id[0]==='#'||id.includes(':')||itemOf(id))).map((id,i)=>({id,i,g:grpOf(id),n:plain(nameOf(id)),f:plain(fromOf(id))+' '+plain(GRPN[grpOf(id)])}));
  FINDL.sort((a,b)=>GRPAT[a.g]-GRPAT[b.g]||a.i-b.i);return FINDL;}
/* best names first: the start of the name, the start of a word, anywhere, then what comes from there, then nearly the same name */
function findIds(q,g){const w=plain(q).split(' ').filter(Boolean),l=findAll().filter(e=>!g||g==='all'||e.g===g);if(!w.length)return l.map(e=>e.id);const s=w.join(' '),out=[];
  for(const e of l){let r=0;if(e.n.startsWith(s))r=1;else if(w.every(x=>(' '+e.n).includes(' '+x)))r=2;else if(w.every(x=>e.n.includes(x)))r=3;else if(s.length>2&&w.every(x=>(' '+e.n+' '+e.f).includes(' '+x)))r=4;if(r)out.push([r,e]);}
  if(!out.length&&s.length>3)for(const e of l){const d=Math.min(offBy(s,e.n),...e.n.split(' ').filter(x=>x.length>3).map(x=>offBy(s,x)));if(d<=2)out.push([5+d,e]);}
  return out.sort((a,b)=>a[0]-b[0]).map(q=>q[1].id);}
/* how many you have of anything, built pieces included */
function ownN(id){if(id[0]==='#'){const t=id.slice(1).split('|')[0];return S.deco.filter(o=>o.t===t).length+readyN(t,0);}if(id.includes(':')){const [k,g]=id.split(':');return S[GEAR[k].own].includes(g)?1:0;}return have(id)+((S.wash||{})[id]||0);}
/* places and screens, for who looks for one instead of a thing */
const SPOTS=()=>[["Marco's forge",'weapons armor rings stars tools bag geodes reforge smith','🔨','forge'],['Market stall','mira shop buy sell seeds animals furniture land trade','🌱','stall'],['Shipping bin','ship sell crops fish gold','💰','bin'],['Kitchen','cook stove meals food recipes','🍲','stove'],['The Grotto','dungeon boss bosses titan floors order goal cave','🕳️','cave'],['Pier','fish fishing washed ashore','🎣','pier'],['Order board','orders islanders','📋','board'],
  ['Skills','spells scroll points learn','📖',openSpellbook],['Journal','quests diary bosses year islanders','📜',openJournal],['Island life','farming perks levels mining cooking fishing','🌴',openLife],['Collection','museum found shell house','🐚',openMuseum],['Shopping list','missing plan building','📋',openShopList],['Friends','visit together group invite','👥',openFriends],['Settings','sound screen save code light','⚙️',openSettings],...(MKT&&scene!=='dungeon'?[['Player market','sell orders players','🤝',openMarket]]:[])];
function spotsFor(q){const w=plain(q).split(' ').filter(Boolean);if(!w.length||w.join('').length<3)return[];return SPOTS().filter(s=>{const n=' '+plain(s[0]+' '+s[1]);return w.every(x=>n.includes(' '+x));}).slice(0,3);}
/* where to walk for it */
function wayOf(id){const g=grpOf(id);if(g==='gear')return'forge';if(g==='seed')return'stall';if(MEALS[id])return MEALS[id].buy?'stall':'stove';if(g==='fish')return'pier';if(g==='mat'||g==='boss')return'cave';if(['wood','fiber','resin','acorn'].includes(id))return'tree';if(['cubar','febar','aubar','brickb','glass','plank'].includes(id))return null;return null;}
let fQ='',fG='all',fSel=null;
function findCard(id){const a=aboutItem(id),c=el('div','gc'),h=el('div','gch',`<span>${a.e||''}</span><b>${a.n}</b>`);if(a.piece){const p=pieceArt(a.piece[0],a.piece[1]),v=document.createElement('canvas');v.width=p.width;v.height=p.height;v.getContext('2d').drawImage(p,0,0);const k=Math.min(2,44/p.width,44/p.height);v.style.width=p.width*k+'px';v.style.imageRendering='pixelated';h.firstChild.appendChild(v);}
  c.appendChild(h);const r=el('div','actions'),B=(t,f,cl)=>{const k=el('button','btn sm'+(cl||''),t);k.onclick=()=>{SFX.click();f();};r.appendChild(k);},P=t=>c.appendChild(el('p','',t));P(`<small>${a.k}</small>`);
  if(a.piece){const t=a.piece[0],n=S.deco.filter(o=>o.t===t).length;P(n?`<span class="okc">✓ ${n} on your island</span>`:'None on your island yet');P(`📍 🔨 Build, ${(GCATS.find(q=>q[0]===DECO[t].cat)||['','the list'])[1]}`);}
  else if(!id.includes(':')){const bag=cnt(id),wash=(S.wash||{})[id]||0,B2=boxes(),here=boxList().map(q=>q[1]),l=Object.keys(B2).map(k=>B2[k]).filter(b=>b.inv[id]>0),w=[];if(bag)w.push(`🎒 Bag: <b>${bag}</b>`);for(const b of l)w.push(`📦 ${esc(b.n)}: <b>${b.inv[id]}</b>${here.includes(b)?'':b.off?' (put away)':' (another island)'}`);{const n=[...S.placed,...S.deco].filter(o=>o.sh==='i:'+id).length;if(n)w.push(`🏆 On display: <b>${n}</b>`);}if(wash)w.push(`🌊 On the beach by your pier: <b>${wash}</b>`);
    P(w.length?`<span class="okc">You have it</span><br>${w.join('<br>')}`:'<span class="noc">You have none right now</span>');const near=l.filter(b=>here.includes(b));if(near.length&&scene==='island'&&HM===S)B('👇 Show the chest',()=>findBox(near));}
  for(const t of a.L)if(!/^🎒 /.test(t))P(t);
  const y=wayOf(id);if(y&&HM===S&&scene!=='dungeon'&&WAY[y]&&WAY[y]())B(`🧭 Way to the ${WAY[y]().l}`,()=>showWay(y),' ghost');if(r.children.length)c.insertBefore(r,c.children[3]||null);return c;}
const FMAX=72;
function findBody(b){const f=el('input','name find');f.type='text';f.inputMode='search';f.enterKeyHint='search';f.autocomplete='off';f.spellcheck=false;f.maxLength=30;f.placeholder='🔎 What are you looking for?';f.setAttribute('aria-label','Search for anything');f.value=fQ;b.appendChild(f);const res=el('div','fres');b.appendChild(res);
  const show=()=>{res.innerHTML='';const all=findIds(fQ),gs=new Set(all.map(grpOf)),g=all.length>=GFEW&&gs.has(fG)?fG:'all',l=g==='all'?all:all.filter(id=>grpOf(id)===g),spots=spotsFor(fQ);grpRow(res,all,g,k=>{fG=k;fSel=null;show();});
    for(const s of spots)row(res,{icon:s[2],title:s[0],sub:typeof s[3]==='string'?'A place on your island':'A screen',btns:[typeof s[3]==='string'?{l:'🧭 Way',off:HM!==S||scene==='dungeon'||!(WAY[s[3]]&&WAY[s[3]]()),f:()=>showWay(s[3])}:{l:'Open',f:s[3]}]}).classList.add('hot');
    if(!l.length){if(!spots.length)note(res,'Nothing found. Try one word, such as coral, ring or chest.');icoWalk(res);return;}
    /* without a word, building pieces only when you ask for them: there are hundreds */
    const v=(fQ.trim()||g!=='all'?l:l.filter(id=>id[0]!=='#'&&!id.includes(':'))),lim=fQ.trim()?v.slice(0,FMAX):v;if(!lim.includes(fSel))fSel=fQ.trim()?lim[0]:null;
    const two=el('div','two forge'),A=el('div'),Z=el('div','detail'),t=el('div','tray named');let last='';
    for(const id of lim){const k=grpOf(id);if(!fQ.trim()&&g==='all'&&k!==last){last=k;t.appendChild(el('div','trh',GRPN[k]));}const n=ownN(id),c=el('button','slotc k-'+k+(id===fSel?' pick':'')+(n?'':' none'),`<span>${id[0]==='#'?'':id.includes(':')?ICO[id]||'':itemOf(id).e}</span>${k==='seed'?'<em>🌱</em>':''}${n?`<b>${n}</b>`:''}<small>${nameOf(id).replace('Island ','')}</small>`);
      if(id[0]==='#'){const p=pieceArt(id.slice(1).split('|')[0],0),q=document.createElement('canvas');q.width=p.width;q.height=p.height;q.getContext('2d').drawImage(p,0,0);const z=Math.min(1,34/p.width,34/p.height);q.style.width=p.width*z+'px';c.firstChild.appendChild(q);}
      c.setAttribute('aria-label',`${nameOf(id)}, you have ${n}`);c.onclick=()=>{fSel=id;SFX.click();const y=A.scrollTop;t.querySelectorAll('.pick').forEach(x=>x.classList.remove('pick'));c.classList.add('pick');Z.innerHTML='';Z.appendChild(findCard(id));icoWalk(Z);A.scrollTop=y;if(Z.getBoundingClientRect().bottom<60||Z.getBoundingClientRect().top>innerHeight-60)Z.scrollIntoView({block:'nearest'});};t.appendChild(c);}
    A.appendChild(t);if(v.length>lim.length)A.appendChild(el('div','note',`${v.length-lim.length} more. Type a little more to see them.`));if(fSel)Z.appendChild(findCard(fSel));else Z.appendChild(el('div','gc','<p>Tap a thing to see where you have it, where to get it and what it is for. Pale ones you do not have.</p>'));two.appendChild(A);two.appendChild(Z);res.appendChild(two);icoWalk(res);};
  f.oninput=()=>{fQ=f.value;show();};f.onkeydown=e=>{e.stopPropagation();if(e.key==='Enter')f.blur();};show();}
function openFind(q){if(typeof q==='string'){fQ=q;fG='all';fSel=null;}openPanel('Find anything',findBody,openFind);}
/* ---------- the Grotto screen, one thing at a time ---------- */
let eTab='floor';
function bossLadder(b){const done=bossAgain().filter(f=>f!==RAIDF),nb=Math.ceil((S.maxFloor+0.1)/5)*5,top=Math.max(nb,...done),open=elevatorFloors();note(b,done.length?'Beat a boss once on your way down, and you can come back to it here, once a day. The deeper it lives, the more gold it pays.':'Every fifth floor has a boss. Beat it on your way down, and you can come back to it here once a day.');
  for(let f=top;f>=5;f-=5){const bk=bossKind(f),m=S.mem[bk]||{},r=bossRest(f);if(done.includes(f)){row(b,{icon:'👑',title:`Fight again: ${MOBN[bk]} (B${f})`,sub:r?(S.bossAt[f]!==S.day?`Still resting, back in ${clock(bossLeft(f))}. Or you meet it on your way down.`:'Beaten today. It is back tomorrow, or on your way down.'):`Pays ${bossGold(bk,f,true)}g${bossEasy(f)?', half the gold because it is no match for you any more':''}, and its materials.`,dim:r,btns:[{l:'Fight',off:r,f:()=>{closePanel();coEnter(f);}}]});continue;}
    const s=Math.max(...open.filter(q=>q<=f));row(b,{icon:'🔒',title:`${m.wins||m.attempts?MOBN[bk]:'A boss you have not met'} (B${f})`,sub:`Not beaten yet. Get down to B${f} and beat it there first.${knowsR(bk)?` ${reactTag(WEAKR[bk])} breaks its guard.`:''}`,dim:true,btns:[{l:`Start at B${s}`,cls:'ghost',f:()=>{closePanel();coEnter(s);}}]}).classList.add('lockd');}}
function floorList(b){note(b,`${S.maxFloor?`Deepest floor reached: <b>B${S.maxFloor}</b>. `:'Nobody has gone down since the tide turned. '}You are level <b>${S.level}</b> with tier <b>${myTier()}</b> gear.`);if(P.hp<maxHp()*0.7)note(b,'⚠️ You are hurt. Eat something first!','warn');
  elevatorFloors().reverse().forEach((f,i)=>{row(b,{icon:'🕳️',title:`Start at B${f}${i||!S.maxFloor?'':' <small>your deepest</small>'}`,sub:`${themeFor(f).name}<br><span class="${S.level>=wantLv(f)&&myTier()>=wantTier(f)?'okc':'noc'}">Good from level ${wantLv(f)} with tier ${wantTier(f)} gear</span>`,btns:[{l:'Go',f:()=>{closePanel();coEnter(f);}}]});});
  const nb=Math.ceil((S.maxFloor+0.1)/5)*5,bk=bossKind(nb);if(knowsR(bk))note(b,`Next boss, B${nb}: <b>${MOBN[bk]}</b>. ${reactTag(WEAKR[bk])} (${reactHow(WEAKR[bk])}) breaks its guard.`);note(b,'Clear a floor to open the way down. Blue portals take you home.');}
/* something to do today: an order you can fill, or a goal still open */
const todayN=()=>{const o=dayOrder(),g=dayGoal();return(o&&!o.done&&!orderLeft()&&canPay(o.w,0)?1:0)+(g&&!g.done?1:0);};
function openElevator(t){if(typeof t==='string')eTab=t;openPanel('The Grotto',b=>{const n=todayN();tabs(b,[['floor','🕳️ Floors'],['boss','👑 Bosses'],['raid','🗿 Reef Titan'],['day',`📅 Today${n?` (${n})`:''}`]],eTab,openElevator);
  if(eTab==='boss')bossLadder(b);else if(eTab==='raid')raidRow(b);else if(eTab==='day'){orderRow(b);dgRow(b);if(!dayOrder()&&!dayGoal())note(b,'Reach B3 for a goal every day, and B4 for an order.');}else floorList(b);},openElevator);}
/* ---------- groups for the shops ---------- */
let mealF='all',furnR='all';
const MEALG={all:['All',()=>true],can:['✅ Can cook now',(m)=>canPay(m.need)],dmg:['🗡️ Damage',m=>m.buff&&m.buff.dmg],hp:['❤️ Health',m=>m.heal||m.buff&&m.buff.hp],en:['⚡ Energy',m=>m.en]};
function chipRow(b,o,cur,set){const r=el('div','tabs subs');for(const k in o){const c=el('button','chip'+(k===cur?' on':''),o[k][0]);c.onclick=()=>{SFX.click();set(k);refresh();};r.appendChild(c);}b.appendChild(r);}
/* the room a piece of Mira's furniture belongs in */
const furnRoom=id=>Object.keys(RSUB).find(k=>k!=='all'&&k!=='rest'&&RSUB[k][1].includes('f_'+id))||(FURN[id].rug?'live':'rest');
