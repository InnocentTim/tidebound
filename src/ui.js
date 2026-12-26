/* ================= UI: HUD, input, menus, loop ================= */
const $=s=>document.querySelector(s);
function el(tag,cls,html){const e=document.createElement(tag);if(cls)e.className=cls;if(html!==undefined)e.innerHTML=html;return e;}

/* ---------- canvas HUD ---------- */
/* while a boss is up, its words stand in a strip under its bar and other news waits */
const bossUp=()=>scene==='dungeon'&&!!D&&!!D.boss&&D.boss.alive&&!D.bossIntro&&!dead;let BWAIT=[];
function bossTalk(){if(scene!=='dungeon'||!D||!D.boss||!D.boss.speech||dead)return;const b=D.boss,s=b.speech.s,L=land(),x0=L?HUDR.w+22:0,bw=L?Math.min(300,W-x0-topW()-14):Math.min(330,W-40),x=L?x0+(W-x0-topW()-bw)/2:(W-bw)/2,y=(L?7:92)+(bossUp()?41:-14);cx.font='700 12.5px system-ui';const l=[];let c='';for(const w of s.split(' ')){const t=c?c+' '+w:w;if(cx.measureText(t).width>bw&&c){l.push(c);c=w;}else c=t;}l.push(c);
  const h=l.length*15+8;cx.globalAlpha=Math.min(1,b.speech.t*3)*0.92;rrg(cx,x-10,y,bw+20,h,5);cx.fillStyle='rgba(26,12,34,0.9)';cx.fill();cx.fillStyle=b.kind==='serpent'?'#4cc9f0':b.kind==='mother'?'#ffd166':b.kind==='keeper'?'#59e0c8':'#c77dff';cx.fillRect(x-10,y+3,3,h-6);l.forEach((t,i)=>label(t,x+bw/2,y+15+i*15,12.5,'#fff3d6','center',700));cx.globalAlpha=1;}
function bubble(x,y,text,border){
  cx.font='700 14px system-ui';const words=text.split(' '),lines=[];let cur='';
  for(const w of words){const t=cur?cur+' '+w:w;if(cx.measureText(t).width>220&&cur){lines.push(cur);cur=w;}else cur=t;}lines.push(cur);
  const lh=18,w=Math.min(250,Math.max(...lines.map(l=>cx.measureText(l).width))+26),h=lines.length*lh+14;x=clamp(x,w/2+8,W-w/2-(land()?238:8));const by=clamp(y-h-16,land()?82:150,H-h-10);
  cx.save();cx.shadowBlur=16;cx.shadowColor='rgba(157,78,221,0.6)';rrg(cx,x-w/2,by,w,h,12);cx.fillStyle='rgba(255,255,255,0.97)';cx.fill();cx.restore();
  rrg(cx,x-w/2,by,w,h,12);cx.strokeStyle=border||'#9d4edd';cx.lineWidth=2;cx.stroke();cx.fillStyle='#2b0a4a';cx.textAlign='center';lines.forEach((l,i)=>cx.fillText(l,x,by+18+i*lh));
}
function drawIcon(ic,x,y,r,col){cx.strokeStyle=col;cx.fillStyle=col;cx.lineWidth=3;cx.lineCap='round';
  if(ic==='slash'){cx.beginPath();cx.arc(x-r*0.1,y+r*0.15,r*0.42,-2.4,-0.3);cx.stroke();cx.beginPath();cx.moveTo(x-r*0.3,y+r*0.25);cx.lineTo(x+r*0.3,y-r*0.35);cx.stroke();}
  if(ic==='dash'){for(const o of [-0.22,0.12]){cx.beginPath();cx.moveTo(x+o*r-r*0.12,y-r*0.28);cx.lineTo(x+o*r+r*0.14,y);cx.lineTo(x+o*r-r*0.12,y+r*0.28);cx.stroke();}}
  const L=(...p)=>{cx.beginPath();cx.moveTo(x+p[0]*r,y+p[1]*r);for(let i=2;i<p.length;i+=2)cx.lineTo(x+p[i]*r,y+p[i+1]*r);cx.stroke();},A=(ax,ay,rr,a,b)=>{cx.beginPath();cx.arc(x+ax*r,y+ay*r,rr*r,a,b);cx.stroke();};
  if(ic==='arrow'){L(-0.38,0.38,0.34,-0.34);L(0.06,-0.36,0.36,-0.36,0.36,-0.06);L(-0.4,0.16,-0.18,0.18,-0.16,0.4);}
  if(ic==='volley'){for(const o of [-0.26,0,0.26]){L(-0.3+o,0.34,-0.05+o*1.5,-0.32);L(-0.16+o*1.5,-0.2,-0.05+o*1.5,-0.36,0.08+o*1.5,-0.2);}}
  if(ic==='whirl'){A(0,0,0.4,0.3,2.6);A(0,0,0.4,3.4,5.7);A(0,0,0.18,0,4);}
  if(ic==='bolt'){circle(x,y,r*0.18,col);for(let k=0;k<8;k++){const a=k*Math.PI/4;L(Math.cos(a)*0.28,Math.sin(a)*0.28,Math.cos(a)*(k%2?0.36:0.46),Math.sin(a)*(k%2?0.36:0.46));}}
  if(ic==='orb'){A(0,0,0.36,0,7);A(-0.05,-0.05,0.2,3.3,4.9);circle(x+r*0.14,y+r*0.12,r*0.07,col);}
  if(ic==='blink'){L(-0.42,0.1,-0.3,0.1);L(-0.18,0.1,-0.06,0.1);L(0.2,-0.38,0.28,-0.08,0.5,0,0.28,0.08,0.2,0.38,0.12,0.08,-0.08,0,0.12,-0.08,0.2,-0.38);}
  if(ic==='eat'){cx.beginPath();cx.arc(x,y-r*0.05,r*0.4,0,Math.PI);cx.fill();cx.fillRect(x-r*0.45,y-r*0.08,r*0.9,3);}
}
/* a phone held sideways: status top left, map and menus on top, all action buttons around the right thumb */
const land=()=>W>H*1.15&&H<600,globalScene=()=>scene;
function arc(x,y,r,deg){const a=deg*Math.PI/180;return{x:x+Math.cos(a)*r,y:y-Math.sin(a)*r};}
const ICS=new Set(['slash','whirl','dash','bolt','orb','blink','arrow','volley']);
function skBtn(id,x,y,r){const s=slotSkill(id),q=SKILLS[s];if(!q)return{id,x,y,r,l:skillPts()>0?'Learn':'Free',col:'#ffd166',emo:skillPts()>0?'⭐':'📖'};const b={id,x,y,r,l:q.l||q.n.split(' ').pop(),col:q.col};if(ICS.has(s))b.ic=s;else b.emo=q.e;return b;}
function buttons(){let l=rawButtons();const f=UIP.merge&&!ARR&&quickFood(),e=f&&l.find(b=>b.id==='eat');if(e){delete e.ic;e.emo=ITEMS[f]?ITEMS[f].e:MEALS[f].e;e.l='Eat ×'+inBag(f);}return layButtons(l.filter(useful));}
/* a button shows once it can do something: the swap with a second setup, a skill button with a skill or a point to learn one */
const twoSets=()=>{const L=gearSets(),k=i=>[...(L.sets[i]||[]),...((L.gear||[])[i]||(L.gear||[])[L.on]||[])].join();return L.on===1||k(0)!==k(1);};
const useful=b=>!!ARR||(b.id==='swap'?twoSets():!['sec','mob','spell'].includes(b.id)||!!slotSkill(b.id)||(skillPts()>0&&!fighting));
/* text that stays inside a round button */
const fitSize=(s,sz,w)=>{cx.font=`800 ${sz}px system-ui,sans-serif`;const m=cx.measureText(s).width;return m>w?Math.max(6.5,sz*w/m):sz;};
const swapBtn=(p,r)=>({id:'swap',x:p.x,y:p.y,r,l:loadout().on?'Set B':'Set A',col:ELS[weaponEl()]?ELS[weaponEl()].col:'#ffffff',emo:'⇄',cdm:1.5,cdn:Math.max(0,swapCd-time)});
function rawButtons(){
  if(buildMode||!started||dead||FISHING||EYE||INTRO)return[];const scene=ARR?'dungeon':globalScene();const s=Math.min(W,H),R=Math.max(30,s*0.085),bx=W-R*1.4,by=H-R*1.5-barLift();
  if(handOn())return handButtons();if(land())return landButtons();
  if(scene==='dungeon'){const B=(id,x,y,r)=>skBtn(id,x,y,r);
    return[B('prim',bx,by,R),B('sec',bx-R*2.3,by+R*0.25,R*0.82),B('mob',bx-R*0.55,by-R*2.25,R*0.82),B('spell',bx-R*2.75,by-R*1.95,R*0.82),
    {id:'act',x:bx-R*4.45,y:by+R*0.3,r:R*0.75,l:'Act',col:'#ffffff'},swapBtn({x:bx-R*2.6,y:by-R*3.75},R*0.62),{id:'eat',x:W-R*0.9,y:by-R*3.75,r:R*0.62,l:'Eat',col:'#f4a261',ic:'eat'},...bombBtn({x:bx-R*4.5,y:by-R*1.55},R*0.62)];}
  const b=[{id:'act',x:bx-R*0.1,y:by-R*0.1,r:R*1.05,l:'Act',col:'#ffffff'},{id:'eat',x:bx-R*2.5,y:by+R*0.2,r:R*0.66,l:'Eat',col:'#f4a261',ic:'eat'}];
  if(scene==='island'){if(canBuild())b.push({id:'build',x:bx+R*0.35,y:by-R*2.05,r:R*0.66,l:'Build',col:'#ffd166',emo:'🔨'});if(nearFarm()){const sd=selSeed();b.push({id:'seed',x:bx-R*1.45,y:by-R*1.75,r:R*0.68,l:sd?`${avail('seed_'+sd)} left`:'Seeds',col:'#b5e48c',emo:sd?ICO['seed_'+sd]:'🌱'});}}
  if(scene==='island')b.push(...bombBtn({x:bx-R*2.95,y:by-R*1.75},R*0.62));if(scene==='island')b.push(...iskButtons(i=>({x:W-R*0.95,y:by-R*(3.6+i*1.5)}),R*0.62));
  return b;
}
function landButtons(){const scene=ARR?'dungeon':globalScene();const R=clamp(H*0.098,33,46),X=W-R*1.75,Y=H-R*1.7,at=(d,g)=>arc(X,Y,R*d,g);
  if(scene==='dungeon'){const B=(id,p,r)=>skBtn(id,p.x,p.y,r);
    return[B('prim',{x:X,y:Y},R*1.18),B('sec',at(2.35,172),R*0.86),B('spell',at(2.4,128),R*0.86),B('mob',at(2.4,84),R*0.86),{id:'act',...at(4.25,176),r:R*0.8,l:'Act',col:'#ffffff'},swapBtn(at(4.0,113),R*0.66),{id:'eat',...at(4.15,146),r:R*0.66,l:'Eat',col:'#f4a261',ic:'eat'},...bombBtn(at(4.05,84),R*0.66)];}
  const b=[{id:'act',x:X,y:Y,r:R*1.18,l:'Act',col:'#ffffff'},{id:'eat',...at(2.3,172),r:R*0.74,l:'Eat',col:'#f4a261',ic:'eat'}];
  if(scene==='island')b.push(...bombBtn(at(3.95,140),R*0.64));if(scene==='island'){if(canBuild())b.push({id:'build',...at(2.3,84),r:R*0.74,l:'Build',col:'#ffd166',emo:'🔨'});const sd=nearFarm()&&selSeed();if(nearFarm())b.push({id:'seed',...at(2.35,128),r:R*0.74,l:sd?`${avail('seed_'+sd)} left`:'Seeds',col:'#b5e48c',emo:sd?ICO['seed_'+sd]:'🌱'});b.push(...iskButtons(i=>at(3.95,88+i*24),R*0.64));}
  return b;}
const canBuild=()=>HM===S&&true;
function nearFarm(){return scene==='island'&&PLOT_POS.some(q=>Math.abs(q.x-P.x)<90&&Math.abs(q.y-P.y)<90);}
function btnAt(x,y){for(const b of buttons())if(Math.hypot(x-b.x,y-b.y)<b.r+6)return b;return null;}
function drawHUD(dn){if(!started){drawStart();drawToast();return;}
  if(EYE){drawFishing();if(Math.sin(time*2)>-0.4)olabel(EYE===2?'Tap to go back in':'Tap to come back down',W/2,H-12,12,'#ffffff','rgba(0,0,0,0.6)');if(started){cx.globalAlpha=1;return;}}
  /* status bar: level and experience in a ring, health and energy with numbers, one short line. Nothing else */
  const hk=UIP.hud*(land()?1:1.05),barW=land()?132:Math.min(132,(W-topW()-60)/hk-44),hw=44+barW,hh=60,hp=layAt('hud'),hx=hp?clamp(hp.x,4,W-hw*hk-4):6,hy=hp?clamp(hp.y,4,H-hh*hk-4):6;Object.assign(HUDR,{x:hx,y:hy,w:hw*hk,h:hh*hk});
  /* while a plan waits for green or red, its bar stands where this panel is */
  if(!(buildMode&&PBAR&&PSIDE==='top')){cx.save();cx.translate(hx,hy);cx.scale(hk,hk);
  woodRect(16,-1,hw-14,38,'#4a2812',8);stud(hw-5.5,18,1.8);
  const bar=(y,v,max,a,b2,ic)=>{rrg(cx,37,y-1,barW+1,14.5,4);cx.fillStyle='#1d0e05';cx.fill();const q=clamp(v/max,0,1);if(q>0.01){const g=cx.createLinearGradient(38,0,38+barW,0);g.addColorStop(0,a);g.addColorStop(1,b2);rrg(cx,38,y,Math.max(6,(barW-1)*q),12.5,3);cx.fillStyle=g;cx.fill();rrg(cx,39,y+1,Math.max(4,(barW-1)*q-2),3.4,1.5);cx.fillStyle='rgba(255,255,255,0.38)';cx.fill();}olabel(`${ic} ${Math.max(0,Math.ceil(v-0.001))}/${max}`,38+barW/2,y+10.5,11,'#fff','rgba(0,0,0,0.65)');};
  bar(4.5,P.hp,maxHp(),'#d92f59','#ff6b8b','❤');bar(19.8,Math.floor(P.en),maxEn(),'#1f7fc4','#3fb0dd','⚡');
  circle(18,18,19,'#2a1508');circle(18,18,17.5,'#a9693a');circle(18,16.5,16,'#c98a4c');circle(18,18,15,'#3a1f0d');cx.lineWidth=3.4;cx.strokeStyle='rgba(255,255,255,0.14)';cx.beginPath();cx.arc(18,18,12.6,0,7);cx.stroke();cx.strokeStyle='#ffd166';cx.beginPath();cx.arc(18,18,12.6,-Math.PI/2,-Math.PI/2+Math.PI*2*clamp(S.xp/xpNeed(S.level),0,1));cx.stroke();label(String(S.level),18,23,14,'#fff6d8','center',900);
  let info;if(scene==='dungeon'&&D){const n=leftN();info=`${flName(D.floor)} · ${fmtTime(S.min)}`+(D.boss&&D.boss.alive?'':D.cleared?noDown(D.floor)?'':' · 🌀 way down open':` · 👾 ${n} to go`);}else info=`💰${S.gold} · ${SEAS[seaNow()].e}${seaDay()} · ${fmtTime(S.min)} ${S.min>=1500&&!S.no2?'🥱':S.rain?'🌧️':dn.isNight?'🌙':'☀️'}${scene==='house'?` · 🏠${comfort()}`:''}`;
  if(P.buff)info+=` · ✨${Math.ceil(P.buff.t)}s`;info+=potInfo()+feelInfo();{cx.font='800 10.5px system-ui';const w=cx.measureText(info).width+18;woodRect(4,40,w,19,'#f6e2b3',5);label(info,13,53.4,10.5,'#4a2c14','left',800);}
  cx.restore();}const chh=hh*hk;
  if(started&&!dead&&!ARR&&!INTRO)drawTracker(HUDR.y+chh+4,HUDR.x+2);
  if(scene==='dungeon'&&D&&D.boss&&D.boss.alive&&!D.bossIntro){const b=D.boss,L=land(),bx0=L?HUDR.w+22:0,bw=L?Math.min(300,W-bx0-topW()-14):Math.min(330,W-40),bx=L?bx0+(W-bx0-topW()-bw)/2:(W-bw)/2,by=L?7:92,col=b.kind==='serpent'?'#90e0ef':b.kind==='mother'?'#ffe066':b.kind==='keeper'?'#8ff0dc':'#e0aaff';
    woodRect(bx-10,by-(L?6:21),bw+20,L?43:58,'rgba(26,12,34,0.94)',9);for(const q of [bx-6,bx+bw+6])for(const z of [by-(L?2:17),by+33])stud(q,z,1.8);
    rrg(cx,bx,by,bw,12,6);cx.fillStyle='rgba(0,0,0,0.6)';cx.fill();const g=cx.createLinearGradient(bx,0,bx+bw,0);g.addColorStop(0,b.kind==='serpent'?'#0077b6':b.kind==='mother'?'#b5651d':b.kind==='keeper'?'#2f7a68':'#7b2cbf');g.addColorStop(1,b.enraged?'#ff5d73':col);rrg(cx,bx,by,bw*clamp(b.hp/b.max,0,1),12,6);cx.fillStyle=g;cx.fill();
    {const q=b.kind==='titan'?1-b.shp:clamp((b.brk||0)/(b.max*0.15),0,1);rrg(cx,bx,by+12.5,bw,4.5,2);cx.fillStyle='rgba(0,0,0,0.55)';cx.fill();const left=b.stag>0?clamp(b.stag/(b.kind==='titan'?TIT.open:3.8),0,1):1-q;if(left>0){rrg(cx,bx,by+12.5,Math.max(3,bw*left),4.5,2);cx.fillStyle=b.stag>0?(Math.sin(time*20)>0?'#ffffff':'#ff8fab'):'#ffd166';cx.fill();}cx.fillStyle='rgba(0,0,0,0.55)';for(const f of [1/3,2/3])cx.fillRect(bx+bw*f-1,by,2,12);}
    /* the name it has earned with you stands in the bar. Sideways the bar is slim and the name lies on it, so the boss itself stays in view */
    {const t=bossTitle(b),n=BOSSLINES[b.kind].name,at=S.mem[b.kind].attempts,z=L?9.5:11;cx.font=`800 ${z}px system-ui`;const s=[`${n}${t?', '+t:''}  ·  attempt ${at}`,`${n}${t?', '+t:''}`,n].map(q=>q.toUpperCase()),l=s.find(q=>cx.measureText(q).width<bw-14)||s[2];olabel(l,bx+bw/2,L?by+9.6:by-6,z,L?'#fff6e0':col);}
    let chipX=bx;cx.font='800 10px system-ui';const chip=(t,c)=>{const w=cx.measureText(t).width+14;rrg(cx,chipX,by+18,w,16,8);cx.fillStyle='rgba(255,255,255,0.08)';cx.fill();cx.strokeStyle=c;cx.lineWidth=1.5;cx.stroke();label(t,chipX+w/2,by+29.5,10,c,'center',800);chipX+=w+6;};
    chip(b.stag>0?'OPEN! HIT IT NOW':b.kind==='titan'?(b.heal?'HEALING! ':'')+(shNow(b)?`${reactTag(shNow(b)).toUpperCase()} BREAKS IT (${ELS[REACT[shNow(b)].a].e}+${ELS[REACT[shNow(b)].b].e})`:'...'):knowsR(b.kind)?`${reactTag(WEAKR[b.kind]).toUpperCase()} ${ELS[REACT[WEAKR[b.kind]].a].e}${ELS[REACT[WEAKR[b.kind]].b].e} OR ${reactTag(WEAKR2[b.kind]).toUpperCase()} ${ELS[REACT[WEAKR2[b.kind]].a].e}${ELS[REACT[WEAKR2[b.kind]].b].e}`:'GUARD: TRY A REACTION','#ffd166');if(b.learned.length){const l=b.learned.map(s=>(SK[s].l||SK[s].n).toUpperCase()),f=q=>'KNOWS '+q.join(', ');chip(cx.measureText(f(l)).width+14<=bx+bw-chipX?f(l):f(l.slice(0,1)),SK[b.learned[0]].col);}if(S.mem[b.kind].feared&&SK[S.mem[b.kind].feared]&&chipX<bx+bw-90)chip('FEARS '+(SK[S.mem[b.kind].feared].l||SK[S.mem[b.kind].feared].n).toUpperCase(),'#ffffff');}
  bossTalk();
  drawChain(HUDR.x+6,HUDR.y+chh+(started&&!fighting?34:16));drawDg(HUDR.x+6,HUDR.y+chh+(CHAIN.n>1&&time<CHAIN.t?58:36));if(!fighting)drawMinimap();drawPings();drawParty(HUDR.x+2,!land()&&fighting?136:HUDR.y+chh+6);
  drawToast();
  if(!banner&&BWAIT.length&&!bossUp())banner=BWAIT.shift();
  if(banner&&!(bossUp()&&D.boss.speech)){const k=banner.t,a=Math.min(1,k*2,(2.8-k)*4),sc=1+Math.max(0,(k-2.5))*1.5;cx.globalAlpha=clamp(a,0,1);const bh=land()?(fighting?92:58):H*0.22;olabel(banner.s,W/2,bh,Math.min(land()?18:27,W*0.07)*sc*(banner.z||1),banner.col,'#10002b');olabel(banner.sub,W/2,bh+(banner.z>1?22:16),11.5,'#fff','rgba(0,0,0,0.6)');cx.globalAlpha=1;}
  if(joy.id!==null){circle(joy.ox,joy.oy,55,'rgba(255,255,255,0.10)');cx.strokeStyle='rgba(255,255,255,0.25)';cx.lineWidth=2;cx.beginPath();cx.arc(joy.ox,joy.oy,55,0,7);cx.stroke();circle(joy.ox+joy.dx*55,joy.oy+joy.dy*55,24,'rgba(255,255,255,0.4)');}
  else if(started&&!INTRO&&!buildMode&&!dead&&!UIP.moved&&!PAD.on&&!FISHING){const jx=land()?88:80,jy=land()?H-86:H-92-barLift();circle(jx,jy,46,'rgba(255,255,255,0.06)');label('drag to move',jx,jy+4,11,'rgba(255,255,255,0.45)');}
  if(ARR)drawArrange();
  const act=getAct();cx.globalAlpha=1;const BS=buttons();drawBar(BS);
  for(const b of BS){const A0=UIP.see;cx.globalAlpha=A0;const sk=['prim','sec','mob','spell'].includes(b.id)?slotSkill(b.id):null;const cdMax=sk?skillCd(sk):b.cdm||0,cd=sk?(P.cd[sk]||0):b.cdn||0,poor=!!sk&&P.en<skillCost(sk),dim=b.off||(b.id==='act'&&!act)||(b.id==='spell'&&!sk&&!skillPts())||poor;
    drawDisc(b.x,b.y,b.r,b.col,dim);
    if(cdMax&&cd>0){cx.beginPath();cx.moveTo(b.x,b.y);cx.arc(b.x,b.y,b.r-4,-Math.PI/2,-Math.PI/2+Math.PI*2*(cd/cdMax));cx.fillStyle='rgba(0,0,0,0.55)';cx.fill();}
    if(b.emo){cx.globalAlpha=dim?0.45*A0:A0;label(b.emo,b.x,b.y+2,Math.round(b.r*0.75),'#fff');label(b.l,b.x,b.y+b.r*0.66,fitSize(b.l,9,b.r*1.36),b.col,'center',800);cx.globalAlpha=1;}
    else if(b.ic){cx.globalAlpha=poor?0.45*A0:A0;drawIcon(b.ic,b.x,b.y-b.r*0.12,b.r,b.col);label(b.l,b.x,b.y+b.r*0.62,fitSize(b.l,10,b.r*1.42),b.col,'center',800);cx.globalAlpha=1;}
    else{const t=act?act.l:b.l,sz=t.length>9?10:t.length>7?11:13;if(t.length>9&&t.includes(' ')){const ws=t.split(' '),h=Math.ceil(ws.length/2);label(ws.slice(0,h).join(' '),b.x,b.y-2,sz,dim?'rgba(255,255,255,0.4)':b.col,'center',800);label(ws.slice(h).join(' '),b.x,b.y+11,sz,b.col,'center',800);}
      else label(t,b.x,b.y+4,sz,dim?'rgba(255,255,255,0.4)':b.col,'center',800);}}
  cx.globalAlpha=1;drawStick();drawFishing();drawPad();if(!paused)guideHud(BS);
  if(sleepFade>0){cx.fillStyle=`rgba(5,5,20,${Math.min(1,sleepFade)})`;cx.fillRect(0,0,W,H);if(sleepFade>0.6)olabel('Z z z',W/2,H/2,28,'#cdb4db');}
}
/* behind the welcome screen: the island itself, a little darker at the edges */
function drawStart(){const g=cx.createLinearGradient(0,0,0,H);g.addColorStop(0,'rgba(6,22,48,0.5)');g.addColorStop(0.4,'rgba(6,22,48,0.06)');g.addColorStop(1,'rgba(6,16,40,0.55)');cx.fillStyle=g;cx.fillRect(0,0,W,H);}

/* ---------- input ---------- */
const keys=new Set(),joy={id:null,ox:0,oy:0,dx:0,dy:0};
function startGame(){if(started)return;started=true;hbPush();helloHide();onFirstTap();audio();SFX.click();goIsland(homePoint());giveBoard();festTable();
  if(S.migrated){delete S.migrated;setTimeout(()=>toast('The Grotto Warden still remembers your old fights...'),1500);}
  buildPlayerSprites();if(!S.cls||S.made===0)setTimeout(()=>openCharacter(true),400);else if(S.newIsles)setTimeout(openNewIsles,500);else if(S.whats||S.news13||S.new14||S.new15||S.new16||S.new17||S.new18||S.new19||S.new20||S.new21||S.new46||S.new45||S.new44||S.new43||S.new42||S.new41||S.new40||S.new39||S.new38||S.new37||S.new36||S.new35||S.new34||S.new33||S.new32||S.new31||S.new30||S.new29||S.new28||S.new27||S.new26||S.new25||S.new24||S.new23||S.new22)setTimeout(openWhats,500);else if(!S.stats.planted&&!S.trk)setTimeout(()=>scene==='island'&&toast('Your farm is the fenced field. Tap Act there to plant. The board by the market has orders.'),600);updateTopbar();}
function endEye(){EYE=0;updateTopbar();}
function press(id){audio();if(EYE){endEye();return;}if(!started){helloGo();return;}if(paused||dead)return;
  if(id==='act'){const a=getAct();if(a){a.f();if(a.hand)return;if(a.farm)farmHoldStart(a.farm);else if(TOOLHOLD||a.spin)toolTick.on=true;}}else if(id==='eat')eatBtn();else if(id==='bomb')bombGo();else if(id==='seed')openSeedPicker();else if(id==='swap')swapSet();else if(id==='ilook')lookOut();else if(id==='build')startGarden();else if(id.startsWith('h:'))handBtn(id.slice(2));else if(id[0]==='i')useIsk(id);else useSkill(id);}
addEventListener('keydown',e=>{if(e.target&&(e.target.tagName==='TEXTAREA'||e.target.tagName==='INPUT'))return;if(padKey(e,true))return;audio();const k=e.key.toLowerCase();if(menuKey(e,k))return;keys.add(k);if(e.repeat)return;
  if(!started){if(k==='enter'||k===' '||k==='e')helloGo();return;}if(FISHING&&k==='escape'){fishStop();return;}if(FISHING&&(k===' '||k==='e')){fishPress(true);return;}if(!paused&&pendN()){if(k==='enter'){e.preventDefault();planGo();return;}if(k==='escape'){planNo();return;}}if(!paused&&handOn()&&handKey(k))return;if(!paused&&buildMode){if(ARW[k])e.preventDefault();if(buildKey(k,e))return;}if(k==='escape'){closePanel();if(buildMode){if(scene==='island'&&(gPick||gTool==='area')&&!HOLDIN){gPick=null;selClear();gTool='pan';renderGarden();}else endBuild();}return;}if(paused)return;if(k==='+'||k==='='||k==='-'){zoomStep(k==='-'?-1:1);return;}
  const map={e:'act',' ':'act',enter:'act',j:'prim',k:'mob',l:'sec',q:'eat',f:'spell',x:'swap',g:'bomb'};if(map[k])press(map[k]);else if(k==='b')openBag();else if(k==='/'){e.preventDefault();openFind('');}else if(k==='v')VIN?lookOut():0;else if(k>='1'&&k<='8')barPick(BAR.l[+k-1]);else if(k==='m'){muted=!muted;store.set('tb_mute',muted);}});
addEventListener('keyup',e=>{if(padKey(e,false))return;const k=e.key.toLowerCase();keys.delete(k);if(FISHING&&(k===' '||k==='e'))fishPress(false);});
/* arrows and Enter work in every menu, for keyboards and for controllers that act like one */
const ARW={arrowup:'up',arrowdown:'down',arrowleft:'left',arrowright:'right'};
function menuKey(e,k){const box=padBoxAll();if(!box||PAD.cap)return false;if(PAD.gp&&time-PAD.inT<0.25&&(ARW[k]||k==='enter'))return true;if(ARW[k]){e.preventDefault();padKeep(box);padNav(ARW[k],box);return true;}if(k==='enter'&&PAD.f&&PAD.f.isConnected&&!e.repeat){e.preventDefault();padClick();return true;}return false;}
function screenToWorld(sx,sy){return{x:(sx-shX)/zoom+camX,y:(sy-shY)/zoom+camY};}
function tileAt(sx,sy){const w=screenToWorld(sx,sy);return{x:Math.floor(w.x/T),y:Math.floor(w.y/T)-2};}
function furnAt(tx,ty){let rugHit=null;for(let i=S.placed.length-1;i>=0;i--){const p=S.placed[i],f=FURN[p.t],e=fdim(p.t,p.r);if(tx>=p.x&&tx<p.x+e.w&&ty>=p.y&&ty<p.y+e.h){if(!fLay(f))return p;if(!rugHit||FURN[rugHit.t].flo&&f.rug)rugHit=p;}}return rugHit;}
let buildTouch=null;
cv.addEventListener('touchstart',e=>{e.preventDefault();audio();if(!started){if(plNow())helloGo();return;}
  if(EYE){endEye();return;}
  if(ARR){arrDown(e.changedTouches[0].clientX,e.changedTouches[0].clientY);return;}
  if(FISHING){const t=e.changedTouches[0];fishPress(true,t.clientX,t.clientY);return;}
  if(buildMode){for(const t of e.changedTouches){if(stickDown(t))continue;const f=buildFingers(e);if(scene==='island'){if(f.length>1)gTwo(f[0].clientX,f[0].clientY,f[1].clientX,f[1].clientY);else gDown(t.clientX,t.clientY);}else buildDown(t.clientX,t.clientY);}return;}
  for(const t of e.changedTouches){const x=t.clientX,y=t.clientY,b=btnAt(x,y);if(e.touches.length>1)holdEnd();else if(!b&&!handOn())holdStart(t.identifier,x,y);if(b){HELD[t.identifier]=b.id;press(b.id);continue;}if(mapTap(x,y)||barTap(x,y,t.identifier)){holdEnd();continue;}if(inTracker(x,y)){trackGo(y);return;}if(handDown(t.identifier,x,y))continue;if(x<W*0.6&&joy.id===null){if(!UIP.moved){UIP.moved=1;saveUI();}joy.id=t.identifier;joy.ox=x;joy.oy=y;joy.dx=0;joy.dy=0;}}},{passive:false});
cv.addEventListener('touchmove',e=>{e.preventDefault();if(ARR){arrMove(e.touches[0].clientX,e.touches[0].clientY);return;}if(buildMode){for(const q of e.changedTouches)if(q.identifier===BST.id)stickMove(q);const [t,u]=buildFingers(e);if(!t)return;scene==='island'?u&&gTouch&&gTouch.two?gPinch(t.clientX,t.clientY,u.clientX,u.clientY):gMove(t.clientX,t.clientY):buildMove(t.clientX,t.clientY);return;}
  for(const t of e.changedTouches){holdMove(t.identifier,t.clientX,t.clientY);handMove(t.identifier,t.clientX,t.clientY);}
  for(const t of e.changedTouches)if(t.identifier===joy.id){let dx=t.clientX-joy.ox,dy=t.clientY-joy.oy;const m=Math.hypot(dx,dy),R=55;if(m>R){dx=dx/m*R;dy=dy/m*R;}joy.dx=dx/R;joy.dy=dy/R;}},{passive:false});
const endTouch=e=>{e.preventDefault();for(const t of e.changedTouches){delete HELD[t.identifier];holdEnd(t.identifier);barUp(t.identifier);handUp(t.identifier);}mouseDown=false;if(ARR){arrUp();return;}if(FISHING){if(e.touches.length===0)fishPress(false);return;}if(buildMode||BST.id!==null){for(const t of e.changedTouches){if(t.identifier===BST.id){stickUp();continue;}if(!buildMode)continue;if(scene==='island'){if(!buildFingers(e).length)gUp();}else buildUp(t.clientX,t.clientY);}return;}for(const t of e.changedTouches)if(t.identifier===joy.id){joy.id=null;joy.dx=joy.dy=0;}};
cv.addEventListener('touchend',endTouch,{passive:false});cv.addEventListener('touchcancel',e=>{e.preventDefault();stickUp();for(const k in HELD)delete HELD[k];joy.id=null;joy.dx=joy.dy=0;holdEnd();barDrop();buildTouch=null;HTOUCH=null;gTouch=null;gGhost=null;},{passive:false});
let mouseDown=false;
/* a press that began on the map stays with the map, also when the mouse runs over a button or a list or leaves the window */
let MDN=false;
cv.addEventListener('mousedown',e=>{MDN=true;audio();if(!started){if(plNow())helloGo();return;}if(EYE){endEye();return;}if(ARR){arrDown(e.clientX,e.clientY);return;}if(FISHING){fishPress(true,e.clientX,e.clientY);return;}if(buildMode){mouseDown=true;if(scene==='island'&&e.button){gTouch={x:e.clientX,y:e.clientY,cx:gCam.x,cy:gCam.y,two:true};return;}if(scene==='island'&&e.shiftKey&&gTool==='pan'){boxFrom(e.clientX,e.clientY);return;}scene==='island'?gDown(e.clientX,e.clientY):buildDown(e.clientX,e.clientY);return;}const b=btnAt(e.clientX,e.clientY);if(b){HELD.mouse=b.id;press(b.id);}else if(mapTap(e.clientX,e.clientY)||barTap(e.clientX,e.clientY,'mouse')){}else if(inTracker(e.clientX,e.clientY)){trackGo(e.clientY);}else if(handOn()&&e.button===2){const w=screenToWorld(e.clientX,e.clientY),t=gTile(e.clientX,e.clientY);handErase(t.x,t.y,false,w.x,w.y);HAND.n=0;handEnd();}else if(!handDown('mouse',e.clientX,e.clientY,true))holdStart('mouse',e.clientX,e.clientY);});
cv.addEventListener('contextmenu',e=>e.preventDefault());
function inTracker(x,y){const r=trackRect;return !!r&&!paused&&!dead&&x>=r.x&&x<r.x+r.w&&y>r.y&&y<r.y+r.h;}
addEventListener('mousemove',e=>{if(MDN&&!e.buttons)mouseEnd(e);if(MDN||e.target===cv)mouseGo(e);});
function mouseGo(e){holdMove('mouse',e.clientX,e.clientY);if(HAND){HMOUSE={x:e.clientX,y:e.clientY,t:time};handMove('mouse',e.clientX,e.clientY);}if(ARR){arrMove(e.clientX,e.clientY);return;}if(buildMode&&scene==='island'){if(mouseDown)gMove(e.clientX,e.clientY);else if(gTool==='place'&&gSel)gGhost=gAnchor(gTile(e.clientX,e.clientY));}else if(buildMode&&mouseDown)buildMove(e.clientX,e.clientY);}
addEventListener('mouseup',()=>{delete HELD.mouse;holdEnd();handUp('mouse');});
addEventListener('mouseup',e=>{if(MDN||e.target===cv)mouseEnd(e);});
function mouseEnd(e){MDN=false;if(ARR){arrUp();return;}if(FISHING){fishPress(false);return;}if(buildMode&&mouseDown){mouseDown=false;scene==='island'?gUp():buildUp(e.clientX,e.clientY);}}

/* ---------- DOM menus ---------- */
let panelFn=null,saidLine=null;/* keeps a shopkeeper's line steady while you shop */
/* where you were: the same panel drawn again keeps its scroll and its row of tabs, and a panel opened from another one gets a way back */
let NAV=[],NOWP=null;
const tabOn=()=>{const t=$('#modal .tabs .tab.on');return t?t.textContent:'';};
function openPanel(title,build,fn){swGone();if(title!=='Piano')pianoOff();for(const k in HELD)delete HELD[k];const m=$('#modal'),was=vis('#modal')&&NOWP,key=title.replace(/[\d()]+/g,''),old=was?{key:NOWP.key,tab:tabOn(),y:($('#modal .pb')||{}).scrollTop||0,x:($('#modal .tabs')||{}).scrollLeft||0}:null;
  if(!was)NAV=[];else if(key!==NOWP.key){const i=NAV.findIndex(n=>n.key===key);if(i>=0)NAV.length=i;else if(NOWP.fn)NAV.push({key:NOWP.key,fn:NOWP.fn,y:old.y});}NOWP={key,fn:fn||null};hbPush();m.innerHTML='';m.style.display='flex';paused=true;panelFn=fn||null;joy.id=null;joy.dx=joy.dy=0;
  const p=el('div','panel'),h=el('div','ph');if(NAV.length&&!HELLO.making){const k=el('button','px pbk','‹');k.setAttribute('aria-label','Back');k.onclick=()=>{SFX.click();goBack();};h.appendChild(k);}h.appendChild(el('div','pt',title));const x=el('button','px','✕');x.setAttribute('aria-label','Close');x.onclick=()=>{SFX.click();if(HELLO.making&&!started){if(!x.sure){x.sure=1;x.textContent='Stop?';x.classList.add('sure');setTimeout(()=>{x.sure=0;x.textContent='✕';x.classList.remove('sure');},3000);return;}}closePanel();};h.appendChild(x);p.appendChild(h);
  const body=el('div','pb');p.appendChild(body);m.appendChild(p);build(body);introPanel(title,body);if(old&&old.key===key&&old.tab===tabOn())body.scrollTop=old.y;if(old&&old.key===key&&$('#modal .tabs'))$('#modal .tabs').scrollLeft=old.x;m.onclick=e=>{if(e.target===m&&!(HELLO.making&&!started))closePanel();};}
function goBack(){const n=NAV.pop();if(!n)return closePanel();NOWP=null;saidLine=null;n.fn();const b=$('#modal .pb');if(b)b.scrollTop=n.y;}
function closePanel(){yrSea=-1;pianoOff();introClose();saidLine=null;NAV=[];NOWP=null;$('#modal').style.display='none';paused=false;panelFn=null;if(!started){leaveMaking();leaveEdit();}}
function refresh(){if(panelFn){const sc=$('#modal .pb')?$('#modal .pb').scrollTop:0;panelFn();const pb=$('#modal .pb');if(pb)pb.scrollTop=sc;}}
/* the first tap asks, the second one does it */
function askSure(bt,t){const l=bt.innerHTML;SFX.click();bt.sure=1;bt.innerHTML=t===1?'Sure?':t;bt.classList.add('sure');setTimeout(()=>{bt.sure=0;bt.innerHTML=l;bt.classList.remove('sure');},3000);}
/* why it can not be paid now, in two or three words; empty when it can */
function short(need,g,id,n){if(id&&bagRoom(id)<(n||1))return'Bag full';const m=Object.keys(need||{}).filter(k=>avail(k)<need[k]);if(m.length>1)return`${m.length} things missing`;if(m.length){const k=m[0];return S.lock[k]&&have(k)>=need[k]?`${ITEMS[k].n} is locked`:`${need[k]-avail(k)} ${ITEMS[k].n} missing`;}return(g||0)>S.gold?`${g-S.gold}g missing`:'';}
function row(body,o){const r=el('div','row'+(o.dim?' dim':''));r.appendChild(el('div','ri'+(o.face?' fc':o.furn?' fp':''),o.face?faceImg(o.face,2.5):o.furn?furnImg(o.furn):o.icon||''));const t=el('div','rt');t.appendChild(el('div','rn',o.title));if(o.sub)t.appendChild(el('div','rs',o.sub));r.appendChild(t);
  for(const b of (o.btns||[])){const bt=el('button','btn'+(b.cls?' '+b.cls:''),b.l);bt.disabled=!!b.off;bt.onclick=e=>{e.stopPropagation();audio();if(b.sure&&!bt.sure){askSure(bt,b.sure);return;}b.f();};
    /* a grey button says why it is grey */if(typeof b.off==='string'&&b.off){const w=el('div','bw');w.appendChild(bt);w.appendChild(el('small','',b.off));r.appendChild(w);}else r.appendChild(bt);}body.appendChild(r);return r;}
function note(body,html,cls){body.appendChild(el('div','note'+(cls?' '+cls:''),html));}
function tabs(body,list,cur,go){const t=el('div','tabs');for(const [id,l] of list){const b=el('button','tab'+(id===cur?' on':''),l);b.onclick=()=>{SFX.click();go(id);};t.appendChild(b);}body.appendChild(t);}
function goldLine(){const t=$('#modal .ph'),x=t&&[...t.querySelectorAll('.px')].pop();if(x)t.insertBefore(el('b','hg',`💰 ${S.gold}g`),x);}

function miraLine(){
  if(!S.met){S.met=true;save();return "Bon día, "+esc(myName())+"! I'm Mira. Seeds, furniture, land... if you've got the gold, I've got the goods. Plant, water once, harvest when it's ready, and ship your harvest in the bin by my stall!";}
  const L=[];const w=S.mem.warden,s=S.mem.serpent;
  if(w.attempts>0&&!w.wins)L.push(`The Warden again? The whole island heard that roar. ${w.attempts>3?'That\'s '+w.attempts+' tries, dushi. Eat something before you go down.':'Eat before you go down, okay?'}`);
  if(w.wins&&!s.wins)L.push('You beat the Warden! Papaya seeds are yours now. Something bigger sleeps on B10, though...');
  if(s.attempts>0&&!s.wins)L.push(`The Tide Serpent... ${s.attempts} attempts? My grandmother said it remembers everyone who ever fell to it.`);
  if(s.wins)L.push('The Tide Serpent, bound! Our fishermen are singing your name. The Abyss is still down there, if you\'re crazy enough.');
  if(S.rain)L.push('Rain day! Every crop you plant today is watered already.');
  if(!gMine().length)L.push('All this open land is yours. Tap 🔨 Build and make it pretty. You can even move my stall. Visitors leave tips for a beautiful garden!');else L.push(`I walked past your garden. ${gBeauty} beauty! ${gBeauty>=450?'People take the boat just to see it.':'Some lamps and flowers and people will start talking.'}`);
  if(comfort()<15)L.push('Your house looks a little empty. A rug and a lamp make a big difference. You sleep better, you fight better!');
  if(S.gold<40)L.push('Short on gold? Ship your crops in the bin. Aloe sells better than sunfruit, just takes a little longer.');
  if(S.min>1260)L.push("Still up, dushi? Be in bed before 2am, or somebody has to carry you home. That costs you, and you start the day tired.");
  if(!S.rod)L.push('Have you met Teo? He fishes off the pier south of your farm. He might lend you a rod.');L.push('Marco at the forge can sharpen your blade if he likes you. He LOVES golem cores.','Kiki has a sweet tooth. Sunfruit, starfruit... that kid would eat the whole stall.');
  L.push('Water a crop once after planting and it grows by itself. Your journal rings when it is ready.','Coral grows in the Grotto. Smash it with your blade!','Crabs charge in a straight line. Step to the side!','Tip: the bosses learn the skill you spam. Mix it up!');
  return pick(L);
}
function openShop(tab){
  const build=b=>{
    note(b,sayBox('mira',`<b>Mira</b>${HM===S?`<br><span class="hearts">${heartRow('mira')}</span>`:''}<br>${tab==='players'?mktLine():saidLine||(saidLine=(S.met&&(mktSay()||taleLine('mira')))||miraLine())}`));miraTalk();if(tab!=='players')miraBar(b);goldLine(b);
    tabs(b,[['seeds','🌱 Goods'],['pets','🐔 Animals'],['trade','🔁 Trade'],['furn','🛋️ Furniture'],['land','🏡 Land'],['sell','💱 Sell'],...(MKT?[['players','🤝 Players'+(MKT.news?' •':'')]]:[])],tab,t=>t==='players'?openMarket():openShop(t));
    if(tab==='players')tradeBook(b);
    if(tab==='pets')petShop(b);
    if(tab==='seeds')seedShop(b);
    if(tab==='seeds'){const m=MEALS.coffee;row(b,{icon:m.e,title:`${m.n}${cnt('coffee')?` (have ${cnt('coffee')})`:''}`,sub:`${m.buy}g · ${m.desc}`,btns:[{l:'Buy',off:short({},m.buy,'coffee'),f:()=>{S.gold-=m.buy;add('coffee',1);SFX.buy();save();refresh();}}]});}
    if(tab==='trade')tradeTab(b);
    if(tab==='furn'){const fl=Object.keys(FURN).filter(id=>FURN[id].price&&!FURN[id].deco),o={all:['All']};for(const k in RSUB)if(k!=='all'&&fl.some(id=>furnRoom(id)===k))o[k]=[RSUB[k][0]];chipRow(b,o,furnR,k=>{furnR=k;});for(const rk in o)for(const [i,id] of fl.filter(id=>furnRoom(id)===rk&&(furnR==='all'||furnR===rk)).entries()){const f=FURN[id];if(!i&&furnR==='all')b.appendChild(el('div','sh',RSUB[rk][0]));row(b,{furn:id,title:f.n,sub:`${f.price}g · +${f.c} comfort · ${f.w}x${f.h}${f.rug?' rug':''} · own ${(S.furn[id]||0)+S.placed.filter(p=>p.t===id).length}`,btns:[goalB('furn/'+id),{l:'Buy',off:short({},f.price),f:()=>{S.gold-=f.price;S.furn[id]=(S.furn[id]||0)+1;SFX.buy();save();refresh();}}]});}
      note(b,'Place it in the cottage with 🛋️ Decorate, or in a house you built with 🔨 Build, 🛋️ Inside. Marco crafts glowing decor at his forge.');}
    if(tab==='land'){
      row(b,{icon:'🌱',title:`Garden beds: ${S.plots.length} of ${bedMax()}`,sub:'Beds stand loose: put them anywhere, move them with the crop in them, or leave them out. Every farming level allows 6 more.',btns:scene==='island'&&HM===S?[{l:'🔨 Place',f:()=>{closePanel();startGarden(true);gCat='farm';renderGarden();}}]:[]});
      for(const [k,g] of [[3,125],[9,350]])row(b,{icon:'🟫',title:`${k} garden beds`,sub:`You have ${S.bulbs.soil0||0} ready to place${costText({},g)}`,btns:[{l:'Buy',off:short({},g),f:()=>{pay({},g);S.bulbs.soil0=(S.bulbs.soil0||0)+k;SFX.buy();save();refresh();}}]});
      const up=ROOMUP[(S.house||0)+1];row(b,{icon:'🏠',title:up?up.n:'Mansion',sub:up?`The cottage inside becomes ${ROOMS[(S.house||0)+1].join(' by ')} tiles, now ${ROOMS[S.house||0].join(' by ')}${costText(up.c,up.g)}`:'✅ The biggest there is: 24 by 13 tiles',btns:up?[goalB(upKey('house')),{l:'Build',off:short(up.c,up.g),f:()=>{pay(up.c,up.g);S.house=(S.house||0)+1;SFX.win();showBanner(up.n.toUpperCase(),'More room to decorate','#ffd166');checkQuests();save();refresh();}}]:[]});projRows(b);}
    if(tab==='sell'){mktHint(b);const old=sellable();b.appendChild(el('div','sh','Old gear'));
      if(!old.length)note(b,'Nothing to sell here. What you wear, and your free starter gear, stay with you.');
      for(const [k,id] of old){const it=GEAR[k].t[id],o=it.cls&&it.cls!==S.cls;row(b,{icon:gearIcon(k,it),title:it.n,sub:gearLine(k,it)+(o?`<br>For the ${CLASSES[it.cls].n} path`:''),btns:[{l:`Sell ${gearValue(k,id)}g`,f:()=>{if(sellGear(k,id)){SFX.coin();save();refresh();}}}]});}
      const back=(S.sold||[]).filter(([k,id])=>!S[GEAR[k].own].includes(id));if(back.length){b.appendChild(el('div','sh','Changed your mind?'));for(const [k,id] of back)row(b,{icon:gearIcon(k,GEAR[k].t[id]),title:GEAR[k].t[id].n,sub:'Mira still has it, for the same price.',btns:[{l:`Buy ${gearValue(k,id)}g`,off:short({},gearValue(k,id)),f:()=>{if(buyBack(k,id)){SFX.buy();save();refresh();}}}]});}
      b.appendChild(el('div','sh','Materials, herbs and potions'));let any=false;let lg='';for(const id of sorted(S.inv)){const it=ITEMS[id];if(!it||it.k!=='mat'&&it.k!=='brew'||!it.sell||!inBag(id))continue;any=true;if(grpOf(id)!==lg){lg=grpOf(id);b.appendChild(el('div','sh sub',GRPN[lg]));}row(b,{icon:it.e,title:`${it.n} ×${inBag(id)}`,sub:`${sellOf(id)}g for the next · ${sellSum(id,inBag(id))}g for all${mktFull(id)?' <span class="noc">↘ plenty here</span>':''}`,btns:[{l:'Sell 1',f:()=>{earn(sellSum(id,1));mktSold(id,1);spend(id,1);SFX.coin();save();refresh();}},{l:'All',f:()=>{const n=inBag(id);earn(sellSum(id,n));mktSold(id,n);spend(id,n);SFX.coin();save();refresh();}},...mktB(id)]});}
      if(!any)note(b,'No materials to sell. Crops go in the shipping bin. Keep materials for crafting!');}
  };openPanel('Market Stall',build,()=>openShop(tab));
}
/* what stays with you: remembered per crop, so cooks and gift givers set it once */
const keepOf=id=>S.lock[id]?cnt(id):clamp((S.keep||{})[id]||0,0,cnt(id));
function setKeep(id,n){S.keep=S.keep||{};n=clamp(n,0,cnt(id));if(n)S.keep[id]=n;else delete S.keep[id];SFX.click();save();refresh();}
function openShip(){openPanel('Shipping Bin',b=>{mktHint(b);let total=0,n=0,any=0,lg='';for(const id of sorted(S.inv)){const it=ITEMS[id];if(!it||(it.k!=='crop'&&it.k!=='fish'))continue;any++;if(grpOf(id)!==lg){lg=grpOf(id);b.appendChild(el('div','sh',GRPN[lg]));}const g=sellOf(id),h=S.inv[id];if(S.lock[id]){row(b,{icon:it.e,title:`${it.n} ×${h}`,sub:'🔒 Locked, stays with you',dim:true});continue;}const k=keepOf(id),q=h-k,gs=sellSum(id,q);total+=gs;n+=q;
    const r=row(b,{icon:it.e,title:`${it.n} ×${h}`,sub:`${g}g for the next${mktFull(id)?' <span class="noc">↘ plenty here</span>':''} · ${q?`ship ${q} for <b>${gs}g</b>`:'all stay with you'}`,dim:!q}),c=el('div','keep'),B=(l,a,f,off)=>{const t=el('button','btn sm ghost',l);t.setAttribute('aria-label',a);t.disabled=off;t.onclick=f;c.appendChild(t);};B('−',`Keep less ${it.n}`,()=>setKeep(id,k-1),!k);c.appendChild(el('b','',`Keep ${k}`));B('+',`Keep more ${it.n}`,()=>setKeep(id,k+1),k>=h);const t=el('button','btn sm ghost',k>=h?'None':'All');t.setAttribute('aria-label',`Keep ${k>=h?'none':'all'} ${it.n}`);t.onclick=()=>setKeep(id,k>=h?0:h);c.appendChild(t);r.appendChild(c);}
  if(any)note(b,'The island market pays the least, and less with every piece of the same kind. It recovers with time. Orders on the board pay much more.');if(!any)note(b,'Nothing to ship yet. Harvest crops from your farm first.');else{const r=el('div','actions sticky'),bt=el('button','btn big',n?`Ship ${n} for ${total}g`:'Everything stays with you');bt.disabled=!n;bt.onclick=()=>{shipAll();closePanel();};r.appendChild(bt);b.appendChild(r);}},openShip);}
/* one pot, or a few of the same in a row */
function cookN(id,n){const m=MEALS[id];work(`${m.e} Cooking ${n>1?n+' ':''}${m.n}`,n>1?1.4+n*0.6:2,'sizzle',0.4,()=>{let got=0,kept=0,k=0;for(;k<n&&canPay(m.need)&&bagRoom(id)>0;k++){const save1=pk('cook',6,0)&&Math.random()<0.25,two=pk('cook',3,0)&&Math.random()<0.35;if(!save1)pay(m.need);else kept++;add(id,two?2:1);if(two)got++;S.stats.cooked++;gainXP(8);lifeXP('cook',10+4*Object.values(m.need).reduce((a,b)=>a+b,0));}
  if(got||kept)toast([got?(got>1?`${got} pots gave two meals!`:'Two meals from one pot!'):'',kept?'You kept some of the ingredients.':''].filter(Boolean).join(' '));if(!k)return refresh();goalDid('cook/'+id,k+got);coMeal(id);SFX.cook();emit(P.x,P.y-30,12,['#ffd166','#ffffff'],120,0.6,3,-80);checkQuests();save();refresh();});}
function openKitchen(){const build=b=>{
  note(b,S.mk?'🔥 <b>Master Kitchen</b> — all recipes unlocked.':'Cook meals for buffs. Eat them with the 🍲 Eat button, best right before a fight.');
  if(!S.mk){const c={scale:1,gel:3};row(b,{icon:'⭐',title:'Upgrade to Master Kitchen',sub:`Unlocks Reef Feast & Starfruit Pie${costText(c,100)}`,btns:[goalB(upKey('mk')),{l:'Upgrade',off:short(c,100),f:()=>{work('🔥 Upgrading the kitchen',1.5,'hammer',0.35,()=>{pay(c,100);S.mk=true;SFX.win();showBanner('MASTER KITCHEN','New recipes unlocked','#ffd166');emit(P.x,P.y-20,40,['#ffd166','#f77f00','#ffffff'],220,0.9,4);checkQuests();save();refresh();});}}]});}
  chipRow(b,MEALG,mealF,k=>{mealF=k;});if(!Object.keys(MEALS).some(id=>!MEALS[id].buy&&MEALG[mealF][1](MEALS[id])))note(b,'Nothing here right now. Tap All to see every recipe and what it needs.');
  for(const id in MEALS){const m=MEALS[id];if(m.buy||!MEALG[mealF][1](m))continue;const lock=m.master&&!S.mk;row(b,{icon:m.e,title:`${m.n}${have(id)?` (have ${have(id)})`:''}`,sub:(lock?'🔒 Master Kitchen · ':'')+m.desc+costText(m.need),dim:lock,
    btns:[goalB('cook/'+id)].concat(lock?[]:[1,Math.min(5,...Object.keys(m.need).map(k=>Math.floor(avail(k)/m.need[k])))].filter((n,i)=>!i||n>1).map(n=>({l:n>1?`x${n}`:'Cook',off:short(m.need,0,id),f:()=>cookN(id,n)})))});}
};openPanel('Kitchen',build,openKitchen);}
const disc=g=>Math.round((g||0)*(S.discount?0.75:1));
function forgeCollect(){const j=S.forgeJob;if(!j)return;const G=GEAR[j.kind],it=G.t[j.id];gotGear(j.kind,j.id);S.sold=(S.sold||[]).filter(q=>q[1]!==j.id);const on=equipGear(j.kind,j.id);if(on&&j.kind!=='weapon')P.hp=maxHp();
  showBanner('FORGED',it.n+(on?'':' · kept for your other path'),it.col||'#ffd166');S.forgeJob=null;SFX.win();checkQuests();save();}
function gearRow(b,kind,id,busy){const G=GEAR[kind],it=G.t[id],own=S[G.own].includes(id),eq=S[G.eq]===id&&(kind!=='off'||!!offOn()),need=own?null:gearNeeds(kind,id);
  return row(b,{icon:gearIcon(kind,it),title:it.n+(eq?' (equipped)':''),dim:!!need,sub:gearLine(kind,it)+(it.hands===2&&busy===undefined?' · two hands':'')+(own?'':(everOwned(id)?'<br>You sold this one. You can order it again.':'')+(need?`<br>🔒 First forge the ${G.t[need].n}. Then this needs:`:` · takes ${clock(forgeSecs(kind,it))}`)+costText(it.cost,disc(it.gold))),
    btns:own?[{l:eq?'✓':'Equip',off:eq,f:()=>{equipGear(kind,id);SFX.click();save();refresh();}}]:busy===undefined||need?[]:[{l:'Order',off:busy?'Marco is busy':short(it.cost,disc(it.gold)),f:()=>{forgeStart(kind,id);refresh();}}]});}
let forgeSel=null;
const elNote=o=>({plain:'Full damage to everything',fire:'Sets enemies on fire',water:'Soaks them: sets up many reactions',frost:'Slows them down',storm:'Jumps on from soaked enemies',wind:'Pushes back, and carries fire, ice and poison on',earth:'Cracks armor: 8% more damage from everything',poison:'Hurts for 6 seconds',shadow:'Gives you a little health back'})[o];
/* difference to what you wear, in one line */
function gearDiff(kind,id){const G=GEAR[kind],it=G.t[id],c=G.t[S[G.eq]];if(!c||S[G.eq]===id)return'';const k=kind==='weapon'?'dmg':'hp',V=q=>Math.round((G.t[q].hp||0)*plusK(q)),d=kind==='weapon'?weaponDmg(id)-weaponDmg():V(id)-V(S[G.eq]);return (kind==='off'||kind==='ring')&&!d?'':`<b class="${d>0?'up':d<0?'dn':''}">${d>0?'+':''}${d} ${k==='dmg'?'damage':'HP'} compared to what you wear</b>`.replace(/0 (damage|HP) compared to/,(m,q)=>d?m:`Same ${q} as`);}
function gearExtra(kind,id){const it=GEAR[kind].t[id];return[starsOf(id)?starLine(kind,id):'',kind==='weapon'&&weaponTag(id)?`Attack: ${weaponTag(id)}`:'',kind==='weapon'&&gearEl(kind,id)?elNote(gearEl(kind,id)):'',kind==='off'&&it.el?`<b>${elTag(it.el)}</b>: your ${ELS[it.el].n.toLowerCase()} hits +${OFFUP*100}%, ${ELS[it.el].n.toLowerCase()} hits on you -${OFFWARD*100}%`:'',it.lend?`Lends you ${SKILLS[it.lend].e} <b>${SKILLS[it.lend].n}</b>`:'',it.hands===2?'Needs both hands':''].filter(Boolean).join('<br>');}
function gearCard(b,kind,id,busy){const G=GEAR[kind],it=G.t[id],own=S[G.own].includes(id),need=own?null:gearNeeds(kind,id);
  b.appendChild(el('div','gc',`<div class="gch"><span>${gearIcon(kind,it)}</span><b>${it.n}</b></div><p>${gearLine(kind,it)}</p>${gearExtra(kind,id)?`<p>${gearExtra(kind,id)}</p>`:''}${gearDiff(kind,id)?`<p>${gearDiff(kind,id)}</p>`:''}`));
  const c=b.lastChild,r=el('div','actions');if(own){c.appendChild(el('p','',S[G.eq]===id?'✓ You are wearing this.':canWear(it,curCls())?'✓ Yours.':'✓ Yours, for the other path.'));if(S[G.eq]!==id&&canWear(it,curCls())){const w=el('button','btn','Put on');w.onclick=()=>{equipGear(kind,id);SFX.click();save();refresh();};r.appendChild(w);}const k=el('button','btn ghost','🎒 Open bag');k.onclick=()=>{bagTab='gear';bagKind=kind;openBag();};r.appendChild(k);starBox(c,kind,id);}
  else{if(everOwned(id))c.appendChild(el('p','','You sold this one. You can make a new one.'));if(need)c.appendChild(el('p','',`🔒 Make the ${G.t[need].n} first.`));c.insertAdjacentHTML('beforeend',costText(it.cost,disc(it.gold)));const k=el('button','btn big',`🔨 Make it · ${clock(forgeSecs(kind,it))}`);k.disabled=!!need||busy||!canPay(it.cost,disc(it.gold));k.onclick=()=>{forgeStart(kind,id);refresh();};r.appendChild(k);r.appendChild(goalBtn(`gear/${kind}:${id}`));if(busy)c.appendChild(el('p','','Marco is still busy with another piece.'));else if(k.disabled&&!need)c.appendChild(el('p','no',short(it.cost,disc(it.gold))));}c.appendChild(r);}
function openForge(tab){tab=tab&&tab!=='tune'?tab:'gear';
  const build=b=>{
    const j=S.forgeJob,ready=jobReady();
    note(b,sayBox('marco',`<b>Marco</b> · Blacksmith<br>${j?(ready?`Your ${GEAR[j.kind].t[j.id].n} is done. Finest work on the island, if I say so myself.`:`Hammering your ${GEAR[j.kind].t[j.id].n}: <b data-left="job">${clock(jobLeft())}</b> to go.`):(saidLine||(saidLine=!marcoAtForge()?'Marco is off for the evening, but his fire is still hot. You can order and collect as always.':pick(['Bring me materials, I bring you steel.','Order something and go do your thing. You will hear it when it is done.','Sprinklers! Stop watering by hand, farmer.'])))}`));
    if(ready){const r=el('div','actions');const c=el('button','btn big','Collect '+GEAR[j.kind].t[j.id].n);c.onclick=()=>{forgeCollect();refresh();};r.appendChild(c);b.appendChild(r);}
    goldLine(b);tabs(b,[['gear','⚔️ Weapons'],['armor','🛡️ Armor'],['ring','💍 Rings'],['reforge','✨ Reforge'],['tools','💧 Tools'],['geode','🪨 Geodes'],['decor','🪸 Decor']],tab,t=>{forgeSel=null;openForge(t);});
    const busy=!!j;
    if(tab==='gear'||tab==='armor'||tab==='ring'){const cl=curCls(),c=CLASSES[cl],L=LINES[cl],secs=tab==='ring'?[['ring','From the first floors',Object.keys(RINGS).filter(i=>RINGS[i].tier===1)],['ring','From the middle',Object.keys(RINGS).filter(i=>RINGS[i].tier===2)],['ring','From the deep',Object.keys(RINGS).filter(i=>RINGS[i].tier===3)]]:tab==='gear'?[['weapon',L.one[0]+' · one hand',L.one[1]],['weapon',L.two[0],L.two[1]],['off',L.off[0]+' · other hand',L.off[1]]]:[['armor',`${c.n} armor`,gearFor(ARMORS,cl)],['armor','For everyone',Object.keys(ARMORS).filter(id=>!ARMORS[id].cls)]];
      const all=secs.flatMap(([k,,l])=>l.map(id=>[k,id])),mine=([k,id])=>S[GEAR[k].own].includes(id),can=([k,id])=>!mine([k,id])&&!gearNeeds(k,id)&&canPay(GEAR[k].t[id].cost,disc(GEAR[k].t[id].gold));
      let sel=all.find(q=>q[1]===forgeSel)||all.find(can)||all.find(q=>!mine(q)&&!gearNeeds(...q))||all[0];
      const two=el('div','two forge'),A=el('div'),Z=el('div','detail');
      for(const [k,t,l] of secs){A.appendChild(el('div','sh',t));const g=el('div','gtree');for(const id of l){const q=[k,id],it=GEAR[k].t[id],o=mine(q),lock=!o&&gearNeeds(k,id),x=el('button','gt'+(o?' own':can(q)?' can':lock?' lock':'')+(sel[1]===id?' on':''),`<span>${gearIcon(k,it)}</span><small>${gearEl(k,id)?ELS[gearEl(k,id)].e+' ':''}${it.n}</small><i>${o?'✓':lock?'🔒':can(q)?'🔨':''}</i>`);x.onclick=()=>{forgeSel=id;SFX.click();refresh();};g.appendChild(x);}A.appendChild(g);}
      gearCard(Z,sel[0],sel[1],busy);two.appendChild(A);two.appendChild(Z);b.appendChild(two);
      note(b,`✓ yours &nbsp; 🔨 you can make it now &nbsp; 🔒 make the one before it first${tab==='armor'?`<br>A weapon and class armor of the same tier give <b>+${Math.round(SET_BONUS*100)}% damage</b>.${setOn()?' <b>✨ Active!</b>':''}`:''}`);}
    if(tab==='geode')geodeRows(b);if(tab==='ring')vowRow(b);
    if(tab==='tools'){toolRows(b);bagUpRow(b);const lv=S.can||0;row(b,{icon:'💧',title:CANS[lv].n+' (yours)',sub:CANS[lv].desc});const nx=CANS[lv+1];if(nx)row(b,{icon:'⬆️',title:nx.n,sub:`${nx.desc}${costText(nx.cost,disc(nx.gold))}`,btns:[goalB(upKey('can')),{l:'Upgrade',off:short(nx.cost,disc(nx.gold)),f:()=>{work('💧 Shaping the can',1.2,'hammer',0.35,()=>{pay(nx.cost,disc(nx.gold));S.can=lv+1;SFX.win();showBanner('WATERING CAN',nx.n,'#4cc9f0');checkQuests();save();refresh();});}}]});
      for(const q of SPRINKLERS)row(b,{icon:'🚿',title:q.n,sub:`${q.desc}. Put it down with 🔨 Build, 🌱 Farm. You have ${S.deco.filter(o=>o.t===q.id).length+(S.bulbs[q.id+0]||0)}${costText(q.cost,disc(q.gold))}`,btns:[goalB('spr/'+q.id),{l:'Build',off:short(q.cost,disc(q.gold)),f:()=>{work('🚿 Building the sprinkler',1.5,'hammer',0.35,()=>{pay(q.cost,disc(q.gold));S.bulbs[q.id+0]=(S.bulbs[q.id+0]||0)+1;SFX.win();showBanner(q.n.toUpperCase(),'Place it with 🔨 Build, 🌱 Farm','#4cc9f0');checkQuests();save();refresh();});}}]});}
    if(tab==='reforge'){const n=S.reforge||0;note(b,`Reforging tempers your gear with island materials. Every level adds <b>+3 damage</b> to any weapon you hold. Current: <b>+${n}</b>/5.`);
      if(n<5){const c=reforgeCost(n+1);row(b,{icon:'✨',title:`Reforge to +${n+1}`,sub:costText(c.cost,disc(c.gold)),btns:[goalB(upKey('reforge')),{l:'Reforge',off:short(c.cost,disc(c.gold)),f:()=>{work('✨ Reforging',1,'hammer',0.32,()=>{pay(c.cost,disc(c.gold));S.reforge=n+1;SFX.level();showBanner(`REFORGED +${n+1}`,'+3 damage','#ffd166');save();refresh();});}}]});}else note(b,'Fully reforged. Marco has nothing left to teach your blade.');}
    if(tab==='decor')for(const id in FURN){const f=FURN[id];if(!f.craft)continue;row(b,{furn:id,title:f.n,sub:`+${f.c} comfort · glows at night${costText(f.craft,disc(f.gold))}`,btns:[goalB('furn/'+id),{l:'Craft',off:short(f.craft,disc(f.gold)),f:()=>{work(`Crafting ${f.n}`,1.2,'hammer',0.35,()=>{pay(f.craft,disc(f.gold));S.furn[id]=(S.furn[id]||0)+1;SFX.buy();save();refresh();});}}]});}
    note(b,`Damage bonus: <b>+${gearDmg()}</b> · Max HP: <b>${maxHp()}</b>${S.discount?' · Friend price (-25%)':''}`);
  };openPanel("Marco's Forge",build,()=>openForge(tab));}
const openBench=openForge;
function openSleep(){const c=comfort(),t=comfortTier(c);openPanel('Bed',b=>{note(b,`Sleep until 6am? You wake up with full health and energy, and forge work is done. ${S.min>=EVENING?'Crops grow 10 minutes further in the night.':'<b>Crops only grow in your sleep if you go to bed after 6pm.</b>'} If you are still up at 2am you fall asleep where you stand: that costs 10% of your gold (never more than 1000g), and you start with half your energy. Your home has <b>${c} comfort</b> → <b>${COMFORT_TIERS[t].n}</b> rest${t?` (+${COMFORT_TIERS[t].hp} max HP${COMFORT_TIERS[t].dmg?`, +${Math.round(COMFORT_TIERS[t].dmg*100)}% damage`:''} tomorrow)`:''}.`);
  const nt=COMFORT_TIERS[t+1];if(nt)note(b,`Next tier: ${nt.n} at ${nt.at} comfort.`);
  const r=el('div','actions');const y=el('button','btn big','Sleep 😴');y.onclick=()=>{closePanel();doSleep();};const n=el('button','btn ghost','Not yet');n.onclick=closePanel;r.appendChild(y);r.appendChild(n);b.appendChild(r);if(HM===S){const o=nearBed(),on=scene==='island'?o&&wakeObj()&&wakeOn({o,h:houseAt((o.x+0.5)*T,(o.y+0.5)*T)}):!wakeObj()||DECO[wakeObj().t].home;row(b,{icon:'🏠',title:'Where you wake up',sub:`After a knockout, after 2am and when you start the game: ${wakeName()}.`,btns:[...(o&&!on?[{l:'Here',f:()=>{wakeSet(o);toast('You wake up here from now on.');refresh();}}]:[]),{l:'Choose',f:openWake}]});}},openSleep);}
function mealFx(m){const h=pk('cook',6,1)?1.4:1,k=pk('cook',9,0)?1.25:1;if(m.en)P.en=Math.min(maxEn(),P.en+Math.round(m.en*h));if(m.buff){const b=m.buff;P.buff={n:m.n,t:b.t*(pk('cook',3,1)?1.5:1)*(S.rew.elio4?1.3:1)};if(b.dmg)P.buff.dmg=b.dmg*k;if(b.hp)P.buff.hp=Math.round(b.hp*k);}if(m.heal)P.hp=Math.min(maxHp(),P.hp+Math.round(m.heal*h));}
function eatMeal(id){if(tooLate()){SFX.hurt();toast('Too late for that.');return;}quickSet(id);const m=MEALS[id];if(pk('cook',9,1)&&Math.random()<0.3)popText(P.x,P.y-50,'Second helping!','#ffd166');else spend(id,1);
  mealFx(m);SFX.eat();emit(P.x,P.y-20,14,['#ffd166','#ffffff','#f4a261'],120,0.7,3,-60);toast(`${m.e} ${m.n}: ${m.desc}`);save();}
function openEat(){openPanel('Eat and drink',b=>{let any=false;for(const id in MEALS){if(!inBag(id))continue;any=true;const m=MEALS[id];row(b,{icon:m.e,title:`${m.n} ×${inBag(id)}`,sub:m.desc,btns:[{l:'Eat',f:()=>{eatMeal(id);closePanel();}}]});}
  if(sipRows(b))any=true;{const l=['bomb','bigbomb'].filter(k=>inBag(k));if(l.length>1){b.appendChild(el('div','sh','Bombs'));for(const k of l)row(b,{icon:ITEMS[k].e,title:`${ITEMS[k].n} ×${inBag(k)}`,sub:S.brew.bs===k?'<span class="okc">The 💣 button uses this one</span>':'',btns:S.brew.bs===k?[]:[{l:'Use this one',f:()=>{S.brew.bs=k;SFX.click();save();refresh();}}]});}}
  if(!any){note(b,`No meals in your bag.${Object.keys(MEALS).some(id=>stored(id))?' There are some in your chests.':' Cook crops in the kitchen, or buy a coffee from Mira.'}`);if(HM===S&&scene!=='dungeon'&&WAY.stove()){const r=el('div','actions'),k=el('button','btn big','🍲 Show me the kitchen');k.onclick=()=>showWay('stove');r.appendChild(k);b.appendChild(r);}}if(P.buff)note(b,`Active: ${P.buff.n} (${Math.ceil(P.buff.t)}s). A new buff replaces it.`);});}
function openSeedPicker(plot){openPanel('Choose seeds',b=>{let any=false;const g=el('div','grid');
  for(const id in CROPS){const n=avail('seed_'+id);if(!n)continue;any=true;const c=CROPS[id];const cell=el('div','cell sel'+(S.seedSel===id?' on':''),`<span>${ICO['seed_'+id]}</span><b>${n}</b><small>${ITEMS[id].n}<br>${clock(c.secs)} · ${sellOf(id)}g</small>`);
    cell.onclick=()=>{S.seedSel=id;SFX.click();save();closePanel();if(plot!=null&&!S.plots[plot].c)plant(plot,id);else toast(`Now planting ${ITEMS[id].n}.`);};g.appendChild(cell);}
  if(!any)note(b,'You have no seeds. Buy some from Mira at the market stall.');else{note(b,'Tap a seed type. You will keep planting it until it runs out.');b.appendChild(g);}});}
/* skills: three free buttons, two saved setups, and everything you know or can learn */
let skSlot=0;
function openSpellbook(){openPanel('Skills',b=>{const cl=curCls(),L=gearSets(),now=slotNow(),pts=skillPts(),kn=knownSkills(),lent=lentSkills(),r=ranksOf(cl),p=primSkill();
  const top=el('div','slots');const card=(s,lab,on,f)=>{const q=SKILLS[s]||{e:'➕',n:'Free'};const c=el('button','slot'+(on?' on':''),`<small>${lab}</small><span>${q.e}</span><b>${q.n}</b>`);c.onclick=()=>{SFX.click();f();};top.appendChild(c);};
  card(p,'Main · from your weapon',false,()=>{bagTab='gear';bagKind='weapon';openBag();});for(let i=0;i<3;i++)card(now[i],`Button ${i+1}`,skSlot===i,()=>{skSlot=i;refresh();});b.appendChild(top);
  const bar=el('div','chips');[0,1].forEach(i=>{const q=el('button','chip'+(L.on===i?' on':''),`Setup ${i?'B':'A'}${(L.gear||[])[i]&&WEAPONS[L.gear[i][0]]?` · ${WEAPONS[L.gear[i][0]].n}`:''}`);q.onclick=()=>{if(fighting||L.on===i)return;swapCd=0;swapSet();refresh();};bar.appendChild(q);});bar.appendChild(el('span','note',`<b>Button ${skSlot+1}</b> is selected. Tap a skill to put it there.`));b.appendChild(bar);
  if(fighting)note(b,'You can change skills again after this fight. You can still swap between setup A and B with ⇄.','warn');
  if(pts>0)note(b,`⭐ <b>${pts} skill point${pts>1?'s':''}</b> to spend. You get one at every second level.`,'warn');
  if(!fighting&&pts<1)scrollRow(b);const g=el('div','skgrid');b.appendChild(g);
  const info=s=>{const q=SKILLS[s],e=q.el==='w'?weaponEl():q.el;return`${q.cost?`⚡${skillCost(s)} · `:''}${skillCd(s).toFixed(1)}s${e?` · ${elTag(e)}`:''}`;};
  const tile=(s,o)=>{const q=SKILLS[s],at=now.indexOf(s),lv=(r[s]||0),mx=rankMax(s),c=el('div','sk'+(o.lock?' lock':'')+(at>=0?' on':''),`<div class="skt"><span>${q.e}</span><b>${q.n}</b>${at>=0?`<i>${at+1}</i>`:''}</div><small>${q.desc}</small><small class="ski">${info(s)}${rankUps(s)?` · +${Math.round(rankUps(s)*15)}%`:''}${o.from?` · from ${o.from}`:''}${o.lock?`<br>🔒 ${o.lock}`:''}</small>`);
    if(o.known&&!fighting)c.onclick=()=>{SFX.click();setSlot(skSlot,s);skSlot=(skSlot+1)%3;refresh();};
    if(o.pt&&lv<mx&&(pts>0||!o.known)){const bt=el('button','btn sm',o.known?'⭐ Improve':'⭐ Learn');bt.disabled=pts<1;bt.onclick=e=>{e.stopPropagation();if(learnRank(s)){if(!o.known){showBanner('NEW SKILL',q.n,q.col);if(!now.includes(s)&&!fighting)setSlot(skSlot,s);}refresh();}};c.appendChild(bt);}g.appendChild(c);};
  const from=Object.fromEntries(lent),k=kit(),sps=Object.entries(k.sp);
  const learn=()=>{const l=LEARN[cl].filter(s=>!kn.includes(s));if(!l.length)return;g.appendChild(el('div','sh wide',pts>0?'⭐ Learn something new':'To learn'));for(const s of l)tile(s,{pt:1,lock:pts>0?'':'Needs a skill point'});};
  if(pts>0)learn();g.appendChild(el('div','sh wide','Yours'));
  for(const s of kn)tile(s,{known:1,from:!r[s]&&from[s],pt:!from[s]||canLearn(s)});
  if(pts<1)learn();if(sps.some(([id])=>!S.spells.includes(id)))g.appendChild(el('div','sh wide','From adventures'));
  for(const [id,s] of sps)if(!S.spells.includes(id))tile(s,{lock:UNLOCKS[id].ul});
  if(!fighting&&pts>0)scrollRow(b);comboList(b);reactList(b);note(b,'Each setup keeps its own weapon and other hand. In the Grotto the ⇄ button swaps them, also during a fight, so you can soak with one wand and burn with the other.');
  note(b,'Some gear lends you a skill while you hold it: shields, greatswords, spell books, staffs, quivers and longbows. Every path keeps its own points.');
},openSpellbook);}
let bagTab='gear',bagKind='weapon',bagItem=null;
function openBag(){openPanel('Bag',b=>{
  note(b,`<b>${esc(myName())}</b> · ${CLASSES[curCls()].e} Level <b>${S.level}</b> · 💰 <b>${S.gold}g</b> · ❤ ${maxHp()} · ⚡ ${maxEn()} · 🗡️ +${gearDmg()}`);
  tabs(b,[['gear','🛡️ Gear'],['items','🎒 Items'],['boxes','📦 Chests'],['furn','🛋️ Furniture'],['find',innerWidth<520?'🔎':'🔎 Find']],bagTab,t=>{bagTab=t;openBag();});
  if(bagTab==='gear'){const two=hands=>WEAPONS[S.weapon].hands===2,top=el('div','slots'),K=[['weapon','Weapon'],['off','Other hand'],['armor','Armor'],['ring','Ring']];
    for(const [k,l] of K){const G=GEAR[k],id=S[G.eq],it=k==='off'&&!offOn()?null:G.t[id],c=el('button','slot'+(bagKind===k?' on':''),`<small>${l}</small><span>${it?gearIcon(k,it):k==='off'&&two()?'✋':'➕'}</span><b>${it?it.n:k==='off'&&two()?'Both hands full':'Empty'}</b>`);c.onclick=()=>{bagKind=k;SFX.click();refresh();};top.appendChild(c);}b.appendChild(top);
    if(setOn())note(b,`✨ Matching set: <b>+${Math.round(SET_BONUS*100)}% damage</b>`);
    const G=GEAR[bagKind],own=S[G.own].filter(id=>canWear(G.t[id],curCls())).sort((x,y)=>(S[G.eq]===y)-(S[G.eq]===x)||(G.t[y][G.stat]||0)-(G.t[x][G.stat]||0));
    for(const id of own){const it=G.t[id],eq=S[G.eq]===id&&(bagKind!=='off'||!!offOn());const x=gearExtra(bagKind,id).replace(/<br>/g,' · ');row(b,{icon:gearIcon(bagKind,it),title:it.n,sub:gearLine(bagKind,it)+(x?`<br>${x}`:'')+(eq?'':`<br>${gearDiff(bagKind,id)}`),btns:[{l:eq?'✓ On':'Put on',off:eq,f:()=>{equipGear(bagKind,id);SFX.click();save();refresh();}}]}).classList.toggle('worn',eq);}
    if(!own.length)note(b,'Nothing for this slot yet. Marco makes it at his forge.');
    const other=Object.keys(GEAR).flatMap(k=>S[GEAR[k].own].filter(id=>GEAR[k].t[id].cost&&!canWear(GEAR[k].t[id],curCls()))).length;if(other)note(b,`${other} piece${other>1?'s':''} for other paths. Mira buys what you do not need, under 💱 Sell.`);}
  if(bagTab==='find')findBody(b);
  if(bagTab==='items'){const all=sorted(S.inv),gr=grpNow(all),l=gr==='all'?all:all.filter(id=>grpOf(id)===gr);bagBar(b);grpRow(b,all,gr,k=>{bagGrp=k;refresh();});if(l.length&&!l.includes(bagItem))bagItem=l[0];
    const two=el('div','two forge'),A=el('div'),Z=el('div','detail');A.appendChild(slotGrid(S.inv,bagSlots(),bagItem,id=>{bagItem=id;SFX.click();refresh();},false,gr));if(!l.length)b.appendChild(A);
    if(l.length){const id=bagItem,it=itemOf(id),c=el('div','gc',`<div class="gch"><span>${it.e}</span><b>${it.n}</b></div><p>In your bag: <b>${S.inv[id]}</b>${stored(id)?` · in chests: <b>${stored(id)}</b>`:''}</p>${MEALS[id]?`<p>${MEALS[id].desc}</p>`:''}${POTIONS[id]?`<p>${POTIONS[id].d}</p>`:''}${WHERE[id]?`<p>📍 ${WHERE[id]}</p>`:''}${it.sell?`<p>Sells for ${sellOf(id)}g</p>`:''}`);const r=el('div','actions');
      const B=(t,f,cl)=>{const k=el('button','btn'+(cl||''),t);k.onclick=()=>{f();};r.appendChild(k);};if(it.k==='seed'){const s=id.slice(5);B(S.seedSel===s?'✓ You plant this':'🌱 Plant this one',()=>{S.seedSel=s;SFX.click();save();refresh();});}if(MEALS[id])B('Eat',()=>{eatMeal(id);refresh();});if(POTIONS[id])B('Drink',()=>{drink(id);refresh();});if(BOMBR[id])B(S.brew.bs===id?'✓ On the 💣 button':'Put on the 💣 button',()=>{S.brew.bs=id;SFX.click();save();refresh();});
      B(S.lock[id]?'🔓 Unlock':'🔒 Lock',()=>{if(S.lock[id])delete S.lock[id];else S.lock[id]=1;SFX.click();toast(S.lock[id]?`${it.n} is locked: never used, sold or put away.`:`${it.n} can be used again.`);save();refresh();},' ghost');c.appendChild(r);Z.appendChild(c);two.appendChild(A);two.appendChild(Z);b.appendChild(two);}
    if(l.length)bagUpRow(b);}
  if(bagTab==='items'){const n=awayN();row(b,{icon:'📦',title:`Building pieces put away: ${n}`,sub:'They have their own place and take no room in your bag.',btns:n?[{l:'Show',f:openAway}]:[]});}
  if(bagTab==='boxes')boxTab(b);
  if(bagTab==='furn'){const f=Object.keys(S.furn).filter(k=>S.furn[k]>0);if(f.length){const g=el('div','grid');for(const id of f)g.appendChild(el('div','cell',`<span class="fps">${furnImg(id)}</span><b>${S.furn[id]}</b><small>${FURN[id].n}</small>`));b.appendChild(g);note(b,'Place it inside your house with 🛋️.');}else note(b,'No furniture waiting. Mira sells some, and Marco crafts glowing pieces.');}
},openBag);}
let jTab=store.get('tb_jtab','quests'),sTab=store.get('tb_stab','screen');
function openJournal(){openPanel('Journal',b=>{
  tabs(b,[['quests','📜 Quests'],['people','❤️ Islanders'],['mats','🔎 Find'],['boss','👹 Bosses'],['year','📅 Year'],['diary','📖 Diary']],jTab,t=>{jTab=t;store.set('tb_jtab',t);openJournal();});
  if(jTab==='quests'){
  b.appendChild(el('div','sh','Right now'));{const r=readyPlots(),t=thirstyPlots(),g=S.plots.map((p,i)=>[p,i]).filter(([p])=>p.c&&p.w&&!plotReady(p)).sort((x,y)=>(cropLeft(x[0]))-(cropLeft(y[0])));
    if(r.length)row(b,{icon:'🌱',title:'Ready to harvest',sub:cropNames(r)}).classList.add('hot');
    if(t.length)row(b,{icon:'💧',title:'Waiting for water',sub:cropNames(t)});
    if(g.length)row(b,{icon:ITEMS[g[0][0].c].e,title:`Growing: ${g.length} crop${g.length>1?'s':''}`,sub:`Next is ${ITEMS[g[0][0].c].n} in <b data-left="${g[0][1]}">${clock(cropLeft(g[0][0]))}</b>`});
    const j=S.forgeJob;if(j){const it=GEAR[j.kind].t[j.id],ok=jobReady();const q=row(b,{icon:'🔨',title:it.n,sub:ok?'Finished. Marco sent it over.':`On the anvil: <b data-left="job">${clock(jobLeft())}</b> to go`,btns:ok?[{l:'Collect',f:()=>{forgeCollect();refresh();}}]:[]});if(ok)q.classList.add('hot');}
    barnJournal(b);if(!r.length&&!t.length&&!g.length&&!j)note(b,'Nothing growing and nothing on the anvil. Plant some seeds or order gear, and this page keeps track of it.');}
  b.appendChild(el('div','sh',`Quests (${S.quests.length}/${QUESTS.length} done)`));if(S.quests.length>=QUESTS.length)note(b,'🏆 Every quest complete. You truly bound the tide.');
  QTRACKS.forEach((t,k)=>{const aq=activeQuests(k);if(!aq.length)return;b.appendChild(el('div','qh',t[0]));for(const q of aq)questRow(b,q);});
  }
  if(jTab==='people'){
  {const q=FOLKS.reduce((a,id)=>a+taleHeard(id),0);row(b,{icon:'📖',title:`Stories: ${q} of 20`,sub:'Everybody knows one piece of why the people left.',btns:[{l:'Open',f:openTales}]});}
  for(const id of FOLKS){const n=FOLK[id];row(b,{face:id,title:`${n.n} · ${n.role}`,sub:`<span class="hearts">${heartRow(id)}</span>${taleReady(id)?' · 📖 has something to tell':S.talked[id]===S.day?' · talked today':' · 💬 not talked today'}<br>🎂 ${SEAS[BDAY[id][0]].n}, day ${BDAY[id][1]}`});}
  lovePeople(b);
  }
  if(jTab==='mats'){
  findBody(b);
  }
  if(jTab==='boss'){
  rareBook(b);
  b.appendChild(el('div','sh','The bosses remember'));
  for(const k of deepK()){const m=S.mem[k],L=BOSSLINES[k];if(!m.attempts){row(b,{icon:'❔',title:{warden:'Something waits on B5',serpent:'Something sleeps on B10',mother:'A light shines on B15',keeper:'Something rings on B20',titan:'Something sleeps in the temple beside the Grotto'}[k],sub:'Not met yet'});continue;}
    const fav=Object.keys(m.use).sort((a,c)=>m.use[c]-m.use[a])[0];row(b,{icon:{warden:'👹',serpent:'🐍',mother:'🏮',keeper:ITEMS.bronze.e,titan:'🗿'}[k],title:L.name,sub:`${m.attempts} attempt${m.attempts===1?'':'s'} · ${m.wins} win${m.wins===1?'':'s'}${m.use[fav]?` · thinks you love ${SK[fav].name}`:''}${m.feared?` · fears your ${SK[m.feared].name}`:''}${m.lastDeath?` · last got you with ${m.lastDeath}`:''}`});}
  {const l=Object.keys(MOBN).filter(k=>k!=='titan'&&(knows(k,1)||knows(k,2)||knows(k,8)||knows(k,16)||(S.mem[k]&&S.mem[k].attempts)));b.appendChild(el('div','sh','Weak spots'));if(!l.length)note(b,'Hit monsters with different elements. What they fear and what they shrug off is written down here. The monsters before a boss share its weakness.');
    if(l.length){const g=el('div','weak');for(const k of l)g.appendChild(el('div','',`<b>${MOBN[k]}</b><span>▲ ${knows(k,1)?elTag(WEAK[k][0]):'?'}<br>▲ ${knows(k,8)?elTag(WEAK[k][2]):'?'}</span><span>▼ ${knows(k,2)?elTag(WEAK[k][1]):'?'}<br>▼ ${knows(k,16)?elTag(WEAK[k][3]):'?'}</span>`));b.appendChild(g);note(b,`▲ takes ${Math.round((EL_UP-1)*100)}% more damage, ▼ takes ${Math.round((1-EL_DOWN)*100)}% less. Every weapon keeps its own element.`);reactList(b);note(b,FIGHTTIPS);for(const k in OPENINGS)if(S.mem[k].attempts)note(b,`💡 <b>${MOBN[k]}:</b> ${knowsR(k)?`<b>${reactTag(WEAKR[k])}</b> (${reactHow(WEAKR[k])}) or <b>${reactTag(WEAKR2[k])}</b> (${reactHow(WEAKR2[k])}) cracks its guard. `:''}${OPENINGS[k]}`);if(S.maxFloor>=20)note(b,'From B20 down every boss has something new: '+Object.values(TWISTS).map(t=>`${t.e} ${t.n}`).join(', ')+'.');}}
  foePage(b);
  }
  if(jTab==='year')yearTab(b);
  if(jTab==='diary'){
  introRow(b);
  paperRows(b);
  if(S.log.length){b.appendChild(el('div','diary',S.log.slice(0,14).map(l=>`<div><span>${l.e}</span><p>${l.s}<small>Day ${l.d}, ${fmtTime(l.m)}</small></p></div>`).join('')));}
  b.appendChild(el('div','sh','Stats'));const st=S.stats;note(b,`📅 Day ${S.day} · 🌱 ${st.planted} planted · 📦 ${st.shipped} shipped · 🍲 ${st.cooked} cooked<br>⚔️ ${st.kills} defeated · 💀 ${st.deaths} deaths · 🕳️ deepest B${S.maxFloor} · 💰 ${st.earned}g earned total<br>🏠 ${comfort()} comfort (${COMFORT_TIERS[comfortTier(comfort())].n}) · 🌷 ${gBeauty} garden beauty (${GLEVELS[gLevel()].n})`);
  }
},openJournal);}
/* shown once to players from before 1.8 */
function openNewIsles(){delete S.newIsles;save();openPanel('Your island has changed',b=>{note(b,'Your home now lies on <b>Long Meadow</b>, with a natural coast around it. Everything you built came along. You can stay, or start a second home on one of the other islands and travel between them.');
  isleCards(b,()=>openCharacter(false,'isle'));const r=el('div','actions sticky');const l=el('button','btn ghost','👤 Change my look');l.onclick=()=>openCharacter(false,'look');r.appendChild(l);const d=el('button','btn big','Stay here');d.style.flex='1';d.onclick=closePanel;r.appendChild(d);b.appendChild(r);});}
function openSettings(t){if(typeof t==='string')sTab=t;openPanel('Settings',b=>{
  const pickRow=(icon,title,sub,opts,cur,set)=>{const r=row(b,{icon,title,sub});const c=el('div','chips');opts.forEach(([v,l])=>{const q=el('button','chip'+(v===cur?' on':''),l);q.onclick=()=>{SFX.click();set(v);saveUI();refresh();};c.appendChild(q);});r.querySelector('.rt').appendChild(c);};
  tabs(b,[['screen','📱 Screen'],['play','🎮 Playing'],['sound','🎵 Sound'],['me','🏝️ Island and saves']],sTab,t=>{store.set('tb_stab',t);openSettings(t);});
  if(sTab==='screen'){
  row(b,{icon:'⛶',title:'Full screen',sub:inFull()?'On':'Hides the bars around the game where the app or browser allows it',btns:[{l:inFull()?'Leave':'Turn on',f:tryFull}]});
  pickRow('👆','Start in full screen','Your first tap on the game also hides the bars.',[[1,'Yes'],[0,'No']],UIP.full===0?0:1,v=>UIP.full=v);
  pickRow('🔆','Light','How dark the Grotto and the night get. Sunlight is for playing outdoors.',LIGHTS.map((l,i)=>[i,l.n]),UIP.light,v=>UIP.light=v);
  pickRow('🎨','Colours','Vivid makes everything deeper and brighter. Soft is how it looked before.',[[1,'Vivid'],[0,'Soft']],vivid(),v=>UIP.vivid=v);
  pickRow('🌸','Petals, leaves and snow','What the wind carries past in spring, autumn and winter.',[[1,'Show'],[0,'Hide']],UIP.air===0?0:1,v=>UIP.air=v);
  pickRow('🔭','View','The mouse wheel, or + and - on a keyboard, does the same. Whole steps, so every pixel stays sharp.',[[-1,'Far'],[0,'Normal'],[1,'Near']],(l=>playSize()<homeSize()?-1:playSize()>homeSize()?1:0)(),v=>UIP.zm=v);
  pickRow('❤️','Status bar','',[[0.85,'Small'],[1,'Normal'],[1.25,'Large']],UIP.hud,v=>UIP.hud=v);
  pickRow('🕹️','Buttons','See-through buttons hide less of the fight.',[[1,'Solid'],[0.7,'See-through'],[0.45,'Faint']],UIP.see,v=>UIP.see=v);
  row(b,{icon:'🎛️',title:'Move buttons, status bar and map',sub:'Drag everything to where your thumbs like it. Portrait and landscape are kept apart.',btns:[{l:'Arrange',f:startArrange}]});
  pickRow('🗺️','Map in the Grotto','',[[1,'Show'],[0,'Hide']],UIP.map,v=>UIP.map=v);
  row(b,{icon:'✏️',title:'My drawings',sub:'Swap any item icon for one you drew yourself',btns:[{l:'Open',f:openArt}]});
  }
  if(sTab==='play'){
  pickRow('👋','Introductions','The first visit to a place gets a few words from an islander. All of them are in ☰ Menu, Journal, Diary to read again.',[[0,'On'],[1,'Off']],S.intro.off?1:0,v=>{if(v)S.intro.off=1;else delete S.intro.off;save();});
  pickRow('✅','Building','First look, then build: green builds it, red cancels.',[[1,'Ask before building'],[0,'Build at once']],UIP.two===0?0:1,v=>{UIP.two=v;pendDrop();});
  pickRow('🗺️','View while building','The floor plan shows every wall as one tile, from straight above. F switches it on a keyboard.',[[null,'By itself for houses'],[true,'Always floor plan'],[false,'Always normal']],UIP.flat===undefined?null:UIP.flat,v=>UIP.flat=v);
  pickRow('▦','Grid while building','Clear also counts the tiles of your house from both sides and marks the middle.',[[2,'Clear'],[1,'Soft'],[0,'Off']],gridMode(),v=>UIP.grid=v);
  pickRow('🏠','Roofs of your buildings','You can also give every house its own roof: hold a wall, then tap Roof.',[['on','Open only when I go in'],['near','Open when I come near'],['off','Always off']],roofMode(),v=>UIP.roof=v);
  pickRow('😴','2am','Asleep on the spot costs some gold and energy, as in Stardew Valley. Or the night simply goes on until sunrise.',[[0,'Fall asleep'],[1,'Stay up']],S.no2?1:0,v=>{if(v)S.no2=1;else{delete S.no2;S.min=Math.min(S.min,1500);}save();});
  pickRow('🍲','Eat button','One tap eats what you ate or drank last. Hold the button for the list. On a keyboard it is Q.',[[0,'Opens the list'],[1,'One tap eats']],UIP.merge?1:0,v=>UIP.merge=v);
  pickRow('🎒','Item bar','Seeds and meals at the bottom of the screen, one tap away.',[[1,'Show'],[0,'Hide']],UIP.bar===0?0:1,v=>UIP.bar=v);
  row(b,{icon:'🎮',title:'Controller',sub:padState(),btns:[{l:'Open',f:openPad}]});
  b.appendChild(el('div','sh','Controls'));note(b,'Drag the left side to move · <b>Act</b> to interact · your class skills on the right in the Grotto · 🍲 Eat for buffs.<br><b>Hold</b> any object, furniture or building at home to move and turn it. While building you can walk too, with the small stick or WASD. Drag to slide the map, two fingers or the mouse wheel zoom, a tap places. <b>⬚ Select</b> chooses many pieces at once.<br><b>Keep Act pressed</b> and walk to plant, water or harvest a whole row.<br><b>Item bar:</b> tap a seed to choose it, tap a meal twice to eat it (once in the Grotto).<br><b>⇄ Set</b> swaps between your two setups in a fight, weapon and skills together.<br>Mouse wheel: nearer and farther. Shift and the wheel: next piece while you build on foot.<br>Keyboard: WASD move, X swap setup, 1 to 8 item bar, E act, J attack, L second attack, K dash or teleport, F special, Q eat, B bag, + and - view. While building: R turn, C colour, Z undo, X put away, G select many. Arrows and Enter work in menus.<br>Controller: see 🎮 Controller in the menu.');
  }
  if(sTab==='sound'){
  pickRow(VOL.s&&!muted?'🔊':'🔇','Sounds','',VOLS,muted?0:VOL.s,v=>setVol('s',v));
  pickRow('🎵','Music',MUS.on&&!muted&&MUS.track?`Now playing: ${TRACKS[MUS.track].name}`:'',VOLS,muted||!MUS.on?0:VOL.m,v=>setVol('m',v));
  note(b,'Original 8-bit soundtrack: <b>Sunfruit Shuffle</b> (island days), <b>Lantern Glow</b> (home & night), <b>Echoes Below</b> (the Grotto, faster during boss fights).');
  }
  if(sTab==='me'){
  row(b,{icon:'👤',title:myName()===S.name?esc(S.name):'You',sub:'Name, body, hair and clothes',btns:[{l:'Change',f:()=>openCharacter(false,'look')}]});
  row(b,{icon:'🏝️',title:`Your island: ${ISLES[S.isle].n}`,sub:'Travel to another island. Each one keeps its own buildings.',btns:[{l:'Travel',f:()=>openCharacter(false,'isle')}]});
  if(finOffer())row(b,{icon:'🏠',title:'Furnish your house',sub:'Fills in what is still empty. You look first, then decide.',btns:[{l:'Open',f:openFinish}]});
  row(b,{icon:'🛏️',title:'Where you wake up',sub:wakeName(),btns:[{l:'Choose',f:openWake}]});
  b.appendChild(el('div','sh','Characters'));row(b,{icon:'👥',title:`Playing as ${esc(myName())}`,sub:plWhere(),btns:[{l:'Characters',f:toChars}]});if(ON)row(b,{icon:'🔑',title:ON.user?'Your account':'Play on every device',sub:ON.user?esc(ON.user.email||''):'A free account keeps your island safe.',btns:[{l:ON.user?'Open':'Log in',f:ON.open}]});if(ON&&ON.canInst())row(b,{icon:'📲',title:'Install the app',sub:'Its own icon, full screen, and it opens without internet.',btns:[{l:'Install',f:ON.inst}]});
  b.appendChild(el('div','sh','Save backup'));note(b,'Your game saves by itself. Copy this code to keep a spare, or to bring this island to a browser where you are not signed in.');
  const ta=el('textarea','code');ta.value=btoa(unescape(encodeURIComponent(JSON.stringify(S))));ta.readOnly=true;b.appendChild(ta);
  const r=el('div','actions');const cp=el('button','btn','Copy code');cp.onclick=()=>{ta.select();try{navigator.clipboard.writeText(ta.value);toast('Save code copied.');}catch(e){document.execCommand('copy');}};r.appendChild(cp);b.appendChild(r);
  const ti=el('textarea','code');ti.placeholder='Paste a save code here to load it';b.appendChild(ti);const r2=el('div','actions');const ld=el('button','btn','Load code');
  ld.onclick=()=>{try{const s=readCode(ti.value);noSave=true;store.set(SKEY,s);{const e=plNow();if(e){e.at=Date.now();e.sum=plSum(s);plStore();}}location.reload();}catch(e){ld.textContent='That code did not work';setTimeout(()=>{ld.textContent='Load code';},2500);}};r2.appendChild(ld);b.appendChild(r2);
  b.appendChild(el('div','sh','Danger zone'));const r3=el('div','actions');const rs=el('button','btn red','Delete this character');rs.onclick=()=>{SFX.click();save();openDelete(CUR);};r3.appendChild(rs);b.appendChild(r3);
  }
},()=>openSettings());}
function refreshSettings(){refresh();}
/* ---------- the back button of the phone closes what is open first. Only from the bare game, pressed twice, it leaves ---------- */
let HBK=false,HBQ=0;
function hbPush(){if(HBK)return;try{history.pushState({tb:1},'');HBK=true;}catch(e){}}
function backStep(){if(vis('#modal')){if(HELLO.making&&!started){const k=[...document.querySelectorAll('#modal .btn.ghost')].find(b=>b.textContent==='Back');if(k)k.click();else $('#modal .px:last-child').click();}else goBack();return true;}
  if(pendN()){planNo();return true;}if(buildMode){endBuild();return true;}if(handOn()){handOff();return true;}if(FISHING){fishStop();return true;}return false;}
addEventListener('popstate',()=>{if(!HBK)return;HBK=false;if(backStep()){hbPush();return;}if(started&&time-HBQ>3){HBQ=time;toast('Press back once more to leave the game.');setTimeout(()=>{if(started)hbPush();},3000);}});
/* which weapon you own has the right element, even if it is a lower one */
function weakHave(k){const w=[WEAK[k][0],WEAK[k][2]],ok=id=>w.includes(gearEl('weapon',id)),l=S.weapons.filter(id=>WEAPONS[id]&&(!WEAPONS[id].cls||WEAPONS[id].cls===S.cls)&&ok(id));if(!l.length)return'';const id=ok(S.weapon)?S.weapon:bestGear(WEAPONS,l,'dmg',S.cls);return ` <b>Your ${WEAPONS[id].n}</b> has ${elTag(gearEl('weapon',id))}${id===S.weapon?', a good choice':', try it'}.`;}
function showDeath(who,msg){const d=$('#death');d.style.display='flex';d.innerHTML='';const box=el('div','dbox');box.appendChild(el('div','dt','YOU BLACKED OUT'));
  if(who)box.appendChild(el('div','dw',`${who}:`));box.appendChild(el('div','dm',`“${msg}”`));
  if(who){const k=Object.keys(BOSSLINES).find(q=>BOSSLINES[q].name===who);box.appendChild(el('div','da',`Attempt #${S.mem[k].attempts}`));}
  if(who){const k=Object.keys(BOSSLINES).find(q=>BOSSLINES[q].name===who);box.appendChild(el('div','da',k==='titan'?`💡 ${{slam:'Fists up means: get OUT of the circle.',toll:'Chest open means: get INTO the circle.'}[P.lastHitBy]||'Stand on the edge of the circle, then one step in or out is enough.'} At half health hit each Mender once. The shield needs the reaction it shows, and the wells lend you the elements.`:`💡 ${who} is weak to <b>${elTag(WEAK[k][0])}</b> and <b>${elTag(WEAK[k][2])}</b>, and resists ${elTag(WEAK[k][1])} and ${elTag(WEAK[k][3])}.${weakHave(k)} <b>${reactTag(WEAKR[k])}</b> (${reactHow(WEAKR[k])}) breaks its guard. ${OPENINGS[k]}`));}
  box.appendChild(el('div','da','You will lose 10% of your gold. Items are kept.'));
  const bt=el('button','btn big','Respawn');bt.style.opacity='0';bt.disabled=true;setTimeout(()=>{bt.style.opacity='1';bt.disabled=false;},900);bt.onclick=()=>{d.style.display='none';respawn();};box.appendChild(bt);d.appendChild(box);}
function openEnding(){openPanel('The tide is bound',b=>{note(b,`<div class="ending">🌊 <b>TIDEBOUND</b> 🌊<br><br>The Tide Serpent sinks into the deep, and the sea goes quiet for the first time in a hundred years. Mira says the fishermen are already singing about a farmer with a ${WEAPONS[S.weapon].n}.<br><br>Days: <b>${S.day}</b> · Deaths: <b>${S.stats.deaths}</b> · Warden attempts: <b>${S.mem.warden.attempts}</b> · Serpent attempts: <b>${S.mem.serpent.attempts}</b><br><br>The Grotto keeps going below B10. Down there, they remember everything.</div>`);
  const r=el('div','actions');const k=el('button','btn big','Keep playing');k.onclick=closePanel;r.appendChild(k);b.appendChild(r);});}

/* ---------- build mode ---------- */
function endBuild(force){swGone();if(force!==true&&planAsk())return;INP=false;if(scene==='island'){gTool='pan';gSel=null;gPick=null;gTouch=null;gGhost=null;gCam=null;gUndo=[];}else{putBack();hCam=null;cotFree(true);}buildMode=false;stickUp();selClear();renderGarden.mini=undefined;$('#drawer').classList.remove('mini');buildSel=null;buildHover=null;$('#drawer').style.display='none';updateTopbar();save();}
const topW=()=>{const t=$('#topbar');return t?t.offsetWidth+12:200;};
function updateTopbar(){const t=$('#topbar');if(!t)return;t.innerHTML='';if(!started||buildMode||ARR||EYE||INTRO)return;const add2=(ic,f,n,l)=>{const b=el('button','tb',ic);b.setAttribute('aria-label',l);b.onclick=e=>{e.stopPropagation();audio();SFX.click();f();};if(n)b.appendChild(el('span','badge',String(n)));t.appendChild(b);};
  if(scene==='house'&&HM===S)add2('🛋️',startBuild,0,'Decorate');if(showFull())add2('⛶',tryFull,0,'Full screen');add2('🎒',openBag,bagFull()?'!':0,'Bag');add2('☰',openMenu,Math.max(0,badgeN),'Menu');}
function openMenu(){openPanel('Menu',b=>{let g;const G=t=>{b.appendChild(el('div','sh',t));g=el('div','tiles');b.appendChild(g);},T=(e,l,f,n)=>{const q=el('button','tile',`<span>${e}</span>${l}`);if(n>0||n==='!')q.appendChild(el('i','badge',String(n)));q.onclick=()=>{SFX.click();f();};g.appendChild(q);return q;};
    G('Your island');T('🔎','Find',()=>openFind(''));T('📜','Journal',openJournal,badgeN);T('🌴','Island life',openLife,openPerks());T('🐚','Collection',openMuseum);T('🎯','My plan',()=>openPlan(),goalReady()||(shopOK()?'!':0));T('🐾','Pet',openPal,!S.pal&&S.day>1&&HM===S?1:0);T('📷','Picture',openPhoto);T('🧒🏽','Kids',openKids,kidRoom()>kids().length&&!kids().length&&HM===S?1:0);G('You and others');T('📖','Skills',openSpellbook);T('👤','You',()=>openCharacter(false));T('🏝️','Characters',toChars);T('👥','Friends',openFriends,CO.peers.size);if(MKT&&scene!=='dungeon')T('🤝',"Mira's market",openMarket,MKT.news);
    G('Screen and buttons');T('⛶',inFull()?'Leave full screen':'Full screen',()=>{const on=inFull();if(!on)closePanel();tryFull();if(on)refresh();});T(['🌙','🔆','☀️'][UIP.light],`Light: ${LT().n}`,()=>{UIP.light=(UIP.light+1)%3;saveUI();refresh();});T('🎛️','Move buttons',startArrange);T('🎮','Controller',openPad);if(ON&&ON.canInst())T('📲','Install app',ON.inst);T('⚙️','Settings',openSettings);
    if(scene==='dungeon')note(b,'Playing in the sun? Set the light to <b>Sunlight</b>.');},openMenu);}
const GAME_LINK=ON?location.origin+location.pathname:'https://claude.ai/artifact/XJTrMLMG6Mf5s9vuAoHdaZ';
async function copyText(t,msg){try{await navigator.clipboard.writeText(t);toast(msg);return;}catch(q){}const x=el('textarea');x.value=t;x.style.cssText='position:fixed;top:0;left:0;opacity:0';document.body.appendChild(x);x.select();let ok=false;try{ok=document.execCommand('copy');}catch(q){}x.remove();toast(ok?msg:'Copying did not work here.');}
const saveCode=()=>btoa(unescape(encodeURIComponent(JSON.stringify(S))));
function openFullHelp(){openPanel('Full screen',b=>{note(b,'This app keeps its own bar above the game. A browser such as Chrome or Brave does not, so play it there:');
  const num=n=>`<span class="num">${n}</span>`,st=(n,t,s,l,f)=>row(b,{icon:n,title:t,sub:s,btns:l?[{l,f}]:[]});
  st(num(1),'Open the game in Chrome or Brave','Copy the link, paste it in the address bar and sign in with the same account.','Copy link',()=>copyText(GAME_LINK,'Link copied. Paste it in your browser.'));
  st(num(2),'Tap to start','The first tap fills the whole screen by itself.');
  st(num(3),'Bring your save, once','Signed in, your island comes along by itself. If not, copy this code, and in the browser paste it under ☰ Settings, Island and saves, and tap Load code.','Copy save',()=>copyText(saveCode(),'Save code copied. Load it in your browser under Settings.'));
  note(b,'Without an account, play in that one browser from then on, because the two saves do not follow each other. Visiting friends works there too, as long as you are signed in.');},openFullHelp);}

/* ---------- loop ---------- */
setHome(S);coInit();clInit();
let last=performance.now();
function loop(now){const dt=clamp((now-last)/1000,0,0.05);last=now;time+=dt;xMid();introTick(dt);
  if(paused&&toastMsg&&!INTRO&&!coBusy()){toastMsg.t-=dt;if(toastMsg.t<=0)toastMsg=null;}
  try{padTick(dt);eatTick();holdTick(dt);houseTick(dt);farmHoldTick(dt);toolTick(dt);handTick();planTick();finTick();if(started)barnTick(dt);if(started)tickTimers(dt);coTick(dt);if(started&&(!paused||coBusy())&&!buildMode&&!sleepFade){if(freezeT>0&&!coBusy())freezeT-=dt;else{let k=1;if(SLOWMO>0){SLOWMO-=dt;if(!coBusy())k=0.35;}update(dt*k);}}else if(!paused){updateCommon(dt);buildWalk(dt);}
    cx.setTransform(DPR,0,0,DPR,0,0);const dn=drawWorld();drawHUD(dn);drawHold();updateMusic(dt);}catch(err){console.error(err);}
  requestAnimationFrame(loop);}
ALLIN=true;fixLate(S);buildPlayerSprites();goIsland();P.hp=maxHp();P.en=maxEn();updateTopbar();helloShow();charsStart();addEventListener('resize',()=>{if(!started)helloDraw();});requestAnimationFrame(loop);
