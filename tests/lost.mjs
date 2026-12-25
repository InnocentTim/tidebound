// Losing alone, against every boss and against monsters: the player must always get a Respawn button that works. Needs TB_SAVE=<a save as json> and tidebound.html (sh src/build.sh).
import {chromium} from 'playwright';import fs from 'fs';import path from 'path';
const save=JSON.parse(fs.readFileSync(process.env.TB_SAVE)),errs=[];let bad=0;const ok=(c,t,x)=>{console.log((c?'ok   ':'FAIL ')+t+(c?'':' -> '+JSON.stringify(x)));if(!c)bad++;},zz=t=>new Promise(r=>setTimeout(r,t));
const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium'}),p=await b.newPage({viewport:{width:640,height:360}});p.setDefaultTimeout(5000);p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+path.resolve(process.env.GAME||'tidebound.html'));await zz(700);
await p.evaluate(s=>{const e=plImport(s);plLoad(e.id);for(const k in S)if(/^(new\d+|newLand|news13|whats)$/.test(k))delete S[k];startGame();},save);await zz(900);await p.evaluate('closePanel()');
const src=await p.evaluate("Object.fromEntries(Object.keys(BOSSLINES).map(k=>[k,Object.keys(BOSSLINES[k].cause||{})]))");
const run=async(n,f,how)=>{const e0=errs.length;await p.evaluate(`S.bossAt={};S.bossT={};S.gold=1000;P.hp=maxHp();coEnter(${f})`);await zz(200);
  if(await p.evaluate('!!D.boss')){for(let i=0;i<60&&!await p.evaluate('fighting');i++)await zz(80);}
  await p.evaluate(`P.inv=0;P.shieldT=0;P.dashT=0;hurt(1e6,${JSON.stringify(how)})`);const t=p.locator('#death button',{hasText:'Respawn'});let seen=true;try{await t.click({timeout:4000});}catch(e){seen=false;}await zz(150);
  const s=await p.evaluate("[scene,dead,P.hp>0]");ok(seen&&s[0]==='island'&&!s[1]&&s[2]&&errs.length===e0,`${n} (${how}): Respawn works`,[seen,s,errs.slice(e0)]);if(!seen){await p.evaluate("document.querySelector('#death').style.display='none';respawn()").catch(()=>{});}};
try{for(const[k,f]of [['warden','5'],['serpent','10'],['mother','15'],['keeper','20'],['titan','RAIDF']]){const real=await p.evaluate(`bossKind(${f})`);ok(real===k,`floor ${f} is the ${k}`,real);for(const how of [src[k][0],src[k][src[k].length-1]])await run(k,f,how);}
await run('a monster on B3','3','crab');await run('a monster in Fire Mountain','LV0','cinder');
/* what a monster's element did to you stays in the Grotto */
await p.evaluate("coEnter(3);for(const e in TOUCH)P[TOUCH[e][0]]=30;goIsland()");await zz(200);const left=await p.evaluate("Object.keys(TOUCH).filter(e=>P[TOUCH[e][0]]>0)");ok(!left.length,'at home nothing of it is left',left);}catch(x){ok(false,'stopped: '+x.message.slice(0,400));}
console.log(errs.length?[...new Set(errs)].join('\n'):'no page errors');console.log(bad?bad+' FAILED':'ALL OK');await b.close();process.exit(bad?1:0);
