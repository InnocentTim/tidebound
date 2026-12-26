/* ================= DAYS: a slower clock, 2am, and the house you wake up in ================= */
/* 6am to 2am takes a bit over 13 minutes. In the Grotto the clock runs at half speed, and it stands still in a boss fight, with friends in the Grotto, in menus and while you build */
const DAYRATE=1.5,LATE=1560;
const clockRate=()=>fighting||(scene==='dungeon'&&D&&D.boss&&D.boss.alive)||(CO.run&&scene==='dungeon')?0:scene==='dungeon'||FISHING?0.5:1;/* an evening at the water lasts twice as long */
function clockTick(dt){const a=S.min,k=clockRate();S.min+=dt*DAYRATE*k;if(S.no2){if(S.min>=1800)newDay(false);return;}
  const at=m=>a<m&&S.min>=m;if(at(1440)){toast('🌙 It is midnight. At 2am you fall asleep wherever you are.');tone(392,0.3,'sine',0.05,0);tone(330,0.4,'sine',0.05,0,0.3);}if(at(1500))toast(scene==='dungeon'?'🥱 1am. Finish up and take a blue portal home.':'🥱 1am. You can hardly keep your eyes open. Time for bed.');if(at(1540))toast('😴 Almost 2am! Get to a bed.');
  if(S.min>=LATE){if(HM!==S&&!away()||sleepFade>0||P.hp<=0||dead){S.min=LATE-0.01;return;}passOut();}}
/* 2am: somebody carries you home. It costs a little gold, and you start the day tired */
function passOut(){const lost=Math.min(1000,Math.floor(S.gold*0.1)),deep=scene==='dungeon'&&D?D.floor:0;S.gold-=lost;if(FISHING)fishStop();handOff();fighting=false;SFX.sleep();sleepFade=2.4;S.min=LATE-0.01;S.stats.late=(S.stats.late||0)+1;
  setTimeout(()=>{landOff();newDay(false);P.buff=null;potsOff();P.en=Math.round(maxEn()/2);P.hp=Math.max(P.hp,Math.round(maxHp()/2));P.inv=1.5;toHome(true);const who=deep?'Marco':'Teo';logIt('😴',`You fell asleep at 2am${deep?` in ${flName(deep)}`:''}. ${who} carried you home.`);
    showBanner('YOU FELL ASLEEP',`${who} carried you home${lost?` · -${lost}g`:''} · half energy`,'#cdb4db');toast('In bed before 2am you wake up rested, with everything on the field and the anvil 10 minutes further.');save();},900);}

/* ---------- the house you wake up in ---------- */
const wakeObj=()=>S.deco.find(o=>o.wk);
function houseBed(h){return S.deco.find(o=>DECO[o.t].sleep&&ROOMAT.get(gk(o.x,o.y))===h);}
/* a free floor tile, as close to (x, y) as possible */
function freeFloor(h,x,y){let b=null,bd=1e9;for(const [a,c] of h.rooms){if(!freeTile(a,c))continue;const d=Math.hypot(a-x,c-y);if(d<bd){bd=d;b=[a,c];}}return b?{x:(b[0]+0.5)*T,y:(b[1]+0.5)*T}:null;}
function wakeAt(o){findHouses();if(!o)return null;const d=dd(o);if(DECO[o.t].home){const r=o.r||0;return r&1?{x:(r===1?o.x+d.w:o.x)*T+(r===1?20:-20),y:(o.y+d.h*0.62)*T}:{x:(o.x+d.w/2)*T,y:(o.y+d.h)*T+24};}
  const h=houseAt((o.x+0.5)*T,(o.y+0.5)*T);if(h){if(DECO[o.t].sleep)return freeFloor(h,o.x+(d.w>1?0:1),o.y+d.h-1);const q=h.walls.find(w=>w.t==='hdoor');return q?freeFloor(h,q.x,q.y-1):freeFloor(h,(h.x0+h.x1)/2,(h.y0+h.y1)/2);}
  const p={x:(o.x+d.w/2)*T,y:(o.y+d.h)*T+18};return dry(p.x,p.y)&&freeTile(Math.floor(p.x/T),Math.floor(p.y/T))?p:null;}
/* where you come to on your own island */
function homePoint(){const p=HM===S&&wakeAt(wakeObj());return p||spawnPoint();}
function toHome(bed){const o=wakeObj();if(bed&&(!o||DECO[o.t].home)&&(o||island.door)&&S.placed.some(p=>p.t==='bed')){const p=wakeAt(o);goHouse(true,p?{x:p.x,y:p.y-22}:island.door);return;}goIsland(homePoint());}
const areaOf=o=>{const x=o.x/gCols(),y=o.y/gRows();return(y<0.36?'north':y>0.64?'south':'')+(x<0.36?'west':x>0.64?'east':'')||'middle';};
/* every place you can wake up in */
function wakeList(){findHouses();const l=[];if(island.door)l.push({n:'Your cottage',s:'The house that came with the island',ic:'🏡',o:null});let i=0;for(const h of HOUSES){if(h.a<0&&0)continue;const b=houseBed(h),o=b||h.walls.find(w=>w.t==='hdoor')||h.walls[0];l.push({n:`House you built${HOUSES.length>1?' '+ ++i:''}`,s:`${h.rooms.length} tiles of floor, ${areaOf({x:(h.x0+h.x1)/2,y:(h.y0+h.y1)/2})} of the island${b?', with a bed':''}`,ic:'🏠',o,h});}
  for(const o of S.deco)if(DECO[o.t].home)l.push({n:DECO[o.t].n,s:`${cap(areaOf(o))} of the island`,ic:'🛖',o});for(const o of S.deco)if(DECO[o.t].sleep&&!ROOMAT.has(gk(o.x,o.y)))l.push({n:DECO[o.t].n,s:`Under the open sky, ${areaOf(o)} of the island`,ic:'🛏️',o});return l;}
function wakeSet(o){for(const q of S.deco)if(q.wk)delete q.wk;if(o)o.wk=1;SFX.click();save();}
const wakeOn=e=>{const w=wakeObj();if(!w)return !e.o;if(w===e.o)return true;return !!e.h&&houseAt((w.x+0.5)*T,(w.y+0.5)*T)===e.h;};
const wakeName=()=>{const e=wakeList().find(wakeOn);return e?e.n:'In front of your home';};
function openWake(){openPanel('Where you wake up',b=>{note(b,'You come back here after you are knocked out in the Grotto, when you fall asleep at 2am, and when you start the game.');const l=wakeList();for(const e of l){const on=wakeOn(e);row(b,{icon:e.ic,title:e.n+(on?' <small>chosen</small>':''),sub:e.s,btns:[{l:on?'✓ Here':'Wake here',off:on,f:()=>{wakeSet(e.o);toast(`You wake up here from now on: ${e.n}.`);refresh();}}]}).classList.toggle('hot',on);}
  if(!l.length)note(b,'You have no house yet. Until then you wake up by your field.');note(b,'You can move the house or the bed later. The place goes along.');},openWake);}
/* from the bar under a picked house */
function wakeHouse(h){const b=houseBed(h);wakeSet(b||h.walls.find(w=>w.t==='hdoor')||h.walls[0]);toast('You wake up in this house from now on.');}
const nearBed=()=>scene==='island'?HM!==S?null:S.deco.find(o=>DECO[o.t].sleep&&dist(P,{x:(o.x+dd(o).w/2)*T,y:(o.y+dd(o).h/2)*T})<70):null;

/* ---------- what bosses and the market give ---------- */
/* a boss you have beaten can be fought again straight from the stairs, once a day each */
const bossAgain=()=>Object.keys(S.bossAt||{}).map(Number).sort((a,b)=>a-b);
/* a beaten boss is back the next day, but never sooner than ten real minutes after the win, however often you go to bed */
const BOSSREST=600,bossLeft=f=>{const t=(S.bossT||{})[f],n=Date.now();return t&&t<=n?Math.max(0,BOSSREST-(n-t)/1000):0;};
const bossRest=f=>(S.bossAt||{})[f]===S.day||bossLeft(f)>0;
const TRADEMAX={scale:1,ink:2,lantern:2},TRADEMS=30*60000;
function tradeLeft(m){if(!TRADEMAX[m])return 99;const t=S.tr&&S.tr[m];return t&&Date.now()-t[0]<TRADEMS&&Date.now()>=t[0]?Math.max(0,TRADEMAX[m]-t[1]):TRADEMAX[m];}
function tradeDone(m,k){if(!TRADEMAX[m])return;S.tr=S.tr||{};const l=tradeLeft(m),t=S.tr[m];if(l===TRADEMAX[m])S.tr[m]=[Date.now(),k];else t[1]+=k;}
const tradeWait=m=>clock((S.tr[m][0]+TRADEMS-Date.now())/1000);
