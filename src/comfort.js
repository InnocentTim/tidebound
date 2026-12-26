/* ================= COMFORT: screen layout, brightness, full screen. Kept per device, not in the save ================= */
const UIP=Object.assign({light:1,btn:1,see:1,hud:1,map:1,pos:{L:{},P:{}},moved:0},store.get('tb_ui',{}));
if(!UIP.pos||!UIP.pos.L||!UIP.pos.P)UIP.pos={L:{},P:{}};
const saveUI=()=>store.set('tb_ui',UIP);
/* light: how much of the darkness stays, the most it may be, and an extra lift for playing in the sun */
const LIGHTS=[{n:'Moody',k:0.85,max:0.7,lift:0},{n:'Bright',k:0.5,max:0.36,lift:0.05},{n:'Sunlight',k:0.18,max:0.12,lift:0.17}];
const LT=()=>LIGHTS[UIP.light]||LIGHTS[1];
const darkOf=d=>Math.min(LT().max,d*LT().k);
/* ---------- the player's own places for buttons, status bar and map. Saved as a share of the screen, one set per orientation ---------- */
const layKey=()=>land()?'L':'P';
function layAt(id){const p=UIP.pos[layKey()][id];return Array.isArray(p)&&isFinite(p[0])&&isFinite(p[1])?{x:clamp(p[0],0,1)*W,y:clamp(p[1],0,1)*H}:null;}
function layButtons(bs){const pd=PAD.on&&!ARR;for(const b of bs){b.r*=pd?0.62:UIP.btn;const p=!pd&&layAt(b.id);if(p){b.x=p.x;b.y=p.y;}if(pd){b.x=W-(W-b.x)*0.7;b.y=H-(H-b.y)*0.7;}b.x=clamp(b.x,b.r+2,W-b.r-2);b.y=clamp(b.y,b.r+2,H-b.r-2);}return bs;}
let ARR=null;/* arranging: {grab,dx,dy} */
const HUDR={x:6,y:6,w:190,h:52},MAPR={x:0,y:0,w:0,h:0};
function arrParts(){return[{id:'hud',...HUDR},...(MAPR.w?[{id:'map',...MAPR}]:[])];}
function startArrange(){closePanel();if(buildMode)endBuild();ARR={};paused=true;joy.id=null;const d=$('#arr');d.innerHTML='';d.style.display='flex';
  const B=(l,f,c)=>{const b=el('button','btn'+(c?' '+c:''),l);b.onclick=()=>{SFX.click();f();saveUI();};d.appendChild(b);};
  d.appendChild(el('span','','Drag any button, the status bar or the map'));
  B('➖ Smaller',()=>{UIP.btn=Math.max(0.7,+(UIP.btn-0.1).toFixed(1));},'ghost');B('➕ Bigger',()=>{UIP.btn=Math.min(1.5,+(UIP.btn+0.1).toFixed(1));},'ghost');
  B('↺ Reset',()=>{UIP.pos[layKey()]={};UIP.btn=1;},'ghost');B('Done',endArrange);updateTopbar();}
function endArrange(){ARR=null;paused=false;$('#arr').style.display='none';saveUI();updateTopbar();}
function arrDown(x,y){const b=buttons().find(b=>Math.hypot(x-b.x,y-b.y)<b.r+8);if(b){Object.assign(ARR,{grab:b.id,dx:b.x-x,dy:b.y-y});return;}
  const p=arrParts().find(p=>x>=p.x-6&&x<=p.x+p.w+6&&y>=p.y-6&&y<=p.y+p.h+6);if(p)Object.assign(ARR,{grab:p.id,dx:p.x-x,dy:p.y-y});}
function arrMove(x,y){if(!ARR.grab)return;UIP.pos[layKey()][ARR.grab]=[clamp((x+ARR.dx)/W,0,1),clamp((y+ARR.dy)/H,0,1)];}
function arrUp(){if(ARR.grab){ARR.grab=null;saveUI();}}
function drawArrange(){cx.save();cx.setLineDash([6,5]);cx.lineWidth=2;cx.strokeStyle='#ffd166';for(const p of arrParts()){rrg(cx,p.x-3,p.y-3,p.w+6,p.h+6,8);cx.stroke();}for(const b of buttons()){cx.beginPath();cx.arc(b.x,b.y,b.r+5,0,7);cx.stroke();}cx.restore();}
/* ---------- full screen ---------- */
const inFull=()=>!!(document.fullscreenElement||document.webkitFullscreenElement);
const canFull=()=>!!(document.fullscreenEnabled||document.webkitFullscreenEnabled);
async function goFull(){const e=document.documentElement;
  if(inFull()){try{await(document.exitFullscreen||document.webkitExitFullscreen).call(document);}catch(q){}return true;}
  try{const f=e.requestFullscreen||e.webkitRequestFullscreen;if(!f)throw 0;await f.call(e,{navigationUI:'hide'});try{await screen.orientation.lock('landscape');}catch(q){}return true;}
  catch(q){return false;}}
/* full screen from the very first tap. If the app refuses, say so once and keep the way around it in the menu */
async function tryFull(){const was=inFull();if(!was&&canFull()&&navigator.userActivation&&!navigator.userActivation.isActive){toast('👆 Phones ask for a real touch here: tap ⛶ on the screen.');return;}const ok=await goFull();if(ok){UIP.nofull=0;UIP.full=was?0:1;}else UIP.nofull=1;saveUI();if(!ok)openFullHelp();updateTopbar();}
const showFull=()=>!inFull()&&!UIP.nofull&&navigator.maxTouchPoints>0;
let firstTap=true,awake=null;
async function onFirstTap(){if(!firstTap||(typeof started!=='undefined'&&!started))return;firstTap=false;keepAwake();if(UIP.full===0||inFull()||!(navigator.maxTouchPoints>0))return;if(!canFull()){UIP.nofull=1;saveUI();updateTopbar();return;}const ok=await goFull();UIP.nofull=ok?0:1;saveUI();updateTopbar();}
document.addEventListener('touchend',()=>setTimeout(onFirstTap,0),{capture:true,passive:true});
/* with a controller nobody touches the screen, so keep it from going dark */
async function keepAwake(){try{if(navigator.wakeLock&&document.visibilityState==='visible')awake=await navigator.wakeLock.request('screen');}catch(q){}}
document.addEventListener('visibilitychange',()=>{if(!firstTap)keepAwake();});
for(const n of ['fullscreenchange','webkitfullscreenchange'])document.addEventListener(n,()=>{setTimeout(resize,60);setTimeout(()=>{resize();if($('#topbar'))updateTopbar();},350);if(panelFn===openMenu||panelFn===openSettings)refresh();});
/* ---------- one short notice at a time, in the free strip at the top, never over the player ---------- */
let toastOn='';
function drawToast(){const t=$('#toast'),s=toastMsg&&!INTRO&&!(FISHING&&FISHING.phase==='reel'&&0)?toastMsg.s:'';
  if(s!==toastOn){toastOn=s;if(s)t.textContent=s;t.classList.toggle('on',!!s);}
  if(!s)return;const L=land();let x0=8,x1=W-8,y=8,full=0;
  if(buildMode){x1=L?W-300:W-8;}
  else if(L){x0=HUDR.y<50&&HUDR.x<W*0.4?HUDR.x+HUDR.w+8:8;x1=W-topW()-4-(MAPR.w&&MAPR.y<60&&MAPR.x>W/2?W-topW()-MAPR.x+4:0);if(fighting)y=68;}
  else y=fighting?136:HUDR.y+HUDR.h+8;
  if(!L&&trackRect&&!fighting&&scene!=='dungeon'&&!buildMode)y=Math.max(y,trackRect.y+trackRect.h+4);
  if(x1-x0<170){x0=8;x1=W-8;y=64;}
  if($('#modal').style.display==='flex'){x0=L?170:8;x1=L?W-120:W-8;x0=8;x1=W-8;
    /* below the panel if there is room, above it, or else over its title: never over a button */
    const q=$('#modal .panel'),r=q&&q.getBoundingClientRect(),h=q&&q.querySelector('.ph'),th=t.offsetHeight||28;if(!r||q.querySelector('.mt'))y=H-th-8;else if(H-r.bottom>=th+8)y=Math.min(H-th-6,r.bottom+8);else if(r.top>=th+8)y=r.top-th-6;else{const a=h?h.getBoundingClientRect():r,c=h&&h.querySelector('.px'),e=c?c.getBoundingClientRect().left:a.right;x0=a.left+6;x1=e-6;y=Math.max(4,a.top+(a.height-th)/2);full=1;}}
  if(PBAR&&buildMode&&PSIDE==='top'&&$('#modal').style.display!=='flex')y=(L?H:H-($('#drawer').offsetHeight||190))-(t.offsetHeight||28)-10;
  else if(PBAR&&PSIDE==='top'){const r=$('#plan').getBoundingClientRect();if(y<r.bottom+4)y=r.bottom+10;}
  const k=[x0,x1,y,full].map(Math.round).join();if(k!==t.dataset.k){t.dataset.k=k;t.style.left=Math.round((x0+x1)/2)+'px';t.style.maxWidth=Math.round(x1-x0)+'px';t.style.minWidth=full?Math.round(x1-x0)+'px':'';t.style.top=Math.round(y)+'px';}}
/* ---------- only the newest open copy of the game may save. An older copy left open in another window used to bring back sold gear ---------- */
const TAB=Math.random().toString(36).slice(2);store.set('tb_live',TAB);let lostTab=false;
function ownSave(){const v=store.get('tb_live',null);if(v===null||v===TAB)return true;if(!lostTab){lostTab=true;setTimeout(openLost,0);}return false;}
function openLost(){openPanel('Open in another window',b=>{note(b,'Tidebound is also open in a newer window or tab. This older one has stopped saving, so your things cannot get mixed up.');const r=el('div','actions'),k=el('button','btn big','Play here instead');k.onclick=()=>location.reload();r.appendChild(k);b.appendChild(r);},openLost);}
addEventListener('storage',e=>{if(e.key==='tb_live')ownSave();});
