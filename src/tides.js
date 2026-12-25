/* ================= TIDES: openings in a boss fight that anyone can use, changed bosses from B20 down, map markers, and helping on a friend's farm ================= */
const TWISTS={stormy:{n:'Stormy',e:'⛈️',d:'Its attacks leave puddles that shock you'},frozen:{n:'Frozen',e:'🧊',d:'Its attacks leave ice that slows you'},restless:{n:'Restless',e:'💨',d:'It hardly pauses, but has less health'}};
function setTwist(D,n){const b=D.boss;if(!b)return;if(n>20){D.twist=['stormy','frozen','restless'][D.seed%3];if(D.twist==='restless'){b.max=Math.round(b.max*0.8);b.hp=b.max;}}
  if(b.kind==='mother')D.braz=[{x:7*T,y:3.6*T,t:0,cd:0},{x:20*T,y:11.6*T,t:0,cd:0}];if(b.kind==='keeper')setGongs();}
const twistOf=()=>D&&D.twist?TWISTS[D.twist]:null;
/* after every attack: where you stand now, the floor turns bad a moment later */
function twistMark(b){if(D.twist!=='stormy'&&D.twist!=='frozen')return;const l=(D.zones||[]).filter(z=>z.type==='haz');if(l.length>=5)l[0].t=0;zone({type:'haz',k:D.twist,x:clamp(P.x,70,D.w-70),y:clamp(P.y,80,D.h-80),r:54,t:8,arm:0.9});}
function hazZone(z,dt){if(z.arm>0){z.arm-=dt;return;}if(P.hp<=0||P.dashT>0||Math.hypot(P.x-z.x,(P.y-z.y)/0.7)>z.r+4)return;if(z.k==='frozen')P.slowT=0.25;else if(z.tick<=0){z.tick=0.9;hurt(9*(D.boss?D.boss.dm:1),'puddle');}}
function drawHaz(z){const a=z.arm>0?0.25+0.2*Math.sin(time*18):Math.min(1,z.t),st=z.k==='stormy';cx.globalAlpha=a;cx.fillStyle=st?'rgba(46,120,190,0.6)':'rgba(190,232,255,0.55)';cx.beginPath();cx.ellipse(z.x,z.y,z.r,z.r*0.7,0,0,7);cx.fill();cx.strokeStyle=st?'#ffe066':'#ffffff';cx.lineWidth=3;cx.stroke();
  if(!(z.arm>0)&&st&&Math.sin(time*13+z.x)>0.2){cx.beginPath();let x=z.x-z.r*0.7;cx.moveTo(x,z.y);for(let k=0;k<6;k++){x+=z.r*0.23;cx.lineTo(x,z.y+Math.sin(time*40+k*2.3)*12);}cx.stroke();}else if(!st)for(let k=0;k<4;k++){const q=k*1.7+z.x;cx.beginPath();cx.moveTo(z.x+Math.cos(q)*z.r*0.6,z.y+Math.sin(q)*z.r*0.4);cx.lineTo(z.x+Math.cos(q)*z.r*0.25,z.y+Math.sin(q)*z.r*0.2);cx.stroke();}cx.globalAlpha=1;}

/* ---------- openings ---------- */
function daze(b,s,t){b.atk=null;b.stance=null;b.stag=t;b.atkT=1;b.dark=0;if(b.aid!==undefined)b.aid++;comboTxt(b,s,'#ffd166');SFX.slam();SFX.breakit();addShake(7);}
/* Tide Serpent: a solid hit on the head while it aims its lunge */
function headHit(b,d){const a=b.atk;if(b.kind!=='serpent'||!a||a.type!=='lunge'||a.phase!=='tele'||!b.alive)return;a.hd=(a.hd||0)+d;if(a.hd>=b.max*0.012)daze(b,'LUNGE STOPPED!',1.5);}
/* the right element does something you can see. Once in 20 seconds each */
function elOpening(b,el){if(!(b.opT<=time||!b.opT))return;if(b.kind==='serpent'&&el==='storm'&&b.atk&&(b.atk.type==='wave'||b.atk.type==='spout')){b.opT=time+20;daze(b,'WAVE BROKEN!',0.8);}
  else if(b.kind==='keeper'&&el==='frost'&&b.atk&&b.atk.type==='toll'){b.opT=time+20;daze(b,'THE BELL FREEZES!',1);}
  else if(b.kind==='warden'&&el==='frost'){b.opT=time+20;b.noSlam=time+6;comboTxt(b,'ARMOR CRACKED!','#bfe9ff');if(b.atk&&b.atk.type==='slam'){b.atk=null;b.atkT=1;if(b.aid!==undefined)b.aid++;}}}
/* Lantern Mother: two braziers. With both burning she cannot hide in the dark */
const BURN=16,roomLit=()=>!!(D&&D.braz&&D.braz.every(z=>z.t>0));
function lightBraz(i,mine){const z=D.braz&&D.braz[i];if(!z||z.t>0||(mine&&z.cd>0))return;z.t=BURN;SFX.sizzle();emit(z.x,z.y-34,26,['#ffd166','#f77f00','#ffffff'],190,0.8,4,-60);if(mine&&coGuest()){coHit(D.boss,i,4);return;}
  if(roomLit()&&D.boss.alive&&fighting)daze(D.boss,'NOWHERE TO HIDE!',1.6);}
function brazTick(dt){if(!D.braz)return;for(const z of D.braz){if(z.cd>0)z.cd-=dt;if(z.t>0){z.t-=dt;if(z.t<=0){z.t=0;z.cd=10;SFX.gel();emit(z.x,z.y-34,14,['#8d99ae','#ced4da'],60,1,5,-40);}}}}
function brazAct(){if(!D.braz||!D.boss||!D.boss.alive)return null;const i=D.braz.findIndex(z=>!(z.t>0)&&dist(P,z)<56);if(i<0)return null;const z=D.braz[i];return z.cd>0?{l:'Too hot',x:z.x,y:z.y-62,f:()=>toast(`Still smoking. You can light it again in ${Math.ceil(z.cd)}s.`)}:{l:'Light it',x:z.x,y:z.y-62,f:()=>lightBraz(i,true)};}
function drawBraz(z){shadow(z.x,z.y,18,7);cx.fillStyle='#7d8794';cx.fillRect(z.x-4,z.y-22,8,22);cx.fillRect(z.x-13,z.y-3,26,5);cx.fillStyle='#a3adb8';cx.beginPath();cx.moveTo(z.x-18,z.y-34);cx.lineTo(z.x+18,z.y-34);cx.lineTo(z.x+10,z.y-20);cx.lineTo(z.x-10,z.y-20);cx.fill();if(z.t>0){FIRE(z.x,z.y-32,1.1);cx.fillStyle='rgba(0,0,0,0.5)';cx.fillRect(z.x-16,z.y+6,32,4);cx.fillStyle='#ffd166';cx.fillRect(z.x-16,z.y+6,32*z.t/BURN,4);}else if(z.cd>0){if(Math.random()<0.2)emit(z.x,z.y-36,1,'rgba(200,200,210,0.6)',10,0.9,4,-40);}}
const OPENINGS={warden:'Let its charge run into the wall and it is dazed.',serpent:'Hit it hard while it aims its lunge, and the lunge fails.',mother:'Light both braziers and she cannot hide in the dark.',keeper:'Strike a gong: it runs to the sound and hits its head. Stand still, and it loses you.'};

/* ---------- a marker on the map, seen by everyone in the group ---------- */
let PINGS=[];
function mapTap(x,y){const m=MAPR;if(!m.w||paused||dead||x<m.x-4||x>m.x+m.w+4||y<m.y-4||y>m.y+m.h+4)return false;const wx=clamp((x-m.x)/m.w*D.w,20,D.w-20),wy=clamp((y-m.y)/m.h*D.h,20,D.h-20);addPing(wx,wy,'');if(CO.room)CO.pg=[(CO.pgn=(CO.pgn||0)+1),Math.round(wx),Math.round(wy)];return true;}
function addPing(x,y,nm){PINGS=PINGS.filter(p=>p.nm!==nm);PINGS.push({x,y,nm,end:time+7,s:D.seed});tone(1175,0.12,'sine',0.05);tone(1568,0.2,'sine',0.045,0,0.11);}
const livePings=()=>PINGS=PINGS.filter(p=>p.end>time&&D&&p.s===D.seed);
function drawPings(){if(scene!=='dungeon'||!D)return;for(const p of livePings()){let x=(p.x-camX)*zoom,y=(p.y-camY)*zoom;const off=x<30||x>W-30||y<70||y>H-40;if(off){const a=Math.atan2(y-H/2,x-W/2),k=Math.min((W/2-44)/Math.max(0.01,Math.abs(Math.cos(a))),(H/2-64)/Math.max(0.01,Math.abs(Math.sin(a))));x=W/2+Math.cos(a)*k;y=H/2+Math.sin(a)*k;}else y-=Math.abs(Math.sin(time*5))*9;
    circle(x,y,13,'rgba(38,22,10,0.8)');label('📍',x,y+6,17,'#fff');label(`${p.nm?p.nm+' · ':''}${Math.round(Math.hypot(p.x-P.x,p.y-P.y)/T)} steps`,x,y+25,10,'#ffe9a8','center',800);}}

/* ---------- helping on a friend's farm: you ask, their game does it, the harvest goes to them ---------- */
const coHelpOK=()=>{if(HM===S||!CO.visit)return false;const o=CO.peers.get(CO.visit);return !!o&&o.help;};
const helpLocal=(h,op,k)=>{const p=h.deco.find(o=>o.t==='soil'&&gk(o.x,o.y)===k);if(!p||!p.c)return;if(op==='w')p.w=true;else if(p.big===undefined)clearBed(p);else{const b=p.big;for(const q of h.deco)if(q.big===b)clearBed(q);}};
function coHelp(op,i){if(!coHelpOK()||CO.hq.length>=24)return;const p=HM.plots[i],q=PLOT_POS[i];if(!p||!p.c||(op==='h')!==plotReady(p)||(op==='w'&&p.w))return;const e=ITEMS[p.c].e;CO.hq.push([(CO.hqn=(CO.hqn||0)+1),op,gk(p.x,p.y)]);helpLocal(HM,op,gk(p.x,p.y));lifeXP('farm',op==='h'?5:1);
  if(op==='h'){SFX.pluck();popText(q.x,q.y-24,`${e} for ${homeName()}`,'#ffd166');emit(q.x,q.y-10,14,['#52b788','#ffd166'],160,0.6,4,300);}else{SFX.drip();emit(q.x,q.y-6,12,['#4cc9f0','#ffffff'],90,0.5,3,250);}}
let helpT=0,helpN={};
function coHelpHost(o){if(!CO.help||o.at!==CO.id||!Array.isArray(o.hq))return;for(const q of o.hq.slice(0,24)){if(!Array.isArray(q))continue;const n=num(q[0],0,1e9,0),i=HM===S?BEDAT.get(Math.round(num(q[2],0,99999,0))):undefined;if(n<=(CO.hk[o.id]||0)||i===undefined)continue;CO.hk[o.id]=n;if(q[1]==='w'){if(wet(i))(helpN[o.nm]=helpN[o.nm]||[0,0])[0]++;}else if(q[1]==='h'){const k=reap(i);if(k)(helpN[o.nm]=helpN[o.nm]||[0,0])[1]+=k;}helpT=time+1.2;}
}
function helpNews(){if(!helpT||time<helpT)return;helpT=0;for(const nm in helpN){const [w,h]=helpN[nm],s=`${nm} ${[w?`watered ${w} plot${w>1?'s':''}`:'',h?`harvested ${h} crop${h>1?'s':''}`:''].filter(Boolean).join(' and ')} for you!`;if(w||h){logIt('🤝',s);if(scene!=='dungeon')toast('🤝 '+s);}}helpN={};save();}
/* a meal cooked while friends are on the same island is for everyone */
const mealK=Object.keys(MEALS);
function coMeal(id){const l=CO.room?here().filter(o=>o.sc==='island'):[];if(!l.length||scene!=='island')return;CO.ml=[(CO.mln=(CO.mln||0)+1),mealK.indexOf(id)];mealFx(MEALS[id]);toast(`🍽️ You shared the ${MEALS[id].n}. Everyone here has its bonus.`);}
function coMealFrom(o,i){const m=MEALS[mealK[i]];if(!m||!started||scene!=='island'||o.at!==homeId()||o.sc!=='island')return;mealFx(m);SFX.eat();emit(P.x,P.y-20,14,['#ffd166','#ffffff','#f4a261'],120,0.7,3,-60);toast(`🍽️ ${o.nm} cooked ${m.n} for everyone: ${m.desc}`);}
