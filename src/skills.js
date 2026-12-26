/* ================= SKILLS: every class has its own attack, second attack, movement skill and four specials =================
   Specials share four unlock steps (shield, wave, rain, storm are the step keys kept in S.spells), so changing class keeps your progress. */
const SKILLS={
  slash:{n:'Slash',e:'🗡️',cost:0,cd:0.42,col:'#ffd166',name:'slash',desc:'Fast sword swing in front of you'},
  whirl:{n:'Whirlwind',e:'🌀',cost:14,cd:2.5,col:'#ffb703',name:'whirlwind',desc:'Spin and hit everything around you'},
  dash:{n:'Dash',e:'💨',cost:14,cd:1.4,col:'#06d6a0',name:'dash strike',desc:'Rush through enemies and dodge attacks'},
  bolt:{n:'Magic Bolt',e:'✨',cost:0,cd:0.45,col:'#bde0fe',name:'magic bolt',desc:'Shoots a bolt of sea magic'},
  orb:{n:'Tide Orb',e:'🫧',cost:16,cd:2.2,col:'#4cc9f0',name:'tide orb',desc:'Slow orb that bursts over a wide area'},
  blink:{n:'Teleport',e:'🌟',cost:14,cd:1.8,col:'#c77dff',name:'teleport',desc:'Vanish and reappear further on, blasting everything where you land'},
  arrow:{n:'Arrow',e:'🏹',cost:0,cd:0.55,col:'#80ed99',name:'arrow',desc:'Quick long-range shot'},
  volley:{n:'Volley',e:'🎯',cost:14,cd:2.8,col:'#4cc9f0',name:'volley',desc:'Five arrows in a fan'},
  shield:{n:'Coral Shield',e:'🛡️',cost:25,cd:12,col:'#ff8fab',name:'coral shield',desc:'Blocks ALL damage for 3 seconds'},
  quake:{n:'Ground Slam',e:'💥',cost:30,cd:7,col:'#fb8500',name:'ground slam',desc:'Shockwave: 30 + weapon damage around you, stuns monsters'},
  warcry:{n:'War Cry',e:'📣',cost:35,cd:18,col:'#ff5d73',name:'war cry',desc:'+30% damage for 8 seconds and heals 25 HP'},
  cleave:{n:'Tidal Cleave',e:'⚔️',cost:45,cd:10,col:'#ffd166',name:'tidal cleave',desc:'A giant blade of water flies through every enemy: 40 + weapon damage'},
  wave:{n:'Tidal Wave',e:'🌊',cost:30,cd:6,col:'#48cae4',name:'tidal wave',desc:'Big cone of water: 30 + weapon damage, knocks enemies back'},
  rain:{n:'Healing Rain',e:'💧',cost:40,cd:16,col:'#95d5b2',name:'healing rain',desc:'Heals 45 HP over 3 seconds'},
  storm:{n:'Storm Call',e:'⚡',cost:50,cd:10,col:'#ffe066',name:'storm call',desc:'Lightning hits the 4 nearest enemies for 40 + weapon damage'},
  trap:{n:'Snare Trap',e:'🪤',cost:22,cd:6,col:'#e9c46a',name:'snare trap',desc:'Set a trap at your feet: 34 + weapon damage, holds monsters for 2 seconds'},
  arain:{n:'Arrow Rain',e:'🌧️',cost:30,cd:8,col:'#80ed99',name:'arrow rain',desc:'Arrows fall on the nearest enemy and around it for 2 seconds'},
  breeze:{n:'Sea Breeze',e:'🍃',cost:35,cd:16,col:'#95d5b2',name:'sea breeze',desc:'Heals 35 HP and you run 30% faster for 6 seconds'},
  gale:{n:'Storm Arrow',e:'🌩️',cost:45,cd:10,col:'#ffe066',name:'storm arrow',desc:'One huge arrow flies through every enemy: 45 + weapon damage'}
};
const KITS={
  warrior:{prim:'slash',sec:'whirl',mob:'dash',sp:{shield:'shield',wave:'quake',rain:'warcry',storm:'cleave'}},
  mage:{prim:'bolt',sec:'orb',mob:'blink',sp:{shield:'shield',wave:'wave',rain:'rain',storm:'storm'}},
  ranger:{prim:'arrow',sec:'volley',mob:'dash',sp:{shield:'trap',wave:'arain',rain:'breeze',storm:'gale'}}
};
const kit=()=>KITS[S.cls]||KITS.warrior;
const slotSkill=id=>id==='prim'?primSkill():slotNow()[SLOTS.indexOf(id)]||null;
const UNLOCKS={
  shield:{ok:()=>maxRank()>=1||S.maxFloor>=4,ul:'Forge a Coral weapon or reach B4'},
  wave:{ok:()=>S.mem.warden.wins>0,ul:'Defeat the Grotto Warden'},
  rain:{ok:()=>S.maxFloor>=7,ul:'Reach B7, or become friends with Nana Wil (2 hearts)'},
  storm:{ok:()=>S.mem.serpent.wins>0||S.maxFloor>=9,ul:'Reach B9, or become close with Nana Wil (8 hearts)'}
};
for(const k in SKILLS)SK[k]=SKILLS[k];SK.harpoon=SKILLS.arrow;
const DMG_SKILLS=['slash','whirl','dash','bolt','orb','blink','arrow','volley','quake','cleave','wave','storm','trap','arain','gale'];
const MAGIC=new Set(['orb','blink','wave','storm']);
const MOVERS=new Set(['dash','blink','estep','leap','hop']);
const classDmgSkills=()=>[primSkill(),...slotNow()].filter(s=>s&&DMG_SKILLS.includes(s));
const QUICK=new Set(['slash','bolt','arrow']);
const skillCd=s=>SKILLS[s].cd*(QUICK.has(s)?1-gearPerk('speed'):1-gearPerk('haste'))*Math.pow(0.93,rankUps(s))*techCd(s);
function skillCost(s){const c=CLASSES[S.cls]||{},k=SKILLS[s];if(!k)return 0;let b=k.cost;if(s==='dash')b=Math.max(2,(c.dashCost||b)-gearPerk('dash'));else if(S.cls==='mage')b*=c.spellCost||1;return Math.round(b);}
const slashReach=()=>64*(1+gearPerk('reach'));
const primBase=()=>({slash:16,bolt:13,arrow:15,ember:11,shard:12,shells:13,jet:12,spark:12,inkd:12,venom:11,gust:12}[primSkill()]||13)+gearPerk('slash');
function shoot(o){const a=o.a,c=Math.cos(a),n=Math.sin(a);proj.push(Object.assign({x:P.x+c*16,y:P.y-8+n*16,vx:c*o.v,vy:n*o.v,from:'p',mul:1,pierce:0,hits:new Set()},o));}
function areaHit(x,y,r,base,skill,mul,skip,stun){for(const t of targets()){if(skip&&skip.has(t))continue;if(Math.hypot(t.x-x,t.y-y)<r+t.r&&los({x,y},t)){hit(t,base,skill,mul);if(t.hp<=0)continue;if(stun&&!t.node&&!(D&&t===D.boss)){t.stun=stun;coHit(t,0,stun>1.5?2:1);}}}}
function boom(x,y,r,col){fx.push({type:'boom',x,y,r,t:0.35,col});}
function useSkill(slot){
  if(scene!=='dungeon'||P.hp<=0||dead)return;
  const s=SKILLS[slot]?slot:slotSkill(slot);if(!s){if(skillPts()>0&&!fighting){skSlot=Math.max(0,SLOTS.indexOf(slot));openSpellbook();}else toast('This button is free. Learn a skill in ☰ Skills.');return;}
  if((P.cd[s]||0)>0)return;const cost=skillCost(s),K=SKILLS[s];
  if(P.en<cost){toast('⚡ Not enough energy! Wait a moment or eat something.');tone(150,0.12,'square',0.04);return;}
  const mx=P.fx,my=P.fy;
  if(!['blink','dash','estep','leap'].includes(s)||!P.moving)autoFace();
  const fa=Math.atan2(P.fy,P.fx),w=WEAPONS[S.weapon];P.en-=cost;P.cd[s]=skillCd(s);noteCast(s);if(MOVERS.has(s)){P.dodT=0.32;if(threatAt(P.x,P.y))perfect();}P.swing=0.16;if(P.tipN>0&&s===primSkill())P.tipOff=1;if(s!=='blink')coSkill(s,fa);
  if(s==='slash'){fx.push({type:'arc',x:P.x,y:P.y-8,a:fa,t:0.16,col:w.col,k:slashReach()/64});SFX.slash();
    for(const t of targets()){const d=dist(P,t);if(d<t.r+slashReach()&&los(P,t)){const g=Math.atan2(t.y-P.y,t.x-P.x);if(Math.abs(angDiff(g,fa))<1.2||d<t.r+P.r+4)hit(t,primBase(),'slash');}}}
  else if(s==='whirl'){const r=slashReach()*1.45*tqp(s,1.34,1,1);if(tq(s)===1)for(const t of near(P.x,P.y,r*1.5))if(t!==(D&&D.boss)&&t.t!=='golem'){const d=dist(P,t),n=Math.ceil(clamp(d-44,0,60)/8);for(let i=0;i<n;i++)shove(t,(P.x-t.x)/d*8,(P.y-t.y)/d*8);}fx.push({type:'spin',x:P.x,y:P.y-8,r,t:0.32,col:w.col});SFX.slash();SFX.dash();areaHit(P.x,P.y,r,18+gearPerk('slash'),'whirl');}
  else if(s==='dash'){const slow=S.cls!=='ranger';P.dashT=(slow?0.28:0.16)*(slow?tqp(s,1.34,0.62,1):1);if(slow&&tq(s)===1)dash2();if(!slow&&tq(s)===0&&!(P.snT>time)){P.snT=time+4;D.zones=D.zones||[];D.zones.push({type:'trap',sm:1,x:P.x,y:P.y+4,r:44,t:8,arm:0.2});}if(!slow&&tq(s)===1)P.nxT=time+3;P.dashV=slow?450:900;P.inv=Math.max(P.inv,P.dashT+0.1);P.dashHit=new Set();P.dashS='dash';SFX.dash();}
  else if(s==='bolt'){shoot({a:fa,v:440,r:7,dmg:primBase(),skill:'bolt',life:0.85,look:'bolt',col:w.col,burst:gearPerk('burst')});SFX.magic();}
  else if(s==='orb'){shoot({a:fa,v:tqp(s,180,470,250),r:tqp(s,17,9,13),dmg:26,mul:tqp(s,1.12,0.95,1),skill:'orb',life:tqp(s,1.5,0.75,1.1),look:'orb',col:'#4cc9f0',boom:tqp(s,112,54,78)});SFX.orb();}
  else if(s==='blink')doBlink(mx,my);
  else if(s==='arrow'||s==='volley'){const p=gearPerk('pierce'),sd=gearPerk('side'),A=(o,m)=>shoot({a:fa+o,v:600,r:6,dmg:primBase(),skill:s,life:0.8,look:'arrow',col:w.col,pierce:p,mul:m,vol:s==='volley'?CAST[s]:0});
    if(s==='arrow'){const nx=P.nxT>time?1.35:1;P.nxT=0;A(0,nx);if(sd>0)A(0.2,0.4);if(sd>1)A(-0.2,0.4);}else{const n=tqp(s,3,2,2),w0=tqp(s,0.2,0.035,0.16),m=tqp(s,0.72,0.66,0.75);for(let i=-n;i<=n;i++)A(i*w0,m);}SFX.arrow();}
  else if(s==='shield'){P.shieldT=3;SFX.counter();emit(P.x,P.y-10,18,['#ff8fab','#ffc2d1','#ffffff'],160,0.6,3);}
  else if(s==='quake'){SFX.slam();addShake(12);boom(P.x,P.y,140,'251,133,0');emit(P.x,P.y,34,['#8d8579','#fb8500','#ffd166'],300,0.7,5,300);areaHit(P.x,P.y,130,30,'quake',tq(s)===0?0.95:1,null,tq(s)===0?2.3:1.3);if(tq(s)===1)zone({type:'slowg',x:P.x,y:P.y,r:125,t:5});}
  else if(s==='warcry'){P.cryT=tqp(s,6,13,8);P.cryK=tqp(s,1.42,1.2,1.3);P.hp=Math.min(maxHp(),P.hp+25);SFX.roar();popText(P.x,P.y-40,'WAR CRY!','#ff5d73',1);fx.push({type:'ring',x:P.x,y:P.y,t:0.35,col:'255,93,115'});}
  else if(s==='cleave'){shoot({a:fa,v:430,r:34,dmg:40,skill:'cleave',life:1.1,look:'cleave',col:w.col,pierce:99});SFX.splash();SFX.slash();}
  else if(s==='gale'){shoot({a:fa,v:760,r:15,dmg:45,skill:'gale',life:0.9,look:'gale',col:'#ffe066',pierce:99});SFX.arrow();noise(0.4,0.12,2500);addShake(5);}
  else if(s==='wave'){fx.push({type:'wave',x:P.x,y:P.y-8,a:fa,t:0.4});SFX.splash();emit(P.x+P.fx*60,P.y+P.fy*60,24,['#48cae4','#90e0ef','#ffffff'],260,0.6,4);
    for(const t of targets()){const d=dist(P,t);if(d<t.r+150&&los(P,t)){const g=Math.atan2(t.y-P.y,t.x-P.x);if(Math.abs(angDiff(g,fa))<0.85){hit(t,30,'wave');if(!t.node&&t!==D.boss&&t.t!=='golem')shove(t,Math.cos(g)*50,Math.sin(g)*50);}}}}
  else if(s==='rain'){P.healT=3;SFX.water();}
  else if(s==='breeze'){P.windT=6;P.hp=Math.min(maxHp(),P.hp+35);SFX.water();emit(P.x,P.y-10,22,['#95d5b2','#ffffff','#80ed99'],160,0.8,3,-60);}
  else if(s==='trap'){D.zones=D.zones.filter(z=>z.type!=='trap'||D.zones.filter(q=>q.type==='trap').indexOf(z)>-3);while(D.zones.filter(z=>z.type==='trap').length>2)D.zones.splice(D.zones.findIndex(z=>z.type==='trap'),1);D.zones.push({type:'trap',x:P.x,y:P.y+4,r:tqp(s,40,96,62),t:25,arm:0.4,st:tqp(s,3.8,1.1,2)});SFX.place();}
  else if(s==='arain'){const e=foe(420),q=e||aheadOf(150);D.zones.push({type:'arain',x:q.x,y:q.y,r:tqp(s,88,112,88),t:2.1,tick:0.15,foe:tq(s)===1?null:e||null,fk:tq(s)===0?5:2,mk:tq(s)===1?1.2:1});SFX.arrow();}
  else if(s==='storm'){const ts=targets().filter(t=>!t.node&&dist(P,t)<440&&los(P,t)).sort((a,b)=>dist(P,a)-dist(P,b)).slice(0,tqp(s,6,1,4));tone(90,0.5,'sawtooth',0.07,-40);noise(0.5,0.14,2500);addShake(8);
    for(const t of ts){fx.push({type:'bolt',x:t.x,y:t.y,t:0.3});hit(t,40,'storm',tqp(s,0.88,1,1));if(tq(s)===1)for(let i=0;i<2;i++)if(t.hp>0){fx.push({type:'bolt',x:t.x+rnd(-14,14),y:t.y,t:0.3+i*0.12});hit(t,40,'storm',0.42);}}if(!ts.length)toast('The storm found nothing to strike.');}
  useArt(s,fa,w);if(P.tipOff){P.tipOff=0;P.tipN--;}
  if(fighting&&D&&D.boss&&D.boss.alive){const m=S.mem[D.boss.kind],q=s==='jet'?0.4:1;m.use[s]=(m.use[s]||0)+q;fightUse[s]=(fightUse[s]||0)+q;checkLearn(D.boss,s);}
}
/* teleport: furthest open spot up to 160px in the direction you move (over rocks and monsters, never through a wall) */
function doBlink(mx,my){const l=Math.hypot(mx,my)||1,ux=(P.moving?mx/l:P.fx),uy=(P.moving?my/l:P.fy);
  /* standing still it faces the enemy, so land just short of it */
  const from={x:P.x,y:P.y};for(let d=160;d>=20;d-=10){const q={x:from.x+ux*d,y:from.y+uy*d,r:P.r};if(spotFree(q)&&los(from,q)){P.x=q.x;P.y=q.y;break;}}
  P.inv=Math.max(P.inv,0.35);SFX.blink();coSkill('blink',Math.atan2(uy,ux));for(const [q,c] of [[from,'#c77dff'],[P,'#e0aaff']])emit(q.x,q.y-12,20,[c,'#ffffff','#4cc9f0'],200,0.5,4);
  {const q=tq('blink')===1?from:P,r=tq('blink')===1?100:84;boom(q.x,q.y,r,'199,125,255');addShake(4);areaHit(q.x,q.y,r,20,'blink',tqp('blink',1.25,1,1));}}
function spotFree(q){if(q.x<q.r+20||q.y<q.r+30||q.x>D.w-q.r-20||q.y>D.h-q.r-30)return false;if(solidAt(q.x,q.y,q.r))return false;for(const o of D.rocks)if(!o.deco&&dist(q,o)<o.r+q.r)return false;for(const o of D.nodes)if(o.hp>0&&dist(q,o)<o.r+q.r)return false;return true;}
function shove(t,dx,dy){t.x+=dx;if(solidAt(t.x,t.y,t.r))t.x-=dx;t.y+=dy;if(solidAt(t.x,t.y,t.r))t.y-=dy;}
function burstAt(p,first){const sk=p.boom?null:new Set(first?[first]:[]),r=p.boom||p.burst;boom(p.x,p.y,r,'76,201,240');emit(p.x,p.y,p.boom?24:8,[p.col,'#ffffff','#90e0ef'],p.boom?260:150,0.5,4);if(p.boom){SFX.splash();areaHit(p.x,p.y,r,p.dmg,p.skill,p.mul,null,p.stun);if(p.slow)for(const t of near(p.x,p.y,r))t.chill=Math.max(t.chill||0,p.slow);}else areaHit(p.x,p.y,r,p.dmg,p.skill,0.4,sk);}
function playerProj(p){
  for(const t of targets())if(!p.hits.has(t)&&dist(p,t)<p.r+t.r){p.hits.add(t);
    if(p.boom){p.life=0;burstAt(p);return;}
    /* several arrows of one volley in the same target: each next one does less */
    let vm=1;if(p.vol){if(t.vol!==p.vol){t.vol=p.vol;t.voln=0;}vm=[1,0.6,0.4,0.3,0.25][t.voln++]||0.25;}hit(t,p.dmg,p.skill,p.mul*vm);if(p.drag&&tq('anchor')===1&&!t.node&&t.hp>0){P.inv=Math.max(P.inv,0.45);for(let i=0;i<40&&dist(P,t)>t.r+P.r+10;i++){const d=dist(P,t),x=P.x,y=P.y;slide(P,(t.x-P.x)/d*10,(t.y-P.y)/d*10);if(P.x===x&&P.y===y)break;fx.push({type:'ghost',x:P.x,y:P.y,fl:P.fx<0,t:0.2});}SFX.dash();SFX.slam();}else if(p.drag&&!t.node&&t!==D.boss&&t.hp>0){const d=dist(P,t),n=Math.ceil(Math.max(0,d-46)/8);for(let i=0;i<n;i++)shove(t,(P.x-t.x)/d*8,(P.y-t.y)/d*8);t.stun=tq('anchor')===0?2:1;coHit(t,0,tq('anchor')===0?2:1);SFX.slam();}if(p.burst)burstAt(p,t);
    if(p.pierce>0&&!t.node)p.pierce--;else if(p.pierce<50){p.life=0;return;}}
  const wall=solidAt(p.x,p.y,3)||D.rocks.some(r=>!r.deco&&dist(p,r)<r.r);
  if(wall||(p.boom&&p.life<=0)){p.life=0;if(p.boom)burstAt(p);else emit(p.x,p.y,4,'#8d8579',80,0.3,3);}}
function updateZones(dt){if(!D.zones)return;for(const z of D.zones){z.t-=dt;if(z.type!=='trap'&&z.type!=='arain'){artZone(z,dt);continue;}if(z.fr){if(z.type==='trap')z.arm-=dt;continue;}
    if(z.type==='trap'){z.arm-=dt;if(z.arm<=0&&targets().some(t=>!t.node&&dist(z,t)<t.r+20)){z.t=0;boom(z.x,z.y,z.r,'233,196,106');SFX.breakit();emit(z.x,z.y,18,['#e9c46a','#ffffff'],200,0.5,4);areaHit(z.x,z.y,z.r,34,'trap',z.sm?0.4:1,null,z.sm?1:z.st||2);}}
    else if(z.type==='arain'){if(z.foe&&z.foe.hp>0&&los(z,z.foe)){z.x+=(z.foe.x-z.x)*Math.min(1,dt*(z.fk||2));z.y+=(z.foe.y-z.y)*Math.min(1,dt*(z.fk||2));}z.tick-=dt;if(z.tick<=0){z.tick=0.4;SFX.hit();areaHit(z.x,z.y,z.r,10,'arain',0.45*(z.mk||1));}}}
  D.zones=D.zones.filter(z=>z.t>0);}
Object.assign(SFX,{
  arrow:()=>{noise(0.1,0.07,2600,'bandpass');tone(880,0.08,'triangle',0.045,-420);},
  magic:()=>{tone(740,0.12,'sine',0.05,420);tone(1110,0.1,'triangle',0.025,300,0.03);},
  orb:()=>{tone(260,0.3,'sine',0.06,180);noise(0.2,0.04,700,'bandpass');},
  blink:()=>{tone(300,0.14,'sine',0.06,900);tone(1300,0.2,'triangle',0.045,-700,0.12);noise(0.25,0.07,1500,'bandpass');}
});
/* ---------- drawing ---------- */
function drawZones(){if(!D||!D.zones)return;for(const z of D.zones){if(z.type!=='trap'&&z.type!=='arain'){drawArtZone(z);continue;}
    if(z.type==='trap'){cx.fillStyle='#5c4323';cx.beginPath();cx.ellipse(z.x,z.y,15,8,0,0,7);cx.fill();cx.strokeStyle=z.arm>0?'#adb5bd':'#e9c46a';cx.lineWidth=3;cx.beginPath();cx.ellipse(z.x,z.y,15,8,0,0,7);cx.stroke();cx.fillStyle='#e9ecef';for(let k=0;k<6;k++){const a=k/6*Math.PI*2;cx.fillRect(z.x+Math.cos(a)*12-1.5,z.y+Math.sin(a)*6-5,3,6);}}
    else{cx.fillStyle='rgba(128,237,153,0.13)';cx.beginPath();cx.ellipse(z.x,z.y,z.r,z.r*0.75,0,0,7);cx.fill();cx.strokeStyle='rgba(128,237,153,0.6)';cx.lineWidth=3;cx.stroke();
      cx.lineWidth=3;for(let k=0;k<12;k++){const u=(time*3.2+k*0.29)%1,a=k*2.4,rr=z.r*0.85*Math.sqrt(((k*37)%100)/100),x=z.x+Math.cos(a)*rr,y=z.y+Math.sin(a)*rr*0.75-(1-u)*150;cx.strokeStyle='#d8c08a';cx.beginPath();cx.moveTo(x,y-18);cx.lineTo(x,y);cx.stroke();cx.fillStyle='#e9ecef';cx.fillRect(x-2,y,4,5);}}}}
/* sixteen drawn directions, so a shot never turns in between */
function drawPlayerProj(p){const a=Math.round(Math.atan2(p.vy,p.vx)/(Math.PI/8))*Math.PI/8;
  if(p.look==='bolt'){circle(p.x,p.y,p.r,p.col);circle(p.x-2,p.y-2,3,'#ffffff');circle(p.x-p.vx*0.022,p.y-p.vy*0.022,4,p.col);return;}
  if(p.look==='ember'){for(let k=4;k>0;k--)circle(p.x-p.vx*0.011*k,p.y-p.vy*0.011*k+Math.sin(time*30+k)*2,p.r*(1-k*0.17),k>2?'#c1121f':'#ff8c42');circle(p.x,p.y,p.r,'#ff8c42');circle(p.x,p.y,p.r*0.55,'#ffe066');return;}
  if(p.look==='orb'){const w=1+Math.sin(time*14)*0.1;cx.globalAlpha=0.75;circle(p.x,p.y,p.r*w,p.col||'#4cc9f0');cx.globalAlpha=1;circle(p.x,p.y,p.r*0.6,p.skill==='nova'?'#ffffff':'#90e0ef');circle(p.x-4,p.y-5,3.5,'#ffffff');return;}
  cx.save();cx.translate(p.x,p.y);cx.rotate(a);
  if(p.look==='shard'){cx.fillStyle='#bfe9ff';cx.beginPath();cx.moveTo(14,0);cx.lineTo(-3,-6);cx.lineTo(-12,0);cx.lineTo(-3,6);cx.fill();cx.fillStyle='#ffffff';cx.beginPath();cx.moveTo(14,0);cx.lineTo(-3,-6);cx.lineTo(-2,0);cx.fill();}
  else if(p.look==='shells'){cx.fillStyle='#ffd6a5';cx.beginPath();cx.arc(0,0,5,-1.6,1.6);cx.fill();cx.fillRect(-6,-5,6,10);cx.fillStyle='#e76f51';cx.fillRect(-6,-1,9,2);cx.fillStyle='rgba(255,255,255,0.5)';cx.fillRect(-20,-1,12,2);}
  else if(p.look==='inkd'){cx.fillStyle='#2a1450';cx.beginPath();cx.moveTo(16,0);cx.lineTo(2,-6);cx.lineTo(-16,0);cx.lineTo(2,6);cx.fill();cx.fillStyle='#a883f0';cx.beginPath();cx.moveTo(16,0);cx.lineTo(2,-6);cx.lineTo(-8,-1);cx.fill();cx.fillStyle='#e6d8ff';cx.fillRect(3,-3,5,2.5);}
  else if(p.look==='venom'){cx.fillStyle='#4f7a1c';cx.fillRect(-13,-3,8,6);cx.beginPath();cx.arc(0,0,8,0,7);cx.fill();cx.fillStyle='#a5e84a';cx.beginPath();cx.arc(-1,-1,6,0,7);cx.fill();cx.fillStyle='#efffc4';cx.fillRect(-4,-5,3,3);}
  else if(p.look==='gust'){cx.strokeStyle='#8ff0b8';cx.lineWidth=7;cx.beginPath();cx.arc(-10,0,18,-1.1,1.1);cx.stroke();cx.strokeStyle='#ffffff';cx.lineWidth=2.5;cx.beginPath();cx.arc(-8,0,18,-0.9,0.9);cx.stroke();}
  else if(p.look==='rock'){cx.rotate(-a);circle(0,0,12,'#6b4f35');circle(-1.5,-1.5,9.5,'#a87c50');circle(-4,-5,4,'#e0b98a');}
  else if(p.look==='anchor'){cx.rotate(-a);if(p.ox!==undefined){cx.strokeStyle='#8d99ae';cx.lineWidth=3;cx.setLineDash([5,4]);cx.beginPath();cx.moveTo(0,0);cx.lineTo(P.x-p.x,P.y-8-p.y);cx.stroke();cx.setLineDash([]);}cx.rotate(a+1.57);cx.strokeStyle='#dee2e6';cx.lineWidth=5;cx.beginPath();cx.moveTo(0,14);cx.lineTo(0,-10);cx.moveTo(-6,6);cx.lineTo(6,6);cx.stroke();cx.beginPath();cx.arc(0,-3,11,3.5,5.9);cx.stroke();}
  else if(p.look==='net'){cx.strokeStyle='#52b788';cx.lineWidth=2.5;for(let k=0;k<3;k++){cx.beginPath();cx.arc(0,0,5+k*5,time*9,time*9+5);cx.stroke();}}
  else if(p.look==='cleave'){cx.strokeStyle='#48cae4';cx.lineWidth=12;cx.beginPath();cx.arc(-22,0,38,-1.1,1.1);cx.stroke();cx.strokeStyle='#ffffff';cx.lineWidth=4;cx.beginPath();cx.arc(-20,0,40,-0.95,0.95);cx.stroke();}
  else{const k=p.look==='gale'?1.9:1;cx.scale(k,k);cx.strokeStyle='#d8c08a';cx.lineWidth=3;cx.beginPath();cx.moveTo(-15,0);cx.lineTo(7,0);cx.stroke();cx.fillStyle=p.col||'#e9ecef';cx.beginPath();cx.moveTo(13,0);cx.lineTo(5,-5);cx.lineTo(5,5);cx.fill();cx.fillStyle='#ffffff';cx.fillRect(-17,-4,6,3);cx.fillRect(-17,1,6,3);}
  cx.restore();}
