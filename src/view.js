/* ================= VIEW: the plan while you are away from home, and the page of the season ================= */
/* ---------- your own pieces, also while another map is on the screen ---------- */
let HOMEX={l:null,n:-1,m:null};
function homeAt(e){const l=S.deco;if(HOMEX.l!==l||HOMEX.n!==l.length){const m=new Map();for(const o of l)if(DECO[o.t])m.set(dsgKey(o),o);HOMEX={l,n:l.length,m};}return HOMEX.m.get(dsgKey(e));}
/* ---------- what you gather for your plan: a line under the status box, and the number above your head in the Grotto ---------- */
let GAIN={id:'',t:-9};
const planLeft=()=>{const m=shopSum().m;return Object.keys(m).filter(k=>avail(k)<m[k]);};
const wantOf=id=>shopNeeds(id)||goalNeeds(id);
function planGain(id){if(!started||!ITEMS[id])return;const n=wantOf(id);if(!n)return;GAIN={id,t:time+9};if(scene==='dungeon'&&P&&avail(id)<=n)popText(P.x,P.y-58,`📋 ${avail(id)}/${n}`,'#d8f0ff');}
function planLines(){if(GAIN.id&&time<GAIN.t){const n=wantOf(GAIN.id),h=avail(GAIN.id);if(n)return[[`📋 ${ITEMS[GAIN.id].e} ${ITEMS[GAIN.id].n} ${Math.min(h,9999)}/${n}${h>=n?' ✓':''}`,h>=n?'#b5e48c':'#d8f0ff']];}
  if(HM!==S&&shopL().length){const l=planLeft();return[[l.length?`📋 ${l.length} material${l.length>1?'s':''} missing`:shopOK()?'📋 you have everything':'📋 gold is missing','#d8f0ff']];}return[];}
/* a tap on that line opens the plan, a tap below it the journal */
function trackGo(y){SFX.click();if(planR&&y>=planR[0]&&y<planR[1]){openPlan(GAIN.id&&time<GAIN.t&&!shopNeeds(GAIN.id)?'goal':'build');return;}openJournal();}
/* ---------- the year: one season at a time ---------- */
let yrSea=-1;
const fishHours=o=>o[1]<=930&&o[0]>=600?'around noon':o[1]<=600?'early':o[0]<1100?'in the evening':'late in the evening';
const fishWhen=f=>[f.old?fishHours(f.old):f.day?'by day':f.night?'at night':'',f.dry?'when it is dry':'',f.lost?'only on Lost Isle':'',f.lv>fishLv()?`from fishing level ${f.lv}`:'',f.rain?'when it rains':'',f.legend||f.old?'very rare':''].filter(Boolean).join(', ')||'all day';
function yearTab(b){const y=yday(),me=ownSea(),i=yrSea<0?me:yrSea,q=SEAS[i],n=FESTDAY-seaDay(),left=YEARD-seaDay()+1;
  note(b,`${SEAS[me].e} <b>${SEAS[me].n}, day ${seaDay()} of ${YEARD}</b>, year ${yearNo()}. ${n>0?`${FESTS[me].n} in ${n} day${n>1?'s':''}.`:n===0?`Today: ${FESTS[me].n}!`:`${SEAS[(me+1)%4].n} begins in ${left} day${left>1?'s':''}.`}${S.wish&&S.day<S.wish.t?`<br>${WISHES[S.wish.k][0]} Your wish: ${WISHES[S.wish.k][2]}, ${S.wish.t-S.day} more day${S.wish.t-S.day>1?'s':''}`:''}`);
  const c=el('div','chips yrc');SEAS.forEach((s,k)=>{const a=el('button','chip'+(k===i?' on':''),`${s.e} ${s.n}${k===me?' (now)':''}`);a.onclick=()=>{SFX.click();yrSea=k;refresh();};c.appendChild(a);});b.appendChild(c);
  const g=el('div','yr');for(let d=0;d<YEARD;d++){const k=i*YEARD+d,f=d===FESTDAY-1,o=el('div','yd'+(k===y?' on':k<y?' past':'')+(f||bdayOn(i,d+1)?' fe':''),`<b>${d+1}</b>${f?`<span>${FESTS[i].e}</span>`:bdayOn(i,d+1)?'<span>🎂</span>':''}`);g.appendChild(o);}b.appendChild(g);
  row(b,{icon:FESTS[i].e,title:`${FESTS[i].n}, day ${FESTDAY}`,sub:`${FESTS[i].short}${S.ribb[i]?` · ${RIBBON[S.ribb[i]]}`:''}`});
  const bd=bdayFolk().filter(k=>BDAY[k][0]===i).sort((a,c)=>BDAY[a][1]-BDAY[c][1]);if(bd.length){const o=el('div','yg');for(const k of bd)o.appendChild(el('div','yc',`${faceImg(k,2)}<div><b>${FOLK[k].n}</b><small>🎂 day ${BDAY[k][1]}</small></div>`));b.appendChild(o);}
  const cell=(e,t,s,dim)=>el('div','yc'+(dim?' dim':''),`<span>${e}</span><div><b>${t}</b><small>${s}</small></div>`);
  b.appendChild(el('div','sh','🌱 What grows'));{const o=el('div','yg');for(const k of Object.keys(CROPS).filter(k=>inSea(k,i)).sort((a,c)=>!!CROPS[c].ok()-!!CROPS[a].ok()||sellOf(c)-sellOf(a))){const C=CROPS[k],ok=C.ok(),h=have('seed_'+k);o.appendChild(cell(ITEMS[k].e,ITEMS[k].n,ok?`${clock(C.secs)} · sells ${sellOf(k)}g${h?` · ${h} seed${h>1?'s':''}`:''}${C.sea?'':' · all year'}`:`🔒 ${C.ul}`,!ok));}b.appendChild(o);}
  const F=Object.keys(FISH).filter(k=>FISH[k].sea===i||FISH[k].sea===undefined).sort((a,c)=>(FISH[c].sea===i)-(FISH[a].sea===i)),got=F.filter(k=>S.found[k]).length;
  b.appendChild(el('div','sh',`🎣 What bites (${got} of ${F.length} caught)`));{const o=el('div','yg');for(const k of F){const f=FISH[k],on=S.found[k];o.appendChild(cell(on?f.e:'❔',on?f.n:'Not caught yet',`${fishWhen(f)}${on?` · sells ${sellOf(k)}g`:''}${f.sea===i?` · only in ${q.n.toLowerCase()}`:''}`,!on));}b.appendChild(o);}}
/* the face of the Elder Tree, cut from the tree itself */
function elderFace(){const a=elderDraw(2),c=document.createElement('canvas');c.width=c.height=32;c.getContext('2d').drawImage(a.c,-(a.ox-16),-(a.oy-39));return c;}
/* Eat has its own button and key everywhere. With "One tap" it eats the meal or potion you used last; hold it for the list. */
let EATH=0;
const eatHeld=()=>keys.has('q')||Object.values(HELD).includes('eat')||PAD.on&&!!PAD.now[padKeys().eat];
function quickFood(){const f=UIP.qf;if(f&&(MEALS[f]||POTIONS[f])&&inBag(f))return f;const l=Object.keys(MEALS).filter(k=>inBag(k)).sort((a,b)=>(MEALS[b].heal||0)-(MEALS[a].heal||0));return l[0]||(inBag('pheal')?'pheal':null);}
function quickSet(id){if(UIP.qf!==id){UIP.qf=id;saveUI();}}
function eatBtn(){if(!UIP.merge||!quickFood())openEat();else EATH=performance.now();}
function eatQuick(){const f=quickFood();if(!f){openEat();return;}if(POTIONS[f]){drink(f);return;}const m=MEALS[f],B=P.buff;if(B&&B.n===m.n&&B.t>45&&!(m.heal&&P.hp<maxHp()*0.8)){toast(`${m.n} still works for ${Math.ceil(B.t)} s.`);return;}eatMeal(f);}
function eatTick(){if(!EATH)return;if(paused||dead||!started){EATH=0;return;}if(!eatHeld()){EATH=0;eatQuick();}else if(performance.now()-EATH>420){EATH=0;openEat();}}
