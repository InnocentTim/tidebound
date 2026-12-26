/* ================= BRARE TOOLS =================
   Every boss has one very rare thing that changes a job on the island. You own it for good, like an axe: it needs no room in the bag and cannot be sold.
   S.rare = {o:{scythe:1,...}, off:{...}, w:{titan: wins that count for the luck}, t:{titan: best time in seconds}, h: day the handbell rang} */
const BRARE={
  warden:{id:'maul',n:"Warden's Maul",w:'mining',d:'One blow breaks every rock and vein within two steps that your pickaxe is good enough for.',s:'It hums when stone is near.'},
  serpent:{id:'flask',n:"Serpent's Flask",w:'watering',d:'One pour waters the 25 thirsty beds around you, and they stay wet for the next crop too.',s:'It is always full. Nobody knows from where.'},
  mother:{id:'lure',n:"Mother's Lure",w:'fishing',d:'Up to three fish on one line, and the fish of the night bite by day.',s:'It glows a little when you are sad.'},
  keeper:{id:'hbell',n:'Tide Handbell',w:'animals and machines',d:'Once a day: all animals give what they have at once, and every machine is done.',s:'The hens know what it means. They pretend not to.'},
  titan:{id:'scythe',n:"Titan's Scythe",w:'harvest and wood',d:'One swing goes all the way around you. Start on a ripe bed and it harvests, start on a tree or bush and it chops. Hold Act and walk.',s:'It was only ever a toothpick to the Titan.'}
};
const RAREK=['warden','serpent','mother','keeper','titan'],RAREBY={};for(const k of RAREK)RAREBY[BRARE[k].id]=k;
const RLUCK={titan:[4,10,1,30]},RLUCK0=[2.5,20,0.5,50];/* chance, wins until the luck turns, more per win after that, certain at */
function fixRare(s){const q=s.rare&&typeof s.rare==='object'?s.rare:{},r=s.rare={o:{},off:{},w:{},t:{}},N=(v,m)=>Math.max(0,Math.min(m,Math.floor(+v)||0));for(const k of RAREK){const id=BRARE[k].id;if((q.o||{})[id])r.o[id]=1;if((q.off||{})[id])r.off[id]=id==='scythe'&&q.off[id]===2?2:1;const l=RLUCK[k]||RLUCK0;
    /* wins from before 1.42 count, but only until the luck turns */r.w[k]=q.w&&q.w[k]!==undefined?N(q.w[k],999):Math.min(l[1],N(((s.mem||{})[k]||{}).wins,999));const t=N((q.t||{})[k],36000);if(t)r.t[k]=t;}r.h=N(q.h,1e6);r.ht=Math.min(Date.now(),N(q.ht,9e15));}
/* the handbell: once a day, and not again within ten real minutes however often you sleep */
const hbellLeft=()=>{const n=Date.now(),t=S.rare.ht||0;return t<=n?Math.max(0,BOSSREST-(n-t)/1000):0;};
const rareHas=id=>!!(S.rare&&S.rare.o[id]),rareOn=id=>id==='chop'?rareHas('scythe')&&!S.rare.off.scythe:rareHas(id)&&S.rare.off[id]!==1;/* chop: the scythe also takes trees */
/* chance of the next win, in percent */
function rareLuck(k){const [a,b,c,d]=RLUCK[k]||RLUCK0,n=S.rare.w[k]+1;return n>=d?100:a+Math.max(0,n-b)*c;}
let RSHOW=null,RNEWS=0,RNEWK='',FT0=0;
function rareRoll(b){const k=b.kind,r=BRARE[k];if(!r)return;const t=Math.round((performance.now()-FT0)/1000);if(FT0&&t>2&&(!S.rare.t[k]||t<S.rare.t[k]))S.rare.t[k]=t;
  if(rareHas(r.id)||k!=='titan'&&D.floor<S.maxFloor-20)return;const p=rareLuck(k);S.rare.w[k]++;if(Math.random()*100<p)rareGet(k);}
function rareGet(k){const r=BRARE[k];S.rare.o[r.id]=1;RNEWS=Date.now();RNEWK=k;RSHOW={k,t:3.6};logIt('🌟',`${BOSSLINES[k].name} left something behind: the ${r.n}.`);save();}
/* friends in the group read who got it */
const rareCode=()=>Date.now()-RNEWS<40000?RAREK.indexOf(RNEWK)+1:0;
function rareParse(o,q){const n=Number.isInteger(q)&&q>0&&q<=RAREK.length?q:0;if(n&&o.rr!==n)toast(`🌟 ${o.nm||'Your friend'} got the ${BRARE[RAREK[n-1]].n}!`);o.rr=n;}
function rareTick(dt){if(P.rswT>0)P.rswT-=dt;if(!RSHOW)return;const q=RSHOW;q.t-=dt;if(q.t>0)return;if(!started||dead||fighting||INTRO||BUSYP()){q.t=0.5;return;}RSHOW=null;rareShow(q.k);}
const BUSYP=()=>vis('#modal');
function rareShow(k){const r=BRARE[k];SFX.level();emit(P.x,P.y-30,60,['#ffd166','#fff3d8','#e0aaff','#4cc9f0'],260,1.4,5,-20);
  openPanel('🌟 A rare find',b=>{const c=el('div','rarebig');c.style.cssText='text-align:center;padding:8px';c.appendChild(rareImg(r.id,4));b.appendChild(c);note(b,`<div style="text-align:center"><b style="font-size:21px">${r.n}</b><br>from ${BOSSLINES[k].name}<br><br>${r.d}<br><br><i>${r.s}</i></div>`);note(b,`It is yours for good and takes no room in your bag. ${r.id==='hbell'?'You ring it':r.id==='scythe'?'You can switch it off, or to harvest only so it leaves trees alone,':'You switch it on and off'} in ☰ Menu, Journal, Bosses.`);const a=el('div','actions'),g=el('button','btn big','Wow!');g.onclick=()=>{SFX.click();closePanel();};a.appendChild(g);b.appendChild(a);});}
/* ---------- the boss book ---------- */
function rareImg(id,n,dark){const a=rareArt(id),c=document.createElement('canvas');c.width=a.c.width;c.height=a.c.height;c.className='rarei';c.style.imageRendering='pixelated';c.style.display='inline-block';const k=n||2;c.style.width=c.width*k*PSCSS+'px';c.style.height=c.height*k*PSCSS+'px';const g=c.getContext('2d');g.imageSmoothingEnabled=false;g.drawImage(a.c,0,0);if(dark){g.globalCompositeOperation='source-in';g.fillStyle='#8a6a48';g.fillRect(0,0,c.width,c.height);}return c;}
const PSCSS=0.8;
function rareBook(b){b.appendChild(el('div','sh','What they guard'));note(b,'Every boss has one very rare thing. Each win that counts for the day is a new chance, and the longer it takes, the better your luck.');
  for(const k of RAREK){const r=BRARE[k],m=S.mem[k]||{},has=rareHas(r.id),met=m.attempts>0,p=rareLuck(k),t=S.rare.t[k];
    const q=row(b,{icon:'',dim:!has&&!met,title:has?r.n:met?`${r.n} <small>not found yet</small>`:'???',sub:!met&&!has?`Somebody you have not met yet has it. Good for ${r.w}.`:`${has?r.d:`Good for ${r.w}. ${r.d}`}<br>${BOSSLINES[k].name}: ${m.wins||0} win${m.wins===1?'':'s'}${t?`, best time ${clock(t)}`:''}${has?'':` · next win: <b>${+p.toFixed(1)}%</b>`}`,
      btns:!has?[]:r.id==='hbell'?[{l:S.rare.h===S.day?'Rung today':hbellLeft()?`Rests ${clock(hbellLeft())}`:'Ring it',off:S.rare.h===S.day||hbellLeft()>0,f:()=>{closePanel();hbellRing();}}]:[{l:!rareOn(r.id)?'Off':r.id==='scythe'&&!rareOn('chop')?'Harvest only':'On',f:()=>{const v=S.rare.off[r.id];if(v===1)delete S.rare.off[r.id];else S.rare.off[r.id]=r.id==='scythe'&&!v?2:1;SFX.click();save();refresh();}}]});
    const i=q.querySelector('.ri');i.textContent='';i.appendChild(rareImg(r.id,1.4,!has));if(has)q.classList.add('hot');}}
/* ---------- the scythe ---------- */
const SPINR=2.5*T;
function spinGo(kind){P.rswT=P.rswM=0.4;P.rswK=kind;P.toolT=0.4;P.toolM=0.4;P.toolK='rare';noise(0.18,0.13,kind==='maul'?260:1500,kind==='maul'?'lowpass':'bandpass');tone(kind==='maul'?90:420,0.2,'triangle',0.05,kind==='maul'?-40:380);rumble(0.25,60);}
const inSpin=(x,y,r)=>Math.hypot(x-P.x,(y-P.y)*1.1)<=(r||SPINR);
function spinFruit(){if(HM===S&&!away())for(const o of yard().trees)if(fruitLeft(o)<=0){const m=mc(o);if(inSpin(m.x,m.y)&&bagRoom(fruitOf(o)[0])>0)pickFruit(o);}}
/* from a ripe bed: every ripe bed around you. Trees stay */
function spinReap(){if(P.rswT>0)return;spinGo('scythe');let n=0,full=null;S.plots.forEach((p,i)=>{const q=PLOT_POS[i];if(!q||!p.c||!plotReady(p)||!inSpin(q.x,q.y))return;if(bagRoom(p.c)<=0){full=p.c;return;}if(reap(i))n++;});spinFruit();if(full&&!n)bagStop(full);checkQuests();save();}
/* from a tree or a bush: all of them take the blow together */
function spinChop(){if(P.rswT>0)return;spinGo('scythe');const lv=toolLv('axe'),pw=(1.4+lv*0.6)*(pk('gather',6,0)?1.5:1),l=[];for(const o of HM.deco){const w=WILD[o.t];if(w&&w.k==='axe'&&!isCut(o)&&edgeGap(o)<=SPINR-14&&gObj.get(gk(o.x,o.y))===o)l.push([o,w]);}
  for(const [o,w] of l){const q=wildAt(o),h=(HITS.get(o)||0)+pw;HITS.set(o,h);SHK.set(o,time+0.25);emit(q.x,q.y-(w.low?10:24),4,['#c98f5b','#6cbd55','#e8c08c'],130,0.4,3,260);if(h>=w.hp){HITS.delete(o);wildDone(o,w,q);}}
  if(away()&&!atLost()&&RPL)for(const q of [...RPL.big])if(q.k==='stump'&&bigUp(q)&&lv>=BIGLV.stump[1]&&inSpin(q.x,q.y))bigHit(q,pw);
  spinFruit();THIT.axe();TOOLHOLD=null;}
/* the maul: every rock and vein within two steps, if the pickaxe is good enough for it */
function maulGo(){if(P.rswT>0)return;spinGo('maul');const lv=toolLv('pick'),R=2*T+10;addShake(5);emit(P.x,P.y+4,22,['#aeb5bd','#dfe3e7','#8b929c'],260,0.5,4,120);
  if(scene==='dungeon'&&D){for(const n of [...D.nodes])if(n.ore&&n.hp>0&&ORES[n.kind].lv<=lv&&inSpin(n.x,n.y,R))oreDone(n);}
  else{for(const o of [...HM.deco]){const w=WILD[o.t];if(w&&w.k==='pick'&&!isCut(o)&&edgeGap(o)<=R-14&&gObj.get(gk(o.x,o.y))===o)wildDone(o,w,wildAt(o));}
    if(away()&&!atLost()&&RPL){for(const n of [...RPL.veins])if(veinUp(n)&&ORES[n.kind].lv<=lv&&inSpin(n.x,n.y,R))oreDone(n);for(const q of [...RPL.big])if(q.k!=='stump'&&bigUp(q)&&lv>=BIGLV[q.k][1]&&inSpin(q.x,q.y,R+14))bigHit(q,6);}}
  SFX.slam();TOOLHOLD=null;}
/* ---------- the flask: the 25 thirsty beds closest to you ---------- */
function pourList(i){const a=S.plots[i],l=[];S.plots.forEach((p,k)=>{if(!p.c||p.w&&(!tideCan()||p.ti)||plotReady(p))return;const d=Math.hypot(p.x-a.x,p.y-a.y);if(d<=5.5)l.push([d,k]);});return l.sort((x,y)=>x[0]-y[0]).slice(0,25).map(q=>q[1]);}
function pourFx(l){for(const k of l){const q=PLOT_POS[k];S.plots[k].fk=1;if(q)emit(q.x,q.y-6,6,['#4cc9f0','#ade8f4','#ffffff'],90,0.6,4,160);}SFX.splash();}
/* ---------- the lure ---------- */
const lureN=()=>!rareOn('lure')?0:Math.random()<0.15?2:Math.random()<0.35?1:0;
/* ---------- the handbell ---------- */
function hbellRing(){if(!rareHas('hbell')||S.rare.h===S.day)return;if(hbellLeft()){toast(`🔔 The bell still hums. It can ring again in ${clock(hbellLeft())}.`);return;}if(HM!==S||away()||scene==='dungeon'){toast('🔔 Nobody here knows this bell. Ring it on your own island.');return;}
  S.rare.h=S.day;S.rare.ht=Date.now();[0,0.35,0.8].forEach((t,i)=>{tone([1320,1100,1480][i],0.9,'sine',0.09,-30,t);tone([2640,2200,2960][i],0.5,'sine',0.03,0,t);});let n=0,m=0,left=0;
  for(const p of S.pets){if(!p.at)continue;if(bagRoom(PETS[p.k].out)<=0){p.at=Math.min(p.at,Date.now());left++;continue;}p.at=Math.min(p.at,Date.now());petGive(p);n++;}
  for(const o of S.deco){if(!o.m)continue;o.m.end=Math.min(o.m.end,Date.now());if(bagRoom(o.m.o)<=0){left++;continue;}const q=mc(o);machTake(o,{x:q.x,y:q.y});if(!o.m)m++;}
  toast(n+m?`🔔 ${n?`${n} animal${n===1?'':'s'} came running`:''}${n&&m?', and ':''}${m?`${m} machine${m===1?' was':'s were'} done at once`:''}.${left?' Your bag is full, the rest waits there.':''}`:left?'🔔 Everything is ready, but your bag is full.':'🔔 It rings beautifully. Nobody had anything for you: feed the animals and fill the machines first.');save();}
/* ---------- drawing ---------- */
const RARTS={
  scythe:g=>{strk(g,'#4a2a18',8,-16,0,12,-60);strk(g,'#a9713f',4,-16.5,-1,11.5,-60);strk(g,'#4a2a18',6,-10,-22,0,-20);strk(g,'#c98f5b',3,-10,-22,0,-20);poly(g,'#23404a',14,-66,-6,-70,-24,-62,-34,-46,-37,-30,-26,-42,-12,-52,10,-56);poly(g,'#3fa7a0',12,-64,-6,-67,-22,-60,-31,-46,-34,-36,-24,-48,-10,-56,10,-59);poly(g,'#a8f0dc',-6,-67,-22,-60,-31,-46,-35,-34,-29,-50,-20,-60,-8,-65);ell(g,12,-61,6,6,'#8a5a1a');ell(g,11,-62,4,4,'#ffd166');},
  maul:g=>{strk(g,'#4a2a18',8,0,0,0,-46);strk(g,'#a9713f',4,-0.6,0,-0.6,-46);box(g,'#33304a',-22,-66,44,26);box(g,'#6c7590',-22,-66,38,20);box(g,'#a9b4c8',-22,-66,38,5);box(g,'#33304a',-8,-66,16,26);box(g,'#c98a2c',-6,-66,11,26);box(g,'#ffd166',-6,-66,5,26);ell(g,-15,-53,3.5,3.5,'#7fe0f0');ell(g,14,-53,3.5,3.5,'#4aa0c0');},
  flask:g=>{ell(g,0,-20,21,20,'#1f4a5a');ell(g,-1,-21,18,17,'#2f8fa8');ell(g,-1,-15,16,11,'#4cc9f0');box(g,'#ade8f4',-13,-22,24,3);ell(g,-8,-29,4,5,'#d8f8ff');box(g,'#1f4a5a',-8,-52,16,16);box(g,'#5fc0d0',-6,-52,10,16);box(g,'#8a5a1a',-10,-56,20,6);box(g,'#ffd166',-10,-56,14,3);strk(g,'#2c6b3e',5,-20,-14,-24,-34,-8,-44,10,-42);strk(g,'#6fc25a',2.5,-20,-14,-24,-34,-8,-44,10,-42);ell(g,12,-42,5,4,'#4f9a4a');box(g,'#ffe066',12,-44,3,3);},
  lure:g=>{strk(g,'#4a2a18',5,0,-62,0,-50);ell(g,0,-52,6,5,'#8a5a1a');ell(g,-1,-53,4,3,'#ffd166');ell(g,0,-32,17,18,'#5a2a5e');ell(g,-1,-33,14,15,'#a8509a');ell(g,-1,-32,10,11,'#ffd98a');ell(g,-3,-35,5,5,'#fff6d8');strk(g,'#5a2a5e',4,-8,-16,-11,-5);strk(g,'#a8509a',4,0,-15,0,0);strk(g,'#5a2a5e',4,8,-16,11,-5);strk(g,'#c9d6e0',3,16,-28,24,-20,20,-10,14,-14);},
  hbell:g=>{strk(g,'#4a2a18',9,0,-62,0,-42);strk(g,'#a9713f',5,-1,-61,-1,-43);poly(g,'#5a3a14',-9,-46,9,-46,15,-22,23,-8,-23,-8,-15,-22);poly(g,'#c98a2c',-7,-44,7,-44,12,-22,19,-10,-20,-10,-13,-22);poly(g,'#ffd166',-6,-44,-1,-44,-4,-22,-8,-10,-18,-10,-12,-22);box(g,'#5a3a14',-23,-12,46,5);box(g,'#e2a83c',-22,-12,42,2);ell(g,0,-4,5,5,'#4a5a6a');box(g,'#4fb0a0',-9,-28,17,3);}
};
const rareArt=id=>iart('rare_'+id,86,84,g=>RARTS[id](g));
/* the swing is drawn beforehand in eight directions, so that every pixel stays whole */
const spinArt=(id,i)=>iart('spin_'+id+i,140,140,g=>{g.translate(0,-70);g.rotate(i*Math.PI/4);g.translate(id==='scythe'?10:0,-4);RARTS[id](g);});
function drawSpin(front){if(!(P.rswT>0))return;const u=1-P.rswT/P.rswM,id=P.rswK,i=Math.floor(u*9)%8,a=i*Math.PI/4,back=i>1&&i<7?0:1;if(!!front===!!back&&id==='scythe')return;
  if(front)for(let k=0;k<46&&k<u*52+8;k++){const b=a-Math.PI/2-k*0.085,f=1-k/46;for(let z=0;z<3;z++){if(z>f*3)break;const r=(id==='maul'?SPINR*(0.3+u*0.55):SPINR*0.94)-z*PS*2.4,n=f>0.6?3:f>0.25?2:1;cx.globalAlpha=0.9*f+0.08;box(cx,z?z>1?'#3fa7a0':'#7fe0c8':'#e8fff6',Math.round((P.x+Math.cos(b)*r)/PS)*PS,Math.round((P.y-8+Math.sin(b)*r*0.78)/PS)*PS,PS*n,PS*n);}}cx.globalAlpha=1;
  drawArt(id==='maul'?rareArt('maul'):spinArt(id,i),P.x+(id==='maul'?(P.fx<0?-22:22):0),P.y+(id==='maul'?(u<0.4?-30:8):56));}
