/* ================= CHRISTMAS AND NEW YEAR'S EVE =================
   Follows the clock of the device. Christmas from 15 December until the 31st, six in the morning. New Year's Eve from then until six in the morning of 1 January.
   Nothing here is built on the island: it is drawn on top and is gone afterwards. What you get stays yours. S.x = {g: day of the last present, c: how many, e: day of the last event, n: which, h: day of the last drink, p: day of the last pagara, y: year of the box, m: year of the midnight} */
let XT={t:0,k:null};/* tests set XT.now */
const xNow=()=>new Date(XT.now||Date.now());
function xDay(){const n=XT.now||Date.now();if(n-XT.t<1000&&n>=XT.t)return XT.k;const d=new Date(n-6*3600e3),m=d.getMonth(),q=d.getDate();XT.t=n;return XT.k=m===11&&q===31?'nye':m===11&&q>=15?'xmas':null;}
const xYear=()=>{const d=xNow();return d.getMonth()===0?d.getFullYear():d.getFullYear()+1;},xDate=()=>{const d=xNow();return d.getFullYear()*10000+(d.getMonth()+1)*100+d.getDate();};
const xLeft=()=>new Date(xYear(),0,1).getTime()-xNow().getTime()+(xNow().getMonth()===0?-1:0);/* below zero: it is January */
function fixX(s){const q=s.x&&typeof s.x==='object'?s.x:{};s.x={};for(const k of ['g','c','e','n','h','p','y','m']){const v=Math.floor(+q[k]);if(v>0&&v<1e9)s.x[k]=v;}}
const xOn=()=>ALLIN&&!away()&&!!xDay();
/* the hats: everybody wears one */
function xHat(id){const k=ALLIN&&xDay();if(!k)return id;const i=id+(k==='nye'?'_n':'_x');if(!NPCLOOK[i]&&NPCLOOK[id])NPCLOOK[i]={...NPCLOOK[id],hat:k==='nye'?'party':'santa',hatC:k==='nye'?XCOL[id.length%5]:'#d62839'};return NPCLOOK[i]?i:id;}
/* ---------- where the big tree stands: a free place beside the market ---------- */
let XP={k:'',p:null};
/* no room left at the market: any free tile will do, the closer to the pier the better */
function xCorner(){const I=island.pier,a=Math.floor(I.x/T),b=Math.floor(I.y/T)-3,f=navTo(I.x,I.y-34);let q=null,m=1e9;for(let y=1;y<gRows()-1;y++)for(let x=1;x<gCols()-1;x++){const k=gk(x,y),d=Math.hypot(x-a,y-b);if(d<m&&freeTile(x,y)&&!gObj.has(k)&&!BEDAT.has(k)&&!ROOMAT.has(k)&&f[y*IW+x]>=0){m=d;q={x:(x+0.5)*T,y:(y+0.6)*T};}}return q;}
function xTree(){const k=[HM.isle||HM.id||'',island.type,navV,Math.round(island.stall.x),FESTAT?1:0].join();if(XP.k!==k){const r=festRoom(1)||festRoom(0);XP={k,p:r?{x:(r[0]+1.5)*T,y:(r[1]+1.2)*T}:xCorner()};}return XP.p;}
/* ---------- darker on New Year's Eve, so that you see something ---------- */
function xNight(h){if(!ALLIN||!started||scene!=='island'||xDay()!=='nye'||away())return 0;const l=xLeft();if(XSHOW>0||l>0&&l<240e3)return 0.85;return clamp(h-15,0,0.8);}
/* ---------- fireworks ---------- */
let FWR=[],FWP=[],XSHOW=0,xFwT=2,xSec=-1,XHIC=0,XPAG=null,xKiki=40,xKn=0;
const FWK=['ball','ring','heart','palm','star','crab'];
const CRABS=[[-5,-4],[-6,-3],[-6,-2],[-5,-1],[5,-4],[6,-3],[6,-2],[5,-1],[-3,-1],[-2,-2],[-1,-2],[0,-2],[1,-2],[2,-2],[3,-1],[3,0],[2,1],[1,1],[0,1],[-1,1],[-2,1],[-3,0],[-4,2],[-5,3],[4,2],[5,3],[-2,3],[2,3],[-1,-4],[1,-4]];
function fwLaunch(x,y,k,far){if(FWR.length>8)return;/* it bursts in the upper part of what you see, not above it */const up=camY+H/zoom*rnd(0.2,far?0.45:0.36),t=rnd(0.6,0.85),v=Math.max(120,(y-up)/t+75*t);FWR.push({x,y,vy:-v,t,k:k||pick(FWK),c:pick(XCOL),c2:pick(XCOL),far});if(!far){tone(300,0.5,'sine',0.04,900);emit(x,y-6,8,['#ffd166','#fff3d8'],70,0.4,3,60);}}
function fwBurst(r){const put=(a,s,c,l)=>{if(FWP.length<520)FWP.push({x:r.x,y:r.y,vx:Math.cos(a)*s*1.25,vy:Math.sin(a)*s*1.25,t:0,l:l||rnd(1,1.5),c,g:46});},xy=(u,v,s,c)=>{if(FWP.length<520)FWP.push({x:r.x,y:r.y,vx:u*s*1.25,vy:v*s*1.25,t:0,l:1.5,c,g:26});};
  if(r.k==='ball'){for(let i=0;i<44;i++)put(i*0.1428,rnd(50,150),i%3?r.c:r.c2);}
  else if(r.k==='ring'){for(let i=0;i<32;i++)put(i*0.19635,125,r.c,1.3);for(let i=0;i<14;i++)put(i*0.4488,60,r.c2,1.2);}
  else if(r.k==='heart'){for(let i=0;i<36;i++){const a=i*0.1745;xy(16*Math.sin(a)**3,-(13*Math.cos(a)-5*Math.cos(2*a)-2*Math.cos(3*a)-Math.cos(4*a)),7.2,i%4?'#ff5f8a':'#ffd1e0');}}
  else if(r.k==='palm'){for(let b=0;b<8;b++)for(let i=1;i<6;i++)put(b*0.785,i*30,i>3?'#ffe08a':'#8fd860',1.5);}
  else if(r.k==='star'){for(let i=0;i<40;i++){const a=i/40*5,j=Math.floor(a),f=a-j,p=n=>[Math.sin(n*2.5133),-Math.cos(n*2.5133)],A=p(j),B=p(j+1);xy(A[0]+(B[0]-A[0])*f,A[1]+(B[1]-A[1])*f,125,i%5?'#ffd94a':'#fff3d8');}}
  else for(const [u,v] of CRABS)xy(u,v,19,Math.abs(u)===1&&v===-4?'#fff3d8':'#ff6a4a');
  FWP.push({x:r.x,y:r.y,vx:0,vy:0,t:0,l:0.7,g:0,f:String(hexRgb(r.c))});
  const d=Math.hypot(r.x-P.x,r.y-P.y),v=clamp(1-d/1100,0.15,1);noise(0.35,0.11*v,240,'lowpass');noise(0.6,0.03*v,3200,'highpass');}
function fwTick(dt){for(const r of FWR){r.t-=dt;r.y+=r.vy*dt;r.vy+=150*dt;if(Math.random()<dt*40&&FWP.length<520)FWP.push({x:r.x,y:r.y,vx:rnd(-8,8),vy:20,t:0,l:0.35,c:'#ffd9a0',g:60});if(r.t<=0)fwBurst(r);}FWR=FWR.filter(r=>r.t>0);
  for(const p of FWP){p.t+=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;const k=Math.pow(0.25,dt);p.vx*=k;p.vy=p.vy*k+p.g*dt;}FWP=FWP.filter(p=>p.t<p.l);}
/* drawn after the dark, so that they shine */
function xGlow(dn){if(VIN||EYE===2&&!PHO)return;for(const r of FWR)box(cx,'#fff3d8',Math.round(r.x/PS)*PS,Math.round(r.y/PS)*PS,PS,PS*2);for(const p of FWP)if(p.f)glow(p.x,p.y,170*(1-p.t/p.l)+30,p.f,0.55*(1-p.t/p.l));for(const p of FWP){if(p.f)continue;const a=1-p.t/p.l;if(a<0.3&&beat(2,14,p.l*50|0))continue;const s=(a>0.35?2:1)*PS;box(cx,a>0.85?'#fff8e0':p.c,Math.round(p.x/PS)*PS,Math.round(p.y/PS)*PS,s,s);}
  if(!xOn()||PHO||EYE===2)return;const n=dn.night;if(n>0.05){const t=xTree();if(t&&!EVE){glow(t.x,t.y-100,150,'255,190,100',0.5*n);glow(t.x,t.y-184,46,'255,230,140',0.8*n);for(let i=0;i<14;i++)xBulb(t.x+[-14,8,-10,10,-46,-42,46,48,-8,8,-30,30,2,-4][i],t.y-[150,130,104,84,112,86,136,108,60,36,72,94,160,24][i],i,n);}
    xBulbs((x,y,i)=>{if(x>camX-30&&x<camX+W/zoom+30&&y>camY-30&&y<camY+H/zoom+30)xBulb(x,y,i,n);});}}
/* a lamp that shines through the dark */
function xBulb(x,y,i,n){i=Math.abs(i);if(beat(4,1.4,i*1.7)===0)return;const c=XCOL[i%5];glow(x,y,24,String(hexRgb(c)),0.75*n);box(cx,c,Math.round(x/PS)*PS,Math.round(y/PS)*PS,PS*2,PS*2);box(cx,'#fff3d8',Math.round(x/PS)*PS,Math.round(y/PS)*PS,PS,PS);}
/* ---------- the small lights: in the trees and along the first house ---------- */
function xBulbs(f){let n=0;gView((o,d)=>{if(d.cat!=='tree'||/rock|stone|boulder/.test(o.t)||n>130||o.x<0)return;const x=(o.x+(d.w||1)/2)*T,y=(o.y+(d.h||1))*T,h=d.ah||110,w=Math.min(d.aw||80,110);for(let i=0;i<5;i++){const q=(o.x*7+o.y*13+i*5)%11/11;f(x+(i/4-0.5)*w*0.62,y-h*(0.5+0.22*q+0.1*(i%2)),i+o.x+o.y*3);n++;}});
  const h=island.house;if(h&&HM.st.house&&!((HM.st.house[2]||0)&1))for(let i=0;i<13;i++)f(h.x+h.w*(i/12)+0,h.y+h.h-78+(i%3===1?5:i%3===2?5:0),i);
  const s=island.stall;if(s&&onMap(s))for(let i=0;i<11;i++)f(s.x-58+i*11.6,s.y-88+[0,4,6,4][i%4],i);}
const WREATH=()=>pmap('wreath',{G:'#4a9a4c',g:'#2f6b3e',R:'#e2475a',r:'#a32c48',Y:'#ffd94a'},['...GGGg...','.GGYGGGgg.','.GR.....g.','GG......Gg','GG......Yg','YG......gg','.GG.RR.gg.','.GGRrrRgg.','...R..R...']);
const XPARC=(a,b)=>pmap('parc'+a,{K:'#4a2030',C:a,c:shade(a,-0.3),R:b,r:shade(b,-0.25)},['..RR..RR...','...RRRR....','KKKKRRKKKKK','KCCCRRCCCcK','KCCCRRCCCcK','KRRRRRRRRrK','KCCCRRCCCcK','KCCCRRCCCcK','KKKKKKKKKKK']);
const SANDM=()=>pmap('sandm',{K:'#7a5230',S:'#f3dba6',s:'#cfa968',L:'#fff1cd',E:'#3a2436',R:'#d62839',r:'#971c30',W:'#fff3d8',N:'#ff8a3a',B:'#7a4a2a'},['......RRR.....','.....RRRRRW...','....RRRRr.WW..','....WWWWWW....','....KLSSSK....','....KESESK....','....KSNNNN....','B...KSSSsK...B','.B.KLSSSSsK.B.','..BKLSSSSssB..','...KSSESSsK...','..KLSSSSSSsK..','..KLSSESSSsK..','..KSSSSSSssK..','...KKKKKKKK...']);
const MACHN=()=>pmap('snowm',{K:'#33304a',B:'#6f9fc4',b:'#47729a',L:'#bfe0ec',Y:'#ffd94a',R:'#e2475a',W:'#fff8f0'},['...WW.......','..WWWW......','...KKK......','..KLBbK.....','...KBK......','KKKKKKKKKKK.','KLBBBBBBBbK.','KBYYYBBRBbK.','KBYYYBBBBbK.','KBBBBBBBBbK.','KKKKKKKKKKK.','.KK.....KK..']);
/* ---------- what happens: something silly every day of the game ---------- */
let XE=null;/* {k,...} going on now. Not saved */
const XEV=['star','marco','snow','santa'];
const xFree=()=>started&&scene==='island'&&HM===S&&!VIN&&!paused&&!buildMode&&!dead&&!INTRO&&!FISHING&&!EVE&&!handOn();
function xStart(k){const t=xTree();if(k==='marco'&&!(onMap(island.forge)&&HM.st.forge&&!turnedNow('forge')))k='star';
  if(k==='star'){if(!t)return false;XE={k,x:t.x+70,y:t.y+30,n:0};if(!dry(XE.x,XE.y)){XE.x=t.x;XE.y=t.y+30;}toast('⭐ A crab has stolen the star from the tree! It wears it on its head.');}
  if(k==='marco'){XE={k,n:0,x:island.forge.x+island.forge.w/2,y:island.forge.y+island.forge.h+20};toast('🎅 Somebody shouts at the forge. It sounds like Marco. It sounds like Marco from inside something.');}
  if(k==='snow'){if(!t)return false;XE={k,x:t.x-96,y:t.y+22,n:0};toast('⛄ Kiki has built a snowman beside the tree. There is no snow here. Go and look.');}
  if(k==='santa'){XE={k,t:-1.5,l:[],n:6};toast('🎅 Ho ho... ho? Something is coming over the water. Look up!');}
  logIt('🎄',{star:'A crab stole the star from the Christmas tree.',marco:'Marco got stuck in his own chimney.',snow:'Kiki built a snowman. Out of sand.',santa:'Santa flew over the island. He had very hairy arms and smelled of fish.'}[k]);return true;}
function xEnd(){XE=null;save();}
const xPop=(x,y,s)=>popText(x,y,s,'#fff3d8',1);
function xTick(dt){fwTick(dt);if(!xDay()||away()){XE=null;return;}const k=xDay();
  if(XHIC>0&&!paused){const b=Math.floor(XHIC/2.6);XHIC-=dt;if(Math.floor(XHIC/2.6)!==b&&scene==='island'){xPop(P.x,P.y-60,pick(['hic!','hic!','HIC!','...hic']));tone(620,0.07,'sine',0.05,320);}}
  if(k==='nye')nyeTick(dt);if(!xFree())return;
  if(k==='xmas'&&!XE&&S.x.e!==S.day&&S.day>1&&festNow()<0){const q=XEV[(S.x.n||0)%4];if((q!=='santa'||S.min>=1020)&&S.min<1500&&(S.x.n?S.min>=440:1)){S.x.e=S.day;S.x.n=(S.x.n||0)+1;if(!xStart(q))XE=null;save();}}
  const e=XE;if(!e)return;/* nothing silly lasts longer than its day */if(e.d===undefined)e.d=S.day;if(e.d!==S.day||festNow()>=0){XE=null;return;}
  if(e.k==='star'){const dx=e.x-P.x,dy=e.y-P.y,d=Math.hypot(dx,dy)||1;e.mv=0;if(d<140&&!(e.rest>0)){const s=128*dt,a=Math.atan2(dy,dx),go=[0,0.7,-0.7,1.4,-1.4].map(q=>[e.x+Math.cos(a+q)*s,e.y+Math.sin(a+q)*s*0.8]).find(q=>dry(q[0],q[1])&&coast(q[0],q[1])>20);if(go){e.x=go[0];e.y=go[1];e.mv=1;}e.run=(e.run||0)+dt;if(e.run>1.8){e.run=0;e.rest=1.7;if(++e.n<4)xPop(e.x,e.y-34,pick(['*clack clack*','MINE!','*looks festive*']));}}else if(e.rest>0)e.rest-=dt;
    if(d<26){SFX.win();emit(e.x,e.y-20,26,['#ffe066','#fff3b8'],150,1,4,-20);add('pearl',1);earn(150);toast('⭐ You have the star! The crab gives you a pearl for it. It thinks this was a sale. (+150g)');xEnd();}}
  if(e.k==='santa'){e.t+=dt;const x=xSled();if(e.n>0&&e.t>1.6+(6-e.n)*0.62){e.n--;e.l.push({x:x.x-30,y:x.y,gy:clamp(P.y+rnd(-70,90),40,island.h-40),c:e.n%3,h:0});if(e.n===3)xPop(x.x,x.y+44,'HO HO... ay! My back!');}
    for(const q of e.l){if(q.y<q.gy)q.y=Math.min(q.gy,q.y+230*dt);else{if(!q.h){q.h=1;if(!dry(q.x,q.gy)){q.x=P.x+rnd(-60,60);q.y=q.gy=P.y+20;}emit(q.x,q.y,6,['#f3dba6'],60,0.4,3);}if(dist(P,q)<30&&!q.g){q.g=1;const [i,n]=pick([['pastechi',1],['coal',2],['pearl',1],['cloth',1],['jam',1],['shell',3],['geode',1]]);add(i,n);SFX.chest();popText(q.x,q.y-26,`+${n} ${(ITEMS[i]||MEALS[i]).e}`,'#ffd166');}}}
    e.l=e.l.filter(q=>!q.g);if(e.t>13&&!e.said){e.said=1;toast('🎅 That was Santa. He has gone behind the pier to put the beard back into the box. Uh, the clouds.');}if(e.t>14&&!e.l.length||e.t>90)xEnd();}}
const xSled=()=>({x:P.x-W/zoom/2-160+XE.t*150,y:P.y-Math.min(H/zoom*0.3,170)+Math.sin(XE.t*2)*8});
/* ---------- New Year's Eve ---------- */
const xHappy=()=>{banner={s:`HAPPY NEW YEAR ${xYear()}!`,sub:'From everybody on the island: 1000g and three blue gems',col:'#ffd166',t:2.5,z:1.5};};
/* near the tree, and at the chimney, the view leans up a little */
function xLean(vh){if(!xOn()||VIN||scene!=='island'||EVE)return 0;const t=xTree();return t&&Math.hypot(P.x-t.x,P.y-t.y)<130||XE&&XE.k==='marco'&&Math.hypot(P.x-XE.x,P.y-XE.y)<110?-vh*0.24:0;}
/* midnight comes to everybody: also while you build, read a menu or dig in the Quarry. Who comes later gets it until six in the morning, only the show is over then */
function xMid(){if(!ALLIN||!started||xDay()!=='nye')return;const l=xLeft();if(l>0){if(l<10500&&scene==='island'&&!VIN)toastMsg=null;return;}if(XSHOW>53&&scene==='island')toastMsg=null;if(S.x.m===xYear())return;S.x.m=xYear();const live=l>-60e3;if(live)XSHOW=60+l/1000;add('gem',3);earn(1000);save();SFX.level();if(live&&scene!=='dungeon')xHappy();else toast(`🎆 Happy New Year ${xYear()}! From everybody on the island: 1000g and three blue gems.`);
  logIt('🎆',`${xYear()} began. Everybody shouted at once, and Kiki was one second early.`);if(live)for(const id in NPCS)if(npcState[id].vis)xPop(npcState[id].x,npcState[id].y-90,pick(['Bon Aña!','Happy New Year!','HOORAY!','Bon Aña Nobo!']));}
function nyeTick(dt){const l=xLeft(),s=Math.ceil(l/1000),here=started&&scene==='island'&&!VIN&&!INTRO;
  if(here&&S.x.y!==xYear()&&xFree()){S.x.y=xYear();S.bulbs.fwbox0=(S.bulbs.fwbox0||0)+1;save();showBanner("NEW YEAR'S EVE",'Fireworks at the tree. A box for your own island waits under 📦 Put away','#ffd166');}
  if(here&&s!==xSec&&s>0&&s<=10){xSec=s;banner={s:String(s),sub:'',col:'#ffd166',t:1.05,z:3};tone(s>3?660:880,0.12,'square',0.06);}
  if(XSHOW>0){XSHOW-=dt;if(XSHOW>52&&here&&!(banner&&banner.t>1.2))xHappy();}if(!here)return;
  xFwT-=dt;if(xFwT<=0){const n=dayInfo().night;xFwT=XSHOW>0?rnd(0.18,0.5):n>0.3?rnd(1.6,4):rnd(9,16);fwLaunch(P.x+rnd(-0.5,0.5)*W/zoom*0.9,P.y+rnd(60,130),null,1);}
  if(XPAG){XPAG.t+=dt;if(XPAG.t<7){XPAG.a=(XPAG.a||0)-dt;if(XPAG.a<=0){XPAG.a=0.07;const q=xPagAt(XPAG.t/7);emit(q.x,q.y-4,5,['#ff5a3c','#ffd94a','#fff3d8','#d62839'],150,0.4,4,120);noise(0.05,0.09,1600,'bandpass');if(Math.random()<0.2)parts.push({x:q.x,y:q.y-10,vx:rnd(-8,8),vy:-22,life:1.6,max:1.6,col:'rgba(200,190,190,0.4)',size:7,grav:-4,smoke:1});}}else{noise(0.5,0.16,200,'lowpass');shake=Math.max(shake,5);XPAG=null;toast('🧨 The bad luck of the whole year has run away. So have two chickens.');}}
  /* Kiki practises */const kk=npcState.kiki;if(!paused&&kk.vis&&dist(P,kk)<420&&(l>30e3||l<-90e3)){xKiki-=dt;if(xKiki<=0){const q=['TEN!','NINE!','EIGHT!','SEVEN!','ELEVEN!','...no.','I will start again.'];xPop(kk.x,kk.y-92,q[xKn]);xKn=(xKn+1)%q.length;xKiki=xKn?1.1:75;}}}
const xPagAt=u=>{const t=xTree()||P;return{x:t.x+76+u*150,y:t.y+34+Math.round(Math.sin(u*9)*7)};};
/* ---------- what you can do there ---------- */
function xAct(){if(!xOn()||VIN||scene!=='island')return null;const g=HM!==S,e=XE,t=EVE?null:xTree(),k=xDay();
  if(e&&!g){if(e.k==='marco'&&Math.hypot(P.x-e.x,P.y-e.y)<74)return{l:'Pull!',x:e.x,y:e.y-90,f:xPull};
    if(e.k==='snow'&&dist(P,e)<50)return{l:e.n?'Say sorry':'Give it a nose',x:e.x,y:e.y-70,f:xNose};}
  if(!t)return null;if(k==='nye'&&!XPAG&&S.x.p!==S.day&&!g){const q=xPagAt(0);if(Math.hypot(P.x-q.x,P.y-q.y)<46)return{l:'Light the pagara',x:q.x,y:q.y-40,f:()=>{XPAG={t:0};S.x.p=S.day;save();SFX.click();toast('🧨 Step back. No, further. Have you never seen a pagara?');}};}
  if(dist(P,{x:t.x,y:t.y+10})>74)return null;const at={x:t.x,y:t.y-150};
  if(!g&&S.x.g!==xDate())return{l:'Open a present',...at,f:xGift};
  if(k==='nye')return{l:'Light a rocket',...at,f:()=>fwUse(t.x+rnd(-50,50),t.y+20)};
  if(!g&&S.x.h!==S.day)return{l:'Ponche crema',...at,f:xPonche};return null;}
/* a box of your own works all year */
const fwAct=()=>{if(VIN||scene!=='island'||away())return null;const o=HM.deco.find(o=>o.t==='fwbox'&&Math.hypot(P.x-(o.x+0.5)*T,P.y-(o.y+0.8)*T)<52);return o?{l:'Light one',x:(o.x+0.5)*T,y:o.y*T-34,f:()=>fwUse((o.x+0.5)*T,(o.y+0.4)*T)}:null;};
let fwLast=-9;function fwUse(x,y){if(time-fwLast<0.7&&time>=fwLast)return;fwLast=time;if(Math.random()<0.08){SFX.hurt();emit(x,y-10,10,['#8d8794','#b8b2bd'],50,0.8,5,-20);toast(pick(['Pfff. A dud. On the box it says: made by Marco.','Pfff. Out comes a very surprised spider.','Pfff. Kiki claps anyway.']));return;}fwLaunch(x,y);}
function xPull(){const e=XE;e.n++;SFX.dig();shake=Math.max(shake,3);emit(e.x+XCHIM[0],e.y+XCHIM[1],8,['#5a4a52','#8d8794'],90,0.6,4,80);if(e.n<5){xPop(e.x,e.y-150,['Not the leg! The OTHER leg!','I was only TESTING it!','Do not tell Nana!','It is the pastechi. I had four. Pull!'][e.n-1]);return;}
  const st=npcState.marco;st.vis=true;st.x=e.x;st.y=e.y+14;st.nav=null;SFX.win();emit(e.x,e.y-60,40,['#5a4a52','#8d8794','#ffd166'],220,1,5,160);showBanner('PLOP!','Marco is free','#ffd166');add('coal',5);add('hard',2);earn(200);addFr('marco',40);toast('🎅 “I wanted to surprise Kiki. As Santa. It was my own chimney, I MADE that chimney.” (+200g)');xEnd();}
function xNose(){const e=XE;if(!e.n){e.n=1;SFX.pluck();emit(e.x,e.y-34,6,['#ff8a3a'],50,0.5,3);setTimeout(()=>{if(XE===e)xPop(e.x,e.y-60,'Ah... ah...');},900);setTimeout(()=>{if(XE!==e)return;xPop(e.x,e.y-64,'TCHOO!');SFX.breakit();emit(e.x,e.y-20,50,['#f3dba6','#d1ac6c','#fff1cd'],230,0.9,5,300);e.gone=1;const n=npcState.kiki;if(n.vis)xPop(n.x,n.y-92,'You BROKE him!');},2100);return;}
  if(!e.gone)return;add('sandb',12);add('strawberry',2);addFr('kiki',40);SFX.coin();toast('⛄ “It is okay,” says Kiki. “He told me he wanted to be a beach anyway.” She gives you his arms. They are strawberries.');xEnd();}
function xPonche(){S.x.h=S.day;P.en=maxEn();P.hp=maxHp();XHIC=26;SFX.cook();addFr('nana',15);toast(pick(['🥛 “There is no rum in it,” says Nana. She looks at the sky while she says it.','🥛 Eggs, milk, nutmeg and a secret. You feel wonderful. The tree is waving at you.','🥛 “One cup,” says Nana. It is a very big cup.']));save();}
/* one present for every real day */
const XGIFT=[
  ['A cactus with lights','“We have no fir trees,” says the card. “We have this. Do not hug it.” It waits under 📦 Put away.',()=>{S.bulbs.xtree0=(S.bulbs.xtree0||0)+1;}],
  ['A box','In the box is a smaller box. In that box is a smaller box. In that box is a note from Kiki: HA HA. Under the note lies a gem.',()=>add('gem',1)],
  ['A hat, very small','It is much too small for you. Somebody on four legs already looks very interested.',()=>{const p=S.pal;if(p&&!(p.hats||[]).includes('santa'))(p.hats=p.hats||[]).push('santa');else earn(300);}],
  ['One sock','Only the left one. It is knitted out of good cloth. Soraya says the octopus has the other one, and he says thank you.',()=>add('cloth',2)],
  ['Coal','“It is the GOOD coal,” says the card. Marco has underlined GOOD three times.',()=>add('coal',8)],
  ['A cake from last year','Or from the year before. Marco has tested it with a hammer. The hammer is in the parcel too, in two pieces.',()=>add('hard',4)],
  ['A drawing','You, fighting a lobster. The lobster is winning. On the back Kiki has glued all her pocket money.',()=>earn(400)],
  ['Something that smells good','Three pastechi. There were four. The card says: sorry.',()=>add('pastechi',3)]];
function xGift(){const n=S.x.c||0,d=xNow(),big=d.getMonth()===11&&(d.getDate()===25||d.getDate()===24),q=XGIFT[n%XGIFT.length],i=n>=XGIFT.length&&n%XGIFT.length===0?XGIFT[1]:q;S.x.g=xDate();S.x.c=n+1;i[2]();if(big){add('pearl',2);earn(500);}SFX.level();emit(P.x,P.y-40,30,XCOL,150,1.2,4,-40);save();
  openPanel(xDay()==='nye'?'🎁 The last one of the year':'🎁 For you',b=>{note(b,`<div style="text-align:center"><b style="font-size:20px">${i[0]}</b><br><br>${i[1]}${big?'<br><br>And because it is Christmas: two pearls and 500g.':''}</div>`);note(b,xDay()==='nye'?'That was the last one. Until next Christmas!':'There is a new one under the tree tomorrow.');const r=el('div','actions'),g=el('button','btn big','Thank you!');g.onclick=()=>{SFX.click();closePanel();};r.appendChild(g);b.appendChild(r);});}
/* ---------- drawing ---------- */
const XCHIM=[-28,-118];/* where the chimney of the forge ends, from the place in front of it */
function xLegs(){if(xLegs.c)return xLegs.c;const s=npcSprites('marco').d[4],c=makeCanvas(16,15),g=c.getContext('2d');g.translate(0,15);g.scale(1,-1);g.drawImage(s,0,17,16,15,Math.round((16-s.width)/2),0,16,15);return xLegs.c=c;}
function xEnts(ents){if(!xOn()||EYE===2&&!PHO||VIN)return;const k=xDay(),t=EVE?null:xTree();
  if(t){ents.push({y:t.y,d:()=>{shadow(t.x+4,t.y-3,40,9);const a=iart('bigx',160,230,g=>{g.save();g.scale(1.6,1.6);GART.xtree(g);g.restore();});drawArt(a,t.x,t.y);for(let i=0;i<9;i++)if(beat(2,1.5,i)){const y=t.y-24-i*16;box(cx,XCOL[i%5],Math.round((t.x+(i%2?9:-11))/PS)*PS,Math.round(y/PS)*PS,PS*2,PS*2);}
      if(XE&&XE.k==='star'){/* the star is gone */drawArt(iart('nostar',60,56,g=>{ell(g,0,-14,17,16,'#2f6b4a');ell(g,-4,-14,13,14,'#4a9a62');}),t.x,t.y-150);}
      [[-46,4,0],[-26,9,1],[34,6,2],[52,2,0],[14,11,1]].forEach(([x,y,c])=>putSpr(XPARC(XCOL[c],XCOL[(c+1)%5]),t.x+x,t.y+y));}});
    if(k==='xmas'){ents.push({y:t.y+6,d:()=>{const x=t.x+104,y=t.y+6;shadow(x,y,18,5);putSpr(MACHN(),x,y+4-(beat(2,8)?PS:0));}});ents.push({y:t.y+170,d:()=>{for(let i=0;i<34;i++){const x=t.x-150+((i*53+time*13+Math.sin(time+i)*8)%300),y=t.y-190+((i*37+time*(26+i%3*8))%230);box(cx,i%3?'#fff8f0':'#d5ecf5',Math.round(x/PS)*PS,Math.round(y/PS)*PS,PS,PS);}}});}
    else if(HM===S&&S.x.p!==S.day||XPAG){const u0=XPAG?XPAG.t/7:0;for(let i=0;i<22;i++){const u=i/22;if(u<u0)continue;const q=xPagAt(u);ents.push({y:q.y-6,d:()=>{box(cx,'#8f1c2c',Math.round((q.x-3)/PS)*PS,Math.round((q.y-5)/PS)*PS,PS*3,PS*4);box(cx,'#e2475a',Math.round((q.x-3)/PS)*PS,Math.round((q.y-5)/PS)*PS,PS*2,PS*3);}});}}}
  xBulbs((x,y,i)=>ents.push({y:y+130,d:()=>{const on=beat(3,1.2,i)!==0;box(cx,on?XCOL[Math.abs(i)%5]:shade(XCOL[Math.abs(i)%5],-0.4),Math.round(x/PS)*PS,Math.round(y/PS)*PS,PS*2,PS*2);if(on)box(cx,'#fff3d8',Math.round(x/PS)*PS,Math.round(y/PS)*PS,PS,PS);}}));
  for(const d of homeDoors())if(!d.r)ents.push({y:d.y+4,d:()=>putSpr(WREATH(),d.x,d.y-28)});
  const e=XE;if(!e||HM!==S)return;
  if(e.k==='star')ents.push({y:e.y,d:()=>{shadow(e.x,e.y+2,16,4);const f=e.mv?beat(2,12):beat(2,1.5);putSpr(hatCrab(f),e.x,e.y+4);putSpr(pmap('cstar',{Y:'#ffe066',y:'#d09a2c'},['...Y...','...Y...','YYYYYYy','.YYYYy.','..YYY..','.YY.yy.','.y...y.']),e.x,e.y-14-(f?PS:0));}});
  if(e.k==='marco')ents.push({y:e.y-8,d:()=>{const w=beat(4,6);putSpr(xLegs(),e.x+XCHIM[0]+[0,PS,0,-PS][w],e.y+XCHIM[1]+4);if(beat(8,2)===0)label('Mmmpf!',e.x+XCHIM[0]+26,e.y+XCHIM[1]-26,13,'#fff3d8');}});
  if(e.k==='snow'&&!e.gone)ents.push({y:e.y,d:()=>{shadow(e.x,e.y+1,20,5);putSpr(SANDM(),e.x,e.y+4);if(!e.n){box(cx,'#f3dba6',Math.round(e.x/PS)*PS,Math.round((e.y-32)/PS)*PS,PS*3,PS);}}});
  if(e.k==='snow'&&e.gone)ents.push({y:e.y,d:()=>{ell(cx,e.x,e.y-3,26,8,'#cfa968');ell(cx,e.x-2,e.y-6,20,6,'#f3dba6');}});
  if(e.k==='santa'){for(const q of e.l)ents.push({y:q.gy,d:()=>{shadow(q.x,q.gy,10,3);putSpr(XPARC(XCOL[q.c],XCOL[(q.c+1)%5]),q.x,q.y+4);}});if(e.t<13){const s=xSled();ents.push({y:9e5,d:()=>{for(let i=0;i<4;i++){const x=s.x+62+i*34,y=s.y+Math.sin(time*9+i)*5;box(cx,'#8a4a34',Math.round((x-24)/PS)*PS,Math.round((y-10)/PS)*PS,PS*8,PS);putSpr(hatCrab(beat(2,10,i),1),x,y);}
      const im=npcSprites('teo_s').r[4];cx.save();cx.drawImage(im,0,0,im.width,22,Math.round((s.x-20)/PS)*PS,Math.round((s.y-44)/PS)*PS,im.width*PS,22*PS);cx.restore();putSpr(XPARC(XCOL[2],XCOL[1]),s.x-34,s.y-14);putSpr(pmap('boat',{K:'#4a1c28',R:'#c43f4f',r:'#8f2a3a',Y:'#ffd94a',W:'#fff3d8'},['K......................K.','KYYYYYYYYYYYYYYYYYYYYYYYK','.KRRRRRRRRRRRRRRRRRRRrrK.','.KRRRWWRRRWWRRRWWRRRrrrK.','..KRRRRRRRRRRRRRRRRrrrK..','...KKKKKKKKKKKKKKKKKKK...','..Y..................Y...','.YYYYYYYYYYYYYYYYYYYYY...']),s.x-8,s.y+14);}});}}}
NPCLOOK.teo_s={...NPCLOOK.teo,pack:'none',beard:'long',hairC:'#f8f4ea',hat:'santa',hatC:'#d62839',outfit:'robe',shirt:'#d62839',extra:'none'};
/* ---------- what they say ---------- */
const XSAY={xmas:{
  teo:'Santa? No, I have not seen him. Why do you ask? ... This? This is a fishing beard.',marco:'I have built something for Kiki. It has eleven wheels. It was meant to be a chair.',kiki:'I wrote to Santa that I was good all year. And then I wrote it again, in case he checks.',nana:'Drink a cup of ponche crema, child. It is for the cold. It is thirty-one degrees, yes. That is why it is cold in the cup.',
  mila:'I sewed hats for everybody. Even for the crabs. Do you know how hard it is to measure a crab?',elio:'Forty-two ginger people came out of the oven. Forty-one are left, and I am not saying anything.',yara:'The star on that tree is straight. I checked it with a level. Then a crab came.',soraya:'I hung lights on the reef too. The fish are very confused, and very beautiful.',dante:'If anybody sings that song about the bells one more time, I will sing along. I know myself.',ines:'Everybody looks up in this week. I like that. I only wish they would not all ask me about the reindeer.'},
 nye:{teo:'My father said: at midnight you look at the water, not at the sky. It has all of it twice.',marco:'I made the rockets myself. Stand over there. No. Further. Do you see that other island?',kiki:'I am going to stay awake until midnight! I have never seen a midnight! What colour is it?',nana:'I have seen eighty-one of these. They always bang, and in the morning I always have the same knees.',
  mila:'What do I wish for? Nothing new. All of this again, please, and a little slower.',elio:'I baked a coin into one of the oliebollen. I do not remember which one. Chew carefully.',yara:'At midnight everybody kisses somebody. I will be holding a hammer. Just so you know where I am.',soraya:'From below, the fireworks look like flowers that change their mind.',dante:'I tuned the pagara. Do not laugh. It ends on a G.',ines:'Tonight they are all making their own stars. Bad ones. Very loud. I love it.'}};
const xLine=id=>{const k=ALLIN&&HM===S&&xDay();return k&&XSAY[k][id]&&Math.random()<0.5?XSAY[k][id]:null;};
function xHud(a){const k=xDay();if(HM!==S||scene!=='island'||k!=='nye')return;const l=xLeft();if(l>0)a.push([`🎆 ${l>3600e3?Math.floor(l/3600e3)+' h '+Math.floor(l/60e3%60)+' min':clock(l/1000)} to midnight`,'#ffd166']);}
