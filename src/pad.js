/* ================= CONTROLLER: a wireless or wired gamepad plays the whole game, menus and building included ================= */
const PB=['a','b','x','y','lb','rb','lt','rt','back','start','l3','r3','up','down','left','right'];/* standard order */
const PLAB={xbox:{a:'A',b:'B',x:'X',y:'Y',lb:'LB',rb:'RB',lt:'LT',rt:'RT',back:'⧉',start:'☰'},ps:{a:'✕',b:'○',x:'□',y:'△',lb:'L1',rb:'R1',lt:'L2',rt:'R2',back:'Share',start:'Options'},nin:{a:'B',b:'A',x:'Y',y:'X',lb:'L',rb:'R',lt:'ZL',rt:'ZR',back:'−',start:'+'}};
const PAD={on:false,id:'',err:'',seen:false,gp:null,mx:0,my:0,lx:0,ly:0,rx:0,ry:0,now:{},was:{},kd:{},raw:[],ctx:'',navT:0,navD:'',f:null,fi:0,fk:'',ft:'',zone:'field',cur:{x:0,y:0},curT:0,drag:0,cap:null,lastRaw:-1,inT:-9,kb:0};
const PF=()=>UIP.pad||(UIP.pad={});/* {map:{a:3},swap:1,rum:0} */
const padKind=()=>/nintendo|switch|pro controller|joy-?con|057e/i.test(PAD.id)?'nin':/dualshock|dualsense|playstation|054c|^wireless controller/i.test(PAD.id)?'ps':'xbox';
const pg=k=>(PLAB[padKind()][padSwap(k)]||k.toUpperCase());
const padSwap=k=>PF().swap&&(k==='a'||k==='b')?(k==='a'?'b':'a'):k;
const padIdx=k=>{const m=PF().map;k=padSwap(k);return m&&m[k]!==undefined?m[k]:PB.indexOf(k);};
/* ---------- reading: the browser's gamepad list first, key presses for phones that turn a controller into a keyboard ---------- */
function padFind(){let l;try{l=navigator.getGamepads?navigator.getGamepads():null;PAD.err=l?'':'none';}catch(e){PAD.err='blocked';return null;}if(!l)return null;
  let best=null;for(const g of l){if(!g||!g.connected)continue;if(!best||(g.mapping==='standard')>(best.mapping==='standard')||(g.mapping===best.mapping&&g.timestamp>best.timestamp))best=g;}return best;}
const dz=v=>{const a=Math.abs(v||0);return a<0.22?0:Math.sign(v)*Math.min(1,(a-0.22)/0.7);};
function padRead(){const g=padFind(),N={};PAD.gp=g;let raw=[];if(g){PAD.seen=true;PAD.id=g.id||'Controller';raw=g.buttons.map(b=>!!b&&(b.pressed||b.value>0.45));
    PAD.lx=dz(g.axes[0]);PAD.ly=dz(g.axes[1]);PAD.rx=dz(g.axes[2]);PAD.ry=dz(g.axes[3]);
    if(g.mapping!=='standard'&&g.axes.length>9){const h=g.axes[9];if(h>=-1.05&&h<=1.05){const k=Math.round((h+1)*3.5);if(k<=7){N.up=k===7||k<=1;N.right=k>=1&&k<=3;N.down=k>=3&&k<=5;N.left=k>=5&&k<=7;}}}
  }else{PAD.lx=PAD.ly=PAD.rx=PAD.ry=0;}
  for(const k of PB)N[k]=!!(N[k]||raw[padIdx(k)]||PAD.kd[k]);
  const fresh=raw.findIndex((v,i)=>v&&!PAD.raw[i]);PAD.raw=raw;if(fresh>=0)PAD.lastRaw=fresh;
  PAD.was=PAD.now;PAD.now=N;return fresh;}
const pdn=k=>PAD.now[k]&&!PAD.was[k],pup=k=>!PAD.now[k]&&PAD.was[k];
const GKEY={a:'a',b:'b',x:'x',y:'y',left1:'lb',l1:'lb',right1:'rb',r1:'rb',left2:'lt',l2:'lt',right2:'rt',r2:'rt',select:'back',start:'start',thumbl:'l3',thumbleft:'l3',thumbr:'r3',thumbright:'r3','1':'a','2':'b','3':'x','4':'y'};
function padKey(e,down){const m=/^(?:Game|Browser)?(?:pad)?Button_?(.+)$/i.exec(e.code||'')||/^Game(?:pad)?Button_?(.+)$/i.exec(e.key||'');const k=m&&GKEY[m[1].toLowerCase()];if(!k)return false;PAD.kd[k]=down;PAD.kb=1;PAD.seen=true;if(!PAD.id)PAD.id='Controller';e.preventDefault();return true;}
function rumble(p,ms){const g=PAD.gp;if(!PAD.on||!g||PF().rum===0)return;try{const v=g.vibrationActuator;if(v&&v.playEffect)v.playEffect('dual-rumble',{duration:ms,strongMagnitude:p,weakMagnitude:p*0.7}).catch(()=>{});}catch(q){}}
addEventListener('gamepadconnected',()=>{const g=padFind();if(g&&!PAD.seen){PAD.id=g.id;PAD.seen=true;}toast(`🎮 Controller connected. ${pg('start')} opens the menu.`);});
addEventListener('gamepaddisconnected',()=>{if(padFind())return;padOff();PAD.seen=false;if(started&&!paused&&!dead&&scene==='dungeon'&&!CO.room)openPanel('Controller lost',b=>{note(b,'The controller stopped answering, so the game is paused. Wake it up, or tap ✕ and play with your thumbs.');});else toast('🎮 Controller disconnected.');});
/* touching the screen brings the touch layout back */
function padOff(){if(!PAD.on)return;PAD.on=false;PAD.mx=PAD.my=0;delete HELD.pad;if(PAD.drag)padUp();padMark(null);document.body.classList.remove('pad');updateTopbar();}
function padOn(){PAD.inT=time;if(PAD.on)return;PAD.on=true;PAD.cur={x:W*0.42,y:H*0.5};document.body.classList.add('pad');updateTopbar();}
addEventListener('touchstart',padOff,{capture:true,passive:true});

/* ---------- moving through menus ---------- */
const vis=q=>{const e=$(q);return e&&getComputedStyle(e).display!=='none'?e:null;};
const padBoxAll=()=>vis('#death')||vis('#modal')||vis('#talk')||(!started?vis('#hello'):null);
const padBox=()=>padBoxAll()||vis('#arr')||vis('#drawer');
function padList(box){if(!box||box.querySelector('.work'))return[];return[...box.querySelectorAll('button,textarea,input,.cell,.sk,.fcard,.isle,.sw,.slot,.tile')].filter(e=>!e.disabled&&!e.classList.contains('px')&&(e.onclick||/^(TEXTAREA|INPUT)$/.test(e.tagName))&&e.offsetWidth>0);}
const padName=e=>e.className.split(' ')[0]+'|'+e.textContent.replace(/[\d:.,]+/g,'').slice(0,40);
function padMark(e){if(PAD.f&&PAD.f!==e)PAD.f.classList.remove('pf');PAD.f=e;if(e)e.classList.add('pf');}
function padFocus(e,l){padMark(e);PAD.fi=l.indexOf(e);PAD.fk=padName(e);const b=padBox(),t=b&&b.querySelector('.pt');PAD.ft=t?t.textContent:'';e.scrollIntoView({block:'nearest',inline:'nearest'});}
/* a panel is rebuilt after every tap, so find the same button again */
function padKeep(box){const l=padList(box);if(!l.length){padMark(null);return l;}const t=box.querySelector('.pt'),nm=t?t.textContent:'';if(PAD.f&&l.includes(PAD.f)&&PAD.f.isConnected){PAD.f.classList.add('pf');return l;}
  let e=null;if(PAD.fk&&nm===PAD.ft){const same=l.filter(q=>padName(q)===PAD.fk);e=same.sort((p,q)=>Math.abs(l.indexOf(p)-PAD.fi)-Math.abs(l.indexOf(q)-PAD.fi))[0]||l[Math.min(PAD.fi,l.length-1)];}
  if(!e)e=l.find(q=>!q.classList.contains('tab')&&!q.classList.contains('mt')&&!/^(TEXTAREA|INPUT)$/.test(q.tagName))||l[0];padFocus(e,l);return l;}
function padNav(d,box){const l=padKeep(box);if(!l.length)return;const a=PAD.f.getBoundingClientRect(),ax=a.left+a.width/2,ay=a.top+a.height/2;let best=null,bs=1e9;
  for(const e of l){if(e===PAD.f||e.contains(PAD.f)&&d!=='up'&&d!=='left'||PAD.f.contains(e)&&(d==='up'||d==='left'))continue;const r=e.getBoundingClientRect();let m,o;
    if(d==='up'){m=(PAD.f.contains(e)?-1:a.top-r.bottom);if(e.contains(PAD.f))m=0;}else if(d==='down')m=PAD.f.contains(e)?0:r.top-a.bottom;else if(d==='left')m=e.contains(PAD.f)?0:a.left-r.right;else m=PAD.f.contains(e)?0:r.left-a.right;if(m<-6)continue;
    if(d==='up'||d==='down')o=Math.max(0,r.left-a.right+1,a.left-r.right+1)*2+Math.abs(r.left+r.width/2-ax)*0.12;else o=Math.max(0,r.top-a.bottom+1,a.top-r.bottom+1)*(3)+Math.abs(r.top+r.height/2-ay)*0.3;
    if((d==='left'||d==='right')&&(o>240||e.classList.contains('tab')&&!PAD.f.classList.contains('tab')))continue;const lap=r.top<a.bottom-3&&r.bottom>a.top+3,s=Math.max(0,m)+o+((d==='left'||d==='right')&&!lap?600:0);if(s<bs){bs=s;best=e;}}
  const pb=box.querySelector('.pb')||box;
  if(best){const r=best.getBoundingClientRect(),v=pb.getBoundingClientRect(),far=d==='down'?r.top-v.bottom:d==='up'?v.top-r.bottom:0;if(far>v.height*0.5){pb.scrollTop+=(d==='down'?1:-1)*v.height*0.55;return;}padFocus(best,l);tone(520,0.03,'square',0.02);}
  else if(d==='down')pb.scrollTop+=90;else if(d==='up')pb.scrollTop-=90;}
function padTabs(d,box){const bars=[...box.querySelectorAll('.tabs')];if(!bars.length)return;const l=[...bars[0].querySelectorAll('.tab')],i=l.findIndex(t=>t.classList.contains('on')),n=l[(i+d+l.length)%l.length];if(!n)return;PAD.fk='';padMark(null);n.click();const b2=padBox();if(b2){const t=b2.querySelector('.tab.on');if(t)t.scrollIntoView({block:'nearest',inline:'center'});}}
function padClick(){const e=PAD.f;if(!e||!e.isConnected||e.disabled)return;if(/^(TEXTAREA|INPUT)$/.test(e.tagName)){e.focus();return;}PAD.fk=padName(e);e.click();}
function padBack(){if(vis('#modal')){if(PAD.cap){PAD.cap=null;refresh();return;}SFX.click();const m=$('#modal .px');if(m)m.click();else closePanel();}}
/* one step at once, then repeating while held */
function padDir(dt,stick){let d='';const N=PAD.now;if(N.up)d='up';else if(N.down)d='down';else if(N.left)d='left';else if(N.right)d='right';else if(stick&&Math.hypot(PAD.lx,PAD.ly)>0.45)d=Math.abs(PAD.lx)>Math.abs(PAD.ly)?(PAD.lx<0?'left':'right'):(PAD.ly<0?'up':'down');
  if(!d){PAD.navD='';return'';}if(d!==PAD.navD){PAD.navD=d;PAD.navT=0.36;return d;}PAD.navT-=dt;if(PAD.navT<=0){PAD.navT=0.11;return d;}return'';}

/* ---------- a pointer for placing things and for anything on the screen itself ---------- */
function padArea(){const d=vis('#drawer');let x1=W-6,y1=H-6;if(d){const r=d.getBoundingClientRect();if(r.width<W*0.9)x1=r.left-6;else y1=r.top-6;}return{x0:6,y0:6,x1,y1};}
function padDown(){const c=PAD.cur;PAD.drag=1;if(ARR)arrDown(c.x,c.y);else if(scene==='island'){PAD.pt=gPaint;gPaint=true;gDown(c.x,c.y);}else{buildDown(c.x,c.y);}}
function padMoveTo(){const c=PAD.cur;if(ARR){if(PAD.drag)arrMove(c.x,c.y);}else if(scene==='island'){if(PAD.drag)gMove(c.x,c.y);else if(gTool==='place'&&gSel)gGhost=gAnchor(gTile(c.x,c.y));}else if(PAD.drag)buildMove(c.x,c.y);else if(buildSel&&!inPend())buildHover=hoverAt(tileAt(c.x,c.y));}
function padUp(){PAD.drag=0;const c=PAD.cur;if(ARR)arrUp();else if(!buildMode)return;else if(scene==='island'){gUp();if(PAD.pt!==undefined)gPaint=PAD.pt;delete PAD.pt;}else buildUp(c.x,c.y);}
function padPointer(dt,sx,sy){const c=PAD.cur,A=padArea(),v=(PAD.now.lt||PAD.now.rt?170:420)*dt;c.x+=sx*v;c.y+=sy*v;let ox=0,oy=0;if(c.x<A.x0){ox=c.x-A.x0;c.x=A.x0;}if(c.x>A.x1){ox=c.x-A.x1;c.x=A.x1;}if(c.y<A.y0){oy=c.y-A.y0;c.y=A.y0;}if(c.y>A.y1){oy=c.y-A.y1;c.y=A.y1;}return[ox,oy];}
const btnBy=(t)=>[...document.querySelectorAll('#drawer .btn')].find(b=>b.textContent.includes(t));
function padBuild(dt){const isl=scene==='island',arr=!!ARR,box=arr?vis('#arr'):vis('#drawer');
  const d=padDir(dt,false);if(d){if(PAD.zone!=='list'){PAD.zone='list';if(PAD.drag)padUp();padKeep(box);}else padNav(d,box);}
  if((PAD.lx||PAD.ly)&&PAD.zone!=='field'){PAD.zone='field';padMark(null);}
  if(PAD.zone==='list'&&!d)padKeep(box);
  const [ox,oy]=padPointer(dt,PAD.lx,PAD.ly);
  if(isl&&!arr&&gCam){const px=PAD.rx*460*dt+ox*0.9,py=PAD.ry*460*dt+oy*0.9;if(px||py){gCam.x=clamp(gCam.x+px/zoom,0,island.w);gCam.y=clamp(gCam.y+py/zoom,0,island.h);}}
  if(PAD.zone==='field'||PAD.drag)padMoveTo();
  if(pdn('a')){if(PAD.zone==='list'){const e=PAD.f,pick=e&&(e.classList.contains('fcard'));padClick();if(pick&&(isl?gTool==='place':buildSel)){PAD.zone='field';padMark(null);}}else padDown();}
  if(pup('a')&&PAD.drag)padUp();
  if(arr){if(pdn('b')||pdn('start'))endArrange();return;}
  if(pdn('x')){const b=btnBy('↻');if(b&&!b.disabled)b.click();}if(pdn('l3')&&isl){const b=btnBy('🎨');if(b&&!b.disabled)b.click();}
  if(pdn('y')&&isl){if(gTool==='erase'){gTool='pan';gSel=null;}else{gTool='erase';gSel=null;toast(`${pg('a')} picks things up. You get the full price back.`);}gGhost=null;SFX.click();PAD.zone='field';padMark(null);renderGarden();}
  if(pdn('back')&&isl){gUndoLast();renderGarden();}if(pdn('r3')&&isl){const b=btnBy('🔍')||btnBy('🔎');if(b)b.click();}
  if(pdn('lb'))padTabs(-1,box);if(pdn('rb'))padTabs(1,box);
  if(pendN()){if(pdn('start')){planGo();return;}if(pdn('b')){planNo();return;}}
  if(pdn('b')){SFX.click();if(isl&&(gSel||gPick||gTool!=='pan')){gTool='pan';gSel=null;gPick=null;gGhost=null;renderGarden();}else if(!isl&&buildSel){buildSel=null;buildHover=null;renderDrawer();}else endBuild();}
  if(pdn('start'))endBuild();}

/* ---------- what every button does while you walk around ---------- */
function padKeys(){const m={act:'a',eat:'lb'};if(ARR)return m;if(scene==='dungeon')Object.assign(m,{prim:'x',mob:'b',sec:'y',spell:'rb',swap:'lt'});else if(handOn())return{act:'a','h:off':'b','h:turn':'y','h:col':'x','h:undo':'lt'};else if(scene==='island'){Object.assign(m,{build:'y',seed:'x'});iskButtons(()=>({x:0,y:0}),1).forEach((b,i)=>m[b.id]=['rb','rt','lt'][i]);}return m;}
function padWorld(dt){const N=PAD.now,dx=(N.right?1:0)-(N.left?1:0),dy=(N.down?1:0)-(N.up?1:0);PAD.mx=dx||dy?dx/Math.hypot(dx,dy):PAD.lx;PAD.my=dx||dy?dy/Math.hypot(dx,dy):PAD.ly;
  if(PAD.rx||PAD.ry){if(!(PAD.curT>time))PAD.cur={x:W/2,y:H/2};PAD.curT=time+2.5;padPointer(dt,PAD.rx,PAD.ry);}
  if(pdn('r3')&&PAD.curT>time){const c=PAD.cur,b=btnAt(c.x,c.y);if(b)press(b.id);else if(!mapTap(c.x,c.y)&&inTracker(c.x,c.y)){trackGo(c.y);}return;}
  if(pendN()){if(pdn('start')){planGo();return;}if(pdn('b')){planNo();return;}}
  if(pdn('start')){SFX.click();openMenu();return;}if(pdn('back')){SFX.click();openBag();return;}if(pdn('l3')){if(bombHere()&&bombId()){press('bomb');return;}SFX.click();openJournal();return;}
  if(scene==='house'&&pdn('y')){startBuild();return;}
  if(handOn()){if(pdn('rb'))handNext(1);if(pdn('lb'))handNext(-1);}
  const m=padKeys(),have=new Set(rawButtons().map(b=>b.id));
  if(scene==='dungeon'){if(N.x||N.rt)HELD.pad='prim';else delete HELD.pad;if(pdn('rt')){press('prim');}}
  for(const id in m)if(pdn(m[id])&&(have.has(id)||id==='act'||id==='eat')){press(id);if(paused||buildMode||FISHING||EYE)return;}}
function padTick(dt){const fresh=padRead();const N=PAD.now;let any=Math.hypot(PAD.lx,PAD.ly)>0.3||Math.hypot(PAD.rx,PAD.ry)>0.3;for(const k of PB)if(N[k])any=true;if(any)padOn();
  if(PAD.cap&&fresh>=0&&time>PAD.cap.t){const m=PF().map||(PF().map={}),k=PAD.cap.k,old=padIdxRaw(k),o=PB.slice(0,10).find(q=>q!==k&&padIdxRaw(q)===fresh);m[k]=fresh;if(o)m[o]=old;PAD.cap=null;saveUI();SFX.ready();refresh();PAD.was=PAD.now;for(const q of PB)PAD.was[q]=true;return;}
  if(PAD.cap)return;
  if(!PAD.on)return;
  const box=padBoxAll(),ctx=box?'menu':buildMode||ARR?'build':FISHING?'fish':EYE?'eye':dead?'dead':'world';
  if(ctx!==PAD.ctx){PAD.mx=PAD.my=0;delete HELD.pad;if(PAD.ctx==='menu'){padMark(null);}if(ctx==='build'){PAD.zone=ARR?'field':'list';PAD.cur={x:W*0.35,y:H*0.45};PAD.fk='';}if(ctx==='menu')PAD.navT=0.36;PAD.ctx=ctx;padHint();}
  if(ctx==='menu'){if(DANCE&&DANCE.on){for(const [k,i] of [['left',0],['down',1],['up',2],['right',3],['x',0],['a',1],['y',2],['b',3]])if(pdn(k))danceHit(i);return;}const l=padKeep(box),d=padDir(dt,true);if(d)padNav(d,box);const pb=box.querySelector('.pb');if(pb&&PAD.ry)pb.scrollTop+=PAD.ry*620*dt;
    if(pdn('a')){tipHide();padClick();}else if(pdn('y'))tipPad();else if(pdn('b')||pdn('start')){if(TIP.id)tipHide();else padBack();}else if(pdn('lb'))padTabs(-1,box);else if(pdn('rb'))padTabs(1,box);else if(pdn('lt'))menuTurn(-1);else if(pdn('rt'))menuTurn(1);}
  else if(ctx==='build')padBuild(dt);
  else if(ctx==='fish'){if(pdn('b')){fishStop();return;}for(const k of ['a','x','rt']){if(pdn(k))fishPress(true);if(pup(k))fishPress(false);}}
  else if(ctx==='eye'){if(['a','b','x','y','start'].some(pdn))endEye();}
  else if(ctx==='world'&&!sleepFade)padWorld(dt);}
const padIdxRaw=k=>{const m=PF().map;return m&&m[k]!==undefined?m[k]:PB.indexOf(k);};
/* browsers only allow sound and full screen after a real touch */
function padSoundTip(){setTimeout(()=>{if((AC&&AC.state!=='running')||(UIP.full!==0&&canFull()&&!inFull()&&!UIP.nofull))toast('👆 Touch the screen once for sound and full screen.');},900);}

/* ---------- drawing ---------- */
function padHint(){const h=$('#padhint');if(!h)return;const c=PAD.on?PAD.ctx:'';const G=(k,t)=>`<b>${pg(k)}</b> ${t}`;
  h.innerHTML=c==='menu'&&!vis('#death')?[G('a','Choose'),G('b','Back'),G('y','What is it'),$('#modal .tabs')?`<b>${pg('lb')}</b><b>${pg('rb')}</b> Tabs`:'',$('#modal .mst')?`<b>${pg('lt')}</b><b>${pg('rt')}</b> Pages`:'','<b>R</b> Scroll'].filter(Boolean).join(' &nbsp; '):c==='build'?(ARR?[G('a','Hold and drag'),'<b>✚</b> Buttons',G('b','Done')]:scene==='island'?['<b>✚</b> List',G('a','Place, hold to drag'),G('x','Turn'),G('l3','Colour'),G('y','Pick up'),G('back','Undo'),'<b>R</b> View',G('b','Back')]:['<b>✚</b> List',G('a','Place or lift'),G('x','Turn'),G('b','Back')]).join(' &nbsp; '):'';h.style.display=h.innerHTML?'block':'none';}
function padGlyph(x,y,t,r){cx.font=`900 ${Math.round(r*1.05)}px system-ui`;const w=Math.max(r*2,cx.measureText(t).width+r*0.9);rrg(cx,x-w/2,y-r,w,r*2,r);cx.fillStyle='rgba(20,14,8,0.92)';cx.fill();cx.strokeStyle='#ffe9a8';cx.lineWidth=1.5;cx.stroke();label(t,x,y+r*0.38,Math.round(r*1.05),'#ffe9a8','center',900);}
function drawPad(){if(!PAD.on||!started||dead)return;
  if(!paused&&!buildMode&&!FISHING&&!EYE){const m=padKeys();for(const b of buttons())if(m[b.id])padGlyph(b.x,b.y-b.r-3,pg(m[b.id]),8.5);}
  if((PAD.ctx==='build'&&(PAD.zone==='field'||PAD.drag))||(PAD.ctx==='world'&&PAD.curT>time)){const c=PAD.cur;cx.save();cx.lineWidth=5;cx.strokeStyle='rgba(20,14,8,0.85)';cx.fillStyle='#ffd166';for(let k=0;k<2;k++){cx.beginPath();cx.arc(c.x,c.y,PAD.drag?7:10,0,7);cx.stroke();cx.beginPath();for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){cx.moveTo(c.x+a*14,c.y+b*14);cx.lineTo(c.x+a*20,c.y+b*20);}cx.stroke();cx.lineWidth=2.5;cx.strokeStyle='#ffd166';}circle(c.x,c.y,2.5,'#ffd166');cx.restore();if(PAD.ctx==='world')padGlyph(c.x,c.y+31,'R3',8);}}

/* ---------- its own page in Settings ---------- */
const PADNAMES={a:'Act, choose',b:'Dash or teleport, back',x:'Main attack, seeds',y:'Second skill, build',lb:'Eat, tab left',rb:'Third skill, tab right',lt:'Swap setup, island skill',rt:'Main attack, island skill',back:'Bag, undo',start:'Menu'};
const padState=()=>PAD.gp||PAD.kb?`✅ ${esc((PAD.id||'Controller').replace(/\s*\(.*$/,'').slice(0,40)||'Controller')} is connected`:PAD.err==='blocked'?'This window does not let games read a controller. Open the game in Chrome instead.':PAD.err==='none'?'This app has no controller support. Open the game in Chrome instead.':'None seen yet';
function openPad(){openPanel('Controller',b=>{const r=row(b,{icon:'🎮',title:`<span id="padst">${padState()}</span>`,sub:'<span id="padlast">Press any button on the controller to test it.</span>'});
  if(!(PAD.gp||PAD.kb))note(b,'<b>1.</b> Put the controller in pairing mode and pair it under Bluetooth in your phone\'s settings.<br><b>2.</b> Come back here and press any button on it.<br>Paired, but nothing happens? Then the app keeps the controller for itself. Open the game in Chrome, see <b>Full screen</b> in the menu for how.');
  b.appendChild(el('div','sh','Buttons'));note(b,`Left stick or ✚ walks, right stick moves a pointer and scrolls menus. Hold <b>${pg('x')}</b> or <b>${pg('rt')}</b> to keep attacking.`);
  const l=el('div','padmap');for(const k in PADNAMES){const q=el('button','pk'+(PAD.cap&&PAD.cap.k===k?' on':''),`<b>${PAD.cap&&PAD.cap.k===k?'press…':PLAB[padKind()][k]}</b><small>${PADNAMES[padSwap(k)]}</small>`);q.onclick=()=>{if(!PAD.gp){toast('Connect a controller first.');return;}PAD.cap={k,t:time+0.25};refresh();};l.appendChild(q);}b.appendChild(l);
  note(b,'Does a button do the wrong thing? Choose it here and press the one you want.');
  const T=(t,on,f)=>{const q=el('button','chip'+(on?' on':''),t);q.onclick=()=>{SFX.click();f();saveUI();refresh();};c.appendChild(q);},c=el('div','chips');T(`Swap ${PLAB[padKind()].a} and ${PLAB[padKind()].b}`,!!PF().swap,()=>PF().swap=PF().swap?0:1);T('Vibration',PF().rum!==0,()=>PF().rum=PF().rum===0?1:0);T('↺ Reset buttons',false,()=>{UIP.pad={};});b.appendChild(c);
},openPad);}
setInterval(()=>{const a=$('#padst');if(!a)return;const s=padState();if(a.dataset.s===undefined)a.dataset.s=s;else if(a.dataset.s!==s&&!PAD.cap){refresh();return;}const q=$('#padlast');if(q&&PAD.lastRaw>=0){const k=PB.find(k=>padIdxRaw(k)===PAD.lastRaw);q.textContent=`Last button: ${k?PLAB[padKind()][k]||k:'number '+PAD.lastRaw}`;}},250);
