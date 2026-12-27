/* ================= POTIONS: herbs to pick, a cauldron where you find out recipes yourself, ten potions, bombs =================
   S.brew: k potions you know, t combinations you tried, ld day of the last Phoenix Potion, bs which bomb the button uses.
   S.herb: b the quarter of an hour, l what you picked in it. P.pots: what works right now {id,t}. */
function fixBrew(s,fresh){const r=s.brew&&typeof s.brew==='object'?s.brew:{},A=v=>Array.isArray(v)?v:[];s.brew={k:[...new Set(['pheal',...A(r.k)])].filter(k=>POTIONS[k]),t:[...new Set(A(r.t))].filter(k=>typeof k==='string').slice(-150),ld:Math.max(0,Math.floor(+r.ld)||0),px:r.px?1:0,bs:r.bs==='bigbomb'?'bigbomb':'bomb'};
  const h=s.herb&&typeof s.herb==='object'?s.herb:{};s.herb={b:+h.b||0,l:A(h.l)};if(!s.n33){s.n33=1;if(!fresh)s.new33=1;}}

/* ---------- herbs: the same places for a quarter of an hour, then others ---------- */
const HSP={k:'',l:[]},herbDark=()=>S.min>=18*60||S.min<6*60;
function herbSpots(){const t=away()?LAND.isle:HM===S?'home':'',Z=HERBS[t];if(!Z)return[];const b=Math.floor(Date.now()/HERBMS),k=t+S.isle+b;if(HSP.k===k&&HSP.f===FLD)return HSP.l;HSP.k=k;HSP.f=FLD;const Y=ISLES[island.type],R=rand((b%100000)*17+Y.seed+5),f=navTo(island.pier.x,island.pier.y-20),l=[],sd=Y.sand;
  for(const [id,n,z] of Z)for(let i=0,m=0;i<1600&&m<n;i++){const x=2+Math.floor(R()*(IW-4)),y=2+Math.floor(R()*(IH-4)),q=coast((x+0.5)*T,(y+0.5)*T);if(z==='shore'?q<16||q>Math.max(34,sd-10):z==='edge'?q<sd+4||q>sd+110:q<sd+50)continue;
    if(f[y*IW+x]<0||gObj.has(gk(x,y))||l.some(o=>Math.hypot(o.a-x,o.c-y)<3)||PLOT_POS.some(p=>HM===S&&Math.abs(p.x-(x+0.5)*T)<T&&Math.abs(p.y-(y+0.5)*T)<T))continue;l.push({a:x,c:y,x:(x+0.5)*T,y:(y+0.7)*T,id,i:t[0]+gk(x,y)});m++;}
  return HSP.l=l;}
function herbLeft(){const b=Math.floor(Date.now()/HERBMS);if(S.herb.b!==b)S.herb={b,l:[]};return herbSpots().filter(o=>!S.herb.l.includes(o.i)&&(o.id!=='moonfl'||herbDark())&&!gObj.has(gk(o.a,o.c)));}
function herbTake(o,done){if(bagStop(o.id))return;done();SFX.pluck();emit(o.x,o.y-12,12,['#b5e48c','#ffffff','#6cbd55'],130,0.5,3,140);give(o.x,o.y,{[o.id]:1+ROLL(0.35)});S.stats.herb=(S.stats.herb||0)+1;lifeXP('gather',5);gainXP(3);checkQuests();save();}
const pickAct=(o,f)=>({l:'Pick',x:o.x,y:o.y-40,f:()=>herbTake(o,f)});
function herbAct(){if(VIN||HM!==S&&!away())return null;const o=herbLeft().find(o=>dist(P,o)<40);return o?pickAct(o,()=>S.herb.l.push(o.i)):null;}
/* bluecaps grow in the Grotto, in corners where little happens */
function capsD(){if(!D)return[];if(D.hb)return D.hb;D.hb=[];if(D.boss||VF(D.floor)||D.floor<2||!D.fromStart)return D.hb;const f=D.fromStart,C=D.cols,n=1+ROLL(0.4),far=[];for(let c=C;c<f.length-C;c++)if(f[c]>9&&[c-1,c+1,c+C].every(q=>f[q]>=0))far.push(c);
  for(let k=0;k<200&&D.hb.length<n&&far.length;k++){const c=pick(far),o={x:(c%C+0.5)*T,y:(Math.floor(c/C)+0.6)*T,id:'bluecap'};if([D.down,D.exit,D.chest,...D.rocks,...D.nodes].some(q=>q&&dist(q,o)<(q.r||30)+24)||D.hb.some(q=>dist(q,o)<200))continue;D.hb.push(o);}return D.hb;}
function capAct(){const o=capsD().find(o=>!o.got&&dist(P,o)<42);return o?pickAct(o,()=>{o.got=1;}):null;}
function drawHerb(o){shadow(o.x,o.y+3,11,4);drawArt({c:icoArt(o.id),w:40,h:40},o.x,o.y+6);if(o.id==='moonfl'||o.id==='bluecap')glow(o.x,o.y-12,34,o.id==='moonfl'?'200,190,255':'110,190,255',0.35+0.1*Math.sin(time*2+o.x));if((time*0.6+o.x*0.013)%2.4<0.35)glint(o.x+9,o.y-26);}
function brewEnts(ents){const see=o=>o.x>camX-50&&o.x<camX+W/zoom+50&&o.y>camY-20&&o.y<camY+H/zoom+60;if(scene==='dungeon'){for(const o of capsD())if(!o.got&&see(o))ents.push({y:o.y,d:()=>drawHerb(o)});}else if(HM===S||away())for(const o of herbLeft())if(see(o))ents.push({y:o.y,d:()=>drawHerb(o)});
  for(const b of BOMBS)ents.push({y:b.y,d:()=>{const k=1-b.t/b.T;cx.strokeStyle=`rgba(255,120,60,${0.4+0.45*k})`;cx.lineWidth=3;cx.beginPath();cx.arc(b.x,b.y,b.r,0,7);cx.stroke();drawBomb(b.x,b.y,b.big,beat(3,12+k*10));}});}

/* ---------- drinking ---------- */
const pot=id=>!!(P.pots&&P.pots.some(q=>q.id===id)),potKnown=id=>S.brew.k.includes(id);
let sipAt=0;const SIPCD=45;
const tooLate=()=>dead||P.hp<=0||P.down>0;/* nobody eats or drinks lying on the ground */
function sipWhy(id){const q=POTIONS[id];if(tooLate())return'Too late for that.';if(!q.secs&&!q.once&&sipAt>time)return`Your stomach needs ${Math.ceil(sipAt-time)} more seconds.`;if(q.once&&noPhx())return'It has no power in the Sunken Temple.';if(q.once&&(S.brew.px||S.brew.ld===S.day))return S.brew.px?'It already watches over you.':'You had one today. Tomorrow again.';if(id==='pheal'&&P.hp>=maxHp())return'You are not hurt.';if(id==='penergy'&&P.en>=maxEn())return'You are full of energy.';return null;}
function drink(id){const q=POTIONS[id],w=sipWhy(id);if(w){SFX.hurt();toast(w);return false;}quickSet(id);spend(id,1);SFX.eat();SFX.magic();const h=pk('brew',6,0)?1.2:1;emit(P.x,P.y-24,20,['#c9b0ff','#ffffff','#9af0e4'],140,0.8,3,-60);
  if(id==='pheal'){const n=Math.round(maxHp()*0.5*h);P.hp=Math.min(maxHp(),P.hp+n);popText(P.x,P.y-46,`+${n} ❤`,'#9be564');}else if(id==='penergy'){const n=Math.round(maxEn()*0.6*h);P.en=Math.min(maxEn(),P.en+n);popText(P.x,P.y-46,`+${n} ⚡`,'#ffe066');}
  else if(q.once){S.brew.ld=S.day;S.brew.px=1;}else{P.pots=(P.pots||[]).filter(z=>z.id!==id);P.pots.push({id,t:q.secs*((pk('brew',6,0)?1.3:1)+(capeOn('brew')?0.15:0))});while(P.pots.length>(pk('brew',9,0)?2:1))P.pots.shift();}
  if(!q.secs&&!q.once)sipAt=time+SIPCD*(pk('brew',9,1)?0.5:1);S.stats.sip=(S.stats.sip||0)+1;toast(`${ITEMS[id].e} ${q.n}: ${q.d}`);save();return true;}
function brewTick(dt){if(P.pots)for(const q of [...P.pots]){q.t-=dt;if(q.t<=0){P.pots.splice(P.pots.indexOf(q),1);toast(`${POTIONS[q.id].n} wore off.`);}}bombTick(dt);}
const potsOff=()=>{P.pots=[];BOMBS.length=0;};
/* called when you fall: the Phoenix Potion picks you up, once */
const noPhx=()=>!!D&&scene==='dungeon'&&D.floor===RAIDF;/* the Titan is about not making the mistake */
function phoenix(){if(!S.brew.px||noPhx())return false;S.brew.px=0;P.hp=Math.round(maxHp()*0.5);P.inv=2.5;SFX.win();SFX.magic();addShake(6);emit(P.x,P.y-16,50,['#ffd166','#ff7b2e','#ffffff'],240,1,5,-60);fx.push({type:'ring',x:P.x,y:P.y,t:0.4,col:'255,170,60'});showBanner('UP AGAIN!','The Phoenix Potion caught you','#ffb45a');return true;}
const potInfo=()=>(P.pots||[]).map(q=>` · ${ITEMS[q.id].e} ${Math.ceil(q.t)}s`).join('')+(S.brew.px?` · ${ITEMS.plife.e}`:'');
function sipRows(b){let any=false;for(const id in POTIONS){const n=inBag(id);if(!n)continue;if(!any)b.appendChild(el('div','sh','Potions'));any=true;const q=POTIONS[id],w=sipWhy(id);row(b,{icon:ITEMS[id].e,title:`${q.n} ×${n}`,sub:q.d+(q.secs?` · ${clock(q.secs*(pk('brew',6,0)?1.3:1))}`:'')+(w?`<br><span class="noc">${w}</span>`:''),btns:[{l:'Drink',off:!!w,f:()=>{if(drink(id))closePanel();}}]});}
  if((P.pots||[]).length)note(b,`Working now: ${P.pots.map(q=>`${ITEMS[q.id].e} ${POTIONS[q.id].n} (${clock(q.t)})`).join(', ')}. ${pk('brew',9,0)?'Two at a time':'A new one takes its place'}, and a meal works beside it.`);return any;}

/* ---------- the cauldron ---------- */
function brewAct(){if(HM!==S)return null;let b=null,bd=38;for(const o of HM.deco)if(DECO[o.t].brew&&(!VIN||inPiece(o,dd(o)))){const d=edge(o);if(d<bd){bd=d;b=o;}}if(!b)return null;const m=mc(b);return{l:'Cauldron',x:m.x,y:m.y-66,in:1,f:()=>openBrew()};}
let bTab='try',bPick=[],bSay='';const comboKey=l=>[...l].sort().join('+');
const potOf=l=>Object.keys(POTIONS).find(k=>comboKey(POTIONS[k].need)===comboKey(l));
const needP=id=>Object.fromEntries(POTIONS[id].need.map(k=>[k,1]));
/* how close a mix is to something you do not know yet */
function mixHint(l){let best=0;for(const k in POTIONS)if(!potKnown(k))best=Math.max(best,POTIONS[k].need.filter(i=>l.includes(i)).length);return best>=2?'It bubbles for a moment. <b>Two of these belong together</b>, one is wrong.':best===1?'It smells a little like something. <b>No two of these</b> go together.':'Only brown soup. <b>Nothing here</b> goes into a potion you do not know yet.';}
function brewDone(id,n){let got=0,kept=0,k=0;setTimeout(()=>{goalDid('brew/'+id,k+got);},0);for(;k<n&&canPay(needP(id))&&bagRoom(id)>0;k++){if(pk('brew',6,1)&&Math.random()<0.25)kept++;else pay(needP(id));const two=Math.random()<Math.min(0.5,(pk('brew',3,0)?0.25:0)+(withCls('mage')?0.15:0));add(id,two?2:1);if(two)got++;S.stats.brew=(S.stats.brew||0)+1;gainXP(10);lifeXP('brew',12+Math.round(POTSELL[id]/12));}
  const s=[got?(got>1?`${got} times there was enough for two!`:'There was enough for two!'):'',kept?'Some ingredients were left over.':'',k<n&&bagRoom(id)<=0?`🎒 Your bag is full after ${k} of ${n}. The rest stays in your chests and bag.`:''].filter(Boolean).join(' ');if(s)toast(s);if(k){SFX.cook();emit(P.x,P.y-30,18,['#c9b0ff','#9af0e4','#ffffff'],130,0.8,3,-80);}checkQuests();save();return k;}
function brewN(id,n){work(`${ITEMS[id].e} Brewing ${n>1?n+' × ':''}${POTIONS[id].n}`,n>1?1.4+n*0.5:1.8,'sizzle',0.4,()=>{brewDone(id,n);refresh();});}
function brewTry(){const l=bPick.slice(),m=Object.fromEntries(l.map(k=>[k,1]));if(l.length!==3||!canPay(m))return;const id=potOf(l);if(id&&bagStop(id))return;work('🧪 Stirring',1.6,'sizzle',0.35,()=>{if(id){const nw=!potKnown(id);if(nw)S.brew.k.push(id);brewDone(id,1);bSay=nw?'':`That is the <b>${POTIONS[id].n}</b>. You know this one already.`;if(nw){SFX.win();showBanner('NEW POTION',POTIONS[id].n,'#c9b0ff');logIt('🧪',`You found out how to brew the ${POTIONS[id].n}.`);lifeXP('brew',40);bSay=`${ITEMS[id].e} <b>${POTIONS[id].n}!</b> ${POTIONS[id].d}. You can brew it any time now.`;bPick=[];checkQuests();}}
    else{pay(m);const k=comboKey(l);if(!S.brew.t.includes(k)){S.brew.t.push(k);lifeXP('brew',5);}bSay=mixHint(l);SFX.gel();emit(P.x,P.y-30,14,['#8a6a4a','#b59a6a'],90,0.9,4,-50);}save();refresh();});}
function openBrew(){openPanel('Cauldron',b=>{const kn=S.brew.k.length,all=Object.keys(POTIONS).length;tabs(b,[['try','🔎 Try out'],['list',`🧪 Potions ${kn}/${all}`],['more','💣 Bombs and bait']],bTab,t=>{bTab=t;openBrew();});
  if(bTab==='try'){note(b,`Put <b>three different things</b> into the water. If they belong together you find out a new potion, and if not you learn how close you were. ${kn<all?`${all-kn} are still unknown.`:'You know them all!'}`);
    const top=el('div','slots three');for(let i=0;i<3;i++){const id=bPick[i],c=el('button','slot'+(id?' on':''),`<small>${i+1}</small><span>${id?ITEMS[id].e:'➕'}</span><b>${id?ITEMS[id].n:'Choose below'}</b>`);c.onclick=()=>{if(id){bPick.splice(i,1);SFX.click();refresh();}};top.appendChild(c);}b.appendChild(top);
    const old=bPick.length===3&&!potOf(bPick)&&S.brew.t.includes(comboKey(bPick)),kno=bPick.length===3&&potKnown(potOf(bPick)),r=el('div','actions'),go=el('button','btn big',kno?`Brew ${POTIONS[potOf(bPick)].n}`:'🧪 Stir');go.disabled=bPick.length!==3||old||!canPay(Object.fromEntries(bPick.map(k=>[k,1])));go.onclick=brewTry;r.appendChild(go);b.appendChild(r);
    if(old)note(b,'You tried this before. '+mixHint(bPick),'warn');else if(bSay)note(b,bSay);
    b.appendChild(el('div','sh','What you have'));const g=el('div','grid');for(const id of BREWIN){const n=avail(id);if(!n&&!S.found[id])continue;const c=el('div','cell sel'+(bPick.includes(id)?' on':''),`<span>${ITEMS[id].e}</span><b>${n}</b><small>${ITEMS[id].n}</small>`);if(!n)c.style.opacity=0.45;c.onclick=()=>{if(bPick.includes(id))bPick.splice(bPick.indexOf(id),1);else if(!n){toast(`📍 ${WHERE[id]||'Grow it on your farm'}`);return;}else{if(bPick.length>2)bPick.shift();bPick.push(id);}SFX.click();bSay='';refresh();};g.appendChild(c);}b.appendChild(g);
    note(b,'Herbs grow near the beach, in the Old Forest, in the Quarry, on Lost Isle and in the Grotto, and new ones come up every 15 minutes.');}
  else if(bTab==='list')for(const id in POTIONS){const q=POTIONS[id],k=potKnown(id),t=q.secs?` · ${clock(q.secs)}`:'';if(k){const m=needP(id),mx=Math.min(5,...q.need.map(i=>avail(i)));row(b,{icon:ITEMS[id].e,title:`${q.n}${have(id)?` (have ${have(id)})`:''}`,sub:q.d+t+costText(m),btns:[goalB('brew/'+id)].concat([1,mx].filter((n,i)=>!i||n>1).map(n=>({l:n>1?`x${n}`:'Brew',off:!canPay(m),f:()=>brewN(id,n)})))});}
    else{const h=q.need.slice(0,pk('brew',3,1)?2:1).map(i=>`${ITEMS[i].e} ${ITEMS[i].n}`).join(' and ');row(b,{icon:'❔',title:'Unknown potion',sub:`${q.d}${t}<br>Nana says: there is ${h} in it.`,dim:true,btns:[]});}}
  else for(const [id,n,m,d] of BREWMAKE)row(b,{icon:ITEMS[id].e,title:`${ITEMS[id].n}${n>1?' ×'+n:''}${have(id)?` (have ${have(id)})`:''}`,sub:d+costText(m),btns:[goalB('make/'+id)].concat([1,5].map(q=>({l:q>1?`x${q}`:'Make',cls:q>1?'alt':'',off:!canPay(Object.fromEntries(Object.keys(m).map(k=>[k,m[k]*q]))),f:()=>{if(bagStop(id))return;work(`${ITEMS[id].e} Making ${ITEMS[id].n}`,q>1?2.2:1.2,'hammer',0.3,()=>{pay(Object.fromEntries(Object.keys(m).map(k=>[k,m[k]*q])));add(id,n*q);lifeXP('brew',4*q);goalDid('make/'+id,q);SFX.buy();save();refresh();});}})))});
  if(bTab==='more')note(b,'A 💣 button appears in the Grotto, in Fire Mountain and in the Quarry while you carry bombs. On a keyboard it is G.');},()=>openBrew());}

/* ---------- bombs ---------- */
const BOMBS=[];let bombCd=0;const BOMBR={bomb:105,bigbomb:165};
const bombId=()=>inBag(S.brew.bs)?S.brew.bs:inBag('bomb')?'bomb':inBag('bigbomb')?'bigbomb':null;
const bombHere=()=>scene==='dungeon'&&!!D||scene==='island'&&!VIN&&(HM===S?nearRock():away()&&!atLost()&&LAND.isle==='quarry');
const nearRock=()=>HM.deco.some(o=>o.t==='boulder'&&!isCut(o)&&edge(o)<90);
function bombBtn(p,r){const id=ARR?'bomb':bombHere()&&bombId();return id?[{id:'bomb',x:p.x,y:p.y,r,l:ARR?'Bomb':`${inBag(id)} left`,col:'#ff9a4a',emo:ITEMS[id].e,cdm:2.5,cdn:Math.max(0,bombCd-time)}]:[];}
function bombGo(){const id=bombId();if(!id||!bombHere()||bombCd>time||dead||P.hp<=0)return;spend(id,1);bombCd=time+2.5;const l=Math.hypot(P.fx,P.fy)||1;let x=P.x+P.fx/l*30,y=P.y+P.fy/l*22;if(scene==='dungeon'&&!los(P,{x,y})){x=P.x;y=P.y;}BOMBS.push({x,y:y+6,big:id==='bigbomb',r:BOMBR[id]*(pk('mine',6,0)?1.33:1),t:1,T:1,D:scene==='dungeon'?D:null,H:HM});noise(0.25,0.06,5200,'highpass');tone(300,0.08,'square',0.03,120);}
function bombTick(dt){for(let i=BOMBS.length-1;i>=0;i--){const b=BOMBS[i];if(b.D!==(scene==='dungeon'?D:null)||b.H!==HM){BOMBS.splice(i,1);continue;}b.t-=dt;if(Math.random()<dt*20)emit(b.x+8,b.y-30,1,['#ffe26a','#ff8a1f'],40,0.3,2,-20);if(b.t<=0){BOMBS.splice(i,1);bombBoom(b);}}}
function bombBoom(b){SFX.breakit();SFX.slam();addShake(b.big?10:7);rumble(0.8,220);boom(b.x,b.y,b.r,'255,150,60');emit(b.x,b.y-8,b.big?60:38,['#ffd166','#ff7b2e','#5c5668','#ffffff'],b.r*2.6,0.7,6,80);S.stats.bomb=(S.stats.bomb||0)+1;const lv=toolLv('pick')+(b.big?1:0),near=q=>Math.hypot(q.x-b.x,q.y-b.y)<b.r;
  if(scene==='dungeon'&&D){for(const m of D.mobs)if(m.hp>0&&!hid(m)&&near(m)&&los(b,m)){const d=Math.ceil((m.max||m.hp)*(b.big?0.9:0.45))+(b.big?40:20);m.hp-=d;coHit(m,d,0);m.hurtT=0.1;m.aggro=true;popText(m.x,m.y-m.r,String(d),'#ffb45a');if(m.hp<=0)mobDie(m);else shove(m,(m.x-b.x)*0.4,(m.y-b.y)*0.4);}
    const B=D.boss;if(B&&B.alive&&fighting&&!D.bossIntro&&Math.hypot(B.x-b.x,B.y-b.y)<b.r+B.r){const d=Math.ceil((B.max||B.hp)*(b.big?0.012:0.005)*(B.kind==='titan'?0.4:1));coHit(B,d,0);B.hp=coGuest()?Math.max(1,B.hp-d):Math.max(B.hp-d,phaseGate(B));B.hurtT=0.1;popText(B.x,B.y-B.r,String(d),'#ffb45a');if(B.hp<=0)bossDefeated(B);if(!D)return;}
    for(const n of [...D.nodes])if(n.hp>0&&near(n)){if(n.ore){if(ORES[n.kind].lv<=lv)oreDone(n);}else hit(n,9999,primSkill());}}
  else{for(const o of HM.deco.filter(o=>o.t==='boulder'&&WILD[o.t]&&!isCut(o)&&near(mc(o))))wildDone(o,WILD[o.t],wildAt(o));if(away()&&!atLost()&&LAND.isle==='quarry'){for(const v of [...RPL.veins])if(near(v)&&veinUp(v)&&ORES[v.kind].lv<=lv)oreDone(v);for(const q of RPL.big)if(q.k==='rock'&&near(q)&&bigUp(q)&&lv>=1)bigHit(q,b.big?16:8);}}
  if(!pk('mine',6,0)&&Math.hypot(P.x-b.x,P.y-b.y)<b.r*0.6)hurt(Math.round(maxHp()*(b.big?0.3:0.18)),'bomb');checkQuests();save();}
