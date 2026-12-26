/* ================= KIDS: children who live with you and help on the island. You learn together =================
   A child needs a small bed. They work by day, come home in the evening, and never go into the Grotto. */
const KIDJOBS={wood:{e:'🪓',n:'Gather wood',life:'gather',d:'Wood, fiber and acorns'},fish:{e:'🎣',n:'Fish at the pier',life:'fish',d:'Fish to cook or sell'},farm:{e:'🌱',n:'Help on the field',life:'farm',d:'Waters, and picks what is ready'},stone:{e:'⛏️',n:'Gather stone',life:'mine',d:'Stone, clay and coal'},play:{e:'🎈',n:'Play',d:'A free day costs nothing'}};
const KIDAT=[10,16,22],KIDCOST=[1500,3000,6000],KIDMAX=10,KIDTRIP=38,KIDBAG=80;
const kids=()=>Array.isArray(S.kids)?S.kids:(S.kids=[]);
const kidNeed=l=>Math.round(22*Math.pow(l-1,1.6));/* experience for a level */
const kidLv=k=>{let l=1;while(l<KIDMAX&&(k.x||0)>=kidNeed(l+1))l++;return l;};
const kidPay=k=>30+15*kidLv(k);
const kidRoom=()=>KIDAT.filter(l=>S.level>=l).length;
const kidBeds=()=>[...S.deco.filter(o=>o.t==='kbed'),...S.placed.filter(p=>(FURN[p.t]||{}).deco==='kbed')];
const kidBed=k=>kidBeds()[kids().indexOf(k)]||null;
const kidN=k=>Object.values(k.bag||{}).reduce((a,n)=>a+n,0);
const KST={};/* where each of them is right now */
const KIDNAMES=['Shaki','Jandi','Milu','Tico','Lina','Rafa','Yuki','Nelo','Suri','Dario','Lali','Junchi','Kenza','Pipo'];
function kidLook(){return{body:'n',skin:pick(SKINS.slice(0,SKINN)),hair:pick(HOPT.hair.map(h=>h[0]).filter(h=>h!=='bald')),hairC:pick(HAIRC.slice(0,7)),eye:pick(EYEC),outfit:pick(['shirt','overalls','dress','pinafore','sailor','hoodie','sweater','tunic']),shirt:pick(CLOTHC.slice(0,9)),pants:pick(CLOTHC.slice(0,9)),hat:pick(['none','none','cap','flowers','beanie']),hatC:pick(CLOTHC.slice(0,9)),extra:pick(['none','none','freckles','bloom']),pat:pick(['none','none','dots','hoops','star','heart','fishy','sun']),accC:pick(CLOTHC.slice(0,9)),legs:pick(['long','shorts','patched']),feet:pick(['shoes','sneakers','boots']),pack:pick(['none','none','none','pack','net','fairy'])};}
function kidSpr(k){const id='kid'+k.id+Object.values(k.look).join('');if(!NPC_SPR[id])NPC_SPR[id]=heroSprites(k.look,null,true);return id;}
const kidDay=()=>{const h=S.min/60;return h>=6.8&&h<19.5;};
/* what keeps somebody from working, or '' */
function kidWhy(k){if(k.job==='play')return'free';if(!kidBed(k))return'bed';if(!kidDay())return'night';if(kidN(k)>=KIDBAG)return'full';if(k.pd!==S.day&&S.gold<kidPay(k))return'pay';return'';}
const KIDSAY={free:'Playing',bed:'Has no bed. Place a small bed (🔨 Build, inside)',night:'At home for the night',full:'The basket is full',pay:'Waits until you can pay the day'};
/* what comes home from one round */
function kidGoods(k){const l=kidLv(k),r=Math.random,g={};const a=(id,n)=>{if(n>0)g[id]=(g[id]||0)+n;};
  if(k.job==='wood'){a('wood',3+Math.floor(l/3));if(r()<0.5)a('fiber',2);if(r()<0.25)a('acorn',1);if(l>=4&&r()<0.2)a('resin',1);if(l>=6&&r()<0.2)a('hard',1);}
  if(k.job==='stone'){a('stone',3+Math.floor(l/3));if(r()<0.3)a('clay',1);if(r()<0.25)a('coal',1);if(l>=4&&r()<0.2)a('cuore',1);}
  if(k.job==='fish')for(let i=0;i<(r()<l*0.05?2:1);i++){const w={sardine:60,snapper:22+l*2,parrot:4+l*2};let q=r()*(w.sardine+w.snapper+w.parrot),id='sardine';for(const f in w){q-=w[f];if(q<=0){id=f;break;}}a(id,1);S.stats.kfish=(S.stats.kfish||0)+1;}
  if(k.job==='farm'){let w=3+l,h=2+l;for(const p of S.plots){if(w<=0)break;if(p.c&&!p.w&&!plotReady(p)){p.w=true;w--;}}
    KIDGET=g;try{for(let i=0;i<S.plots.length&&h>0;i++){const p=S.plots[i];if(p&&p.c&&p.big===undefined&&plotReady(p)){reap(i);h--;}}}finally{KIDGET=null;}}
  return g;}
/* a basket goes into the chest that already holds such things, or that has the label */
function kidStore(k){let n=0;for(const id in k.bag){const b=homeFor(id);if(!b)continue;const q=Math.min(k.bag[id],boxRoom(b,id));if(q<=0)continue;b.inv[id]=(b.inv[id]||0)+q;S.found[id]=1;n+=q;k.bag[id]-=q;if(!k.bag[id])delete k.bag[id];}return n;}
function kidDone(k){if(k.pd!==S.day){const p=kidPay(k);if(S.gold<p)return;S.gold-=p;k.pd=S.day;}
  const g=kidGoods(k),st=KST[k.id],l0=kidLv(k),J=KIDJOBS[k.job],see=st&&st.vis&&scene==='island'&&HM===S;let i=0;for(const id in g){k.bag[id]=(k.bag[id]||0)+g[id];if(see)popText(st.x,st.y-44-i++*16,`+${g[id]} ${itemOf(id).e}`,'#b5e48c');}
  k.x=(k.x||0)+8;k.n=(k.n||0)+1;KIDGET={};try{gainXP(2+Math.floor(l0/2));lifeXP(J.life,3);}finally{KIDGET=null;}if(k.auto!==0)kidStore(k);kidUp(k,l0);if(kidN(k)>=KIDBAG)logIt('🧺',`${k.n0}'s basket is full.`);}
function kidUp(k,l0){const l=kidLv(k);if(l>l0){logIt('🧒🏽',`${k.n0} is now level ${l}.`);toast(`🧒🏽 ${k.n0} reached level ${l}!`);SFX.level();}}
/* when you do the same work yourself, they learn from you */
function kidLearn(life,n){for(const k of kids())if((KIDJOBS[k.job]||{}).life===life&&!kidWhy(k)){const l=kidLv(k);k.x=(k.x||0)+n*0.25;kidUp(k,l);}}
/* ---------- walking around ---------- */
function kidHome(k){const b=kidBed(k);if(b&&S.deco.includes(b)){for(const [i,j] of [[0,1],[1,0],[-1,0],[0,-1],[1,1],[-1,1]])if(freeTile(b.x+i,b.y+j))return{x:(b.x+i+0.5)*T,y:(b.y+j+0.5)*T,bed:b};}const d=homeDoors()[0];return d?{x:d.x,y:d.y+16}:spawnPoint();}
function kidSpot(k,st){const f=navTo(st.x,st.y),at=(a,b)=>a>0&&b>0&&a<IW&&b<IH&&f[b*IW+a]>=0?f[b*IW+a]:-1,i=kids().indexOf(k);
  const by=(l,far)=>{const c=[];for(const o of l)for(const [q,j] of [[0,1],[1,0],[-1,0]]){const n=at(o.x+q,o.y+j);if(n>=0&&n<far){c.push({n:n+Math.random()*8,x:(o.x+q+0.5)*T,y:(o.y+j+0.4)*T,fx:-q,fy:j?-1:0});break;}}c.sort((a,b)=>a.n-b.n);return c.length?c[Math.floor(Math.random()*Math.min(5,c.length))]:null;};let s=null;
  if(k.job==='wood')s=by(S.deco.filter(o=>WILD[o.t]&&WILD[o.t].k==='axe'&&!WILD[o.t].low&&!isCut(o)),70);if(k.job==='stone')s=by(S.deco.filter(o=>o.t==='boulder'&&!isCut(o)),70);
  if(k.job==='fish'){const p=island.pier;s={x:p.x+[-16,16,0][i%3],y:p.y+[70,100,40][i%3],fx:0,fy:1};}
  if(k.job==='farm'&&S.plots.length){const c=S.plots.map((p,n)=>n).filter(n=>S.plots[n].c&&PLOT_POS[n]&&at(Math.floor(PLOT_POS[n].x/T),Math.floor(PLOT_POS[n].y/T))>=0),n=c.length?pick(c):-1;if(n>=0)s={x:PLOT_POS[n].x,y:PLOT_POS[n].y,fx:1,fy:0};}
  if(!s){const h=kidHome(k),a=Math.floor(h.x/T),b=Math.floor(h.y/T);for(let n=0;n<40&&!s;n++){const x=a+Math.floor(rnd(-7,8)),y=b+Math.floor(rnd(-5,8));if(at(x,y)>=0)s={x:(x+0.5)*T,y:(y+0.5)*T,fx:0,fy:1};}}
  return s||{x:st.x,y:st.y,fx:0,fy:1};}
function kidTick(dt){if(HM!==S||!kids().length)return;const here=scene==='island';for(const k of kids()){const why=kidWhy(k),work=!why;let st=KST[k.id];
    if(!here){if(st)st.vis=false;if(work){k.t=(k.t||0)+dt;if(k.t>=KIDTRIP){k.t=0;kidDone(k);}}continue;}
    if(!st)st=KST[k.id]={};if(!st.vis){const h=kidHome(k);Object.assign(st,{vis:true,x:h.x,y:h.y,fx:0,fy:1,nav:null,spot:null,in:!kidDay()});}
    if(!kidDay()||!kidBed(k)&&k.job!=='play'){if(!st.in){const h=kidHome(k);kidWalk(st,h,dt);if(Math.hypot(h.x-st.x,h.y-st.y)<8&&!kidDay())st.in=true;}st.spot=null;continue;}
    st.in=false;if(st.job!==k.job+why){st.job=k.job+why;st.spot=null;}
    if(!st.spot){st.spot=kidSpot(work?k:{job:'play',id:k.id},st);st.w=0;}
    const d=Math.hypot(st.spot.x-st.x,st.spot.y-st.y);if(d>5){kidWalk(st,st.spot,dt);if(work)k.t=(k.t||0)+dt;continue;}
    st.moving=false;st.w+=dt;st.fx=st.spot.fx;st.fy=st.spot.fy;if(!work){if(st.w>6+k.id%5)st.spot=null;continue;}
    k.t=(k.t||0)+dt;st.hit=(st.hit||0)-dt;if(st.hit<=0){st.hit=k.job==='fish'?2.5:0.8;st.sw=0.25;const c={wood:['#c98f5b','#6cbd55'],stone:['#aeb5bd','#dfe3e7'],farm:['#7fd3ea','#bfe9f5'],fish:['#bfe9f5','#ffffff']}[k.job];if(dist(P,st)<500)emit(st.x+st.fx*20,st.y+(k.job==='fish'?46:-8)+st.fy*14,4,c,90,0.35,3,200);}
    if(st.sw>0)st.sw-=dt;if(k.t>=KIDTRIP&&st.w>8){k.t=0;kidDone(k);st.spot=null;}}}
function kidWalk(st,g,dt){const x=st.x,y=st.y;st.moving=true;walkNPC(st,g,Math.min(82*dt,Math.max(1,Math.hypot(g.x-x,g.y-y))));if(Math.hypot(st.x-x,st.y-y)>0.05){st.fx=st.x-x;st.fy=st.y-y;}}
function kidEnts(ents){if(HM!==S||scene!=='island')return;for(const k of kids()){const st=KST[k.id];if(!st||!st.vis)continue;if(st.in){const b=kidBed(k);if(b&&inSpot(b.x*T+2,b.y*T+2)&&S.deco.includes(b)&&dist(P,{x:b.x*T,y:b.y*T})<260)ents.push({y:(b.y+1)*T+2,d:()=>label('💤',(b.x+0.6)*T,b.y*T-20+Math.sin(time*2)*3,14)});continue;}if(inSpot(st.x,st.y))ents.push({y:st.y,d:()=>kidDraw(k,st)});}}
function kidDraw(k,st){const q=npcSprites(kidSpr(k)),img=sprOf(q,{fx:st.fx||0.01,fy:st.fy||0,get view(){return st.view;},set view(v){st.view=v;}},st.moving?beat(4,10):st.sw>0?6:beat(2,1.6,k.id)?5:4);shadow(st.x,st.y+5,12,4);putSpr(img,st.x,st.y+9);const d=dist(P,st);if(buildMode||d<190)nameTag(k.n0,st.x,st.y-62,'#fff3d6',1);if(d<190&&!kidWhy(k)&&k.job!=='play')label(KIDJOBS[k.job].e,st.x+20,st.y-38+Math.sin(time*3)*2,12);}
function kidAct(){let b=null,bd=40;for(const k of kids()){const st=KST[k.id];if(!st||!st.vis||st.in)continue;const d=dist(P,st);if(d<bd){bd=d;b=k;}}if(!b)return null;const st=KST[b.id];return{l:`Talk to ${b.n0}`,x:st.x,y:st.y-72,f:()=>openKid(b)};}
/* ---------- panels ---------- */
const KIDTALK={wood:['I found a branch longer than me!','The pines smell so good up close.'],fish:['Teo says you have to whisper to them.','One of them looked right at me!'],farm:['I gave the small ones a bit more water.','Can I name the pumpkin?'],stone:['This one looks like a turtle.','I only take the ones that say yes.'],play:['Look, I can hop the whole path on one leg!','Today I am a pirate.']};
const kidFace=(k,n)=>`<img class="fpic" alt="" width="${16*n}" height="${16*n}" src="${faceUrl(kidSpr(k))}">`;
function kidLine(k){const l=kidLv(k),w=kidWhy(k);return `Level ${l}${l<KIDMAX?` <small>(${Math.floor(k.x||0)}/${kidNeed(l+1)})</small>`:''} · ${w?KIDSAY[w]:KIDJOBS[k.job].n}`;}
function kidBasket(k){return Object.keys(k.bag).map(id=>`${itemOf(id).e} ${k.bag[id]}`).join(' &nbsp; ')||'Nothing in the basket yet';}
function kidTake(k){let n=0,left=0;for(const id in k.bag){const q=Math.min(k.bag[id],bagRoom(id));if(q>0){add(id,q);k.bag[id]-=q;n+=q;}if(!k.bag[id])delete k.bag[id];else left=1;}if(n)SFX.chest();toast(n?left?'Your bag is full. The rest stays in the basket.':'It is all in your bag.':left?'Your bag is full.':'The basket is empty.');save();}
function openKid(k){if(!kids().includes(k)){openKids();return;}openPanel(k.n0,b=>{const p=k.job==='play'?0:kidPay(k);note(b,`<div class="npc"><span class="av">${kidFace(k,4)}</span><div><b>${esc(k.n0)}</b><br>${kidLine(k)}<br><i>"${KIDTALK[k.job][S.day%2]}"</i></div></div>`);
  b.appendChild(el('div','sh','What shall I do?'));for(const j in KIDJOBS){const J=KIDJOBS[j],on=k.job===j;row(b,{icon:J.e,title:J.n,sub:J.d,btns:[{l:on?'✓':'Choose',off:on,f:()=>{k.job=j;k.t=0;SFX.click();save();refresh();}}]}).classList.toggle('hot',on);}
  note(b,p?`A working day costs <b>${p}g</b>, paid with the first round of the day.`:'A free day costs nothing.');
  b.appendChild(el('div','sh','Basket'));row(b,{icon:'🧺',title:`${kidN(k)} / ${KIDBAG}`,sub:kidBasket(k),btns:[{l:'Take',off:!kidN(k),f:()=>{kidTake(k);refresh();}}]});row(b,{icon:'📦',title:'Into the chests by itself',sub:'Goes to a chest that holds the same thing, or has the right label.',btns:[{l:k.auto===0?'Off':'On',cls:k.auto===0?'ghost':'',f:()=>{k.auto=k.auto===0?1:0;if(k.auto)kidStore(k);SFX.click();save();refresh();}}]});
  const r=el('div','actions'),i=el('input','name');i.maxLength=14;i.value=k.n0;i.setAttribute('aria-label','Name');i.onkeydown=e=>{e.stopPropagation();if(e.key==='Enter')i.blur();};i.onchange=()=>{k.n0=cleanName(i.value)||k.n0;save();};const q=el('button','btn ghost','🎲 New look');q.onclick=()=>{k.look=kidLook();SFX.click();save();refresh();};r.append(i,q);b.appendChild(r);},()=>openKid(k));}
let KNEW=null;
function openKids(){openPanel('Kids',b=>{const l=kids(),room=kidRoom(),n=l.length;
  if(!n)note(b,'The mail boat sometimes brings children who look for a home. They live with you, help by day and play when you let them. You learn together: their work gives you experience, and they learn when you do the same work. They never go into the Grotto.');
  for(const k of l)row(b,{icon:kidFace(k,2.5),title:esc(k.n0),sub:kidLine(k)+(kidN(k)?`<br>Basket: ${kidBasket(k)}`:''),btns:[...(kidN(k)?[{l:'Take',cls:'ghost',f:()=>{kidTake(k);refresh();}}]:[]),{l:'Open',f:()=>openKid(k)}]});
  if(n>=KIDAT.length){note(b,'The house is lively enough now.');return;}
  if(n>=room){note(b,`${n?'Another child':'The first child'} can come when you are level <b>${KIDAT[n]}</b>. You are level ${S.level}.`);return;}
  const beds=kidBeds().length;if(!KNEW)KNEW={n:pick(KIDNAMES.filter(q=>!l.some(k=>k.n0===q))),look:kidLook()};const t={id:'new'+n,look:KNEW.look},c=KIDCOST[n];
  b.appendChild(el('div','sh','Somebody is waiting at the pier'));note(b,`<div class="npc"><span class="av">${kidFace(t,4)}</span><div><b>${KNEW.n}</b><br>would like to live with you.</div></div>`);
  if(beds<=n){row(b,{icon:'🛏️',title:'First: a small bed',sub:'One bed for every child, in any house or under a roof of your own.'+costText({wood:10,fiber:8},0),btns:HM===S&&scene==='island'?[{l:'Place it',f:()=>{closePanel();startGarden(true);gCat='room';gSel='kbed';gTool='place';gVar=0;gRot=0;gAuto();renderGarden();toast('Tap the floor where the small bed should stand.');}}]:[]});return;}
  const r=el('div','actions'),y=el('button','btn big',`Welcome ${KNEW.n} (${c}g)`);y.disabled=S.gold<c;y.onclick=()=>{S.gold-=c;const k={id:Date.now()%1e9,n0:KNEW.n,look:KNEW.look,job:'play',x:0,bag:{},t:0,auto:1};l.push(k);KNEW=null;SFX.win();logIt('🧒🏽',`${k.n0} lives with you now.`);save();openKid(k);showBanner('WELCOME HOME',`${k.n0} lives with you now`,'#ffd166');};const q=el('button','btn ghost','🎲 Meet somebody else');q.onclick=()=>{KNEW=null;SFX.click();refresh();};r.append(y,q);b.appendChild(r);note(b,'The gold is for clothes, school books and a good meal.');},openKids);}
