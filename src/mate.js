/* ================= PARTNER: a friend you play with can wear your ring =================
   S.uid names this character for good, because the names of a connection change every time. S.mate={u,n,d,ok}: the one who wears your ring. S.vow={u,n,d}: asked, no answer yet.
   Nothing is sent but two words beside your name: who you are, and whose ring you wear. Saying yes means wearing it. The one who asked sees that and does the same, today or next week. */
const newUid=()=>{const a=new Uint32Array(2);crypto.getRandomValues(a);return a[0].toString(36)+a[1].toString(36);};
const okUid=u=>typeof u==='string'&&/^[a-z0-9]{6,14}$/.test(u);
function fixMate(s){if(!okUid(s.uid))s.uid=newUid();for(const k of ['mate','vow']){const q=s[k];if(!q||typeof q!=='object'||!okUid(q.u)||q.u===s.uid)delete s[k];else s[k]={u:q.u,n:cleanName(q.n)||'Friend',d:Math.max(1,Math.floor(+q.d)||1),...(k==='mate'&&q.ok?{ok:1}:{}),...(k==='mate'&&q.e>0?{e:Math.floor(q.e)}:{})};}if(s.mate)delete s.vow;s.ex=(Array.isArray(s.ex)?s.ex:[]).filter(u=>okUid(u)&&!(s.mate&&s.mate.u===u)).slice(-4);if(!s.ex.length)delete s.ex;}
/* S.ex: whom you left. It is said in so many words, because an older copy of an island on a second device also wears no ring, and that is no goodbye */
const exDrop=u=>{if(S.ex)S.ex=S.ex.filter(q=>q!==u);};
const VOWCOST={pearl:3,coral:10,gem:1},VOWGOLD=2000;
GOALUP.vow=()=>[0,'Promise Ring','💍',ringNeed()&&{m:VOWCOST,g:disc(VOWGOLD)},'forge'];
let NOVOW={};/* the question opens by itself twice at most. After that it waits in ☰ Friends */let VOWSAY=null;
const mateOn=()=>S.mate?[...CO.peers.values()].find(o=>o.uid===S.mate.u)||null:null,mateHere=()=>{const o=mateOn();return o&&coSame(o)?o:null;};
/* what we send: my name for good, whose ring I wear, whom I ask, a no, and whom of those here I have left */
/* one at a time, in turn, so that everybody hears it */
const exNow=()=>{const l=(S.ex||[]).filter(u=>[...CO.peers.values()].some(o=>o.uid===u));return l.length?l[Math.floor(Date.now()/3000)%l.length]:0;};
const mateCode=()=>[S.uid,S.mate?S.mate.u:0,S.vow?S.vow.u:0,VOWSAY&&VOWSAY.t>Date.now()?VOWSAY.u:0,exNow()];
function mateParse(o,q){const a=Array.isArray(q)?q:[];o.uid=okUid(a[0])?a[0]:'';o.mu=okUid(a[1])?a[1]:'';o.vu=okUid(a[2])?a[2]:'';o.no=okUid(a[3])?a[3]:'';o.xu=okUid(a[4])?a[4]:'';}
function mateBond(o,asked){S.mate={u:o.uid,n:o.nm,d:S.day,ok:asked?1:0};if(!asked)delete S.mate.ok;delete S.vow;exDrop(o.uid);S.bulbs.duo0=(S.bulbs.duo0||0)+1;SFX.win();logIt('💍',`${o.nm} and you are partners now.`);save();updateTopbar();if(coSame(o))for(const p of [P,o])emit(p.x,p.y-40,26,['#ff8fab','#ffd1e0','#ffd166'],150,1.3,4,-70);showBanner(`${o.nm.toUpperCase()} AND YOU`,'Partners from today. A table for two waits under 📦 Put away.','#ff8fab');}
let mateT=0;
function mateTick(dt){if(!CO.room||!started)return;mateT-=dt;if(mateT>0)return;mateT=0.4;
  for(const o of CO.peers.values()){if(!o.uid||o.me||o.old||o.uid===S.uid)continue;
    {const q=NOVOW[o.uid];if(q&&o.vu!==S.uid)q.on=0;}
    /* they wear my ring */
    if(o.mu===S.uid){if(S.mate&&S.mate.u===o.uid){if(!S.mate.ok||S.mate.n!==o.nm){S.mate.ok=1;S.mate.n=o.nm;save();}}else if(S.vow&&S.vow.u===o.uid&&!S.mate){spend('vow',1);mateBond(o,true);}continue;}
    /* I said yes, but they took the question back in the same moment */
    if(S.mate&&S.mate.u===o.uid&&!S.mate.ok){if(o.vu===S.uid)o.lone=0;else if(!o.lone)o.lone=Date.now();else if(Date.now()-o.lone>5000){delete S.mate;if(S.bulbs.duo0>0&&!--S.bulbs.duo0)delete S.bulbs.duo0;save();toast(`${o.nm} took the question back before you answered.`);}continue;}
    /* they took it off, or wear another one */
    if(S.mate&&S.mate.u===o.uid&&(o.xu===S.uid||o.mu&&S.mate.ok)){delete S.mate;save();logIt('💍',`${o.nm} no longer wears your ring.`);toast(`${o.nm} no longer wears your ring.`);continue;}
    if(o.no===S.uid&&S.vow&&S.vow.u===o.uid){delete S.vow;save();toast(`${o.nm} is not ready for that. You keep the ring.`);continue;}
    if(o.vu===S.uid&&!S.mate&&!(NOVOW[o.uid]&&(NOVOW[o.uid].on||NOVOW[o.uid].n>1))&&!paused&&!fighting&&!buildMode&&!dead&&!INTRO&&scene!=='dungeon'){NOVOW[o.uid]={on:1,n:(NOVOW[o.uid]?NOVOW[o.uid].n:0)+1};openVow(o);return;}}}
/* the question */
function openVow(o){SFX.level();openPanel('💍 A question',b=>{note(b,`<div class="npc"><span class="av">💍</span><div><b>${esc(o.nm)}</b> holds out a ring made of pearl and coral.<br><i>“Will you be my partner?”</i></div></div>`);note(b,'You would both have a heart by your name, and a table where you can eat together. It costs you nothing, and each of you can end it at any time.');
  const r=el('div','actions'),y=el('button','btn big','❤️ Yes'),n=el('button','btn ghost','Not now');y.onclick=()=>{const q=CO.peers.get(o.id);if(!q||q.vu!==S.uid||S.mate){closePanel();toast('The question is gone. Ask each other again.');return;}closePanel();mateBond(q,false);};n.onclick=()=>{VOWSAY={u:o.uid,t:Date.now()+20000};SFX.click();closePanel();};r.append(y,n);b.appendChild(r);});}
/* why you cannot ask somebody, or '' */
function vowWhy(o){return S.mate?'You have a partner':o.mu?'Has a partner':!o.uid?'Not possible':S.vow&&S.vow.u===o.uid?'Asked':have('vow')<1?'You need a Promise Ring':!coSame(o)||scene==='dungeon'?'Visit each other first':dist(P,o)>150?'Stand next to them':'';}
function vowAsk(o){if(vowWhy(o))return false;S.vow={u:o.uid,n:o.nm,d:S.day};exDrop(o.uid);save();SFX.level();emit(P.x,P.y-40,16,['#ff8fab','#ffd166'],110,1,3,-60);toast(`You hold out the ring to ${o.nm}...`);return true;}
/* in the friends panel */
function mateRow(b,top){const m=S.mate;if(top&&!m)return;if(!top&&m)return;if(m){const on=mateOn(),n=Math.max(1,S.day-m.d+1);b.appendChild(el('div','sh','Your partner'));row(b,{icon:'❤️',title:esc(m.n),sub:`Together for ${n} day${n===1?'':'s'}. ${on?mateHere()?'Right here with you.':'Online now.':'Not online right now.'} Eat together once a day at a table for two: it fills you up and teaches you both something.`,btns:[{l:'End it',cls:'ghost',sure:'Really end it?',f:()=>{S.ex=[...(S.ex||[]).filter(u=>u!==m.u),m.u].slice(-4);delete S.mate;SFX.click();logIt('💍',`You and ${m.n} are not partners any more.`);save();refresh();}}]});return;}
  if(S.vow)row(b,{icon:ICO.vow,title:`You asked ${esc(S.vow.n)}`,sub:'They see the question when you are both online. You keep the ring until they say yes.',btns:[{l:'Take back',cls:'ghost',f:()=>{delete S.vow;SFX.click();save();refresh();}}]});
  else if(!have('vow'))row(b,{icon:ICO.vow,title:'A partner',sub:'Marco makes a Promise Ring, at his forge under 💍 Rings. Offer it to a friend you play with.'});}
const vowBtn=o=>{if(o.vu===S.uid&&!S.mate&&!o.me)return[{l:'💍 Answer',f:()=>openVow(o)}];const w=vowWhy(o);return S.mate||o.mu||o.me||have('vow')<1?[]:[{l:'💍 Ask',cls:'alt',off:w,f:()=>{closePanel();vowAsk(o);}}];};
/* at the forge */
function vowRow(b){if(!ringNeed())return;row(b,{icon:ICO.vow,title:'Promise Ring',sub:`Nobody wears it for strength. For a friend you play with, under ☰ Friends, or for one of the newcomers who trusts you completely.${costText(VOWCOST,disc(VOWGOLD))}`,btns:[goalB('up/vow0'),{l:'Make it',off:short(VOWCOST,disc(VOWGOLD),'vow'),f:()=>work('💍 Setting the pearls',1.8,'hammer',0.35,()=>{if(!canPay(VOWCOST,disc(VOWGOLD)))return;pay(VOWCOST,disc(VOWGOLD));add('vow',1);SFX.win();showBanner('PROMISE RING','For a friend, or for somebody who came by boat','#ff8fab');save();refresh();})}]});}
/* the table: both sit down, once a day */
const duoNear=(q,d)=>HM.deco.find(o=>o.t==='duo'&&Math.hypot((o.x+1)*T-q.x,(o.y+0.6)*T-q.y)<d);
function duoAct(){if(scene!=='island'||!S.mate||away())return null;const o=duoNear(P,70);if(!o)return null;const m=mateHere(),x=(o.x+1)*T,y=o.y*T-34;if(S.mate.e===S.day)return null;return{l:m&&duoNear(m,90)===o?'Eat together':'Sit down',x,y,f:()=>{const m=mateHere();if(!m||duoNear(m,90)!==o){toast(`The table is set. It needs ${S.mate.n} too.`);return;}S.mate.e=S.day;P.hp=maxHp();P.en=maxEn();gainXP(30+S.level*4);lifeXP('cook',10);SFX.cook();emit(x,y,24,['#ff8fab','#ffd166','#fff3d8'],130,1,3,-60);toast(`You eat with ${S.mate.n} and talk until the plates are empty.`);save();}};}
const heartName=o=>o.nm+(o.mu?' ❤️':'');
