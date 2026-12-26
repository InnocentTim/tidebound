/* ================= STAR: ten stars on every piece, and the first two always work. After that it is a matter of luck, and the forge says how much =================
   S.plus[id] stars, S.miss[id] misses in a row on this piece. Ten stars give what five gave before: 2% a star, rings 4%.
   What each class is good at outside the Grotto lives here too, because the forge asks for it. */
const STARS=10,STARODD=[1,1,0.9,0.8,0.7,0.6,0.5,0.4,0.3,0.2],STARADD=0.05,STARMAX=[1,1,3,4,5,6,7,8,9,10];
const STARQ=[0.5,0.7,1,1.3,1.7,2.2,2.8,3.5,4.3,5.2],STARG=[0.1,0.14,0.2,0.26,0.34,0.44,0.56,0.7,0.85,1],RAREMAT=['scale','heart','bronze'],STARLOW={weapon:'wing',armor:'shell',off:'gel',ring:'coral'},STARDEEP={weapon:'core',armor:'coral',off:'ink',ring:'lantern'};
/* ---------- one strength at the forge, one on the island. Friends who are with you get the second one too ---------- */
const CLWORK={
  warrior:[['🔨','Forge Hand','+15 points on the chance of every star'],['💪','Strong Back','trees, rocks and ore need one blow less, also for friends beside you']],
  mage:[['🌊','Tide Keeps','a star that fails gives back 75% of the materials and 25% of the gold'],['🧪','Second Cup','15% chance that a potion comes out double, also for friends beside you']],
  ranger:[['👁️','Sharp Eye','12% chance of one more piece from monsters, rocks, trees and plants'],['🗺️','Scout','rare monsters show on the small map from far away, also for friends beside you']]};
const clWork=c=>CLWORK[c]?`<b>Outside the fight:</b> ${CLWORK[c].map(q=>`${q[0]} ${q[1]}: ${q[2]}`).join(' · ')}`:'';
/* is somebody of this class here: you, or a friend on the same floor or the same island */
const withCls=c=>S.cls===c||[...CO.peers.values()].some(o=>o.cls===c&&live(o)&&coSame(o));
const sharpEye=()=>S.cls==='ranger'&&Math.random()<0.12;
/* ---------- the stars ---------- */
function starsOf(id){return S.plus&&S.plus[id]||0;}
const missOf=id=>S.miss&&S.miss[id]||0;
const starK=(id,n)=>(RINGS[id]?0.04:0.02)*n;
function plusK(id){return 1+starK(id,starsOf(id));}
function starRow(id){const n=starsOf(id);return`<span class="stars">${'★'.repeat(n)}<i>${'★'.repeat(STARS-n)}</i></span>`;}
function starChance(n,miss,cls){return miss+1>=STARMAX[n]?1:Math.min(1,STARODD[n]+STARADD*miss+(cls==='warrior'?0.15:0));}
/* the piece's own materials again. Boss parts only for the last star */
function starCost(kind,id){const n=starsOf(id),it=GEAR[kind].t[id],c={},base=it.cost||{gel:6};if(n>=STARS)return null;
  for(const k in base){if(RAREMAT.includes(k)){if(n===STARS-1)c[k]=1;}else{const w=k==='wing'&&base.bronze?'fang':k;/* bats are rare where bell armor is worn */c[w]=(c[w]||0)+Math.ceil(base[k]*(kind==='ring'?0.35:1)*STARQ[n]);}}
  const l=((it.tier||0)>=3||kind==='armor'&&!it.cls&&id!=='straw'?STARDEEP:STARLOW)[kind];c[l]=(c[l]||0)+Math.max(1,Math.round(5*STARQ[n]));return{cost:c,gold:Math.max(10,Math.round(Math.max(120,it.gold||0)*STARG[n]/10)*10)};}
/* what a miss really costs. The boss part always comes back, and a star or the piece is never lost */
function starLoss(q,cls){const k=cls==='mage'?0.75:0.5,c={};for(const id in q.cost){const n=RAREMAT.includes(id)?0:q.cost[id]-Math.floor(q.cost[id]*k);if(n)c[id]=n;}return{cost:c,gold:Math.round(disc(q.gold)*(cls==='mage'?0.75:1))};}
/* rolls, pays and saves at once: whoever closes the page during the hammer finds the same result. null = cannot, else true or false */
function starTry(kind,id,r=Math.random()){const q=starCost(kind,id);if(!q||!S[GEAR[kind].own].includes(id)||moodShut('marco')||!canPay(q.cost,disc(q.gold)))return null;const n=starsOf(id),hit=r<starChance(n,missOf(id),S.cls);S.plus=S.plus||{};S.miss=S.miss||{};
  if(hit){pay(q.cost,disc(q.gold));S.plus[id]=n+1;(S.p10=S.p10||{})[id]=n+1;delete S.miss[id];S.stats.star=(S.stats.star||0)+1;}else{const l=starLoss(q,S.cls);pay(l.cost,l.gold);S.miss[id]=missOf(id)+1;}save();return hit;}
function starLine(kind,id){return`${starRow(id)} ${starsOf(id)?`+${Math.round(starK(id,starsOf(id))*100)}% ${kind==='weapon'?'weapon damage':kind==='armor'?'armor health':'to all it does'}`:'No stars yet'}`;}
const STARNO=['Hm. The iron did not want to.','It slipped. Metal has moods too.','Not this time. But it is getting warm.','Almost. I heard it ring.','No. But now I know where it is stubborn.'],STARYES=['There it is.','Ha! Did you see that?','It sings now. Listen.','That one is good work.'];
let STARSAY=null;
function starBox(c,kind,id){const n=starsOf(id),q=starCost(kind,id),pc=x=>Math.round(x*100);c.appendChild(el('div','sh','Improve it'));c.insertAdjacentHTML('beforeend',`<p>${starLine(kind,id)}</p>`);
  if(STARSAY&&STARSAY.id===id)c.insertAdjacentHTML('beforeend',`<p class="starsay ${STARSAY.ok?'ok':''}">${STARSAY.ok?'✨':'💨'} Marco: “${STARSAY.t}”</p>`);
  if(!q){c.appendChild(el('p','','Ten stars. Marco cannot make it any better.'));return;}
  if(moodGate(c,'marco'))return;
  const m=missOf(id),ch=starChance(n,m,S.cls),w=[];if(ch<1){if(S.cls==='warrior')w.push('+15 Forge Hand');if(m)w.push(`+${pc(STARADD*m)} for ${m} ${m>1?'misses':'miss'}`);}
  c.insertAdjacentHTML('beforeend',costText(q.cost,disc(q.gold))+`<div class="odds"><i style="width:${pc(ch)}%"></i><b>${ch>=1?'Works for sure':`${pc(ch)}% chance`}</b></div>`+(ch<1?`<p class="oddn">${w.length?`Starts at ${pc(STARODD[n])}%, ${w.join(', ')}. `:''}Every miss adds 5, and try ${STARMAX[n]} works for sure${m?` (this is try ${m+1})`:''}. A miss costs ${S.cls==='mage'?'75% of the gold and a quarter':'the gold and half'} of the materials${n===STARS-1&&Object.keys(q.cost).some(k=>RAREMAT.includes(k))?', never the boss part':''}. You never lose a star.</p>`:''));
  const r=el('div','actions'),k=el('button','btn',`★ Star ${n+1}`);k.disabled=!canPay(q.cost,disc(q.gold));k.onclick=()=>{if($('.work'))return;const hit=starTry(kind,id);if(hit===null)return;STARSAY=null;work(`★ Star ${n+1}`,1.5,'hammer',0.5,()=>{const L=hit?STARYES:STARNO;STARSAY={id,ok:hit,t:L[Math.floor(Math.random()*L.length)]};
    if(hit){SFX.level();const t=GEAR[kind].t[id].n;showBanner(`${t.toUpperCase()} ★${n+1}`,`+${Math.round(starK(id,n+1)*100)}%`,'#ffd166');if(n+1===STARS){SFX.win();logIt('🌟',`${t} has all ten stars.`);}}else{noise(0.5,0.09,500,'lowpass');tone(170,0.35,'sine',0.05,-60);rumble(0.3,120);}checkQuests();updateTopbar();refresh();});};r.appendChild(k);c.appendChild(r);}
/* five old stars are ten new ones. Runs before everything else that reads them */
function fixStars(s){const N=v=>Math.max(0,Math.min(STARS,Math.floor(+v)||0)),p=s.plus&&typeof s.plus==='object'?s.plus:{},m=s.miss&&typeof s.miss==='object'?s.miss:{},old=!s.s10,h=s.p10&&typeof s.p10==='object'&&!old?s.p10:{};/* a version from before the ten stars, still open somewhere else, cuts them to five: p10 remembers */s.p10={};s.plus={};s.miss={};for(const k in GEAR)for(const id in GEAR[k].t){const n0=N(p[id])*(old?2:1),n=n0===5?Math.max(5,N(h[id])):n0;if(n)s.p10[id]=s.plus[id]=Math.min(STARS,n);const q=N(m[id]);if(q&&(s.plus[id]||0)<STARS)s.miss[id]=q;}
  if(old){s.s10=1;if(Array.isArray(s.goals))for(const g of s.goals)if(g&&typeof g.k==='string'&&g.k.startsWith('star/'))g.k=g.k.replace(/@(\d+)$/,(a,n)=>'@'+n*2);}}
