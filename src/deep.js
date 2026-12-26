/* ================= DEEP: monsters and rings of sound below B15, the Drowned Bell, the goal of the day, and the big projects ================= */
const deepK=()=>BOSSK.filter(k=>!(k==='mother'&&S.maxFloor<=10)&&!(k==='keeper'&&S.maxFloor<=15)&&!(k==='titan'&&!raidOk()));
/* does this one make a noise right now? The deep hears, it does not see */
const loud=q=>q===P?!!(P.moving||P.dashT>0||P.swing>0||(HIST.length&&time-HIST[HIST.length-1].t<0.6)):q.mv!==undefined?!!q.mv:true;

/* ---------- rings of sound: they grow from a bell, and there are gaps in them ---------- */
function ringAdd(x,y,o){if(!D)return;(D.rings=D.rings||[]).push(Object.assign({x,y,r:16,v:225,max:900,gap:0,gn:3,gw:0.42,dmg:10,src:'toll',wait:0},o));}
const inGap=(q,a)=>{for(let i=0;i<q.gn;i++)if(Math.abs(angDiff(a,q.gap+i*Math.PI*2/q.gn))<q.gw)return true;return false;};
const ringNear=(x,y)=>!!(D&&D.rings)&&D.rings.some(q=>!(q.wait>0)&&!q.hit&&Math.abs(Math.hypot(x-q.x,y-q.y)-q.r)<56);
function ringTick(dt){if(!D.rings||!D.rings.length)return;for(const q of D.rings){if(q.wait>0){q.wait-=dt;if(q.wait<=0)tollSound(q.src==='toll'&&q.max>300);continue;}q.r+=q.v*dt;if(q.hit||P.hp<=0||dead)continue;const d=dist(P,q);if(Math.abs(d-q.r)<P.r*0.6+7&&!inGap(q,Math.atan2(P.y-q.y,P.x-q.x))&&los(P,q)){q.hit=1;hurt(q.dmg,q.src);if(!D||!D.rings)return;}}
  D.rings=D.rings.filter(q=>q.r<q.max);}
function drawRings(){if(!D.rings)return;cx.lineCap='butt';for(const q of D.rings){if(q.wait>0)continue;const big=q.max>300,step=Math.PI*2/q.gn,k=big?1:clamp((q.max-q.r)/60,0,1);for(let i=0;i<q.gn;i++){const a=q.gap+i*step+q.gw,b=q.gap+(i+1)*step-q.gw;for(const [w,c] of [[big?14:10,`rgba(255,93,115,${0.35*k})`],[big?6:4,`rgba(255,217,102,${k})`],[2,`rgba(255,250,220,${k})`]]){cx.strokeStyle=c;cx.lineWidth=w;cx.beginPath();cx.arc(q.x,q.y,Math.max(1,q.r),a,b);cx.stroke();}}}}
function tollSound(big){for(const [f,v,t] of big?[[73,0.16,1.8],[146,0.08,1.4],[185,0.05,1],[294,0.03,0.7]]:[[587,0.05,0.7],[880,0.03,0.5],[1174,0.02,0.3]])tone(f,t,'sine',v,-2);}

/* ---------- the four monsters ----------
   Each says where it wants to go: [vx, vy]. m.st is move, tele, charge or lunge, as with the older ones */
const DEEPAI={
  mender(m,dt,q){return q.d>20?[q.tx*m.spd,q.ty*m.spd]:[0,0];},
  /* an anchor for a shield: hits from the front bounce off, until it has charged */
  hermit(m,dt,q){if(m.fa===undefined)m.fa=Math.atan2(q.ay,q.ax);if(m.open>0){m.open-=dt;return[0,0];}
    if(m.st==='move'){m.fa+=clamp(angDiff(Math.atan2(q.ty,q.tx),m.fa),-1.9*dt,1.9*dt);if(m.stT<=0&&q.d<210&&q.see&&Math.abs(angDiff(Math.atan2(q.ay,q.ax),m.fa))<0.5){m.st='tele';m.stT=0.7;m.lx=q.ax;m.ly=q.ay;m.fa=Math.atan2(q.ay,q.ax);}return[q.tx*m.spd,q.ty*m.spd];}
    if(m.st==='tele'){if(m.stT<=0){m.st='charge';m.stT=0.5;noise(0.2,0.06,300,'bandpass');}return[0,0];}
    if(m.stT<=0){m.st='move';m.stT=2.4;m.open=2;return[0,0];}return[m.lx*330,m.ly*330];},
  /* rolls along slowly. Close by, or when it is hit, its spines go up, and then out */
  urchin(m,dt,q){if(m.st==='move'){if(m.stT<=0&&q.see&&(q.d<105||m.hurtT>0&&q.d<230)){m.st='tele';m.stT=0.6;}return[q.tx*m.spd,q.ty*m.spd];}
    if(m.stT<=0){m.st='move';m.stT=2.6;const a0=Math.random()*0.8;for(let i=0;i<8;i++){const a=a0+i*Math.PI/4;proj.push({x:m.x,y:m.y,vx:Math.cos(a)*250,vy:Math.sin(a)*250,r:6,dmg:Math.round(m.dmg*0.8),from:'b',src:fighting?'contact':'urchin',life:0.6,spine:1});}tone(700,0.1,'triangle',0.05,-300);}return[0,0];},
  /* keeps away and rings. The ring has two gaps, and wakes everybody who hears it */
  chimer(m,dt,q){const k=time*2.2+m.wob*0.2,far=q.d>165||!q.see?1:q.d<110?-0.9:0;if(m.st==='move'){if(m.stT<=0&&q.d<250&&q.see){m.st='tele';m.stT=0.75;tone(1174,0.3,'sine',0.03,60);}return[q.tx*m.spd*far-q.ty*24+Math.cos(k)*26,q.ty*m.spd*far+q.tx*24+Math.sin(k*1.2)*26];}
    if(m.stT<=0){m.st='move';m.stT=3+Math.random();ringAdd(m.x,m.y,{r:8,v:165,max:215,gn:2,gw:0.55,gap:Math.random()*3.14,dmg:m.dmg,src:'chimer'});tollSound();for(const o of D.mobs)if(o.hp>0&&!o.aggro&&dist(o,m)<240)o.aggro=true;}return[0,0];},
  /* a statue, as long as it is quiet */
  listener(m,dt,q){m.up=loud(q.Q)?1:Math.max(0,(m.up||0)-dt*4);return m.up>0.4?[q.tx*m.spd,q.ty*m.spd]:[0,0];}
};
/* how much of a hit gets through */
function mobGuard(t){if(t.t!=='hermit'||t.open>0||t.stun>0||t.st==='charge'||t.fa===undefined||Math.abs(angDiff(Math.atan2(P.y-t.y,P.x-t.x),t.fa))>1.05)return 1;if(!(t.gdT>time)){t.gdT=time+0.7;popText(t.x,t.y-t.r-22,'BLOCKED','#ced4da');tone(520,0.12,'square',0.03,-120);}return 0.2;}
function hermitPic(f,s,fc){const g=[0,2.5,0,-2.5][f];cx.scale(fc,1);for(const [x,k] of [[-14,1],[-5,-1],[6,1]])strk(cx,'#8c3d2a',4,x,-6,x-3,0,x-5+g*k,5);ell(cx,-6,-20,20,17,'#37474c');ell(cx,-8,-22,17,14,'#5d7479');ell(cx,-12,-27,8,6,'#8fa7a8');strk(cx,'#37474c',3,-22,-14,-8,-8,8,-14);ell(cx,8,-9,11,9,'#e0674a');ell(cx,6,-12,7,4,'#ffa27c');for(const q of [2,11]){strk(cx,'#8c3d2a',2.4,q,-15,q+2,-24);eyes(q+2,-26,3.6,'#fff3d0');}
  if(s==='open'){strk(cx,'#37474c',6,18,3,34,6);strk(cx,'#7c9296',3,18,2,34,5);ell(cx,16,-4,6,5,'#e0674a');}else{const u=s==='tele'?-6:0,X=s==='charge'?24:19;strk(cx,'#26353a',8,X,-32+u,X,2+u);strk(cx,'#7c9296',4,X-1,-32+u,X-1,1+u);strk(cx,'#26353a',7,X-11,-2+u,X-6,6+u,X,8+u,X+7,5+u,X+11,-4+u);strk(cx,'#7c9296',3,X-11,-3+u,X-6,4+u,X,6+u,X+7,3+u,X+11,-5+u);strk(cx,'#26353a',5,X-8,-26+u,X+8,-26+u);ell(cx,X,-36+u,5,5,'#26353a');ell(cx,X,-36+u,2,2,'#c9572e');ell(cx,X-4,-12+u,6,5,'#e0674a');}}
function urchinPic(f,tele){const n=14,L=tele?25:17,c=tele?'#ff5d73':'#7a4fb0';for(let i=0;i<n;i++){const a=i/n*Math.PI*2+f*0.11,q=L+(i%2?3:-1);strk(cx,tele?'#8c2340':'#3a2360',4,Math.cos(a)*8,-13+Math.sin(a)*8,Math.cos(a)*q,-13+Math.sin(a)*q*0.92);strk(cx,c,2,Math.cos(a)*8,-14+Math.sin(a)*8,Math.cos(a)*(q-3),-14+Math.sin(a)*(q-3)*0.92);}ell(cx,0,-13,13,12,'#3a2360');ell(cx,-1.5,-15,10.5,9,'#5a3790');ell(cx,-5,-19,4,3,'#b48be0');for(const x of [-4.5,4.5])eyes(x,-12,3.6,'#fff3d0');box(cx,'#fff3d0',-2,-5.6,4,2.4);}
function chimerPic(f,tele){const s=tele?[-5,0,5,0][f]:[-2,0,2,0][f],c=tele?'#ffd23f':'#d99a2a';for(let k=-1;k<=1;k++){strk(cx,'#59c0b0',3,k*7+s*0.3,0,k*8-s*0.6,9,k*6-s,17);ell(cx,k*6-s,18,2.6,2.6,'#c4f7ea');}ell(cx,s*0.4,-20,4,4,'#6b4210');poly(cx,'#6b4210',-11,-14,11,-14,18,3,-18,3);ell(cx,0,-14,11,8,'#6b4210');poly(cx,c,-9,-13,6,-13,11,0,-15,0);ell(cx,-1.5,-14,8.6,6,c);box(cx,'#fff1a8',-7,-16,3,13);box(cx,'#6b4210',-15,-4,30,2);for(const x of [-5,5])box(cx,'#241a38',x-1.4,-11,3,5);box(cx,'#241a38',-2,-4,4,tele?5:2);}
function listenerPic(f,on,fc){const s=on?[0,2,0,-2][f]:0,c=on?'#7f97a0':'#8a8f98',d='#4b535e',l='#c2ccd2';cx.scale(fc,1);box(cx,d,-9+s,0,8,13);box(cx,d,2-s,0,8,13);poly(cx,d,-15,-34,14,-34,17,4,-17,4);poly(cx,c,-15,-34,5,-34,7,2,-17,2);poly(cx,l,-13,-32,-6,-32,-8,-4,-14,-4);strk(cx,d,7,13,-28,on?25:16,on?-24:-10,on?33:15,on?-28+s:0);strk(cx,c,4,13,-29,on?25:16,on?-26:-10,on?32:15,on?-30+s:0);ell(cx,0,-43,12,12,d);ell(cx,-2,-44,9.6,10,c);ell(cx,-5,-48,4,3.4,l);
  for(const q of [-1,1]){poly(cx,d,q*9,-50,q*22,-60,q*20,-40,q*10,-36);poly(cx,on?'#59e0c8':'#6b737e',q*11,-48,q*19,-55,q*17,-43,q*11,-39);}box(cx,'#2c3340',-7,-46,13,3);box(cx,on?'#59e0c8':'#2c3340',-4,-37,7,3);for(const [x,y] of [[-10,-12],[4,-20]])ell(cx,x,y,3.4,2.4,'#5cae6a');}
const DEEPPIC={
  straw:m=>hallPic(m),spar:m=>hallPic(m),gfig:m=>hallPic(m),mini:m=>hallPic(m),duel:m=>hallPic(m),
  mender(m){drawMender(m,beat(4,m.aggro?8:5));return[null,m.y];},
  hermit(m,f,t){const s=m.open>0?'open':m.st,fc=Math.cos(m.fa===undefined?0:m.fa)<0?-1:1;if(t){cx.save();cx.translate(m.x,m.y);cx.rotate(Math.atan2(m.ly,m.lx));cx.fillStyle='rgba(255,93,115,0.24)';cx.fillRect(0,-m.r,165,m.r*2);cx.restore();}shadow(m.x,m.y+10,24,6);if(m.open>0&&Math.random()<0.1)emit(m.x+rnd(-12,12),m.y-40,1,'#ffd166',20,0.6,3,-20);return[posed(['hm',f,s,fc].join(),96,76,48,54,()=>hermitPic(f,s,fc)),m.y+10];},
  urchin(m,f,t){shadow(m.x,m.y+9,18,5);const k=beat(4,m.st==='move'&&m.aggro?6:2);return[posed('uc'+k+t,70,66,35,46,()=>urchinPic(k,t)),m.y+10];},
  chimer(m,f,t){shadow(m.x,m.y+20,13,4);const k=beat(4,t?12:4);return[posed('cm'+k+t,56,62,28,34,()=>chimerPic(k,t)),m.y-8];},
  listener(m,f){const on=m.aggro&&(m.up||0)>0.4,fc=m.face||1;shadow(m.x,m.y+13,18,6);return[posed(['ls',on?f:0,on,fc].join(),88,86,44,66,()=>listenerPic(on?f:0,on,fc)),m.y];}
};

/* ---------- the Drowned Bell ----------
   It is blind. It goes for the last noise it heard: feet, blades, spells, or one of the two gongs */
const GONGCD=20;
function setGongs(){D.gongs=[{x:7*T,y:3.8*T,cd:0,sw:0},{x:20*T,y:11.4*T,cd:0,sw:0}];}
function gongHit(i,mine){const z=D.gongs&&D.gongs[i],b=D.boss;if(!z||z.cd>0||!b||!b.alive)return;z.cd=GONGCD;z.sw=1.2;for(const [f,v,t] of [[196,0.12,1.4],[294,0.07,1.1],[466,0.04,0.8]])tone(f,t,'triangle',v,-3);fx.push({type:'ring',x:z.x,y:z.y-24,t:0.35,col:'255,217,102'});if(mine&&coGuest()){coHit(b,i,4);return;}
  if(!fighting||b.stag>0||(b.atk&&b.atk.phase==='go'))return;const d=Math.max(1,dist(z,b));b.ear={x:z.x,y:z.y};b.stance=null;if(b.aid!==undefined)b.aid++;b.atk={type:'walk',phase:'tele',t:0.55,dx:(z.x-b.x)/d,dy:(z.y-b.y)/d,x:z.x,y:z.y};bossSay(b,'Dommm? Who is there?');}
function gongAct(){if(!D.gongs||!D.boss||!D.boss.alive)return null;const i=D.gongs.findIndex(z=>dist(P,z)<56);if(i<0)return null;const z=D.gongs[i];return z.cd>0?{l:'Still humming',x:z.x,y:z.y-70,f:()=>toast(`Let it get quiet first: ${Math.ceil(z.cd)}s.`)}:{l:'Strike the gong',x:z.x,y:z.y-70,f:()=>gongHit(i,true)};}
function drawGong(z){shadow(z.x,z.y,24,7);const k=z.sw>0?1+beat(2,14):0;putPose(posed('gg'+k+(z.cd>0),76,84,38,70,()=>{const s=[0,-4,4][k];for(const x of [-24,24]){box(cx,'#4a2f1c',x-4,-60,8,60);box(cx,'#a9744a',x-4,-60,3,60);}box(cx,'#4a2f1c',-32,-66,64,8);box(cx,'#a9744a',-32,-66,64,3);strk(cx,'#d9c39a',2,-10,-60,-9+s,-44);strk(cx,'#d9c39a',2,10,-60,9+s,-44);const c=z.cd>0?'#9a7a3a':'#ffc838';ell(cx,s,-32,19,19,'#7a4a12');ell(cx,s-1,-33,16.5,16.5,c);ell(cx,s-5,-38,6,5,z.cd>0?'#c4a562':'#fff1a8');ell(cx,s,-32,6,6,'#7a4a12');ell(cx,s-1,-33,4,4,c);}),z.x,z.y);}
/* when nothing makes a sound it guesses: a spot at least four and a half tiles away from you */
function earGuess(b,Q){let o=null,v=-1;for(let i=0;i<40;i++){const z={x:rnd(3*T,D.w-3*T),y:rnd(3.5*T,D.h-2.5*T)},q=dist(z,Q);/* and never through you */const L=Math.max(1,dist(z,b)),k=clamp(((Q.x-b.x)*(z.x-b.x)+(Q.y-b.y)*(z.y-b.y))/(L*L),0,1.6),c=Math.hypot(b.x+(z.x-b.x)*k-Q.x,b.y+(z.y-b.y)*k-Q.y);if(q>4.5*T&&(c>110||c>dist(b,Q)-4))return z;if(q>v){v=q;o=z;}}return o;}
function updateKeeper(b,dt){
  const Q=coBossTarget(b),dm=b.dm;b.hurtT=Math.max(0,b.hurtT-dt);b.contactCd=Math.max(0,b.contactCd-dt);bossStance(b,dt);
  if(!b.ear)b.ear={x:Q.x,y:Q.y};if(loud(Q)){b.ear={x:Q.x,y:Q.y};b.quiet=0;b.gs=null;}else{b.quiet=(b.quiet||0)+dt;if(b.quiet>0.7){b.gt=(b.gt||0)-dt;if(!b.gs||b.gt<=0){b.gt=2.8;b.gs=earGuess(b,Q);}const k=Math.min(1,dt*260/Math.max(1,dist(b.gs,b.ear)));b.ear={x:b.ear.x+(b.gs.x-b.ear.x)*k,y:b.ear.y+(b.gs.y-b.ear.y)*k};}}
  if(b.enraged&&Math.random()<dt*10)emit(b.x+rnd(-30,30),b.y+20,1,['#ff7a4a','#ffd166'],40,0.8,3,-60);
  const a=b.atk,E=b.ear,d=Math.max(1,dist(E,b));
  if(!a){b.atkT=coGuest()?9:b.atkT-dt;if(d>66){const v=b.enraged?66:50;b.x+=(E.x-b.x)/d*v*dt;b.y+=(E.y-b.y)/d*v*dt;}
    if(b.atkT<=0){if(b.hp<b.max*0.6&&b.summons<2&&Math.random()<0.4)b.atk={type:'summon',t:0.8};
      else{const c=wchoose(b,b.quiet>0.7?['toll','slam','slam','slam','walk','walk','walk','walk']:d<90?['toll','slam','slam','walk']:['toll','slam','walk','walk']);
        b.atk=c==='toll'?{type:'toll',t:0.95,T:0.95,gap:Math.atan2(Q.y-b.y,Q.x-b.x)+rnd(0.5,1.2)*(Math.random()<0.5?-1:1),fan:b.enraged}:c==='slam'?{type:'slam',t:1.05,T:1.05,x:E.x,y:E.y,r:92}:{type:'walk',phase:'tele',t:0.85,dx:(E.x-b.x)/d,dy:(E.y-b.y)/d};if(c==='toll')tone(110,0.9,'sine',0.05,30);}}}
  else{a.t-=dt;
    if(a.type==='toll'&&a.t<=0){const n=a.fan?2:1;for(let i=0;i<n;i++)ringAdd(b.x,b.y-10,{gap:a.gap+i*1.05,gn:a.fan?3:4,gw:0.36,dmg:Math.round(24*dm),v:a.fan?245:220,wait:i*0.75});tollSound(1);addShake(6);endAtk(b);}
    else if(a.type==='slam'&&a.t<=0){if(Math.hypot(P.x-a.x,P.y-a.y)<a.r+P.r)hurt(35*dm,'slam');fx.push({type:'boom',x:a.x,y:a.y,r:a.r,t:0.35,col:'255,93,115'});emit(a.x,a.y,28,['#5f7f7a','#c9a85a','#ffffff'],270,0.6,5,400);addShake(11);SFX.slam();endAtk(b);}
    else if(a.type==='walk'){if(a.phase==='tele'){if(a.t<=0){a.phase='go';a.t=1.1;noise(0.4,0.1,260,'bandpass');}}
      else{b.x+=a.dx*430*dt;b.y+=a.dy*430*dt;if(Math.random()<0.6)emit(b.x,b.y+22,1,'#4c6e68',60,0.5,5);if(dist(P,b)<P.r+b.r)hurt(31*dm,'walk');
        const g=a.x!==undefined&&Math.hypot(b.x-a.x,b.y-a.y)<64,wl=b.x<=3*T+b.r+1||b.x>=D.w-b.r-11||b.y<=b.r+51||b.y>=D.h-b.r-31;
        if(g||(wl&&a.hitW)){endAtk(b);if(!coGuest()){b.stag=g?4:1.4;b.atk=null;comboTxt(b,g?'THE GONG SHAKES IT!':'DAZED!','#ffd166');}if(g)for(const z of D.gongs||[])if(z.x===a.x)z.sw=1.2;SFX.slam();addShake(9);}else{a.hitW=wl;if(a.t<=0)endAtk(b);}}}
    else if(a.type==='summon'&&a.t<=0){if(!coGuest())for(let i=0;i<2;i++){const e=makeMob('chimer',clamp(b.x+rnd(-120,120),4*T,D.w-2*T),clamp(b.y+rnd(-110,110),2*T,D.h-2*T),mobScale(D.floor)*0.8);e.aggro=true;D.mobs.push(e);emit(e.x,e.y,16,['#ffd166','#ffffff'],160,0.5,3);}b.summons++;bossSay(b,'Sing, little ones.');tollSound();endAtk(b);}}
  b.x=clamp(b.x,3*T+b.r,D.w-b.r-10);b.y=clamp(b.y,b.r+50,D.h-b.r-30);
  const run=b.atk&&b.atk.type==='walk'&&b.atk.phase==='go';if(!run&&dist(P,b)<P.r+b.r&&b.contactCd<=0){hurt(15*dm,'contact');b.contactCd=0.8;}
}
/* where it is listening right now */
function drawEar(b){if(!b.ear||b.stag>0||!fighting)return;const q=b.quiet>0.8;cx.strokeStyle=q?'rgba(160,190,200,0.55)':'rgba(89,224,200,0.75)';cx.lineWidth=2;for(const k of [0,1]){const r=12+((time*(q?8:22)+k*11)%22);cx.beginPath();cx.ellipse(b.ear.x,b.ear.y+8,r,r*0.5,0,0,7);cx.stroke();}}
/* what happens every frame down there */
function deepTick(dt){ringTick(dt);if(!D)return;if(D.gongs)for(const z of D.gongs){if(z.cd>0)z.cd-=dt;if(z.sw>0)z.sw-=dt;if(D.boss&&D.boss.alive)pushCircle(P,z,14);}
  dgTick(dt);if(D.boss&&!D.boss.alive&&deepDue()&&!dead&&P.hp>0){D.due=(D.due||0)+dt;const b=D.boss;b.hurtT=0;b.stance=null;b.atk=null;b.enraged=false;b.sit=1;/* it gets up once more, and sits down in front of you */
    const g={x:P.x+(P.y<5*T?110*(P.x>D.w/2?-1:1):0),y:Math.max(4*T,P.y-64)},d=dist(b,g);if(D.due>1&&d>16){b.sit=2;const k=Math.min(1,dt*Math.max(130,d*1.4)/d);b.x+=(g.x-b.x)*k;b.y+=(g.y-b.y)*k;}if(D.due>4.2)taleStart('kiki','deep');}}

/* ---------- it was never angry ---------- */
const TALEDEEP={t:'Somebody to say good night to',l:['*The light in its eyes goes out. Then, slowly, it comes back, smaller than before. It does not strike.','*It holds its breath, to hear you better.','*“You did not run,” says the bell. “They all run. Do you have the feet from above?”','> I live on the island. That bell on your head hung at our market.','*“It fell down to me. Nothing else ever came down and stayed. When it still rang up there, I knew that somebody was saying good night.”','*“Then it was quiet. So I put it on, to hear better. I walked, and I listened, and I bumped my head. Dommm. Nobody answered.”'],
  q:'What do you tell it?',a:[['We will ring for you. Every evening.','*It is still for so long that you think it fell asleep. “Every evening,” it says at last. “Then I do not have to look for you.”'],['Why did you never come up?','*“I am big. The stairs are small. And the light bites.” It thinks about it. “But I can answer. If somebody calls, I can always answer.”']],
  z:['*With both hands it lifts the bell off, and puts it down in front of you, very gently. Under it are two shy eyes.','*“Take it home. It wants to be up there. I will hear it from here.”','*“And come back, with your loud feet. We can play again.”']};
/* it takes the bell off when it says so, and you take the bell with you */
const deepSit=()=>{if(scene!=='dungeon'||!D||!D.boss||!D.boss.sit)return;const b=D.boss,q=INTRO&&INTRO.tale&&INTRO.tale.h==='deep'?INTRO:null;b.sit=1;b.bare=q?(q.tale.q===2&&q.i>0?1:0):2;};
const deepDue=()=>S.mem.keeper.wins>0&&!S.tale.deep&&HM!==undefined&&!INTRO&&!paused&&started;
const OBELLN=()=>S.deco.find(q=>q.t==='obell'&&dist(P,{x:(q.x+1)*T,y:(q.y+1)*T})<58);

/* ---------- the goal of the day: a reason to go back to a floor you know ---------- */
const DGK={clean:{e:'🍃',t:()=>'Open the way down and take no more than 3 hits'},el:{e:'✨',t:g=>`Beat 6 monsters with ${elTag(g.el)}`},fast:{e:'⏱️',t:g=>`Open the way down in ${clock(g.lim)}`},all:{e:'💀',t:()=>'Beat as many monsters as lived on the floor'}};
/* the elements you can use today */
const myEls=()=>{const s=new Set();for(const k of knownSkills()){const e=SKILLS[k]&&SKILLS[k].el;if(e&&ELS[e]&&e!=='plain')s.add(e);}const w=ELS[weaponEl()]&&weaponEl();if(w&&w!=='plain')s.add(w);return[...s];};
function dayGoal(){if(S.maxFloor<3)return null;if(S.dg&&S.dg.d===S.day)return S.dg;const R=rand(S.day*7919+17),l=[];for(let n=Math.max(2,S.maxFloor-9);n<=S.maxFloor;n++)if(n%5)l.push(n);if(!l.length)return null;const f=l[Math.floor(R()*l.length)],els=myEls(),ks=['clean','fast','all',...(els.length?['el']:[])],k=ks[Math.floor(R()*ks.length)],mob=pick(themeFor(f).mobs);
  S.dg={d:S.day,f,k,g:Math.round((300+75*f)/10)*10,m:MOBS[mob].drop,n:3};if(k==='el')S.dg.el=els[Math.floor(R()*els.length)];if(k==='fast')S.dg.lim=150+Math.min(f,14)*9;return S.dg;}
const dgText=g=>`B${g.f}: ${DGK[g.k].t(g)}`,dgPrize=g=>`${g.g}g and ${g.n} ${ITEMS[g.m].e} ${ITEMS[g.m].n}`;
function dgStart(n){const g=dayGoal();if(!g||g.done||g.f!==n||D.boss)return;D.dg={hits:0,k:0,t:0};setTimeout(()=>{if(D&&D.dg)toast(`🎯 Today's goal: ${DGK[g.k].t(g)}.`);},1500);}
function dgFail(s){D.dg.off=1;toast(`🎯 ${s} You can try this floor again today.`);}
function dgTick(dt){const q=D&&D.dg,g=S.dg;if(!q||q.off||!g||g.done)return;q.t+=dt;if(g.k==='clean'){if(q.hits>3)return dgFail('That was one hit too many.');if(D.cleared)dgWin();}else if(g.k==='fast'){if(D.cleared)dgWin();else if(q.t>g.lim)dgFail('Time is up.');}else if(g.k==='el'){if(q.k>=6)dgWin();}else if(D.total&&(D.kc||0)>=D.total)dgWin();}
function dgWin(){const g=S.dg;D.dg.off=1;g.done=1;S.dgN=(S.dgN||0)+1;earn(g.g);add(g.m,g.n);gainXP(40+g.f*8);showBanner('GOAL OF THE DAY',`+${g.g}g · +${g.n} ${ITEMS[g.m].e}`,'#ffd166');SFX.level();logIt('🎯',`Goal of the day done on B${g.f}: ${dgPrize(g)}.`);save();}
function dgLine(){const q=D&&D.dg,g=S.dg;if(!q||q.off||!g||g.done)return'';return'🎯 '+(g.k==='clean'?`${q.hits} of 3 hits taken`:g.k==='fast'?`${clock(Math.max(0,g.lim-q.t))} left`:g.k==='el'?`${q.k} of 6 with ${ELS[g.el].e}`:`${Math.min(D.kc||0,D.total)} of ${D.total} beaten`);}
function drawDg(x,y){if(scene!=='dungeon')return;const s=dgLine();if(s)olabel(s,x,y,12.5,'#ffe9a8','rgba(0,0,0,0.75)','left');}
function dgRow(b){const g=dayGoal();if(!g)return;row(b,{icon:'🎯',title:`Goal of the day${g.done?' <small>done</small>':''}`,sub:g.done?`You got ${dgPrize(g)}. Tomorrow there is a new one.`:`${dgText(g)}<br>Reward: ${dgPrize(g)}`,dim:!!g.done,btns:g.done?[]:[{l:'Go',f:()=>{closePanel();coEnter(g.f);}}]}).classList.toggle('hot',!g.done);}

/* ---------- big projects: something to save for when you have everything ---------- */
const PROJ=[
  {id:'glassh',e:'🌿',n:'Greenhouse',g:60000,many:3,d:'6 by 5 tiles. Beds inside water themselves and grow at full speed all year, and Mira asks the normal price for all seeds. Put it over the beds you have, or lay beds in it.'},
  {id:'mill',e:'⚙️',n:'Mill works',g:40000,d:'As long as a windmill stands on your island, jam pots, presses, vats, looms and mills work 40% faster. They can also keep going by themselves: out of your chests, and back into them.'},
  {id:'tpost',e:'⚓',n:'Trading post',g:60000,d:'Every day a trader from overseas asks for 4 good things and pays 90% of their full worth, for up to 30 of each. The market pays 75% at most.'},
  {id:'gstat',e:'🏆',n:'Golden statue of you',g:250000,d:'It looks like you and wears what you wear. The most beautiful piece there is: +400 beauty.'}];
const projN=id=>(S.proj&&S.proj[id])||0;
function projRows(b){b.appendChild(el('div','sh','Big projects'));for(const q of PROJ){const n=projN(q.id),mx=q.many||1,full=n>=mx;row(b,{icon:q.e,title:`${q.n}${full?' <small>built</small>':mx>1&&n?` <small>${n} of ${mx}</small>`:''}`,sub:`${q.d}${full?'':costText({},q.g)}`,dim:full,btns:full?[]:[goalB('proj/'+q.id+'@'+n),{l:'Build',sure:1,off:short({},q.g),f:()=>projBuy(q)}]});}}
function projBuy(q){if(S.gold<q.g||projN(q.id)>=(q.many||1))return;pay({},q.g);S.proj=S.proj||{};S.proj[q.id]=projN(q.id)+1;GLASST=0;if(DECO[q.id])S.bulbs[q.id+0]=(S.bulbs[q.id+0]||0)+1;SFX.win();showBanner(q.n.toUpperCase(),DECO[q.id]?'Place it with 🔨 Build, 📦 Put away':S.deco.some(o=>o.t==='windmill')?'Your windmill turns for the whole farm now':'Now you need a windmill: 🔨 Build, Buildings','#ffd166');logIt(q.e,`${q.n} finished. The whole island came to look.`);for(const id of FOLKS)addFr(id,30);checkQuests();save();refresh();}
/* beds under glass */
let GLASS=[],GLASST=0,GLASSH=null;
const glassList=()=>{if(GLASSH!==S||!(GLASST>time)||GLASST>time+2){GLASSH=S;GLASST=time+1;GLASS=S.deco.filter(o=>o.t==='glassh').map(o=>{const d=dd(o);return[o.x,o.y,o.x+d.w,o.y+d.h];});}return GLASS;};
const underGlass=o=>glassList().some(q=>o.x>=q[0]&&o.y>=q[1]&&o.x<q[2]&&o.y<q[3]);
const millOn=k=>projN('mill')>0&&!MACH[k].map&&S.deco.some(o=>o.t==='windmill')?0.6:1;
/* the parts of a greenhouse: back, sides and front stand between the crops and the people */
const GLARTS={},glArt=(k,w,h,f)=>GLARTS[k]||(GLARTS[k]=art(w,h,f));
function drawGlass(o,part,a){const d=dd(o),W=d.w*T,x=(o.x+d.w/2)*T,y0=o.y*T,y1=(o.y+d.h)*T;if(a)cx.globalAlpha=a;
  if(part!=='f'){drawArt(glArt('b'+W,W+24,104,g=>glassBack(g,W,0)),x,y0+8);const L=d.h*T-14;for(const s of [-1,1])drawArt(glArt('s'+L,20,L+30,g=>{box(g,'#7c4a2a',-5,-L,10,L);box(g,'#c4e8e4',-4,-L-20,8,L);box(g,'#ffffff',-5,-L-22,3,L+14);for(let q=10;q<L;q+=34)box(g,'#ffffff',-5,-q-20,10,5);}),x+s*(W/2-5),y1-6);}
  if(part!=='b')drawArt(glArt('f'+W,W+16,44,g=>glassFront(g,W,0)),x,y1);cx.globalAlpha=1;}
function glassEnts(ents){if(VIN||flatOn())return;for(const o of HM.deco)if(o.t==='glassh'&&!(gPick&&gPick.o===o&&gTouch&&gTouch.drag&&gTouch.drag.moved)){const d=dd(o);ents.push({y:o.y*T+2,d:()=>drawGlass(o,'b')},{y:(o.y+d.h)*T-6,d:()=>drawGlass(o,'f')});}}
/* you, in gold */
const GOLDS={},GRAMP=[[74,45,18],[138,90,24],[201,138,32],[246,190,58],[255,226,122],[255,246,200]];
function goldPic(q){const im=q&&q.d&&q.d[4];if(!im)return null;const k=im.gid||(im.gid=Math.random()+'');if(GOLDS[k])return GOLDS[k];const c=makeCanvas(1,1);c.width=im.width;c.height=im.height;const g=c.getContext('2d');g.drawImage(im,0,0);const D0=g.getImageData(0,0,c.width,c.height),p=D0.data;for(let i=0;i<p.length;i+=4){if(p[i+3]<8)continue;const l=(p[i]*0.3+p[i+1]*0.59+p[i+2]*0.11)/255,r=GRAMP[Math.min(5,Math.floor(Math.pow(l,0.8)*6))];p[i]=r[0];p[i+1]=r[1];p[i+2]=r[2];p[i+3]=255;}g.putImageData(D0,0,0);const n=Object.keys(GOLDS);if(n.length>6)delete GOLDS[n[0]];return GOLDS[k]=c;}
function drawGold(x,y){const o=HM!==S&&CO.visit?CO.peers.get(CO.visit):null,c=goldPic(HM===S?PSET:o&&o.spr);if(!c)return;const w=c.width*PS*2,h=c.height*PS*2;cx.drawImage(c,Math.round((x-w/2)/PS)*PS,Math.round((y-56-h)/PS)*PS,w,h);if(Math.random()<0.02)emit(x+rnd(-24,24),y-rnd(60,130),1,'#fff6c8',10,0.8,3,-10);}

/* ---------- the trader from overseas ---------- */
/* mill works: a machine takes from the chests, puts the goods back and starts again. Only what is in chests, never the bag */
const millWorks=()=>projN('mill')>0&&S.deco.some(o=>o.t==='windmill');
function millRow(b,o,M){if(HM!==S||M.map||!projN('mill'))return;const w=millWorks();row(b,{icon:'⚙️',title:'Keep going by itself',sub:w?'Takes from your chests, puts the goods back into a chest, and makes the same again.':'Your mill works need a windmill on the island.',dim:!w,btns:w?[{l:o.auto?'Stop':'Start',cls:o.auto?'ghost':'',f:()=>{o.auto=o.auto?0:1;SFX.click();save();refresh();}}]:[]});}
function millTick(){if(!projN('mill')||!millWorks())return;let ch=0;for(const o of S.deco.concat(S.placed)){if(!o.auto||!o.m||!machDone(o))continue;const M=MACH[machKey(o)];if(!M||M.map)continue;const {o:id,n,i:[f,q]}=o.m,b=[homeFor(id),...boxList().map(z=>z[1]).filter(z=>z.k==='any')].find(z=>z&&boxRoom(z,id)>=n);if(!b)continue;b.inv[id]=(b.inv[id]||0)+n;S.found[id]=1;S.stats.made=(S.stats.made||0)+n;gainXP(5);lifeXP('farm',Math.round(4+ITEMS[id].sell*n/25));delete o.m;ch=1;
    if(S.lock[f]||stored(f)<q)continue;let r=q;const B=boxes();for(const k in B){const v=B[k].inv,t=Math.min(v[f]||0,r);if(!t)continue;v[f]-=t;if(!v[f])delete v[f];r-=t;if(!r)break;}
    const [a]=machRec(M,f);o.m={i:[f,q],o:id,n,end:Date.now()+machSecs(machKey(o),Math.max(1,Math.round(q/a)))*1000};}
  if(ch)save();}
const PORTN=30,PORTK=0.9;
function portDay(){if(S.port&&S.port.d===S.day)return S.port;const R=rand(S.day*3571+5),l=Object.keys(ITEMS).filter(k=>['crop','fish'].includes(ITEMS[k].k)&&!ITEMS[k].nt&&ITEMS[k].sell>=90&&k!=='grouper'&&(!CROPS[k]||inSea(k))&&(!FISH[k]||!(FISH[k].lv>fishLv())&&!FISH[k].lost&&!FISH[k].old&&(!(FISH[k].sea>=0)||FISH[k].sea===ownSea()))),out=[];const have0=l.filter(k=>S.found&&S.found[k]);while(out.length<4&&l.length){const src=out.length<3&&have0.length?have0:l,k=src[Math.floor(R()*src.length)];for(const a of [have0,l]){const i=a.indexOf(k);if(i>=0)a.splice(i,1);}out.push([k,PORTN]);}
  return S.port={d:S.day,l:out};}
function portSell(i,n){const q=portDay().l[i];n=Math.min(n,q[1],avail(q[0]));if(!(n>0))return;const g=Math.round(ITEMS[q[0]].sell*PORTK*n);spend(q[0],n);q[1]-=n;earn(g);S.stats.shipped+=n;SFX.coin();popText(P.x,P.y-50,`+${g}g`,'#ffd166',1);checkQuests();save();}
function openPort(){openPanel('Trading post',b=>{note(b,'<b>The trader from overseas</b><br>“I only have room for good things. Tomorrow I ask for something else.”');portDay().l.forEach(([k,left],i)=>{const h=avail(k),g=Math.round(ITEMS[k].sell*PORTK),n=Math.min(h,left);row(b,{icon:ITEMS[k].e,title:`${ITEMS[k].n} <small>${left?`${left} more today`:'enough for today'}</small>`,sub:`${g}g each · the market pays ${sellOf(k)}g · you have ${h}`,dim:!left,btns:left?[{l:'Sell 1',off:h?'':'None',f:()=>{portSell(i,1);refresh();}},{l:`All ${n||''}`,off:h?'':'None',f:()=>{portSell(i,n);refresh();}}]:[]});});},openPort);}
function deepAct(){if(HM!==S)return null;const o=S.deco.find(q=>q.t==='tpost'&&edge(q)<30),near=OBELLN();if(o&&!(near&&edge(near)<=edge(o)))return{l:'Trade',x:(o.x+dd(o).w/2)*T,y:(o.y+dd(o).h)*T-140,f:openPort};
  const z=OBELLN();if(z)return{l:'Touch the old bell',x:(z.x+1)*T,y:(z.y+1)*T-84,f:()=>{tollSound(1);shake=Math.max(shake,2);emit((z.x+1)*T,(z.y+0.4)*T,12,['#8ff0dc','#ffffff'],70,0.9,4,-20);toast(pick(['It hums under your hand. Far below, something hums back.','Dommm. Good night, down there.','It is warm, as if somebody just took it off.']));}};return null;}
