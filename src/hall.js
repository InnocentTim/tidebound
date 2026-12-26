/* ================= HALL: the practice hall, the masters of the three paths, two ways to use a skill, deeds, the duel and three capes =================
   A floor of its own (HALLF) without loot, experience, kills, boss memory or records. Nobody can be knocked out in here.
   S.hall = {l: {path: bits of the lessons done}, n: counters of the deeds, t: {path: {skill: 0 or 1}}, d: {path: 1 = duel won}, c: {path: day the cape was ordered}} */
const CMAS={warrior:'dante',mage:'ines',ranger:'soraya'},HALLK=Object.keys(CMAS),hallS=()=>S.hall=S.hall||{l:{},n:{},t:{},d:{},c:{}};
const inHall=()=>scene==='dungeon'&&!!D&&!!D.hall,cmHere=c=>typeof loveHere==='function'&&!!S.came&&S.came[CMAS[c]]!==undefined&&loveHere(CMAS[c]);
const bitN=n=>{let k=0;for(;n;n>>=1)k+=n&1;return k;};
const HVOICE={
  warrior:{hi:'I do not fight. I count. Come in, and listen to your own feet.',tip:['You hit on one. Everybody hits on one. It is waiting for you on one.','Do not look at the claw. Listen to it breathe in.','The pause is also a note. Play it.'],
    ask:'Now me. I will strike on the beat. That is the only thing I tell you.',win:'You came in on the pause. Finally somebody who listens. Take it, before I start to cry in four quarters.',lose:{jab:'You stood still on one and on two. I counted.',whirl:'You came in on four. Four is mine.',x:'You were ahead of the beat the whole time.'},won:'You hear it now. I have nothing to teach a person who hears it.'},
  mage:{hi:'Sit down. No, stand. Magic is patience, but not that much patience.',tip:['Water first, then storm. The other way round it is only noise.','You have six spells and you used one of them nine times. I wrote it down.','Look at what is still wet before you speak.'],
    ask:'Now show me. I always put one thing down before the other. Everybody does. Few people watch for it.',win:'You waited for my second word. In twenty years, two people waited for it. You are the third.',lose:{wet:'You stepped in the water. The water was the question.',storm:'You were wet, and you stayed. I wrote it down.',bolt:'Small things, in a line. You walked along the line.',x:'You answered before I had asked.'},won:'I put your name in my book. In ink.'},
  ranger:{hi:'Breathe out. Good. That was the first lesson, the rest is walking.',tip:['You shot while breathing in. I heard it from the beach.','Do not chase it. Be where it is going.','A bow is a long arm. Why do you stand so close?'],
    ask:'Now you hunt me. I am never where you aim. But I am honest: I always look there first.',win:'You shot where I looked. Not where I was. That is all there is to know.',lose:{shot:'One arrow, and you walked into it. Walk across, never along.',fan:'You stood in the middle of the fan. The edges are empty.',snare:'You did not look at the ground. The ground always tells.',x:'You were loud.'},won:'I could not find you this morning. I looked for an hour. Well done.'}};
/* ---------- the four lessons ---------- */
const HLES=[{n:'Move out of it',n2:'dodge at the last moment',need:2,how:c=>`Go to the figure with the wooden swords. A red circle shows where it strikes. Use ${c==='mage'?'Teleport':'Dash'} at the very last moment: time slows down, and you get energy back.`},
  {n:'Two things together',n2:'make a reaction',need:1,how:()=>'Hit the straw figure with one element, then with another. The two bowls lend you fire and water: stand next to one, strike, then go to the other. Water and fire make steam.'},
  {n:'Break it open',n2:'break the guard, then hit it 3 times',need:4,how:()=>'The figure with the shield has one weakness, and Act changes it. That element, reactions and different skills in a row fill the yellow bar. When the guard breaks, everything you do counts much more.'}];
const HLES4={warrior:{n:'Do not repeat yourself',n2:'three different skills in a row',need:1,how:()=>'Hit the straw figure with three different skills, without a long pause. Every new one hits harder than the last. The same one twice does not count.'},
  mage:{n:'All of them at once',n2:'catch three with one spell',need:1,how:()=>'Three small ones stand close together. Hit all three with one single spell. Tide Orb bursts wide enough.'},
  ranger:{n:'Shoot, walk, shoot',n2:'hit from far, move, hit again',need:2,how:()=>'Hit something from far away, walk a few steps, and hit again from far away within three seconds. Never stand where you shot from.'}};
const hles=(c,k)=>k===3?HLES4[c]:HLES[k],lesN=c=>bitN((S.hall&&S.hall.l[c])||0);
/* ---------- deeds: good play, not hours. Each one opens the next technique ---------- */
const HN=k=>(S.hall&&S.hall.n[k])||0,dUp=(k,n)=>{if(inHall())return;const h=hallS(),c=curCls(),b=deedsN(c);h.n[k]=(h.n[k]||0)+(n||1);deedSay(c,b);};
const DEEDS={all:{1:['The four lessons',c=>[lesN(c),4]],2:['10 perfect dodges',()=>[S.stats.perfect||0,10]],4:['Break the guard of a boss 5 times',()=>[HN('g'),5]],6:['Beat a boss and be hit less than three times',()=>[HN('b3'),1]]},
  warrior:{3:['Hit three at once, 25 times',()=>[HN('tri'),25]],5:['Turn or block 15 blows',()=>[HN('turn'),15]]},
  mage:{3:['Make 10 different reactions',()=>[bitN(HN('re')),10]],5:['Hit five with one spell',()=>[HN('five'),1]]},
  ranger:{3:['Hit 40 times from far away',()=>[HN('far'),40]],5:['Beat 8 in a row without being hit, on B8 or deeper',()=>[Math.max(HN('clean')?8:0,CLEAN),8]]}};
let CLEAN=0,DCAST={};
const deedsOf=c=>[1,2,3,4,5,6].map(i=>DEEDS.all[i]||DEEDS[c][i]),deedOk=(c,q)=>{const [a,b]=q[1](c);return a>=b;};
function deedsN(c){return deedsOf(c).filter(q=>deedOk(c,q)).length;}
function deedSay(c,b){const n=deedsN(c);if(n>b)setTimeout(()=>{if(!started)return;SFX.win();const s=TECHK[c][n-1];toast(`🎯 A deed for your path! ${s?`${SKILLS[s].n} can now be used in two ways. Look at the Grotto, under Practice.`:''}`);},900);}
/* what a landed hit tells about the player */
function deedHit(t,s){if(inHall()||t.node||!s)return;const c=curCls(),k=CAST[s]||0;let q=DCAST[s];if(!q||q.k!==k)q=DCAST[s]={k,l:new Set(),d:0};if(q.l.has(t))return;q.l.add(t);
  if(c==='warrior'&&q.l.size===3)dUp('tri');if(c==='mage'&&q.l.size===5&&s!==primSkill()&&!HN('five'))dUp('five');if(c==='ranger'&&q.l.size===1&&dist(P,t)>270&&HN('far')<40)dUp('far');}
function deedReact(r){if(inHall()){hallReact(r);return;}const h=hallS(),c=curCls(),b=deedsN(c),i=RK.indexOf(r);if(i<0||HN('re')&(1<<i))return;h.n.re=HN('re')|(1<<i);if(c==='mage')deedSay(c,b);}
function deedKill(){if(!D||D.hall||curCls()!=='ranger'||depOf(D.floor)<8||HN('clean'))return;CLEAN++;if(CLEAN>=8){CLEAN=0;dUp('clean');}}
/* ---------- two ways to use a skill. -1 = as you learned it ---------- */
const TECH={warrior:{whirl:['Wide water','Reaches a third farther, and you wait longer for it','Pull of the sea','Drags them in before it hits'],dash:['Long run','A third farther','Two steps','Short, but you can do it twice'],
    parry:['Sharp answer','A shorter moment, and a much harder blow back','Calm answer','A longer moment. No blow back, but 45 energy'],quake:['Deep shock','Stuns nearly twice as long, hits a little softer','Broken ground','Leaves ground that slows them for 5 seconds'],
    anchor:['Hold fast','What you pull in is stunned longer','Let it pull you','You fly to it, and nothing hits you on the way'],warcry:['Alone','+42% damage, but only for 6 seconds','Long breath','+20% damage for 13 seconds']},
  mage:{orb:['Heavy tide','Slow, big and strong. Best against groups','Quick tide','Fast, small, and sooner back. Best against bosses'],blink:['Arrive loud','The blast where you land is stronger','Leave loud','The blast stays where you left, and is wider'],
    pool:['Deep water','Wider, stays where it is','Tame water','Follows you around'],storm:['Many tongues','Hits six, a little softer','One word','Hits the nearest one three times'],
    fring:['Winter','Wider around you','Frozen aim','Bursts at your target instead of around you'],bubble:['Thick skin','Holds half as much again, for 7 seconds','Thin skin','Holds less, but for 25 seconds']},
  ranger:{volley:['Wide fan','Seven arrows, far apart','Tight fan','All five straight ahead'],dash:['Leave something','A small snare stays where you started','Quick hand','Your next arrow hits 35% harder'],
    trap:['One, for long','Holds almost four seconds, but only a small spot','Many, for short','A wide snare that holds a moment'],arain:['Follow','The rain runs after its target','Stay','Stays where it falls, wider and harder'],
    buoy:['Stubborn','Bobs for 8 seconds','Surprise','Bursts after 4 seconds'],mark:['Open wound','+30% damage instead of 20%','Heavy mark','+10% damage, and the marked one is slowed']}};
const TECHK={warrior:Object.keys(TECH.warrior),mage:Object.keys(TECH.mage),ranger:Object.keys(TECH.ranger)};
const tq=s=>{const l=S.hall&&S.hall.t[curCls()];return l&&l[s]!==undefined?l[s]:-1;},tqp=(s,a,b,o)=>{const q=tq(s);return q===0?a:q===1?b:o;};
const techCd=s=>s==='whirl'?tqp(s,1.2,1,1):s==='orb'?tqp(s,1.25,0.78,1):1,techOpen=(c,s)=>TECHK[c].indexOf(s)<deedsN(c);
function techSet(c,s,i){const t=hallS().t;t[c]=t[c]||{};if(!techOpen(c,s))return false;if(i<0)delete t[c][s];else t[c][s]=i;save();return true;}
/* a dash that can be done twice: the second one within two seconds */
function dash2(){if(P.d2>time){P.d2=0;P.cd.dash=skillCd('dash')*1.35;}else{P.d2=time+2;P.cd.dash=0.28;}}

/* ---------- the place ---------- */
function enterHall(){if(CO.run||buildMode){toast('Finish what you are doing first.');return;}closePanel();if(scene==='house')goIsland();enterFloor(HALLF);}
const HSPD=[['slow',1.35],['quick',0.95],['very quick',0.65]];
function hallFig(t,x,y,r,o){return Object.assign({t,x:x*T,y:y*T,r,hp:1000,max:1000,dmg:0,spd:0,hurtT:0,hitCd:0,wob:0,st:'move',stT:1.5,vx:0,vy:0,dir:1,aggro:false,lx:x*T,ly:y*T,brk:0,stag:0},o);}
function hallIn(){const c=curCls();D.down={x:13*T,y:7.5*T};D.tre=1;D.need=0;D.hall={c,hp:P.hp,en:P.en,m:cmHere(c)?CMAS[c]:null,sp:0,wk:hallWeak(),les:-1,pr:0,log:[],last:[],re:'',du:null,far:null,mx:4.8*T,my:5.4*T};
  D.mobs=[hallFig('straw',12.5,4.9,16),hallFig('spar',12.5,11,17),hallFig('gfig',18.5,11,18),hallFig('mini',19,4.2,11),hallFig('mini',20.1,4.7,11),hallFig('mini',19.3,5.3,11)];
  D.wells=[{el:'fire',x:8.8*T,y:3.2*T,on:0},{el:'water',x:16*T,y:3.2*T,on:0}];P.x=3.2*T;P.y=7.5*T;P.en=maxEn();
  const v=HVOICE[c];setTimeout(()=>{if(inHall())hallSay(D.hall.m?pick([v.hi,...v.tip]):'Nobody is here yet, only straw. Straw is patient.');},900);}
/* the first element this player can make is a good weakness to start with */
function hallWeak(){for(const s of [primSkill(),...slotNow()])if(s){const e=elOf(s);if(e&&ELS[e]&&e!=='none')return e;}return'fire';}
function hallSay(s){const h=D&&D.hall;if(!h)return;h.say={s,t:Math.min(9,2.5+s.length*0.055)};}
function hallOut(){const h=D&&D.hall;if(!h)return;P.hp=Math.max(1,Math.min(maxHp(),h.hp));P.en=Math.min(maxEn(),h.en);P.edgeT=0;P.inv=Math.max(P.inv,1);}
/* ---------- hits ---------- */
function hallHit(t,d,s,el,crit,small,col){const h=D.hall,U=h.du;if(!(t.hp>0))return;t.hurtT=0.1;const show=n=>popText(t.x+rnd(-12,12),t.y-t.r-14,String(Math.max(1,Math.round(n)))+(crit?'!':''),crit?'#ffd166':'#fff',crit);
  if(t.t==='duel'){if(!U||U.ph!=='fight')return;d=10*d/((15+gearDmg())*dmgMul());d*=t.open>0?1.7:0.7;t.hp-=d;show(d);emit(t.x,t.y-14,small?2:6,[col||'#fff','#ffffff'],160,0.3,3);SFX.hit();if(t.hp<=0){t.hp=1;duelRound(true);return;}if(s&&el)applyEl(t,el,d);if(t.stun>0.25)t.stun=t.stT>0&&t.st==='tele'?0:0.25;return;}
  if(t.t==='gfig'){const open=t.stag>0;d*=open?GUARD_OPEN:GUARD_UP;if(!open&&s){let n=el&&el===h.wk?(small?2:SKILLS[s].cost?15:6):0;if(CHAIN.n>1&&t.lc!==s+CAST[s]){t.lc=s+CAST[s];n+=2+CHAIN.n;}if(n)hallGuard(t,n);}else if(open&&s&&h.les===2&&h.pr>0)hallStep1(2);}
  h.log.push([time,d]);h.last.unshift([s?SKILLS[s].e:'·',Math.round(d)]);h.last.length=Math.min(10,h.last.length);show(d);emit(t.x,t.y-10,small?2:6,['#e8c878','#ffffff'],150,0.35,3,200);SFX.hit();
  if(s){const k=CAST[s]||0;if(!h.cs||h.cs.s!==s||h.cs.k!==k)h.cs={s,k,l:new Set()};h.cs.l.add(t);
    if(h.les===3){if(h.c==='mage'&&s!==primSkill()&&h.cs.l.size>=3)hallStep1(3);if(h.c==='warrior'&&CHAIN.n>=3)hallStep1(3);
      if(h.c==='ranger'&&dist(P,t)>230&&h.fk!==s+k){h.fk=s+k;if(h.far&&time-h.far.t<3&&Math.hypot(P.x-h.far.x,P.y-h.far.y)>44)hallStep1(3);h.far={x:P.x,y:P.y,t:time};}}}
  if(s&&el)applyEl(t,el,d);if(s==='slash')leech();}
function hallGuard(t,n){t.gT=time+4;t.brk=Math.min(100,(t.brk||0)+n);if(t.brk<100)return;t.brk=0;t.stag=3.8;comboTxt(t,'GUARD BROKEN!','#ffd166');addShake(7);SFX.breakit();SFX.slam();emit(t.x,t.y-14,26,[ELS[D.hall.wk].col,'#ffffff','#ffd166'],240,0.8,5);if(D.hall.les===2&&D.hall.pr===0)hallStep1(2);}
function hallReact(r){const h=D.hall;h.re=r;if(h.les===1)hallStep1(1);const g=D.mobs.find(m=>m.t==='gfig');if(g&&g.hurtT>0&&!(g.stag>0))hallGuard(g,12);}
function hallPerfect(){if(D.hall.les===0)hallStep1(0);}
function hallHurt(d,src){const h=D.hall,U=h.du;P.inv=0.6;SFX.hurt();addShake(5);emit(P.x,P.y-10,8,['#ff5d73','#ffb3c1'],150,0.4,3);popText(P.x,P.y-30,'-'+d,'#ff5d73');if(P.bub>0){P.bub=0;popText(P.x+16,P.y-44,'soaked','#bde0fe');d=Math.round(d/2);}
  if(U&&U.ph==='fight'){U.php-=d*(P.holdT>0?0.7:1);U.src[src]=(U.src[src]||0)+1;if(U.php<=0)duelRound(false);}}
/* ---------- lessons ---------- */
function hallStart(k){const h=D&&D.hall;if(!h)return;h.les=k;h.pr=0;h.far=null;closePanel();hallSay(hles(h.c,k).how(h.c));}
function hallStep1(k){const h=D.hall,q=hles(h.c,k);if(h.les!==k)return;h.pr++;tone(700+h.pr*120,0.12,'triangle',0.05);if(h.pr<q.need)return;h.les=-1;const a=hallS().l,c=h.c,o=a[c]||0,b=deedsN(c);a[c]=o|(1<<k);SFX.win();
  if(lesN(c)===4&&bitN(o)<4){showBanner('FOUR LESSONS','One skill point for you','#ffd166');deedSay(c,b);}else showBanner('LESSON LEARNED',q.n,'#80ed99');hallSay(pick(HVOICE[c].tip));logIt('🎯',`Learned in the practice hall: ${q.n.toLowerCase()}.`);save();}
const hallPt=()=>lesN(curCls())===4?1:0;
/* ---------- once per frame ---------- */
function hallTick(dt){const h=D.hall;if(h.say){h.say.t-=dt;if(h.say.t<=0)h.say=null;}P.en=Math.min(maxEn(),P.en+maxEn()*0.12*dt);h.log=h.log.filter(q=>time-q[0]<5);
  if(h.du){duelTick(dt);return;}P.hp=Math.max(P.hp,Math.min(maxHp(),h.hp));
  for(const m of D.mobs)pushCircle(P,m,m.r*0.7);
  for(const w of D.wells){const nr=dist(P,w)<54;w.on=nr?1:Math.max(0,w.on-dt*3);if(nr&&(P.edgeEl!==w.el||!(P.edgeT>10))){const f=P.edgeEl!==w.el||!(P.edgeT>0);P.edgeEl=w.el;P.edgeT=12;P.tipN=0;P.tipOff=0;if(f){SFX.magic();popText(P.x,P.y-40,`${elTag(w.el)} weapon`,ELS[w.el].col,1);}}}}
function hallMob(m,dt){if(dt>0)statusTick(m,dt);m.hurtT=Math.max(0,m.hurtT-dt);if(m.t==='duel'){duelStep(m,dt);return;}m.hp=m.max;if(m.stun>0)m.stun-=dt;
  if(m.t==='gfig'){if(m.stag>0)m.stag-=dt;else if(m.brk>0&&!(m.gT>time))m.brk=Math.max(0,m.brk-4*dt);return;}
  if(m.t!=='spar'||P.hp<=0)return;m.stT-=dt;const s=HSPD[D.hall.sp][1];if(m.st==='tele'){if(m.stT<=0){m.st='move';m.stT=0.5+s*0.6;hallBlow(m.lx,m.ly,58,12,'slam');}}else if(m.stT<=0&&dist(P,m)<240&&!(m.stun>0)){m.st='tele';m.stT=m.T=s;m.lx=P.x;m.ly=P.y;}}
function hallBlow(x,y,r,d,src,col){fx.push({type:'boom',x,y,r,t:0.3,col:col||'255,93,115'});SFX.slam();if(Math.hypot(P.x-x,P.y-y)<r+P.r*0.6)hurt(d,src);}
/* ---------- the duel: the master uses the tricks of your own path. Fixed health and fixed damage, so only skill counts ---------- */
const DUEL={warrior:{spd:138,hp:760},mage:{spd:90,hp:370},ranger:{spd:132,hp:700}},duelReady=c=>S.level>=20&&deedsN(c)===6&&cmHere(c);
function duelStart(){const h=D&&D.hall;if(!h||!h.m||!duelReady(h.c))return;closePanel();h.les=-1;D.zones=[];proj=[];h.old=D.mobs;h.du={r:1,w:0,l:0,php:100,ph:'talk',t:3.4,src:{}};D.mobs=[hallFig('duel',18,7.5,15,{hp:DUEL[h.c].hp,max:DUEL[h.c].hp,k:0,open:0,c:h.c})];h.wl=D.wells;D.wells=null;hallSay(HVOICE[h.c].ask);duelPlace();}
function duelPlace(){const m=D.mobs[0],U=D.hall.du;Object.assign(m,{x:18*T,y:7.5*T,hp:m.max,k:0,st:'move',stT:1,open:0,stun:0,burn:0,tox:0,soak:0,chill:0,zap:0});P.x=8*T;P.y=7.5*T;U.php=100;U.wet=0;P.en=maxEn();P.shieldT=P.bub=0;proj=[];D.zones=[];for(const k in P.cd)P.cd[k]=0;}
function duelRound(won){const h=D.hall,U=h.du,V=HVOICE[h.c];if(U.ph!=='fight')return;won?U.w++:U.l++;proj=[];D.zones=[];SFX[won?'win':'die']();
  if(U.w<2&&U.l<2){U.ph='talk';U.t=2.6;U.r++;showBanner(won?'YOUR ROUND':'NOT YOUR ROUND',`${U.w} : ${U.l}`,won?'#80ed99':'#ff8fab');setTimeout(()=>{if(inHall()&&D.hall.du===U)duelPlace();},1200);return;}
  U.ph='end';U.t=3;if(U.w===2){const b=hallS().d,n=!b[h.c];b[h.c]=1;showBanner('DUEL WON',`${FOLK[h.m].n} bows to you`,'#ffd166');hallSay(V.win);if(n){logIt('🎯',`Won the duel against ${FOLK[h.m].n}.`);addFr(h.m,100);}}
  else{const k=Object.keys(U.src).sort((a,b)=>U.src[b]-U.src[a])[0];showBanner('DUEL LOST','It costs nothing. Try again','#ff8fab');hallSay(V.lose[k]||V.lose.x);}save();}
function duelTick(dt){const h=D.hall,U=h.du;if(U.wet>0)U.wet-=dt;P.hp=Math.max(1,Math.min(maxHp(),maxHp()*U.php/100));if(U.ph==='fight')return;U.t-=dt;if(U.t>0)return;if(U.ph==='talk'){U.ph='fight';U.php=100;showBanner(`ROUND ${U.r}`,FOLK[h.m].n,'#ffd166');return;}
  D.mobs=h.old;D.wells=h.wl;h.du=null;h.old=null;P.hp=Math.min(maxHp(),h.hp);}
const duelGo=(m,x,y,v,dt)=>{const d=Math.hypot(x-m.x,y-m.y)||1,s=v*dt*(m.chill>0?0.75:1);m.x=clamp(m.x+(x-m.x)/d*Math.min(s,d),2.2*T,D.w-1.6*T);m.y=clamp(m.y+(y-m.y)/d*Math.min(s,d),2.2*T,D.h-1.8*T);m.mv=1;};
function duelStep(m,dt){const U=D.hall.du;m.mv=0;if(!U||U.ph!=='fight')return;if(m.open>0)m.open-=dt;if(m.stun>0){m.stun-=dt;return;}m.stT-=dt;DUELAI[m.c](m,dt,U,dist(P,m));}
const dTele=(m,t,x,y,r)=>{m.st='tele';m.stT=m.T=t;m.lx=x;m.ly=y;m.lr=r;};
const DUELAI={
  /* four beats: strike, strike, nothing, a big swing. The third is the opening */
  warrior(m,dt,U,d){if(m.st==='tele'){if(m.stT>0)return;m.st='move';m.stT=0.42;if(m.k%4===3){fx.push({type:'spin',x:m.x,y:m.y-8,r:m.lr,t:0.32,col:'#ffb703'});hallBlow(m.x,m.y,m.lr,22,'whirl');}else{const q=Math.hypot(m.lx-m.x,m.ly-m.y)||1,go=Math.max(0,q-34);m.x+=(m.lx-m.x)/q*go;m.y+=(m.ly-m.y)/q*go;hallBlow(m.lx,m.ly,m.lr,15,'jab');}m.k++;return;}
    if(d>58)duelGo(m,P.x,P.y,DUEL.warrior.spd,dt);if(m.stT>0||d>230)return;tone(m.k%4===3?330:220,0.09,'square',0.04);
    if(m.k%4===2){m.open=1;m.stT=1;m.k++;return;}if(m.k%4===3)dTele(m,0.56,m.x,m.y,122);else dTele(m,0.42,P.x,P.y,56);},
  /* water first, then the storm. Whoever is wet gets much more of it. After the storm she needs a moment */
  mage(m,dt,U,d){if(m.st==='tele'){if(m.stT>0)return;m.st='move';if(m.k%4===0){m.stT=0.35;const h0=U.php;hallBlow(m.lx,m.ly,m.lr,8,'wet','76,201,240');if(U.php<h0){U.wet=4;popText(P.x,P.y-46,'WET','#4cc9f0');}}else{m.stT=0.5;fx.push({type:'bolt',x:m.lx,y:m.ly,t:0.3});hallBlow(m.lx,m.ly,m.lr,U.wet>0?24:12,'storm','255,224,102');}m.k++;return;}
    if(!(m.open>0)){if(d<190)duelGo(m,m.x*2-P.x+(7.5*T-m.y)*0.2,m.y*2-P.y,DUEL.mage.spd,dt);else if(d>330)duelGo(m,P.x,P.y,DUEL.mage.spd,dt);}if(m.stT>0)return;const k=m.k%4;
    if(k===0)dTele(m,0.76,P.x,P.y,80);else if(k===1)dTele(m,0.72,P.x,P.y,U.wet>0?104:64);
    else if(k===2){emit(m.x,m.y-12,16,['#c77dff','#ffffff'],180,0.5,4);const l=P.x>D.w/2;m.x=(l?5:21)*T;m.y=rnd(4,11)*T;emit(m.x,m.y-12,16,['#e0aaff','#ffffff'],180,0.5,4);SFX.blink();m.open=1.5;m.stT=1.5;m.k++;}
    else{const a=Math.atan2(P.y-m.y,P.x-m.x);for(const o of [-0.2,0,0.2])proj.push({x:m.x,y:m.y-8,vx:Math.cos(a+o)*270,vy:Math.sin(a+o)*270,r:8,dmg:9,from:'b',src:'bolt',life:3});SFX.magic();m.stT=0.8;m.k++;}},
  /* she steps out of the way of what flies at her, to the side she looked at before */
  ranger(m,dt,U,d){m.side=m.side||1;m.hop=(m.hop||0)-dt;const a=Math.atan2(P.y-m.y,P.x-m.x);
    if(m.hop<=0&&(proj.some(p=>p.from==='p'&&Math.hypot(p.x-m.x,p.y-m.y)<130&&(p.vx*(m.x-p.x)+p.vy*(m.y-p.y))>0)||d<78)){m.hop=2.1;const x=m.x,y=m.y;for(let i=0;i<12;i++)duelGo(m,m.x-Math.sin(a)*m.side*20,m.y+Math.cos(a)*m.side*20,480,1/60);fx.push({type:'boom',x,y,r:20,t:0.2,col:'128,237,153'});SFX.dash();m.side=Math.random()<0.5?1:-1;}
    if(m.st==='tele'){if(m.stT>0)return;m.st='move';const k=m.k%4;if(k===3)hallBlow(m.lx,m.ly,m.lr,13,'snare','233,196,106');else{const q=Math.atan2(m.ly-m.y,m.lx-m.x),l=k===2?[-0.36,-0.18,0,0.18,0.36]:[0];for(const o of l)proj.push({x:m.x,y:m.y-10,vx:Math.cos(q+o)*430,vy:Math.sin(q+o)*430,r:7,dmg:k===2?9:12,from:'b',src:k===2?'fan':'shot',life:2,arw:1});SFX.arrow();}m.stT=k===2?1.1:0.45;m.k++;return;}
    if(d>330)duelGo(m,P.x,P.y,DUEL.ranger.spd,dt);else if(d<230)duelGo(m,m.x*2-P.x,m.y*2-P.y,DUEL.ranger.spd,dt);else duelGo(m,m.x-Math.sin(a)*40*m.side,m.y+Math.cos(a)*40*m.side,60,dt);
    if(m.stT>0)return;const k=m.k%4;dTele(m,k===3?0.8:k===2?0.6:0.42,P.x,P.y,k===3?62:0);}
};
/* ---------- what Act does in here ---------- */
function hallAct(){const h=D&&D.hall;if(!h||h.du)return null;if(dist(P,{x:h.mx,y:h.my})<58)return{l:h.m?'Talk':'Look around',x:h.mx,y:h.my-80,f:()=>openHall()};
  for(const m of D.mobs){if(dist(P,m)>m.r+44)continue;if(m.t==='spar')return{l:`Speed: ${HSPD[h.sp][0]}`,x:m.x,y:m.y-84,f:()=>{h.sp=(h.sp+1)%3;m.st='move';m.stT=0.8;SFX.click();}};
    if(m.t==='gfig')return{l:`Weak: ${elTag(h.wk)}`,x:m.x,y:m.y-88,f:()=>{h.wk=ELK[(ELK.indexOf(h.wk)+1)%ELK.length];m.brk=m.stag=0;SFX.click();}};
    if(m.t==='straw')return{l:'Start over',x:m.x,y:m.y-108,f:()=>{h.log=[];h.last=[];h.re='';SFX.click();}};}return null;}
function hallInfo(){const h=D.hall,U=h.du;if(U)return`Duel · round ${U.r} · ${U.w} : ${U.l}`;if(h.les>=0){const q=hles(h.c,h.les);return`Practice hall · ${q.n2}${q.need>1?` · ${Math.min(h.pr,q.need)} of ${q.need}`:''}`;}return'Practice hall · nothing can happen to you here';}

/* ---------- pages ---------- */
let hTab='les';
function openHall(t){if(typeof t==='string')hTab=t;openPanel('Practice hall',hallPage,openHall);}
function hallPage(b){const c=curCls(),w=CMAS[c],V=HVOICE[c],here=cmHere(c),H=S.hall||{l:{},n:{},t:{},d:{},c:{}},in1=inHall();
  if(here)note(b,sayBox(w,`<b>${FOLK[w].n}</b> · Master of the ${CLASSES[c].n}<br>“${H.d[c]?V.won:V.hi}”`));else note(b,`A quiet room with straw figures behind the Grotto. The master of your path has not come to the island yet. ${S.level<4?'Somebody may come when you are level 4.':'It cannot be long now.'}`);
  if(!in1){const r=el('div','actions'),g=el('button','btn','🎯 Go to the practice hall');g.onclick=()=>enterHall();if(scene==='dungeon')g.disabled=true;r.appendChild(g);b.appendChild(r);}
  const n=deedsN(c);tabs(b,[['les',`Lessons ${lesN(c)}/4`],['tech','Techniques'],['deed',`Deeds ${n}/6`],['cape','Duel and cape']],hTab,q=>{hTab=q;refresh();});
  if(hTab==='les'){note(b,'A minute each, in any order. All four together give you one skill point.');for(let k=0;k<4;k++){const q=hles(c,k),ok=(H.l[c]||0)&(1<<k);row(b,{icon:ok?'✅':'🎯',title:q.n,sub:q.how(c),btns:in1?[{l:ok?'Again':'Start',cls:ok?'ghost':'',f:()=>hallStart(k)}]:[]});}
    b.appendChild(el('p','how','The straw figure shows your damage a second. The one with the swords strikes in a rhythm, for dodging and blocking. Nothing in here counts, and nothing in here can hurt you.'));}
  else if(hTab==='tech'){note(b,'One skill, two ways to use it. Neither is stronger. Every deed opens the next one, and changing is free.');TECHK[c].forEach((s,i)=>{const q=TECH[c][s],on=(H.t[c]||{})[s],op=i<n,d=el('div','row tec'+(op?'':' lockd'),`<div class="ri">${SKILLS[s].e}</div>`),m=el('div','rt',`<div class="rn">${SKILLS[s].n}${op?'':` <small>🔒 opens with ${i+1} deed${i?'s':''}</small>`}</div>`);d.appendChild(m);const g=el('div','tecs');
      for(const [j,a,z] of [[-1,'As it is',SKILLS[s].desc],[0,q[0],q[1]],[1,q[2],q[3]]]){const x=el('button','tecb'+((on===undefined?-1:on)===j?' on':''),`<b>${a}</b><small>${z}</small>`);x.disabled=!op||fighting;x.onclick=()=>{if(techSet(c,s,j)){SFX.click();refresh();}};g.appendChild(x);}m.appendChild(g);b.appendChild(d);});}
  else if(hTab==='deed'){note(b,'They ask for good play, not for hours. Each one opens a technique. All six and level 20 open the duel.');for(const q of deedsOf(c)){const [a,z]=q[1](c),ok=a>=z;b.insertAdjacentHTML('beforeend',`<div class="task${ok?' ok':''}">${ok?'✅':'▫️'} ${q[0]}${z>1?` · ${Math.min(a,z)} of ${z}`:''}</div>`);}}
  else hallCape(b,c,w,here,in1,n);}
const HCAPE={warrior:'you can change between setup A and B much sooner',mage:'you see the weakness of monsters you know above their heads',ranger:'the way down is on your map once half the floor is beaten'},HCOST=15000;
function hallCape(b,c,w,here,in1,n){const H=hallS(),d=el('div','capeb');d.appendChild(capePic(c));const t=el('div','');d.appendChild(t);
  b.appendChild(el('div','sh','The duel'));note(b,'Best of three rounds. Your master fights with the skills of your own path. Health and damage are the same for everybody, gear and meals do not help, and losing costs nothing.');
  {const r=el('div','actions'),g=el('button','btn',H.d[c]?'Fight again':'Ask for the duel');g.disabled=!in1||!duelReady(c)||!!D.hall.du;g.onclick=()=>duelStart();r.appendChild(g);b.appendChild(r);if(!duelReady(c))note(b,`Still needed: ${[S.level<20?`level 20 (you are ${S.level})`:'',n<6?`${6-n} more deed${n<5?'s':''}`:'',here?'':'your master on the island'].filter(Boolean).join(', ')}.`);else if(!in1)note(b,'Your master waits in the practice hall.');}
  b.appendChild(el('div','sh','The cape'));b.appendChild(d);
  if(S.capes&&S.capes[c]){const on=capeOn(c),r=el('div','actions'),q=el('button','btn sm',on?'Take it off':'Put it on');t.innerHTML=`<b>Yours.</b> While you wear it: ${HCAPE[c]}.`;q.onclick=()=>{SFX.click();capeWear(c);refresh();};r.appendChild(q);if(on){const z=el('button','btn sm ghost','✨ Show it');z.onclick=()=>{closePanel();capeShow();};r.appendChild(z);}b.appendChild(r);}
  else if(H.c[c]!==undefined)t.innerHTML=`${sewer()} is sewing it. It lies at your door tomorrow morning.`;
  else{t.innerHTML=`For those who win the duel. While you wear it: ${HCAPE[c]}.`;if(H.d[c]){const r=el('div','actions'),q=el('button','btn',`Have it sewn · ${HCOST}g`);q.disabled=S.gold<HCOST;q.onclick=()=>{if(hallOrder(c))refresh();};r.appendChild(q);b.appendChild(r);}}}
function hallOrder(c){const H=hallS();if(!H.d[c]||H.c[c]!==undefined||S.capes&&S.capes[c]||S.gold<HCOST)return false;S.gold-=HCOST;H.c[c]=S.day;SFX.win();logIt('🎓',`${sewer()} is sewing the cape of the ${CLASSES[c].n}.`);updateTopbar();save();return true;}
function hallDawn(){const H=S.hall;if(!H)return;for(const c of HALLK){if(H.c[c]===undefined||S.day<=H.c[c])continue;delete H.c[c];S.capes=S.capes||{};S.capes[c]=1;logIt('🎁',`The cape of the ${CLASSES[c].n} lay at the door.`);setTimeout(()=>{if(!started)return;SFX.chest();showBanner('YOUR CAPE IS READY',`${sewer()} left it at your door. The Grotto, Practice`,MCAPE[c].m);},3200);}}
function hallBtn(id,r){const c=curCls();if(CMAS[c]!==id)return;const g=el('button','btn','🎯 Practice hall');g.onclick=()=>{SFX.click();hTab='les';openHall();};r.appendChild(g);}
function fixHall(s){const h=s.hall&&typeof s.hall==='object'?s.hall:{},O=v=>v&&typeof v==='object'?v:{},N=v=>Math.max(0,Math.min(1e6,Math.floor(+v)||0)),o={l:{},n:{},t:{},d:{},c:{}};
  for(const k of ['g','b3','tri','turn','re','five','far','clean'])if(O(h.n)[k])o.n[k]=N(h.n[k])&(k==='re'?8191:-1);
  for(const c of HALLK){if(O(h.l)[c])o.l[c]=N(h.l[c])&15;const t=O(O(h.t)[c]);for(const k of TECHK[c])if(t[k]===0||t[k]===1)(o.t[c]=o.t[c]||{})[k]=t[k];if(O(h.d)[c])o.d[c]=1;if(O(h.c)[c]!==undefined&&o.d[c])o.c[c]=Math.min(N(h.c[c]),s.day||0);}s.hall=o;}

/* ---------- drawing ---------- */
/* a wooden floor, with straw mats where the figures stand */
function hallPlank(g,R,i,j){const x=i*T,y=j*T,C=['#b98852','#b07f4a','#a97844'];for(let k=0;k<4;k++){const h=T/4,b=y+k*h,s=((j*4+k)*7+i*3)%5;g.fillStyle=C[((j*4+k)*5+Math.floor((i*2+(k%2))/3)*7)%3];g.fillRect(x,b,T+1,h);g.fillStyle='#8a5f36';g.fillRect(x,b+h-2,T+1,2);g.fillStyle='#c79a64';g.fillRect(x,b,T+1,2);if(s===k%5){g.fillStyle='#8a5f36';g.fillRect(x+14,b,2,h);g.fillStyle='#6b4527';g.fillRect(x+8,b+4,2,2);g.fillRect(x+20,b+4,2,2);}}
  if([[12,4],[12,10],[18,10],[19,4]].some(([a,b])=>i>=a-1&&i<=a+1&&j>=b-1&&j<=b+1)){const q=[[12,4],[12,10],[18,10],[19,4]].find(([a,b])=>i>=a-1&&i<=a+1&&j>=b-1&&j<=b+1);g.fillStyle='#d9bd74';g.fillRect(x,y,T+1,T+1);g.fillStyle='#c4a55c';for(let k=0;k<T;k+=8){g.fillRect(x,y+k,T+1,2);}for(let k=(j%2)*8;k<T;k+=16)for(let l=0;l<T;l+=8)g.fillRect(x+k+(l%16?8:0),y+l,2,8);g.fillStyle='#93402f';if(i===q[0]-1)g.fillRect(x,y,6,T+1);if(i===q[0]+1)g.fillRect(x+T-6,y,7,T+1);if(j===q[1]-1)g.fillRect(x,y,T+1,6);if(j===q[1]+1)g.fillRect(x,y+T-6,T+1,7);}}
const HWOOD='#8a5a34',HWOD2='#5e3a22',HSTRW='#e8c060',HSTR2='#b8873a',HSACK='#c9a877',HSAC2='#957248';
function hallMan(g,o){box(g,HWOD2,-3,-14,6,16);box(g,HWOD2,-13,0,26,4);box(g,HWOOD,-11,0,22,2);
  box(g,HWOD2,-25,-38,50,6);box(g,HWOOD,-25,-38,50,3);for(const x of [-27,21]){box(g,HSTRW,x,-41,6,11);box(g,HSTR2,x+3,-41,3,11);}
  poly(g,HSAC2,-13,-12,-15,-42,15,-42,13,-12);poly(g,HSACK,-13,-13,-14,-41,6,-41,4,-13);box(g,HSTRW,-12,-13,24,5);box(g,HSTR2,2,-13,10,5);box(g,HWOD2,-14,-27,28,3);
  ell(g,0,-52,11,11,HSAC2);ell(g,-2,-53,9,9,HSACK);box(g,HWOD2,-6,-55,3,4);box(g,HWOD2,3,-55,3,4);box(g,HWOD2,-4,-47,8,2);
  if(o==='straw'){ell(g,-1,-28,8,8,'#c8483c');ell(g,-1,-28,5,5,'#f4e6c8');ell(g,-1,-28,2.4,2.4,'#c8483c');box(g,HSTRW,-9,-66,18,5);box(g,HSTRW,-14,-62,28,3);box(g,HSTR2,3,-66,6,5);}
  if(o==='spar'){for(const s of [-1,1]){box(g,HWOD2,s*28-2,-62,5,36);box(g,'#c08a54',s*28-2,-62,3,30);box(g,'#c8483c',s*28-5,-34,11,3);}box(g,'#c8483c',-11,-43,22,5);box(g,'#93302c',4,-43,7,5);box(g,'#c8483c',6,-40,5,12);}}
function hallPic(m){const t=m.t,h=D.hall,sw=m.hurtT>0?(P.x<m.x?2:-2):0;
  if(t==='duel'){duelPic(m);return[null,m.y];}
  if(t==='spar'&&m.st==='tele')teleRing(m.lx,m.ly,58,1-m.stT/m.T);
  shadow(m.x,m.y+4,t==='mini'?11:20,t==='mini'?4:6);
  if(t==='mini')return[posed('hmini'+sw,44,60,22,50,()=>{const g=cx;g.save();g.translate(sw,0);box(g,HWOD2,-2,-10,4,12);poly(g,HSAC2,-9,-8,-10,-28,10,-28,9,-8);poly(g,HSACK,-9,-9,-10,-27,3,-27,2,-9);box(g,HSTRW,-8,-9,16,4);ell(g,0,-34,8,8,HSAC2);ell(g,-1,-35,6.5,6.5,HSACK);box(g,HWOD2,-4,-37,2,3);box(g,HWOD2,2,-37,2,3);box(g,HSTRW,-6,-45,12,4);g.restore();}),m.y+4];
  const e=t==='gfig'?h.wk:'',op=m.stag>0;return[posed(['hman',t,sw,e,op].join(),84,92,42,76,()=>{const g=cx;g.save();g.translate(sw,0);hallMan(g,t);if(e){const c=ELS[e].col,x=op?22:-4,y=op?-14:-26;ell(g,x,y,17,18,HWOD2);ell(g,x,y,15,16,c);ell(g,x+3,y+3,11,12,shadeHex(c,-0.25));ell(g,x-1,y-1,9,10,c);ell(g,x,y,4,4,'#f4e6c8');}g.restore();}),m.y+4];}
function teleRing(x,y,r,k,c){c=c||'255,93,115';cx.fillStyle=`rgba(${c},0.16)`;cx.beginPath();cx.arc(x,y,r,0,7);cx.fill();cx.fillStyle=`rgba(${c},0.32)`;cx.beginPath();cx.arc(x,y,r*clamp(k,0,1),0,7);cx.fill();cx.strokeStyle=`rgb(${c})`;cx.lineWidth=3;cx.beginPath();cx.arc(x,y,r,0,7);cx.stroke();}
function hallFolk(id,x,y,mv){const fx0=P.x-x,fy0=P.y-y,s=Math.abs(fy0)>Math.abs(fx0)*1.2;shadow(x,y+5,15,5);putSpr(sprOf(npcSprites(id),{fx:s?0.01*Math.sign(fx0||1):fx0,fy:s?fy0:0.01},mv?beat(4,10):beat(2,1.6,id.length)?5:4),x,y+9);}
function duelPic(m){const k=m.st==='tele'?1-m.stT/m.T:0,c=m.c;
  if(m.st==='tele'&&m.lr)teleRing(c==='warrior'&&m.k%4===3?m.x:m.lx,c==='warrior'&&m.k%4===3?m.y:m.ly,m.lr,k,c==='mage'?(m.k%4===0?'76,201,240':'255,224,102'):c==='ranger'?'233,196,106':null);
  else if(m.st==='tele'){const a=Math.atan2(m.ly-m.y,m.lx-m.x),l=m.k%4===2?[-0.36,-0.18,0,0.18,0.36]:[0];cx.strokeStyle='rgba(255,93,115,0.55)';cx.lineWidth=3;for(const o of l){cx.beginPath();cx.moveTo(m.x,m.y-10);cx.lineTo(m.x+Math.cos(a+o)*330,m.y-10+Math.sin(a+o)*330);cx.stroke();}}
  hallFolk(CMAS[c],m.x,m.y,m.mv);if(m.open>0)label(c==='warrior'?'♩ …':'…',m.x,m.y-84,18,'#ffd166','center',900);
  if(c==='ranger'&&m.side){const a=Math.atan2(P.y-m.y,P.x-m.x),x=m.x-Math.sin(a)*m.side*34,y=m.y-30+Math.cos(a)*m.side*34;label('👀',x,y,14,'#fff');}
  hpBar(m.x,m.y-74,64,clamp(m.hp/m.max,0,1),'#ff7f9c');}
function hallEnts(ents){const h=D.hall;if(!h)return;if(h.m&&!h.du)ents.push({y:h.my,d:()=>{hallFolk(h.m,h.mx,h.my);if(dist(P,{x:h.mx,y:h.my})>58)nameTag(FOLK[h.m].n,h.mx,h.my-78,'#fff3d6',1);}});}
/* the numbers over the figures, and what the master says */
function hallOver(){const h=D&&D.hall;if(!h)return;
  if(!h.du){const s=D.mobs[0],g=D.mobs[2],t=h.log.length?Math.max(1,time-h.log[0][0]):1,dps=h.log.reduce((a,q)=>a+q[1],0)/t;if(h.last.length){label(`${Math.round(dps)} a second`,s.x,s.y-88,15,'#ffd166','center',900);label(h.last.slice(0,6).map(q=>q.join(' ')).join('   '),s.x,s.y-74,10,'#ffffff','center',700);}if(h.re)label(reactTag(h.re),s.x,s.y+24,12,'#bfe9ff','center',800);
    if(g.stag>0)label('OPEN!',g.x,g.y-84,14,'#ffd166','center',900);else hpBar(g.x,g.y-82,52,g.brk/100,'#ffd166');}
  if(h.say){const m=h.du?D.mobs[0]:h,x=h.du?m.x:h.mx,y=(h.du?m.y:h.my)-(h.du?96:88),w=h.say.s.split(' '),l=[''];for(const q of w){if((l[l.length-1]+' '+q).length>38)l.push(q);else l[l.length-1]+=(l[l.length-1]?' ':'')+q;}const lw=Math.max(...l.map(q=>q.length))*6.2+18,lh=l.length*15+10,X=clamp(x-lw/2,camX+8,camX+W/zoom-lw-8),Y=Math.max(camY+58,y-lh);rrg(cx,X,Y,lw,lh,8);cx.fillStyle='#fff3d6';cx.fill();cx.strokeStyle='#6b3f1d';cx.lineWidth=2.5;cx.stroke();l.forEach((q,i)=>label(q,X+lw/2,Y+17+i*15,11.5,'#4a2a12','center',700));}}
/* the mage's cape: what a monster you know is weak to */
function hallWeakTag(m){if(!capeOn('mage')||m.rk||!WEAK[m.t]||!knows(m.t,1))return;label(ELS[WEAK[m.t][0]].e,m.x+m.r+8,m.y-m.r-18,12,'#fff');}
