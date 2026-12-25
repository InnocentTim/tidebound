/* ================= THE COTTAGE LIKE A HOUSE OF YOUR OWN: inner walls, windows, doorways and floors. And what stands on display =================
   Pieces in S.placed: walls d_hwall, d_hwin, d_hdoor stand on the floor like furniture. Floors d_hfloor, d_htile lie under everything (flo). */
/* the cottage on screen belongs to the island on screen: visitors see the one of their host */
const hPl=()=>HM!==S&&HM.placed?HM.placed:S.placed,hGuest=()=>HM!==S&&!!HM.placed;
const fKit=t=>!!FURN[t]&&isKit({t:FURN[t].deco}),fLay=f=>f.flo?2:f.rug?1:0,runSel=()=>!HBACK&&!!buildSel&&(fKit(buildSel)||FURN[buildSel].flo);
/* ---------- drawing ---------- */
let COTW={v:-1,m:new Map()};
function cotMap(l){if(COTW.v===time&&COTW.l===l)return COTW.m;const m=new Map();for(const p of l)if(fKit(p.t))m.set(gk(p.x,p.y),p);COTW={v:time,l,m};return m;}
function cotWall(p,x,y,W,a,up){const R=room(),n=(i,j)=>W.has(gk(p.x+i,p.y+j)),d=n(0,1),u=n(0,-1)||(p.y===0&&(d||!(n(1,0)||n(-1,0)))),l0=n(-1,0),r0=n(1,0),l=l0||(p.x===0&&r0),r=r0||(p.x===R.cols-1&&l0),k=KK[FURN[p.t].deco];
  /* walls across the room are low, so nothing behind them is hidden. Those along your view stay up */
  const hts=q=>{const e=(i,j)=>W.has(gk(q.x+i,q.y+j)),c=!up&&(e(-1,0)||e(1,0)||!(e(0,-1)||e(0,1)))&&q.y>0;return[c?WCUT:WH,c&&!e(0,1)?WCUT:WH];},[hh,hv]=hts(p),b=d&&W.get(gk(p.x,p.y+1)),nd=b?((W.has(gk(b.x-1,b.y))||W.has(gk(b.x+1,b.y)))&&!W.has(gk(b.x,b.y+1))?hts(b)[0]:hts(b)[1]):0;
  const m=(r?1:0)|(l?2:0)|(u?4:0)|(d?8:0),open=k===2&&Math.hypot(P.x-(p.x+0.5)*T,P.y-(p.y+2.5)*T)<44,q={k,v:p.v||0,m,hh,hv,nd,in:true,open},key='c'+[k,q.v,m,hh,hv,nd,+open].join();
  const A=wallArts[key]||(wallArts[key]=art(72,121,g=>{g.translate(0,-10);wallDraw(g,q);},true));cx.globalAlpha=a||1;drawArt(A,x+T/2,y+T+10);cx.globalAlpha=1;}
function floorPic(p,x,y,a){const f=FURN[p.t];cx.globalAlpha=a||1;cx.drawImage(pieceArt(f.deco,p.v||0),x,y,T,T);cx.globalAlpha=1;}
/* ---------- a line of walls, or a patch of floor, in one stroke ---------- */
let RUNP=null,ERA=false;
function runTiles(){const q=RUNP,R=room();if(!q)return[];let {x0,y0,x1,y1}=q;const flo=!ERA&&FURN[buildSel].flo;if(!flo&&!ERA){if(FURN[buildSel].deco==='hdoor'){x0=x1;y0=y1;}else if(Math.abs(x1-x0)>=Math.abs(y1-y0))y1=y0;else x1=x0;}
  const a=[];for(let y=Math.max(0,Math.min(y0,y1));y<=Math.min(R.rows-1,Math.max(y0,y1));y++)for(let x=Math.max(0,Math.min(x0,x1));x<=Math.min(R.cols-1,Math.max(x0,x1));x++)a.push({x,y});return a;}
const cotAt=(x,y,flo)=>S.placed.find(p=>p.x===x&&p.y===y&&(flo?FURN[p.t].flo:fKit(p.t)));
/* what happens on a tile: '' free, 'swap' another wall gives way, 'same' nothing to do, 'bad' something is in the way */
function runWhy(q){const f=FURN[buildSel],o=cotAt(q.x,q.y,f.flo);if(o)return o.t===buildSel&&(o.v||0)===buildV?'same':'swap';return placeOK(buildSel,q.x,q.y,null,0)?'':'bad';}
const runGo=()=>runTiles().filter(q=>['','swap'].includes(runWhy(q)));
/* walls that were put away can be used in any colour, like outside */
const runNeed=n=>needOf(Array.from({length:n},()=>({t:FURN[buildSel].deco,v:buildV})));
function runPlace(){const l=runGo();RUNP=null;if(!l.length)return;const q=runNeed(l.length),w=needWhy(q);if(w){toast(w);return;}needPay(q);
  for(const e of l){const o=cotAt(e.x,e.y,FURN[buildSel].flo);if(o){S.placed.splice(S.placed.indexOf(o),1);fAdd(o.t,o.v,1);}stockTake(FURN[buildSel].deco,buildV);const p={t:buildSel,x:e.x,y:e.y,r:0};if(buildV)p.v=buildV;S.placed.push(p);}
  SFX.place();for(const e of l.slice(0,8))emit((e.x+0.5)*T,(e.y+2.5)*T,5,['#ffd166','#fffdf4'],90,0.4,3);checkQuests();save();renderDrawer();}
/* the eraser of the walls list: into storage, nothing is lost */
function runErase(){const l=runTiles();RUNP=null;let n=0,only=l.some(q=>cotAt(q.x,q.y));for(const q of l){const o=cotAt(q.x,q.y)||(!only&&cotAt(q.x,q.y,1));if(!o)continue;S.placed.splice(S.placed.indexOf(o),1);fAdd(o.t,o.v,1);n++;}if(n){SFX.pluck();toast(`${n} ${n>1?'pieces':'piece'} put away. Find ${n>1?'them':'it'} under 📦 Put away.`);save();renderDrawer();}}
/* near the edge of the view the room slides along with your finger */
function runMove(sx,sy,still){const v=inView(),R=room(),e=46,s=7/zoom;if(hCam&&!still){if(sx<e)hCam.x-=s;if(sx>v.w-e)hCam.x+=s;if(sy<e)hCam.y-=s;if(sy>v.h-e)hCam.y+=s;hCam.x=clamp(hCam.x,0,R.w);hCam.y=clamp(hCam.y,0,R.h);}const t=tileAt(sx,sy);RUNP.x1=t.x;RUNP.y1=t.y;const l=runTiles(),z=l[l.length-1];buildHover=z?{x:clamp(t.x,Math.min(...l.map(q=>q.x)),Math.max(...l.map(q=>q.x))),y:clamp(t.y,Math.min(...l.map(q=>q.y)),Math.max(...l.map(q=>q.y)))}:null;}
function runEnd(){if(ERA){runErase();return;}const l=runTiles();if(!l.length){RUNP=null;buildHover=null;return;}if(!runGo().length){toast(l.every(q=>runWhy(q)==='same')?'That stands there already. ✋ picks pieces up.':'Something is in the way there, or it is in front of the door.');RUNP=null;buildHover=null;return;}
  if(!twoStep()){runPlace();buildHover=null;return;}if(!INP)tone(420,0.06,'triangle',0.04);INP=true;PEND.ask=-9;planSaid();}
function runDraw(){if(!RUNP||!buildMode)return;const l=runTiles();if(ERA){for(const q of l){cx.fillStyle='rgba(230,57,70,0.4)';cx.fillRect(q.x*T,(q.y+2)*T,T,T);}return;}
  const f=FURN[buildSel],bad=q=>runWhy(q)==='bad',W=new Map(cotMap(S.placed));if(!f.flo)for(const q of l)if(!bad(q))W.set(gk(q.x,q.y),{t:buildSel,x:q.x,y:q.y,v:buildV});
  for(const q of l){const X=q.x*T,Y=(q.y+2)*T,b=bad(q);cx.fillStyle=b?'rgba(230,57,70,0.45)':'rgba(98,224,120,0.42)';cx.fillRect(X,Y,T,T);if(b)continue;const p={t:buildSel,x:q.x,y:q.y,v:buildV};if(f.flo)floorPic(p,X,Y,0.75);else cotWall(p,X,Y,W,0.75);}}
/* nobody gets walled in: without a way out you stand at the front door again */
function cotReach(){const R=room(),B=new Set();for(const p of hPl())if(FURN[p.t].block){const d=fdim(p.t,p.r);for(let j=0;j<d.h;j++)for(let i=0;i<d.w;i++)B.add(gk(p.x+i,p.y+j));}
  const s=[[Math.floor(R.cols/2),R.rows-1]],seen=new Set(s.map(([x,y])=>gk(x,y)));while(s.length){const [x,y]=s.pop();for(const [i,j] of [[1,0],[-1,0],[0,1],[0,-1]]){const a=x+i,b=y+j,k=gk(a,b);if(a<0||b<0||a>=R.cols||b>=R.rows||seen.has(k)||B.has(k))continue;seen.add(k);s.push([a,b]);}}return{seen,B,R};}
function cotFree(say){if(scene!=='house')return;const {seen,B,R}=cotReach(),x=Math.floor(P.x/T),y=clamp(Math.floor(P.y/T)-2,0,R.rows-1),k=gk(x,y);if(!seen.has(k)){let near=false;if(B.has(k))for(const [i,j] of [[1,0],[-1,0],[0,1],[0,-1]])if(seen.has(gk(x+i,y+j))){near=true;P.x=(x+i+0.5)*T;P.y=(y+j+2.5)*T;break;}if(!near){P.x=R.door.x;P.y=R.h-34;}}
  if(!say||!S.placed.some(p=>fKit(p.t)))return;let n=0;for(let j=0;j<R.rows;j++)for(let i=0;i<R.cols;i++)if(!seen.has(gk(i,j))&&!B.has(gk(i,j)))n++;if(n)toast('🚪 Part of your home has no way in. Put a doorway in one of its walls.');}
/* ---------- on display ---------- */
/* what a stand holds: f:trophy, i:item, g:kind:gear. One of an item goes onto the stand. Gear stays yours to use */
function showOf(k){if(typeof k!=='string')return null;const [a,b,c]=k.split(':');if(a==='f'&&TROP[b])return{a,id:b,n:FURN[b].n,boss:TROBOSS[b]};if(a==='i'&&Object.hasOwn(ITEMS,b))return{a,id:b,n:ITEMS[b].n,ico:b};if(a==='g'&&Object.hasOwn(GEAR,b)&&Object.hasOwn(GEAR[b].t,c||''))return{a,id:c,kind:b,n:GEAR[b].t[c].n,ico:b+':'+c};return null;}
const showPic=s=>s.a==='f'?troArt(s.id):ICOF[s.ico]?icoArt(s.ico):null,showWins=o=>o.shn!==undefined?o.shn:(z=>z&&z.boss?((S.mem||{})[z.boss]||{}).wins||0:0)(showOf(o.sh));
function showDraw(o,d,X,Y){const s=showOf(o.sh),gl=d.id==='vitrine';if(s){const c=showPic(s),y=Y-(gl?25:29);if(c)cx.drawImage(c,Math.round((X-c.width*PS/2)/PS)*PS,Math.round((y-c.height*PS)/PS)*PS,c.width*PS,c.height*PS);else label(ITEMS[s.id].e,X,y-6,26,'#fff');}
  if(gl){const x=Math.round((X-15)/PS)*PS,y=Math.round((Y-60)/PS)*PS;cx.fillStyle='rgba(255,253,244,0.5)';for(let i=0;i<5;i++){cx.fillRect(x+i*PS,y+(5-i)*PS,PS,PS);if(i<4)cx.fillRect(x+i*PS,y+(8-i)*PS,PS,PS);}}
  if(s&&!buildMode&&!paused&&showNear()===o)olabel(s.n,X,Y-(gl?74:s.a==='f'?78:74),12,'#fff3d6','rgba(43,26,16,0.85)');}
let SHNR={t:-1,o:null};
/* the stand next to you */
function showNear(){if(SHNR.t===time)return SHNR.o;let b=null,bd=52;if(scene==='house'){for(const p of hPl())if((DECO[FURN[p.t].deco]||{}).show){const m=mid(p),d=Math.hypot(P.x-m.x,P.y-m.y);if(d<bd){bd=d;b=p;}}}else if(scene==='island')for(const o of HM.deco)if(DECO[o.t].show){const d=Math.hypot(P.x-(o.x+0.5)*T,P.y-(o.y+0.5)*T);if(d<bd){bd=d;b=o;}}SHNR={t:time,o:b};return b;}
function showAct(){const o=showNear();if(!o||HM!==S&&!showOf(o.sh))return null;const h=scene==='house',x=(o.x+0.5)*T,y=(o.y+(h?2:0))*T-64;return{l:showOf(o.sh)?'Look':'Put on display',x,y,f:()=>openShow(o)};}
const showHere=o=>HM===S&&(S.deco.includes(o)||S.placed.includes(o));
/* back to where it came from */
function showBack(o){const s=showOf(o.sh);delete o.sh;if(!s)return;if(s.a==='f')S.furn[s.id]=(S.furn[s.id]||0)+1;else if(s.a==='i')add(s.id,1);}
const showCan=k=>{const s=showOf(k);return!!s&&(s.a==='f'?S.furn[s.id]>0:s.a==='i'?avail(s.id)>0:everOwned(s.id));};
function showPut(o,k){if(!showHere(o)||!showCan(k))return false;const s=showOf(k);showBack(o);if(s.a==='f'){S.furn[s.id]--;if(!S.furn[s.id])delete S.furn[s.id];}else if(s.a==='i')spend(s.id,1);o.sh=k;SFX.place();save();return true;}
let shG='all';
const SHG={all:'All',f:'🏆 Trophies',g:'⚔️ Gear'};
function showList(){const l=[];for(const t in TROP)if(S.furn[t]>0)l.push('f:'+t);for(const k in GEAR)for(const id in GEAR[k].t)if(everOwned(id))l.push(`g:${k}:${id}`);const it=Object.keys(ITEMS).filter(id=>have(id)>0&&ITEMS[id].k!=='seed');it.sort((a,b)=>grpRank(a)-grpRank(b)||(ITEMS[b].sell||0)-(ITEMS[a].sell||0));return[...l,...it.map(id=>'i:'+id)];}
const showGrp=k=>k[0]==='i'?grpOf(k.slice(2)):k[0];
function bigPic(s,z){const c=showPic(s),q=document.createElement('canvas');if(!c)return el('span','',ITEMS[s.id].e);q.width=c.width;q.height=c.height;q.getContext('2d').drawImage(c,0,0);q.style.cssText=`width:${c.width*z}px;height:${c.height*z}px;image-rendering:pixelated`;return q;}
function openShow(o){const s0=showOf(o.sh);openPanel(s0?'On display':DECO[FURN[o.t]?FURN[o.t].deco:o.t].n,b=>{const s=showOf(o.sh),mine=showHere(o);
  if(s){const c=el('div','showc'),p=el('div','showp'),t=el('div','showt');p.appendChild(bigPic(s,s.a==='f'?4:6));t.appendChild(el('b','',s.n));const w=showWins(o),who=esc(mine?myName():homeName());
    t.appendChild(el('p','',s.boss?w?`${who} beat the ${MOBN[s.boss]} ${w===1?'once':w+' times'}.`:`From the ${MOBN[s.boss]}.`:s.a==='g'?`${mine?'You wear':who+' wears'} it whenever ${mine?'you':'they'} like. This one is for looking at.`:(ITEMS[s.id].d||fromOf(s.id)||'')));
    t.appendChild(el('p','',mine?'<small>Visitors can look at it. Only you can take it down.</small>':`<small>Part of ${who}'s collection. You can look, but not take it.</small>`));if(mine){const k=el('button','btn sm ghost','Take it down');k.onclick=()=>{if(!showHere(o))return;showBack(o);SFX.pluck();save();refresh();};t.appendChild(k);}c.append(p,t);b.appendChild(c);}
  if(!mine)return;b.appendChild(el('div','sh',s?'Show something else':'Choose what to show'));const l=showList(),gs=[...new Set(l.map(showGrp))],o2={all:['All']};for(const k of gs)o2[k]=[SHG[k]||GRPN[k]];if(!gs.includes(shG))shG='all';if(gs.length>1)chipRow(b,o2,shG,k=>{shG=k;});
  if(!l.length){note(b,'Nothing to show yet. Trophies come from bosses you beat for the first time.');return;}const t=el('div','tray named');let last='';
  for(const k of l){const g=showGrp(k);if(shG!=='all'&&g!==shG)continue;if(shG==='all'&&g!==last){last=g;t.appendChild(el('div','trh',SHG[g]||GRPN[g]));}const q=showOf(k),ok=showCan(k),c=el('button','slotc'+(k===o.sh?' pick':'')+(ok?'':' none'),`<span></span><small>${q.n.replace('Island ','').replace(' Trophy','')}</small>`);c.firstChild.appendChild(bigPic(q,2));if(q.a==='i')c.appendChild(el('b','',''+have(q.id)));c.setAttribute('aria-label',q.n);c.onclick=()=>{if(!ok){toast('🔒 It is locked. Unlock it in your bag first.');return;}if(showPut(o,k)){toast(`${q.n} is on display.`);refresh();}};t.appendChild(c);}b.appendChild(t);
  note(b,'One piece of an item goes onto the stand and comes back when you take it down. Gear you own can be shown while you keep wearing it.');},()=>openShow(o));}
/* a stand you carry keeps what is on it. It is written down, so closing the game in between loses nothing */
function showLift(p){if(!p.sh)return;showDrop();S.shk={t:p.t,k:p.sh};delete p.sh;}
function showLand(p){if(S.shk&&S.shk.t===p.t){p.sh=S.shk.k;delete S.shk;}}
function showDrop(){if(!S.shk)return;const o={sh:S.shk.k};delete S.shk;showBack(o);}
/* old saves, and whatever a save should not hold */
function fixShow(s){const F=s.furn=s.furn||{};if(s.shk){const q=showOf(s.shk.k);delete s.shk;if(q&&q.a==='f')F[q.id]=(F[q.id]||0)+1;else if(q&&q.a==='i'){s.inv=s.inv||{};s.inv[q.id]=(s.inv[q.id]||0)+1;}}
  const l=[...(s.placed||[]),...(s.deco||[])];for(const k in s.isles||{})l.push(...((s.isles[k]&&s.isles[k].deco)||[]));for(const o of l)if(o&&o.sh!==undefined&&!showOf(o.sh))delete o.sh;
  /* once: every boss you have beaten has its trophy somewhere. Two had none before 1.37, and 1.37 could lose one */
  if(s.tr37!==2){s.tr37=2;const on=new Set();for(const o of l)if(o){on.add(o.t);on.add(String(o.t).replace(/^f_/,''));if(o.sh)on.add(o.sh.slice(2));}for(const t in TROBOSS){const m=s.mem&&s.mem[TROBOSS[t]];if(m&&m.wins>0&&!(F[t]>0)&&!on.has(t))F[t]=1;}}}
/* ---------- the cottage and the stands for visitors ---------- */
/* a colour the piece really has: what others send is checked before it is drawn */
const okCol=(t,v)=>v<DECO[t].vars||!!CROSS[t]&&!!RARE[v];
let FURNK=null;const furnK=()=>FURNK||(FURNK=Object.keys(FURN));
function cotCode(){return E36(S.house||0,1)+S.placed.slice(0,450).map(p=>E36(furnK().indexOf(p.t),2)+E36(p.x,1)+E36(p.y,1)+E36((p.v||0)+36*(p.r||0)+144*(p.mf?1:0),2)).join('');}
function showCode(){const l=[];for(const [k,a] of [['p',S.placed],['d',S.deco]])for(const o of a)if(o.sh&&l.length<90)l.push([k,o.x,o.y,o.sh,showWins(o)].join(','));return l.join(';');}
function cotFrom(h,c,sh){h.house=0;h.placed=[];if(typeof c==='string'&&c){h.house=clamp(D36(c,0,1),0,3);const [w,r]=ROOMS[h.house];for(let i=1;i+6<=c.length;i+=6){const t=furnK()[D36(c,i,2)],x=D36(c,i+2,1),y=D36(c,i+3,1),z=D36(c,i+4,2);if(!t||!FURN[t]||x>=w||y>=r)continue;const p={t,x,y,r:Math.floor(z/36)&3},v=z%36;if(v&&FURN[t].deco&&okCol(FURN[t].deco,v))p.v=v;if(z>=144)p.mf=1;h.placed.push(p);}}
  for(const q of (sh||'').split(';').slice(0,90)){const [k,x,y,s,n]=q.split(',');if(!showOf(s))continue;const o=(k==='p'?h.placed:h.deco).find(e=>e.x===+x&&e.y===+y&&(DECO[k==='p'?FURN[e.t].deco:e.t]||{}).show);if(o){o.sh=s;o.shn=Math.round(num(+n,0,1e5,0));}}}
