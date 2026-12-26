/* ================= UP WITH THE LINE: hooks, the four old ones, chests, bottles and the fish on your wall =================
   Save: S.hooks (hooks you own), S.hook (the one on your line), S.fold (day the last old one was landed),
   S.fbot (letters found, 0 to 12, always in the same order), S.fbotL (Teo has them), S.fchest (chests pulled up). */
const HOOKS={
  cork:{n:'Cork float',e:'🟤',d:'You get more warning before a fish pulls',c:{wood:12,resin:3},g:400},
  feather:{n:'Feather hook',e:'🪶',d:'You wait a quarter less, and more small fish bite',c:{wing:6,cloth:1},g:900},
  lead:{n:'Lead sinker',e:'⚫',d:'Every throw can go far out, and more heavy fish bite',c:{feore:6,coal:4},g:1500},
  glass:{n:'Glass eye',e:'👁️',d:'Tells you which fish it is before it bites',c:{glass:3,pearl:2},g:2200}};
const hookOn=k=>S.hook===k;
function fixHooks(s){s.hooks=[...new Set(Array.isArray(s.hooks)?s.hooks:[])].filter(k=>Object.hasOwn(HOOKS,k));if(!s.hooks.includes(s.hook))s.hook='';const N=(v,m)=>Math.max(0,Math.min(m,Math.floor(+v)||0));s.fold=N(s.fold,s.day||1);s.fbot=N(s.fbot,BOTTLES.length);s.fbotL=s.fbotL&&s.fbot>=BOTTLES.length?1:0;s.fchest=N(s.fchest,1e6);
  for(const p of [...(s.deco||[]),...(s.placed||[])])if(p.mm!==undefined){const k=p.fi&&p.fi[0];if(!k||!FISH[k]||typeof p.mm!=='number'||!(p.mm>0&&p.mm<=FISH[k].cm[1]*10))delete p.mm;}}
function hookRows(b){b.appendChild(el('div','sh','🎣 For your fishing rod'));for(const k in HOOKS){const h=HOOKS[k],on=hookOn(k),own=S.hooks.includes(k);row(b,{icon:h.e,title:h.n+(on?' (on your line)':''),sub:h.d+(own?'':costText(h.c,disc(h.g))),btns:[own?{l:on?'Take off':'Use',cls:on?'ghost':'',f:()=>{S.hook=on?'':k;SFX.click();save();refresh();}}:{l:'Make it',off:!canPay(h.c,disc(h.g)),f:()=>{pay(h.c,disc(h.g));S.hooks.push(k);S.hook=k;SFX.buy();toast(`${h.e} ${h.n}: ${h.d.toLowerCase()}. It is on your line now.`);save();refresh();}}]});}}
/* on the fish book: change it without walking to Marco */
function hookPick(b){if(!S.hooks.length)return;const c=el('div','chips');for(const k of ['',...S.hooks]){const a=el('button','chip'+((S.hook||'')===k?' on':''),k?`${HOOKS[k].e} ${HOOKS[k].n}`:'🪝 Plain hook');a.onclick=()=>{S.hook=k;SFX.click();save();refresh();};c.appendChild(a);}b.appendChild(c);if(S.hook)note(b,HOOKS[S.hook].d+'.');}

/* ---------- the four old ones ---------- */
const OLDF=Object.keys(FISH).filter(k=>FISH[k].old);
function oldNow(zone){if(atLost()||fishLv()<8||S.fold===S.day)return'';return OLDF.find(k=>{const f=FISH[k];return f.sea===ownSea()&&f.zn===zone&&S.min>=f.old[0]&&S.min<f.old[1]&&!(f.dry&&S.rain);})||'';}
const OLDP=0.14;
function oldLanded(k){S.fold=S.day;const f=FISH[k],me=S;logIt('👑',`You landed ${f.n}.`);setTimeout(()=>{if(S===me)toast(`Teo: “${f.s}”`);},2600);}
const oldHint=k=>S.found[k]?'':hearts('teo')>=4?`Teo: “${FISH[k].h}”`:'Teo knows something about this one. Teo tells it to friends (❤ 4).';

/* ---------- what comes up with the fish ---------- */
function rollBonus(){const n=S.stats.fished||0;if(n<4)return'';const r=Math.random();return r<0.04&&S.fbot<BOTTLES.length?'bottle':r<0.16?'chest':'';}
const CHESTM=[['coral','shell','gel'],['coral','shell','wing'],['wing','pearl','core'],['pearl','fang','core']];
function chestLoot(){const t=S.maxFloor>=12?3:S.maxFloor>=8?2:S.maxFloor>=4?1:0,o={},put=(k,n)=>{o[k]=(o[k]||0)+n;};put(pick(CHESTM[t]),1+(Math.random()<0.4?1:0));if(Math.random()<0.6)put('bait',2+Math.floor(Math.random()*3));if(Math.random()<0.25)put(atLost()?'fgeode':'geode',1);if(Math.random()<0.3)put('sandb',2);return o;}
/* held on to: a perfect catch, or two seconds with the line in the yellow */
const chestHeld=F=>F.perf||(F.yel||0)>=2;
function bonusUp(){const F=FISHING;F.up='';if(F.bon==='bottle'){S.fbot=Math.min(BOTTLES.length,S.fbot+1);F.bot=S.fbot;F.up='🍾 A bottle came up with the line. There is paper in it.';SFX.magic();}
  else if(F.bon==='chest'){if(!chestHeld(F)){F.up='📦 A small chest hung on the line, and slipped off.';return;}const l=chestLoot();S.fchest++;if(Math.random()<0.02){const k=Object.keys(HOOKS).find(k=>!S.hooks.includes(k));if(k){S.hooks.push(k);l.hook=k;}}
    F.up='📦 A small chest: '+Object.keys(l).map(k=>k==='hook'?`${HOOKS[l.hook].e} ${HOOKS[l.hook].n}!`:(add(k,l[k]),`${l[k]} ${ITEMS[k].e}`)).join('  ');SFX.chest();}}
/* a second glint beside the fish while you reel */
function bonusDraw(x,y){const F=FISHING;if(!F.bon)return;const X=Math.round((x+18+Math.sin(time*2)*3)/2)*2,Y=Math.round((y+4+Math.sin(time*2.6)*2)/2)*2,B=(a,b,w,h,c)=>{cx.fillStyle=c;cx.fillRect(X+a*2,Y+b*2,w*2,h*2);};
  if(F.bon==='chest'){B(-4,-3,8,6,'#3a2412');B(-3,-2,6,2,'#b8793a');B(-3,1,6,1,'#8a5526');B(-1,-1,2,2,F.yel>=2?'#fff0a0':'#ffcb4d');}
  else{B(-1,-5,2,2,'#c98d50');B(-1,-3,2,2,'#bfeadb');B(-2,-1,4,5,'#7fcbb2');B(-1,0,2,3,'#fff3d6');}
  if(time*1.6%1<0.3){B(4,-5,1,3,'#ffffff');B(3,-4,3,1,'#ffffff');}}

/* ---------- twelve bottles. Teo's father threw them, for a boy who counted the nights ---------- */
const BOTTLES=[
  ['The first one',['Boy,','you asked me what happens to a letter that nobody picks up. I did not know. So I am trying it.','Every night I sleep out here I will throw one. If you find it, you may stay up one hour longer. Show it to your mother, this is my signature.','The sea was flat today. I caught four snappers and a shoe.']],
  ['How to tie a hook',['Boy,','twice through the eye, five times around, back through the small loop. Wet it before you pull. Dry knots break, and always on the good fish.','Do not use the red thread from the sewing box. I did. We both know how that ended.']],
  ['About the shoe',['Boy,','it was a left one. Today I caught the right one. Same size, other colour.','I have put them on the roof of the cabin to dry. If they fit you in two years, they are yours.']],
  ['Why the lamp stays on',['Boy,','you asked why I burn oil when everybody is already home. It is not only for finding the way. I know the way.','It is so that whoever is out there sees that somebody is up. That is all a lamp says. Somebody is up.']],
  ['A mistake',['Boy,','today I shouted at you because of the net. The net was old. I knew that it was old.','I am better at saying this to a bottle. When I come home I will say it to you as well. If I only talk about the weather, that is what I mean.']],
  ['Soup',['Boy,','I made soup on board. Fish, water, one lemon, too much pepper. The gull did not want it.','Your soup is better. Do not let anybody tell you that cooking is something for later.']],
  ['The big one',['Boy,','I had something on the line for an hour. I never saw it. It was not angry, it only wanted to go somewhere else.','In the end I cut the line. You will ask why. I think I wanted somebody to get away today.']],
  ['Your drawing',['Boy,','I found the drawing you put in my lunch box. The boat is very good. I am a little fat in it.','It hangs beside the compass now. I look at both of them about the same number of times.']],
  ['Things I cannot do',['Boy,','I cannot dance, I cannot whistle, and I cannot swim very well. Do not tell the others on the pier about the last one.','You can do all three. I noticed. I should have said so, that evening at the festival.']],
  ['A quiet night',['Boy,','nothing happened today. No wind, no fish, no birds. I sat and looked, and it was one of the best days I have had.','I hope you get many days on which nothing happens.']],
  ['The rod',['Boy,','the rod with the blue handle is yours when you turn thirteen. I wanted it to be a surprise, but I am bad at surprises and you are good at finding things.','Do not oil it. Just use it.']],
  ['If you are big when you find this',['Boy,','maybe the sea is slow, and you are taller than me when you read this. Then I want to know everything. Do you still count the nights? Who sits beside you?','You never had to stay awake for me. I only liked it that you wanted to.','Leave the lamp on for somebody. Then go to bed.']]];
function openLetter(i){const q=BOTTLES[i-1];if(!q)return;openPanel('Message in a bottle',b=>{b.appendChild(el('div','note letter',`<b>${q[0]}</b><small> · ${i} of ${BOTTLES.length}</small><br><br>${q[1].join('<br><br>')}`));if(S.fbot>=BOTTLES.length&&!S.fbotL)lettersGive(b);else if(i===1&&S.fbot===1)note(b,'The paper is old, and the hand is not Teo\'s. You find all letters again in your fish book.');},()=>openLetter(i));}
function lettersGive(b){const r=el('div','actions'),k=el('button','btn big','🏮 Bring all twelve to Teo');k.onclick=()=>{if(S.fbotL)return;S.fbotL=1;S.bulbs.pierlamp0=(S.bulbs.pierlamp0||0)+1;S.fr.teo=Math.min(1000,(S.fr.teo||0)+150);SFX.win();logIt('🏮','You brought Teo the twelve letters.');save();
    openPanel('Teo reads',b=>{b.appendChild(el('div','note letter','<i>Teo reads them standing up, all twelve, one after the other. It takes a long time. The float goes under twice.</i><br><br>“Thirteen. I turned thirteen that winter. I found the rod behind the oil. I never knew if I was allowed to.”<br><br><i>Teo folds the last one very small.</i><br><br>“Take his lamp. No, take it. I have the hook, and I have these now. Put it somewhere where people come home late.”'));note(b,'🏮 <b>The lamp from the pier</b> is yours. Find it under 🔨 Build, Put away.');});};r.appendChild(k);b.appendChild(r);}
function letterRows(b){if(!S.fbot)return;b.appendChild(el('div','sh',`🍾 Letters from the sea · ${S.fbot} of ${BOTTLES.length}`));const c=el('div','chips');for(let i=1;i<=S.fbot;i++){const a=el('button','chip',`${i}. ${BOTTLES[i-1][0]}`);a.onclick=()=>{SFX.click();openLetter(i);};c.appendChild(a);}b.appendChild(c);if(S.fbot>=BOTTLES.length&&!S.fbotL)lettersGive(b);}

/* ---------- your best fish on the wall: the mounted fish shows one from your book, with its length ---------- */
function boardDraw(o,x,y){const k=o.fi&&o.fi[0];if(typeof k!=='string'||!Object.hasOwn(FISH,k)||!ICOF[k])return;const s=PS,X=Math.round(x/s),Y=Math.round(y/s),B=(a,b,w,h,c)=>{cx.fillStyle=c;cx.fillRect((X+a)*s,(Y+b)*s,w*s,h*s);};
  B(-11,-15,22,16,'#4a2a16');B(-10,-14,20,14,'#a9693a');B(-10,-14,20,1,'#d09a5e');B(-10,-1,20,1,'#7a4522');const im=icoArt(k),w=im.width*s;cx.imageSmoothingEnabled=false;cx.drawImage(im,X*s-w/2,(Y-7)*s-w/2,w,w);
  if(o.mm){B(-7,1,14,5,'#4a2a16');B(-6,1,12,4,'#ffe08a');label(String(Math.round(o.mm/10)),X*s,(Y+4)*s+1,8,'#4a2a16','center',900);}}
function openBoard(p){openPanel('Mounted fish',b=>{const K=Object.keys(S.fishb).sort((a,c)=>S.fishb[c][1]-S.fishb[a][1]),now=p.fi&&p.fi[0];note(b,K.length?'Choose which of your fish hangs here. It shows your longest one, and costs you nothing.':'Catch a fish first. Then your longest one can hang here.');for(const k of K){const q=S.fishb[k],on=now===k;row(b,{icon:FISH[k].e,title:FISH[k].n,sub:`${fcm(q[1])} ${STARF[q[2]]}, day ${q[3]}`,btns:[{l:on?'Take down':'Hang up',cls:on?'ghost':'',f:()=>{if(on){delete p.fi;delete p.mm;}else{p.fi=[k];p.mm=q[1];}SFX.place?SFX.place():SFX.click();save();refresh();}}]});}},()=>openBoard(p));}
