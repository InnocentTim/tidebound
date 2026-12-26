/* ================= SHOPPING LIST: a building plan that waits until you have the materials =================
   One plan for each island. It shows as a faint drawing while you build, tells what is missing and where to get it, and can be built bit by bit. */
const SHOPMAX=900,shopL=()=>((S.plans||{})[S.isle])||[];
function fixShop(s){const o=s.plans&&typeof s.plans==='object'?s.plans:{},r={};for(const k in o){if(!ISLES[k]||!Array.isArray(o[k]))continue;const l=o[k].filter(e=>e&&DECO[e.t]&&Number.isInteger(e.x)&&Number.isInteger(e.y)).slice(0,SHOPMAX);if(l.length)r[k]=l;}s.plans=r;if(s.mq&&typeof s.mq!=='object')delete s.mq;}
/* what is missing of a price */
const lackOf=q=>{const m={};for(const k in q.m){const n=q.m[k]-avail(k);if(n>0)m[k]=n;}return[m,Math.max(0,q.g-S.gold)];};
const shopAt=e=>{if(HM!==S)return homeAt(e);const d=DECO[e.t];return(d.g?gGround:layOf(d)).get(gk(e.x,e.y));};
const shopDone=e=>{const o=shopAt(e);if(!o)return false;if(e.z&&e.t==='deck'&&o.dk)return true;return o.t===e.t&&(!e.z||!(DECO[e.t].g||isKit(e))||(o.v||0)===(e.v||0));};/* z: from a design, there the colour counts too */
/* pieces that stand by now leave the list */
let SHV={v:-1,l:null};
function shopNow(){const l=shopL();if(HM!==S||!l.length)return l;if(SHV.v===navV&&SHV.l===l)return l;const r=l.filter(e=>!shopDone(e));if(r.length!==l.length){if(r.length)S.plans[S.isle]=r;else delete S.plans[S.isle];}SHV={v:navV,l:shopL()};return shopL();}
const shopNeed=l=>needOf(l.map(e=>({t:e.t,v:e.v||0})));
let SHN={t:-9,m:{},ok:false,v:-1};
function shopSum(){if(time-SHN.t<1&&time>=SHN.t&&SHN.v===navV)return SHN;const l=started?shopNow():[];if(!l.length)return SHN={t:time,m:{},ok:false,v:navV};const q=shopNeed(l);return SHN={t:time,m:q.m,ok:!needWhy(q),v:navV};}
const shopNeeds=id=>shopSum().m[id]||0;
const shopOK=()=>shopSum().ok;
let shopT=0;
function shopTick(){if(time<shopT&&shopT-time<9||!started)return;shopT=time+4;if(!shopL().length){return;}const ok=shopSum().ok;if(ok&&!S.shopTold&&!fighting&&!pendN()){S.shopTold=1;SFX.ready();toast(HM===S?'📋 You have everything for your building plan. Open ☰ My plan.':'📋 You have everything for your building plan. Time to go home!');logIt('📋','You have everything for your building plan.');}else if(!ok&&S.shopTold)delete S.shopTold;}
/* rooms and bridges go on the list piece by piece, so they can be built bit by bit */
function shopSplit(e){const o=(t,x,y,v,r,c)=>{const q={t,x,y};if(v)q.v=v;if(r)q.r=r;if(c)q.c=1;return q;};
  if(e.t==='%bridge')return asPlan(e,()=>{const s=brSpan(e.x,e.y);return s?s.l.map(([a,b])=>o('bridge',a,b,e.v,s.V?1:0,1)):[];});
  if(e.t[0]==='%'){const d=planOf(e.t);return withPlan(()=>planTiles(e.x,e.y,d.w,d.h)).map(q=>o(q.t,q.x,q.y,DECO[q.t].g?0:e.v,0,1));}
  return[o(e.t,e.x,e.y,e.v,e.r)];}
function shopAdd(){const L=[...PEND.l,...(PEND.one?[PEND.one,oneMir(PEND.one)].filter(Boolean):[])].filter(e=>e.t!=='lift');if(!L.length){toast('Raising the floor cannot go on the list.');return;}
  const n=L.flatMap(shopSplit),key=e=>[DECO[e.t].g?'g':isKit(e)?'o':play(e.t),e.x,e.y].join(),m=new Map(shopNow().map(e=>[key(e),e]));for(const e of n)m.set(key(e),e);
  if(m.size>SHOPMAX){toast(`A list holds ${SHOPMAX} pieces. Build some of it first.`);return;}S.plans=S.plans||{};S.plans[S.isle]=[...m.values()];delete S.shopTold;SHN.t=-9;pendDrop();SFX.paper?SFX.paper():SFX.click();save();renderGarden();openShopList();}
const shopRank=e=>{const d=DECO[e.t];return d.g?0:isKit(e)?1:d.hang||d.top?3:2;};
/* the most that can be paid for now: floors and walls first */
function shopPart(){const l=dsgCan(shopNow()).slice().sort((a,b)=>shopRank(a)-shopRank(b)),G=new Map();for(const e of l){const k=shopRank(e)+e.t+(e.v||0);if(!G.has(k))G.set(k,[]);G.get(k).push(e);}let acc=[];for(const g of G.values()){let a=0,b=g.length;while(a<b){const m=(a+b+1)>>1;if(needWhy(shopNeed(acc.concat(g.slice(0,m)))))b=m-1;else a=m;}acc=acc.concat(g.slice(0,a));}return acc;}
function shopBuild(){if(HM!==S||scene!=='island'){toast('Go to your island first.');return;}if(shopL().some(e=>e.z)){S.plans[S.isle]=dsgOrder(shopNow());SHV.v=-1;}const l=shopPart();if(!l.length){toast('You have none of the materials yet.');return;}
  const was=shopNow().length,gone=[];/* plants that came with the island make room, as they do for a whole room */for(const e of l)if(e.c&&!DECO[e.t].g){const o=gObj.get(gk(e.x,e.y));if(o&&o.f&&!o.nw&&!gone.includes(o)){gDel(o);gone.push(o);}}
  const D=gUndo;closePanel();if(!buildMode)startGarden(true);gUndo=D;pendDrop();PEND.l=l.map(e=>({t:e.t,x:e.x,y:e.y,v:e.v||0,r:e.r||0,sn:0,sw:asPlan(e,()=>{const o=gObj.get(gk(e.x,e.y));return !!o&&!!swapOld(e.x,e.y);})}));PEND.rv++;gTool='pan';gSel=null;gPick=null;shopGo();
  dsgAfter();const left=shopNow().length;save();shopLook();renderGarden();toast(left?`Built ${was-left} pieces. ${left} are still on your list.`:'Your plan is finished!');if(!left)SFX.win();}
function shopGo(){const n=PEND.l.length;planGo();if(PEND.l.length===n)pendDrop();SHN.t=-9;}
function shopLook(){const l=shopL();if(!l.length||!gCam)return;const x=l.map(e=>e.x),y=l.map(e=>e.y);gCam={x:(Math.min(...x)+Math.max(...x)+1)/2*T,y:(Math.min(...y)+Math.max(...y)+1)/2*T};}
function shopBody(b){const l=shopNow(),home=scene==='island'&&HM===S;if(!home&&(l.length||dsgOn()))note(b,'🧭 You can look and plan from anywhere. Building works on your own island.');
  dsgBody(b);if(!l.length&&dsgOn()){dsgSteps(b);return;}
  if(!l.length){note(b,'No building plan yet. Go to 🔨 Build and plan anything you like, also what you cannot pay for yet: rooms, walls, furniture. The green button then turns into 📋 and keeps the plan here, with what is missing and where to find it.');const r=el('div','actions'),k=el('button','btn big','🔨 Start planning');k.disabled=!home;k.onclick=()=>{SFX.click();closePanel();startGarden(true);gCat='kit';renderGarden();};r.appendChild(k);b.appendChild(r);return;}
  const q=shopNeed(l),part=shopPart(),all=part.length===l.length,here=home;note(b,`<b>${l.length} pieces</b> to build on ${ISLES[S.isle].n}.${all?' You have everything!':''}`);
  const a=el('div','actions'),go=el('button','btn big',all?'🔨 Build it all':part.length?`🔨 Build ${part.length} now`:'🔨 Build');go.style.flex='1';go.disabled=!part.length||!here;go.onclick=()=>{SFX.click();shopBuild();};const see=el('button','btn ghost','👁️ Show me');see.disabled=!here;see.onclick=()=>{SFX.click();closePanel();if(!buildMode)startGarden(true);gCat='kit';shopLook();renderGarden();};a.appendChild(go);a.appendChild(see);b.appendChild(a);
  const ks=Object.keys(q.m).sort((x,y)=>(avail(x)>=q.m[x])-(avail(y)>=q.m[y]));if(ks.length||q.g)b.appendChild(el('div','sh','Materials'));
  for(const k of ks){const h=avail(k),n=q.m[k],ok=h>=n;row(b,{icon:ITEMS[k].e,title:`${ITEMS[k].n} <span class="${ok?'okc':'noc'}">${h}/${n}</span>`,sub:ok?'✓ You have enough':`${n-h} more.${S.lock[k]&&have(k)?' 🔒 It is locked in your bag.':''} ${WHERE[k]?'📍 '+WHERE[k]:''}`,dim:ok});}
  if(q.g)row(b,{icon:'💰',title:`Gold <span class="${S.gold>=q.g?'okc':'noc'}">${S.gold}/${q.g}</span>`,sub:''});if(q.miss)note(b,q.miss);
  const c={};for(const e of l)c[e.t]=(c[e.t]||0)+1;b.appendChild(el('div','sh','Pieces'));note(b,Object.keys(c).map(t=>`${c[t]} × ${DECO[t].n}`).join(' · '));
  const r=el('div','actions'),x=el('button','btn red','Throw the plan away');x.onclick=()=>{if(!x.sure){askSure(x,'Throw it away?');return;}delete S.plans[S.isle];delete S.shopTold;SHN.t=-9;SFX.click();save();refresh();};r.appendChild(x);b.appendChild(r);dsgSteps(b);}
function shopCard(list){if(gCat!=='kit'&&gCat!=='room')return;const n=shopNow().length;if(!n)return;const c=el('div','fcard gcard mirc'+(shopOK()?' on':''),'<span style="font-size:24px">📋</span>');c.appendChild(el('b','','Your plan'));c.appendChild(el('small','',shopOK()?'You have everything':n+' pieces waiting'));c.onclick=()=>{audio();SFX.click();openShopList();};list.appendChild(c);}
/* the plan on the ground, faint and blue */
function shopDraw(){if(!buildMode||HM!==S)return;const x0=camX/T-4,y0=camY/T-3,x1=(camX+W/zoom)/T+1,y1=(camY+H/zoom)/T+3;dsgDraw(x0,y0,x1,y1);for(const e of shopNow()){if(e.x<x0||e.y<y0||e.x>x1||e.y>y1)continue;const d=dd({t:e.t,r:e.r||0}),X=e.x*T,Y=e.y*T;cx.fillStyle=d.g?'rgba(90,170,255,0.20)':isKit(e)?'rgba(40,110,220,0.45)':'rgba(90,170,255,0.38)';cx.fillRect(X,Y,d.w*T,d.h*T);if(!d.g){cx.fillStyle='rgba(220,240,255,0.75)';for(const [a,c,w,h] of [[0,0,d.w*T,PS],[0,d.h*T-PS,d.w*T,PS],[0,0,PS,d.h*T],[d.w*T-PS,0,PS,d.h*T]])cx.fillRect(X+a,Y+c,w,h);if(!isKit(e)){const o={t:e.t,x:e.x,y:e.y,v:e.v||0,ghost:1};if(e.r)o.r=e.r;drawDeco(o,0.35);}}}}
