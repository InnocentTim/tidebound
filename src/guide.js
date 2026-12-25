/* ================= GUIDE: the way in for a new player, and a golden arrow to whatever quest you follow =================
   It works on the quests of the journal. The first quest track is the story: every step says what to do, how, and where. */
const FIRSTS=['n_shop','n_gather','n_piece','n_harvest','n_marco','n_dive'];
QUESTS.push(
  {id:'n_shop',t:'Say hello to Mira at the market',ok:()=>S.met,g:20},
  {id:'n_gather',t:'Gather 5 wood or fiber',ok:()=>have('wood')+have('fiber')>=5||(S.stats.chop||0)>=1,g:30},
  {id:'n_piece',t:'Put down 3 things of your own',ok:()=>gMine().length>=3,g:40},
  {id:'n_harvest',t:'Harvest your first crop',ok:()=>Object.keys(CROPS).some(c=>S.found[c]),g:40},
  {id:'n_marco',t:'Meet Marco, the blacksmith',ok:()=>!!S.talked.marco,g:30},
  {id:'n_dive',t:'Go down into the Grotto',ok:()=>S.maxFloor>=1,g:40},
  ...[[2,60],[5,150],[8,300],[12,500],[17,900]].map(([n,g])=>({id:'n_lv'+n,t:`Reach level ${n}`,lv:n,ok:()=>S.level>=n,g})));
/* what to do, in one sentence */
const HOW={n_shop:'Drag on the left side of the screen to walk. Stand at the stall and press the round button.',plant:'Walk to an empty garden bed and press Plant. You have sunfruit seeds in your bag.',water:'Press Water at every bed you planted. One time is enough.',
  n_gather:'Walk up to a tree, a bush or a stone and keep the round button pressed.',n_piece:'Tap the hammer beside the bar at the bottom, pick a piece and tap where it goes.',n_harvest:'Sunfruit takes less than a minute after watering. Look around until it is ripe, then press Harvest.',
  ship:'Put your harvest in the wooden bin beside the market. Gold comes right away. Mira sells more seeds.',n_marco:'He works at the forge until six in the evening, then he goes to the market.',n_dive:'The cave on the island leads down. The big button attacks, the small ones are your skills. You can go home at any time.',
  coralblade:'Bring what monsters drop to the forge. A better weapon makes the next floors fair.',shellarmor:'Marco makes armor too. It gives you more health.',classgear:'Marco has armor for your own path, and shields, books and quivers for the other hand.',
  b3:'Beat enough monsters and the way down opens.',warden:'It waits on B5 and remembers how you fight. Mix your skills, and dodge when the ground turns red.',cook:'The kitchen turns crops into meals that make you stronger for a while.',fish:'Stand at the end of the pier. Hold to reel in, let go when the fish pulls.',
  serpent:'It sleeps on B10. Only its head can be hurt.',mother:'She waits on B15, where it is dark.',
  decor:'Mira sells furniture, and every piece makes your home more comfortable. Put it down inside with Decorate.',meet:'A speech bubble over the head means you did not talk today. Everybody has a place for the morning and one for the evening.',
  gd1:'Tap the hammer beside the bar at the bottom. Trees, stones and bushes on the island give what you need.',gd2:'Hammer, then Paths. Drag your finger to lay a whole row at once.',gd3:'Flowers, trees and lights give beauty. The number stands in the build list.',gd4:'Hammer, then Water. Dig the pond first, then put a lily on it.',gd5:'Hammer, then Lights. They glow by themselves when it gets dark.',gd6:'Hammer, then Buildings. Wood comes from the trees on your island.',gd7:'Sets of things that belong together count extra. The build list shows them.',gd8:'Sets, big trees and buildings give the most beauty.',
  friend3:'Talk every day and bring one gift a day. Everybody has things they love, and things they do not.',bestfriend:'Talk every day, bring gifts they love, and help with their orders.',
  sprinkler:'Marco builds it, under Tools. Beds around it never need the can again.',can:'Marco makes better cans, under Tools. They water more beds at once.',mk:'Upgrade at the kitchen. It takes a scale of the Grotto Warden and some gel.',expand:'Mira sells beds, under Land. Your farming level decides how many you can look after.',
  comfort50:'Rugs, lamps and plants all count. A better home makes you stronger the next day.',comfort100:'Marco makes glowing pieces that give the most comfort.',house:'Mira builds it bigger, under Land.',tycoon:'Orders pay best, then jam, juice and cheese, then crops.',
  reef:'Rank 2 needs a scale of the Grotto Warden.',classset:'Wear a weapon and class armor of the same tier. Marco shows which belong together.',b9:'New places and new monsters start below B5. Bring food.',abyss:'Bring Marco what the deep floors drop.',trident:'The top of your weapon tree needs what the Abyss below B10 drops.',abyssset:'Wear the tier 3 weapon and armor of your path at the same time.',b20:'Below B15 every boss knows something new.',
  abysslight:'Anglers carry it, below B10. Step aside when they jump.',grouper:'Become good friends with Teo first. At 8 hearts Teo tells you when it bites.',
  orders1:'The board stands by the market. It tells what is wanted and what you have.',orders10:'New orders come by themselves. There is no hurry.',orders30:'New orders come by themselves. There is no hurry.',hen1:'Hammer, then Farm, for the coop. Then ask Mira, under Animals.',herd:'Another coop or barn makes room for more.',fruit:'Fruit trees and berry bushes are in the build list, under Farm. They bear again and again.',made:'Build a jam pot, press or mill in your yard, and put your harvest in.',
  chop3:'Keep the round button pressed at a tree. It grows again after a while.',axe1:'Marco makes them, under Tools. You chop and mine faster.',ore5:'Veins sparkle in the walls and corners of the Grotto. Keep the round button pressed.',gem1:'Tide gems glow blue, from B8 down. You need the second pick from Marco.',deck8:'Hammer, then Bridges and decks. They go on the sand and over the sea.',wall3:'Look under On walls in the build list. Tap a wall of a house you built.',lift6:'Look under Levels in the build list, then tap floor tiles inside.'};
const lvHow=n=>`Every monster, harvest and order makes you stronger. Level ${n} is right for ${{2:'the second floor',5:'the Grotto Warden on B5',8:'the floors below B5',12:'the Tide Serpent on B10',17:'the Lantern Mother on B15'}[n]}.`;
const howOf=q=>HOW[q.id]||(q.lv?lvHow(q.lv):'');
/* where to go for it: a place on the island, or nothing when it can be done anywhere */
const bedFor=f=>{let b=null,d=1e9;S.plots.forEach((p,i)=>{const q=PLOT_POS[i];if(!q||!f(p))return;const e=Math.hypot(q.x-P.x,q.y-P.y);if(e<d){d=e;b=q;}});return b&&{x:b.x,y:b.y-6,l:'garden bed',up:HM.plots[PLOT_POS.indexOf(b)].c?14:0};};
const WAY={stall:()=>({x:island.stall.x,y:island.stall.y-62,l:'market'}),bin:()=>({x:island.bin.x,y:island.bin.y-34,l:'shipping bin'}),forge:()=>({x:island.forge.x+island.forge.w/2,y:island.forge.y-26,l:'forge'}),cave:()=>({x:island.cave.x,y:island.cave.y-56,l:'Grotto'}),
  stove:()=>{if(island.stove)return{x:island.stove.x,y:island.stove.y-40,l:'kitchen'};const o=S.deco.find(q=>DECO[q.t].cook);return o?{x:(o.x+dd(o).w/2)*T,y:o.y*T-20,l:'kitchen'}:null;},pier:()=>({x:island.pier.x,y:island.pier.y+60,l:'pier'}),
  npc:id=>{const s=npcState[id];return s&&s.vis?{x:s.x,y:s.y-70,l:NPCS[id].n}:null;},
  tree:()=>{let b=null,d=1e9;for(const o of S.deco){if(!WILD[o.t]||isCut(o))continue;const q=wildAt(o),e=Math.hypot(q.x-P.x,q.y-P.y);if(e<d){d=e;b=q;}}return b&&{x:b.x,y:b.y-58,l:'something to gather'};},
  board:()=>{const o=S.deco.find(q=>q.t==='oboard');return o?{x:(o.x+1)*T,y:o.y*T-34,l:'order board'}:null;}};
const firstForge=()=>Object.values(WEAPONS).some(w=>w.rank===1&&(!w.cls||w.cls===S.cls)&&canPay(w.cost,disc(w.gold||0)));
const seedsLeft=()=>Object.keys(CROPS).some(c=>avail('seed_'+c)>0);
const nextTalk=()=>{const l=['teo','marco','kiki','nana'].filter(k=>npcState[k]&&npcState[k].vis),a=l.filter(k=>S.talked[k]!==S.day||S.gifted[k]!==S.day);const b=(a.length?a:l).sort((x,y)=>frPts(y)-frPts(x))[0];return b?WAY.npc(b):null;};
const QPLACE={n_shop:WAY.stall,plant:()=>seedsLeft()?bedFor(p=>!p.c):WAY.stall(),water:()=>bedFor(p=>p.c&&!p.w)||(seedsLeft()?bedFor(p=>!p.c):WAY.stall()),n_gather:WAY.tree,n_piece:()=>null,n_harvest:()=>bedFor(p=>plotReady(p))||bedFor(p=>p.c&&!p.w)||bedFor(p=>p.c)||(seedsLeft()?bedFor(p=>!p.c):WAY.stall()),
  ship:()=>Object.keys(CROPS).some(c=>inBag(c)>0)?WAY.bin():QPLACE.n_harvest(),n_marco:()=>WAY.npc('marco')||WAY.forge(),n_dive:WAY.cave,coralblade:()=>firstForge()?WAY.forge():WAY.cave(),shellarmor:WAY.forge,classgear:WAY.forge,reef:WAY.forge,abyss:WAY.forge,trident:WAY.forge,can:WAY.forge,axe1:WAY.forge,sprinkler:WAY.forge,classset:WAY.forge,abyssset:WAY.forge,
  b3:WAY.cave,b9:WAY.cave,b20:WAY.cave,warden:WAY.cave,serpent:WAY.cave,mother:WAY.cave,ore5:WAY.cave,gem1:WAY.cave,abysslight:WAY.cave,cook:WAY.stove,mk:WAY.stove,fish:WAY.pier,grouper:WAY.pier,house:WAY.stall,decor:WAY.stall,hen1:WAY.stall,chop3:WAY.tree,fruit:WAY.tree,orders1:WAY.board,orders10:WAY.board,orders30:WAY.board,
  friend3:()=>nextTalk(),bestfriend:()=>nextTalk(),expand:WAY.stall,comfort50:WAY.stall,comfort100:WAY.forge,tycoon:WAY.board,herd:WAY.stall,gem1:WAY.cave,
  meet:()=>{const k=['teo','marco','kiki','nana'].find(q=>!S.talked[q]);return k?WAY.npc(k):null;}};
const placeOf=q=>{if(!q)return null;if(q.lv)return WAY.cave();const f=QPLACE[q.id];try{return f?f():null;}catch(e){return null;}};
/* does the followed quest lead to this place? */
function guideWants(k){const g=goalNow(),p=g&&placeOf(g);if(!p||!WAY[k])return false;const q=WAY[k]();return !!q&&q.l===p.l;}
/* the quest you follow: the story by itself, one you picked, or none */
function goalNow(){if(!S.trk||HM!==S)return null;if(S.trk!=='story'){const q=QUESTS.find(k=>k.id===S.trk);if(q&&!S.quests.includes(q.id))return q;S.trk=S.story?'story':'';if(!S.trk)return null;}
  const s=activeQuests(0)[0];if(s&&S.maxFloor<3&&S.level>=6&&['n_dive','coralblade','b3','shellarmor','warden'].includes(s.id))return activeQuests(1)[0]||s;/* somebody who would rather farm gets a farm step */return s||null;}
function follow(id){S.trk=S.trk===id||(S.trk==='story'&&activeQuests(0)[0]&&activeQuests(0)[0].id===id)?'':activeQuests(0)[0]&&activeQuests(0)[0].id===id?'story':id;S.story=S.trk==='story'?1:0;SFX.click();save();if(S.trk&&scene!=='dungeon'){closePanel();const g=goalNow(),p=placeOf(g);toast(p?`Follow the golden arrow to the ${p.l}.`:howOf(g)||'You can do this anywhere.');}else refresh();}
function questRow(b,q){const g=goalNow(),on=g&&g.id===q.id,h=howOf(q),w=QPLACE[q.id]||q.lv||h;const r=row(b,{icon:'📜',title:q.t,sub:(h?h+'<br>':'')+(q.g?`Reward: ${q.g}g`:q.furn?`Reward: ${FURN[q.furn].n}`:''),btns:w?[{l:on?'Stop':'Show me',cls:on?'alt':'',f:()=>follow(q.id)}]:[]});if(on)r.classList.add('hot');}
/* saves from before the guide have been through the first steps already */
function fixGuide(s,fresh){if(!Array.isArray(s.quests))s.quests=[];if(!fresh&&s.guide===undefined){for(const id of FIRSTS)if(!s.quests.includes(id))s.quests.push(id);s.guide=1;s.trk='';}else if(s.guide===undefined)s.guide=1;if(typeof s.trk!=='string')s.trk='';}
/* an arrow somebody asked for, until you are there. It goes before the arrow of the quest */
let GOTO=null;
function showWay(k){const p=WAY[k]&&WAY[k]();closePanel();if(!p)return;if(scene==='dungeon'){toast(`That is up on your island: the ${p.l}.`);return;}GOTO=k;toast(`Follow the golden arrow to the ${p.l}.`);}
/* the arrow: over the place when you see it, beside you when it is far */
function arrowPic(k){const a=k*Math.PI/4,c=Math.cos(a),s=Math.sin(a),R=l=>l.flatMap(([x,y])=>[x*c-y*s,x*s+y*c]);poly(cx,'#c9762a',...R([[14,2],[0,15],[0,7],[-13,7],[-13,-4],[0,-4],[0,-11]]));poly(cx,'#ffd23f',...R([[14,0],[0,13],[0,5],[-13,5],[-13,-5],[0,-5],[0,-13]]));poly(cx,'#fff3b0',...R([[10,-1],[1,-9],[1,-3],[-11,-3],[-11,-1]]));}
function drawGuide(){if(paused||buildMode||dead||HM!==S||scene==='dungeon'||(handOn()&&!HAND.er&&S.quests.includes('n_piece')))return;const gt=HUNT?huntGoal():GOTO&&WAY[GOTO]();if(gt&&scene==='island'&&Math.hypot(gt.x-P.x,gt.y+50-P.y)<78)GOTO=null;const g=gt?{id:'cook'}:goalNow();if(!g)return;let p=null;if(gt&&scene==='island')p=gt;else if(scene==='house'){if(!gt&&!QPLACE[g.id]||!gt&&(g.id==='cook'||g.id==='decor'))return;const d=room().door;p={x:d.x,y:d.y-40};}else p=placeOf(g);if(!p)return;const ex=insideExit(p),via=!ex&&scene==='island'&&guideVia(p);if(ex)p=ex;else if(via)p=via;
  const dx=p.x-P.x,dy=p.y+40-P.y,d=Math.hypot(dx,dy),bob=[0,1,2,1][beat(4,6)]*PS;const pic=k=>posed('guide'+k,44,44,22,22,()=>arrowPic(k));
  if(p.up===undefined?d>34:Math.hypot(p.x-P.x,p.y-P.y)>46)putPose(pic(2),p.x,p.y-14-(p.up||0)-bob);const sx=(p.x-camX)*zoom,sy=(p.y-camY)*zoom;if(d>210||sx<30||sy<70||sx>W-30||sy>H-40){const a=Math.atan2(dy,dx),k=((Math.round(a/(Math.PI/4))%8)+8)%8;putPose(pic(k),P.x+Math.cos(a)*(58+bob),P.y-20+Math.sin(a)*(58+bob));}}

/* when a fence, a wall or water stands between, the arrow first shows the gate or the corner to walk to */
let VIA={k:'',t:0,p:null};
function guideVia(p){const k=[Math.round(p.x/T),Math.round(p.y/T),navV,Math.floor(P.x/T),Math.floor(P.y/T)].join();if(VIA.k===k)return VIA.p;VIA.k=k;VIA.p=null;
  /* the free tile to stand on beside the goal */
  let s=null,bd=1e9;const X=Math.floor(p.x/T),Y=Math.floor((p.y+30)/T);for(let j=-1;j<=3;j++)for(let i=-2;i<=2;i++)if(freeTile(X+i,Y+j)){const d=Math.abs(i)+Math.abs(j)*0.9+(j<0?1:0);if(d<bd){bd=d;s=[X+i,Y+j];}}if(!s)return null;
  const f=navTo((s[0]+0.5)*T,(s[1]+0.5)*T);let a=Math.floor(P.x/T),b=Math.floor((P.y+4)/T),v=f[b*IW+a];if(!(v>1))return null;
  const open=(x,y)=>{const n=Math.ceil(Math.hypot(x-P.x,y-P.y)/14);for(let i=1;i<n;i++)if(f[Math.floor((P.y+(y-P.y)*i/n)/T)*IW+Math.floor((P.x+(x-P.x)*i/n)/T)]<0)return false;return true;};
  if(open((s[0]+0.5)*T,(s[1]+0.5)*T))return null;let last=null;
  for(let n=0;n<400&&v>0;n++){let q=null;for(const [i,j] of [[1,0],[-1,0],[0,1],[0,-1]]){const w=f[(b+j)*IW+a+i];if(w>=0&&w<v){v=w;q=[a+i,b+j];}}if(!q)break;[a,b]=q;const o=gObj.get(gk(a,b));if(o&&o.t==='gate')return VIA.p={x:(a+0.5)*T,y:b*T-20,l:'gate'};const x=(a+0.5)*T,y=(b+0.5)*T;if(open(x,y))last=[x,y];else if(last)break;}
  return VIA.p=last&&Math.hypot(last[0]-P.x,last[1]-P.y)>1.4*T?{x:last[0],y:last[1]-24,l:'way round'}:null;}
/* the quest that wants something built points at the hammer, and then at the pieces */
function guideHud(bs){if(buildMode||dead||FISHING||INTRO||HM!==S||scene!=='island'||HAND||pendN())return;const g=goalNow();if(!g||!['n_piece','gd1'].includes(g.id))return;const h=BAR.n&&barTog();let x,y;
  if(h&&!barBuild()){x=BAR.x-BAR.c/2-11;y=BAR.y-8;}else if(h){const j=Math.max(0,lastPieces().findIndex(q=>!needWhy(needOf([{t:q[0],v:q[1]}]))));if(j>=BAR.n-2)return;x=BAR.x+BAR.c*(j+0.5);y=BAR.y-8;}else{const b=bs.find(q=>q.id==='build');if(!b)return;x=b.x;y=b.y-b.r-4;}
  const a=posed('guide2',44,44,22,22,()=>arrowPic(2)),k=PS*1.1,w=a.c.width*k,bob=[0,2,4,2][beat(4,6)];cx.save();cx.imageSmoothingEnabled=false;cx.drawImage(a.c,Math.round(x-w/2),Math.round(y-w*0.82-bob),w,a.c.height*k);cx.restore();}

/* ---------- arriving: a few words from Teo on the pier, and off you go ---------- */
let INTRO=null;
const introLines=()=>[`Easy with that rope… there. You made it, ${myName()}! I'm Teo. Welcome to ${ISLES[S.isle].n}.`,'This island used to be full of people. Then something woke up in the Grotto, the tide turned strange, and most of them left.','It learns from everybody who fights it. So don\'t rush down there. Grow strong first, one step at a time.','The cottage and the little field are yours now. Plant, build, make it a home.','Start with Mira at the market, she is good to newcomers. Follow the golden arrow. Your journal always knows what is next.'];
function introStart(){S.trk='story';S.story=1;const p=island.pier;scene='island';P.x=p.x;P.y=p.y+18;P.fx=-1;P.fy=0;S.lastDoor=null;const t=npcState.teo;t.vis=true;t.x=p.x-1.1*T;t.y=p.y-1.3*T;INTRO={i:0,l:introLines()};paused=true;joy.id=null;joy.dx=joy.dy=0;updateTopbar();introDraw();save();}
function introDraw(){const d=$('#talk');if(!INTRO){d.style.display='none';return;}d.style.display='flex';d.innerHTML='';const b=el('div','tbox'),im=el('canvas','face');im.width=16;im.height=18;im.style.width='64px';im.style.height='72px';im.getContext('2d').drawImage(npcSprites('teo').d[4],0,0);b.appendChild(im);const t=el('div','ttxt');t.appendChild(el('b','','Teo'));t.appendChild(el('p','typ'));b.appendChild(t);
  const r=el('div','tbtn'),s=el('button','btn ghost sm','Skip'),n=el('button','btn sm',INTRO.i<INTRO.l.length-1?'Next':"Let's go");s.onclick=e=>{e.stopPropagation();SFX.click();introEnd();};n.onclick=e=>{e.stopPropagation();introNext();};r.appendChild(n);r.appendChild(s);b.appendChild(r);d.appendChild(b);introType(t.querySelector('p'),INTRO.l[INTRO.i]);if(typeof PAD!=='undefined'&&PAD.on)padKeep(d);}
/* the words come letter by letter with a soft blip; a tap first finishes the line */
function introType(q,s){clearInterval(INTRO.iv);INTRO.full=()=>{clearInterval(INTRO.iv);INTRO.iv=0;q.textContent=s;};let n=0;const a=el('span'),z=el('span','rest',esc(s));q.appendChild(a);q.appendChild(z);INTRO.iv=setInterval(()=>{if(!INTRO||!q.isConnected)return;n++;a.textContent=s.slice(0,n);z.textContent=s.slice(n);if(n%3===1&&/\w/.test(s[n-1]))tone(300+(s.charCodeAt(n-1)%7)*16,0.035,'triangle',0.022);if(n>=s.length)INTRO.full();},24);}
function introNext(){if(!INTRO)return;if(INTRO.iv){INTRO.full();return;}SFX.click();if(++INTRO.i>=INTRO.l.length)introEnd();else introDraw();}
function introEnd(){if(INTRO)clearInterval(INTRO.iv);INTRO=null;introDraw();paused=false;P.y=island.pier.y-0.9*T;P.fy=-1;P.fx=0;pushAllOut();showBanner('YOUR FIRST DAY',activeQuests(0)[0]?activeQuests(0)[0].t:'','#ffd166');updateTopbar();save();}
document.getElementById('talk').addEventListener('click',introNext);
