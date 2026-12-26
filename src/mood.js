/* ================= MOOD: how the islanders take it when you are not kind to them =================
   S.fr[id] runs from -500 to 1000, a hundred points are a heart. S.mood[id] = {no: refused until this day is over, t: and until this real time, bad: day of the last bad gift,
   pay: day on which you brought what they asked for, sorry: day of the last apology, pal: day a friend spoke up for them} */
const heartsOf=p=>p<0?-Math.min(5,Math.ceil(-p/100)):Math.min(10,Math.floor(p/100));
/* 0 fine, 1 cool, 2 rude, 3 refuses first and helps later, for more */
const moodPts=p=>p>=0?0:p>-200?1:p>-350?2:3,moodOf=id=>moodPts(frPts(id)),MOODP=[1,1.1,1.25,1.5],MOODASK=[0,0,1,2],SORRYD=5;
const moodP=id=>MOODP[moodOf(id)],moodRec=id=>(S.mood=S.mood||{},S.mood[id]=S.mood[id]||{});
const moodNo=id=>{const m=S.mood&&S.mood[id];return moodOf(id)===3&&!!m&&(S.day<=(m.no||0)||Date.now()<(m.t||0));};
/* what they want before they help you today: something they like, best of all something you have */
function moodWant(id){const n=MOODASK[moodOf(id)];if(!n)return null;const m=S.mood&&S.mood[id];if(m&&m.pay===S.day)return null;const l=[...FOLK[id].likes,...FOLK[id].loves].filter(k=>(ITEMS[k]||MEALS[k])&&k!=='grouper');if(!l.length)return null;const k=l.find(k=>have(k)>=n&&S.knows[id+':'+k])||l.find(k=>have(k)>=n)||l[S.day%l.length];return[k,n];}
const moodShut=id=>moodNo(id)||!!moodWant(id);
/* a box on top of a service. Gives true while that person does not help */
function moodGate(b,id){const m=moodOf(id);if(m<2||HM!==S)return false;const q=PERS[id];if(moodNo(id)){if(id==='marco'||id==='mira'){note(b,`💢 ${FOLK[id].n} does not help you before tomorrow. You can still talk, and say sorry.`);return true;}note(b,sayBox(id,`<b>${FOLK[id].n}</b><br>“${q.no}”<br><small>Not before tomorrow. You can still talk, and say sorry.</small>`));return true;}
  const w=moodWant(id);if(!w){note(b,`${FOLK[id].n} helps you, but it costs ${Math.round((MOODP[m]-1)*100)}% more until you two are good again.`);return false;}
  const it=ITEMS[w[0]]||MEALS[w[0]];row(b,{face:id,title:`“${q.more}”`,sub:`${FOLK[id].n} wants ${it.e} ${w[1]} ${it.n} before helping you today. You have ${have(w[0])}.${WHERE[w[0]]&&have(w[0])<w[1]?' 📍 '+WHERE[w[0]]:''}`,btns:[{l:'Give',off:have(w[0])<w[1]?`${w[1]-have(w[0])} more`:'',f:()=>{spend(w[0],w[1]);moodRec(id).pay=S.day;SFX.coin();save();refresh();}}]}).classList.add('hot');return true;}
/* what a gift does. known: you knew that they hate it */
function giftHurt(id,known){const m=moodRec(id),again=m.bad!==undefined&&S.day-m.bad<=7;m.bad=S.day;return-Math.round((known?100:again?60:40)*PERS[id].temper);}
/* somebody crosses a line: they show it at once */
function moodStep(id,a,b){if(b>=a&&b>=0)return;const m0=moodPts(a),m1=moodPts(b);if(b<a&&m1===3){const m=moodRec(id);m.no=S.day;m.t=Date.now()+600000;delete m.pay;}
  if(m1>m0)setTimeout(()=>{SFX.hurt();showBanner(`${FOLK[id].n} 💔`,['','is hurt, and shows it','is angry with you','does not want to help you now'][m1],'#b9a4ff');},500);else if(m1<m0)setTimeout(()=>{SFX.win();toast(m1?`${FOLK[id].n} is a little less angry.`:`💛 You and ${FOLK[id].n} are good again.`);},500);}
/* small talk below zero, and friends who put in a word */
function moodLine(id){if(HM!==S||!PERS[id]||typeof started==='undefined'||!started)return null;const m=moodOf(id);if(moodNo(id))return PERS[id].no;if(m>=2)return pick(PERS[id].rude);if(m===1&&Math.random()<0.8)return pick(PERS[id].cool);if(m)return null;
  for(const k in PERS)if(PERS[k].pal[0]===id&&moodOf(k)>=2&&FOLK[k]&&!(S.mood&&S.mood[k]&&S.mood[k].pal===S.day)){moodRec(k).pal=S.day;return PERS[k].pal[1];}return null;}
/* the way back */
const sorryLeft=id=>{const m=S.mood&&S.mood[id];return m&&m.sorry!==undefined?Math.max(0,m.sorry+SORRYD-S.day):0;};
function moodRow(b,id){if(!moodOf(id)||HM!==S)return;const q=PERS[id].sorry,d=sorryLeft(id);row(b,{icon:'🤝',title:'Say sorry',sub:q.t+(d?`<br>You said sorry a short time ago. Again in ${d} day${d>1?'s':''}. Until then, a kind word every day and a good gift help too.`:costText(q.cost)),btns:d?[]:[{l:'Do it',off:short(q.cost,0),f:()=>{pay(q.cost,0);moodRec(id).sorry=S.day;const m=S.mood[id];delete m.no;delete m.t;const a=frPts(id);S.fr[id]=a+150;save();SFX.win();
  openPanel(FOLK[id].n,p=>{note(p,sayBox(id,`<b>${FOLK[id].n}</b><br><span class="hearts">${heartRow(id)}</span><br><i>${q.does}</i><br>“${q.l}”`));},()=>openTalk(id));moodStep(id,a,a+150);}}]}).classList.add('hot');
  note(b,`${PERS[id].bear}${moodOf(id)>1?` Their help costs ${Math.round((moodP(id)-1)*100)}% more now.`:''}`);}
function heartRow(id){const h=hearts(id);if(h<0)return'💔'.repeat(-h)+`<small> ${h} heart${h<-1?'s':''}</small>`;let s='';for(let i=0;i<10;i++)s+=i<h?'❤️':'🤍';return s;}
function fixMood(s){const o={},m=s.mood&&typeof s.mood==='object'?s.mood:{},N=v=>Math.max(0,Math.min(9e15,Math.floor(+v)||0));for(const id in FOLK){const q=m[id];if(!q||typeof q!=='object')continue;const e={};for(const k of ['no','t','bad','pay','sorry','pal'])if(q[k]!==undefined)e[k]=N(q[k]);if(e.t)e.t=Math.min(e.t,Date.now()+600000);for(const k of ['no','bad','pay','sorry','pal'])if(e[k]>(s.day||0))e[k]=s.day||0;if(Object.keys(e).length)o[id]=e;}s.mood=o;
  for(const id in s.fr)if(FOLK[id])s.fr[id]=Math.max(-500,Math.min(1000,Math.round(+s.fr[id])||0));}
