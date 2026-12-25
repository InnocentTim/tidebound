// Needs a local Supabase (npx supabase start, email confirmation on), the site on port 8080 (node tests/serve.mjs public) and a save file:
// TB_SAVE=island.json node tests/e2e.mjs
import {chromium} from 'playwright';import fs from 'fs';
const U='http://127.0.0.1:8080/',M='http://127.0.0.1:54324';let bad=0;const ok=(c,t,x)=>{console.log((c?'ok   ':'FAIL ')+t+(c||x===undefined?'':' -> '+JSON.stringify(x)));if(!c)bad++;};
const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium'});
fs.mkdirSync('shots',{recursive:true});const errs=[];const dev=async(n,land)=>{const c=await b.newContext({viewport:land?{width:844,height:390}:{width:390,height:844},hasTouch:true,isMobile:true,deviceScaleFactor:2});const p=await c.newPage();p.on('pageerror',e=>errs.push(n+': '+e.message));p.on('console',m=>{if(m.type()==='error'&&!/Failed to load/.test(m.text()))errs.push(n+' console: '+m.text().slice(0,200));});p.on('response',async r=>{if(r.status()>=400)errs.push(n+' '+r.status()+' '+r.url().replace(/\?.*/,'')+' '+(await r.text().catch(()=>'')).slice(0,160));});await p.goto(U);await p.waitForTimeout(1500);return p;};
const mail=async(to,re)=>{for(let i=0;i<40;i++){const l=await(await fetch(M+'/api/v1/search?query='+encodeURIComponent('to:'+to))).json();const m=(l.messages||[]).find(m=>re.test(m.Subject));if(m){const d=await(await fetch(M+'/api/v1/message/'+m.ID)).json();return d.HTML.match(/href="([^"]+)"/)[1].replace(/&amp;/g,'&');}await new Promise(r=>setTimeout(r,250));}throw Error('no mail '+to);};
const tap=(p,t)=>p.locator('button',{hasText:t}).filter({visible:true}).last().click();
const st=p=>p.evaluate('({st:CL.st,n:PLIST.length,sync:PLIST.map(e=>[e.at,e.sync]),cur:CUR,gold:S.gold,started,ls:Object.keys(localStorage)})');
const until=async(p,ex,t)=>{const t0=Date.now();while(Date.now()-t0<8000){if(await p.evaluate(ex).catch(()=>false)){ok(true,t+' ('+(Date.now()-t0)+' ms)');return;}await new Promise(r=>setTimeout(r,60));}ok(false,t,await st(p));};
const run=Date.now(),A=`anna${run}@example.com`,B=`ben${run}@example.com`,PW='sea-breeze-77';
const fill=async(p,o)=>{for(const k in o)await p.fill(`.onform input[name=${k}]`,o[k]);};
try{
/* 1 sign up */
const a=await dev('A');ok((await st(a)).st==='out','signed out on first visit',await st(a));await a.screenshot({path:'shots/1-welcome.png'});
await tap(a,'Log in or sign up');await a.waitForTimeout(300);await a.screenshot({path:'shots/2-login.png'});
await fill(a,{email:A,pass:'wrong-pass-1'});await tap(a,/^Log in$/);await a.waitForFunction(()=>document.querySelector('.onmsg').textContent);ok(/not right/.test(await a.textContent('.onmsg')),'unknown login is refused in plain words');
await tap(a,'Make an account');await a.waitForTimeout(200);await fill(a,{email:A,pass:'short'});await tap(a,'Make my account');ok(/8 char/.test(await a.textContent('.onmsg')),'short password refused');
await a.screenshot({path:'shots/3-signup.png'});await fill(a,{email:A,pass:PW});await tap(a,'Make my account');await a.waitForSelector('text=Look in your email');await a.waitForTimeout(200);await a.screenshot({path:'shots/4-mail.png'});
await tap(a,/^Log in$/);await fill(a,{email:A,pass:PW});await tap(a,/^Log in$/);await a.waitForFunction(()=>document.querySelector('.onmsg').textContent);ok(/link in the email/.test(await a.textContent('.onmsg')),'not confirmed yet: told to open the link');
await a.goto(await mail(A,/confirm/i));await until(a,"CL.st==='on'",'the email link logs in');ok(!(await a.evaluate('location.href')).includes('access_token'),'token is gone from the address bar');await a.screenshot({path:'shots/5-loggedin.png'});
/* 2 bring an island and save */
const save=JSON.parse(fs.readFileSync(process.env.TB_SAVE));const code=Buffer.from(JSON.stringify(save)).toString('base64');
await tap(a,'I already have an island');await a.fill('textarea.code',code);await tap(a,'Bring it here');await a.waitForTimeout(400);await a.locator('.hgo').click();await until(a,'started','game starts with the old island');
await a.evaluate('S.gold=4321;save()');await a.evaluate('clPush()');await until(a,'PLIST[0].sync===PLIST[0].at','island saved in the account');await a.waitForTimeout(500);await a.screenshot({path:'shots/6-game.png'});
await a.evaluate("openSettings()");await a.evaluate("document.querySelectorAll('.tab').forEach(t=>/sav|island|you|me/i.test(t.textContent)&&t.click())");await a.waitForTimeout(300);await a.screenshot({path:'shots/7-settings.png'});await a.evaluate('closePanel()');
/* 3 second device */
const c=await dev('C',true);await tap(c,'Log in or sign up');await c.waitForTimeout(200);await c.screenshot({path:'shots/8-login-land.png'});await fill(c,{email:A,pass:PW});await tap(c,/^Log in$/);await until(c,'PLIST.length===1&&S.gold===4321','second device gets the same island');await c.screenshot({path:'shots/9-second.png'});
await c.evaluate('navigator.serviceWorker.ready.then(()=>1)');await c.waitForTimeout(600);await c.context().setOffline(true);await c.reload();await c.waitForTimeout(1500);ok(await c.evaluate("PLIST.length===1&&S.gold===4321"),'without internet: the island opens');console.log('     '+await c.evaluate('navigator.onLine+" "+CL.st+" "+document.querySelector(".where").textContent'));await c.context().setOffline(false);await c.reload();await until(c,"CL.st==='on'",'back online: still logged in');
/* 4 conflict: both play */
await c.locator('.hgo').click();await until(c,'started','second device plays');await c.evaluate('S.gold=9999;save()');await c.evaluate('clPush()');await until(c,'PLIST[0].sync===PLIST[0].at','second device saves');
await a.evaluate('S.gold=1111;save()');await a.evaluate('clPush()');await until(a,"/Two versions/.test(document.querySelector('#modal').textContent)",'first device is asked which version, nothing overwritten');await a.screenshot({path:'shots/10-conflict.png'});
await tap(a,'Take that');await a.waitForTimeout(2500);await until(a,'S.gold===9999','taking the account version works');
/* 5 other account sees nothing, and cannot write to it */
const d=await dev('B');await tap(d,'Log in or sign up');await tap(d,'Make an account');await d.waitForTimeout(200);await fill(d,{email:B,pass:PW});await tap(d,'Make my account');await d.waitForSelector('text=Look in your email');await d.goto(await mail(B,/confirm/i));await until(d,"CL.st==='on'",'second person has an account');
ok((await d.evaluate("ON.sb.from('islands').select('*').then(r=>r.data.length)"))===0,'second person sees no islands of the first');
const uid=await a.evaluate('ON.user.id'),pid=await a.evaluate('PLIST[0].id');
ok(await d.evaluate(([u,i])=>ON.sb.from('islands').insert({user_id:u,id:i+'x',at:1,z:'a'.repeat(30)}).then(r=>!!r.error),[uid,pid]),'direct writing is refused');
ok(await d.evaluate(([u,i])=>ON.sb.from('islands').update({z:'a'.repeat(30)}).eq('id',i).then(r=>!!r.error),[uid,pid]),'direct changing is refused');
await d.evaluate(i=>ON.sb.rpc('delete_island',{p_id:i}),pid);ok((await a.evaluate("ON.sb.from('islands').select('id').then(r=>r.data.length)"))===1,"deleting someone else's island does nothing");
ok(await d.evaluate("(async()=>{let e;for(let i=0;i<21;i++){const r=await ON.sb.rpc('save_island',{p_id:'paaaaa'+i,p_base:null,p_at:5,p_z:'a'.repeat(30)});e=r.error;}return e&&e.code})()")==='P0001','at most 20 islands per account');
await c.evaluate("plImport({...S,name:'Tweede'});clPush()");await until(a,"(async()=>{await ON.pull();return PLIST.length===2})()",'a new character on one device shows up on the other');
await c.evaluate("charDelete(PLIST.find(e=>e.id!==CUR).id)");await until(c,"ON.sb.from('islands').select('id').then(r=>r.data.length===1)",'deleted character is gone from the account');await c.evaluate("closePanel();ON.pull()");await c.waitForTimeout(400);ok((await st(c)).n===1,'deleted character does not come back',await st(c));
await a.evaluate("charDelete(PLIST.find(e=>e.id!==CUR).id)");await a.waitForTimeout(300);
/* 6 logging out */
await a.evaluate('openAccount()');await a.waitForTimeout(200);await a.screenshot({path:'shots/11-account.png'});await tap(a,'Log out');await a.waitForTimeout(2500);const s=await st(a);ok(s.st==='out'&&s.n===0&&!s.ls.some(k=>k.startsWith('tb2_save')),'logging out takes the island off this device',s);
/* 7 forgotten password */
await tap(a,'Log in or sign up');await tap(a,'Forgot password');await a.waitForTimeout(200);await fill(a,{email:A});await tap(a,'Send the link');await a.waitForSelector('text=Look in your email');await a.goto(await mail(A,/reset|password/i));await a.waitForSelector('text=Choose a new password',{timeout:8000});ok(true,'reset link asks for a new password');await fill(a,{pass:'new-breeze-88'});await tap(a,'Save password');await a.waitForTimeout(1500);await until(a,"CL.st==='on'&&PLIST.length===1",'island is back after the reset');
/* 8 used link */
/* 9 delete account */
await a.evaluate('openAccount()');await tap(a,'Delete my account');await tap(a,'Tap again');await until(a,"CL.st==='out'",'account deleted');ok((await a.evaluate('PLIST.length'))===1,'island on the device stays');
const e=await dev('E');await tap(e,'Log in or sign up');await fill(e,{email:A,pass:'new-breeze-88'});await tap(e,/^Log in$/);await e.waitForFunction(()=>document.querySelector('.onmsg').textContent);ok(/not right/.test(await e.textContent('.onmsg')),'a deleted account cannot log in');
await e.goto(U+'#error=access_denied&error_code=otp_expired');await e.reload();await e.waitForTimeout(1200);await e.screenshot({path:'shots/12-badlink.png'});
}catch(x){ok(false,'stopped: '+x.message.slice(0,400));}
console.log([...new Set(errs)].join('\n')||'no page errors');console.log(bad?bad+' FAILED':'ALL OK');await b.close();process.exit(bad?1:0);
