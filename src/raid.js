/* ---------- the Reef Titan: a boss for a group. It is no floor on the way down, you go to it from the Grotto entrance ----------
   It wears a shield that only one reaction can break: Steam, Freeze, Shock or Shatter. When it breaks, the Titan is open for a while, then it puts on another one.
   If nobody makes the right reaction for a while, it heals. Four wells in the hall lend their element to your weapon, so every path can take part, also alone. */
const RAIDF=995,flName=n=>n===RAIDF?'Sunken Temple':VF(n)?`Fire Mountain, level ${vLvl(n)}`:'B'+n;
const TIT={open:8,wait:13,heal:0.011,wells:[['fire',9,3.4],['water',17,3.4],['frost',9,11.6],['storm',17,11.6]]};
const raidOk=()=>!!(S.mem.serpent&&S.mem.serpent.wins>0);
Object.assign(MOBN,{titan:'Reef Titan'});
BOSSLINES.titan={name:'Reef Titan',
  first:"SO SMALL. AND YOU CAME TO WAKE A REEF?",
  won:"THE CORAL GREW BACK. IT ALWAYS GROWS BACK. AGAIN.",
  last:{slam:"LAST TIME YOU WERE UNDER MY FIST. STAY THERE.",toll:"MY HEART BEATS, AND YOU FALL. LIKE LAST TIME.",walk:"YOU STOOD IN MY WAY. THE SEA DOES NOT DO THAT.",spout:"THE GROUND IS MINE. REMEMBER?",contact:"YOU TOUCHED THE REEF. IT CUTS.",ring:"PIECES OF ME HIT YOU. I HAVE MORE."},
  fav:s=>`${s.toUpperCase()}? I FELT THAT ONCE. LIKE A SHRIMP.`,many:a=>`THE ${ordinal(a).toUpperCase()} TIME. CORAL IS PATIENT TOO.`,fear:s=>`NOT THE ${s.toUpperCase()}.`,
  cause:{slam:"FLAT. LIKE A RAY.",toll:"ONE HEARTBEAT WAS ENOUGH.",walk:"I DID NOT EVEN SEE YOU.",spout:"THE FLOOR TOOK YOU.",contact:"DO NOT LEAN ON THE REEF.",ring:"PEBBLES. ONLY PEBBLES."},
  jab:{slash:"YOU SCRATCH. FISH DO THAT TOO.",arrow:"THORNS. I HAVE MY OWN.",bolt:"LITTLE LIGHTS. PRETTY."},
  defeat:"THE TIDE... GOES OUT. I WILL SLEEP. AND GROW.",enrage:"ENOUGH! THE WHOLE REEF WAKES!",
  learn:s=>`I KNOW THE ${s.toUpperCase()} NOW.`,stance:s=>'COME.',counter:s=>'NO.',afraid:"THAT HURTS THE STONE!",rent:n=>`${n} TIMES. THERE IS A CORAL WITH YOUR NAME.`};
WEAK.titan=['none','none'];
BIOMES.temple=Object.assign({},BIOMES.belfry,{name:'Sunken Temple',floor:'#4a7f7c',alt:'#427370',top:'#07161c',face:'#8a7a58',lip:'#d8c08a',acc:'72,202,228',dark:0.55,props:['column'],id:'temple'});
const shNow=b=>b&&b.shk>=0?RK[b.shk]:null;
/* how many right reactions a shield takes */
const shNeed=()=>1+Math.max(1,Math.min(4,(D&&D.party)||1));
function makeTitan(){const m=S.mem.titan||{};return{kind:'titan',x:18*T,y:7.5*T,r:46,hp:Math.round(26000*(1+0.05*Math.min(m.wins||0,3))),max:Math.round(26000*(1+0.05*Math.min(m.wins||0,3))),dm:1.2,atkT:2.6,atk:null,stance:null,stanceT:99,learned:[],speech:null,hurtT:0,contactCd:0,feared:false,enraged:false,alive:true,shk:Math.floor((D.seed/7)%4),shp:1,noT:0,heal:false};}
function setWells(){D.wells=TIT.wells.map(([el,x,y])=>({el,x:x*T,y:y*T,on:0}));}
/* the leader counts. Called for every reaction on the Titan */
function shieldHit(b,r){if(b.stag>0||b.shk<0)return;if(RK[b.shk]!==r){if(!(b.wrT>time)){b.wrT=time+2.5;comboTxt({x:b.x,y:b.y-26,r:b.r},`It takes ${REACT[RK[b.shk]].n.toUpperCase()}`,'#ced4da');}return;}
  b.noT=0;b.heal=false;b.shp=Math.max(0,b.shp-1/shNeed());emit(b.x,b.y-20,26,[ELS[REACT[r].a].col,ELS[REACT[r].b].col,'#ffffff'],260,0.7,5);SFX.breakit();addShake(7);
  if(b.shp<0.02)shieldDown(b);else comboTxt({x:b.x,y:b.y-26,r:b.r},'THE SHIELD CRACKS!','#ffd166');}
function shieldDown(b){b.shl=b.shk;b.shk=-1;b.shp=0;b.heal=false;b.noT=0;b.stag=TIT.open;b.atk=null;b.atkT=1;if(b.aid!==undefined)b.aid++;b.soak=b.burn=b.chill=b.zap=0;comboTxt(b,'SHIELD BROKEN! ALL ON IT!','#ffd166');fx.push({type:'ring',x:b.x,y:b.y,t:0.5,col:'255,217,102'});emit(b.x,b.y,50,['#ffd166','#ffffff','#4cc9f0'],320,1,5);SFX.slam();SFX.win();addShake(12);}
function shieldUp(b){const l=[0,1,2,3].filter(i=>i!==b.shl);b.shk=l[Math.floor(Math.random()*l.length)];b.shp=1;b.noT=0;const r=RK[b.shk];SFX.roar();fx.push({type:'ring',x:b.x,y:b.y,t:0.45,col:'76,201,240'});comboTxt(b,`NEW SHIELD: ${REACT[r].n.toUpperCase()}`,ELS[REACT[r].b].col);}
/* the shield itself, every frame, also while it kneels */
function titanTick(dt){const b=D&&D.boss;if(!b||b.kind!=='titan')return;
  for(const w of D.wells||[]){const near=dist(P,w)<54&&P.hp>0&&b.alive;w.on=near?1:Math.max(0,w.on-dt*3);if(near&&(P.edgeEl!==w.el||!(P.edgeT>10))){const fresh=P.edgeEl!==w.el||!(P.edgeT>0);P.edgeEl=w.el;P.edgeT=12;P.tipN=0;P.tipOff=0;if(fresh){SFX.magic();popText(P.x,P.y-40,`${elTag(w.el)} weapon`,ELS[w.el].col,1);emit(w.x,w.y-14,14,[ELS[w.el].col,'#ffffff'],130,0.6,4,-60);}}pushCircle(P,w,20);}
  if(!b.alive||!fighting||coGuest())return;
  guardTick(b,dt);if(!b.alive)return;
  if(b.shk<0){if(!(b.stag>0))shieldUp(b);return;}
  /* what is on it stays longer, so one player has the time to fetch the second element */
  for(const k of ['soak','burn','chill','zap'])if(b[k]>0)b[k]+=dt*0.55;
  b.noT+=dt;if(b.noT>TIT.wait+((D.party||1)<2?4:0)){if(!b.heal){b.heal=true;comboTxt(b,'IT HEALS! BREAK THE SHIELD!','#80ed99');bossSay(b,'THE REEF GROWS BACK.');SFX.gel();}
    const top=b.max*(b.ph===2?1/3:b.ph?2/3:1);if(b.hp<top){b.hp=Math.min(top,b.hp+b.max*TIT.heal*dt);if(Math.random()<dt*12)emit(b.x+rnd(-40,40),b.y-rnd(0,60),1,['#80ed99','#d8f5c8'],30,0.9,4,-50);}}}
function updateTitan(b,dt){const Q=coBossTarget(b),dm=b.dm,d=Math.max(1,dist(Q,b));b.hurtT=Math.max(0,b.hurtT-dt);b.contactCd=Math.max(0,b.contactCd-dt);
  if(!b.enraged&&b.hp<b.max/3){b.enraged=true;bossSay(b,BOSSLINES.titan.enrage);SFX.roar();addShake(10);}
  const a=b.atk;
  if(!a){b.atkT=coGuest()?9:b.atkT-dt;if(d>84){const v=b.enraged?62:46;b.x+=(Q.x-b.x)/d*v*dt;b.y+=(Q.y-b.y)/d*v*dt;}
    if(b.atkT<=0){const c=wchoose(b,d<130?['slam','slam','toll','spout','walk']:['slam','spout','spout','toll','walk','walk']);
      if(c==='toll'){b.atk={type:'toll',t:1,T:1,gap:Math.atan2(Q.y-b.y,Q.x-b.x)+rnd(0.4,1.1)*(Math.random()<0.5?-1:1),fan:b.enraged};tone(82,0.9,'sine',0.07,30);}
      else if(c==='slam')b.atk={type:'slam',t:1.05,T:1.05,x:Q.x,y:Q.y,r:104};
      else if(c==='walk')b.atk={type:'walk',phase:'tele',t:0.9,dx:(Q.x-b.x)/d,dy:(Q.y-b.y)/d};
      else{const spots=[];for(let i=0;i<(b.enraged?5:3);i++)spots.push({delay:i*0.5,t:0.85,T:0.85,r:60,x:0,y:0,on:false,done:false});b.atk={type:'spout',spots};}}}
  else{a.t-=dt;
    if(a.type==='toll'&&a.t<=0){for(let i=0;i<(a.fan?2:1);i++)ringAdd(b.x,b.y-10,{gap:a.gap+i*0.8,gn:a.fan?3:4,gw:0.38,dmg:Math.round(23*dm),v:a.fan?235:210,wait:i*0.8});tollSound(1);addShake(6);endAtk(b);}
    else if(a.type==='slam'&&a.t<=0){if(Math.hypot(P.x-a.x,P.y-a.y)<a.r+P.r)hurt(34*dm,'slam');fx.push({type:'boom',x:a.x,y:a.y,r:a.r,t:0.35,col:'255,93,115'});emit(a.x,a.y,28,['#c9a85a','#ff8fab','#ffffff'],270,0.6,5,400);addShake(12);SFX.slam();endAtk(b);}
    else if(a.type==='walk'){if(a.phase==='tele'){if(a.t<=0){a.phase='go';a.t=0.95;SFX.roar();}}
      else{b.x+=a.dx*400*dt;b.y+=a.dy*400*dt;if(Math.random()<0.6)emit(b.x,b.y+30,1,'#c9a85a',60,0.5,5);if(dist(P,b)<P.r+b.r)hurt(30*dm,'walk');if(a.t<=0||b.x<=3*T+b.r+1||b.x>=D.w-b.r-11){addShake(8);SFX.slam();endAtk(b);}}}
    else if(a.type==='spout'){for(const s of a.spots){if(s.done)continue;if(!s.on){s.delay-=dt;if(s.delay<=0){s.on=true;s.x=P.x+rnd(-20,20);s.y=P.y+rnd(-20,20);}}else{s.t-=dt;if(s.t<=0){s.done=true;if(Math.hypot(P.x-s.x,P.y-s.y)<s.r+P.r)hurt(22*dm,'spout');fx.push({type:'boom',x:s.x,y:s.y,r:s.r,t:0.35,col:'255,143,171'});emit(s.x,s.y,20,['#ff8fab','#ffc2d1','#ffffff'],240,0.7,4,400);SFX.breakit();addShake(5);}}}if(a.spots.every(s=>s.done))endAtk(b);}}
  b.x=clamp(b.x,3*T+b.r,D.w-b.r-10);b.y=clamp(b.y,b.r+60,D.h-b.r-24);
  if(!(b.atk&&b.atk.type==='walk'&&b.atk.phase==='go')&&dist(P,b)<P.r+b.r&&b.contactCd<=0){hurt(14*dm,'contact');b.contactCd=0.8;}}
function titanWon(b,first){const p=Math.min(MAXP,(D.party||1)),g=7000+1000*(p-1);add('scale',6);add('heart',2);add('ink',4);add('lantern',3);earn(g);let sub=`+6 🐉 · +2 💙 · +4 🫧 · +3 🏮 · +${g}g`;return sub;}
/* co-op: what the leader tells about the shield, and how a guest takes it */
const titanSnap=b=>b.kind==='titan'?[b.shk,+b.shp.toFixed(2),b.heal?1:0]:undefined;
function titanTake(b,q){if(b.kind!=='titan'||!Array.isArray(q))return;const k=Math.round(num(q[0],-1,3,-1)),h=!!q[2],p=num(q[1],0,1,1);if(k!==b.shk){if(k<0){b.shl=b.shk;SFX.win();emit(b.x,b.y,50,['#ffd166','#ffffff','#4cc9f0'],320,1,5);comboTxt(b,'SHIELD BROKEN! ALL ON IT!','#ffd166');}else if(b.shk<0)comboTxt(b,`NEW SHIELD: ${REACT[RK[k]].n.toUpperCase()}`,ELS[REACT[RK[k]].b].col);}
  if(h&&!b.heal)comboTxt(b,'IT HEALS! BREAK THE SHIELD!','#80ed99');b.shk=k;b.shp=p;b.heal=h;}
/* the way in, at the Grotto */
function raidRow(b){const ok=raidOk(),r=bossRest(RAIDF),m=S.mem.titan||{},lv=S.level;row(b,{icon:'🗿',title:'Reef Titan <small>for a group</small>',sub:!ok?'🔒 Something huge sleeps in a temple beside the Grotto. Beat the Tide Serpent on B10 first.':`Its shield asks for a different reaction each time, and it heals when nobody makes it. Best with 2 to 4 friends: they come along when they are on your island. Alone it is slower, but it works.<br><span class="${lv>=17?'okc':'noc'}">Good from level 17</span>${r?S.bossAt[RAIDF]===S.day?'<br>Beaten today. It is back tomorrow.':`<br>Still resting, back in ${clock(bossLeft(RAIDF))}.`:''}`,dim:!ok||r,btns:ok?[{l:'Fight',off:r,f:()=>{closePanel();coEnter(RAIDF);}}]:[]});}
