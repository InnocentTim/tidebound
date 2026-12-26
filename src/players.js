/* ================= PLAYERS: who plays here, and where each island is kept =================
   Every player has an own save on this device. Somebody who is signed in to Claude, and may write in this artifact,
   also gets a private copy in their account, so the island follows them to another device. There is no password of our own. */
const plKey0='tb2_save',newId=()=>'p'+Date.now().toString(36)+Math.random().toString(36).slice(2,7);
let PLIST=store.get('tb_players',null),CUR=store.get('tb_cur',null);
if(!Array.isArray(PLIST)){PLIST=[];const old=store.get(plKey0,null);
  /* the island from before there were players: it stays under its own key, and a spare copy is put beside it once */
  if(old){PLIST.push({id:newId(),k:plKey0,at:Date.now(),sync:0});if(!localStorage.getItem('tb2_before118'))store.set('tb2_before118',old);store.set('tb_players',PLIST);}}
PLIST=PLIST.filter(e=>e&&typeof e.id==='string'&&/^p[a-z0-9]{5,30}$/.test(e.id)&&typeof e.k==='string');
if(!PLIST.some(e=>e.id===CUR))CUR=PLIST.length?PLIST.slice().sort((a,b)=>(b.at||0)-(a.at||0))[0].id:null;
const plNow=()=>PLIST.find(e=>e.id===CUR)||null;
let SKEY=plNow()?plNow().k:plKey0;
/* another version that still waits for a choice is not written into the list */
function plStore(){store.set('tb_players',PLIST.map(e=>{const{cf,...q}=e;return q;}));store.set('tb_cur',CUR);}
const plSum=s=>({n:cleanName(s.name),c:CLASSES[s.cls]?s.cls:null,l:Math.round(+s.level||1),i:ISLES[s.isle]?s.isle:'meadow',d:Math.round(+s.day||1),lk:cleanLook(s.look),ar:ARMORS[s.armor]?s.armor:'straw'});
/* called by every save */
function plTouch(){const e=plNow();if(!e)return;e.at=Date.now();Object.assign(e,{sum:plSum(S)});plStore();}
/* a new island gets the old key when it is free, so a first save looks the same as it always did */
function plCreate(){if(plNow())return plNow();const e={id:newId(),k:localStorage.getItem(SKEY)?'tb2_save_'+Date.now().toString(36):SKEY,at:Date.now(),sync:0};SKEY=e.k;PLIST.push(e);CUR=e.id;plStore();return e;}
const plSave=e=>store.get(e.k,null);
function plInfo(e){if(!e.sum){const s=plSave(e);if(s)e.sum=plSum(s);}return e.sum||{n:'',l:1,d:1,i:'meadow',c:null,lk:cleanLook({}),ar:'straw'};}
/* puts another save on screen. Only on the welcome screen, before the game has started */
function plLoad(id){if(started)return;CUR=id;const e=plNow();SKEY=e?e.k:(localStorage.getItem(plKey0)?'tb2_save_'+Date.now().toString(36):plKey0);if(e)plStore();
  S=loadSave();setHome(S);buildPlayerSprites();goIsland();P.hp=maxHp();P.en=maxEn();updateTopbar();}
/* what was deleted here must not come back from the account, also when there was no connection at that moment */
const goneL=()=>{const l=store.get('tb_gone',[]);return Array.isArray(l)?l:[];};
function plGone(id){store.set('tb_gone',[...goneL().filter(q=>q!==id),id].slice(-60));}
async function plRemove(id){const e=PLIST.find(q=>q.id===id);if(!e)return;try{localStorage.removeItem(e.k);}catch(q){}PLIST=PLIST.filter(q=>q!==e);if(CUR===id)CUR=null;plStore();if(e.sync)plGone(id);
  if(CL.st==='on'&&e.sync){try{await Promise.race([CL.col.doc(id).delete(),new Promise(r=>setTimeout(r,3000))]);}catch(q){}}}
/* S.bw is the version that wrote the save. An older game does not know the newest things and would throw them away, so it never takes such a save: it asks to be opened again.
   Because of this BUILD may only go up, also when a version is taken back */
const bwNew=s=>{if(!s||typeof s.bw!=='string'||!/^\d{1,4}(\.\d{1,4}){1,3}$/.test(s.bw))return false;const a=s.bw.split('.'),b=BUILD.split('.');for(let i=0;i<4;i++){const d=(+a[i]||0)-(+b[i]||0);if(d)return d>0;}return false;};
/* a save that came as a code */
function plImport(s){const e={id:newId(),k:localStorage.getItem(plKey0)?'tb2_save_'+Date.now().toString(36):plKey0,at:Date.now(),sync:0,sum:plSum(s)};store.set(e.k,s);PLIST.push(e);plStore();return e;}
const readCode=t=>{const s=JSON.parse(decodeURIComponent(escape(atob(String(t).trim()))));if(!s||typeof s!=='object'||!s.v)throw 0;if(bwNew(s))throw'new';return s;};

/* ---------- the copy in the player's Claude account ---------- */
const CL={st:'wait',uid:null,name:'',col:null,busy:false,ro:false,was:0,nw:new Set()},CLMAX=240000;
async function zip(t){const c=new Blob([t]).stream().pipeThrough(new CompressionStream('gzip')),a=new Uint8Array(await new Response(c).arrayBuffer());let s='';for(let i=0;i<a.length;i+=8192)s+=String.fromCharCode(...a.subarray(i,i+8192));return btoa(s);}
async function unzip(b){const s=atob(b),a=new Uint8Array(s.length);for(let i=0;i<s.length;i++)a[i]=s.charCodeAt(i);return new Response(new Blob([a]).stream().pipeThrough(new DecompressionStream('gzip'))).text();}
function clState(st){if(CL.st===st)return;CL.st=st;helloDraw();}
async function clInit(){const c=ON||window.claude;if(!c||!c.use||typeof CompressionStream==='undefined'){clState('none');return;}
  /* the welcome screen does not wait for this longer than ten seconds; an answer that comes later still counts */
  setTimeout(()=>{if(CL.st==='wait')clState('none');},10000);
  try{const u=await c.use('user'),db=await c.use('db'),me=u?await u.me():null;if(me)CL.name=cleanName(me.name);if(!me||!me.id||!db){clState(ON?'out':'none');return;}
    CL.uid=me.id;CL.col=db.collection('data/users/'+me.id);
    CL.col.onSnapshot(q=>{if(!q.metadata.fromCache)clMerge(q.docs).catch(()=>{});},()=>clState('none'));}catch(q){clState('none');}}
/* what the account holds, laid beside what this device holds. The newer one wins, unless both changed: then the player chooses */
async function clMerge(docs){let ch=false;for(const d of docs){const r=d.data();if(!r||typeof r.z!=='string'||!/^p[a-z0-9]{5,30}$/.test(d.id)||!(r.at>0))continue;if(goneL().includes(d.id)){if(!CL.ro)CL.col.doc(d.id).delete().catch(()=>{});continue;}let e=PLIST.find(q=>q.id===d.id);
    if(e&&e.push===r.at&&e.sync<r.at){e.sync=r.at;ch=true;}if(e&&e.sync>=r.at)continue;let s;try{s=JSON.parse(await unzip(r.z));}catch(q){continue;}if(!s||!s.v)continue;e=PLIST.find(q=>q.id===d.id);if(e&&e.sync>=r.at)continue;
    if(bwNew(s)){if(!CL.nw.has(d.id)){CL.nw.add(d.id);ch=true;if(started&&e&&e.id===CUR)setTimeout(clOld,0);}continue;}
    if(!e){e={id:d.id,k:'tb2_save_'+d.id,at:r.at,sync:r.at,uid:CL.uid,sum:plSum(s)};store.set(e.k,s);PLIST.push(e);ch=true;continue;}
    /* a last minute that did not get through is no second version */
    if(e.at-e.sync>90000||(started&&e.id===CUR)){e.cf={at:r.at,sum:plSum(s),s};ch=true;if(started&&e.id===CUR&&!CL.asked){CL.asked=1;setTimeout(clAsk,0);}continue;}
    if(e.at>e.sync){const mine=plSave(e);if(mine)store.set('tb2_other',mine);}store.set(e.k,s);e.at=e.sync=r.at;e.sum=plSum(s);ch=true;if(!started&&e.id===CUR)plLoad(e.id);}
  if(!plNow()&&PLIST.length&&!started&&!HELLO.making)plLoad(PLIST.slice().sort((a,b)=>b.at-a.at)[0].id);
  if(ch)plStore();const was=CL.st;CL.st=CL.ro?'ro':'on';if(ch||was!==CL.st)helloDraw();if(was!==CL.st)clPush();}
function clTake(e){const c=e.cf;delete e.cf;try{const old=plSave(e);if(old)store.set('tb2_other',old);}catch(q){}store.set(e.k,c.s);e.at=e.sync=c.at;e.sum=c.sum;plStore();}
function clKeep(e){e.sync=e.cf.at;e.at=Math.max(Date.now(),e.cf.at+1);delete e.cf;plStore();clPush();}
const ago=t=>{const m=Math.max(0,(Date.now()-t)/60000);return m<2?'just now':m<90?`${Math.round(m)} minutes ago`:m<2880?`${Math.round(m/60)} hours ago`:`${Math.round(m/1440)} days ago`;};
/* the same island was played on two devices */
function clAsk(after){const e=plNow();if(!e||!e.cf){CL.asked=0;return;}const c=e.cf,q=plInfo(e);openPanel('Two versions of your island',b=>{note(b,'This island was also played somewhere else. Which one do you want to go on with? The other one is replaced.');
  row(b,{icon:'📱',title:'The one on this device',sub:`Level ${q.l} · day ${q.d} · ${ago(e.at)}`,btns:[{l:'Keep this',f:()=>{CL.asked=0;clKeep(e);closePanel();if(typeof after==='function')after();}}]});
  row(b,{icon:'☁️',title:'The one in your account',sub:`Level ${c.sum.l} · day ${c.sum.d} · ${ago(c.at)}`,btns:[{l:'Take that',f:()=>{CL.asked=0;clTake(e);if(started){noSave=true;location.reload();}else{plLoad(e.id);closePanel();if(typeof after==='function')after();}}}]});},()=>clAsk(after));}
/* this copy of the game is older than the one that saved last. What is played here stays on this device until then, and never replaces the newer save */
function clOld(after){openPanel('A newer version is out',b=>{note(b,'Your island was last played in a newer version of the game, on another device. Open the game again to go on with it here too.');const r=el('div','actions'),k=el('button','btn big','🔄 Open again'),n=el('button','btn ghost','Not now');k.style.flex='1';
  k.onclick=()=>{k.disabled=true;if(started)save();location.reload();};n.onclick=()=>{SFX.click();closePanel();if(typeof after==='function')after();};r.appendChild(n);r.appendChild(k);b.appendChild(r);},()=>clOld(after));}
/* one write at a time, and only for what changed */
async function clPush(){if(CL.st!=='on')return;if(CL.busy){CL.again=1;return;}CL.busy=true;CL.again=0;try{for(const e of PLIST.slice()){if(e.cf||CL.nw.has(e.id)||e.at<=e.sync||(e.uid&&e.uid!==CL.uid))continue;const at=e.at,s=started&&e.id===CUR?S:plSave(e);if(!s||!CLASSES[s.cls])continue;
    const z=await zip(JSON.stringify(s));if(z.length>CLMAX){if(!e.big){e.big=1;plStore();if(started)toast('Your island is too big for your account now. It stays saved on this device.');}continue;}
    e.push=at;plStore();await CL.col.doc(e.id).set({at,z});e.sync=at;e.uid=CL.uid;delete e.big;plStore();}}
  catch(q){if(q&&q.code==='invalid_argument'){CL.ro=true;clState('ro');}else if(q&&(q.code==='revoked'||q.code==='not_granted'))clState('none');}CL.busy=false;if(CL.again)return clPush();}
setInterval(()=>{if(started)clPush();},30000);document.addEventListener('visibilitychange',()=>{if(document.hidden&&started)clPush();});
/* one honest line about where the island is kept */
function plWhere(){if(ON)return ON.where();const who=CL.name?` as <b>${esc(CL.name)}</b>`:'';return CL.st==='on'?`☁️ Signed in with Claude${who}. Your island is kept in your account and on this device.`:CL.st==='wait'?'⏳ Looking for your account…':CL.st==='ro'?`📱 Signed in with Claude${who}. Your island is kept on this device only.`:'📱 Your island is kept on this device.';}
