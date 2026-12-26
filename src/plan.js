/* ================= PLAN: building in two steps =================
   A tap or a line first only shows the pieces. Nothing is spent and nothing stands there until the green button.
   PEND.l holds small pieces, PEND.one the large piece, room or bridge that can still be moved and turned. */
let PEND={l:[],one:null,sn:0,del:false,ask:-9,rv:0},HUSH=0,COMMIT=0,INP=false;
const twoStep=()=>UIP.two!==0&&!COMMIT;
const inPend=()=>INP&&scene==='house'&&buildMode&&!!buildSel&&!!buildHover&&!HBACK;
const pendN=()=>PEND.l.length+(PEND.one?1:0)+(inPend()?1:0);
function pendDrop(){PEND.l=[];PEND.one=null;PEND.del=false;PEND.rv++;if(INP){INP=false;buildHover=null;RUNP=null;}if(HAND)HAND.n=0;}
const pdim=e=>e.t[0]==='%'?(e.t==='%bridge'?{w:1,h:1}:planOf(e.t)):dd({t:e.t,r:e.r});
const pcov=(e,x,y)=>{const d=pdim(e);return x>=e.x&&y>=e.y&&x<e.x+d.w&&y<e.y+d.h;};
const play=t=>t==='lift'?0:layOf(DECO[t]);
/* lends a planned piece to the building tools */
function asPlan(e,f){const o=[gSel,gVar,gRot,gOwn];gSel=e.t;gVar=e.v;gRot=e.r;gOwn=!!e.own;try{return f();}finally{[gSel,gVar,gRot,gOwn]=o;}}
/* runs f as if everything planned already stood there */
let PLANNING=0;
function withPlan(f){const back=[],B=brV;PLANNING++;brV=-1;const set=(M,k,o)=>{const q=M.get(k);back.push(()=>q?M.set(k,q):M.delete(k));M.set(k,o);};
  try{for(const e of PEND.l){if(e.t==='lift'){const g=gGround.get(gk(e.x,e.y));if(g){const u=g.u;g.u=(u||0)+1;back.push(()=>{if(u)g.u=u;else delete g.u;});}continue;}const d=pdim(e),o={t:e.t,x:e.x,y:e.y,ghost:1};if(e.v)o.v=e.v;if(e.r)o.r=e.r;
      if(d.g){const q=gGround.get(gk(e.x,e.y));if(q){if(q.u&&e.t!=='pond'&&e.t!=='soil')o.u=q.u;if(e.t!=='deck'){if(q.t==='deck')o.dk=1+(q.v||0);else if(q.dk)o.dk=q.dk;}}set(gGround,gk(e.x,e.y),o);}else for(let j=0;j<d.h;j++)for(let i=0;i<d.w;i++)set(layOf(d),gk(e.x+i,e.y+j),o);}
    return f();}finally{PLANNING--;for(let i=back.length;i--;)back[i]();brV=-1;}}
/* the pieces a planned entry is made of, for its price */
function planParts(e){if(e.t==='%bridge')return asPlan(e,()=>{const s=brSpan(e.x,e.y);return s?s.l.map(()=>({t:'bridge',v:e.v})):[];});if(e.t[0]==='%'){const d=planOf(e.t);return planTiles(e.x,e.y,d.w,d.h).map(q=>({t:q.t,v:DECO[q.t].g?0:e.v}));}return[{t:e.t,v:e.v}];}
/* null when the large piece fits where it is. Wild plants make room for a room by themselves, as they do when it is placed */
function oneWhy(e){return asPlan(e,()=>{if(e.t==='%bridge'){const s=brSpan(e.x,e.y);if(!s)return brWhy(e.x,e.y);for(const [a,b] of s.l){const w=gWhyNot('bridge',a,b,s.V?1:0);if(w)return w;}return null;}
  if(e.t[0]==='%'){const d=planOf(e.t),O=gObj,cl=new Set(planClear(e.x,e.y,d.w,d.h));if(cl.size)gObj=new Map([...O].filter(([,o])=>!cl.has(o)));NOPAY++;try{return planWhy(e.x,e.y,d.w,d.h);}finally{NOPAY--;gObj=O;}}
  return gWhyNot(e.t,e.x,e.y,e.r);});}
/* the large piece together with its mirror partner */
function pairWhy(e){const w=oneWhy(e);if(w)return w;const m=oneMir(e);if(!m)return null;const v=oneWhy(m);return v?'On the other side: '+v:null;}
let PSTATE={k:'',t:-9};
/* number, price and what is in the way */
function planState(){const e=PEND.one,k=[PEND.rv,navV,S.gold,gMir,e&&[e.t,e.x,e.y,e.v,e.r]].join();if(PSTATE.k===k&&time-PSTATE.t<0.5)return PSTATE;
  const l=withPlan(()=>{const a=PEND.l.map(q=>({t:q.t,v:q.v}));if(!e)return a;const m=oneMir(e);return a.concat(planParts(e),m?planParts(m):[]);}),q=needOf(l),bad=e?withPlan(()=>pairWhy(e)):null;return PSTATE={k,t:time,l,q,bad,lack:!bad&&!q.miss&&buildMode&&!!needWhy(q),tiles:bad?withPlan(()=>oneBad(e)):[],why:bad||needWhy(q)};}
/* the tiles that are in the way of a room or a bridge */
function oneBad(e){if(e.t[0]!=='%')return[];return asPlan(e,()=>{if(e.t==='%bridge'){const s=brSpan(e.x,e.y);return s?s.l.filter(([a,b])=>gWhyNot('bridge',a,b,s.V?1:0)):[[e.x,e.y]];}
  const d=planOf(e.t),O=gObj,cl=new Set(planClear(e.x,e.y,d.w,d.h));if(cl.size)gObj=new Map([...O].filter(([,o])=>!cl.has(o)));try{return planTiles(e.x,e.y,d.w,d.h).filter(q=>{const o=gObj.get(gk(q.x,q.y)),g=gGround.get(gk(q.x,q.y));if(q.old&&q.old.c)return true;if(DECO[q.t].g)return gReserved(q.x,q.y,DECO[q.t])||!!o&&DECO[o.t].cat==='tree';return !!o||!!g&&(g.t==='pond'||g.t==='soil')||!!gWhyNot(q.t,q.x,q.y);}).map(q=>[q.x,q.y]);}finally{gObj=O;}});}
/* ---------- first step: show it ---------- */
/* first: a new tap or line. tog: tapping a planned piece of the same kind takes it out again, and so does the rest of that line */
function planPut(x,y,first,tog){if(first){PEND.sn++;PEND.del=false;}const e={t:gSel,x,y,v:gVar,r:gRot,own:gOwn,sn:PEND.sn},d=pdim(e);if(MIRR)e.mr=1;
  if(e.t[0]==='%'||d.w*d.h>1)return planBig(e);
  if(PEND.one&&overIt(PEND.one)&&pcov(PEND.one,x,y)&&!withPlan(()=>pairWhy(PEND.one))){PEND.l.push(PEND.one,...[oneMir(PEND.one)].filter(Boolean));PEND.one=null;}
  const M=play(e.t),i=PEND.l.findIndex(q=>play(q.t)===M&&pcov(q,x,y)),q=PEND.l[i];
  if(q){const one=(z=>z.w*z.h===1)(pdim(q)),same=q.t===e.t&&(q.v||0)===e.v;if(!one){if(first)gSay('Something is planned there already.');return false;}if(PEND.del||same&&first&&tog){PEND.l.splice(i,1);PEND.del=true;PEND.rv++;tone(300,0.05,'triangle',0.04);return true;}if(same)return false;}
  if(PEND.del)return false;if(q)PEND.l.splice(i,1);const no=w=>{if(q)PEND.l.splice(i,0,q);if(w&&first)gSay(w);return false;};
  const w=withPlan(()=>{if(e.t==='lift')return liftWhy(x,y,false);if(d.g){const g=gGround.get(gk(x,y));if(g&&g.t===e.t&&(g.v||0)===e.v)return ' ';}e.sw=(first||MIRR||e.t==='bridge')&&!!swapOld(x,y);return e.sw?null:gWhyNot(e.t,x,y);});if(w)return no(w===' '?'':w);
  if(e.t==='soil'&&S.plots.length+PEND.l.filter(z=>z.t==='soil').length>=bedMax())return no(`You can look after ${bedMax()} beds now. A higher farming level lets you have more.`);
  const m=planAfford(e);if(m){if(q)PEND.l.splice(i,0,q);gSay(m);return false;}
  PEND.l.push(e);planSaid();tone(420+Math.random()*60,0.05,'triangle',0.035);return true;}
/* what is missing when this one comes along too */
function planAfford(e){return withPlan(()=>planLack(needOf([...PEND.l,...(PEND.one&&PEND.one!==e?[PEND.one]:[]),e].flatMap(planParts))));}
/* in build mode you may plan more than you can pay for. Only pieces that cannot be made have to be there */
const planLack=q=>buildMode&&scene==='island'?q.miss:needWhy(q);
function planSaid(){PEND.rv++;PEND.ask=-9;if(HAND)HAND.n=0;if(!S.h19){S.h19=1;toast('This is only a preview. Tap green to build it, red to cancel. Nothing is spent before that.');}}
/* a large piece can still be moved, turned and coloured. Another kind of piece settles it as part of the plan */
function planBig(e){if(gTool==='room'&&PEND.one&&PEND.one.t[0]==='%'&&PEND.one.t!=='%bridge')PEND.one=null;const o=PEND.one;if(o&&(o.t!==e.t)){if(o.t[0]==='%'||e.t[0]==='%'||withPlan(()=>pairWhy(o))){gSay('Build or cancel what you have here first.');return false;}PEND.l.push(o,...[oneMir(o)].filter(Boolean));PEND.one=null;}
  if(o&&o.t===e.t&&buildMode&&e.t[0]!=='%'&&!withPlan(()=>pairWhy(o))){/* the last one fits: it stays in the plan and this is another one */const a=[o,oneMir(o)].filter(Boolean),b=[e,oneMir(e)].filter(Boolean);const m=withPlan(()=>planLack(needOf([...PEND.l,...a,...b].flatMap(planParts))));if(m){gSay(m);return false;}PEND.l.push(...a);PEND.one=e;planSaid();tone(420,0.06,'triangle',0.04);return true;}
  const mv=o&&o.t===e.t&&(o.x!==e.x||o.y!==e.y);PEND.one=e;planSaid();if(!o||mv)tone(420,0.06,'triangle',0.04);return true;}
/* the way in for both kinds of building */
function gAsk1(x,y,quiet,first){/* a window or door in a standing wall takes the colour of that wall */const wl=isKit({t:gSel})&&!gOwn&&gObj.get(gk(x,y));if(isKit(wl)&&wl.t!==gSel&&(wl.v||0)!==gVar){const v=gVar;gVar=wl.v||0;try{return gAsk1(x,y,quiet,first);}finally{gVar=v;}}if(!twoStep()||gSel[0]==='@'||gSel==='lower')return gPlace(x,y,quiet);return planPut(x,y,!!first,!!first);}
/* turning and colouring also change what you just laid down */
function planSync(t,v,r){if(!pendN())return;let n=0;for(const e of PEND.l)if(e.sn===PEND.sn&&e.t===t){e.v=v;e.r=e.mr?mirR(r):r;n++;}const o=PEND.one;if(o&&o.t===t){o.v=v;o.r=r;n++;}if(n)PEND.rv++;}
/* takes the last tap or line back */
function planBack(){if(!pendN())return false;if(inPend()){pendDrop();SFX.click();return true;}let n=PEND.one?PEND.one.sn:0;for(const e of PEND.l)n=Math.max(n,e.sn);if(PEND.one&&PEND.one.sn===n)PEND.one=null;PEND.l=PEND.l.filter(e=>e.sn!==n);PEND.del=false;PEND.rv++;if(HAND)HAND.n=0;SFX.click();return true;}
/* the eraser works on the plan first */
function planTake(x,y){if(!pendN())return false;if(PEND.one&&pcov(PEND.one,x,y)){PEND.one=null;PEND.rv++;SFX.click();return true;}for(let i=PEND.l.length;i--;)if(pcov(PEND.l[i],x,y)){PEND.l.splice(i,1);PEND.rv++;SFX.click();return true;}return false;}
/* a finger on the large piece drags it */
function planGrab(sx,sy){const t=gTile(sx,sy);if(!PEND.one||PEND.one.t[0]!=='%'&&!pcov(PEND.one,t.x,t.y)){const i=PEND.l.findIndex(e=>e.t!=='lift'&&!e.mr&&!overIt(e)&&pcov(e,t.x,t.y)&&(z=>z.w*z.h>1)(pdim(e)));if(i>=0&&(!PEND.one||!withPlan(()=>pairWhy(PEND.one)))){const e=PEND.l[i],w=pdim(e).w,p=PEND.l.findIndex(q=>q.mr&&q.t===e.t&&q.y===e.y&&q.x===mirX(e.x,e.y,w)),q=PEND.l[p];if(gMir===!!q){PEND.l=PEND.l.filter(z=>z!==e&&z!==q);if(PEND.one)PEND.l.push(PEND.one,...[oneMir(PEND.one)].filter(Boolean));PEND.one=e;PEND.rv++;}}}
  const o=PEND.one;if(!o)return null;if(o.t==='%bridge'||!pcov(o,t.x,t.y))return null;return{ox:t.x-o.x,oy:t.y-o.y};}
function planDrag(g,sx,sy){const o=PEND.one;if(!o)return;const t=gTile(sx,sy),x=t.x-g.ox,y=t.y-g.oy;if(x!==o.x||y!==o.y){o.x=x;o.y=y;PEND.rv++;}}
/* ---------- second step: green or red ---------- */
function planGo(){if(!pendN())return;if(inPend()){INP=false;inPlace();buildHover=null;return;}const s=planState();if(s.lack){shopAdd();return;}
  /* one large piece that does not fit does not hold up the rest: it stays in the plan */if(restOk(s)){const o=PEND.one;PEND.one=null;PEND.rv++;planGo();if(!PEND.l.length){PEND.one=o;PEND.rv++;gSay(`${DECO[o.t].n} is still here. Drag it to a free spot, or tap red.`);if(buildMode)renderGarden();}else{PEND.one=o;PEND.rv++;}return;}if(s.why){SFX.click();toast(s.why);return;}
  const L=[...PEND.l,...(PEND.one?[PEND.one,oneMir(PEND.one)].filter(Boolean):[])],U=gUndo,pt=gTouch;gUndo=[];gTouch=null;pendDrop();let n=0;COMMIT=HUSH=1;
  try{for(const e of L)if(asPlan(e,()=>gPlace(e.x,e.y,!e.sw)))n++;}finally{COMMIT=HUSH=0;gTouch=pt;const D=gUndo;gUndo=U;if(D.length){gUndo.push({fn:()=>{const k=gUndo;gUndo=D;COMMIT=HUSH=1;try{while(gUndo.length)gUndoLast();}finally{COMMIT=HUSH=0;gUndo=k;}}});if(gUndo.length>60)gUndo.shift();}}
  if(n){SFX.place();tone(660,0.1,'triangle',0.05,0,0.05);tone(880,0.14,'triangle',0.05,0,0.13);rumble(0.2,40);}if(n<L.length)toast(n?`${L.length-n} of ${L.length} did not fit any more. You did not pay for ${L.length-n===1?'it':'them'}.`:'That does not fit there any more.');
  pushAllOut();solidsOut(P);if(HAND)HAND.n=0;checkQuests();save();if(buildMode)renderGarden();}
const restOk=s=>!!s.bad&&!!PEND.one&&PEND.one.t[0]!=='%'&&PEND.l.length>0;
function planNo(){if(!pendN())return;pendDrop();tone(260,0.08,'triangle',0.05,-60);if(!buildMode)return;if(scene==='house')renderDrawer();else renderGarden();}
/* leaving with something still waiting: asks once, the second time it is dropped */
function planAsk(){if(!pendN())return false;if(time-PEND.ask<5){pendDrop();return false;}PEND.ask=time;toast('This is not built yet. Tap green to build it. Tap Done again to drop it.');const b=$('#plan');b.classList.remove('nudge');void b.offsetWidth;b.classList.add('nudge');return true;}
/* ---------- the bar with the two buttons ---------- */
let PSEEN=0,PBAR='',PSIDE='top',PLOCK=0,PTOUCH=-9999;
/* a second tap that follows the first at once never counts for green or red */
cv.addEventListener('touchstart',()=>{PTOUCH=performance.now();},{passive:true,capture:true});cv.addEventListener('mousedown',()=>{PTOUCH=performance.now();},true);
const planTapOk=()=>{const t=performance.now();return t-PLOCK>450&&t-PTOUCH>350;};
/* where the last planned piece is on the screen */
function planBox(){let q;if(inPend()){const f=fdim(buildSel,buildRot);q=[buildHover.x,buildHover.y+1,f.w,f.h+1];}else{const e=PEND.one||PEND.l[PEND.l.length-1];if(!e)return null;const d=pdim(e);q=[e.x,e.y-1,d.w,d.h+1];}const x=(q[0]*T-camX)*zoom,y=(q[1]*T-camY)*zoom;return[x,y,x+q[2]*T*zoom,y+q[3]*T*zoom];}
/* it opens on the other side than the place you just tapped */
function planSide(){const L=land(),b=planBox(),low=buildMode?L?64:78:L?100:170;PSIDE=b&&b[1]<low&&b[3]>0&&b[3]<H*0.6?'low':'top';}
function planTick(){if(pendN()&&!inPend()&&!(started&&scene==='island'&&HM===S&&(buildMode||handOn())))pendDrop();if(INP&&!inPend())INP=false;
  const b=$('#plan'),on=pendN()>0&&!paused;if(!on){if(PBAR){PBAR='';b.style.display='none';}return;}if(!PBAR){planSide();PLOCK=performance.now();PSEEN=PEND.rv;}else if(PSEEN!==PEND.rv&&!gTouch){/* it moves out of the way of what you do next */PSEEN=PEND.rv;const o=PSIDE;planSide();if(o!==PSIDE)PLOCK=performance.now();}
  let n,q,why,name,part=false,lack=false;if(inPend()&&RUNP){const l=runGo(),bad=runTiles().length-l.length;n=l.length;name=(n>1?n+' × ':'')+FURN[buildSel].n;q=runNeed(n);why=needWhy(q);}
  else if(inPend()){const f=FURN[buildSel];n=1;name=f.n;q=fStock(buildSel,buildV)?{m:{},g:0}:fNeed(buildSel,buildV);why=!placeOK(buildSel,buildHover.x,buildHover.y,null,buildRot)?'It does not fit there.':fStock(buildSel,buildV)?null:needWhy(q);}
  else{const s=planState();q=s.q;why=s.why;part=restOk(s);lack=s.lack;const e=PEND.one;n=s.l.length;name=e&&!PEND.l.length&&e.t[0]==='%'?e.t==='%bridge'?'Bridge':((PLANS.find(p=>e.t===`%${p[0]}x${p[1]}`)||[])[2]||`Room ${planOf(e.t).w} × ${planOf(e.t).h}`):s.l.every(z=>z.t===s.l[0].t)&&n?(n>1?n+' × ':'')+(s.l[0].t==='lift'?'Raise floor':DECO[s.l[0].t].n):n+' pieces';if(!n)name='Bridge';}
  const L=land(),pos=PSIDE==='top'?buildMode?L?'side up dock':'up dock':L?'walkl up':'up':buildMode?L?'side':'above':L?'walkl':'walk',h=PSIDE!=='top'&&buildMode&&!L?($('#drawer').offsetHeight||190)+8:0,bx=planBox(),thin=PSIDE==='top'&&bx&&bx[1]<(L?66:140)&&bx[3]>0?1:0,k=[name,JSON.stringify(q.m),q.g,why,lack,pos,h,thin].join('|');b.classList.toggle('sized',isRoom(PEND.one));if(k===PBAR)return;
  if(!PBAR){b.innerHTML='';const no=el('button','pno','✕'),t=el('div','ptx'),go=el('button','pgo','✓');no.setAttribute('aria-label','Cancel');go.setAttribute('aria-label','Build it');no.onclick=()=>{audio();if(planTapOk())planNo();};go.onclick=()=>{audio();if(planTapOk())planGo();};const md=el('div','pmid');md.append(t,roomSize());b.append(no,md,go);b.style.display='flex';}
  PBAR=k;b.className=pos+(thin?' thin':'')+(isRoom(PEND.one)?' sized':'');b.style.bottom=h?h+'px':'';b.querySelector('.ptx').innerHTML=`<b>${name}</b><small class="${why?'no':''}">${part?DECO[PEND.one.t].n+' does not fit. Green builds the rest.':lack?'Missing: '+needShort(...lackOf(q))+'<br>📋 keeps it for later':why||needShort(q.m,q.g)||'From what you put away'}</small>`;{const g=b.querySelector('.pgo');g.classList.toggle('off',!!why&&!part&&!lack);g.classList.toggle('list',lack);const t=lack?'📋':'✓';if(g.dataset.t!==t){g.dataset.t=t;g.textContent=t;g.setAttribute('aria-label',lack?'Keep as a shopping list':'Build it');}}}
/* ---------- the preview on the ground ---------- */
function planDraw(){if(inPend()||!pendN()||paused)return;withPlan(()=>{const a0=0.62+0.14*Math.sin(time*5),y=e=>{const d=pdim(e);return(d.g||d.rug?-1e4:0)+e.y+d.h+(d.top?0.5:0);};
  const one=(e,c)=>{const d=pdim(e),X=e.x*T,Y=e.y*T,a=c?0.4:a0;cx.fillStyle=c||'rgba(98,224,120,0.42)';cx.fillRect(X,Y,d.w*T,d.h*T);if(e.t==='lift'){label('⬆️',X+T/2,Y+T*0.7,20);return;}cx.globalAlpha=d.g?a+0.18:a;if(d.g)cx.drawImage(pieceArt(e.t,e.v),X,Y,T,T);else{const o={t:e.t,x:e.x,y:e.y,v:e.v,ghost:1};if(e.r)o.r=e.r;drawDeco(o,a);}cx.globalAlpha=1;};
  for(const e of PEND.l.slice().sort((p,q)=>y(p)-y(q)))one(e);const e=PEND.one;if(!e||gGhost&&gSel===e.t&&gTouch)return;const bad=planState().bad,c=bad?'rgba(230,57,70,0.45)':'';
  if(e.t==='%bridge'){const s=asPlan(e,()=>brSpan(e.x,e.y));for(const [i,j] of s?s.l:[[e.x,e.y]])one({t:'bridge',x:i,y:j,v:e.v,r:s&&s.V?1:0},c);}
  else if(e.t[0]==='%'){const d=planOf(e.t),l=planTiles(e.x,e.y,d.w,d.h).map(q=>({t:q.t,x:q.x,y:q.y,v:DECO[q.t].g?0:e.v,r:0}));for(const q of l.sort((p,q)=>y(p)-y(q)))one(q,c);}else{one(e,c);const m=oneMir(e);if(m)one(m,c);}
  if(bad&&e.t[0]==='%'){if(e.t!=='%bridge'){const d=planOf(e.t);cx.fillStyle='rgba(230,57,70,0.4)';{const u=flatOn()?0:1;cx.fillRect(e.x*T,(e.y-u)*T,d.w*T,(d.h+u)*T);};}for(const [i,j] of planState().tiles){cx.fillStyle='rgba(190,20,40,0.75)';cx.fillRect(i*T,j*T,T,T);label('✕',(i+0.5)*T,(j+0.5)*T+7,20,'#fff','center',900);}}
  if(e.t[0]!=='%'||!bad){const d=pdim(e);cx.strokeStyle=bad?'#ff5d73':'#62e078';cx.lineWidth=PS;if(e.t!=='%bridge')cx.strokeRect(e.x*T+PS/2,e.y*T+PS/2,d.w*T-PS,d.h*T-PS);}});}

/* ---------- a planned room can still be made wider, narrower, deeper or less deep ---------- */
const isRoom=e=>!!e&&e.t[0]==='%'&&e.t!=='%bridge';
function roomGrow(i,j){const e=PEND.one;if(!isRoom(e))return;const d=planOf(e.t),w=clamp(d.w+i,3,30),h=clamp(d.h+j,3,30);if(w===d.w&&h===d.h){gSay(i+j>0?'30 tiles is the most.':'A room needs at least 3 tiles each way.');return;}const same=gSel===e.t;e.t=`%${w}x${h}`;if(same)gSel=e.t;PEND.rv++;tone(420+(i+j)*60,0.05,'triangle',0.04);}
function roomSize(){const r=el('div','psz');for(const [ic,i,j,a] of [['↔',1,0,['Narrower','Wider']],['↕',0,1,['Less deep','Deeper']]]){const g=el('span');[-1,1].forEach((s,n)=>{const b=el('button','',s<0?'−':'+');b.setAttribute('aria-label',a[n]);b.title=a[n];b.onclick=()=>{audio();roomGrow(i*s,j*s);};if(n)g.appendChild(el('i','',ic));g.appendChild(b);});r.appendChild(g);}return r;}
/* ---------- walls, windows and doors: tapped onto what stands or is planned, one colour for all ---------- */
const kitSel=()=>gTool==='room'||!!gSel&&(gSel[0]==='%'?gSel!=='%bridge':isKit({t:gSel}));
let KITC=null;
function kitCol(){if(KITC===null){const o=S.deco.filter(isKit).pop();KITC=o?o.v||0:0;}return KITC;}
/* a piece of wall chosen from the list goes onto the planned room instead of moving it */
/* a lamp goes onto a planned table and a chair onto a planned rug, instead of moving them */
const overIt=e=>gTool==='place'&&!!DECO[gSel]&&!!DECO[e.t]&&play(e.t)!==play(gSel);
function kitTap(x,y){const e=PEND.one;if(e&&overIt(e)){const t=gTile(x,y);return pcov(e,t.x,t.y);}if(!isRoom(e)||gTool!=='place'||!isKit({t:gSel||'hfloor'}))return false;const t=gTile(x,y),d=planOf(e.t),i=t.x-e.x,j=t.y-e.y;return pcov(e,t.x,t.y)&&(!i||!j||i===d.w-1||j===d.h-1);}
/* a row of walls that starts on a window or a door leaves that one as it is */
function swapLine(){if(gSel!=='hwall'||!gTouch||gTouch.sl)return;gTouch.sl=1;const n=PEND.l.length;PEND.l=PEND.l.filter(e=>{if(e.sn!==gTouch.sn||!e.sw||e.t!=='hwall')return true;const o=gObj.get(gk(e.x,e.y));return !isKit(o)||o.t==='hwall';});if(n!==PEND.l.length)PEND.rv++;}
/* every colour and design of a piece as a small picture. Tap one to see it at once */
function looks(btn,id,cur,set,once){const off=SWOFF&&SWOFF.id===id;SWOFF=null;if(off)return;swGone();SFX.click();const b=el('div','swatches');b.id='kitsw';b.dataset.id=id;const wall=isKit({t:id});if(wall)WSEE=time+12;for(let i=0;i<DECO[id].vars;i++){const q=el('button','sw pic'+(i===cur?' on':'')),c=el('canvas');gThumb(c,id,i);q.appendChild(c);const n=wall?WNAM[i]:`${DECO[id].n} ${i+1}`;q.title=n;q.setAttribute('aria-label',n);q.onclick=()=>{audio();SFX.click();if(wall){WSEE=time+12;toast(n);}set(i);for(const k of b.children)k.classList.toggle('on',k===q);if(once)b.remove();};b.appendChild(q);}
  document.body.appendChild(b);const r=btn.getBoundingClientRect(),w=b.offsetWidth,h=b.offsetHeight;b.style.left=clamp(r.left+r.width/2-w/2,6,innerWidth-w-6)+'px';b.style.top=clamp(r.top-h-8>4?r.top-h-8:r.bottom+8,4,Math.max(4,innerHeight-h-4))+'px';b.onwheel=e=>{e.preventDefault();b.scrollLeft+=e.deltaY||e.deltaX;};const o=b.querySelector('.on');if(o)b.scrollLeft=o.offsetLeft-w/2+28;}
function swatches(btn){looks(btn,gSel&&isKit({t:gSel})?gSel:'hwall',gVar,i=>{gVar=KITC=i;planSync(gSel||'',i,gRot);if(PEND.one&&isRoom(PEND.one)&&gTool==='room'){PEND.one.v=i;PEND.rv++;}renderGarden();},true);}
/* new paint on standing walls, with a way back */
function paintWalls(l,v){const old=l.map(o=>o.v||0);if(old.every(q=>q===v))return;const put=f=>{l.forEach((o,i)=>{const q=f(i);if(q)o.v=q;else delete o.v;});houseV=-1;findHouses();};put(()=>v);gUndo.push({fn:()=>put(i=>old[i])});KITC=v;WSEE=time+12;save();}
/* the strip goes with any tap or click beside it, also on OK and Done. SWOFF: the paint button closed it, so it does not open again at once */
let SWOFF=null;
function swGone(){const b=$('#kitsw');if(b)b.remove();return b?b.dataset.id:'';}
for(const ev of ['pointerdown','click'])addEventListener(ev,e=>{const b=$('#kitsw'),down=ev==='pointerdown';if(b&&b.contains(e.target))return;if(b)SWOFF={id:swGone(),down};else if(down||!SWOFF||!SWOFF.down)SWOFF=null;else SWOFF.down=false;},true);
