/* ================= READY DESIGNS: a whole village as a building plan, one step at a time =================
   A design comes as a file. Loading it changes nothing on the island: a step goes on the building plan, you build it with your own materials,
   and what stands in the way is shown first and only goes to storage when you say so. */
const DSGHEAD='TIDEDESIGN1:',DSGMAX=40;
/* a piece in eight characters: kind, x, y, colour, turn */
function dsgOpen(q){const o=[],t=q.t||[],s=q.p||'';for(let i=0;i+8<=s.length;i+=8){const k=t[parseInt(s.slice(i,i+2),36)],x=parseInt(s.slice(i+2,i+4),36),y=parseInt(s.slice(i+4,i+6),36),v=parseInt(s[i+6],36)||0,r=(parseInt(s[i+7],36)||0)&3;if(!Object.hasOwn(DECO,k)||!(x<IW)||!(y<IH))continue;const e={t:k,x,y,z:1};if(v)e.v=v;if(r)e.r=r;o.push(e);}return o;}
function fixDsg(s){const q=s.dsg,ok=z=>z&&typeof z==='object'&&Array.isArray(z.t)&&z.t.every(k=>typeof k==='string')&&typeof z.p==='string'&&/^[0-9a-z]*$/.test(z.p)&&z.p.length<=SHOPMAX*8;
  if(!q||typeof q!=='object'||!ISLES[q.i]||!Array.isArray(q.s)){delete s.dsg;return;}const l=q.s.slice(0,DSGMAX).filter(z=>z&&ok(z.a)).map(z=>({n:String(z.n||'Step').slice(0,60),d:String(z.d||'').slice(0,240),a:{t:z.a.t,p:z.a.p},w:ok(z.w)?{t:z.w.t,p:z.w.p}:{t:[],p:''},
    m:Object.fromEntries(Object.entries(z.m&&typeof z.m==='object'?z.m:{}).filter(([k,v])=>ST[k]&&Array.isArray(v)&&Number.isInteger(v[0])&&Number.isInteger(v[1])).map(([k,v])=>[k,[v[0],v[1]]])),r:(Array.isArray(z.r)?z.r:[]).filter(v=>Array.isArray(v)&&v.length===5&&v.every(Number.isInteger)).slice(0,40),...(z.f?{f:1}:{}),...(z.keep?{keep:1}:{})}));
  if(!l.length){delete s.dsg;return;}s.dsg={n:String(q.n||'Design').slice(0,60),i:q.i,k:Number.isInteger(q.k)&&q.k>=0&&q.k<l.length?q.k:-1,s:l};}
const dsgOn=()=>S.dsg&&S.dsg.i===S.isle?S.dsg:null,dsgNow=()=>{const q=dsgOn();return q&&q.k>=0?q.s[q.k]:null;};
const dsgHtml=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
/* how much of each step stands */
let DSGV={v:-1,q:null,l:[]};
function dsgStand(){const q=dsgOn();if(!q)return[];if(DSGV.v===navV&&DSGV.q===q&&DSGV.h===HM)return DSGV.l;const l=q.s.map(z=>{const e=dsgOpen(z.a);return[e.filter(shopDone).length,e.length];});DSGV={v:navV,q,l,h:HM};return l;}
/* ---------- reading a design ---------- */
async function dsgRead(txt){txt=String(txt||'').trim();let q=null;try{if(txt.startsWith(DSGHEAD))q=JSON.parse(await unzip(txt.slice(DSGHEAD.length).replace(/\s+/g,'')));}catch(e){q=null;}
  const h={dsg:q};fixDsg(h);if(!h.dsg){SFX.hurt();toast('That is not a design, or a part of it is missing.');return false;}if(HM!==S)return false;if(h.dsg.i!==S.isle){SFX.hurt();toast(`This design is made for ${ISLES[h.dsg.i].n}. You are on ${ISLES[S.isle].n}.`);return false;}
  if(S.dsg)dsgDrop();h.dsg.k=-1;S.dsg=h.dsg;DSGV.v=-1;SFX.level();save();toast(`${S.dsg.n}: ${S.dsg.s.length} steps. Nothing on your island has changed.`);openPlan('build');return true;}
function dsgLoad(){openPanel('Load a design',b=>{note(b,'A design is a file with a whole house or village in steps. Loading it changes nothing on your island. You choose the steps yourself and build them with your own materials.');
  const f=el('input');f.type='file';f.style.display='none';f.onchange=async()=>{const q=f.files&&f.files[0];if(!q)return;if(q.size>2e6){toast('That file is too big for a design.');return;}dsgRead(await q.text());};b.appendChild(f);const r=el('div','actions'),k=el('button','btn big','📂 Choose the file');k.onclick=()=>{SFX.click();f.value='';f.click();};r.appendChild(k);b.appendChild(r);
  b.appendChild(el('div','sh','Or paste its text'));const t=el('textarea');t.setAttribute('aria-label','Text of the design');t.placeholder=DSGHEAD+'…';t.style.cssText='width:100%;height:70px;box-sizing:border-box';b.appendChild(t);const a=el('div','actions'),g=el('button','btn','Load the text');g.onclick=()=>{SFX.click();dsgRead(t.value);};a.appendChild(g);b.appendChild(a);},dsgLoad);}
/* the design goes, what you built stays */
function dsgDrop(){const l=shopL().filter(e=>!e.z);if(S.plans){if(l.length)S.plans[S.isle]=l;else delete S.plans[S.isle];}delete S.dsg;delete S.shopTold;SHN.t=-9;DSGW.v=-1;save();}
/* ---------- a step goes on the building plan ---------- */
/* decks grow from the shore, so each one has something to hold on to */
function dsgOrder(l){const D=l.filter(e=>e.t==='deck'),R=l.filter(e=>e.t!=='deck');if(!D.length)return l;const has=new Set(),o=[];let left=D;for(;;){const n=left.filter(e=>[[1,0],[-1,0],[0,1],[0,-1]].some(([i,j])=>rawLand(e.x+i,e.y+j)||deckAt(e.x+i,e.y+j)||has.has(gk(e.x+i,e.y+j)))||rawLand(e.x,e.y));if(!n.length)break;const s=new Set(n);for(const e of n){has.add(gk(e.x,e.y));o.push(e);}left=left.filter(e=>!s.has(e));}return[...o,...left,...R];}
const dsgKey=e=>{const d=DECO[e.t];return[d.g?'g':d.hang?'h':d.top?'t':d.rug?'r':'o',e.x,e.y].join();};
function dsgPlan(i){const q=dsgOn(),z=q&&q.s[i];if(!z)return;const l=(HM===S?dsgOrder:x=>x)(dsgOpen(z.a).filter(e=>!shopDone(e))),at=new Set(l.map(dsgKey)),own=shopNow().filter(e=>!e.z&&!at.has(dsgKey(e)));if(own.length+l.length>SHOPMAX){toast('There is too much on your own plan for this step. Build some of that first.');return;}
  q.k=i;delete z.keep;S.plans=S.plans||{};const n=[...own,...l];if(n.length)S.plans[S.isle]=n;else delete S.plans[S.isle];delete S.shopTold;SHN.t=-9;SHV.v=-1;DSGW.v=-1;SFX.paper?SFX.paper():SFX.click();save();refresh();}
/* ---------- what is in the way ---------- */
let DSGW={v:-1,l:null,r:null};
const dsgBusy=o=>o.sh?'has something on display':o.m?'is still working':o.t==='soil'&&o.c?'has something growing':o.bx&&S.boxes&&S.boxes[o.bx]&&sorted(S.boxes[o.bx].inv||{}).length?'has things in it':'';
/* l: can go to storage. busy: you have to empty it first. bad: planned pieces that wait for that. st: places that move */
function dsgWay(){if(HM!==S)return{l:[],busy:[],bad:new Set(),st:[]};const P0=shopNow();if(DSGW.v===navV&&DSGW.l===P0&&DSGW.r)return DSGW.r;const r={l:[],busy:[],bad:new Set(),st:[]},seen=new Set(),z=dsgNow();DSGW={v:navV,l:P0,r};if(!z)return r;
  const add=(o,e)=>{if(!o||o.ghost)return;if(e)r.bad.add(e);if(seen.has(o))return;seen.add(o);(dsgBusy(o)?r.busy:r.l).push(o);if(!DECO[o.t].g)for(const a of attached(o))add(a);},my=P0.filter(e=>e.z),swap=new Set(my.filter(e=>DECO[e.t].g||isKit(e)).map(e=>(DECO[e.t].g?'g':'o')+gk(e.x,e.y)));
  for(const e of my){const d=dd(e),k=gk(e.x,e.y),gr=gGround.get(k);if(d.g){const o=gObj.get(k);if(gr&&(gr.c||d.sea&&(gr.t==='pond'||gr.t==='soil')))add(gr,e);if(o&&!isKit(o)&&((e.t==='soil'||e.t==='pond')&&!(e.t==='pond'&&DECO[o.t].on)||DECO[o.t].on&&!rawLand(e.x,e.y)))add(o,e);continue;}
    const M=layOf(d);eachT(e,(q,x,y)=>{const o=M.get(q),g=gGround.get(q);if(o){if(isKit(o)&&isKit(e)){if(e.t!=='hwall'&&gHang.has(q))add(gHang.get(q),e);}else add(o,e);}if(!d.hang&&!d.top&&g&&(g.t==='soil'&&!d.glass||g.t==='pond'&&!d.on)&&!swap.has('g'+q))add(g,e);else if(d.on&&!d.bridge&&g&&g.t==='deck'&&!swap.has('g'+q)&&!rawLand(x,y))add(g,e);/* a boat needs water, not the old deck */});}
  if(!z.keep){const pos=e=>e.t+'|'+e.x+'|'+e.y,at=new Map(S.deco.map(o=>[pos(o),o])),new_=new Set(dsgOpen(z.a).map(pos));/* what the design has put there itself is not in the way, such as a floor in a new colour */for(const a of dsgOpen(z.w)){const o=new_.has(pos(a))?null:at.get(pos(a));if(o&&!swap.has((DECO[o.t].g?'g':'o')+gk(o.x,o.y)))add(o);}}
  for(const id in z.m)if(S.st[id]&&(S.st[id][0]!==z.m[id][0]||S.st[id][1]!==z.m[id][1])){r.st.push(id);const w=sdim(id,0);for(let j=0;j<w.h;j++)for(let i=0;i<w.w;i++){const q=gk(z.m[id][0]+i,z.m[id][1]+j),g=gGround.get(q);add(gObj.get(q));if(g&&(g.t==='soil'||g.t==='pond'))add(g);}}
  return r;}
const dsgSum=l=>{const c={};for(const o of l)c[o.t]=(c[o.t]||0)+1;return Object.keys(c).sort((a,b)=>c[b]-c[a]).map(t=>`${c[t]} × ${DECO[t].n}`).join(' · ');};
/* build mode opens with the way back kept, so ↩ also takes this back */
/* the view goes to where most of them stand together. Asked again, it goes to the next group */
let DSGAT={k:'',n:0};
function dsgSpots(l){const o=[];let q=l.slice();while(q.length){let b=null,m=-1;for(const e of q){const c=q.filter(f=>Math.abs(f.x-e.x)<8&&Math.abs(f.y-e.y)<5).length;if(c>m){m=c;b=e;}}o.push(b);q=q.filter(f=>!(Math.abs(f.x-b.x)<8&&Math.abs(f.y-b.y)<5));}return o;}
function dsgBuildMode(l,tell){const D=gUndo;closePanel();if(!buildMode)startGarden(true);gUndo=D;gCat='kit';if(l.length){const s=dsgSpots(l),k=navV+'|'+l.length;if(DSGAT.k!==k)DSGAT={k,n:0};const i=DSGAT.n++%s.length;gCam={x:(s[i].x+0.5)*T,y:(s[i].y+0.5)*T};if(tell)toast(s.length>1?`Red is in the way. Place ${i+1} of ${s.length}: tap 👁️ Show me again for the next.`:'Red is in the way.');}renderGarden();}
function dsgClear(){if(HM!==S||scene!=='island'){toast('Go to your island first.');return;}const w=dsgWay(),l=w.l.filter(o=>!(o.t==='deck'&&deckBusy(o)&&[gObj,gRug].some(M=>{const q=M.get(gk(o.x,o.y));return q&&!w.l.includes(q);})));if(!l.length)return;const n=l.length;dsgBuildMode(l);if(!buildMode)return;/* what came with the island is kept too, it does not vanish */for(const o of l)if(!o.nw)o.nw=1;if(!grpAway(mkGroup(l,[],'set')))return;DSGW.v=-1;SHN.t=-9;renderGarden();toast(`${n} ${n===1?'thing is':'things are'} in storage, under 📦 Put away. ↩ puts ${n===1?'it':'them'} back.`);}
/* you keep what stands there: the pieces that would need the room leave the plan */
function dsgKeep(){const w=dsgWay(),z=dsgNow();if(!z)return;const l=shopNow().filter(e=>!w.bad.has(e));z.keep=1;if(l.length)S.plans[S.isle]=l;else delete S.plans[S.isle];SHV.v=-1;DSGW.v=-1;SHN.t=-9;SFX.click();save();refresh();}
function dsgMove(id){const z=dsgNow();if(!z||!z.m[id])return;const o=gRot;gRot=0;let ok=false;try{ok=stMove(id,...z.m[id]);}finally{gRot=o;}if(ok){DSGW.v=-1;toast(`${ST[id].n} moved.`);}refresh();}
/* ---------- what cannot stand there yet, and why ---------- */
let DSGY={v:-1,l:null,r:null};
function dsgWhy(){if(HM!==S)return{no:new Map(),G:new Map()};const P0=shopNow();if(DSGY.v===navV&&DSGY.l===P0&&DSGY.r)return DSGY.r;const bad=dsgWay().bad,no=new Map(),c={},my=P0.filter(e=>e.z&&!bad.has(e)),k=[PEND.l,PEND.one],mv=dsgWay().st.map(i=>ST[i].n.toLowerCase()).join(' and the '),/* a cup waits for the table that waits for room */full=P0.filter(e=>e.z),wait=new Set();let beds=S.plots.length;
  try{PEND.one=null;if(bad.size){PEND.l=full.filter(e=>shopRank(e)<3);const tops=my.filter(e=>shopRank(e)===3),a=new Set();withPlan(()=>{for(const e of tops)if(!gWhyNot(e.t,e.x,e.y,e.r||0))a.add(e);});for(const e of a)wait.add(e);}for(let g=0;g<4;g++){PEND.l=my.filter(e=>shopRank(e)<g);withPlan(()=>{for(const e of my){if(shopRank(e)!==g)continue;const d=DECO[e.t],o=gObj.get(gk(e.x,e.y));let w=isKit(e)&&isKit(o)?null:gWhyNot(e.t,e.x,e.y,e.r||0);if(w&&w.startsWith('Start at the shore'))w=null;if(!w&&e.t==='soil'&&++beds>bedMax())w=`You can look after ${bedMax()} beds now. A higher farming level lets you have more.`;if(w&&wait.has(e)){no.set(e,w);w=null;}if(w&&w.startsWith('That spot has to stay')&&mv)w=`Waits until the ${mv} has moved.`;if(w){no.set(e,w);const q=w+'|'+d.n;c[q]=(c[q]||0)+1;}}});}}finally{[PEND.l,PEND.one]=k;}
  const G=new Map();for(const q in c){const [w,n]=q.split('|');if(!G.has(w))G.set(w,[]);G.get(w).push(`${c[q]} × ${n}`);}return(DSGY={v:navV,l:P0,r:{no,G}}).r;}
/* only what has room and may stand there is built */
const dsgCan=l=>{if(!l.some(e=>e.z))return l;const b=dsgWay().bad,n=dsgWhy().no;return l.filter(e=>!b.has(e)&&!n.has(e));};
/* pieces you cannot buy: where they come from */
function dsgMade(l){const c={};for(const e of l)if(madeOnly(e.t))c[e.t]=(c[e.t]||0)+1;return Object.keys(c).filter(t=>readyN(t,0)<c[t]).map(t=>`<b>${c[t]-readyN(t,0)} × ${DECO[t].n}</b>: ${DECO[t].made||'you get it by playing'}`);}
/* after building: the roof of a finished house as it is in the design, once */
function dsgAfter(){const q=dsgOn();if(!q||HM!==S)return;DSGV.v=-1;let ch=0;for(const z of q.s){if(!z.r.length)continue;findHouses();z.r=z.r.filter(([x,y,c,s,m])=>{const h=HWALL.get(gk(x,y));if(!h)return true;for(const w of h.walls){w.rc=c;if(s)w.rs=s;else delete w.rs;if(m)w.rm=m;else delete w.rm;}ch=1;return false;});}if(ch){houseV=-1;findHouses();}
  dsgStand().forEach(([a,n],i)=>{const z=q.s[i];if(a>=n&&!z.f){z.f=1;if(i===q.k){showBanner('STEP FINISHED',z.n,'#b5e48c');SFX.win();logIt('🏘️',`${dsgHtml(q.n)}: ${dsgHtml(z.n)} is finished.`);}}});}
/* ---------- in My plan, Building ---------- */
function dsgBody(b){const q=dsgOn();if(!q){const r=el('div','actions'),k=el('button','btn ghost','📥 Load a design');k.disabled=HM!==S;k.onclick=()=>{SFX.click();dsgLoad();};r.appendChild(k);if(HM===S)b.appendChild(r);if(S.dsg)note(b,`Your design "${dsgHtml(S.dsg.n)}" belongs to ${ISLES[S.dsg.i].n}.`);return;}
  const here=scene==='island'&&HM===S;b.appendChild(el('div','sh','🏘️ '+dsgHtml(q.n)));
  const z=dsgNow(),my=shopNow().filter(e=>e.z);
  if(z&&(my.length||dsgWay().st.length)){const w=dsgWay(),y=dsgWhy();
    if(w.l.length){const r=row(b,{icon:'🚧',title:`${w.l.length} ${w.l.length===1?'thing stands':'things stand'} in the way`,sub:`${dsgSum(w.l)}.<br>Red on the map. They go to storage only when you tap the green button, and ↩ puts them back.`});r.classList.add('hot');const a=el('div','actions'),s=el('button','btn ghost','👁️ Show me'),g=el('button','btn',`📦 Put ${w.l.length} in storage`),k=el('button','btn ghost','Keep them');s.disabled=g.disabled=!here;s.onclick=()=>{SFX.click();dsgBuildMode(w.l,true);};g.onclick=()=>{SFX.click();dsgClear();};k.onclick=()=>{if(!k.sure){askSure(k,w.bad.size?`Skip ${w.bad.size} pieces?`:'Keep them?');return;}dsgKeep();};a.append(s,g,k);b.appendChild(a);}
    if(w.busy.length)row(b,{icon:'✋',title:`${w.busy.length} in use`,sub:[...new Set(w.busy.map(o=>`${DECO[o.t].n} ${dsgBusy(o)}`))].join(' · ')+'. Empty it or move it yourself first.'});
    for(const id of w.st)row(b,{icon:ST[id].e,title:`${ST[id].n} gets another place`,sub:'In this design it stands somewhere else. You can also leave it.',btns:[{l:'Move it',off:!here||w.l.length>0,f:()=>dsgMove(id)}]});
    for(const [t,l] of [...y.G].slice(0,4))row(b,{icon:'⏳',title:l.slice(0,4).join(', ')+(l.length>4?' and more':''),sub:t});
    for(const t of dsgMade(my).slice(0,8))note(b,'🏆 '+t);}
}
function dsgSteps(b){const q=dsgOn();if(!q)return;const st=dsgStand(),next=st.findIndex(([a,n],i)=>a<n&&!q.s[i].f),on=q.k,my=shopNow().some(e=>e.z);b.appendChild(el('div','sh','Steps of the design'));
  q.s.forEach((z,i)=>{const [a,n]=st[i],full=a>=n||!!z.f&&!(i===on&&my),cur=i===on&&my,r=row(b,{icon:full?'✅':cur?'🔨':String(i+1),title:dsgHtml(z.n),sub:`${dsgHtml(z.d)}${z.d?'<br>':''}${full?'Finished':`${a} of ${n} pieces stand`}`,dim:full,btns:full?[]:[{l:cur?'On your plan':'Plan it',cls:i===next&&!cur?'':'ghost',off:cur,f:()=>dsgPlan(i)}]});if(cur)r.classList.add('hot');});
  const r=el('div','actions'),x=el('button','btn red','Put the design away');x.onclick=()=>{if(!x.sure){askSure(x,'What you built stays. Sure?');return;}dsgDrop();SFX.click();refresh();};r.appendChild(x);b.appendChild(r);}
function dsgDraw(x0,y0,x1,y1){if(!dsgNow())return;const w=dsgWay();cx.fillStyle='rgba(230,57,70,0.42)';for(const o of [...w.l,...w.busy])if(o.x>x0&&o.y>y0&&o.x<x1&&o.y<y1)eachT(o,(k,a,c)=>cx.fillRect(a*T,c*T,T,T));}
