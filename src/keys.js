/* ================= KEYS: everything by keyboard and mouse, and the same for a controller ================= */
const KBD={on:false,x:0,y:0,aim:-9},ISKEY=['r','z','c'];
const KEYOF={act:'E',eat:'Q',prim:'J',sec:'L',mob:'K',spell:'F',swap:'X',bomb:'G',build:'H',seed:'T',ilook:'V','h:off':'Esc','h:turn':'R','h:col':'C','h:undo':'Z'};
const keyOf=id=>KEYOF[id]||(i=>i<0?'':(ISKEY[i]||'').toUpperCase())(iskIds().indexOf(id));
const iskIds=()=>scene==='island'?iskButtons(()=>({x:0,y:0}),1).map(b=>b.id).filter(i=>i!=='ilook'):[];
addEventListener('keydown',()=>{KBD.on=true;},true);addEventListener('touchstart',()=>{KBD.on=false;},{capture:true,passive:true});
addEventListener('mousemove',e=>{KBD.x=e.clientX;KBD.y=e.clientY;},true);
/* the letter of each round button, while you play with a keyboard */
function drawKeys(){if(!KBD.on||PAD.on||!started||dead||paused||buildMode||FISHING||EYE||ARR)return;for(const b of buttons()){const k=keyOf(b.id);if(k)padGlyph(b.x,b.y-b.r-3,k,8.5);}}
/* keys outside of menus that had no key yet */
function worldKey(k){const has=id=>rawButtons().some(b=>b.id===id);
  if(k==='shift'){if(scene==='dungeon')press('mob');return true;}if(k==='i'){openBag();return true;}if(k==='o'){SFX.click();openJournal();return true;}if(k==='p'){SFX.click();openPlan();return true;}
  if(k==='h'){if(scene==='house')startBuild();else if(has('build'))press('build');return true;}if(k==='t'&&has('seed')){press('seed');return true;}if(k==='9'){barPick(BAR.l[8]);return true;}
  const i=ISKEY.indexOf(k),l=i<0?[]:iskIds();if(l[i]){press(l[i]);return true;}return false;}
function menuPage(n){const l=[...document.querySelectorAll('#modal .mt')];if(!l[n])return false;padMark(null);PAD.fk='';l[n].click();return true;}
function menuTurn(d){const l=[...document.querySelectorAll('#modal .mt')],i=l.findIndex(q=>q.classList.contains('on'));return l.length?menuPage((i+d+l.length)%l.length):false;}
/* keys inside of menus: 1 to 8 for the pages, Q and E for the tabs, B closes the bag */
function pageKey(e,k,box){if(e.repeat||e.ctrlKey||e.metaKey||e.altKey||DANCE&&DANCE.on||!vis('#modal'))return false;
  if(PIA.open&&k>='1'&&k<='8'){const q=box.querySelectorAll('.pkey')[+k-1];if(q)q.click();return true;}
  if(k>='1'&&k<='8')return menuPage(+k-1);if(k==='q'||k==='e'){padTabs(k==='q'?-1:1,box);return true;}
  if(k==='backspace'){e.preventDefault();padBack();return true;}if((k==='b'||k==='i')&&NOWP&&NOWP.key==='Bag'){SFX.click();closePanel();return true;}return false;}
/* the mouse in a fight: left attacks, right is the second attack, and you look where the mouse is */
function mouseFight(e){if(scene!=='dungeon'||paused||dead||P.hp<=0||handOn())return false;KBD.x=e.clientX;KBD.y=e.clientY;const id=e.button===2?'sec':e.button===1?'mob':'prim';if(!slotSkill(id))return true;KBD.aim=time;HELD.mouse=id;press(id);return true;}
function mouseFace(){if(!HELD.mouse&&time-KBD.aim>0.15||PAD.on||!(KBD.aim>-9))return false;const w=screenToWorld(KBD.x,KBD.y),a=Math.atan2(w.y-(P.y-8),w.x-P.x);let best=null,bd=0.32;
  for(const t of targets()){if(t.node||dist(P,t)>420||!los(P,t))continue;const d=Math.abs(Math.atan2(Math.sin(Math.atan2(t.y-(P.y-8),t.x-P.x)-a),Math.cos(Math.atan2(t.y-(P.y-8),t.x-P.x)-a)));if(d<bd){bd=d;best=t;}}
  const b=best?Math.atan2(best.y-P.y,best.x-P.x):a;P.fx=Math.cos(b);P.fy=Math.sin(b);return true;}
