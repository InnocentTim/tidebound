/* ================= ONLINE: accounts on Tidebound's own website =================
   The website sets window.TB_SITE and loads the Supabase library before the game. Everywhere else (inside Claude, or a
   downloaded file) ON is null and nothing in here runs. It gives players.js the same two things Claude gives it:
   who is playing, and a private place for that person's islands. */
const ON=(()=>{const cfg=window.TB_SITE;if(!cfg||!cfg.url||!cfg.key||!window.supabase||(window.claude&&window.claude.use))return null;
  const quiet=(u,o)=>fetch(u,document.hidden&&o&&typeof o.body==='string'&&o.body.length<60000?{...o,keepalive:true}:o);/* a save sent while the page closes still arrives */
  const sb=window.supabase.createClient(cfg.url,cfg.key,{global:{fetch:quiet}}),O={sb,user:null,bad:'',seen:{},cb:null,err:null};
  const h=new URLSearchParams(location.hash.slice(1));if(h.get('error'))O.bad=h.get('error_code')==='otp_expired'?'That link was already used or is too old. Log in, or ask for a new one.':'That link did not work. Log in, or ask for a new one.';
  if(O.bad)history.replaceState(null,'',location.pathname+location.search);
  sb.auth.onAuthStateChange((ev,s)=>{const was=O.user&&O.user.id;O.user=s?s.user:null;
    /* no other calls to the library from inside this callback: it would wait for itself */
    setTimeout(()=>{if(ev==='PASSWORD_RECOVERY')openNewPass();if(ev==='SIGNED_OUT'&&was)O.off();else if(O.user&&O.user.id!==was&&CL.st==='out'){clState('wait');clInit();}GRP.sync();},0);});
  O.off=()=>{O.cb=null;O.seen={};CL.uid=null;CL.col=null;CL.name='';clState('out');GRP.sync();};
  /* reads the list first and then only the islands that are new, so little is downloaded */
  O.pull=async()=>{const cb=O.cb;if(!cb||O.pulling)return;O.pulling=true;try{const l=await sb.from('islands').select('id,at');if(l.error)throw l.error;
      const now={};for(const r of l.data)now[r.id]=r.at;const need=l.data.filter(r=>O.seen[r.id]!==r.at).map(r=>r.id);let rows=[];
      if(need.length){const q=await sb.from('islands').select('id,at,z').in('id',need);if(q.error)throw q.error;rows=q.data;}
      if(O.cb!==cb)return;for(const id in O.seen)if(!(id in now))delete O.seen[id];for(const r of rows)O.seen[r.id]=r.at;O.ok=true;
      cb({metadata:{fromCache:false},docs:rows.map(r=>({id:r.id,data:()=>({at:r.at,z:r.z})}))});}
    catch(e){if(O.cb===cb&&!O.ok&&O.err)O.err(e);}finally{O.pulling=false;}};
  const doc=id=>({async set({at,z}){const r=await sb.rpc('save_island',{p_id:id,p_base:O.seen[id]||null,p_at:at,p_z:z});if(r.error){if(r.error.code==='P0001'&&!O.full){O.full=true;toast('Your account is full (20 islands). This one stays on this device.');}throw r.error;}
      if(r.data!==true){setTimeout(O.pull,0);throw{code:'conflict'};}O.seen[id]=at;},
    async delete(){const r=await sb.rpc('delete_island',{p_id:id});if(r.error)throw r.error;delete O.seen[id];}});
  O.use=async k=>k==='user'?{me:async()=>{const{data}=await sb.auth.getSession();O.user=data.session?data.session.user:null;return O.user?{id:O.user.id,name:''}:null;}}
    :k==='db'?{collection:()=>({doc,onSnapshot(cb,err){O.cb=cb;O.err=err;O.ok=false;O.seen={};O.pull();}})}:null;
  /* news from another device: on coming back to the game, and when the connection returns */
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)O.pull();});addEventListener('online',()=>O.pull().then(()=>clPush()));setInterval(()=>{if(O.cb&&!O.ok&&!document.hidden)O.pull();},20000);
  O.where=short=>{const e=plNow(),mail=O.user&&!short?` as <b>${esc(O.user.email||'')}</b>`:'';
    if(navigator.onLine&&e&&e.uid&&(!O.user||e.uid!==O.user.id))return O.user?'📱 This island belongs to another account. It is kept on this device until that account logs in.':'📱 You are logged out. This island is kept on this device until you log in again.';
    if(!navigator.onLine)return O.user||e&&e.uid?'📱 No internet right now. Your island is kept on this device and goes to your account later.':'📱 No internet right now. Your island is kept on this device.';
    return CL.st==='on'?`☁️ Logged in${mail}. Your island is kept in your account and on this device.`:CL.st==='wait'?'⏳ Looking for your account…':O.user?`📱 Logged in${mail}, but your account cannot be reached right now. Your island is kept on this device and follows later.`:'📱 Your island is kept on this device only. Log in to play it anywhere.';};
  /* the game as an app on the phone or computer: the browser hands over its own install question when it is ready to ask it */
  const inApp=matchMedia('(display-mode: fullscreen)').matches||matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
  O.canInst=()=>!inApp&&!O.done;addEventListener('beforeinstallprompt',e=>{e.preventDefault();O.ask=e;helloDraw();});addEventListener('appinstalled',()=>{O.ask=null;O.done=true;helloDraw();toast('Tidebound is installed. Open it from your home screen.');});
  O.inst=async()=>{const q=O.ask;if(!q){openInstall();return;}O.ask=null;q.prompt();try{await q.userChoice;}catch(e){}helloDraw();};
  if('serviceWorker'in navigator&&isSecureContext)addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}));
  O.btn=()=>O.user?'👤 Account':O.ask&&O.canInst()?'🔑 Log in':'🔑 Log in or sign up';O.open=()=>O.user?openAccount():openLogin();
  return O;})();

/* for browsers that do not offer it by themselves */
function openInstall(){const ios=/iPhone|iPad/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1),n=k=>`<span class="num">${k}</span>`;openPanel('Install the app',b=>{note(b,'Tidebound gets its own icon and opens without the bars of the browser.');
  if(ios){row(b,{icon:n(1),title:'Open this page in Safari',sub:'Then tap the Share button.'});row(b,{icon:n(2),title:'Tap Add to Home Screen',sub:'Then open Tidebound from your home screen.'});}
  else{row(b,{icon:n(1),title:'Open the menu of your browser',sub:'The three dots, at the top or the bottom.'});row(b,{icon:n(2),title:'Tap Install app or Add to Home screen',sub:'Then open Tidebound from your home screen.'});}
  note(b,ios?'The app starts with an empty island list. Log in there, or bring your island with its save code.':'In the same browser your island is in the app too.');},openInstall);}

/* what went wrong, in words that say what to do next */
const ON_ERR={invalid_credentials:'Email or password is not right.',email_not_confirmed:'Open the link in the email we sent you first. Then log in here.',weak_password:'That password is too easy to guess. Pick a longer one.',email_address_invalid:'That email address does not look right.',validation_failed:'That email address does not look right.',
  over_email_send_rate_limit:'Too many emails were sent just now. Try again in an hour.',over_request_rate_limit:'Too many tries. Wait a few minutes.',email_address_not_authorized:'We cannot send email to this address yet.',same_password:'That is already your password.',signup_disabled:'New accounts are closed right now.',user_already_exists:'There is already an account with this email. Log in instead.'};
const onErr=e=>ON_ERR[e&&e.code]||(e&&e.name==='AuthRetryableFetchError'||!navigator.onLine?'No connection. Check your internet and try again.':'That did not work. Try again in a moment.');
/* a real form, so that the phone can fill in and remember the password */
function onForm(b,fields,label,go){const f=el('form','onform'),I={},msg=el('div','onmsg'),k=el('button','btn big',label);f.noValidate=true;msg.setAttribute('role','alert');
  for(const[id,t,type,ac]of fields){const l=el('label','',`<span>${t}</span>`),i=el('input','name');i.type=type;i.name=id;i.autocomplete=ac;i.maxLength=type==='email'?254:72;i.autocapitalize='none';i.spellcheck=false;i.onkeydown=e=>e.stopPropagation();l.appendChild(i);f.appendChild(l);I[id]=i;}
  k.type='submit';f.appendChild(msg);f.appendChild(k);const say=(t,ok)=>{msg.textContent=t||'';msg.classList.toggle('ok',!!ok);};
  f.onsubmit=async e=>{e.preventDefault();if(k.disabled)return;const v={};for(const q in I)v[q]=q==='email'?I[q].value.trim():I[q].value;
    if('email'in v&&!/^\S+@\S+\.\S+$/.test(v.email)){say('Fill in your email address.');I.email.focus();return;}if('pass'in v&&v.pass.length<8){say('The password needs at least 8 characters.');I.pass.focus();return;}
    SFX.click();k.disabled=true;k.textContent='One moment…';say('');try{await go(v,say);}catch(q){say(onErr(q));}k.disabled=false;k.textContent=label;};
  b.appendChild(f);return{I,say};}
const onLink=(b,...l)=>{const r=el('div','actions');for(const[t,f]of l){const k=el('button','btn ghost',t);k.onclick=()=>{SFX.click();f();};r.appendChild(k);}b.appendChild(r);};
const onBack=()=>location.origin+location.pathname;
let onMail='';
function onDone(){closePanel();helloDraw();}
function openLogin(){openPanel('Log in',b=>{if(GRP.invite)note(b,'<b>A friend invited you to play together.</b> Log in, or make a free account first.');note(b,'With an account your island follows you to every phone and computer.');
  const F=onForm(b,[['email','Email','email','username'],['pass','Password','password','current-password']],'Log in',async v=>{onMail=v.email;const r=await ON.sb.auth.signInWithPassword({email:v.email,password:v.pass});if(r.error)throw r.error;onDone();});
  F.I.email.value=onMail;if(ON.bad){F.say(ON.bad);ON.bad='';}onLink(b,['Make an account',()=>{onMail=F.I.email.value.trim();openSignUp();}],['Forgot password',()=>{onMail=F.I.email.value.trim();openForgot();}]);},openLogin);}
function openSignUp(){openPanel('Make an account',b=>{note(b,'Free. We only use your email so you can get back in. <a href="privacy.html" target="_blank" rel="noopener">What we keep</a>');
  const F=onForm(b,[['email','Email','email','username'],['pass','Password, at least 8 characters','password','new-password']],'Make my account',async v=>{onMail=v.email;const r=await ON.sb.auth.signUp({email:v.email,password:v.pass,options:{emailRedirectTo:onBack()}});if(r.error)throw r.error;if(r.data.session)onDone();else openMailSent('new');});
  F.I.email.value=onMail;onLink(b,['I have an account',()=>{onMail=F.I.email.value.trim();openLogin();}]);},openSignUp);}
function openForgot(){openPanel('Forgot password',b=>{note(b,'We send you a link to choose a new one.');
  const F=onForm(b,[['email','Email','email','username']],'Send the link',async v=>{onMail=v.email;const r=await ON.sb.auth.resetPasswordForEmail(v.email,{redirectTo:onBack()});if(r.error)throw r.error;openMailSent('pass');});F.I.email.value=onMail;onLink(b,['Back',openLogin]);},openForgot);}
/* never says whether an address has an account: that is nobody else's business */
function openMailSent(k){openPanel('Look in your email',b=>{row(b,{icon:'✉️',title:esc(onMail),sub:k==='new'?'Open the link in our email and your account is ready. You can start playing already: your island is kept on this device and joins your account when you log in.':'If this address has an account, a link is on its way. Open it on this device to choose a new password.'}).classList.add('hot');
  note(b,'Nothing after a few minutes? Look in the spam folder.'+(k==='new'?' Did you make an account before? Then just log in.':''));onLink(b,['Log in',openLogin],['Close',closePanel]);},()=>openMailSent(k));}
function openNewPass(){openPanel('Choose a new password',b=>{onForm(b,[['pass','New password, at least 8 characters','password','new-password']],'Save password',async v=>{const r=await ON.sb.auth.updateUser({password:v.pass});if(r.error)throw r.error;onDone();toast('Your new password is saved.');});},openNewPass);}
function openAccount(){if(!ON.user){openLogin();return;}openPanel('Your account',b=>{row(b,{icon:'👤',title:esc(ON.user.email||''),sub:ON.where(true)});
  onLink(b,['New password',openNewPass],['Log out',onOut]);note(b,'<a href="privacy.html" target="_blank" rel="noopener">What we keep about you</a>');
  b.appendChild(el('div','sh','Danger zone'));const r=el('div','actions'),k=el('button','btn red','Delete my account');k.onclick=async()=>{if(!k.armed){k.armed=true;k.textContent='Tap again: delete my account for good';setTimeout(()=>{k.armed=false;k.textContent='Delete my account';},5000);return;}
    k.disabled=true;try{await MKT.forget();}catch(e){k.disabled=false;k.textContent=mktErr(e);return;}const q=await ON.sb.rpc('delete_account');if(q.error){k.disabled=false;k.textContent=onErr(q.error);return;}
    /* the islands on this device stay, as islands without an account */
    const me=ON.user.id;for(const e of PLIST)if(e.uid===me){delete e.uid;e.sync=0;}plStore();await ON.sb.auth.signOut({scope:'local'}).catch(()=>{});ON.off();onDone();toast('Your account is deleted.');};r.appendChild(k);b.appendChild(r);
  note(b,'This deletes your account, the islands kept in it and everything you have on the player market. What is on this device stays here.');},openAccount);}
/* logging out takes the islands off this device once they are safe in the account, so the next person here cannot open them */
async function onOut(){const me=ON.user.id;if(started)save();try{await Promise.race([clPush(),new Promise(r=>setTimeout(r,6000))]);}catch(q){}
  const safe=PLIST.filter(e=>e.uid===me&&!e.cf&&e.at<=e.sync);noSave=true;ON.cb=null;await ON.sb.auth.signOut({scope:'local'}).catch(()=>{});
  for(const e of safe){try{localStorage.removeItem(e.k);}catch(q){}}PLIST=PLIST.filter(e=>!safe.includes(e));if(!plNow())CUR=null;plStore();location.reload();}

/* ================= GROUPS: playing together on the website =================
   Friends share one code. Whoever has it is in the group, and all games of a group that are open meet in one room, which
   gives coop.js the same thing that Claude's own room does. The code is kept in the account, so it follows the player. */
const GRP=(()=>{if(!ON)return null;const sb=ON.sb,G={code:null,st:'off',why:'',n:0,invite:null},peers=new Map(),myId=()=>[...crypto.getRandomValues(new Uint8Array(8))].map(v=>(v%36).toString(36)).join('');
  const clean=t=>{const m=String(t||'').toUpperCase().match(/JOIN=([^&\s]+)/),c=(m?m[1]:String(t||'').toUpperCase()).replace(/[^A-Z0-9]/g,'');return/^[A-HJKMNP-Z2-9]{8}$/.test(c)?c:null;};
  const STALE=20000,FAR=2500;let ws=null,id=myId(),u='',mine=null,last=0,key='',heard=0,pinged=0,fails=0,next=0,away=0,opened=false;
  G.clean=clean;G.nice=c=>c.slice(0,4)+'-'+c.slice(4);G.link=()=>onBack()+'#join='+G.nice(G.code);
  /* an invitation waits here until its reader has logged in and stands on their island, also when the email link opens another tab */
  const inv=/^#join=/i.test(location.hash)&&clean(location.hash);if(/^#join=/i.test(location.hash))history.replaceState(null,'',location.pathname+location.search);
  if(inv)store.set('tb_invite',{c:inv,t:Date.now()});const si=store.get('tb_invite',null);if(si&&clean(si.c)&&Date.now()-si.t<3*864e5)G.invite=clean(si.c);
  G.noInvite=()=>{G.invite=null;try{localStorage.removeItem('tb_invite');}catch(e){}};
  const token=async()=>{const{data}=await sb.auth.getSession();return data.session?data.session.access_token:null;};
  const ask=async(path,o)=>{const t=await token();if(!t)throw{why:'login'};let r;try{r=await fetch(location.origin+'/co/'+path,{...o,headers:{Authorization:'Bearer '+t}});}catch(e){throw{why:'net'};}
    const j=await r.json().catch(()=>null);if(!j||typeof j.why!=='string')throw{why:r.status===429||r.status>=500?'rest':'net'};if(!r.ok)throw j;return j;};
  /* ---------- the room that coop.js uses ---------- */
  const room={get up(){return opened;},onPeers(){},peers(){const now=Date.now(),l=[{peer:id,sameTab:true,isMe:true,presence:mine}];for(const[k,p]of peers)if(p.q&&now-p.t<STALE)l.push({peer:k,sameTab:false,isMe:p.u===u,presence:p.q});return l;},
    presence(d){mine=d;send(false);}};
  /* friends who are somewhere else hear about it now and then; full speed only for those who can see each other */
  const near=d=>{if(d.w)return true;for(const p of peers.values()){const q=p.q;if(q&&(q.at===d.at||(Array.isArray(q.w)&&q.w[0]===id)||(d.in&&Array.isArray(q.in)&&q.in[0]===d.in[0])))return true;}return false;};
  function send(force){if(!mine||!ws||ws.readyState!==1||!opened||!peers.size)return;const now=Date.now(),{p,n,...rest}=mine,k=JSON.stringify([rest,p&&p[5]]);if(!force&&now-last<FAR&&k===key&&!near(mine))return;last=now;key=k;ws.send(JSON.stringify(mine));}
  const came=(k,v)=>{const p=peers.get(k);if(p&&p.u===v)p.left=0;else peers.set(k,{u:v,q:null,t:0,left:0});};
  function hear(e){heard=Date.now();const m=e.data;if(typeof m!=='string'||m==='pong')return;const c=m[0];
    if(c==='>'){const p=peers.get(m.slice(1,9));if(!p)return;p.left=0;try{const q=JSON.parse(m.slice(9)),fresh=!p.q||heard-p.t>STALE;if(q&&typeof q==='object'){p.q=q;p.t=heard;if(fresh)send(true);}}catch(q){}}
    else if(c==='+'){came(m.slice(1,9),m.slice(10));send(true);}
    else if(c==='-'){const p=peers.get(m.slice(1,9));if(p)p.left=heard;}/* maybe only a gap in the connection: see tick */
    else if(c==='='){try{const w=JSON.parse(m.slice(1));u=w.u;const now=new Map(w.l);for(const k of peers.keys())if(!now.has(k))peers.delete(k);for(const[k,v]of now)came(k,v);}catch(q){return;}opened=true;fails=0;G.st='on';G.why='';CO.room=room;CO.id=id;CO.state='on';CO.last='';send(true);changed();}}
  /* the Friends panel follows what happens, unless somebody is typing a code in it */
  let shown='';const changed=()=>{updateTopbar();const f=document.activeElement;if(panelFn===openFriends&&!(f&&f.tagName==='INPUT'))refresh();};
  const news=()=>{const s=JSON.stringify([...CO.peers.values()].map(o=>[o.id,o.nm,o.at,o.fl,o.inn,o.open,o.sc]));if(s!==shown){shown=s;if(panelFn===openFriends)changed();}};
  function drop(){const w=ws;ws=null;opened=false;if(w){w.onopen=w.onmessage=w.onclose=w.onerror=null;try{w.close(1000);}catch(e){}}}
  /* the group is over for this game: everybody goes home */
  function off(st,why){drop();peers.clear();fails=0;next=0;if(CO.room){CO.room=null;CO.peers.clear();CO.last='';if(CO.run)coLeave();if(CO.visit)coLeaveVisit('You sailed back home.');CO.want=CO.going=null;}CO.state='none';if(G.st!==st||G.why!==why){G.st=st;G.why=why||'';changed();}}
  async function open(){G.st=G.st==='on'?'on':'wait';const w0={};ws=w0;const t=await token().catch(()=>null);if(ws!==w0)return;if(!t){ws=null;next=Date.now()+5000;return;}
    let w;try{w=new WebSocket(location.origin.replace(/^http/,'ws')+'/co/'+G.code+'?me='+id,['tidebound',t]);}catch(e){ws=null;lost();return;}
    ws=w;heard=Date.now();w.onmessage=hear;w.onclose=()=>{if(ws!==w)return;const was=opened;drop();lost(was);};}
  /* a short gap in the connection is nothing special: the others stay on screen for a moment and the game reconnects */
  async function lost(was){fails=was?0:fails+1;next=Date.now()+(was?300:Math.min(60000,1000*2**fails))*(0.8+Math.random()*0.4);if(was||fails<2)return;const c=G.code;let why='net';try{await ask(c);}catch(e){why=e.why;}if(c!==G.code||opened)return;
    if(why==='gone'){off('bad','gone');G.code=null;keep(null);}else{G.st='bad';G.why=why;changed();}}
  const keep=async c=>{store.set('tb_group',ON.user?{u:ON.user.id,c}:null);try{const r=await sb.auth.updateUser({data:{group:c}});if(r.error)throw r.error;ON.user=r.data.user;}catch(e){}};
  /* the account knows the group. A fresh look at it, because another device may have changed it */
  G.sync=async()=>{const me=ON.user;if(!me){G.code=null;G.u=null;off('off','');return;}if(G.u===me.id)return;G.u=me.id;const l=store.get('tb_group',null);G.code=clean(l&&l.u===me.id?l.c:me.user_metadata&&me.user_metadata.group);
    const was=G.code;try{const r=await sb.auth.getUser();if(r.data.user&&G.u===r.data.user.id&&G.code===was){const c=clean(r.data.user.user_metadata.group);if(c!==G.code){off('off','');G.code=c;}}}catch(e){}changed();};
  G.make=async()=>{const r=await ask('new',{method:'POST'});off('off','');G.code=r.code;await keep(r.code);tick();};
  G.join=async t=>{const c=clean(t);if(!c)throw{why:'code'};await ask(c);G.noInvite();if(c===G.code)return;off('off','');G.code=c;await keep(c);tick();};
  G.leave=async()=>{off('off','');G.code=null;await keep(null);};
  function tick(){const now=Date.now();for(const[k,p]of peers)if(p.left&&now-p.left>5000)peers.delete(k);news();if(document.hidden)away=away||now;else away=0;const want=G.code&&ON.user&&started&&!(away&&now-away>300000);
    if(!want){if(ws)off('off','');return;}
    if(!ws){if(now>=next&&navigator.onLine)open();return;}
    if(opened){if(now-pinged>25000){pinged=now;try{ws.send('ping');}catch(e){}}if(now-heard>(document.hidden?90000:40000)){drop();lost(true);}}else if(now-heard>15000&&ws.close){drop();lost();}}
  setInterval(tick,1000);document.addEventListener('visibilitychange',()=>{if(!document.hidden){next=Math.min(next,Date.now());pinged=0;tick();}});addEventListener('online',()=>{next=0;tick();});
  addEventListener('pagehide',()=>{if(ws&&ws.close)try{ws.close(1000);}catch(e){}});
  /* an invitation: asked once, when the island is on screen and nothing else is */
  setInterval(()=>{if(!G.invite)return;if(!started){if(CL.st==='out'&&!ON.user&&!G.told&&!vis('#modal')){G.told=true;openLogin();}return;}
    if(!ON.user){if(!G.told2&&!paused){G.told2=true;openFriends();}return;}if(G.u!==ON.user.id||paused||dead||INTRO||scene!=='island'||buildMode||FISHING||vis('#modal'))return;if(G.invite===G.code){G.noInvite();return;}if(G.asked)return;G.asked=true;/* closed without an answer: the code stays filled in under Friends */openInvite(G.invite);},1000);
  return G;})();
const GRP_ERR={code:'That code does not look right. It has 8 letters and digits.',gone:'There is no group with this code. Ask your friend for a new one.',full:'This group has 12 players online right now, and that is the most. Try again later.',devices:'You are in this group on three devices already.',slow:'Too many tries. Wait a minute.',login:'Log in again first.',net:'No connection right now. It tries again by itself.',rest:'Playing together takes a break right now. Try again in a while. The rest of the game works as usual.',busy:'That did not work. Try again in a moment.'};
const grpErr=e=>GRP_ERR[e&&e.why]||GRP_ERR.busy;
function openInvite(c){openPanel('You are invited',b=>{note(b,`A friend asks you to join their group <b>${GRP.nice(c)}</b>. You can visit each other's islands and go into the Grotto together. They see the name, looks and level of your character.${GRP.code?' You leave the group you are in now.':''}`);
  const m=el('div','onmsg'),r=el('div','actions'),n=el('button','btn ghost','No thanks'),y=el('button','btn big','Join the group');m.setAttribute('role','alert');y.style.flex='1';n.onclick=()=>{SFX.click();GRP.noInvite();closePanel();};
  y.onclick=async()=>{SFX.click();y.disabled=true;try{await GRP.join(c);openFriends();}catch(e){m.textContent=grpErr(e);if(e&&e.why==='gone')GRP.noInvite();y.disabled=false;}};b.appendChild(m);r.appendChild(n);r.appendChild(y);b.appendChild(r);},()=>openInvite(c));}
/* the top of the Friends panel. Answers whether the rest of the panel has something to show */
function grpPanel(b){if(!ON.user){note(b,`<b>${GRP.invite?'A friend invited you to play together.':'Play together with friends.'}</b> Visit each other's islands and go into the Grotto with up to ${MAXP} players. You need a free account for it.`);onLink(b,['🔑 Log in or sign up',openLogin]);return false;}
  const msg=el('div','onmsg'),go=(k,f)=>async()=>{if(k.disabled)return;SFX.click();k.disabled=true;msg.textContent='';try{await f();openFriends();}catch(e){msg.textContent=grpErr(e);k.disabled=false;}};msg.setAttribute('role','alert');
  if(!GRP.code){note(b,`${GRP.why==='gone'?'<b>Your old group is gone.</b> ':''}Visit each other's islands and go into the Grotto with up to ${MAXP} players. One of you starts a group and sends the code to the others.`);
    const r=el('div','actions'),k=el('button','btn big','Start a group');k.style.flex='1';k.onclick=go(k,GRP.make);r.appendChild(k);b.appendChild(r);b.appendChild(el('div','sh','I have a code'));
    const f=el('form','onform'),i=el('input','name'),j=el('button','btn','Join');i.placeholder='ABCD-EFGH';i.maxLength=120;i.setAttribute('aria-label','Code of the group');i.autocapitalize='characters';i.autocomplete='off';i.spellcheck=false;i.onkeydown=e=>e.stopPropagation();j.type='submit';if(GRP.invite)i.value=GRP.nice(GRP.invite);const run=go(j,()=>GRP.join(i.value));f.onsubmit=e=>{e.preventDefault();run();};f.appendChild(i);f.appendChild(msg);const q=el('div','actions');q.appendChild(j);f.appendChild(q);b.appendChild(f);return false;}
  const on=GRP.st==='on',r=row(b,{icon:'👥',title:`Your group: ${GRP.nice(GRP.code)}`,sub:on?'Everyone with this code can join and visit.':GRP.st==='bad'?grpErr(GRP):'Connecting...',btns:[{l:navigator.share?'Invite':'Copy link',f:async()=>{const t=GRP.link();if(navigator.share)try{await navigator.share({title:'Tidebound',text:'Come play Tidebound with me!',url:t});return;}catch(e){if(e&&e.name==='AbortError')return;}copyText(t,'Link copied. Send it to your friends.');}}]});r.classList.add('hot');
  return on;}
/* the first tap is remembered here, because news from a friend may draw the panel anew before the second one */
let leaveT=0;
function grpLeave(b){const r=el('div','actions'),k=el('button','btn ghost'),say=()=>{k.textContent=Date.now()<leaveT?'Tap again to leave':'Leave this group';};say();if(Date.now()<leaveT)setTimeout(say,leaveT-Date.now()+20);k.onclick=()=>{SFX.click();if(Date.now()>=leaveT){leaveT=Date.now()+4000;say();setTimeout(say,4020);return;}leaveT=0;GRP.leave().then(openFriends);};r.appendChild(k);b.appendChild(r);
  note(b,'Somebody in here who should not be? Leave, start a new group and give the new code only to your friends.');}
