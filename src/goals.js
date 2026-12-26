/* ================= MY PLAN: anything you want, with what you have, what is missing and where to get it =================
   S.goals=[{k key, n how many, b had when it was added, t told that it is ready}]. The key says what it is: 'gear/weapon:reef', 'cook/soup', 'up/axe2'... */
const GOALMAX=16,GOALN=99;
const goals=()=>Array.isArray(S.goals)?S.goals:(S.goals=[]);
/* what a machine makes a material from: {plank:['wood',2,1]} is two wood for one plank */
const MADEOF={};for(const k in MACH)if(MACH[k].map)for(const i in MACH[k].map){const [n,out,m]=MACH[k].map[i];if(!MADEOF[out])MADEOF[out]=[i,n,m,k];}
/* one step up from what you have now: [level now, name, icon, price for the next step, where] */
const GOALUP={
  scroll:()=>{const q=scrollCost();return[S.scroll||0,`Skill Scroll ${(S.scroll||0)+1}`,'📜',q&&{m:q.cost,g:disc(q.gold)},null,'In ☰ Skills'];},
  reforge:()=>{const n=S.reforge||0,q=n<5&&reforgeCost(n+1);return[n,`Reforge to +${n+1}`,'✨',q&&{m:q.cost,g:disc(q.gold)},'forge'];},
  can:()=>{const n=CANS[(S.can||0)+1];return[S.can||0,n&&n.n,'💧',n&&{m:n.cost,g:disc(n.gold)},'forge'];},
  axe:()=>{const n=TOOLS.axe[toolLv('axe')+1];return[toolLv('axe'),n&&n.n,'🪓',n&&{m:n.cost,g:disc(n.gold)},'forge'];},
  pick:()=>{const n=TOOLS.pick[toolLv('pick')+1];return[toolLv('pick'),n&&n.n,'⛏️',n&&{m:n.cost,g:disc(n.gold)},'forge'];},
  bag:()=>{const n=BAGS[(S.bag||0)+1];return[S.bag||0,n&&n.n,'🎒',n&&{m:n.cost,g:disc(n.gold)},'forge'];},
  house:()=>{const n=ROOMUP[(S.house||0)+1];return[S.house||0,n&&n.n,'🏠',n&&{m:n.c,g:n.g},'stall'];},
  mk:()=>[S.mk?1:0,'Master Kitchen','⭐',!S.mk&&{m:{scale:1,gel:3},g:100},'stove']
};
const orderKey=(o,i)=>`order/${i}.${o.w}.${o.l.map(q=>q.join('x')).join('_')}`;
const times=(m,n)=>{const r={};for(const k in m||{})r[k]=m[k]*n;return r;};
const furnOwn=id=>(S.furn[id]||0)+S.placed.filter(p=>p.t===id).length;
/* everything about a goal, or null when it is done or gone. many: it can be wanted more than once */
function goalInfo(o){const i=o.k.indexOf('/'),kind=o.k.slice(0,i),id=o.k.slice(i+1),n=o.n||1;if(id.split(/[@:|]/).some(q=>q in Object.prototype))return null;
  if(kind==='gear'||kind==='star'){const [q,at]=id.split('@'),[k,g]=q.split(':'),G=GEAR[k],it=G&&G.t[g];if(!it)return null;const own=S[G.own].includes(g);
    if(kind==='star'){const c=own&&starsOf(g)===+at&&starCost(k,g);return c?{n:`${it.n} ${'★'.repeat(+at+1)}`,e:ICO[q],m:c.cost,g:disc(c.gold),way:'forge'}:null;}
    if(own||S.forgeJob&&S.forgeJob.id===g)return null;const w=gearNeeds(k,g);return{n:it.n,e:ICO[q],m:it.cost||{},g:disc(it.gold),way:'forge',pre:w?`Make the ${G.t[w].n} first.`:''};}
  if(kind==='cook'){const m=MEALS[id];return m&&m.need?{n:m.n,e:m.e,m:times(m.need,n),g:0,way:'stove',many:1,pre:m.master&&!S.mk?'This needs the Master Kitchen.':''}:null;}
  if(kind==='brew')return POTIONS[id]&&potKnown(id)?{n:POTIONS[id].n,e:ITEMS[id].e,m:times(needP(id),n),g:0,at:'cauldron',many:1}:null;
  if(kind==='make'){const q=BREWMAKE.find(q=>q[0]===id);return q?{n:ITEMS[id].n+(q[1]>1?` ×${q[1]}`:''),e:ITEMS[id].e,m:times(q[2],n),g:0,at:'cauldron',many:1}:null;}
  if(kind==='item')return ITEMS[id]?{n:ITEMS[id].n,e:ITEMS[id].e,m:{[id]:n},g:0,many:1,stock:1}:null;
  if(kind==='piece'){const [t,v]=id.split('|');if(!DECO[t]||!RC[t])return null;const left=n-Math.max(0,ownN('#'+t)-(o.b||0));if(left<=0)return null;const q=recOf(t,+v||0),f=Math.ceil(left/(q.n||1));return{n:DECO[t].n,e:'🔨',piece:[t,+v||0],m:times(q.m,f),g:(q.g||0)*f,many:1,at:'🔨 Build'};}
  if(kind==='furn'){const f=FURN[id];if(!f)return null;const left=n-Math.max(0,furnOwn(id)-(o.b||0));if(left<=0)return null;return{n:f.n,furn:id,m:f.craft?times(f.craft,left):{},g:(f.craft?disc(f.gold):f.price||0)*left,way:f.craft?'forge':'stall',many:1};}
  if(kind==='spr'){const q=SPRINKLERS.find(q=>q.id===id);if(!q)return null;const left=n-Math.max(0,ownN('#'+id)-(o.b||0));return left>0?{n:q.n,e:'🚿',m:times(q.cost,left),g:disc(q.gold)*left,way:'forge',many:1}:null;}
  if(kind==='animal'){const d=PETS[id];return d?{n:d.n,e:d.e,m:{},g:d.p*n,way:'stall',many:1,pre:petsOf(d.keep).length<petCap(d.keep)?'':`Build a ${d.keep==='hen'?'hen coop':'barn'} with room first.`}:null;}
  if(kind==='proj'){const [q,at]=id.split('@'),d=PROJ.find(x=>x.id===q);return d&&projN(q)===+at&&+at<(d.many||1)?{n:d.n,e:d.e,m:{},g:d.g,way:'stall'}:null;}
  if(kind==='order'){const x=(S.orders||[])[+id.split('.')[0]];return x&&x.l&&orderKey(x,+id.split('.')[0])===o.k?{n:`Order for ${NPCS[x.w].n}`,face:x.w,m:Object.fromEntries(x.l),g:0,way:'board'}:null;}
  if(kind==='day'){const x=S.go;return x&&!x.done&&x.d===+id&&S.day===+id?{n:'Order of the day',e:'📦',m:x.w,g:0,way:'cave'}:null;}
  if(kind==='up'){const a=id.replace(/\d+$/,''),l=+id.slice(a.length),f=GOALUP[a],q=f&&f();return q&&q[0]===l&&q[3]?{n:q[1],e:q[2],m:q[3].m||{},g:q[3].g||0,way:q[4],at:q[5]}:null;}
  return null;}
const upKey=a=>`up/${a}${GOALUP[a]()[0]}`,starKey=(k,g)=>`star/${k}:${g}@${starsOf(g)}`;
const inGoals=k=>goals().some(o=>o.k===k);
/* what is done or gone leaves by itself */
function goalNowL(){const l=goals(),r=l.filter(o=>goalInfo(o));if(r.length!==l.length)S.goals=r;return S.goals;}
function goalAdd(k,n){if(inGoals(k))return false;if(goalNowL().length>=GOALMAX){toast(`Your plan holds ${GOALMAX} goals. Finish or remove one first.`);return false;}const o={k,n:clamp(Math.round(n||1),1,GOALN)},i=k.indexOf('/'),kind=k.slice(0,i),id=k.slice(i+1);
  if(kind==='piece')o.b=ownN('#'+id.split('|')[0]);if(kind==='furn')o.b=furnOwn(id);if(kind==='spr')o.b=ownN('#'+id);const f=goalInfo(o);if(!f)return false;if(canPay(f.m,f.g))o.t=1;goals().push(o);save();return true;}
function goalDrop(k){S.goals=goals().filter(o=>o.k!==k);save();}
/* cooking, brewing and making count down what you planned */
function goalDid(k,n){const o=goals().find(o=>o.k===k);if(!o||!(n>0))return;o.n=(o.n||1)-n;if(o.n<=0)S.goals=goals().filter(q=>q!==o);}
/* the button beside anything you can want */
function goalB(k){const on=inGoals(k);return{l:on?'📌✓':'📌',pin:1,cls:on?'alt pin':'ghost pin',f:()=>{SFX.click();if(on){goalDrop(k);toast('Taken off your plan.');}else if(goalAdd(k))toast('📌 It is on your plan. See ☰ My plan.');refresh();}};}
function goalBtn(k,re){const q=goalB(k),b=el('button','btn '+q.cls,inGoals(k)?'📌 In your plan':'📌 Add to my plan');b.onclick=()=>{q.f();if(re)re();};return b;}
/* the key for a thing from the search */
function goalKeyOf(id){if(id[0]==='#')return RC[id.slice(1).split('|')[0]]?'piece/'+id.slice(1):null;if(id.includes(':')){const [k,g]=id.split(':');return S[GEAR[k].own].includes(g)?null:'gear/'+id;}if(MEALS[id])return MEALS[id].need?'cook/'+id:null;if(POTIONS[id])return potKnown(id)?'brew/'+id:null;if(BREWMAKE.some(q=>q[0]===id))return'make/'+id;return ITEMS[id]&&WHERE[id]||FISH[id]||CROPS[id]?'item/'+id:null;}
/* all goals together */
function goalSum(){const m={};let g=0;for(const o of goalNowL()){const f=goalInfo(o);if(!f)continue;for(const k in f.m)m[k]=(m[k]||0)+f.m[k];g+=f.g;}return{m,g};}
const goalReady=()=>goalNowL().filter(o=>{const f=goalInfo(o);return f&&!f.pre&&canPay(f.m,f.g);}).length;
const goalNeeds=id=>goals().length?goalSum().m[id]||0:0;
let goalT=0;
function goalTick(){if(time<goalT&&goalT-time<9||!started||HM!==S||fighting||INTRO)return;goalT=time+4;if(!goals().length)return;for(const o of goalNowL()){const f=goalInfo(o),ok=f&&!f.pre&&canPay(f.m,f.g);if(ok&&!o.t){o.t=1;SFX.ready();toast(`📌 You have everything for ${f.n}!`);logIt('📌',`You have everything for ${f.n}.`);return;}if(!ok&&o.t)delete o.t;}}
/* where it comes from, and what a machine would need for it */
function lackLine(k,n){const w=fromOf(k),q=MADEOF[k],l=[`${n} more.${S.lock[k]&&have(k)?' 🔒 It is locked in your bag.':''} ${w?'📍 '+w:''}`];if(q){const r=Math.ceil(n/q[2])*q[1];l.push(`That takes ${r} ${ITEMS[q[0]].n}${MACH[q[3]].fuel?` and ${Math.ceil(n/q[2])} Coal`:''}. You have ${avail(q[0])} ${ITEMS[q[0]].n}.`);}return l.join('<br>');}
/* what makes sense next, for who has no plan yet */
function goalIdeas(){const l=[],cl=curCls(),L=LINES[cl],next=(k,a)=>{const id=a.find(g=>!S[GEAR[k].own].includes(g)&&!gearNeeds(k,g));if(id)l.push(`gear/${k}:${id}`);};if(L){next('weapon',L.one[1]);next('armor',gearFor(ARMORS,cl));}for(const a of ['pick','axe','bag','can','house'])if(GOALUP[a]()[3])l.push(upKey(a));return l.filter(k=>!inGoals(k)&&goalInfo({k,n:1})).slice(0,4);}
const goalPic=f=>f.piece?`<img class="gpic" alt="" src="${pieceUrl(f.piece[0],f.piece[1])}">`:f.e||'🎯';
const PIECEURL={};function pieceUrl(t,v){const k=t+v;if(!PIECEURL[k]){const p=pieceArt(t,v),c=document.createElement('canvas');c.width=p.width;c.height=p.height;c.getContext('2d').drawImage(p,0,0);PIECEURL[k]=c.toDataURL();}return PIECEURL[k];}
function goalRow(b,o){const f=goalInfo(o);if(!f)return;const miss=Object.keys(f.m).filter(k=>avail(k)<f.m[k]),n=miss.length+(f.g>S.gold?1:0),all=Object.keys(f.m).length+(f.g?1:0);
  const s=f.pre?`🔒 ${f.pre}`:n?`${all-n} of ${all} ready. Missing: ${miss.map(k=>`${ITEMS[k].e} ${f.m[k]-avail(k)} ${ITEMS[k].n}`).concat(f.g>S.gold?[`💰 ${f.g-S.gold} gold`]:[]).join(', ')}`:`<span class="okc">✓ You have everything</span>${f.at?`. ${f.at==='cauldron'?'Make it at your cauldron':f.at}`:''}`;
  const w=f.way&&HM===S&&scene!=='dungeon'&&WAY[f.way]&&WAY[f.way]();const r=row(b,{icon:f.face||f.furn?'':goalPic(f),face:f.face,furn:f.furn,title:`${f.n}${o.n>1?` ×${o.n}`:''}`,sub:s,btns:[...(!n&&w?[{l:'🧭 Way',f:()=>showWay(f.way)}]:[]),{l:'✕',cls:'ghost',f:()=>{SFX.click();goalDrop(o.k);refresh();}}]});r.querySelector('.btn.ghost').setAttribute('aria-label',`Take ${f.n} off the plan`);if(!n&&!f.pre)r.classList.add('hot');
  if(f.many){const c=el('div','keep'),B=(l,a,d,off)=>{const t=el('button','btn sm ghost',l);t.setAttribute('aria-label',a);t.disabled=off;t.onclick=()=>{o.n=clamp((o.n||1)+d,1,GOALN);delete o.t;SFX.click();save();refresh();};c.appendChild(t);};B('−',`Fewer ${f.n}`,-1,(o.n||1)<2);c.appendChild(el('b','',String(o.n||1)));B('+',`More ${f.n}`,1,o.n>=GOALN);B('+10',`Ten more ${f.n}`,10,o.n>=GOALN);r.appendChild(c);}}
function goalBody(b){const l=goalNowL();if(!l.length)note(b,'Nothing planned yet. Tap <b>📌</b> on a weapon, a meal, a potion, an order or anything you find with 🔎. It stays here, with what is missing and where to get it.');
  for(const o of l.slice().sort((p,q)=>{const R=o=>{const f=goalInfo(o);return f.pre?2:canPay(f.m,f.g)?0:1;};return R(p)-R(q);}))goalRow(b,o);
  if(l.length){const q=goalSum(),bl=HM===S&&shopL().length?shopSum().m:{},ks=Object.keys(q.m).sort((x,y)=>(avail(x)>=q.m[x])-(avail(y)>=q.m[y])||grpRank(x)-grpRank(y));if(ks.length||q.g)b.appendChild(el('div','sh','Everything together'));
    for(const k of ks){const h=avail(k),n=q.m[k],ok=h>=n;const r=row(b,{icon:ITEMS[k].e,title:`${ITEMS[k].n} <span class="${ok?'okc':'noc'}">${h}/${n}</span>`,sub:(ok?'✓ You have enough':lackLine(k,n-h))+(bl[k]?`<br>🔨 Your building plan needs ${bl[k]} on top`:''),dim:ok,btns:ok?[]:[{l:'🔎',cls:'ghost',f:()=>openFind(ITEMS[k].n)}]});const z=r.querySelector('.btn');if(z)z.setAttribute('aria-label',`Find ${ITEMS[k].n}`);}
    if(q.g)row(b,{icon:'💰',title:`Gold <span class="${S.gold>=q.g?'okc':'noc'}">${S.gold}/${q.g}</span>`,sub:S.gold>=q.g?'✓ You have enough':`${q.g-S.gold} more`,dim:S.gold>=q.g});}
  const id=goalIdeas();if(id.length&&l.length<GOALMAX){b.appendChild(el('div','sh','Good next goals'));for(const k of id){const f=goalInfo({k,n:1});row(b,{icon:goalPic(f),title:f.n,sub:Object.keys(f.m).map(i=>`${ITEMS[i].e} ${f.m[i]}`).concat(f.g?[`💰 ${f.g}`]:[]).join(' &nbsp; '),btns:[goalB(k)]});}}
  const r=el('div','actions'),k=el('button','btn ghost','🔎 Find something else');k.onclick=()=>{SFX.click();openFind('');};r.appendChild(k);b.appendChild(r);}
let planTab='goal';
function openPlan(t){if(typeof t==='string')planTab=t;openPanel('My plan',b=>{const n=goalReady(),m=HM===S&&shopL().length;tabs(b,[['goal',`🎯 Goals${n?` (${n} ready)`:''}`],['build',`🔨 Building${m?` (${m})`:''}`]],planTab,openPlan);if(planTab==='build')shopBody(b);else goalBody(b);},openPlan);}
const openShopList=()=>openPlan('build');
function fixGoals(s){const seen=new Set();s.goals=(Array.isArray(s.goals)?s.goals:[]).filter(o=>o&&typeof o.k==='string'&&o.k.includes('/')&&!seen.has(o.k)&&seen.add(o.k)).slice(0,GOALMAX).map(o=>({k:o.k,n:clamp(Math.round(+o.n)||1,1,GOALN),...(o.b>0?{b:Math.floor(o.b)}:{}),...(o.t?{t:1}:{})}));}
