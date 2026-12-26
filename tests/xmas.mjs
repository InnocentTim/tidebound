// Christmas and New Year follow the clock of the device: the dates in four time zones, one present a day, midnight paid once, and nothing twice after a restart. Needs `wrangler dev` on port 8080 and TB_SAVE=<a save as json>.
import {chromium} from 'playwright';import fs from 'fs';
const save=JSON.parse(fs.readFileSync(process.env.TB_SAVE)),errs=[];let bad=0;const ok=(c,t,x)=>{console.log((c?'ok   ':'FAIL ')+t+(c?'':' -> '+JSON.stringify(x)));if(!c)bad++;},zz=t=>new Promise(r=>setTimeout(r,t));
const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium'});
const at=(...d)=>`XT.now=new Date(${d.join()}).getTime();XT.t=0;`;/* month from 0, in the time of the device */
const page=async tz=>{const c=await b.newContext({viewport:{width:640,height:360},serviceWorkers:'block',timezoneId:tz}),p=await c.newPage();p.setDefaultTimeout(5000);p.on('pageerror',e=>errs.push(tz+': '+e.message));
  p.open=async()=>{await p.goto('http://127.0.0.1:8080/');await zz(700);};p.go=async()=>{await p.evaluate('startGame()');await zz(900);await p.evaluate('closePanel()');};p.till=async(e,n=40)=>{for(let i=0;i<n;i++){if(await p.evaluate(e))return true;await zz(150);}return false;};
  await p.open();await p.evaluate(s=>{const e=plImport(s);plLoad(e.id);for(const k in S)if(/^(new\d+|newLand|news13|whats)$/.test(k))delete S[k];delete S.x;fixX(S);},save);await p.go();return p;};
try{
for(const tz of ['America/Curacao','Europe/Amsterdam','Asia/Tokyo','Pacific/Auckland']){const p=await page(tz),r=await p.evaluate(`(()=>{const o=[];for(const d of [[2026,10,30,12],[2026,11,15,5,59],[2026,11,15,6,0],[2026,11,25,12],[2026,11,31,5,59],[2026,11,31,6,0],[2026,11,31,23,59],[2027,0,1,0,0],[2027,0,1,5,59],[2027,0,1,6,0],[2027,5,31,12]]){XT.now=new Date(...d).getTime();XT.t=0;o.push(xDay()||'-');}return o.join();})()`);
  ok(r==='-,-,xmas,xmas,xmas,nye,nye,nye,nye,-,-',tz+': Christmas and New Year begin and end at the right hour',r);
  const l=await p.evaluate(`(()=>{const o=[];for(const d of [[2026,11,31,23,59,50],[2027,0,1,0,0,5]]){XT.now=new Date(...d).getTime();XT.t=0;o.push(Math.round(xLeft()/1000),xYear());}return o.join();})()`);ok(l==='10,2027,-5,2027',tz+': the countdown ends at midnight there',l);await p.context().close();}
const p=await page('America/Curacao');
/* the presents */
const near='(()=>{const t=xTree();P.x=t.x;P.y=t.y+14;return xAct();})()';
await p.evaluate(at(2026,11,26,12)+"S.x.e=S.day;scene='island'");ok(await p.evaluate('!!xTree()'),'there is room for the tree on a full island');
ok(await p.evaluate(`(${near}||{}).l`)==='Open a present','a present lies under the tree',await p.evaluate(`(${near}||{}).l`));
await p.evaluate('xGift();closePanel()');ok(await p.evaluate('S.bulbs.xtree0>0&&S.x.c===1'),'the first one is the cactus with lights');
ok(await p.evaluate(`(${near}||{}).l`)!=='Open a present','there is no second one on the same day');
await p.open();await p.evaluate(at(2026,11,26,18));await p.go();ok(await p.evaluate(`S.x.g===20261226&&(${near}||{}).l!=='Open a present'`),'and not after a restart either',await p.evaluate('S.x'));
await p.evaluate(at(2026,11,27,0,1));ok(await p.evaluate(`(${near}||{}).l`)==='Open a present','the next day there is a new one');
const n=await p.evaluate(`(()=>{const o=[];for(let i=0;i<20;i++){XT.now=new Date(2026,11,15+i%16,12).getTime();XT.t=0;S.x.g=0;xGift();closePanel();o.push(S.x.c);}return o.length;})()`);ok(n===20&&!errs.length,'twenty presents in a row all open',errs);
/* the four events */
for(const k of ['star','marco','snow','santa']){const r=await p.evaluate(`(()=>{${at(2026,11,26,12)}XE=null;P.hp=maxHp();return xStart('${k}')&&!!XE;})()`);ok(r,'it happens: '+k);await zz(700);if(k==='marco')await p.evaluate('for(let i=0;i<5&&XE;i++)xPull()');if(k==='snow'){await p.evaluate('xNose()');await zz(2400);await p.evaluate('xNose()');}if(k==='star')await p.evaluate('XE.rest=9;P.x=XE.x;P.y=XE.y');if(k==='santa')await p.evaluate('XE.t=91');ok(await p.till('XE===null'),'and it ends: '+k,await p.evaluate('XE'));}
/* midnight, seen live and only once */
await p.evaluate(at(2026,11,31,12));ok(await p.till('S.bulbs.fwbox0===1'),"New Year's Eve brings one box of fireworks",await p.evaluate('[S.x,S.bulbs.fwbox0,xFree()]'));
await p.evaluate(`window.M0=[S.gold,S.inv.gem||0];`+at(2026,11,31,23,59,58));await zz(400);ok(await p.evaluate('S.gold===M0[0]&&S.x.m!==2027'),'nothing is paid before midnight');
await p.evaluate(at(2027,0,1,0,0,1));ok(await p.till('S.x.m===2027'),'midnight comes');const w=await p.evaluate('[S.gold-M0[0],(S.inv.gem||0)-M0[1]]');ok(w[0]===1000&&w[1]===3,'it pays 1000 gold and three gems',w);
await zz(600);ok(await p.evaluate('S.gold-M0[0]===1000'),'once');const g=await p.evaluate("(save(),[S.gold,S.inv.gem].join())");await p.open();await p.evaluate(at(2027,0,1,0,0,30));await p.go();await zz(500);ok(await p.evaluate('[S.gold,S.inv.gem].join()')===g&&await p.evaluate('S.x.m===2027&&S.x.y===2027&&S.bulbs.fwbox0===1'),'and not again after a restart',await p.evaluate('[S.x,S.bulbs.fwbox0]'));
await p.evaluate(at(2027,0,1,6,1));await zz(400);ok(await p.evaluate(`!xDay()&&!xAct()&&xHat('teo')==='teo'&&!!S.bulbs.xtree0`),'afterwards it is all gone, and what you got stays');
/* midnight comes wherever you are, also late in the night, and never twice */
const mid=async(t,set,when,back)=>{await p.evaluate('closePanel();delete S.x.m;XSHOW=0;'+at(2026,11,31,23,59,58)+set);await zz(300);const g=await p.evaluate('[S.gold,S.inv.gem||0]');await p.evaluate(when);await p.till('S.x.m===2027');await zz(400);const h=await p.evaluate('[S.gold,S.inv.gem||0]');ok(h[0]-g[0]===1000&&h[1]-g[1]===3,'midnight is paid once '+t,[g,h]);await p.evaluate(back);await zz(500);const i=await p.evaluate('S.gold');ok(i===h[0],'and not again afterwards',[h[0],i]);};
const T1=at(2027,0,1,0,0,1);await mid('with a menu open',"openPanel('Test',b=>note(b,'open'));",T1,'closePanel()');await mid('while building','startGarden();',T1,'endBuild(true)');await mid('in the Quarry',"wildShow('quarry');goIsland({x:RPL.cart.x,y:RPL.cart.y+26});",T1,'landOff();goIsland()');await mid('for who comes at five in the morning','',at(2027,0,1,5,0),'0');
await p.evaluate('delete S.x.m;'+at(2027,0,1,6,0,5));await zz(400);ok(!(await p.evaluate('S.x.m')),'after six in the morning it is over');
/* a damaged note still opens */
await p.evaluate("(()=>{const s=JSON.parse(localStorage.getItem(SKEY));s.x={g:'x',c:-4,e:null,m:1e12,z:5};localStorage.setItem(SKEY,JSON.stringify(s));window.save=()=>{};window.onbeforeunload=null;})()");const e0=errs.length;await p.open();await p.go();ok(errs.length===e0&&await p.evaluate('started&&typeof S.x==="object"&&S.x.z===undefined'),'a damaged Christmas note does not stop the game',[errs.slice(e0),await p.evaluate('S.x')]);
}catch(x){ok(false,'stopped: '+x.message.slice(0,400));}
console.log(errs.length?[...new Set(errs)].join('\n'):'no page errors');if(errs.length)bad++;console.log(bad?bad+' FAILED':'ALL OK');await b.close();process.exit(bad?1:0);
