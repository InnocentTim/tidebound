/* ================= TIMERS: crops and forge work run on real seconds, also while menus are open or the game is closed ================= */
const FORGE_SECS={weapon:[5,20,45,75,120],tier:[15,20,45,90]};
const forgeSecs=(kind,it)=>(pk('build',6,1)?0.7:1)*forgeSecs0(kind,it);
const forgeSecs0=(kind,it)=>kind==='weapon'?FORGE_SECS.weapon[it.rank]:it.tier?FORGE_SECS.tier[it.tier]:it.hp>=100?75:it.hp>=60?40:20;
const clock=s=>{s=Math.max(0,Math.ceil(s));return s<60?`${s}s`:`${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`;};
const jobLeft=()=>S.forgeJob?clamp((S.forgeJob.ready-Date.now())/1000,0,S.forgeJob.total):0;
const jobReady=()=>!!S.forgeJob&&jobLeft()<=0;
const plotReady=p=>!!p.c&&p.d>=CROPS[p.c].secs;
const readyPlots=()=>S.plots.filter(plotReady);
const thirstyPlots=()=>S.plots.filter(p=>p.c&&!p.w&&!plotReady(p));
Object.assign(SFX,{
  ready:()=>{[784,988,1319].forEach((f,i)=>tone(f,0.22,'sine',0.055,0,i*0.09));tone(1568,0.5,'sine',0.03,0,0.3);},
  remind:()=>{tone(988,0.18,'sine',0.035);tone(1319,0.3,'sine',0.03,0,0.14);},
  hammer:()=>{tone(1450,0.09,'square',0.035,-500);tone(2300,0.16,'triangle',0.03,-300);noise(0.05,0.1,3000);},
  sizzle:()=>noise(0.35,0.05,4200),
  pluck:()=>{noise(0.07,0.09,900,'bandpass');tone(330,0.07,'triangle',0.06,260);[660,990,1320].forEach((f,i)=>tone(f,0.09,'triangle',0.045,0,0.06+i*0.06));},
  drip:()=>{for(let i=0;i<5;i++)tone(900+Math.random()*700,0.05,'sine',0.035,-300,i*0.045);noise(0.3,0.05,1400,'bandpass');},
  dig:()=>{noise(0.09,0.12,500,'lowpass');tone(150,0.08,'triangle',0.07,-50);tone(520,0.06,'triangle',0.04,120,0.1);}
});
/* journal diary: newest first, kept in the save */
function logIt(e,s){S.log.unshift({e,s,d:S.day,m:Math.round(S.min)});if(S.log.length>40)S.log.length=40;}
function forgeStart(kind,id){const it=GEAR[kind].t[id],t=forgeSecs(kind,it);pay(it.cost,disc(it.gold));S.forgeJob={kind,id,ready:Date.now()+t*1000,total:t};SFX.hammer();setTimeout(SFX.hammer,220);setTimeout(SFX.hammer,440);logIt('🔨',`Marco started on your ${it.n}.`);save();}
let newsHeld=0,tickT=0,remindT=0,badgeN=-1;
function growBy(sec){let n=0;const cr=S.deco.filter(o=>o.t==='scarecrow');for(const p of S.plots.concat(farBeds)){if(p.c&&!p.w&&!plotReady(p)&&underGlass(p))p.w=true;if(!p.c||!p.w||plotReady(p))continue;const c=CROPS[p.c];p.d=Math.min(c.secs,p.d+sec*growRate(p,cr));if(plotReady(p)){n++;p.w=false;p.seen=0;}}return n;}
function cropNames(ps){const m={};for(const p of ps)m[p.c]=(m[p.c]||0)+1;return Object.keys(m).map(c=>`${ITEMS[c].e} ${m[c]} ${ITEMS[c].n}`).join(', ');}
function tickTimers(dt){
  tickT+=dt;if(tickT<0.25)return;const gap=tickT;tickT=0;
  const now=Date.now(),sec=clamp((now-(S.tick||now))/1000,0,1e7),away=sec>30;S.tick=now;
  const n=growBy(sec);let news=null;bigCheck();
  if(n||S.plots.some(p=>plotReady(p)&&!p.seen)){const ps=readyPlots().filter(p=>!p.seen);ps.forEach(p=>p.seen=1);const nm=cropNames(ps);logIt('🌱',`Ready to harvest: ${nm}.`);news=`${away?'While you were away: ':''}${nm} ready to harvest!`;}
  if(jobReady()&&!S.forgeJob.told){S.forgeJob.told=1;const nm=GEAR[S.forgeJob.kind].t[S.forgeJob.id].n;logIt('🔨',`Marco finished your ${nm}. Collect it at the forge or from this journal.`);news=(news?news+' · ':'')+`🔨 ${nm} is done!`;}
  if(news){remindT=0;if(scene==='dungeon')newsHeld=1;else{SFX.ready();toast(news);}save();}
  if(newsHeld&&started&&scene!=='dungeon'&&!dead){newsHeld=0;const r=readyPlots(),j=jobReady();if(r.length||j){SFX.ready();toast([r.length?`${cropNames(r)} ready to harvest`:'',j?`🔨 ${GEAR[S.forgeJob.kind].t[S.forgeJob.id].n} is done`:''].filter(Boolean).join(' · '));}}
  /* a gentle reminder while something is waiting, never during a boss fight */
  const waiting=readyPlots().length+(jobReady()?1:0);
  if(waiting&&started&&scene!=='dungeon'&&!dead&&!paused&&!FISHING){remindT+=gap;if(remindT>75){remindT=0;SFX.remind();trackPulse=2.4;}}
  if(waiting!==badgeN){badgeN=waiting;updateTopbar();}
  for(const q of document.querySelectorAll('[data-left]')){const v=q.dataset.left==='job'?jobLeft():(()=>{const p=S.plots[+q.dataset.left];return p.c?cropLeft(p):0;})();q.textContent=clock(v);if(v<=0&&!$('.work')){refresh();break;}}
}
/* short jobs done on the spot: a progress bar with sound, then the result */
function work(label,secs,snd,every,fn){if($('.work'))return;const w=el('div','work',`<div class="wbox"><b>${label}</b><div class="wbar"><i></i></div></div>`);$('#modal .panel').appendChild(w);const bar=w.querySelector('i');bar.style.transitionDuration=secs+'s';requestAnimationFrame(()=>requestAnimationFrame(()=>{bar.style.width='100%';}));
  SFX[snd]();const iv=setInterval(()=>SFX[snd](),every*1000);setTimeout(()=>{clearInterval(iv);w.remove();fn();},secs*1000);}
/* small tracker under the status box; tap it to open the journal */
let planR=null;
function trackerLines(){const p=planLines();return p.length?[...p,...trackLines().slice(0,2)]:trackLines();}
function trackLines(){const a=[];festLines(a);xHud(a);const r=readyPlots().length,t=thirstyPlots().length,g=S.plots.filter(p=>p.c&&p.w&&!plotReady(p));
  if(r)a.push([`🌱 ${r} ready to harvest`,'#ffe066']);else if(t)a.push([`💧 ${t} need${t>1?'':'s'} water`,'#90e0ef']);else if(g.length)a.push([`🌱 next in ${clock(Math.min(...g.map(cropLeft)))}`,'#d8f3dc']);
  if(S.forgeJob)a.push(jobReady()?[`🔨 forge ready`,'#ffe066']:[`🔨 ${clock(jobLeft())}`,'#ffddb0']);barnLines(a);const q=goalNow();if(q)return[[`📜 ${q.t.length>(land()?44:34)?q.t.slice(0,land()?42:32)+'…':q.t}`,'#fff3b0'],...a.slice(0,2)];return a.slice(0,3);}
let trackRect=null,trackPulse=0;
function drawTracker(y,x){trackRect=null;if(scene==='dungeon'||FISHING||buildMode)return;if(trackPulse>0)trackPulse-=0.016;const a=trackerLines();if(!a.length)return;cx.font='800 11px system-ui';const y0=y;planR=null;const own=planLines().length;for(const [s,c] of a){const w=cx.measureText(s).width+18;woodRect(x+2,y,w,21,trackPulse>0&&Math.sin(time*9)>0?'#96601c':'#4a2812',5);label(s,x+11,y+14.5,11,c,'left',800);if(own&&y===y0)planR=[y0-3,y0+24];y+=26;trackRect={x:x-8,y:y0-4,w:Math.max(w+20,trackRect?trackRect.w:0),h:y-y0+6};}}
