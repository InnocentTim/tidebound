// What must be the same after the game is closed and opened again. Over http, because Chromium sometimes loses the storage of a local file. Needs `wrangler dev` on port 8080 and TB_SAVE=<a save as json>.
import {chromium} from 'playwright';import fs from 'fs';
const save=JSON.parse(fs.readFileSync(process.env.TB_SAVE)),errs=[];let bad=0;const ok=(c,t,x)=>{console.log((c?'ok   ':'FAIL ')+t+(c?'':' -> '+JSON.stringify(x)));if(!c)bad++;},zz=t=>new Promise(r=>setTimeout(r,t));
const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium'}),c=await b.newContext({viewport:{width:640,height:360},serviceWorkers:'block'}),p=await c.newPage();p.setDefaultTimeout(5000);p.on('pageerror',e=>errs.push(e.message));
const open=async()=>{await p.goto('http://127.0.0.1:8080/');await zz(700);},go=async()=>{await p.evaluate("startGame()");await zz(900);await p.evaluate('closePanel()');};
try{await open();await p.evaluate(s=>{const e=plImport(s);plLoad(e.id);for(const k in S)if(/^(new\d+|newLand|news13|whats)$/.test(k))delete S[k];S.go=null;S.maxFloor=Math.max(12,S.maxFloor);S.lock={};},save);await go();
/* the order of the day */
const o1=await p.evaluate("(()=>{for(const k of ORDM)S.inv[k]=0;S.inv.coral=300;S.inv.core=290;dayOrder();S.goN=1;S.go.r={geode:3,fgeode:1};save();return JSON.stringify(S.go);})()");
const z1=await p.evaluate("JSON.stringify(Object.values(boxes()).map(b=>[b.n,b.s,b.t]).sort())");await open();await go();
ok(await p.evaluate('JSON.stringify(dayOrder())')===o1,'the order of the day is the same: '+o1,await p.evaluate('JSON.stringify(S.go)'));ok(await p.evaluate("JSON.stringify(Object.values(boxes()).map(b=>[b.n,b.s,b.t]).sort())")===z1,'every chest has kept its size',z1);
const pay=await p.evaluate("(()=>{const g=S.gold,n=have('geode'),w=S.go.w,h=Object.keys(w).map(k=>have(k)-w[k]),a=orderFill(),b=orderFill();return[a,b,have('geode')-n,S.gold-g,Object.keys(w).every((k,i)=>have(k)===h[i]),S.goN];})()");ok(JSON.stringify(pay)==='[true,false,3,0,true,2]','it pays once, takes what it asked for and gives no gold',pay);
await open();await go();ok(await p.evaluate('dayOrder().done===1&&!orderFill()'),'after a restart it stays done');
/* ten real minutes between two orders, also over a restart, and never for something that is locked */
await p.evaluate("S.day++;for(const k of ORDM)S.inv[k]=200;S.lock={coral:1};save()");await open();await go();ok(await p.evaluate("orderLeft()>500&&!orderFill()&&!dayOrder().done"),'a new day alone does not bring the next order',await p.evaluate("[orderLeft(),S.go]"));ok(await p.evaluate("S.goT-=601e3,!dayOrder().w.coral&&orderFill()&&!orderFill()"),'after ten minutes it does, and it does not ask for a locked thing',await p.evaluate("[orderLeft(),S.go]"));await p.evaluate("S.lock={};save()");
/* stars, rings, scrolls */
await p.evaluate("(()=>{S.rings=Object.keys(RINGS).slice(0,2);S.ring=S.rings[1];S.plus={[S.weapon]:3,[S.ring]:2};S.scroll=4;save();window.R=1;})()");const g1=await p.evaluate("JSON.stringify([S.rings,S.ring,S.plus,S.scroll,gearDmg(),maxHp()])");await open();await go();ok(await p.evaluate("JSON.stringify([S.rings,S.ring,S.plus,S.scroll,gearDmg(),maxHp()])")===g1,'stars, rings and scrolls are kept: '+g1);
/* a damaged save still opens */
const e0=errs.length;await p.evaluate("(()=>{const s=JSON.parse(localStorage.getItem(SKEY)),r=s.rings[0];s.sold=[['ring',r]];delete s.rings;s.go={d:s.day,w:{nothing:5},r:{}};s.plus='x';window.save=()=>{};localStorage.setItem(SKEY,JSON.stringify(s));window.onbeforeunload=null;S=JSON.parse(JSON.stringify(s));})()").catch(()=>{});
await open();await go();ok(errs.length===e0&&await p.evaluate("started&&scene==='island'&&Array.isArray(S.rings)&&!!dayOrder()&&!dayOrder().w.nothing"),'a damaged save with a sold ring opens',[errs.slice(e0),await p.evaluate("[S.rings,S.go]")]);
}catch(x){ok(false,'stopped: '+x.message.slice(0,400));}
console.log(errs.length?[...new Set(errs)].join('\n'):'no page errors');console.log(bad?bad+' FAILED':'ALL OK');await b.close();process.exit(bad?1:0);
