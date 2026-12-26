/* ================= STORAGE: chests you place on the island, name and label. You carry things in and out yourself ================= */
const KINDS={any:['📦','Anything'],seed:['🌱','Seeds'],crop:['🥭','Crops'],fish:['🐟','Fish'],farm:['🌾','Supplies'],raw:['🪵','Building'],mat:['🪸','Materials'],brew:['🧪','Potions'],meal:['🍲','Meals']};
const itemOf=id=>id.startsWith('seed_')?{n:ITEMS[id.slice(5)].n+' seeds',e:ICO[id],k:'seed'}:ITEMS[id]||(MEALS[id]?{n:MEALS[id].n,e:MEALS[id].e,k:'meal'}:null);
const kindRank=id=>['seed','farm','meal','crop','fish','brew','raw','mat'].indexOf(itemOf(id).k);
const sorted=inv=>Object.keys(inv).filter(id=>inv[id]>0&&itemOf(id)).sort((a,b)=>grpRank(a)-grpRank(b)||(itemOf(a).sell||0)-(itemOf(b).sell||0));
const boxes=()=>S.boxes=S.boxes||{};
const boxSlots=o=>(DECO[o.t]||DECO[(FURN[o.t]||{}).deco]||{}).slots||24;
function boxOf(o){const B=boxes();if(!o.bx||!B[o.bx]){o.bx=o.bx||'b'+Date.now().toString(36)+Math.floor(Math.random()*999).toString(36);B[o.bx]={n:`Chest ${Object.keys(B).length+1}`,k:'any',inv:{}};}B[o.bx].s=boxSlots(o);B[o.bx].t=boxT(o);if(o.v)B[o.bx].v=o.v;return B[o.bx];}
const stored=id=>{let n=0;const B=boxes();for(const k in B)if(!B[k].off)n+=B[k].inv[id]||0;return n;};
const have=id=>cnt(id)+stored(id);
/* which kind of chest a piece is, on the island and in the cottage alike */
const boxT=o=>FURN[o.t]&&FURN[o.t].deco||o.t;
/* the colours of a piece are kept behind its name as one sign: 0 to 9, then a to z */
const vk=v=>(v||0).toString(36),stockT=k=>k.slice(0,-1),stockV=k=>parseInt(k.slice(-1),36)||0;
function boxStamp(B,l,on){for(const o of l||[])if(o&&o.bx){on.add(o.bx);const b=B[o.bx];if(b){b.s=boxSlots(o);b.t=boxT(o);if(o.v)b.v=o.v;else delete b.v;}}}
function boxSeen(s){const B=s.boxes||{},on=new Set();boxStamp(B,s.deco,on);boxStamp(B,s.placed,on);for(const k in s.isles||{})boxStamp(B,s.isles[k]&&s.isles[k].deco,on);return on;}
/* a chest that is put away keeps everything in it, whichever way it was put away. It waits under "Put away" until it is placed again, here or in another house */
function syncBoxes(){const B=boxes(),on=boxSeen(S),n={};for(const k in B){const b=B[k];if(on.has(k)){delete b.off;continue;}if(!sorted(b.inv).length&&!boxNamed(b)){delete B[k];continue;}if(!b.off)b.off=Date.now();if(!DECO[b.t]||!DECO[b.t].box){b.t='sbox';delete b.v;}const q=b.t+vk(b.v);n[q]=(n[q]||0)+1;}
  for(const q in n)if(!(S.bulbs[q]>=n[q]))S.bulbs[q]=n[q];}
const boxNamed=b=>b.k!=='any'||!/^Chest \d+$/.test(b.n);
/* the chests that wait, the last one first */
function packs(t,v){const B=boxes(),on=boxSeen(S);return Object.keys(B).filter(k=>!on.has(k)&&(!t||B[k].t===t&&(v===undefined||(B[k].v||0)===(v||0)))).sort((a,b)=>(B[b].off||0)-(B[a].off||0));}
let PACK=null;/* the packed chest you chose */
const packHas=()=>PACK&&boxes()[PACK]&&packs().includes(PACK)?PACK:null;
/* asked just before a chest is placed: which of the packed ones is it? */
function packFor(t,v){const c=packHas();if(c&&boxes()[c].t===t&&(boxes()[c].v||0)===(v||0)){PACK=null;return c;}const l=packs(t,v),n=S.bulbs[t+vk(v)]||0;if(l.length&&n<=l.length)return l[0];if(!n){const m=packs(t);if(m.length&&readyN(t,v)<=m.length)return m[0];}return null;}
/* the picture for a chest is the first thing in it */
const boxIcon=b=>{const id=sorted(b.inv)[0];return id?itemOf(id).e:KINDS[b.k][0];};
/* the word on the button in front of a chest */
const boxKind=o=>{const k=FURN[o.t]&&FURN[o.t].deco||o.t;return['kfridge','kpantry','hdress'].includes(k)?DECO[k].n:'';};/* a fridge is called a fridge until you give it a name */
const boxWord=o=>{const b=boxOf(o),k=boxKind(o);return b.hide||UIP.nobn?k||'Open chest':k&&/^Chest \d+$/.test(b.n)?k:b.n;};
const boxName=o=>{const b=o&&o.bx&&boxes()[o.bx];return b?b.n:'';};
/* over the chest: the picture always, the name when you are next to it and have not switched it off */
let NEARBX={t:-1,o:null};
function nearBox(){if(NEARBX.t===time)return NEARBX.o;if(HM!==S)return null;let b=null,bd=130;const see=(o,x,y)=>{const d=Math.hypot(P.x-x,P.y-y);if(d<bd){bd=d;b=o;}};if(scene==='house')for(const p of S.placed){if(p.bx){const m=mid(p);see(p,m.x,m.y);}}else for(const o of S.deco)if(o.bx){const q=dd(o);see(o,(o.x+q.w/2)*T,(o.y+q.h)*T-12);}NEARBX={t:time,o:b,d:bd};return b;}
function boxLabel(o,x,y){const b=boxes()[o.bx];if(!b)return;const full=sorted(b.inv).length>0,pk=buildMode&&(gPick&&gPick.o===o);circle(x,y-6,12,full?'rgba(43,26,16,0.72)':'rgba(43,26,16,0.4)');label(boxIcon(b),x,y,full?17:13,'#fff');if(b.hide||UIP.nobn)return;if(pk||!buildMode&&nearBox()===o&&NEARBX.d>54)olabel(boxKind(o)&&/^Chest \d+$/.test(b.n)?boxKind(o):b.n,x,y-24,12,'#fff3d6','rgba(43,26,16,0.85)');}
/* a card for each chest that is put away */
function packCards(list,ok,on,use){for(const k of packs()){const b=boxes()[k];if(!ok(b))continue;const n=sorted(b.inv).length,c=el('div','fcard gcard packc'+(on(b,k)?' on':'')),im=el('canvas');gThumb(im,b.t,b.v||0);c.appendChild(im);c.appendChild(el('span','pki',boxIcon(b)));c.appendChild(el('b','',esc(b.n)));c.appendChild(el('small','',n?`${n} kind${n>1?'s':''} of things inside`:'Empty'));c.onclick=()=>{audio();SFX.click();use(b,k);};list.appendChild(c);}}
const packN=(t,v)=>DECO[t]&&DECO[t].box?packs(t,v).length:0;
function fixBoxes(s){const B=s.boxes&&typeof s.boxes==='object'?s.boxes:{},o={};for(const k in B){const b=B[k];if(!b||typeof b.inv!=='object')continue;const inv={};for(const id in b.inv)if(itemOf(id)&&b.inv[id]>0)inv[id]=Math.floor(b.inv[id]);o[k]={n:cleanName(b.n)||'Chest',k:KINDS[b.k]?b.k:'any',inv};for(const q of ['t','v','off','hide'])if(b[q])o[k][q]=b[q];}s.boxes=o;delete s.boxq;boxSeen(s);}
const isBox=o=>!!(DECO[o.t]||DECO[(FURN[o.t]||{}).deco]||{}).box;
const boxList=()=>[...S.deco,...S.placed].filter(isBox).map(o=>[o,boxOf(o)]);
/* where something belongs: a chest that already has it, then one with that label, as long as there is room */
function homeFor(id){const l=boxList().filter(([,b])=>boxRoom(b,id)>0),k=itemOf(id).k;return(l.find(([,b])=>b.inv[id]>0)||l.find(([,b])=>b.k===k)||[])[1]||null;}
function boxNear(o){return scene==='island'?HM===S&&boxAct()===o:scene==='house'&&S.placed.includes(o)&&Math.hypot(P.x-mid(o).x,P.y-mid(o).y)<90;}
let FIND=null;/* {ids of chests that glow, until when} */
function findBox(bs){FIND={ids:[...S.deco,...S.placed].filter(o=>o.bx&&bs.includes(boxes()[o.bx])).map(o=>o.bx),end:time+25};closePanel();toast('👇 The chest that has it glows for a while.');}
function putAway(only){/* into the chest you stand at */let n=0;for(const id of sorted(S.inv)){if(S.lock[id])continue;if(itemOf(id).k==='meal'&&only.k!=='meal'&&!only.inv[id])continue;const k=itemOf(id).k,b=only;if(!(b.inv[id]>0||b.k===k))continue;const q=Math.min(S.inv[id],boxRoom(b,id));if(!q)continue;b.inv[id]=(b.inv[id]||0)+q;add(id,-q);n+=q;}if(n){SFX.chest();save();}return n;}
let boxAmt=0;/* 0 = all, else a number */
function moveItem(b,id,out){const from=out?b.inv:S.inv;let n=Math.min(boxAmt||1e9,from[id]||0);if(out){n=Math.min(n,bagRoom(id));if(!n){toast('Your bag is full.');return;}}else if(n>0){n=Math.min(n,boxRoom(b,id));if(!n){toast('This chest is full.');return;}}if(n<=0)return;if(out){b.inv[id]-=n;if(!b.inv[id])delete b.inv[id];add(id,n);}else{add(id,-n);b.inv[id]=(b.inv[id]||0)+n;}SFX.place();save();}
function itemGrid(inv,f,empty){const g=el('div','grid');const l=sorted(inv);for(const id of l){const it=itemOf(id),c=el('button','cell',`<span>${it.e}</span><b>${inv[id]}</b><small>${it.n}</small>`);c.onclick=()=>f(id);g.appendChild(c);}return l.length?g:el('div','note',empty);}
function openBox(o){const b=boxOf(o),again=()=>openBox(o);introPanel.box=1;openPanel(b.n,B=>{
  const top=el('div','boxtop');const nm=el('input','name');nm.value=b.n;nm.maxLength=16;nm.setAttribute('aria-label','Chest name');nm.onchange=()=>{b.n=cleanName(nm.value)||b.n;save();const t=$('#modal .pt');if(t)t.textContent=b.n;};top.appendChild(nm);
  const pa=el('button','btn','📥 Put away');pa.onclick=()=>{const n=putAway(b);if(!n)toast('Nothing in your bag belongs here. Tap things to move them, or choose a label.');refresh();};top.appendChild(pa);B.appendChild(top);
  const c=el('div','chips tight');c.appendChild(el('span','lab','Label'));for(const k in KINDS){const q=el('button','chip'+(b.k===k?' on':''),`${KINDS[k][0]} ${KINDS[k][1]}`);q.onclick=()=>{b.k=k;if(/^Chest \d+$/.test(b.n)&&k!=='any')b.n=KINDS[k][1];SFX.click();save();refresh();};c.appendChild(q);}B.appendChild(c);
  {const nc=el('div','chips tight');nc.appendChild(el('span','lab','Name over it'));const Q=(l,on,f)=>{const q=el('button','chip'+(on?' on':''),l);q.onclick=()=>{f();SFX.click();save();refresh();};nc.appendChild(q);};Q('Show',!b.hide&&!UIP.nobn,()=>{delete b.hide;if(UIP.nobn){UIP.nobn=0;saveUI();}});Q('Hide',!!b.hide&&!UIP.nobn,()=>{b.hide=1;if(UIP.nobn){UIP.nobn=0;saveUI();}});Q('Hide on all chests',!!UIP.nobn,()=>{UIP.nobn=1;saveUI();});B.appendChild(nc);}
  const ids=[...sorted(b.inv),...sorted(S.inv)],gr=grpNow(ids);grpRow(B,ids,gr,k=>{bagGrp=k;refresh();});const two=el('div','two');const L=el('div'),R=el('div');L.appendChild(el('div','sh',`In this chest <b class="cap${slotsOf(b.inv)>=b.s?' full':''}">${slotsOf(b.inv)} / ${b.s}</b>`));L.appendChild(slotGrid(b.inv,b.s,null,id=>{moveItem(b,id,true);refresh();},true,gr));if(!sorted(b.inv).length)L.appendChild(el('div','note','Tap things in your bag to put them in.'));
  R.appendChild(el('div','sh',`In your bag <b class="cap${bagFull()?' full':''}">${bagUsed()} / ${bagSlots()}</b>`));R.appendChild(slotGrid(S.inv,bagSlots(),null,id=>{moveItem(b,id,false);refresh();},true,gr));two.appendChild(L);two.appendChild(R);B.appendChild(two);
  const a=el('div','chips tight');a.appendChild(el('span','lab','Each tap moves'));for(const [v,l] of [[1,'1'],[STACK,`Stack of ${STACK}`],[0,'All']]){const q=el('button','chip'+(boxAmt===v?' on':''),l);q.onclick=()=>{boxAmt=v;SFX.click();refresh();};a.appendChild(q);}B.appendChild(a);note(B,'Hold an item to read what it is and what it is for.');
},again);}
/* the chest tab of the bag: every chest with what is in it */
let boxFind='';
function boxTab(b){const l=boxList();if(!l.length){note(b,'You have no storage chests on this island yet. Give each one a name and a label, and see at a glance what is in it.');}
  else{const f=el('input','name');f.placeholder='🔎 Search my chests';f.setAttribute('aria-label','Search my chests');f.value=boxFind;const res=el('div');const show=()=>{res.innerHTML='';const q=boxFind.trim().toLowerCase();if(!q)return;const ids=[...new Set([...Object.keys(S.inv),...l.flatMap(([,x])=>Object.keys(x.inv))])].filter(id=>itemOf(id)&&have(id)>0&&itemOf(id).n.toLowerCase().includes(q)).slice(0,8);if(!ids.length)note(res,'Nothing like that in your bag or chests.');
      for(const id of ids){const bs=l.map(([,x])=>x).filter(x=>x.inv[id]>0),w=[cnt(id)?`bag ${cnt(id)}`:'',...bs.map(x=>`${esc(x.n)} ${x.inv[id]}`)].filter(Boolean).join(' · ');row(res,{icon:itemOf(id).e,title:`${itemOf(id).n} ×${have(id)}`,sub:w,btns:bs.length&&scene==='island'&&HM===S?[{l:'👇 Show',f:()=>findBox(bs)}]:[]}).classList.add('hot');}};f.oninput=()=>{boxFind=f.value;show();};b.appendChild(f);b.appendChild(res);show();if(washN())row(b,{icon:'🌊',title:'Washed ashore',sub:`${washN()} things wait on the beach next to your pier.`}).classList.add('hot');
    for(const [o,q] of l){const ids=sorted(q.inv);row(b,{icon:boxIcon(q),title:`${esc(q.n)} · ${slotsOf(q.inv)}/${q.s}`,sub:ids.length?ids.map(id=>`${itemOf(id).e} ${q.inv[id]}`).join(' &nbsp; '):'Empty',btns:boxNear(o)?[{l:'Open',f:()=>{SFX.click();openBox(o);}}]:HM===S&&scene!=='dungeon'?[{l:'👇 Show',f:()=>findBox([q])}]:[]});}
    for(const k of packs()){const q=boxes()[k],ids=sorted(q.inv);row(b,{icon:boxIcon(q),title:`${esc(q.n)} · put away`,sub:(ids.length?ids.map(id=>`${itemOf(id).e} ${q.inv[id]}`).join(' &nbsp; '):'Empty')+'<br>Place it again in 🔨 Build, 📦 Put away. Everything stays in it.'});}
    note(b,`Walk up to a chest to open it. Forge, building, kitchen, machines and planting use what is in here too, after your bag. Lock a thing in your bag to keep it. Each slot holds ${STACK} of one thing.`);}
  if(scene==='island'&&HM===S){const r=el('div','actions'),k=el('button','btn'+(l.length?' ghost':' big'),`📦 Place a chest (${needShort(needOf([{t:'sbox',v:0}]).m,needOf([{t:'sbox',v:0}]).g)||'you have one'})`);k.onclick=()=>{closePanel();startGarden();gCat='store';gSel='sbox';gTool='place';renderGarden();toast('Tap the spot where the chest should stand.');};r.appendChild(k);b.appendChild(r);}
  else note(b,'You place chests anywhere on your island or inside, with 🔨 Build.');}
function boxAct(){let best=null,bd=50;for(const o of S.deco)if(DECO[o.t].box){const q=dd(o),d=Math.hypot(Math.max(0,Math.abs(P.x-(o.x+q.w/2)*T)-(q.w-1)*T/2),P.y-(o.y+q.h/2)*T);if(d<bd){bd=d;best=o;}}return best;}
/* Mira swaps harvest for things from the Grotto, so builders never have to fight for them. It always takes clearly longer than going down yourself, and boss things most of all */
const TRADES=[['gel','sunfruit',3,()=>true],['wing','aloe',4,()=>true],['shell','aloe',4,()=>true],['coral','aloe',4,()=>true],['core','pepper',6,()=>gLevel()>=1||S.maxFloor>=6],['fang','papaya',7,()=>gLevel()>=1||S.maxFloor>=8],['pearl','papaya',7,()=>gLevel()>=2||S.maxFloor>=6],['ink','starfruit',10,()=>gLevel()>=3||S.maxFloor>=11],['lantern','starfruit',12,()=>gLevel()>=3||S.maxFloor>=13],['scale','starfruit',45,()=>gLevel()>=3||S.mem.warden.wins>0]];
function tradeTab(b){note(b,'Things from the Grotto, for your harvest. No fighting needed, but the Grotto itself pays far better, and bosses best of all.');for(const [m,c,n,ok] of TRADES){const o=ok(),h=avail(c),lf=tradeLeft(m);row(b,{icon:ITEMS[m].e,title:`${ITEMS[m].n}${have(m)?` (have ${have(m)})`:''}`,sub:o?`for ${n} ${ITEMS[c].e} ${ITEMS[c].n} · you have ${h}${TRADEMAX[m]?`<br>${lf?`Mira has ${lf} now`:`Sold out. New ones in ${tradeWait(m)}`}`:''}`:'🔒 With a prettier garden, or deeper in the Grotto',dim:!o,btns:o?(TRADEMAX[m]?[1]:[1,5]).map(k=>({l:`x${k}`,off:lf<k?' ':short({[c]:n*k},0,m,k),f:()=>{tradeDone(m,k);pay({[c]:n*k});add(m,k);SFX.buy();save();refresh();}})):[]});}}
