/* ================= FURNISH: the inside list sorted by room, and building in mirror ================= */
/* pieces of all kinds that belong to a room, so one list is enough to fill it */
const RSUB={all:['All'],
  bed:['🛏️ Bedroom','obed f_bed kbed hnight hdress f_wardrobe hscreen f_hammock tlamp rugr rugx rugn wmirror wpaint tbooks'],
  cook:['🍳 Kitchen','kstove ksink kcounter kfridge kpantry kbar otable f_table ochair f_chair tfruit tcup tcake tvase wclock wshelf rugn'],
  bath:['🛁 Bath','obath hscreen hnight wmirror wshelf hfern f_plant tplant rugs rugr'],
  live:['🛋️ Living','hcouch f_sofa harm hfire ohearth hbooks oshelf f_bookshelf hpiano hclock htv f_radio haqua f_aquarium hdesk ochair otable f_table rugx rugl rugr wpaint wclock tbooks tglobe'],
  glow:['💡 Light','hstand f_lamp tlamp tcandle wlamp wbulbs f_coral_lamp hfire ohearth wsun wsunb'],
  show:['🏆 On display','plinth vitrine '+Object.keys(TROP).map(t=>'f_'+t).join(' ')+' f_statue'],
  rest:['🪴 Plants, other','']};
for(const k in RSUB)RSUB[k][1]=(RSUB[k][1]||'').split(' ').filter(id=>DECO[id]);
{const seen=new Set(Object.values(RSUB).flatMap(q=>q[1]));RSUB.rest[1]=Object.keys(DECO).filter(id=>DECO[id].cat==='room'&&(!seen.has(id)||/fern|plant|kadushi|sunp/.test(id)));}
/* the pieces from the cottage and those for your own house had the same names */
for(const [id,n] of [['f_bed','Cottage bed'],['f_table','Cottage table'],['f_bookshelf','Cottage bookshelf']])if(DECO[id])DECO[id].n=n;
let gSub='all';
const subHas=id=>gCat!=='room'||gSub==='all'||RSUB[gSub][1].includes(id);
/* what the list shows: what you can make comes first, what has to be found comes last */
function catIds(){if(gCat==='room'&&gSub!=='all')return RSUB[gSub][1];const l=Object.keys(DECO).filter(id=>DECO[id].cat===gCat&&!DECO[id].hide);return gCat==='room'?[...l.filter(id=>!DECO[id].made),...l.filter(id=>DECO[id].made)]:l;}
function subRow(d){if(gCat!=='room')return;const r=el('div','tabs subs');for(const k in RSUB){const b=el('button','chip'+(k===gSub?' on':''),RSUB[k][0]);b.onclick=()=>{audio();gSub=k;SFX.click();renderGarden();};r.appendChild(b);}d.appendChild(r);r.scrollLeft=subRow.x||0;r.onscroll=()=>{subRow.x=r.scrollLeft;};}
/* the chosen tab is brought into view when it changes, and on a phone held sideways the buttons stay while the list moves */
function tabsShow(d,top,tb){if(renderGarden.cat!==gCat||!d.dataset.seen){renderGarden.cat=gCat;d.dataset.seen=1;const b=tb.querySelector('.on');if(b){const l=b.offsetLeft-tb.offsetLeft;if(l<tb.scrollLeft+4||l+b.offsetWidth>tb.scrollLeft+tb.clientWidth-4)tb.scrollLeft=Math.max(0,l-(tb.clientWidth-b.offsetWidth)/2);}}
  const on=land()&&!gMini(),sb=d.querySelector('.subs'),row=on&&H>=350;top.classList.toggle('stay',on);tb.classList.toggle('stay',row);if(sb)sb.classList.toggle('stay',row);
  /* the heights are only right once the little pictures are in */const put=()=>{tb.style.top=row?top.offsetHeight-9+'px':'';if(sb)sb.style.top=row?top.offsetHeight+tb.offsetHeight-9+'px':'';};put();if(row){requestAnimationFrame(put);d.onscroll=put;}else d.onscroll=null;}
/* ---------- mirror: what you place on one side of a house also comes on the other side ---------- */
let gMir=false,MIRR=0;
const mirCan=()=>!!gSel&&!!DECO[gSel]&&!DECO[gSel].tool&&!DECO[gSel].bridge;
const mirR=r=>r===1?3:r===3?1:r||0;
/* the nearest house, as its first and last column added up. A closed house counts before loose floors */
function mirAxis(x,y){findHouses();let b=null,bd=13;const see=(x0,y0,x1,y1)=>{const d=Math.max(x0-x,x-x1,y0-y,y-y1,0);if(d<bd){bd=d;b=[x0,y0,x1,y1];}};for(const h of HOUSES)see(h.x0,h.y0,h.x1,h.y1);if(!b)for(const g of kitGroups())if(g[2]-g[0]>1)see(...g);return b;}
function mirX(x,y,w){const b=mirAxis(x,y);if(!b)return null;const q=b[0]+b[2]-x-(w-1);return Math.abs(q-x)<w?null:q;}
function mirrored(f){const r=gRot;gRot=mirR(r);MIRR++;try{return f();}finally{gRot=r;MIRR--;}}
/* the partner of the large piece that is still being moved */
function oneMir(e){if(!gMir||!buildMode||!e||e.t[0]==='%'||!DECO[e.t])return null;const x=mirX(e.x,e.y,pdim(e).w);return x===null?null:{...e,x,r:mirR(e.r),mr:1};}
function gAsk(x,y,quiet,first){if(VIN&&!inTile(x,y))insWide(true);const ok=gAsk1(x,y,quiet,first);if(!ok||!gMir||!buildMode||!mirCan())return ok;const d=gDef();if(twoStep()&&d.w*d.h>1)return ok;const q=mirX(x,y,d.w);if(q!==null)mirrored(()=>gAsk1(q,y,!twoStep()&&quiet,false));else if(first&&!mirAxis(x,y))gSay('Both sides needs a house to mirror on: there is none close by.');return ok;}
function mirToggle(){gMir=!gMir;SFX.click();toast(gMir?'Both sides is on: what you place on one side of your house also comes on the other side.':'Both sides is off.');PEND.rv++;renderGarden();}
const MIRCATS=['room','kit','rug','wallit','top','light','edge','flower','tree','wild','path','own','last'];
function mirCard(list){if(!MIRCATS.includes(gCat))return;const c=el('div','fcard gcard mirc'+(gMir?' on':''),'<span style="font-size:24px">⇋</span>');c.appendChild(el('b','',gMir?'Both sides: on':'Both sides'));c.appendChild(el('small','','Left and right at once'));c.onclick=()=>{audio();mirToggle();};list.appendChild(c);}
/* the line it mirrors on */
function mirDraw(){if(!gMir||!buildMode||!gCam||gTool!=='place'||!mirCan())return;const t=gGhost||aimTile()||{x:Math.floor(gCam.x/T),y:Math.floor(gCam.y/T)},b=mirAxis(t.x,t.y);if(!b)return;const X=(b[0]+b[2]+1)*T/2;for(let y=(b[1]-2)*T;y<(b[3]+3)*T;y+=PS*8){cx.fillStyle='rgba(43,24,10,0.8)';cx.fillRect(X-PS*1.5,y-PS*0.5,PS*3,PS*6);cx.fillStyle='#ff6f61';cx.fillRect(X-PS/2,y,PS,PS*5);}
  if(gGhost&&gSel&&DECO[gSel]){const d=gDef(),x=mirX(gGhost.x,gGhost.y,d.w);if(x!==null){const bad=!!mirrored(()=>gWhyNot(gSel,x,gGhost.y));cx.fillStyle=bad?'rgba(230,57,70,0.4)':'rgba(128,237,153,0.4)';cx.fillRect(x*T,gGhost.y*T,d.w*T,d.h*T);if(!d.g)drawDeco({t:gSel,x,y:gGhost.y,v:gVar,r:mirR(gRot),ghost:1},0.75);}}}
