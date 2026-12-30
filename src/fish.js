/* ================= FISHING: a calm evening at the water =================
   Sit down, cast, wait, and play the fish: hold to reel, let go when it pulls. The catch itself (RHY, reelNew, reelStep, sizeOf)
   knows nothing about drawing, so it can be tested alone. All its times are in seconds, line and tension go from 0 to 1. */
const FEXT={sardine:['calm',10,25,0],snapper:['calm',25,80,1],parrot:['trick',25,70,0],flyfish:['dart',15,35,1],needle:['dart',40,110,0],dradu:['dive',60,150,2],lobster:['calm',20,45,0],lionfish:['trick',15,40,1],octopus:['trick',40,110,0],mula:['dive',70,190,2],barra:['dart',50,150,1],moon:['dive',40,120,2],storm:['dart',60,160,-1],grouper:['heavy',150,210,2]};
for(const k in FEXT)Object.assign(FISH[k],{rhy:FEXT[k][0],cm:[FEXT[k][1],FEXT[k][2]],zn:FEXT[k][3]});
const ZONEN=['near the edge','a good throw out','far out'],RHYN={calm:'It pulls short and seldom.',dart:'Short, hard jerks.',dive:'One long pull after the other.',trick:'It often pulls twice.',heavy:'Heavy, and it takes its time.'};
const RHY={/* rest and pull: from, to. str: tension per second when you hold against it. run: line it takes. twice: chance of a second pull right after */
  calm:{rest:[1.8,2.8],pull:[0.6,0.9],str:0.95,run:0.05,twice:0},dart:{rest:[1,1.7],pull:[0.45,0.7],str:2.3,run:0.05,twice:0.25},dive:{rest:[1.9,2.8],pull:[1.2,1.8],str:1.5,run:0.045,twice:0},
  trick:{rest:[1.3,2.5],pull:[0.5,0.9],str:1.9,run:0.05,twice:0.5},heavy:{rest:[2,3],pull:[1.5,2.2],str:1.6,run:0.035,twice:0.2}};
const RWARN=0.35,RRED=0.8,RSLACK=3.2,rbt=(a,r)=>a[0]+(a[1]-a[0])*r();
/* o: line 0.5 near, 0.75 middle, 1 far. soft: tension times this. fast: reel speed times this. safe: relaxed fishing, the line never breaks */
function reelNew(f,o={},r=Math.random){const R=RHY[f.rhy]||RHY.calm;return{f,R,o:{line:0.75,soft:1,fast:1,...o},r,d:o.line||0.75,t:0.25,st:'rest',left:rbt(R.rest,r)*0.7,tired:1,slack:0,red:0,over:0,time:0,pulls:0,end:''};}
function reelStep(q,hold,dt){if(q.end)return'';const R=q.R,o=q.o,D=q.f.diff;let ev='';q.time+=dt;q.left-=dt;
  if(q.left<=0){if(q.st==='rest'){q.st='warn';q.left=o.warn||RWARN;ev='warn';}else if(q.st==='warn'){q.st='pull';q.pulls++;q.left=rbt(R.pull,q.r)*(0.6+0.4*q.tired);ev='pull';}
    else{q.tired*=0.93;if(q.r()<R.twice){q.st='warn';q.left=o.warn||RWARN;ev='warn';}else{q.st='rest';q.left=rbt(R.rest,q.r);ev='rest';}}}
  const pull=q.st==='pull',str=R.str*(0.55+0.75*D)*(0.55+0.45*q.tired)*o.soft;
  if(hold){q.slack=0;q.t+=(pull?str:(0.38-q.t)*2.2)*dt;q.d-=(pull?0.015:0.11*(1.15-0.3*D)*o.fast)*dt;}
  else{q.t-=(pull?0.45:0.9)*dt;if(pull){q.d+=R.run*(0.5+D)*q.tired*dt;}else if(q.t<=0)q.slack+=dt;}
  q.t=Math.max(0,q.t);q.d=Math.min(1,q.d);if(q.t>RRED)q.red=1;
  if(q.t>=1){q.t=1;if(!o.safe){q.over+=dt;if(q.over>0.15)return q.end='broke';}}else q.over=0;
  if(q.slack>RSLACK){if(o.safe)q.slack=0;else return q.end='slipped';}
  return q.d<=0?q.end='caught':ev;}
const reelPerfect=q=>q.end==='caught'&&!q.red&&!q.o.safe;
/* length, and a star: 0 normal, 1 big, 2 huge */
function sizeOf(f,o,r=Math.random){const k=Math.min(1,(0.36+0.11*o.zone+0.012*o.skill+(o.perfect?0.1:0))*(0.35+1.15*r()));return{cm:Math.round((f.cm[0]+(f.cm[1]-f.cm[0])*k)*10)/10,star:k>0.92?2:k>0.55?1:0};}

/* ---------- the fish book: how many, the longest in millimetres, the best star, the day of the record ---------- */
function fixFish(s){const b=s.fishb&&typeof s.fishb==='object'&&!Array.isArray(s.fishb)?s.fishb:{},o={},N=(v,m)=>Math.max(0,Math.min(m,Math.floor(+v)||0));for(const k in FISH)if(Array.isArray(b[k])){const q=b[k],n=N(q[0],1e6);if(n)o[k]=[n,N(q[1],FISH[k].cm[1]*10),N(q[2],2),N(q[3],1e6)];}s.fishb=o;}
const fcm=mm=>`${(mm/10).toFixed(mm<1000?1:0)} cm`,STARF=['','★','★★'];

/* ---------- the evening at the water ---------- */
let FISHING=null,FSTOP=null,FBTN=null,FEVE=null,FCARD=null;
function fishVibe(p){try{if(typeof navigator!=='undefined'&&navigator.vibrate&&UIP.vib!==0)navigator.vibrate(p);}catch(e){}}
const fishLv=()=>lifeLv('fish'),fishFar=()=>fishLv()>=4||hookOn('lead'),fishDusk=()=>S.min>=1050&&S.min<=1200||!!S.rain,fishNew=()=>(S.stats.fished||0)<10;
const fishHeld=()=>!!FISHING&&FISHING.hold||actHeld()||PAD.on&&!!PAD.now.a;
/* a longer stay at one place brings bigger ones closer */
const fishStay=()=>{const n=FEVE?FEVE.l.length:0;return n>=10?6:n>=6?4:n>=3?2:0;};
function rollFish(zone){const dn=dayInfo(),pool=[],spot=FISHING&&FISHING.z&&FISHING.z[zone],density=spot?fishDensityAt(spot[0],spot[1]):0.5;if(zone!==undefined){const o=oldNow(zone);if(o&&Math.random()<OLDP)return o;}for(const k in FISH){const f=FISH[k];if(f.old||f.lv>fishLv()||f.lost&&!atLost())continue;if(f.day&&dn.isNight)continue;if(f.night&&!dn.isNight&&!rareOn('lure'))continue;if(f.rain&&!S.rain||f.sea>=0&&f.sea!==ownSea())continue;if(f.legend&&!(S.grouper&&S.min<9*60))continue;
    pool.push([k,f.w*(zone===undefined||f.zn<0?1:f.zn===zone?2:0.45)*(f.zn===zone?0.72+density*0.8:1.12-density*0.35)*(f.diff>0.5&&pk('fish',3,1)?1.9:1)*(f.diff>0.5&&pot('pfish')?1.6:1)*(f.diff>0.5&&S.rew.soraya4?1.3:1)*(hookOn('lead')&&(f.rhy==='heavy'||f.rhy==='dive')?1.7:1)*(hookOn('feather')&&f.diff<0.5?1.5:1)]);}
  let r=Math.random()*pool.reduce((a,b)=>a+b[1],0);for(const [k,w] of pool){r-=w;if(r<=0)return k;}return'sardine';}
/* where the three rings lie: along your line of sight, as far as there is water */
function fishZones(){const q=FISHAT||{x:island.pier.x,y:island.pier.y+150},dx=q.x-P.x,dy=q.y-P.y,L=Math.hypot(dx,dy)||1,ux=dx/L,uy=dy/L,wet=l=>!tileLand(Math.floor((P.x+ux*l)/T),Math.floor((P.y+uy*l)/T)),a=FISHAT?L:Math.min(L,84),o=[[P.x+ux*a,P.y+uy*a]];
  for(const e of [a+48,a+100]){const l=wet(e)&&wet(e-20)&&wet(e+14)?e:0;o.push(l?[P.x+ux*l,P.y+uy*l]:[o[o.length-1][0]+ux*8,o[o.length-1][1]+uy*8]);}return o;}
function startFishing(){if(!S.rod){toast('You need a fishing rod. Talk to Teo the fisherman!');return;}if(P.en<6){toast('Too tired to cast. Eat something or rest.');return;}
  joy.id=null;joy.dx=joy.dy=0;const q=FISHAT||{x:island.pier.x,y:island.pier.y+150},dx=q.x-P.x,dy=q.y-P.y;P.moving=false;if(Math.abs(dy)>Math.abs(dx)){P.fx=0;P.fy=dy>0?1:-1;}else{P.fx=dx<0?-1:1;P.fy=0;}
  if(!FEVE||Math.hypot(FEVE.x-P.x,FEVE.y-P.y)>60||FEVE.d!==S.day)FEVE={x:P.x,y:P.y,d:S.day,l:[]};FCARD=null;
  const z=fishZones();FISHING={phase:'cast',t:0,u:0,zone:1,z,x:P.x,y:P.y,cam:FISHING?FISHING.cam:0,hold:FISHING?FISHING.hold:false,bub:-1,sh:[0,1,2].map(i=>({r:7+i*5,a:Math.random()*6.28,v:(0.25+Math.random()*0.3)*(i%2?1:-1),z:i}))};}
function fishThrow(z){const F=FISHING;P.en-=6;F.zone=clamp(z,0,fishFar()?2:1);F.phase='fly';F.t=0.42;[F.tx,F.ty]=F.z[F.zone];P.swing=0.16;tone(420,0.12,'triangle',0.04,260);F.fish=rollFish(F.zone);}
function fishSink(){const F=FISHING;F.phase='wait';F.x=F.tx;F.y=F.ty;SFX.splash();fishVibe(15);emit(F.x,F.y,8,['#bfe9ff','#ffffff'],70,0.45,3,240);const near=[...CO.peers.values()].some(o=>o.fi&&Math.hypot(o.x-P.x,o.y-P.y)<4*T);
  F.density=fishDensityAt(F.tx,F.ty);F.t=Math.max(3,rnd(5,13)*(1.42-F.density*0.62)*(S.bait?0.6:1)*(pk('fish',6,0)?0.5:1)*(wishOn('sea')?0.75:1)*(pot('pfish')?0.6:1)*(fishDusk()?0.75:1)*(near?0.8:1)*(capeOn('fish')?0.85:1)*(hookOn('feather')?0.75:1));F.bon=rollBonus();F.yel=0;F.t0=F.t;F.nib=F.t>4?[F.t*0.45,...(Math.random()<0.5?[F.t*0.22]:[])].filter(q=>q>0.9):[];}
function fishBite(){const F=FISHING;F.phase='bite';F.t=fishNew()?2.2:1.4;F.bv=0.55;SFX.splash();tone(880,0.1,'square',0.05);tone(1100,0.1,'square',0.05,0,0.1);rumble(0.6,120);fishVibe([75,45,120]);emit(F.x,F.y,10,['#ffffff','#bfe9ff'],90,0.4,3,260);}
function fishHook(){const F=FISHING,f=FISH[F.fish];F.phase='reel';F.q=reelNew(f,{line:[0.5,0.75,1][F.zone||0],soft:(pk('fish',3,0)?0.8:1)*(S.goldrod?0.9:1)*(pot('pfish')?0.85:1),fast:(S.goldrod?1.2:1)*(f.old?0.65:1),warn:RWARN+(hookOn('cork')?0.15:0),safe:UIP.easyfish?1:0});F.jx=0;F.pv=0;SFX.counter();fishVibe(35);}
/* gets up again. Before anything has bitten the strength comes back */
function fishStop(){if(!FISHING)return;const p=FISHING.phase;if(p==='wait'||p==='fly')P.en=Math.min(maxEn(),P.en+6);FISHING=null;FBTN=null;SFX.click();if(FEVE&&FEVE.l.length>=3&&FEVE.l.length!==FEVE.sh){FEVE.sh=FEVE.l.length;FCARD={t:7,l:FEVE.l.slice().sort((a,b)=>b.s-a.s||b.mm-a.mm).slice(0,7),n:FEVE.l.length};}}
function fishPress(down,x,y){const F=FISHING;if(!F)return;
  if(down&&x!==undefined){if(FSTOP&&Math.hypot(x-FSTOP.x,y-FSTOP.y)<FSTOP.r+10){fishStop();return;}if(FBTN&&Math.hypot(x-FBTN.x,y-FBTN.y)>FBTN.r+16)return;}
  F.hold=!!down;if(!down)return;
  if(F.phase==='bite')fishHook();else if(F.phase==='wait'&&F.dip>0){F.dip=0;F.t+=2;F.nib=[];F.say=['Not yet...',1.6];tone(300,0.08,'triangle',0.03);}else if(F.phase==='done'&&F.t<=0){if(F.bot){const i=F.bot;F.bot=0;F.hold=false;F.up='';setTimeout(()=>openLetter(i),120);return;}if(P.en<6){toast('Too tired to cast. Rest a moment.');return;}const h=F.hold;startFishing();FISHING.hold=h;}}
function fishCaught(){const F=FISHING,k=F.fish,f=FISH[k],perf=reelPerfect(F.q),z=sizeOf(f,{zone:F.zone||0,skill:fishLv()+fishStay()+(F.density||0)*2+(fishDusk()?3:0)+(pot('pfish')?3:0),perfect:perf}),b=S.fishb[k]||[0,0,0,0],mm=Math.round(z.cm*10),isNew=!S.found[k],rec=b[0]>0&&mm>b[1];
  F.phase='done';F.res='caught';F.t=0.5;F.perf=perf;F.mm=mm;F.star=z.star;F.neu=isNew;F.rec=rec;F.n=Math.min(5,1+z.star+(pk('fish',6,1)&&Math.random()<0.25?1:0)+lureN());
  S.fishb[k]=[b[0]+1,Math.max(b[1],mm),Math.max(b[2],z.star),mm>b[1]?S.day:b[3]];if(k==='grouper')S.caughtGrouper=true;add(k,F.n);festFish(k,F.n);landFish();
  /* the banner of a new level waits until you have seen the fish */{const x=Math.round((8+f.diff*24)*(perf?1.5:1))+(isNew?15:0)+(rec?5:0),me=S;setTimeout(()=>{if(S===me){lifeXP('fish',x);save();}},1300);}if(pk('fish',9,1)&&Math.random()<0.2){F.ex=pick(['coral','shell','pearl','fang']);add(F.ex,1);}
  FEVE.l.push({k,mm,s:z.star});bonusUp();if(f.old)oldLanded(k);SFX.win();fishVibe([40,35,40,35,95]);if(isNew||rec)setTimeout(()=>{for(const [n,t] of [[784,0],[988,0.12],[1175,0.24],[1568,0.36]])tone(n,0.18,'triangle',0.06,0,t);},350);
  emit(P.x,P.y-60,14,['#bfe9ff','#ffffff','#ffd166'],120,0.7,3,200);S.stats.fished=(S.stats.fished||0)+1;gainXP(Math.round(5+f.diff*30));checkQuests();save();}
function fishLost(r){const F=FISHING;F.phase='done';F.res=r;F.t=0.4;SFX.splash();fishVibe(110);F.txt={late:'Too late. It was only having a look.',broke:'The line snapped. It took the bait, and the bait was free.',slipped:'The line hung loose and it swam away.'}[r];}
function updateFishing(dt){const F=FISHING;if(!F)return;F.cam=Math.min(1,(F.cam||0)+dt*1.6);if(F.say&&(F.say[1]-=dt)<=0)F.say=null;if(F.dip>0)F.dip-=dt;
  if((F.phase==='done'&&F.t<=0||F.phase==='wait')&&(['w','a','s','d'].some(k=>keys.has(k))||PAD.on&&Math.hypot(PAD.lx,PAD.ly)>0.6)){fishStop();return;}
  if(F.phase==='cast'){F.t+=dt;if(F.t>0.22)F.u=(F.t-0.22)/1.5;const p=F.u%2,k=p>1?2-p:p,N=fishFar()?3:2;F.k=k;F.aim=F.t>0.22?Math.min(N-1,Math.floor(k*N)):hookOn('lead')?2:1;if(!fishHeld())fishThrow(F.aim);return;}
  F.t-=dt;
  if(F.phase==='fly'){const u=1-Math.max(0,F.t)/0.42,[a,b]=rodTip();F.x=a+(F.tx-a)*u;F.y=b+(F.ty-b)*u-Math.sin(u*Math.PI)*34;if(F.t<=0)fishSink();}
  else if(F.phase==='wait'){if(F.nib&&F.nib.length&&F.t<F.nib[0]){F.nib.shift();F.dip=0.55;tone(520,0.05,'sine',0.05);fishVibe([22,45,18]);}if(F.t<=0)fishBite();}
  else if(F.phase==='bite'){if(F.bv>0&&(F.bv-=dt)<=0)fishVibe([55,40,75]);if(F.t<=0)fishLost('late');}
  else if(F.phase==='reel'){const e=reelStep(F.q,F.hold,dt),t=F.q.t;if(t>0.55&&t<=RRED)F.yel=(F.yel||0)+dt;
    if(e==='warn'){F.jx=1;tone(190,0.16,'triangle',0.06,-60);rumble(0.25,60);fishVibe([35,30,35]);}
    else if(e==='pull'){SFX.splash();rumble(0.5,120);fishVibe([90,40,70]);F.pv=0.36;emit(F.x,F.y,6,['#ffffff','#bfe9ff'],80,0.4,3,240);}
    if(F.q.st==='pull'||(F.hold&&t>RRED)){F.pv=(F.pv||0)-dt;if(F.pv<=0){F.pv=F.q.st==='pull'?0.36:0.26;fishVibe(F.q.st==='pull'?(F.hold?[45,35,45]:25):28);}}
    F.jx*=Math.max(0,1-dt*4);if(F.hold&&F.q.st!=='pull'){F.ck=(F.ck||0)-dt;if(F.ck<=0){F.ck=0.13;tone(900+t*500,0.02,'square',0.012);}}else if(t>RRED){F.ck=(F.ck||0)-dt;if(F.ck<=0){F.ck=0.1;tone(1500,0.03,'sawtooth',0.02);}}
    const [ax,ay]=F.z[0],s=Math.max(0,F.q.d/([0.5,0.75,1][F.zone||0]||1)),bx=P.x+(ax-P.x)*0.55,by=P.y+(ay-P.y)*0.55,w=Math.sin(time*1.7)*10;F.x=bx+(F.tx-bx)*s+(P.fy?w+F.jx*14:0);F.y=by+(F.ty-by)*s+(P.fx?w*0.6+F.jx*9:0);
    if(F.q.end==='caught')fishCaught();else if(F.q.end)fishLost(F.q.end);}}
/* smooth immersive framing centered between the player and the active float */
function fishCam(vw,vh,B){const F=FISHING;if(!F||!F.z||scene!=='island')return;const k=F.cam*F.cam*(3-2*F.cam),live=F.phase==='wait'||F.phase==='bite'||F.phase==='reel',[a,b]=live?[F.x,F.y]:F.z[1];camX=clamp(camX+(a-P.x)*0.52*k,-60,Math.max(-60,B.w-vw+60));camY=clamp(camY+(b-P.y)*0.56*k,-60,Math.max(-60,B.h-vh+60));}
/* ---------- on the water ---------- */
const fell=(x,y,a,b,c)=>{cx.fillStyle=c;cx.beginPath();cx.ellipse(x,y,a,b,0,0,7);cx.fill();},fring=(x,y,a,c,w)=>{cx.strokeStyle=c;cx.lineWidth=w||2;cx.beginPath();cx.ellipse(x,y,a,a*0.45,0,0,7);cx.stroke();};
function fishShade(x,y,r,a,al){const c=Math.cos(a)<0?-1:1,w=Math.sin(time*6+r)*r*0.18;fell(x,y,r,r*0.42,`rgba(8,38,66,${al})`);cx.beginPath();cx.moveTo(x-c*r*0.8,y);cx.lineTo(x-c*r*1.55,y-r*0.42+w);cx.lineTo(x-c*r*1.55,y+r*0.42+w);cx.closePath();cx.fill();}
const fishDensityAt=(x,y)=>{const sea=ownSea(),a=Math.sin(x*0.0048+Math.sin(y*0.0031+sea)*1.7),b=Math.cos(y*0.0057+Math.sin(x*0.0027-sea)*1.5),c=Math.sin((x+y)*0.0019+sea*1.7);return clamp(0.12+0.25*(a+1)*0.5+0.24*(b+1)*0.5+0.39*(c+1)*0.5,0.08,1);};
function drawOceanLife(){if(scene!=='island'||VIN)return;const sx=280,sy=230,x0=Math.floor((camX-100)/sx),x1=Math.ceil((camX+W/zoom+100)/sx),y0=Math.floor((camY-100)/sy),y1=Math.ceil((camY+H/zoom+100)/sy);
  for(let gy=y0;gy<=y1;gy++)for(let gx=x0;gx<=x1;gx++){const seed=Math.sin(gx*127.1+gy*311.7+ownSea()*74.7)*43758.5453,h=seed-Math.floor(seed),x=gx*sx+50+h*150,y=gy*sy+35+(1-h)*140;if(tileLand(Math.floor(x/T),Math.floor(y/T)))continue;const d=fishDensityAt(x,y);if(d<0.43)continue;const count=2+Math.floor(d*4),drift=Math.sin(time*0.42+gx*0.8+gy)*5;
    for(let i=0;i<count;i++){const q=Math.sin(seed*19.7+i*91.3)*43758.5453,r=q-Math.floor(q),a=(r*6.283)+(time*0.16*(i%2?1:-1)),dist=8+r*38,fx=x+Math.cos(a)*dist+drift,fy=y+Math.sin(a)*dist*0.48;fishShade(fx,fy,4.2+r*3.6,a,d*0.42);}
    if(d>0.76&&h>0.68){const u=(time*0.34+h)%1;if(u>0.78){cx.strokeStyle=`rgba(220,249,255,${((1-u)*0.34).toFixed(2)})`;cx.lineWidth=1.2;cx.beginPath();cx.ellipse(x+drift,y,7+(1-u)*9,2.5+(1-u)*3,0,0,7);cx.stroke();}}
  }
}

function drawBobber(){const F=FISHING;if(!F||!F.z)return;const lit=F.phase==='cast';
  for(const s of F.sh){if(s.z===2&&!fishFar()&&F.phase!=='reel')continue;s.a+=s.v*0.016;const [zx,zy]=F.z[Math.min(s.z,F.z.length-1)],x=zx+Math.cos(s.a)*34,y=zy+Math.sin(s.a*1.3)*13;if(F.phase!=='reel')fishShade(x,y,s.r+(FEVE&&s.z===1?fishStay()*0.8:0),s.a+1.57,0.3);}
  if(lit)return;
  if(F.phase==='done')return;const [rx,ry]=rodTip(),x=F.x,q=F.q,t=q?q.t:0;let y=F.y;
  if(F.phase==='wait'){const u=time*0.6%1;fring(x,y+3,5+u*14,`rgba(235,250,255,${(0.5*(1-u)).toFixed(2)})`,1.5);y+=Math.sin(time*2.2)*1.5+(F.dip>0?4*Math.sin(F.dip/0.55*Math.PI):0);if(F.t<F.t0*0.5||F.dip>0){const k=clamp(F.t/(F.t0*0.5),0,1);fishShade(x+Math.cos(time)*46*k+6,y+8+Math.sin(time*1.4)*10*k,fishR(F.fish),time+1.57,0.42);}}
  if(F.phase==='bite'){y+=7;const u=time*2.4%1;fring(x,y-2,8+u*20,`rgba(255,255,255,${(0.9*(1-u)).toFixed(2)})`,2.5);}
  if(F.phase==='reel'){fishShade(x,y+7,fishR(F.fish)*1.15,(P.fy?0:P.fx>0?0:3.14)+(q.st==='rest'?0:0.4*Math.sin(time*14)),0.5);bonusDraw(x,y);if(q.st==='pull'){const u=time*3%1;fring(x,y,8+u*18,`rgba(255,255,255,${(1-u).toFixed(2)})`,2.5);}}
  cx.strokeStyle=t>RRED?'#ff4d5a':t>0.55?'#ffd34d':'rgba(255,255,255,0.85)';cx.lineWidth=q?2:1.5;const sag=F.phase==='reel'?Math.max(0,1-t*2.2)*20:14;cx.beginPath();cx.moveTo(rx,ry);cx.quadraticCurveTo((rx+x)/2,(ry+y)/2+sag,x,y-3);cx.stroke();
  if(F.phase!=='reel'){circle(x,y,4.5,'#2a1508');circle(x,y,3.5,'#ff5d73');circle(x,y-2.5,2,'#fff6e0');}if(F.phase==='bite')label('❗',x,y-16,18,'#ffd166');}
const fishR=k=>{const c=FISH[k].cm;return clamp(6+(c[0]+c[1])/2*0.09,7,20);};
/* sitting at the water: the drawn pose from the benches */
const fishSits=()=>FISHING&&FISHING.phase!=='cast'&&FISHING.phase!=='fly';
const fishPic=img=>fishSits()?sitPic(PSET,P.view==='s'||P.view==='d'||P.view==='u'?P.view:P.fy>0?'d':P.fy<0?'u':'s',P.fx<0):img;
function fishTop(){const F=FISHING;if(!F||F.phase!=='done'||F.res!=='caught')return;const u=Math.min(1,(0.5-F.t)/0.35),y=P.y-52-u*20;label(FISH[F.fish].e,P.x,y,26+F.star*5,'#fff');}
/* ---------- on the screen: dedicated fishing button + clean prompts ---------- */
function fishPill(s,y,sz,col){cx.font=`800 ${sz}px system-ui`;const w=Math.min(W-130,cx.measureText(s).width+26);rrg(cx,W/2-w/2,y-sz-3,w,sz+15,8);cx.fillStyle='rgba(42,21,8,0.84)';cx.fill();label(s,W/2,y+2,sz,col||'#fff3d6','center',800);}
function drawFishing(){const F=FISHING;FSTOP=null;FBTN=null;if(!F){fishCard();return;}
  /* dedicated tactile fishing action button in the bottom-right */
  {const r=46,x=W-r-20,y=H-r-20,ph=F.phase,pull=ph==='reel'&&F.q&&F.q.st==='pull',bite=ph==='bite',held=!!F.hold;
    FBTN={x,y,r};
    const rim=bite?'#ffd166':pull?'#ff5d73':ph==='reel'?'#52b788':ph==='wait'?'#8a6544':'#e9c46a';
    const fill=bite?'#e76f51':pull?'#c9384a':ph==='reel'?(held?'#2a9d8f':'#3b8f6e'):ph==='wait'?'#6e4d32':'#b87c42';
    const inner=bite?'#f4a261':pull?'#e65567':ph==='reel'?(held?'#40b8a6':'#52b788'):ph==='wait'?'#876040':'#d49b5a';
    if(bite){const p=(time*3)%1;cx.strokeStyle=`rgba(255,209,102,${(1-p).toFixed(2)})`;cx.lineWidth=4;cx.beginPath();cx.arc(x,y,r+4+p*18,0,7);cx.stroke();}
    circle(x,y,r+3,'#2a1508');circle(x,y,r,rim);circle(x,y,r-4,fill);circle(x,y,r-9,inner);
    const emo=bite?'🎣':pull?'✋':ph==='reel'?'🎣':ph==='done'?(F.bot?'🍾':'🎣'):ph==='wait'?'🌊':'🎣';
    const lbl=bite?'HOOK!':pull?'LET GO!':ph==='reel'?'REEL':ph==='cast'?'CAST':ph==='wait'?'WAIT':F.bot?'READ':'CAST';
    label(emo,x,y-2,24,'#fff');label(lbl,x,y+22,lbl.length>5?11:13,'#fff8e6','center',900);
    /* Get up button cleanly tucked above the fishing button so you never hit it by mistake */
    const sr=24,sx=x+12,sy=y-r-sr-16;FSTOP={x:sx,y:sy,r:sr};circle(sx,sy,sr+2.5,'#2a1508');circle(sx,sy,sr,'#a9693a');circle(sx,sy,sr-4.5,'#c98d55');label('✕',sx,sy+1,14,'#fff','center',900);label('Get up',sx,sy+13,8.5,'#fff','center',800);}
  const y0=H-22,help=(S.stats.fished||0)<6,key=PAD.on?pg('a'):KBD.on?'Space':'';
  if(F.phase==='cast'){if(help||F.t>0.3)fishPill(F.t>0.3?`Let go: ${ZONEN[F.aim]}`:'Hold Cast to throw farther',y0,13);return;}
  if(F.phase==='wait'){if(F.say)fishPill(F.say[0],y0,13);else if(hookOn('glass')&&F.t<F.t0*0.6)fishPill(S.found[F.fish]?`👁️ ${FISH[F.fish].n}`:'👁️ Something you do not know yet',y0,13);else if(help&&F.t0-F.t<4)fishPill('Wait for the bite! Small dips are only nibbles.',y0,12.5);return;}
  if(F.phase==='bite'){fishPill(key?`${key}!`:'Tap HOOK!',y0,20,'#ffd166');return;}
  if(F.phase==='reel'){const q=F.q,b=S.fishb[F.fish],sx=(P.x-camX)*zoom+shX,sy=(P.y-34-camY)*zoom+shY,side=P.fx>0?-1:1,R=58,a0=0.9,A=k=>side>0?a0-k*2*a0:Math.PI-a0+k*2*a0;cx.lineCap='round';
    const arcs=(k0,k1,c,w)=>{cx.strokeStyle=c;cx.lineWidth=w;cx.beginPath();cx.arc(sx,sy,R,A(k0),A(k1),side>0);cx.stroke();};arcs(0,1,'rgba(42,21,8,0.85)',13);arcs(RRED,1,'rgba(255,77,90,0.45)',8);if(q.t>0.02)arcs(0,q.t,q.t>RRED?'#ff4d5a':q.t>0.55?'#ffd34d':'#7ddf64',8);cx.lineCap='butt';
    if(q.pulls>=2&&b&&b[0]>=2)fishPill(FISH[F.fish].n,y0,13,'#ffd166');else if(help||q.time<2.4)fishPill(q.st==='rest'?(key?`Hold ${key} to reel`:'Hold REEL'):'It pulls. Let go!',y0,14,q.st==='rest'?'#b8f29a':'#ffb3ba');return;}
  if(F.res==='caught'){const f=FISH[F.fish],y=y0-24;fishPill(`${F.neu?'New! ':''}${f.n}, ${fcm(F.mm)} ${STARF[F.star]}${F.n>1?` ×${F.n}`:''}${F.ex?` + ${ITEMS[F.ex].e}`:''}`,y,16,'#ffd166');fishPill(`${F.rec?'Your longest! ':''}${F.perf?'Perfect. ':''}${key?`${key} `:'Tap CAST '}${F.bot?'to read the letter':'to cast again'}`,y0+3,11.5);if(F.up)fishPill(F.up,y-33,13,'#fff3d6');}
  else fishPill(F.txt||'It got away.',y0,13);}
/* what the evening brought, side by side on the planks */
function fishCard(){const C=FCARD;if(!C||paused||scene!=='island')return;C.t-=0.016;if(C.t<=0){FCARD=null;return;}const n=C.l.length,c=Math.min(58,(W-40)/n),w=n*c+20,x=W/2-w/2,h=86,y=H-h-(land()?56:150);cx.globalAlpha=Math.min(1,C.t*2);rrg(cx,x-3,y-3,w+6,h+6,8);cx.fillStyle='#2a1508';cx.fill();for(let i=0;i<4;i++)box(cx,i%2?'#b57b47':'#c08a55',x,y+i*h/4,w,h/4-1.5);
  label(`This stay: ${C.n} fish`,W/2,y+15,12.5,'#fff3d6','center',800);C.l.forEach((q,i)=>{const X=x+10+c*(i+0.5);label(FISH[q.k].e,X,y+48,i?22:30,'#fff');label(fcm(q.mm),X,y+66,9.5,'#fff3d6','center',800);if(q.s)label(STARF[q.s],X,y+79,10,'#ffd166','center',900);});cx.globalAlpha=1;}
/* ---------- the book ---------- */
const FLINE={sardine:'Small, but it was here first.',snapper:'Red because it knows it tastes good.',parrot:'It eats coral and leaves sand. Half this beach is parrotfish.',flyfish:'It does not fly. It just refuses to land.',needle:'Mind the end with the teeth. Both ends, to be safe.',dradu:'Gold in the water, grey on the planks. Look quickly.',lobster:'Not a fish. Do not tell it.',lionfish:'Pretty like that, nobody has to be friendly.',octopus:'It opened my lunch box once. From outside.',mula:'By the time you see it, it has already left.',barra:'It smiles the whole time. Do not smile back.',moon:'Only comes up when the lamp is out.',storm:'If your hair stands up, let it go a little.',grouper:'Older than the pier. Be polite.'};
for(const k in FISH2)FLINE[k]=FISH2[k].s;
let fishSel=null;
function fishBook(b){const K=Object.keys(FISH),n=K.filter(k=>S.found[k]).length;note(b,`<b>${n} of ${K.length}</b> kinds caught. A big fish has one star, a huge one two, and they count as two and three.`);hookPick(b);const g=el('div','grid');for(const k of K){const f=FISH[k],q=S.fishb[k],ok=S.found[k],c=el('button','cell'+(ok?'':' miss')+(fishSel===k?' pick':''),`<span>${ok?f.e:'❔'}</span><b>${q?STARF[q[2]]:''}</b><small>${ok?f.n:'?'}${q?`<br>${fcm(q[1])}`:''}</small>`);c.onclick=()=>{fishSel=k;SFX.click();refresh();};g.appendChild(c);}
  if(fishSel&&FISH[fishSel]){const k=fishSel,f=FISH[k],q=S.fishb[k],ok=S.found[k];note(b,`${ok?f.e:'❔'} <b>${ok?f.n:'Not caught yet'}</b>${q?` · your longest ${fcm(q[1])}, day ${q[3]} · ${q[0]} caught`:''}<br>${fishWhen(f)[0].toUpperCase()+fishWhen(f).slice(1)}, ${f.zn<0?'anywhere':ZONEN[f.zn]}${f.sea>=0?`, in ${SEAS[f.sea].n.toLowerCase()}`:''}.${ok?` ${RHYN[f.rhy]}<br>Teo: “${FLINE[k]}”`:f.old?`<br>${oldHint(k)}`:''}`);}b.appendChild(g);letterRows(b);}
/* ---------- friends see you sit there: your rod, your float and what you hold up ---------- */
const FKEYS=Object.keys(FISH),FPH=['','wait','bite','reel','done'];
function fishCode(){const F=FISHING;if(!F||!F.z||!fishSits())return 0;return[FPH.indexOf(F.phase),SITV.indexOf(P.view),P.fx<0?1:0,Math.round(F.x),Math.round(F.y),F.phase==='done'&&F.res==='caught'?FKEYS.indexOf(F.fish)+1:0,F.mm||0,F.star||0];}
function fishParse(o,q){o.fi=null;if(!Array.isArray(q)||!FPH[q[0]]||!SITV[q[1]])return;const N=(v,m)=>num(v,0,m,0);o.fi={p:FPH[q[0]],v:SITV[q[1]],l:q[2]?1:0,x:N(q[3],9000),y:N(q[4],9000),k:FKEYS[N(q[5],99)-1]||'',mm:N(q[6],9999),s:Math.floor(N(q[7],2))};if(Math.hypot(o.fi.x-o.tx,o.fi.y-o.ty)>320)o.fi=null;}
function mateFish(o){const q=o.fi,f=q.l?-1:1,x=o.x,y=o.y,t=q.v==='d'?[x+44,y-40]:q.v==='u'?[x+14,y-56]:[x+f*42,y-46],rod=()=>{if(q.p==='done')return;const a=x+(q.v==='s'?f*8:9),b=y-14;for(const [c,w] of [['#2b1a10',6],['#f0c070',3]]){cx.strokeStyle=c;cx.lineWidth=w;cx.beginPath();cx.moveTo(a,b);cx.lineTo(t[0],t[1]);cx.stroke();}cx.strokeStyle='rgba(255,255,255,0.8)';cx.lineWidth=1.5;cx.beginPath();cx.moveTo(t[0],t[1]);cx.quadraticCurveTo((t[0]+q.x)/2,(t[1]+q.y)/2+12,q.x,q.y-3);cx.stroke();circle(q.x,q.y+(q.p==='bite'?5:0),4,'#ff5d73');};
  shadow(x,y+5,15,5);if(q.v==='u')rod();putSpr(sitPic(o.spr,q.v,q.l),x,y+9);if(q.v!=='u')rod();nameTag(heartName(o),x,y+17,'#ffe9a8',2);if(q.p==='done'&&q.k){label(FISH[q.k].e,x,y-72,28,'#fff');label(`${fcm(q.mm)} ${STARF[q.s]}`,x,y-92,10,'#ffd166','center',900);}}
