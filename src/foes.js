/* ================= FOES: what monsters do with the eight elements, monsters that come back, rare and epic ones, charms =================
   MEL the element of every monster, BEL of every boss (by attack). m.rk 1 rare, 2 epic; m.rel its element; m.af what it can do.
   m.gen goes up when a place in D.mobs is filled again, so friends know it is a new monster. S.charm: charms you found, per element. */
const MEL={slime:'poison',crab:'earth',bat:'wind',golem:'earth',eel:'water',jelly:'storm',angler:'shadow',hermit:'frost',urchin:'poison',chimer:'wind',listener:'shadow',cinder:'fire',salam:'fire',ashbat:'fire',lava:'fire'};
const BEL={warden:{_:'earth',ring:'fire'},serpent:{_:'water',lunge:'storm'},mother:{_:'shadow',beam:'fire',puddle:'poison'},keeper:{_:'wind',slam:'frost'},titan:{_:'earth'}};
/* what a boss throws in its second and third part, on top of everything else */
const BCAST={warden:['earth','fire'],serpent:['water','storm'],mother:['shadow','poison'],keeper:['frost','wind']};
const OPPEL={fire:'water',water:'storm',frost:'fire',storm:'earth',wind:'frost',earth:'wind',poison:'fire',shadow:'storm'};
const RNK=[null,{n:'Rare',col:'#4cc9f0',hp:2.4,dmg:1.25,k:1.2,loot:3,gold:4,xp:4},{n:'Epic',col:'#c77dff',hp:5,dmg:1.45,k:1.4,loot:5,gold:9,xp:9}];
const AFF={swift:['Swift','moves much faster'],vamp:['Thirsty','heals when it hits you'],volatile:['Bursting','blows up after it falls, so step back'],mortar:['Raining','drops its element where you stand'],tough:['Stony','takes 35% less, unless it is stunned, slowed or hit with what it fears'],caller:['Calling','calls two others when it gets weak']};
const AFK=Object.keys(AFF),AFP=[];for(let i=0;i<AFK.length;i++)for(let j=i+1;j<AFK.length;j++)AFP.push([AFK[i],AFK[j]]);
const ELADJ={fire:'Burning',water:'Drenched',frost:'Icy',storm:'Crackling',wind:'Howling',earth:'Earthen',poison:'Toxic',shadow:'Shadow'};
const CHMAX=5,CHUP=0.03,TOUCHLV=3;
const mobElm=m=>m.rk?m.rel:MEL[m.t]||null,has=(m,a)=>!!m.af&&m.af.includes(a);
const foeName=m=>m.rk===2?`${AFF[m.af[0]][0]} ${ELADJ[m.rel]} ${MOBN[m.t]}`:`${ELADJ[m.rel]} ${MOBN[m.t]}`;
const charms=e=>(S.charm&&S.charm[e])||0;

/* ---------- rare and epic ---------- */
function rankUp(m,rk,rel,af){if(!RNK[rk]||!ELS[rel])return m;const q=RNK[rk];m.rk=rk;m.rel=rel;m.af=af;m.hp*=q.hp;m.max*=q.hp;m.dmg=Math.round(m.dmg*q.dmg);m.r=Math.round(m.r*q.k);if(af.includes('swift'))m.spd*=1.35;m.pk=0;return m;}
/* one number for friends: rank, element and what it can do */
const rankCode=m=>!m.rk?0:m.rk===1?1+ELK.indexOf(m.rel)*6+AFK.indexOf(m.af[0]):49+ELK.indexOf(m.rel)*15+AFP.findIndex(p=>p[0]===m.af[0]&&p[1]===m.af[1]);
function rankFrom(m,c){if(c>=1&&c<49){c--;return rankUp(m,1,ELK[Math.floor(c/6)],[AFK[c%6]]);}if(c>=49&&c<169){c-=49;return rankUp(m,2,ELK[Math.floor(c/15)],AFP[c%15].slice());}return m;}
/* one of this kind at the strength of this floor. A mender has fixed numbers, for whoever leads and for friends */
function freshMob(t,x,y){const n=t==='mender',m=makeMob(t,x,y,n?1:mobScale(depOf(D.floor)));if(n){m.hp=m.max=TIT.mend.hp;m.dmg=TIT.mend.dmg;}return m;}
function rollRank(m,R){const d=depOf(D.floor),k=(1+Math.min(d,30)/60)*(pot('pluck')?1.5:1);if(m.rk||m.t==='mender'||d<2)return m;const v=R(),e=d>=4&&!D.mobs.some(o=>o.rk===2&&o.hp>0)?0.008*k:0,E=ELK[Math.floor(R()*ELK.length)],p=R();
  if(v<e)return rankUp(m,2,E,AFP[Math.floor(p*AFP.length)].slice());if(v<e+0.04*k)return rankUp(m,1,E,[AFK[Math.floor(p*AFK.length)]]);return m;}
/* called once when a floor is made. Everybody on it rolls the same */
function foesIn(){D.kc=0;D.ec=[];if(D.boss)return;D.spots=D.mobs.map(m=>({x:m.x,y:m.y}));const R=rand((D.seed%1e9)+4242),pl=P.pots;P.pots=CO.run?[]:pl;for(const m of D.mobs)rollRank(m,R);P.pots=pl;}
/* brought by a calling foe: it does not come back and does not count. Friends only know it by its place in the list */
const called=m=>!!m.add||!!D.spots&&D.mobs.indexOf(m)>=D.spots.length;
const leftN=()=>Math.max(0,D.need-(D.kc||0));
const rankMulEl=(t,el)=>t.rel===el?EL_DOWN:OPPEL[t.rel]===el?EL_UP:0;
/* how much gets through its skin */
const rankGuard=(t,ek)=>has(t,'tough')&&!(t.stun>0||t.chill>0||ek>1)?0.65:1;
function rankLoot(t){const q=RNK[t.rk],f=depOf(D.floor),l=f<6?['gel','shell','wing','coral']:f<11?['coral','pearl','core','fang']:['pearl','core','fang','ink','lantern'],got={},put=(id,n)=>{got[id]=(got[id]||0)+n;};
  for(let k=0;k<t.rk;k++)put(pick(l),2+t.rk);if(VF(D.floor))put('embers',1+t.rk);
  const r=Math.random();if(r<0.4)put(VF(D.floor)?'fgeode':'geode',t.rk);else if(r<0.75)put(pick(['redcap','fennel','kelp','driftroot']),1+t.rk);else put(pick(['pheal','penergy']),t.rk);
  for(const id in got)add(id,got[id]);S.rareN=S.rareN||[0,0];S.rareN[t.rk-1]++;
  toast(`${t.rk===2?'💜':'💙'} ${foeName(t)}: ${Object.keys(got).map(id=>`${got[id]} ${ITEMS[id].e}`).join('  ')}`);SFX.win();
  if(Math.random()<(t.rk===2?0.5:0.06))charmFound(t.rel);}
function charmFound(e){S.charm=S.charm||{};const n=charms(e);if(n>=CHMAX){earn(800);toast(`You have all five ${ELS[e].n} charms, so this one was sold for 800g.`);return;}S.charm[e]=n+1;showBanner(`${ELS[e].n.toUpperCase()} CHARM`,`${ELS[e].e} ${ELS[e].n} hits ${Math.round((n+1)*CHUP*100)}% harder, for good`,ELS[e].col);logIt(ELS[e].e,`Found a ${ELS[e].n} charm (${n+1} of ${CHMAX}).`);save();}
/* the elements spelled out: what monsters fall behind when they die */
function foeDied(t){if(has(t,'volatile'))ecPut(t.x,t.y,t.r+56,1.1,t.rel,Math.round(t.dmg*1.1));if(t.rk)rankLoot(t);if(!called(t)&&!D.boss)t.rsT=50+Math.random()*30;}

/* ---------- they come back ---------- */
const away1=s=>Math.abs(s.x-P.x)>W/2/zoom+50||Math.abs(s.y-P.y)>H/2/zoom+60||!los(P,s);
function comeBack(dt){if(D.boss||coGuest()||!D.spots||D.tre)return;const all=[P,...(CO.run?mates():[])];
  for(let i=0;i<D.mobs.length;i++){const o=D.mobs[i];if(o.hp>0||called(o))continue;if(!(o.rsT>0)){/* it fell before this player came */o.rsT=50+Math.random()*30;continue;}o.rsT-=dt;if(o.rsT>0)continue;
    let q=null;for(let k=0;k<12&&!q;k++){const s=pick(D.spots);if(away1(s)&&all.every(a=>{const d=dist(a,s);return d>(a===P?430:620)||d>300&&!los(a,s);})&&Math.hypot(s.x-D.exit.x,s.y-D.exit.y)>360&&!D.mobs.some(m=>m.hp>0&&dist(m,s)<50))q=s;}
    if(!q){o.rsT=4;continue;}
    const types=D.th.mobs||floorMobTypes(D.floor),m=makeMob(pick(types),q.x,q.y,mobScale(depOf(D.floor)));m.gen=((o.gen||0)+1)%36;D.mobs[i]=m;D.scaled=-1;rollRank(m,Math.random);}}

/* ---------- circles that burst: rare monsters, and bosses in their later parts. Everybody dodges the own ones ---------- */
function ecPut(x,y,r,t,el,d){D.ec=D.ec||[];if(D.ec.length<16)D.ec.push({x,y,r,t,T:t,el,d});}
function foeTick(dt){if(!D)return;if(D.hall){hallTick(dt);return;}comeBack(dt);const g=coGuest();
  for(const m of D.mobs)if(m.t==='angler'&&m.hp>0)hidSeen(m);
  for(const m of D.mobs){if(!m.rk||!(m.hp>0)||hid(m))continue;const d=dist(P,m);
    if(!m.seen&&d<480&&los(P,m)){m.seen=1;SFX.counter();toast(`${m.rk===2?'💜 An epic':'💙 A rare'} foe: ${foeName(m)}. It ${m.af.map(a=>AFF[a][1]).join(', and it ')}.`);if(m.rk===2)showBanner('EPIC FOE',foeName(m),RNK[2].col);}
    if(m.aggro&&!(m.stun>0)&&has(m,'mortar')&&d<380&&P.hp>0){m.moT=(m.moT===undefined?1.6:m.moT)-dt;if(m.moT<=0&&los(P,m)){m.moT=3.6;ecPut(P.x,P.y,50,1,m.rel,Math.round(m.dmg*0.8));tone(320,0.2,'triangle',0.04,220);}}
    if(!g&&has(m,'caller')&&!m.called&&m.hp<m.max*0.6&&D.mobs.length<56){m.called=1;comboTxt(m,'IT CALLS!',RNK[m.rk].col);SFX.roar();for(let i=0;i<2;i++){const a=Math.random()*6.28,x=m.x+Math.cos(a)*50,y=m.y+Math.sin(a)*50,ok=!solidAt(x,y,18),e=makeMob(m.t,ok?x:m.x,ok?y:m.y,mobScale(depOf(D.floor))*0.8);e.aggro=true;e.add=1;D.mobs.push(e);emit(e.x,e.y,14,[ELS[m.rel].col,'#ffffff'],160,0.5,3);}}}
  const b=D.boss,C=b&&BCAST[b.kind];if(C&&b.alive&&fighting&&!(b.stag>0)&&P.hp>0){const ph=b.hp<=b.max/3+1?2:b.hp<=b.max*2/3+1?1:0;if(ph){b.ecT=(b.ecT===undefined?3:b.ecT)-dt;if(b.ecT<=0){b.ecT=8.5-ph;const e=C[ph-1],n=Math.round(10*b.dm);ecPut(P.x,P.y,56,1.15,e,n);if(ph===2)ecPut(clamp(P.x+P.fx*120,50,D.w-50),clamp(P.y+P.fy*120,60,D.h-50),56,1.45,e,n);tone(260,0.25,'triangle',0.05,160);}}}
  if(D.ec&&D.ec.length){for(const c of D.ec){c.t-=dt;if(c.t<=0){const q=ELS[c.el].col;boom(c.x,c.y,c.r,hexRgb(q));emit(c.x,c.y,22,[q,'#ffffff'],230,0.6,4);SFX.slam();if(Math.hypot(P.x-c.x,P.y-c.y)<c.r+P.r*0.6){HEL=c.el;hurt(c.d,b&&b.alive?'contact':'slime');HEL=null;}}}if(!D)return;D.ec=D.ec.filter(c=>c.t>0);}
  touchTick(dt);}
function drawFoeRings(){if(!D||!D.ec)return;for(const c of D.ec){const k=1-c.t/c.T,q=hexRgb(ELS[c.el].col);cx.beginPath();cx.arc(c.x,c.y,c.r,0,7);cx.fillStyle=`rgba(${q},0.16)`;cx.fill();cx.beginPath();cx.arc(c.x,c.y,c.r*k,0,7);cx.fillStyle=`rgba(${q},0.34)`;cx.fill();cx.strokeStyle='#ff5d73';cx.lineWidth=3;cx.beginPath();cx.arc(c.x,c.y,c.r,0,7);cx.stroke();label(ELS[c.el].e,c.x,c.y+6,16,'#fff');}}

/* ---------- what their elements do to you ---------- */
let HATT=null,HEL=null;
function hurtEl(src){if(!D||scene!=='dungeon')return null;if(HEL)return HEL;if(HATT)return mobElm(HATT);const b=D.boss;if(b&&b.alive&&fighting&&BEL[b.kind])return src==='counter'?null:BEL[b.kind][src]||BEL[b.kind]._;return MEL[src]||null;}
const ward=e=>{const o=offOn();return!!e&&!!o&&o.el===e;};
const TOUCH={fire:['fireT',3],water:['wetT',4],frost:['coldT',1.8],earth:['crackT',4],poison:['toxT',5],shadow:['dimT',4]};
/* deeper than the first floors every hit leaves something behind. The piece in your other hand halves it when it has the same element */
function elTouch(e,d){if(!e||!D||P.hp<=0||(!D.boss&&depOf(D.floor)<TOUCHLV))return;const w=ward(e)?0.5:1,q=TOUCH[e];if(q)P[q[0]]=Math.max(P[q[0]]||0,q[1]*w);
  if(e==='fire')P.fireD=Math.max(1,d*0.05);else if(e==='poison')P.toxD=Math.max(1,d*0.04);else if(e==='storm'){const n=Math.round(10*w);P.en=Math.max(0,P.en-n);popText(P.x+18,P.y-46,`-${n} ⚡`,ELS.storm.col);}
  else if(e==='wind'){const a=HATT||(D.boss&&D.boss.alive?D.boss:null);if(a){const l=Math.max(1,dist(a,P));for(let i=0;i<Math.round(6*w);i++)shove(P,(P.x-a.x)/l*8,(P.y-a.y)/l*8);}}}
function touchTick(dt){for(const e in TOUCH){const k=TOUCH[e][0];if(P[k]>0)P[k]-=dt;}
  if((P.fireT>0||P.toxT>0)&&P.hp>0){P.tchT=(P.tchT||0.7)-dt;if(P.tchT<=0){P.tchT=0.7;const n=Math.round((P.fireT>0?P.fireD:0)+(P.toxT>0?P.toxD:0));if(n>0&&P.hp>1){const h=Math.min(n,Math.ceil(P.hp)-1);P.hp-=h;if(h)popText(P.x+rnd(-8,8),P.y-32,'-'+h,P.fireT>0?ELS.fire.col:ELS.poison.col);}emit(P.x+rnd(-8,8),P.y-10,3,P.fireT>0?ELS.fire.col:ELS.poison.col,40,0.5,3,-60);}}}
function touchOff(){for(const e in TOUCH)P[TOUCH[e][0]]=0;}
const touchSigns=()=>Object.keys(TOUCH).filter(e=>P[TOUCH[e][0]]>0).map(e=>ELS[e].e).join('');

/* ---------- how they look ---------- */
function rankLook(m){if(!m.rk)return;const q=RNK[m.rk];cx.strokeStyle=q.col;cx.lineWidth=PS;cx.beginPath();cx.ellipse(m.x,m.y+m.r*0.7,m.r*1.35,m.r*0.55,0,0,7);cx.stroke();if(m.rk===2)cx.stroke();if(Math.random()<(m.rk===2?0.3:0.12))emit(m.x+rnd(-m.r,m.r),m.y-rnd(0,m.r*2),1,[ELS[m.rel].col,q.col],14,0.7,3,-30);RKZ={k:q.k,c:ELS[m.rel].col,id:'R'+m.rk+m.rel};}
function rankName(m){if(!m.rk||dist(P,m)>330)return;olabel(`${ELS[m.rel].e} ${foeName(m)}`,m.x,m.y-m.r-(m.t==='golem'?54:m.t==='listener'||m.t==='hermit'?60:36),11,RNK[m.rk].col);}
/* in the journal */
function foePage(b){b.appendChild(el('div','sh','Rare and epic foes'));const n=S.rareN||[0,0];note(b,`Now and then a monster wears another element. <b style="color:#1878a8">Rare</b> ones can do one more thing, <b style="color:#7b3fb0">epic</b> ones two. They are tougher and leave more behind. Beaten so far: <b>${n[0]}</b> rare, <b>${n[1]}</b> epic. Monsters you beat come back after about a minute, out of your sight.`);
  const g=el('div','weak');for(const k of AFK)g.appendChild(el('div','two2',`<b>${AFF[k][0]}</b><span>${AFF[k][1]}</span>`));b.appendChild(g);
  b.appendChild(el('div','sh','Charms'));note(b,`Epic foes often carry a charm of their element, rare ones seldom. Each makes that element ${Math.round(CHUP*100)}% stronger for good, up to ${CHMAX} of each.`);const c=el('div','weak');for(const e of Object.keys(ELS))c.appendChild(el('div',charms(e)?'':'dimmed',`<b>${elTag(e)}</b><span>${charms(e)} of ${CHMAX}</span><span>+${Math.round(charms(e)*CHUP*100)}%</span>`));b.appendChild(c);
  b.appendChild(el('div','sh','What their elements do to you'));const w=el('div','weak');for(const [e,s] of [['fire','Burns for 3 seconds'],['water','Energy comes back slower'],['frost','You walk slower'],['storm','Takes 10 energy'],['wind','Pushes you away'],['earth','The next hits hurt 10% more'],['poison','Hurts for 5 seconds'],['shadow','You hit 12% softer']])w.appendChild(el('div','two2',`<b>${elTag(e)}</b><span>${s}</span>`));b.appendChild(w);note(b,'A shield, book or quiver of the same element halves this and takes 15% off the hit.');}
