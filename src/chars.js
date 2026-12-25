/* ================= CHARACTERS: play, change, delete and bring back. Each one has an own island, bag, gold and quests ================= */
const PLMAX=8,TRASHMS=7*86400000;
let CHED=null;/* the character whose look is being changed on the welcome screen */
/* back to the welcome screen, with the list open */
function toChars(){save();try{sessionStorage.setItem('tb_chars','1');}catch(q){}Promise.race([clPush(),new Promise(r=>setTimeout(r,3000))]).then(()=>location.reload());}
function charsStart(){let on=null;try{on=sessionStorage.getItem('tb_chars');sessionStorage.removeItem('tb_chars');}catch(q){}if(on&&!started)openPlayers();}
function openPlayers(){leaveEdit();openPanel('Characters',b=>{
  for(const e of PLIST.slice().sort((x,y)=>y.at-x.at)){const q=plInfo(e),r=row(b,{icon:'',title:esc(q.n||'Farmer')+(e.sync&&CL.st==='on'?' ☁️':''),sub:`${q.c?CLASSES[q.c].n+' · ':''}level ${q.l} · day ${q.d}<br>${ISLES[q.i].n} · ${ago(e.at)}`,btns:[{l:'Play',f:()=>{plLoad(e.id);closePanel();helloDraw();helloGo();}}]});r.querySelector('.ri').appendChild(facePic(q));
    const t=el('div','chb'),B=(l,f)=>{const k=el('button','btn sm ghost',l);k.onclick=()=>{audio();SFX.click();f();};t.appendChild(k);};B('✏️ Change',()=>editChar(e.id));B('🗑️ Delete',()=>openDelete(e.id));r.querySelector('.rt').appendChild(t);}
  const tr=trashOf();if(tr)row(b,{icon:'↩',title:`${esc(tr.sum.n||'Farmer')} was deleted`,sub:`Level ${tr.sum.l} · ${ago(tr.at)}. Can be brought back for 7 days, on this device.`,btns:[{l:'Bring back',f:()=>{trashBack();refresh();}}]});
  const a=el('div','actions'),n=el('button','btn big','🌱 New character'),full=PLIST.length>=PLMAX;n.disabled=full;n.onclick=()=>{SFX.click();openSignIn();};a.appendChild(n);b.appendChild(a);
  note(b,full?`${PLMAX} characters is the most. Delete one to make room.`:'Every character has an own island, level, bag, gold and quests. Nothing is shared between them.');},openPlayers);}
/* the look and the name, without starting the game */
function editChar(id){const e=PLIST.find(q=>q.id===id);if(!e)return;if(e.cf){toast('Two versions of this island are waiting. Tap Play and choose one first.');return;}CHED={id,back:CUR};plLoad(id);openCharacter(false,'look');}
function editSave(){const e=plNow();if(!CHED||!e||started)return;CHED=null;store.set(e.k,S);e.at=Date.now();e.sum=plSum(S);plStore();clPush();toast('Changed.');helloDraw();openPlayers();}
function leaveEdit(){if(!CHED||started)return;const c=CHED;CHED=null;plLoad(PLIST.some(e=>e.id===c.back)?c.back:c.id);helloDraw();}
/* ---------- deleting: the name has to be typed, and the last one can still be brought back ---------- */
function trashOf(){const t=store.get('tb_trash',null);return t&&t.s&&t.s.v&&t.sum&&Date.now()-t.at<TRASHMS?t:null;}
function trashBack(){const t=trashOf();if(!t||PLIST.length>=PLMAX)return false;const e=plImport(t.s);localStorage.removeItem('tb_trash');if(!started&&!plNow())plLoad(e.id);clPush();SFX.win();toast(`${t.sum.n||'Farmer'} is back.`);return true;}
function openDelete(id){const e=PLIST.find(q=>q.id===id);if(!e)return;const q=plInfo(e),nm=q.n||'Farmer';openPanel('Delete a character',b=>{
  const r=row(b,{icon:'',title:esc(nm),sub:`${q.c?CLASSES[q.c].n+' · ':''}level ${q.l} · day ${q.d}<br>${ISLES[q.i].n}`});r.querySelector('.ri').appendChild(facePic(q));
  note(b,`This deletes the island, the house, gear, gold and everything else of <b>${esc(nm)}</b>${e.sync?', on this device and in your account':''}. Your other characters stay as they are.`);
  b.appendChild(el('div','sh',`Type ${esc(nm)} to go on`));const i=el('input','name');i.maxLength=20;i.autocomplete='off';i.placeholder=nm;i.setAttribute('aria-label','Name of the character');b.appendChild(i);
  const a=el('div','actions'),no=el('button','btn big','Keep it'),go=el('button','btn red','Delete');no.style.flex='1';no.onclick=()=>{SFX.click();goBack();};go.disabled=true;const ok=()=>i.value.trim().toLowerCase()===nm.trim().toLowerCase();i.oninput=()=>{go.disabled=!ok();};i.onkeydown=ev=>ev.stopPropagation();
  go.onclick=()=>{if(!ok()||go.busy)return;go.busy=1;charDelete(id);};a.appendChild(no);a.appendChild(go);b.appendChild(a);note(b,'Deleted by mistake? The last one can be brought back for 7 days, on this device.');},()=>openDelete(id));}
async function charDelete(id){const e=PLIST.find(q=>q.id===id);if(!e)return;const live=started&&id===CUR,s=live?S:plSave(e);if(live)noSave=true;let kept=false;
  if(s){try{localStorage.removeItem('tb_trash');localStorage.setItem('tb_trash',JSON.stringify({at:Date.now(),s,sum:plSum(s)}));kept=true;}catch(q){}}
  if(e.k===plKey0)localStorage.removeItem('tb_bossmem');await plRemove(id);if(live){try{sessionStorage.setItem('tb_chars','1');}catch(q){}location.reload();return;}
  if(!plNow())plLoad(PLIST.length?PLIST.slice().sort((a,b)=>(b.at||0)-(a.at||0))[0].id:null);helloDraw();toast(kept?'Deleted. You can still bring it back for 7 days.':'Deleted.');NAV=[];if(PLIST.length)openPlayers();else closePanel();}
