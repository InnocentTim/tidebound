/* ================= HOARD: what the Grotto's loot is good for, and how it gets home =================
   Stars on gear (S.plus), rings (S.rings, S.ring), skill scrolls (S.scroll), and the cart on every floor. */
/* ---------- rings ---------- */
function ringPerk(k){const r=S.ring&&RINGS[S.ring];return r&&r[k]?r[k]*plusK(S.ring):0;}
/* 'mend' and 'feast': health back over time and for every monster that falls */
function ringHeal(dt){const m=ringPerk('mend');if(m&&scene==='dungeon'&&P.hp>0&&!(P.down>0)&&!dead&&P.hp<maxHp())P.hp=Math.min(maxHp(),P.hp+m*dt);}
function ringFeast(){const n=Math.round(ringPerk('feast'));if(n&&P.hp>0&&!(P.down>0)&&P.hp<maxHp()){P.hp=Math.min(maxHp(),P.hp+n);popText(P.x,P.y-34,'+'+n,'#95d5b2');}}
/* ---------- skill scrolls: materials become a skill point, for every path at once ---------- */
const SCROLLS=12,SCROLLM=[['gel','wing','coral'],['shell','coral','gel'],['wing','core','coral'],['pearl','fang','shell'],['ink','core','pearl'],['fang','lantern','pearl']],SCROLLD=[['coral','core'],['ink','fang'],['core','lantern'],['coral','ink'],['fang','core'],['lantern','ink','coral']];
function scrollCost(){const n=S.scroll||0;if(n>=SCROLLS)return null;const c={};if(n<6)SCROLLM[n].forEach((k,i)=>c[k]=k==='lantern'?6+n:k==='ink'?8+n:12+n*2-(i?2:0));else SCROLLD[n-6].forEach(k=>c[k]=20+(k==='lantern'?4:5)*n);return{cost:c,gold:Math.round((200+n*n*40)/50)*50};}
function scrollRow(b){const q=scrollCost(),n=S.scroll||0;if(!q){note(b,`📜 All ${SCROLLS} skill scrolls are written.`);return;}
  row(b,{icon:'📜',title:`Skill Scroll ${n+1} of ${SCROLLS}`,sub:`One more skill point, on every path${costText(q.cost,disc(q.gold))}`,btns:[goalB(upKey('scroll')),{l:'Write it',off:!canPay(q.cost,disc(q.gold)),f:()=>work('📜 Writing the scroll',1.4,'hammer',0.4,()=>{const w=scrollCost();if(!w||!canPay(w.cost,disc(w.gold)))return;pay(w.cost,disc(w.gold));S.scroll=(S.scroll||0)+1;SFX.level();showBanner('SKILL SCROLL','+1 skill point','#ffd166');save();refresh();})}]});}
/* ---------- the way home for your loot ---------- */
/* puts n of something into your chests: first where it lies already, then by label, then anywhere. Says how many fit */
function storeHome(id,n){const B=boxes(),k=itemOf(id).k,l=Object.keys(B).map(b=>B[b]).filter(b=>!b.off),t=[l.filter(b=>b.inv[id]>0),l.filter(b=>b.k===k),l.filter(b=>b.k==='any')];let got=0;
  for(const g of t)for(const b of g){const q=Math.min(n-got,boxRoom(b,id));if(q>0){b.inv[id]=(b.inv[id]||0)+q;got+=q;}}return got;}
/* everything but food, potions, bombs, seeds and what you locked */
const shipOk=id=>!S.lock[id]&&!!itemOf(id)&&!['meal','seed'].includes(itemOf(id).k)&&!POTIONS[id]&&!['bomb','bigbomb'].includes(id);
function shipHome(){let box=0,pier=0;for(const id of Object.keys(S.inv)){if(!(S.inv[id]>0)||!shipOk(id))continue;const n=S.inv[id],q=storeHome(id,n);add(id,-n);box+=q;if(q<n){S.wash=S.wash||{};S.wash[id]=(S.wash[id]||0)+n-q;pier+=n-q;}}
  if(!(box+pier)){toast('Nothing in your bag to send. Food, potions and locked things stay with you.');return 0;}
  SFX.chest();toast(`🛒 Sent home: ${[box?`${box} into your chests`:'',pier?`${pier} to your pier`:''].filter(Boolean).join(', ')}.`);updateTopbar();save();return box+pier;}
/* a cart by the way home and one by the way down. Everybody on the floor has them in the same places, nobody bumps into them */
function cartsIn(){D.carts=[];if(D.boss||D.hall)return;const busy=[D.exit,D.down,...(D.chest?[D.chest]:[]),...(D.anvil?[D.anvil]:[])],put=a=>{for(const [i,j] of [[-96,8],[96,8],[-78,72],[78,72],[-80,-62],[80,-62],[0,104],[-140,10],[140,10],[0,-96]]){const x=a.x+i,y=a.y+j;
    if([[-26,0],[26,0],[0,-20],[0,10],[-26,-20],[26,-20]].some(([u,v])=>solidAt(x+u,y+v,8))||busy.some(q=>q!==a&&Math.hypot(q.x-x,q.y-y)<90)||[...D.rocks.filter(r=>!r.deco),...D.nodes].some(r=>Math.hypot(r.x-x,r.y-y)<r.r+34)||(D.lava||[]).some(r=>Math.hypot(r.x-x,r.y-y)<r.r+44)||!los(a,{x,y}))continue;
    D.carts.push({x,y});D.lights.push({x,y:y-34,r:105,rgb:'255,200,110'});return;}};put(D.exit);if(!noDown(D.floor))put(D.down);}
function cartShip(){if(!D||!D.carts)return null;for(const c of D.carts)if(Math.hypot(P.x-c.x,P.y-c.y)<46)return{l:'Ship loot',x:c.x,y:c.y-84,f:shipHome};return null;}
function cartEnts(ents){if(D.carts)for(const c of D.carts)ents.push({y:c.y,d:()=>drawCart(c.x,c.y,1)});}
/* ---------- the order of the day: two materials you have most of, for something that is not gold. It never runs out ----------
   S.go={d day, w:{material:amount}, r reward, done}, S.goN orders filled. Charms every third time, until you have them all */
const ORDM=['gel','shell','wing','coral','pearl','core','fang','ink','lantern'],ORDP=['pheal','pstr','pstone','pluck','pnight'];
function dayOrder(){if(S.maxFloor<4)return null;if(S.go&&S.go.d===S.day&&(S.go.done||!Object.keys(S.go.w).some(k=>S.lock[k])))return S.go;const own=k=>S.lock[k]?-1:avail(k)<10?0:avail(k),l=ORDM.slice().sort((a,b)=>own(b)-own(a)).slice(0,2),n=S.goN||0,w={},q=20+2*Math.min(30,S.maxFloor),R=rand(S.day*5113+29);for(const k of l)w[k]=Math.round(q*(['pearl','ink','lantern'].includes(k)?0.75:1)/5)*5;
  const e=Object.keys(ELS).filter(e=>e!=='plain'&&charms(e)<CHMAX).sort((a,b)=>charms(a)-charms(b))[0];
  S.go={d:S.day,w,r:n%3===0&&e?{ch:e}:n%3===1?{geode:3,fgeode:1}:{[ORDP[Math.floor(R()*ORDP.length)]]:2}};return S.go;}
const orderPrize=o=>o.r.ch?`${elTag(o.r.ch)} charm (+${Math.round(CHUP*100)}% to those hits, for good)`:Object.keys(o.r).map(k=>`${o.r[k]} ${ITEMS[k].e} ${ITEMS[k].n}`).join(' and ');
/* a new day alone is not enough: ten real minutes between two orders, like the rest of a boss */
const orderLeft=()=>{const n=Date.now(),t=S.goT||0;return t<=n?Math.max(0,BOSSREST-(n-t)/1000):0;};
function orderFill(){const o=dayOrder();if(!o||o.done||orderLeft()>0||!canPay(o.w,0))return false;pay(o.w,0);o.done=1;S.goT=Date.now();S.goN=(S.goN||0)+1;SFX.level();if(o.r.ch)charmFound(o.r.ch);else{for(const k in o.r)add(k,o.r[k]);showBanner('ORDER FILLED',orderPrize(o),'#ffd166');}save();updateTopbar();return true;}
function orderRow(b){const o=dayOrder();if(!o)return;const w=o.done?0:orderLeft();if(w>0){row(b,{icon:'📦',title:'Order of the day',sub:`The next order comes in ${clock(w)}.`,dim:true,btns:[]});return;}row(b,{icon:'📦',title:`Order of the day${o.done?' <small>done</small>':''}`,sub:o.done?`You got ${orderPrize(o)}. Tomorrow there is a new one.`:`Reward: ${orderPrize(o)}${costText(o.w,0)}`,dim:!!o.done,btns:o.done?[]:[goalB('day/'+S.day),{l:'Hand in',off:!canPay(o.w,0),f:()=>{if(orderFill())refresh();}}]});}
/* what the loot can still become, for the card of a material */
function starUses(id){const l=[];for(const k in GEAR){const g=S[GEAR[k].eq];if(!g||!S[GEAR[k].own].includes(g))continue;const c=starCost(k,g);if(c&&c.cost[id])l.push(`${GEAR[k].t[g].n} (${c.cost[id]})`);}const s=scrollCost();if(s&&s.cost[id])l.push(`Skill Scroll (${s.cost[id]})`);const o=S.go;if(o&&o.d===S.day&&!o.done&&o.w[id])l.push(`Order of the day (${o.w[id]})`);return l;}
/* a save from before, or a broken one */
/* the first save is read while the page is still being put together. What needs lists from later files is checked at the very end (ui.js), and right away from then on */
let ALLIN=false;function fixLate(s){fixGoals(s);fixPal(s);fixMate(s);fixSec(s);fixSnap(s);fixLove(s);fixX(s);fixRare(s);fixDsg(s);fixUse(s);fixFish(s);fixHooks(s);fixMood(s);fixMst(s);fixHall(s);fixLifeK(s);fixTres(s);fixIntro(s,s.new43||(s.stats||{}).planted>3);}
function fixHoard(s,fresh){fixStars(s);if(ALLIN)fixLate(s);fixShow(s);const N=(v,m)=>Math.max(0,Math.min(m,Math.floor(+v)||0));s.rings=[...new Set(Array.isArray(s.rings)?s.rings:[])].filter(id=>RINGS[id]);if(!s.rings.includes(s.ring))s.ring=s.rings[0]||null;s.scroll=N(s.scroll,SCROLLS);{const o=s.go,ok=q=>q&&typeof q==='object'&&Object.keys(q).length&&Object.keys(q).every(k=>k==='ch'?ELS[q[k]]:ITEMS[k]&&q[k]>0);if(!o||typeof o!=='object'||!ok(o.w)||!ok(o.r))delete s.go;s.goN=N(s.goN,1e6);s.goT=N(s.goT,9e15);}if(!s.n35){s.n35=1;if(!fresh)s.new35=1;}if(!s.n46){s.n46=1;if(!fresh)s.new46=1;}if(!s.n54){s.n54=1;if(!fresh)s.new54=1;}if(!s.n53){s.n53=1;if(!fresh)s.new53=1;}if(!s.n52){s.n52=1;if(!fresh)s.new52=1;}if(!s.n51){s.n51=1;if(!fresh)s.new51=1;}if(!s.n50){s.n50=1;if(!fresh)s.new50=1;}if(!s.n49){s.n49=1;if(!fresh)s.new49=1;}if(!s.n48){s.n48=1;if(!fresh)s.new48=1;}if(!s.n47){s.n47=1;if(!fresh)s.new47=1;}if(!s.n45){s.n45=1;if(!fresh)s.new45=1;}if(!s.n44){s.n44=1;if(!fresh)s.new44=1;}if(!s.n43){s.n43=1;if(!fresh)s.new43=1;}if(!s.n42){s.n42=1;if(!fresh)s.new42=1;}if(!s.n41){s.n41=1;if(!fresh)s.new41=1;}if(!s.n40){s.n40=1;if(!fresh)s.new40=1;}if(!s.n39){s.n39=1;if(!fresh)s.new39=1;}if(!s.n38){s.n38=1;if(!fresh)s.new38=1;}if(!s.n37){s.n37=1;if(!fresh)s.new37=1;}if(!s.n36){s.n36=1;if(!fresh)s.new36=1;}}
/* ---------- what a boss pays in gold: more the deeper it lives. Straight to a boss 20 or more floors above your deepest one is no risk any more: half the gold, all the materials ---------- */
const BPAY={warden:[1200,2000],serpent:[3000,600],mother:[5000,800],keeper:[6500,800]};
const bossTop=()=>Math.max(0,...Object.keys(S.bossAt||{}).map(Number).filter(f=>f<200)),bossEasy=f=>bossTop()-f>=20;
function bossGold(k,f,direct){const q=BPAY[k]||BPAY.serpent;return Math.round((q[0]+q[1]*Math.floor((f-1)/10))*(direct&&bossEasy(f)?0.5:1));}
