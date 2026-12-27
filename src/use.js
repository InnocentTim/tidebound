/* ================= FURNITURE YOU CAN USE: sit, bathe, warm up, nap, play the piano, choose the music, switch lamps, read, watch, fill the aquarium =================
   Sitting, lamps and music are for fun and have no limit. A bath and a fire give one feeling for the body, the piano one for the mind.
   This file comes before world.js, because opening a saved game asks for feelings, tunes and fish.
   A feeling lasts six game hours at most and is always weaker than a meal. Chests, kitchens, machines and beds come first when they are close too. */
const USE={},USEW={bath:['Take a bath','Take a bath in it'],fire:['Warm up','Warm yourself at it'],nap:['Lie down','Lie down in it. Once a day a nap makes you healthy again'],sit:['Sit','Sit on it'],piano:['Play','Play a tune, or your own'],tune:['Music','Choose the music for this house'],lamp:['Light','Switch it on and off'],look:['Change look','Change clothes and hair'],read:['Read','Read in it. Once a day you learn something'],tv:['Watch','See tomorrow\'s weather and a tip'],cal:['Calendar','See festivals and birthdays'],clock:['Look','See how long the day still is'],fish:['Fill it','Put fish in it that you have caught'],board:['Choose','Hang up the longest fish you have caught']};
for(const [u,s] of [['bath','obath'],['fire','ohearth hfire campfire'],['nap','f_hammock hammock'],['sit','ochair f_chair harm hcouch f_sofa bench'],['piano','hpiano'],['tune','gramo f_radio tradio'],['lamp','f_lamp f_coral_lamp hstand tcandle tlamp wlamp wbulbs lavalamp lantern pierlamp'],['look','wmirror f_wardrobe hscreen'],['read','oshelf f_bookshelf hbooks tbooks'],['tv','htv'],['cal','wcal'],['clock','hclock wclock'],['fish','f_aquarium haqua tbowl'],['board','wfish']])for(const k of s.split(' '))if(DECO[k])USE[k]=u;
const TANK={f_aquarium:3,haqua:5,tbowl:1};
/* ---------- feelings. S.fu: b body, m mind, each {k, t: the game minute it ends}; n and r are the days of the last nap and the last page ---------- */
const FEEL={fresh:{n:'Fresh',e:'🛁',s:'b',d:'+30 maximum energy, and it refills 20% faster'},warm:{n:'Warm',e:'🔥',s:'b',d:'Cold slows you half as long, and you slowly heal'},insp:{n:'Inspired',e:'🎵',s:'m',d:'10% more experience in island life'}},FEELMIN=360;
const absMin=()=>S.day*1440+S.min;
function feel(k){const q=S.fu&&S.fu[FEEL[k].s];return !!q&&q.k===k&&q.t>absMin();}
function feelSet(k){const F=FEEL[k],had=feel(k);S.fu[F.s]={k,t:Math.round(absMin()+FEELMIN)};popText(P.x,P.y-52,`${F.e} ${F.n}`,'#ffe9a8',1);if(!had){SFX.magic();toast(`${F.e} ${F.n} for six hours: ${F.d}.`);}save();}
const ROLL1=x=>Math.floor(x)+(Math.random()<x%1?1:0);
const feelInfo=()=>{let s='';for(const k in FEEL)if(feel(k))s+=FEEL[k].e;return s?' · '+s:'';};
function fixUse(s){const o=s.fu&&typeof s.fu==='object'&&!Array.isArray(s.fu)?s.fu:{},r={};for(const k of ['b','m']){const q=o[k];if(q&&FEEL[q.k]&&FEEL[q.k].s===k&&q.t>0)r[k]={k:q.k,t:Math.min(q.t,(s.day||1)*1440+(s.min||0)+FEELMIN)};}for(const k of ['n','r'])if(o[k]>0)r[k]=Math.min(Math.round(o[k]),s.day||1);if(o.rt>0)r.rt=Math.min(Math.round(o.rt),Date.now());if(o.wd>0){r.wd=Math.round(o.wd);r.w=o.w?1:0;}s.fu=r;
  for(const p of [...(s.deco||[]),...(s.placed||[])]){if(p.tn!==undefined&&p.tn!=='off'&&!TUNES[p.tn])delete p.tn;if(p.fi!==undefined){p.fi=Array.isArray(p.fi)?p.fi.filter(k=>typeof k==='string'&&Object.hasOwn(FISHCOL,k)).slice(0,5):[];if(!p.fi.length)delete p.fi;}}}
/* what a visitor sees of it: fish in a tank or on the wall, and lamps that are off. Which list, where, off, length, fish */
const useOf=p=>USE[p.t]||USE[(FURN[p.t]||{}).deco]||USE['f_'+p.t];
function useCode(){const l=[],add=(k,o)=>{if(l.length<200)l.push([k,o.x,o.y,o.of?1:0,o.mm||0,(o.fi||[]).join('.')].join(','));},A=[['p',S.placed.slice(0,450)],['d',S.deco.slice(0,4500)]];for(const f of [1,0])for(const [k,a] of A)for(const o of a)if(f?o.fi:o.of&&!o.fi)add(k,o);return l.join(';');}
function useFrom(h,c){if(typeof c!=='string'||!c)return;for(const e of c.split(';').slice(0,200)){const [k,x,y,of,mm,fi]=e.split(','),f=(fi||'').split('.').filter(q=>Object.hasOwn(FISH,q)),o=(k==='p'?h.placed:h.deco).find(q=>q.x===+x&&q.y===+y&&(f.length?['fish','board']:['lamp']).includes(useOf(q)));if(!o)continue;
  if(!f.length){if(of==='1')o.of=1;continue;}const b=useOf(o)==='board';o.fi=f.slice(0,b?1:5);if(b&&+mm>0&&+mm<=FISH[f[0]].cm[1]*10)o.mm=Math.round(+mm);}}
/* tomorrow's weather is settled when somebody asks for it */
function rainOn(day){return Math.random()<SEAS[seaAt(day)].rain;}
const seaAt=d=>{const k=S.day;S.day=d;try{return ownSea();}finally{S.day=k;}};
function forecast(){if(S.fu.wd!==S.day+1){S.fu.wd=S.day+1;S.fu.w=rainOn(S.day+1)?1:0;save();}return !!S.fu.w;}
const rainToday=()=>S.fu&&S.fu.wd===S.day?!!S.fu.w:rainOn(S.day);

/* ---------- which piece is meant ---------- */
let USEL={v:-1,h:null,l:[]};
const typeOf=p=>scene==='house'?(FURN[p.t]?FURN[p.t].deco||'f_'+p.t:''):p.t;
const rectOf=p=>{if(scene==='house'){const r=furnRect(p);return[r.x,r.y,r.w,r.h];}const d=dd(p);return[p.x*T,p.y*T,d.w*T,d.h*T];};
function useList(){if(scene==='house')return hPl().filter(p=>USE[typeOf(p)]);if(USEL.v!==navV||USEL.h!==HM.deco){USEL={v:navV,h:HM.deco,l:HM.deco.filter(o=>USE[o.t])};}return USEL.l;}
const awayFrom=r=>Math.hypot(Math.max(r[0]-P.x,0,P.x-r[0]-r[2]),Math.max(r[1]-P.y-4,0,P.y+4-r[1]-r[3]));
const pickRect=(p,d)=>{if(scene!=='house'&&d&&d.top){const b=gObj.get(gk(p.x,p.y));if(b){const bd=dd(b);return[b.x*T,b.y*T,bd.w*T,bd.h*T];}}return rectOf(p);};
function usePick(){let b=null,bd=1e9;const own=HM===S;for(const p of useList()){if(Math.abs(p.x*T-P.x)>170||Math.abs(p.y*T-P.y)>200)continue;const t=typeOf(p),u=USE[t],d=DECO[t];if(!own&&!['sit','bath','fire','piano'].includes(u))continue;if((u==='lamp'||u==='tune')&&scene==='island'&&!VIN)continue;if(VIN&&scene==='island'&&!inPiece(p,dd(p)))continue;
    const r=rectOf(p),pr=pickRect(p,d),q=awayFrom(pr);if(q>(d.hang?P.fy<-0.4?74:52:38)||d.hang&&P.y<r[1]+r[3]-8)continue;const mx=r[0]+r[2]/2-P.x,my=r[1]+r[3]/2-P.y,m=Math.hypot(mx,my)||1,v=q+(u==='sit'?5:u==='lamp'?9:0)-13*(mx*P.fx+my*P.fy)/m;if(v<bd){bd=v;b={p,t,u,r};}}return b;}
/* a lamp or a book you stand closer to than the bed, and look at, comes before sleeping */
const facing=r=>{const x=r[0]+r[2]/2-P.x,y=r[1]+r[3]/2-P.y;return(x*P.fx+y*P.fy)/(Math.hypot(x,y)||1);};
function overBed(o){const c=usePick();return !!c&&['lamp','tune','read','clock','look'].includes(c.u)&&!DECO[c.t].hang&&awayFrom(c.r)<awayFrom(rectOf(o))+3&&facing(c.r)>facing(rectOf(o));}
function useAct(){if(P.sit)return{l:P.sit.k==='bath'?'Get out':'Get up',x:P.sit.x,y:P.sit.y-(P.sit.k==='sit'?84:58),in:1,f:standUp};if(scene!=='island'&&scene!=='house'||away()&&scene==='island')return null;const c=usePick();if(!c)return null;const {p,t,u,r}=c,d=DECO[t],l=u==='board'&&p.fi&&FISH[p.fi[0]]?`${FISH[p.fi[0]].n}${p.mm?' '+fcm(p.mm):''}`:u==='lamp'?(p.of?'Light on':'Light off'):u==='fish'&&p.fi?'Fish':USEW[u][0];return{l,use:u,x:r[0]+r[2]/2,y:r[1]+r[3]-Math.min(72,(d.furn?d.ah-34:d.ah||40)+8),in:1,f:()=>useGo(c)};}
function useGo(c){const {p,t,u,r}=c;P.moving=false;
  if(u==='sit'||u==='bath'||u==='nap'){sitOn(c);return;}
  if(u==='fire'){SFX.click();noise(0.5,0.05,700,'bandpass');for(let i=0;i<14;i++)emit(r[0]+r[2]/2+rnd(-14,14),r[1]+r[3]-20,1,['#ffd166','#f77f00','#ffe9a8'],40,0.9,3,-60);P.coldT=0;P.wetT=0;feelSet('warm');return;}
  if(u==='lamp'){if(p.of)delete p.of;else p.of=1;SFX.click();save();return;}
  SFX.click();if(u==='piano'){sitOn(c);openPiano();}else if(u==='tune')openTune(p);else if(u==='look')openCharacter(false,'look');else if(u==='read')openRead();else if(u==='tv')openTv();else if(u==='cal')openPanel('Calendar',yearTab);else if(u==='clock')clockSay(t);else if(u==='board')openBoard(p);else openTank(p,TANK[t]);}

/* ---------- sitting down. You stay where you stood, only your picture sits, so nothing can hold you there ---------- */
const SITK=['sit','bath','nap'],SITV=['d','s','u'];
/* how high a seat is and how far your feet stand from its front edge */
const SEATH={ochair:[8,0],f_chair:[10,0],harm:[10,0],hcouch:[10,0],f_sofa:[10,0],bench:[8,0],hpiano:[8,0]};
function sitOn(c){const {p,t,u,r}=c,[x,y,w,h]=r,R=DECO[t].furn&&scene==='island'?0:p.r||0,long=w!==h,s={d:S.day,k:u==='piano'?'sit':u,t,p,sc:scene,h:HM.deco,x:x+w/2,b:y+h,v:['d','s','u','s'][R],l:R===3?1:0,e:long&&h>w?1:0,t0:time,px:P.x,py:P.y};
  if(u==='sit'){if(long){if(w>h)s.x=x+(P.x<x+w/2?0.27:0.73)*w;else s.b=y+(t==='bench'?0.8:P.y<y+h/2?0.62:1)*h;}
    if(t==='ochair'){/* a stool turns to the table next to it */const at=(i,j)=>{const a=Math.floor((x+T/2)/T)+i,b=Math.floor((y+T/2)/T)+j;if(scene==='house')return hPl().some(q=>{const Q=furnRect(q),d=DECO[typeOf(q)];return d&&(d.tbl||/table/i.test(d.n))&&Q.x<=a*T+T/2&&Q.x+Q.w>a*T+T/2&&Q.y<=b*T+T/2&&Q.y+Q.h>b*T+T/2;});const o=gObj.get(gk(a,b));return !!o&&!!tblH(o);};s.v='d';s.l=0;if(at(0,-1))s.v='u';else if(at(1,0))s.v='s';else if(at(-1,0)){s.v='s';s.l=1;}}}
  if(u==='piano'){s.stool=1;if(R===0){s.b=y+h+26;s.v='u';}else if(R===2){s.b=y-2;s.v='d';}else{s.x=R===1?x+w+16:x-16;s.b=y+h/2+16;s.v='s';s.l=R===1?1:0;}}
  if(!s.stool)s.q=Math.round(y+h-s.b);
  s.y=s.b;P.sit=s;P.fx=s.v==='s'?(s.l?-1:1):0;P.fy=s.v==='d'?1:s.v==='u'?-1:0;P.view=s.v;stickUp();SFX.click();
  if(u==='bath'){SFX.water();emit(s.x,s.b-34,20,['#ffffff','#bfe9ff','#8fdcf5'],90,0.8,4,120);}}
function standUp(){if(!P.sit)return;const k=P.sit.k;P.sit=null;if(k==='bath'){SFX.drip();emit(P.x,P.y-14,16,['#bfe9ff','#ffffff'],90,0.6,3,240);}else SFX.click();}
function sitting(){const s=P.sit;if(!s)return false;if(s.sc!==scene||buildMode||P.hp<=0||HM.deco!==s.h||s.d!==S.day||!(scene==='house'?hPl():HM.deco).includes(s.p)){P.sit=null;return false;}return true;}
/* once per step, len: how far the stick is pushed */
let healU=0;
function useTick(dt,len){if(feel('warm')){if(P.coldT>0)P.coldT-=dt;healU+=dt;if(healU>4){healU=0;if(P.hp>0&&P.hp<maxHp())P.hp=Math.min(maxHp(),P.hp+2);}}sitTick(dt,len);}
/* the view slides over when you walk into a house or out of it */
const PANC={on:0,t:-9,x:0,y:0};
function camPan(x,y,z){if(PANC.on){PANC.on=0;const d=Math.hypot(camX-x,camY-y);if(z===zoom&&d>3&&d<700&&!buildMode&&!PHO){PANC.t=time;PANC.x=x-camX;PANC.y=y-camY;}else PANC.t=-9;}const k=(time-PANC.t)/0.24;if(k>=0&&k<1&&!PHO){const e=(1-k)*(1-k);camX=Math.round((camX+PANC.x*e)/PS)*PS;camY=Math.round((camY+PANC.y*e)/PS)*PS;}}
function sitTick(dt,len){const s=P.sit;if(!s||!sitting())return;if(s.sc!==scene||buildMode||P.hp<=0||Math.hypot(P.x-s.px,P.y-s.py)>30||P.swing>0||P.dashT>0){P.sit=null;return;}if(len>0.15&&time-s.t0>0.25){standUp();return;}const a=time-s.t0;
  P.hp=Math.min(maxHp(),P.hp+maxHp()*(s.k==='sit'?0.015:0.03)*dt);
  if(s.k==='bath'){P.en=Math.min(maxEn(),P.en+maxEn()*0.12*dt);if(Math.random()<dt*5)emit(s.x+rnd(-26,26),s.b-40,1,['#ffffff','#dff6ff'],16,1.4,4,-36);if(a>1.6&&!s.did){s.did=1;for(const k of ['wetT','coldT','fireT','toxT'])if(P[k]>0)P[k]=0;feelSet('fresh');}}
  if(s.k==='nap'){if(Math.random()<dt*1.2)popText(s.x+rnd(6,20),s.b-46,'z','#dff6ff');if(a>2.4&&!s.did){s.did=1;napDone();}}}
function napDone(){if(HM!==S||S.fu.n===S.day||S.min>=1380){toast(S.min>=1380?'It is late. A bed is better now.':S.fu.n===S.day?'You had your nap today, but lying here is still nice.':'You doze a little.');return;}S.fu.n=S.day;S.min+=60;P.hp=maxHp();P.en=maxEn();SFX.sleep();popText(P.x,P.y-52,`+${maxHp()} ❤`,'#9be564');toast(`You slept for an hour. It is ${fmtTime(S.min)} and you feel healthy.`);save();}

/* ---------- the pictures: sitting is a drawn pose, the bath shows your head above the foam ---------- */
function sitPic(set,v,l){const k=v+(l?1:0);set.sit=set.sit||{};if(!set.sit[k]){const q=set.mk(7,v);set.sit[k]=l?flipped(q):q;}return set.sit[k];}
const suds=(l,x0,y0)=>{for(const [x,y,w,h,c] of l){cx.fillStyle=c;cx.fillRect((x0+x)*PS,(y0+y)*PS,w*PS,h*PS);}};
/* nobody bathes or sleeps with a hat on */
const noHat=set=>set.nh=set.nh||set.mk(4,'d',1);
function sitDraw(set,s){const x=s.x,b=s.b,H=(SEATH[s.t]||[8,0])[0];
  if(s.k==='nap'){if(s.e)headPic(noHat(set),x,b-62,15);else drawNap(set,x,b);return;}
  if(s.k==='bath'){const Y=headPic(noHat(set),x,b-(s.e?46:28),17),rows=17;const f=Math.floor(time*2)%2,m=Math.round(x/PS),y=Y+rows;
    suds(s.e?[[-6,-2,12,3,'#eef8fc'],[-5,-3,4,1,'#ffffff'],[1-f,-3,4,1,'#ffffff'],[-6,1,12,1,'#c9e6f2'],[-4+f*2,2,2,2,'#ffffff'],[2,3-f,2,2,'#dff4fb']]:[[-11,-2,22,3,'#eef8fc'],[-9,-3,5,1,'#ffffff'],[-2-f,-3,5,1,'#ffffff'],[5,-3,4,1,'#ffffff'],[-12,0,24,1,'#c9e6f2'],[-10+f,-5,2,2,'#dff4fb'],[9-f,-4,2,2,'#ffffff']],m,y);return;}
  if(s.stool)putPose(posed('pstool',30,26,15,22,()=>{for(const q of [-8,8])box(cx,'#4a2d1c',q-2,-13,4,13);box(cx,'#2f1c12',-11,-16,22,4);box(cx,'#8a3b45',-11,-19,22,4);box(cx,'#b2545f',-11,-19,14,2);}),x,b+2);
  putSpr(sitPic(set,s.v,s.l),x,b+4-(s.v==='s'?H-2:H-4));}
/* only the head: the rest is under foam or cloth. Returns the row it starts at */
function headPic(img,x,b,rows){const X=Math.round(x/PS-img.width/2),Y=Math.round(b/PS)-rows;cx.drawImage(img,0,0,img.width,rows,X*PS,Y*PS,img.width*PS,rows*PS);return Y;}
/* lying in a hammock: seen from above, the head to the left */
function drawNap(set,x,b){const img=noHat(set);let a=img.nap;if(!a){a=img.nap=makeCanvas(img.height,img.width);const g=a.getContext('2d');g.translate(0,img.width);g.rotate(-Math.PI/2);g.drawImage(img,0,0);}const y=Math.round((b-34+Math.sin(time*1.6)*1.4)/PS);cx.drawImage(a,Math.round(x/PS-a.width/2)*PS,(y-Math.floor(a.height/2))*PS,a.width*PS,a.height*PS);}
/* a seat turned away hides you behind its back */
const sitY=s=>s.k==='nap'&&s.e?s.b-9.5:s.stool?s.b+2:s.v==='u'?s.b-9.5:s.b+(s.q||0)-(s.k==='sit'?5.5:5);
/* for friends: what you do, where, and which way you look */
const sitCode=()=>sitting()?[SITK.indexOf(P.sit.k),Math.round(P.sit.x),Math.round(P.sit.b),SITV.indexOf(P.sit.v),P.sit.l,P.sit.stool?1:0,P.sit.t,P.sit.e,P.sit.q||0]:0;
function sitParse(o,j){o.st=null;if(!Array.isArray(j)||!SITK[j[0]]||!SITV[j[3]])return;o.st={k:SITK[j[0]],x:num(j[1],0,9000,0),b:num(j[2],0,9000,0),v:SITV[j[3]],l:j[4]?1:0,stool:j[5]?1:0,e:j[7]?1:0,q:num(j[8],0,80,0),t:SEATH[j[6]]?j[6]:'bench'};if(Math.hypot(o.st.x-o.tx,o.st.b-o.ty)>140)o.st=null;}

/* ---------- fish behind glass ---------- */
const FISHCOL={sardine:['#9fc3d6','#5f8aa3'],snapper:['#ff6b5d','#c23c3c'],parrot:['#2ec4b6','#ff8fab'],moon:['#fff0b0','#e0b84a'],storm:['#8f7bff','#ffe066'],grouper:['#b98a4c','#7a5230'],flyfish:['#7fb8ff','#dff1ff'],needle:['#a8d8c0','#4f9a80'],dradu:['#ffd23f','#2fae66'],lobster:['#e2502f','#a8321e'],lionfish:['#c9543a','#fff0dc'],octopus:['#c07bd8','#8a4fa8'],mula:['#5d8fd6','#2f558f'],barra:['#c2ccd4','#6f7f8c']};
for(const k in FISH2)FISHCOL[k]=FISH2[k].c;
function tankDraw(p,t,x,y){const l=p.fi;if(!l)return;if(t==='wfish'){boardDraw(p,x,y);return;}const W0=t==='haqua'?[33,-60,24]:t==='tbowl'?[9,-14,4]:[28,-32,16];l.forEach((k,i)=>{const c=FISHCOL[k]||FISHCOL.sardine,s=0.35+i*0.09,u=(time*s+i*0.37)%2,r=u<1,a=(r?u:2-u)*2-1,X=x+a*(W0[0]-7),Y=y+W0[1]+((i*9)%W0[2])+Math.round(Math.sin(time*1.3+i*2))*PS;
const q=r?1:-1,x0=Math.round(X/PS),y0=Math.round(Y/PS),B=(a,b,w,h,f)=>{cx.fillStyle=f;cx.fillRect((q>0?x0+a:x0-a-w)*PS,(y0+b)*PS,w*PS,h*PS);};B(-1,-1,3,1,c[0]);B(-2,0,5,1,c[0]);B(-1,1,3,1,c[1]);B(-3,-1,1,3,c[1]);B(1,-1,1,1,'#2b2340');});}

/* ---------- the windows ---------- */
const TUNES={off:'Silence',home:'Rain on the Roof',day:'Sunfruit Shuffle',night:'Lantern Glow',fest:'Festival Street',xmas:'Bells and Palms',grotto:'Echoes Below'};
function openTune(p){openPanel('Music',b=>{note(b,'What plays in this house. Every house can have its own.');const S0=(k,n,sub)=>row(b,{icon:k==='off'?'🔇':'🎵',title:n,sub,btns:[{l:(p.tn||'')===k?'Playing':'Play',off:(p.tn||'')===k,f:()=>{if(k)p.tn=k;else delete p.tn;ROOMT.t=-9;musT=9;SFX.click();save();refresh();}}]});S0('','As always','The quiet evening song');for(const k in TUNES)S0(k,TUNES[k],'');if(!MUS.on||muted)note(b,'🔇 Your music is off in Settings.');},()=>openTune(p));}
let ROOMT={t:-9,v:undefined};
/* what a radio or gramophone in this house plays. undefined: nobody chose anything */
function roomTune(){if(PIA.open)return null;if(time-ROOMT.t<0.8&&time>=ROOMT.t&&ROOMT.s===scene&&ROOMT.h===VIN)return ROOMT.v;const p=scene==='house'?hPl().find(p=>p.tn&&USE[typeOf(p)]==='tune'):VIN?useList().find(o=>o.tn&&USE[o.t]==='tune'&&inTile(o.x,o.y)):null;ROOMT={t:time,s:scene,h:VIN,v:!p?undefined:p.tn==='off'?null:p.tn};return ROOMT.v;}
/* ---------- the piano ---------- */
const PIA={open:false,l:null,i:0,h:0,n:0},PKEYS=['C4','D4','E4','F4','G4','A4','B4','C5'];
const PSONG={ode:['Ode to Joy','E4 E4 F4 G4 G4 F4 E4 D4 C4 C4 D4 E4 E4:3 D4:1 D4:4 E4 E4 F4 G4 G4 F4 E4 D4 C4 C4 D4 E4 D4:3 C4:1 C4:4'],star:['Little Star','C4 C4 G4 G4 A4 A4 G4:4 F4 F4 E4 E4 D4 D4 C4:4 G4 G4 F4 F4 E4 E4 D4:4 C4 C4 G4 G4 A4 A4 G4:4 F4 F4 E4 E4 D4 D4 C4:4'],elise:['For Elise','E5:1 D#5:1 E5:1 D#5:1 E5:1 B4:1 D5:1 C5:1 A4:3 C4:1 E4:1 A4:1 B4:3 E4:1 G#4:1 B4:1 C5:3 E4:1 E5:1 D#5:1 E5:1 D#5:1 E5:1 B4:1 D5:1 C5:1 A4:3 C4:1 E4:1 A4:1 B4:3 E4:1 C5:1 B4:1 A4:4'],tide:['Song of the Tide','A4:1 C5:1 E5:3 D5:1 C5 A4 G4:1 A4:1 C5:4 E4:1 G4:1 A4:3 C5:1 B4 G4 E4:6 F4:1 A4:1 C5:3 B4:1 A4 F4 E4:1 G4:1 A4:4 D4:1 F4:1 E4 G#4 A4:6']};
function pianoKey(f,d){tone(f,d,'triangle',0.13);tone(f*2,d*0.5,'sine',0.035);tone(f*3,0.05,'sine',0.012);if(P.sit)emit(P.sit.x+rnd(-16,16),P.sit.b-66,1,['#ffe9a8','#ff8fab','#9bdcf5'],20,1,3,-40);}
function pianoStop(){clearTimeout(PIA.h);PIA.l=null;}
function pianoPlay(k){pianoStop();PIA.l=PSONG[k][1].split(' ').map(q=>q.split(':'));PIA.i=0;PIA.k=k;const step=()=>{if(!PIA.open||!PIA.l)return;const q=PIA.l[PIA.i++];if(!q){PIA.l=null;pianoDone();refresh();return;}const d=(+q[1]||2)*(k==='elise'?0.2:0.17);pianoKey(nf(q[0]),d*1.5);PIA.h=setTimeout(step,d*1000);};step();}
function pianoDone(){feelSet('insp');S.stats.piano=(S.stats.piano||0)+1;}
function openPiano(){if(!PIA.open){PIA.open=true;musT=9;}openPanel('Piano',b=>{b.appendChild(el('div','sh','Your own tune'));const g=el('div','pkeys');PKEYS.forEach((n,i)=>{const k=el('button','pkey',n[0]);k.onpointerdown=e=>{e.preventDefault();audio();pianoStop();pianoKey(nf(n),0.5);if(++PIA.n===16)pianoDone();};k.onclick=e=>{if(!e.detail)k.onpointerdown(e);};g.appendChild(k);});b.appendChild(g);b.appendChild(el('div','sh','Or one you know'));for(const k in PSONG){const on=PIA.l&&PIA.k===k;row(b,{icon:'🎹',title:PSONG[k][0],btns:[{l:on?'Stop':'Play',cls:on?'ghost':'',f:()=>{if(on)pianoStop();else pianoPlay(k);refresh();}}]});}note(b,`A whole tune, or sixteen notes of your own, leaves you <b>Inspired</b>: ${FEEL.insp.d.toLowerCase()} for six hours.`);},openPiano);}
function pianoOff(){if(!PIA.open)return;pianoStop();PIA.open=false;PIA.n=0;musT=9;}
/* ---------- books ---------- */
const PAGES=['"Aloe wants to be forgotten for a day. Then it grows."','"A fish that looks at you has already decided."','"The best stew is made by somebody who is not hungry yet."','"Measure the door before you build the bed."','"Whoever rings the bell below must also hear the answer."','"The tide takes nothing. It only borrows for a long time."','"Three flowers make a bee happy. Ten make honey."','"Old wood burns slowly. So do old friends."','"If the lantern moves, it is not a lantern."','"Write down where the chest is. Then hide the note."'];
/* a new page each day, and ten real minutes between two, or sleeping would turn the pages */
const readLeft=()=>S.fu.rt?Math.max(0,BOSSREST-Math.max(0,Date.now()-S.fu.rt)/1000):0;
function openRead(){openPanel('Books',b=>{note(b,`You open a book somewhere in the middle.<br><i>${PAGES[(S.day*7+S.level)%PAGES.length]}</i>`);b.appendChild(el('div','sh','What do you want to read about?'));const rest=readLeft(),done=S.fu.r===S.day||rest>0;for(const k in LIFE){if(k==='build')continue;const n=10+Math.min(10,lifeLv(k))*3;row(b,{icon:LIFE[k].e,title:LIFE[k].n,sub:done?'':`+${n} experience`,btns:[{l:'Read',off:done,f:()=>{S.fu.r=S.day;S.fu.rt=Date.now();lifeXP(k,n);SFX.magic();toast(`${LIFE[k].e} You learned something about ${LIFE[k].n.toLowerCase()}.`);save();refresh();}}]});}if(done)note(b,S.fu.r===S.day?'You read enough for today. Tomorrow there is a new page.':`Your eyes need a rest. You can read again in ${clock(rest)}.`);const r=el('div','actions'),j=el('button','btn ghost','📖 My journal');j.onclick=()=>{SFX.click();openJournal();};r.appendChild(j);b.appendChild(r);},openRead);}
/* ---------- television and clock ---------- */
function openTv(){openPanel('Television',b=>{const w=forecast(),f=festIn1();row(b,{icon:w?'🌧️':'☀️',title:'The weather tomorrow',sub:w?'Rain. Nobody has to water anything, and the stormfish bites.':'Sunny and warm, with wind from the east.'});if(f)row(b,{icon:'🎉',title:f,sub:'On the big square, from the morning on.'});
    const k=['warden','serpent','mother','keeper','titan'].find(k=>!(S.mem[k]&&S.mem[k].wins)),n=k&&BOSSLINES[k]?BOSSLINES[k].name:'';if(k&&n)row(b,{icon:'📺',title:`Down There: ${n}`,sub:k==='titan'?'Fists up: get out of the circle. Chest open: get into it.':`Weak to ${elTag(WEAK[k][0])} and ${elTag(WEAK[k][2])}. ${OPENINGS[k]||''}`});else row(b,{icon:'📺',title:'Down There',sub:'Tonight a repeat. You have already beaten everybody in it.'});const l=Object.keys(CROPS).filter(c=>inSea(c,ownSea())&&CROPS[c].sea);if(l.length)row(b,{icon:'🌱',title:'In the Garden',sub:`This season: ${l.map(c=>ITEMS[c].n.toLowerCase()).join(', ')}.`});});}
const festIn1=()=>{const n=FESTDAY-seaDay();return n===1?`Tomorrow: ${FESTS[ownSea()].n}`:n===0?`Today: ${FESTS[ownSea()].n}`:'';};
function clockSay(t){tone(t==='hclock'?262:523,0.5,'sine',0.06);tone(t==='hclock'?196:392,0.7,'sine',0.05,0,0.5);const m=S.no2?1800-S.min:LATE-S.min,r=Math.round(m/DAYRATE/60);toast(`🕰️ It is ${fmtTime(S.min)}. ${S.no2?'The sun comes up':'At 2am you fall asleep, that is'} in about ${Math.max(1,r)} real minute${r>1?'s':''}.`);}
/* ---------- aquarium: any fish you ever caught can live here. It costs none, so none can get lost ---------- */
function openTank(p,max){openPanel('Aquarium',b=>{const l=p.fi||[],K=Object.keys(FISH).filter(k=>S.found[k]);note(b,`${l.length} of ${max} fish. You keep the fish in your bag, one like it moves in here.`);if(!K.length)note(b,'Catch a fish first, at the pier or in the Grotto.');for(const k of K){const n=l.filter(q=>q===k).length;row(b,{icon:FISH[k].e,title:FISH[k].n+(n?` <small>×${n}</small>`:''),btns:[...(n?[{l:'Take out',cls:'ghost',f:()=>{const i=l.indexOf(k);l.splice(i,1);if(l.length)p.fi=l;else delete p.fi;SFX.drip();save();refresh();}}]:[]),{l:'Put in',off:l.length>=max,f:()=>{p.fi=[...l,k];SFX.water();save();refresh();}}]});}},()=>openTank(p,max));}
