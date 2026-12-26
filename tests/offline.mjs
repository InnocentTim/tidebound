// Playing without internet: what is changed there must reach the account later. Needs the same as coop.mjs (local Supabase, the site on port 8080, SB_SECRET, TB_SAVE).
import {chromium} from 'playwright';import fs from 'fs';import zlib from 'zlib';
const U='http://127.0.0.1:8080/',H='http://127.0.0.1:54321',{SB_SECRET:SK,TB_SAVE}=process.env,PW='sea-breeze-77';let bad=0;const ok=(c,t,x)=>{console.log((c?'ok   ':'FAIL ')+t+(c||x===undefined?'':' -> '+JSON.stringify(x)));if(!c)bad++;},zz=t=>new Promise(r=>setTimeout(r,t));
const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium'}),c=await b.newContext({viewport:{width:640,height:360}}),errs=[],h={apikey:SK,Authorization:'Bearer '+SK,'Content-Type':'application/json'};
const open=async()=>{const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));await p.goto(U);await zz(1200);return p;};
const until=async(f,t,ms=45000)=>{const t0=Date.now();let v;while(Date.now()-t0<ms){try{v=await f();if(v===true){ok(true,t+' ('+(Date.now()-t0)+' ms)');return;}}catch(e){v=e.message;}await zz(150);}ok(false,t,v);};
try{
const email=`olga${Date.now()}x${process.pid}@example.com`,u=await(await fetch(H+'/auth/v1/admin/users',{method:'POST',headers:h,body:JSON.stringify({email,password:PW,email_confirm:true})})).json();
/* what the account holds, read past the game */
const acc=async()=>{const r=await(await fetch(H+'/rest/v1/islands?select=at,z&user_id=eq.'+u.id,{headers:h})).json();return r.length?JSON.parse(zlib.gunzipSync(Buffer.from(r[0].z,'base64'))):r;};
let p=await open();await p.evaluate(([e,w])=>ON.sb.auth.signInWithPassword({email:e,password:w}),[email,PW]);await p.evaluate(s=>{plLoad(plImport(s).id);},JSON.parse(fs.readFileSync(TB_SAVE)));
const go=()=>p.evaluate("started||startGame();closePanel();0");await go();await p.evaluate("S.gold=1000;(()=>{const t=Object.keys(DECO).find(k=>DECO[k].box),o={t,x:2,y:2};S.deco.push(o);boxOf(o).n='Sorted';setHome(S);S.inv={};})();save();clPush()");await until(async()=>(await acc()).gold===1000,'the island is in the account');await p.evaluate('navigator.serviceWorker.ready.then(()=>1)');await zz(600);
/* sorting: one thing from the bag into the first chest. */
const sort=n=>p.evaluate(n=>{const b=Object.values(S.boxes).find(b=>b.n==='Sorted');add('coral',n);moveItem(b,'coral',false);S.gold+=n;save();const e=plNow();e.at=Math.max(e.at,Date.now());plStore();return[b.inv.coral,S.gold];},n);
const old=()=>p.evaluate(()=>{for(const k of Object.keys(localStorage))if(/auth-token/.test(k)){const t=JSON.parse(localStorage[k]);t.expires_at=Math.floor(Date.now()/1000)-7200;localStorage[k]=JSON.stringify(t);}});
const same=want=>async()=>{const s=await acc(),q=Object.values(s.boxes).find(b=>b.n==='Sorted').inv.coral;return q===want[0]&&s.gold===want[1]||[q,s.gold,await p.evaluate("[CL.st,navigator.onLine,document.querySelector('#modal').innerText.slice(0,80)]")];};
const calm=async t=>ok(!/Two versions/.test(await p.textContent('#modal')),t);
/* 1 the connection goes and comes back while playing */
await c.setOffline(true);let w=await sort(3);await zz(500);ok((await acc()).gold===1000,'without internet nothing is sent');await c.setOffline(false);await until(same(w),'1. back on wifi while playing: the sorted chest is in the account');await calm('   and no question about two versions');
/* 2 opened without internet, hours later (the login has run out), closed, opened again with internet */
await old();await p.close();await c.setOffline(true);p=await open();ok(await p.evaluate("PLIST.length===1&&S.gold")===w[1],'2. it opens without internet with the last state');console.log('     '+await p.textContent('.where'));await go();w=await sort(4);await zz(300);await p.close();await c.setOffline(false);p=await open();await until(same(w),'   opened again with wifi: the account has it, even from the first screen');await go();await calm('   and no question about two versions');
/* 3 opened without internet with an old login, and the wifi returns while playing */
await old();await p.close();await c.setOffline(true);p=await open();await go();await zz(11000);w=await sort(5);await c.setOffline(false);await until(same(w),'3. opened offline, wifi returns while playing: the account has it',95000);await calm('   and no question about two versions');
/* 4 hours offline: longer ago than the 90 seconds in which the account wins */
await c.setOffline(true);w=await sort(6);await p.evaluate("(()=>{const e=plNow();e.at=e.sync+7200e3;plStore();})()");await p.close();await c.setOffline(false);p=await open();await until(same(w),'4. two hours of playing offline arrive as well');await go();await calm('   and no question about two versions');ok(await p.evaluate('S.gold')===w[1],'   and the game goes on with them');
}catch(e){ok(false,e.stack);}
console.log(errs.length?errs:'no page errors');console.log(bad?'FAILED':'ALL OK');await b.close();
