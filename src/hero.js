/* ================= HERO: the character you make yourself ================= */
const SKINS=['#fbe0c8','#f1c27d','#e0a570','#c68642','#a0683a','#8d5524','#6b3e1c','#4a2a15'];
const HAIRC=['#2b1d0e','#5b3a1e','#8a5a34','#b5512c','#e3b04b','#f3e2b0','#9aa1a8','#f8f9fa','#d62828','#f15bb5','#7b52c4','#2f7fd0','#2a9d6f'];
const CLOTHC=['#2a9d8f','#e76f51','#9b5de5','#457b9d','#e9c46a','#d62828','#f15bb5','#52b788','#264653','#f8f4e8','#3d3a45','#8d5a34'];
const EYEC=['#2b1d0e','#6b4226','#2f7fd0','#2a9d6f','#7b52c4','#c1121f'];
const HOPT={
  body:[['f','Female'],['m','Male'],['n','Neutral']],
  hair:[['short','Short'],['spiky','Spiky'],['curls','Curls'],['afro','Afro'],['bob','Bob'],['long','Long'],['pony','Ponytail'],['bun','Bun'],['braids','Braids'],['locs','Locs'],['mohawk','Mohawk'],['bald','Bald']],
  outfit:[['shirt','Shirt'],['stripes','Sailor stripes'],['vest','Open vest'],['overalls','Overalls'],['dress','Dress'],['robe','Long robe'],['tank','Tank top']],
  hat:[['none','No hat'],['straw','Straw hat'],['bandana','Bandana'],['cap','Cap'],['beanie','Beanie'],['flowers','Flower crown'],['tiara','Tide tiara'],['captain','Captain hat']],
  extra:[['none','Nothing'],['glasses','Glasses'],['beard','Beard'],['stache','Moustache'],['freckles','Freckles'],['patch','Eye patch'],['bloom','Flower'],['earring','Earring']]
};
const LOOK0={body:'n',skin:'#f1c27d',hair:'short',hairC:'#5b3a1e',eye:'#2b1d0e',outfit:'shirt',shirt:'#2a9d8f',pants:'#264653',hat:'straw',hatC:'#d62828',extra:'none'};
const isHex=c=>typeof c==='string'&&/^#[0-9a-f]{6}$/i.test(c);
/* fills in what is missing and drops anything unknown (old saves, and looks sent by other players) */
function cleanLook(l){l=l&&typeof l==='object'?l:{};const o={};for(const k in LOOK0){if(HOPT[k])o[k]=HOPT[k].some(q=>q[0]===l[k])?l[k]:LOOK0[k];else o[k]=isHex(l[k])?l[k]:LOOK0[k];}return o;}
const cleanName=s=>String(s||'').replace(/[^\p{L}\p{N} '._-]/gu,'').replace(/\s+/g,' ').trim().slice(0,14);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function fixLook(s){const l=s.look||{};if((s.v||2)<4&&l.hat){if(l.hat==='hair')l.hat='none';if(l.hat==='cap')l.hatC='#457b9d';if(l.hat==='bandana')l.hatC='#d62828';}s.look=cleanLook(l);s.name=cleanName(s.name);}
/* one frame, 16 x 32 pixels with its outline, looking to the right. Poses: 0 to 3 are the walk (step, pass, step, pass), 4 stands, 5 bends one pixel, 6 stretches one pixel */
function heroFrame(L,pose,trim,kid){const c=makeCanvas(14,30),g=c.getContext('2d',{willReadFrequently:true}),D=(q,k)=>shadeHex(q,k);let U=0;const B=(x,y,w,h,q)=>{g.fillStyle=q;g.fillRect(x,y+U,w,h);},E=(x,y)=>g.clearRect(x,y+U,1,1);
  const K=kid?5:0,up=pose===5?1:pose===1||pose===3||pose===6?-1:0,sk=L.skin,skD=mixHex(sk,'#7a2f4a',0.26),h=L.hairC,hD=D(h,-0.32),hL=D(h,0.24),s=L.shirt,sD=D(s,-0.28),sL=D(s,0.24),p=L.pants,pD=D(p,-0.3),f=L.body==='f',m=L.body==='m',hat=L.hat!=='none',H=L.hair,O=L.outfit;
  const long=O==='robe',skirt=O==='dress'||long,x0=m?2:3,w=m?10:8,cream='#fbf1d8';U=up+K;
  /* hair and quiver side: what hangs behind the body */
  if(H==='long'){B(1,6,5,15,hD);B(2,5,4,14,h);}if(H==='pony'){B(0,7,3,2,hD);B(0,8,2,8,h);B(1,15,1,3,hD);}if(H==='afro'){B(1,2,12,10,hD);B(0,4,14,7,hD);B(1,3,11,8,h);B(3,1,8,3,h);B(2,3,5,1,hL);}if(H==='locs'){for(const [x,l] of [[1,9],[2,12],[10,10]]){B(x,6,1,l,h);B(x,6+l,1,2,hD);}B(3,6,2,10,hD);}if(H==='curls'){B(1,5,4,8,hD);B(11,6,2,5,hD);}
  /* legs */
  U=0;const bare=O==='dress'||(O==='tank'&&f),leg=(x,lift,back)=>{const y=21,n=8-lift-K;B(x,y+K,3,n-2,bare?(back?skD:sk):(back?pD:p));if(!bare&&!back)B(x+2,y+K,1,n-2,pD);B(x,y+K+n-3,3,3,'#6b4630');B(x,y+K+n-1,back?3:4,1,'#3f2a26');};
  if(pose===0||pose===2){leg(pose?8:7,pose?1:0,pose===2);leg(pose?3:2,pose?0:1,pose===0);}else if(pose===1||pose===3){leg(4,pose===1?2:0,pose===1);leg(6,pose===1?0:2,pose===3);}else{leg(3,0,true);leg(7,0,false);}
  U=up+K;
  /* body */
  B(x0,14,w,8,s);B(x0+w-2,14,2,8,sD);B(x0,20,w,2,sD);B(x0,14,3,4,sL);if(m)B(x0+1,14,1,1,sL);if(f&&!skirt){E(x0,18);E(x0+w-1,18);}
  if(O==='stripes'){B(x0,14,w,7,cream);for(const y of [15,17,19])B(x0,y,w,1,s);}
  if(O==='vest'){B(x0+3,14,w-5,7,cream);B(x0+4,16,1,1,sD);B(x0+4,18,1,1,sD);}
  if(O==='overalls'){B(x0,17,w,5,p);B(x0+1,14,2,3,p);B(x0+w-3,14,2,3,p);B(x0+w-2,17,2,5,pD);B(x0+3,18,3,2,D(p,0.24));B(x0+1,16,1,1,'#ffd166');B(x0+w-3,16,1,1,'#ffd166');}
  if(O==='tank'){B(x0,14,2,3,sk);B(x0+w-2,14,2,3,skD);}
  if(!skirt&&O!=='overalls'){B(x0,21,w,1,pD);B(x0+w-4,21,2,1,'#ffd166');}
  if(skirt){B(x0,19,w,1,D(p,0.1));const e=long?27-K-up:24;for(let y=20;y<=e;y++){const o=y>21?1:0;B(x0-o,y,w+o*2,1,s);B(x0+w-2+o,y,2,1,sD);}B(x0+2,21,1,e-20,sD);B(x0+4,22,1,e-21,sL);B(x0-1,e,w+2,1,long?D(p,0.1):sL);}
  /* arms swing against the legs */
  const sl=O==='tank'||O==='vest'?0:long?6:3,arm=(x,o,back)=>{const y=14;B(x,y,2,7,back?skD:sk);if(sl){B(x,y,2,sl,O==='stripes'?cream:back?sD:s);if(!back)B(x,y,1,sl-1,O==='stripes'?cream:sL);}if(o)B(x+o,y+5,2,2,back?skD:sk);};
  const sw=pose===0?1:pose===2?-1:0;arm(x0-2,sw,false);arm(x0+w,-sw,true);
  if(trim){for(const x of [x0-2,x0+w-1]){B(x,13,3,3,trim);B(x,13,3,1,D(trim,0.36));B(x+2,14,1,2,D(trim,-0.3));}B(x0,20,w,1,D(trim,-0.2));B(x0+w-5,20,2,1,'#ffd166');}
  /* head */
  B(5,13,4,2,skD);B(3,6,8,7,sk);B(3,12,8,1,skD);B(10,7,1,6,skD);B(2,9,1,2,skD);if(!m){E(3,12);E(10,12);}
  const ey=9;for(const x of [6,9]){B(x,ey,1,2,L.eye);B(x,ey,1,1,'#2a1a2c');}if(f){B(5,ey,1,1,'#2a1a2c');B(10,ey,1,1,'#2a1a2c');B(7,12,2,1,'#c9445a');B(4,11,1,1,'#f08a86');B(10,11,1,1,'#f08a86');}else{B(8,11,1,1,skD);B(7,12,2,1,D(sk,-0.42));}if(m){B(5,8,2,1,hD);B(9,8,2,1,hD);}
  if(L.extra==='freckles'){for(const [x,y] of [[5,11],[10,11]])B(x,y,1,1,mixHex(sk,'#7a2f4a',0.42));}if(L.extra==='beard'){B(4,11,7,4,h);B(5,14,5,1,hD);B(9,12,2,3,hD);B(7,12,2,1,'#c06a5a');E(4,14);E(10,14);}if(L.extra==='stache'){B(6,11,5,1,hD);B(5,12,1,1,hD);B(10,12,1,1,hD);}
  /* hair on top: one mass, light where the sun falls */
  if(H!=='bald'&&H!=='mohawk'){B(3,3,8,4,h);B(2,4,3,5,h);B(4,2,6,1,h);B(2,8,1,2,hD);B(9,4,2,3,hD);B(4,3,3,1,hL);B(3,4,2,1,hL);B(6,7,1,1,h);B(8,7,1,1,hD);}
  if(H==='spiky'&&!hat){for(const x of [2,5,8]){B(x,1,2,3,h);B(x,0,1,2,hL);}B(11,2,1,3,hD);}if(H==='curls'){for(const [x,y] of [[2,2],[5,1],[8,2],[10,4],[1,5],[1,8]]){B(x,y,3,3,h);B(x,y,1,1,hL);B(x+2,y+2,1,1,hD);}}
  if(H==='bob'){B(1,5,3,9,h);B(1,13,4,1,hD);B(1,5,1,6,hL);B(11,6,1,7,hD);B(10,5,1,4,h);}if(H==='long'){B(1,5,3,10,h);B(1,6,1,7,hL);}if(H==='bun'&&!hat){B(3,0,5,3,h);B(4,0,2,1,hL);B(3,2,5,1,hD);}
  if(H==='braids')for(const x of [1,11])for(let y=8;y<18;y++)B(x+(y%2),y,1,1,y%3?h:hD),B(x,y,1,1,y%3?hL:h);if(H==='mohawk'&&!hat){B(4,0,6,7,h);B(3,1,2,8,h);B(5,0,3,1,hL);B(9,2,1,4,hD);}if(H==='afro'){B(2,3,9,4,h);B(1,5,3,7,h);B(3,3,4,1,hL);}if(H==='locs'){B(2,3,9,4,h);for(let x=3;x<11;x+=2)B(x,3,1,4,hD);B(2,3,1,3,hL);}
  if(L.extra==='glasses'){for(const x of [5,8]){B(x,8,3,1,'#33304f');B(x,9,3,2,'#c9ecf5');B(x+1,9,1,2,'#2a1a2c');B(x+2,9,1,2,'#33304f');}B(2,9,3,1,'#33304f');}
  if(L.extra==='patch'){B(8,8,3,3,'#2a2238');B(2,7,9,1,'#2a2238');}if(L.extra==='earring')B(2,11,1,2,'#ffd166');
  /* hats */
  const k=L.hatC,kD=D(k,-0.3),kL=D(k,0.28);
  if(L.hat==='straw'){B(3,1,8,4,'#f6cf5f');B(3,1,3,2,'#ffe99a');B(9,2,2,3,'#d39a34');B(3,4,8,1,k);B(9,4,2,1,kD);B(0,5,14,1,'#ffe08a');B(0,6,14,1,'#d39a34');}
  if(L.hat==='bandana'){B(2,2,9,4,k);B(3,1,7,1,k);B(3,2,3,1,kL);B(2,5,9,1,kD);B(0,6,2,2,k);B(0,8,1,3,kD);for(const [x,y] of [[4,3],[7,3],[9,4]])B(x,y,1,1,cream);}
  if(L.hat==='cap'){B(2,2,9,4,k);B(3,1,7,1,k);B(3,2,3,2,kL);B(9,2,2,4,kD);B(8,6,6,1,kD);B(8,5,5,1,k);}if(L.hat==='beanie'){B(2,2,9,4,k);B(3,1,7,1,k);B(3,2,2,2,kL);for(let x=4;x<11;x+=2)B(x,2,1,3,kD);B(2,5,9,2,kL);B(9,5,2,2,k);B(5,0,3,1,cream);}
  if(L.hat==='flowers')for(let i=0;i<5;i++){const x=1+i*2;B(x,4,3,2,'#4fae4c');B(x,3,2,2,[k,cream,'#ffd166'][i%3]);B(x+1,4,1,1,i%3===2?'#d98a2c':'#ffd166');}
  if(L.hat==='tiara'){B(2,5,9,1,'#ffd166');B(9,5,2,1,'#d39a34');for(const [x,y] of [[4,3],[6,1],[8,3]])B(x,y,1,5-y,'#ffd166');B(6,3,1,2,k);B(4,3,1,1,cream);B(8,3,1,1,cream);}
  if(L.hat==='captain'){B(1,2,11,3,cream);B(2,1,9,1,cream);B(9,2,3,3,'#d9cdb8');B(2,5,9,1,k);B(8,6,5,1,'#33304f');B(6,2,2,2,'#ffd166');}
  if(L.extra==='bloom'){B(1,5,3,3,'#f15bb5');B(2,4,1,5,'#ff8fc7');B(2,6,1,1,'#ffd166');}
  return crisp(c,true,1,MAXC-2);}
const POSN=7;
function heroSprites(L,armor,kid){const ar=ARMORS[armor]||ARMORS.straw,t=ar.cls?ar.col:null,r=[];for(let p=0;p<POSN;p++)r.push(heroFrame(L,p,t,kid));const q={r,l:r.map(flipped)};/* front and back are drawn the first time somebody walks up or down */for(const v of ['d','u']){let a=null;Object.defineProperty(q,v,{get(){if(!a){a=[];for(let p=0;p<POSN;p++)a.push(heroFrameV(L,p,t,kid,v==='u'));}return a;}});}return q;}
/* lying down is its own picture, a quarter turn */
function drawLying(img,x,y,f){let a=img.lie;if(!a){a=img.lie=makeCanvas(img.height,img.width);const g=a.getContext('2d');g.translate(0,img.width);g.rotate(-Math.PI/2);g.drawImage(img,0,0);}cx.globalAlpha=0.8;if(f<0)cx.drawImage(flipped(a),Math.round(x/PS-16)*PS,Math.round(y/PS-8)*PS,a.width*PS,a.height*PS);else cx.drawImage(a,Math.round(x/PS-16)*PS,Math.round(y/PS-8)*PS,a.width*PS,a.height*PS);cx.globalAlpha=1;}
let PSET=null;function buildPlayerSprites(){const q=PSET=heroSprites({...S.look},S.armor);PSPR.length=0;PSPRL.length=0;q.r.forEach((f,i)=>{PSPR.push(f);PSPRL.push(q.l[i]);});}
const myName=()=>S.name||'Farmer';

/* ---------- the creator: you, your path, your island ---------- */
function heroPreview(b){const c=el('canvas','hero');c.width=24;c.height=36;const k=Math.max(2,sizeFor(2)/1);c.style.width=24*k/DPR+'px';c.style.height=36*k/DPR+'px';b.appendChild(c);const g=c.getContext('2d');let t=0;const draw=()=>{if(!c.isConnected&&t)return;const w=Math.floor(t/12)%2,v=['d','r','u','l'][Math.floor(t/24)%4],q=PSET[v][w?t%4:t%8<4?4:5];t++;g.clearRect(0,0,24,36);g.drawImage(q,4,3);setTimeout(draw,100);};draw();}
let creatorTab='look';
function openCharacter(first,tab){if(tab)creatorTab=tab;else if(first)creatorTab='look';const again=()=>openCharacter(first,creatorTab),set=(k,v)=>{S.look[k]=v;buildPlayerSprites();SFX.click();save();again();};
  openPanel(first?{look:'Who are you?',isle:'Choose your island',path:'Choose your path'}[creatorTab]:'You',b=>{
    if(!first&&!CHED)tabs(b,[['look','👤 Look'],['path','⚔️ Path'],['isle','🏝️ Island']],creatorTab,t=>openCharacter(false,t));
    const next=(l,f,off)=>{const r=el('div','actions sticky');if(first&&creatorTab!=='look'){const k=el('button','btn ghost','Back');k.onclick=()=>openCharacter(true,creatorTab==='path'?'isle':'look');r.appendChild(k);}const d=el('button','btn big',l);d.disabled=!!off;d.style.flex='1';d.onclick=()=>{SFX.click();f();};r.appendChild(d);b.appendChild(r);};
    if(creatorTab==='look'){const top=el('div','herotop');heroPreview(top);const side=el('div','heroside');side.appendChild(el('div','sh','Your name'));const inp=el('input','name');inp.maxLength=14;inp.placeholder='Farmer';inp.value=S.name||'';inp.autocomplete='off';inp.oninput=()=>{S.name=cleanName(inp.value);save();};inp.onkeydown=e=>{e.stopPropagation();if(e.key==='Enter')inp.blur();};side.appendChild(inp);
      const rb=el('button','btn sm ghost','🎲 Surprise me');rb.onclick=()=>{if(!S.name||NAMES.includes(S.name))S.name=pick(NAMES);for(const k in HOPT)S.look[k]=pick(HOPT[k])[0];S.look.skin=pick(SKINS);S.look.hairC=pick(HAIRC);S.look.eye=pick(EYEC);S.look.shirt=pick(CLOTHC);S.look.pants=pick(CLOTHC);S.look.hatC=pick(CLOTHC);buildPlayerSprites();SFX.click();save();again();};side.appendChild(rb);top.appendChild(side);const wrap=el('div','mkw'),opts=el('div','mko');wrap.appendChild(top);wrap.appendChild(opts);b.appendChild(wrap);
      const chips=(t,k)=>{opts.appendChild(el('div','sh',t));const g=el('div','chips');for(const [v,n] of HOPT[k]){const q=el('button','chip'+(S.look[k]===v?' on':''),n);q.onclick=()=>set(k,v);g.appendChild(q);}opts.appendChild(g);},cols=(t,k,a)=>{opts.appendChild(el('div','sh',t));const g=el('div','swatches');for(const v of a){const q=el('button','sw'+(S.look[k]===v?' on':''));q.style.background=v;q.setAttribute('aria-label',t+' '+v);q.onclick=()=>set(k,v);g.appendChild(q);}opts.appendChild(g);};
      chips('Body','body');cols('Skin','skin',SKINS);chips('Hair','hair');cols('Hair colour','hairC',HAIRC);cols('Eyes','eye',EYEC);chips('Clothes','outfit');cols('Main colour','shirt',CLOTHC);cols('Trousers and trim','pants',CLOTHC);chips('Hat','hat');if(!['none'].includes(S.look.hat))cols('Hat colour','hatC',CLOTHC);chips('Extra','extra');
      if(first)next('Next: your island',()=>openCharacter(true,'isle'));else if(CHED)next('Save changes',editSave);else next('Done',closePanel);}
    if(creatorTab==='path'){note(b,first?`Pick your path with care. It stays until level ${CLSLV}, and changing it then is very expensive. Marco forges weapons and armor made just for your path. For another path you can also make a second character.`:`Current path: <b>${CLASSES[S.cls]?CLASSES[S.cls].n:'none'}</b>. ${S.level<CLSLV?`🔒 You can change it from level ${CLSLV}. You are level ${S.level}.`:`Changing costs <b>${clsCost()}g</b> now, and twice as much every time after that.`} You keep all your gear, and your best wearable pieces are put on. To try another path you can also make a second character.`);
      for(const id in CLASSES){const c=CLASSES[id],cur=S.cls===id;const r=row(b,{icon:c.e,title:c.n+(cur?' (current)':''),sub:c.desc,btns:cur?[]:[{l:first||!S.cls?'Choose':clsCost()+'g',off:first||!S.cls?'':clsWhy(),sure:first||!S.cls?0:`Pay ${clsCost()}g?`,f:()=>{if(!first&&S.cls){if(clsWhy())return;S.gold-=clsCost();S.clsN=(S.clsN||0)+1;}changeClass(id);P.hp=maxHp();P.en=maxEn();updateTopbar();SFX.win();save();again();}}]});if(cur)r.classList.add('hot');}
      if(first)next("Let's go!",()=>{if(HELLO.making){finishNew();return;}closePanel();S.made=1;goIsland();save();toast(`Welcome to ${ISLES[S.isle].n}, ${myName()}! Your farm is the fenced field. Mira sells seeds.`);},!S.cls);else next('Done',closePanel);}
    if(creatorTab==='isle'){note(b,first?'Where do you want to live? You can travel to another island later from Settings.':'Every island keeps its own buildings, garden and layout. Travel back and forth as often as you like. Your bag, gold, gear, quests and crops come with you.');isleCards(b,again);if(first)next('Next: your path',()=>openCharacter(true,'path'));else next('Done',closePanel);}
  },again);}
function isleCards(b,again){const g=el('div','isles');for(const id in ISLES){const q=ISLES[id],cur=S.isle===id,c=el('button','isle'+(cur?' on':''));const im=el('canvas');isleThumb(im,id,cur?S.st:S.isles[id]&&S.isles[id].st);c.appendChild(im);c.appendChild(el('b','',`${q.e} ${q.n}${cur?' ✓':''}`));c.appendChild(el('small','',q.d+(S.isles[id]?'<br><i>You have a home here.</i>':'')));c.onclick=()=>{if(cur)return;if(HM!==S){return;}SFX.portal();goIsle(id);again();};g.appendChild(c);}b.appendChild(g);}

const NAMES=['Coral','Reef','Marlin','Pearl','Kai','Sandy','Finn','Lagoon','Skipper','Wave','Pebble','Drift','Shelly','Tide','Mango','Breeze'];
