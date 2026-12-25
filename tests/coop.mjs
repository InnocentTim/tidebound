// Four games in four browsers play together. PART=1 is groups and visiting, PART=2 the Grotto; both can run at the same time. Needs a local Supabase, `wrangler dev` on port 8080, SB_SECRET, SB_KEY (both local) and TB_SAVE=<a save as json>.
import {chromium} from 'playwright';import fs from 'fs';
const U='http://127.0.0.1:8080/',A='http://127.0.0.1:54321/auth/v1',{SB_SECRET:SK,TB_SAVE}=process.env,PW='sea-breeze-77';let bad=0;const t00=Date.now(),ok=(c,t,x)=>{console.log((c?'ok   ':'FAIL ')+t+(c?'':' -> '+JSON.stringify(x)));if(!c)bad++;};const zz=t=>new Promise(r=>setTimeout(r,t));
const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium'}),errs=[],save=JSON.parse(fs.readFileSync(TB_SAVE));fs.mkdirSync('shots',{recursive:true});
const mk=async n=>{const email=`${n.toLowerCase()}${Date.now()}@example.com`;await fetch(A+'/admin/users',{method:'POST',headers:{apikey:SK,Authorization:'Bearer '+SK,'Content-Type':'application/json'},body:JSON.stringify({email,password:PW,email_confirm:true})});return email;};
const dev=async(n,url=U)=>{const c=await b.newContext({viewport:{width:640,height:360},serviceWorkers:'block'}),p=await c.newPage();p.nm=n;p.setDefaultTimeout(6000);p.on('pageerror',e=>errs.push(n+': '+e.message));p.on('console',m=>{if(m.type()==='error'&&!/Failed to load|ERR_INTERNET|WebSocket connection/.test(m.text()))errs.push(n+' console: '+m.text().slice(0,200));});await p.goto(url);await zz(600);return p;};
const login=(p,email)=>p.evaluate(([e,w])=>ON.sb.auth.signInWithPassword({email:e,password:w}).then(r=>!r.error),[email,PW]);
const P1=process.env.PART!=='2',P2=process.env.PART!=='1';
const play=async(p,o)=>{await p.evaluate(s=>{const e=plImport(s);plLoad(e.id);for(const k in S)if(/^(new\d+|newLand|news13|whats)$/.test(k))delete S[k];startGame();},{...save,name:p.nm,...o});await zz(900);await p.evaluate('/invited/.test(document.querySelector("#modal").textContent)||closePanel()');};
const until=async(p,ex,t,ms=10000)=>{const t0=Date.now();while(Date.now()-t0<ms){if(await p.evaluate(ex).catch(()=>false)){ok(true,t+' ('+(Date.now()-t0)+' ms)');return true;}await zz(60);}ok(false,t,await p.evaluate("({grp:[GRP.code,GRP.st,GRP.why],co:CO.state,peers:[...CO.peers.values()].map(o=>[o.nm,o.at===CO.id,o.sc,o.inn]),scene,visit:CO.visit,run:CO.run,lead:CO.lead,panel:document.querySelector('#modal').innerText.slice(0,200)})").catch(e=>e.message));return false;};
const tap=(p,t)=>p.locator('button',{hasText:t}).filter({visible:true}).last().click();
try{
const mails=await Promise.all(['Anna','Ben','Cleo','Dian'].map(mk)),a=await dev('Anna');
await login(a,mails[0]);await play(a,{});await a.evaluate('openFriends()');await a.screenshot({path:'shots/co1-start.png'});await tap(a,'Start a group');await until(a,"GRP.st==='on'",'Anna starts a group');await zz(300);await a.screenshot({path:'shots/co2-group.png'});const link=await a.evaluate('GRP.link()'),code=link.split('=')[1];console.log('     '+link);
/* Ben gets the link before he has an account open */
const p=await dev('Ben',link);ok(!(await p.evaluate('location.href')).includes('join'),'the code is gone from the address bar');await until(p,"/friend invited you/.test(document.querySelector('#modal').textContent)",'the invited is asked to log in');await p.screenshot({path:'shots/co3-invited.png'});await login(p,mails[1]);await zz(300);await p.evaluate('closePanel()');await play(p,{gold:5});
await until(p,"/You are invited/.test(document.querySelector('#modal').textContent)",'on the island the invitation opens');await p.screenshot({path:'shots/co4-join.png'});await tap(p,'Join the group');await until(p,'CO.peers.size===1','Ben sees Anna');await until(a,"[...CO.peers.values()][0]?.nm==='Ben'",'Anna sees Ben, by name');await until(a,"/Ben/.test(document.querySelector('#modal').textContent)",'and her open Friends panel shows it');await a.screenshot({path:'shots/co5-online.png'});await a.evaluate('closePanel()');
const [c,d]=await Promise.all([dev('Cleo'),dev('Dian')]);for(const[q,i]of [[c,2],[d,3]]){await login(q,mails[i]);await play(q,{});await q.evaluate('openFriends()');await q.fill('.onform input',i===2?link:code.toLowerCase());await tap(q,/^Join$/);}
await until(d,'CO.peers.size===3','a whole link and a code in small letters both work: four online');const all=[a,p,c,d],G=[p,c,d];
/* visiting */
const aid=await a.evaluate('CO.id');for(const q of G){await q.evaluate(`closePanel();coVisit(${JSON.stringify(aid)})`);}for(const q of G)await until(q,`CO.visit===${JSON.stringify(aid)}&&HM!==S`,q.nm+' stands on Anna\'s island');
ok(await p.evaluate('HM.deco.length')===await a.evaluate('S.deco.length'),'every piece of the island is there',[await p.evaluate('HM.deco.length'),await a.evaluate('S.deco.length')]);
await a.evaluate('goIsland({x:island.pier.x,y:island.pier.y-34})');await zz(800);await a.screenshot({path:'shots/co6-visit.png'});ok((await a.evaluate("here().length"))===3,'Anna has three guests');
if(P1){/* helping on the farm */
await a.evaluate("(()=>{const p=island.pier,x=Math.floor(p.x/T),y=Math.floor(p.y/T)-6;S.deco=S.deco.filter(o=>o.x!==x||o.y!==y);S.deco.push({t:'soil',x,y,c:Object.keys(CROPS)[0],d:1,w:false});setHome(S);window.PI=BEDAT.get(gk(x,y));window.PK=gk(x,y);})()");const pk=await a.evaluate('PK');
if(await until(p,`(()=>{const i=HM.plots.findIndex(q=>gk(q.x,q.y)===${pk});return i>=0&&!!HM.plots[i].c&&!HM.plots[i].w&&(window.QI=i,true)})()`,'a change on the island reaches the guest')){await p.evaluate("coHelp('w',QI)");await until(a,'S.plots[PI].w===true','Ben waters a plant for Anna');}
await a.evaluate("coEmote(0)");await until(c,"[...CO.peers.values()].some(o=>o.nm==='Anna'&&o.emT>0)",'waving arrives');
}
if(P2){/* the Grotto */
await a.evaluate('coEnter(3)');for(const q of G){await until(q,"/Dive together/.test(document.querySelector('#modal').textContent)",q.nm+' is asked to come along');await tap(q,'Join');}
await until(a,'mates().length===3','four in the Grotto');ok(new Set(await Promise.all(all.map(q=>q.evaluate('D.seed+":"+D.mobs.length')))).size===1,'all on the same floor');for(const q of all)await q.evaluate('P.inv=9e9;S.stats=S.stats||{}');await until(a,'D.party===4','monsters are scaled for four');
await a.evaluate("D.mobs.forEach(m=>{m.stun=99;})");await zz(400);const h0=await a.evaluate('D.mobs[0].hp');await p.evaluate("(()=>{const m=D.mobs[0];coHit(m,5,0);m.hp-=5;})()");await until(a,`D.mobs[0].hp<${h0}`,"Ben's hit counts in Anna's game");
/* everybody moves for ten seconds: how fast does news arrive, and how much is sent */
for(const q of all)await q.evaluate("(()=>{window.N=0;const s=WebSocket.prototype.send;WebSocket.prototype.send=function(x){N++;return s.call(this,x)};window.R=[];window.RT=0;window.IV=setInterval(()=>{const o=[...CO.peers.values()].find(o=>o.inn);if(o&&o.raw!==window.RL){window.RL=o.raw;R.push(performance.now()-RT);RT=performance.now();}P.x+=Math.sin(performance.now()/300);},16)})()");await zz(8000);
const m=await Promise.all(all.map(q=>q.evaluate("(()=>{clearInterval(IV);const r=R.slice(3).sort((x,y)=>x-y);return[N/8,r[r.length>>1],r[Math.floor(r.length*.95)]]})()")));console.log('     sent per second, gap between news (middle, slow): '+m.map(v=>v.map(x=>x.toFixed(0)).join('/')).join('  '));ok(m.every(v=>v[0]<=12&&v[1]<260),'the game keeps up',m);await a.screenshot({path:'shots/co7-grotto.png'});await p.screenshot({path:'shots/co8-guest.png'});
/* a gap in the connection */
await p.context().setOffline(true);await zz(2500);await p.context().setOffline(false);await zz(3500);ok(await p.evaluate("scene==='dungeon'&&!!CO.run&&mates().length===3"),'Ben comes back after a gap',await p.evaluate("[scene,mates().length,GRP.st]"));ok(await a.evaluate('mates().length===3'),'and the others still have him');
ok((await Promise.all(all.map(q=>q.evaluate('CO.lead')))).filter(Boolean).length===1,'one leader');
/* the leader closes the game */
await a.close();await until(p,'mates().length===2','Anna is gone: three left',9000);await zz(3500);const L=await Promise.all(G.map(q=>q.evaluate('CO.lead')));ok(L.filter(Boolean).length===1,'one of the three leads now',L);ok((await Promise.all(G.map(q=>q.evaluate('CO.run.f+":"+D.seed')))).every((v,i,l)=>v===l[0]),'still on one floor');
for(const q of G)await q.evaluate("goIsland()");}else await a.close();await until(p,"HM===S&&!CO.visit",'the host is gone: guests are back on their own island',9000);
if(P1){/* leaving the group, logging out */
await c.evaluate('openFriends()');await zz(300);await c.screenshot({path:'shots/co9-list.png'});await tap(c,'Leave this group');await tap(c,'Tap again');await until(c,'!GRP.code&&!CO.room','Cleo leaves the group');await until(p,'CO.peers.size===1','the others notice');
await c.reload();await zz(1500);ok(await c.evaluate('GRP.code')===null,'and stays out after a restart');
await d.reload();await until(d,`GRP.code===${JSON.stringify(code.replace('-',''))}`,'Dian is still in the group after a restart');
const e=await dev('Dian');await login(e,mails[3]);await until(e,`GRP.code===${JSON.stringify(code.replace('-',''))}`,'the group follows the account to another device');
await p.evaluate('CO.open=false');await d.evaluate("startGame()");await until(d,"[...CO.peers.values()].some(o=>o.nm==='Ben'&&!o.open)",'a closed island is shown as closed');}
}catch(x){ok(false,'stopped: '+x.message.slice(0,500));}
console.log([...new Set(errs)].join('\n')||'no page errors');console.log((bad?bad+' FAILED':'ALL OK')+' in '+Math.round((Date.now()-t00)/1000)+' s');await b.close();process.exit(bad?1:0);
