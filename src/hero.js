/* ================= HERO: the character you make yourself ================= */
const SKINS=['#fbe0c8','#f6cfa8','#f1c27d','#e0a570','#cf8f5a','#c68642','#a0683a','#8d5524','#7a4627','#6b3e1c','#4a2a15','#8fd0a0','#8db4e8','#c4a0e0'];
/* how many of them are natural skin (children only get those) */const SKINN=11;
const HAIRC=['#2b1d0e','#5b3a1e','#8a5a34','#b5512c','#e3b04b','#f3e2b0','#9aa1a8','#f8f9fa','#d62828','#f15bb5','#7b52c4','#2f7fd0','#2a9d6f','#d9742b','#7a1f3d','#1f2f66','#17a5a0','#9fd356','#c9a7f0'];
const CLOTHC=['#2a9d8f','#e76f51','#9b5de5','#457b9d','#e9c46a','#d62828','#f15bb5','#52b788','#264653','#f8f4e8','#3d3a45','#8d5a34','#ff8c42','#1f2f66','#17b8c4','#6b8e23','#7a1f3d','#c9a7f0','#9aa1a8'];
const LIPC=['#d9667f','#c8283c','#f0705a','#f15b9a','#8e2450','#7b3f8c','#8a4a36','#e8a07a','#3a2236','#3a6fd0'];
const SHOEC=['#7a4e30','#3d3a45','#a8662f','#d62828','#457b9d','#2a9d8f','#9b5de5','#f15bb5','#e9c46a','#f8f4e8'];
const EYEC=['#2b1d0e','#6b4226','#2f7fd0','#2a9d6f','#7b52c4','#c1121f','#7f8a99','#d98a1f','#17a5a0','#7cb342','#f15bb5'];
const HOPT={
  body:[['f','Female'],['m','Male'],['n','Neutral']],
  hair:[['short','Short'],['spiky','Spiky'],['curls','Curls'],['afro','Afro'],['bob','Bob'],['long','Long'],['pony','Ponytail'],['bun','Bun'],['braids','Braids'],['locs','Locs'],['mohawk','Mohawk'],['buzz','Buzz cut'],['swept','Side fringe'],['slick','Slicked back'],['fluffy','Fluffy'],['topknot','Top knot'],['mullet','Mullet'],['pigtails','Pigtails'],['buns2','Two buns'],['wavy','Long waves'],['bangs','Straight bangs'],['rows','Cornrows'],['sidebraid','Side braid'],['bald','Bald']],
  eyes:[['plain','Round'],['lashes','Lashes'],['bright','Bright'],['big','Big'],['sharp','Sharp'],['sleepy','Sleepy'],['happy','Happy']],
  brow:[['none','None'],['line','Straight'],['thick','Thick'],['stern','Stern'],['gentle','Gentle'],['one','One brow']],
  mouth:[['calm','Calm'],['smile','Smile'],['grin','Big grin'],['smirk','Smirk'],['full','Full lips'],['wide','Serious']],
  beard:[['none','None'],['stubble','Stubble'],['stache','Moustache'],['handle','Big moustache'],['goatee','Goatee'],['chops','Sideburns'],['beard','Beard'],['long','Long beard'],['thin','Thin moustache and chin']],
  mark:[['none','None'],['blush','Blush'],['rosy','Rosy cheeks'],['freckles','Freckles'],['mole','Beauty spot'],['scar','Scar'],['bars','Cheek paint'],['stripe','Nose paint'],['fangs','Tide paint']],
  wear:[['none','None'],['glasses','Glasses'],['round','Gold glasses'],['shades','Sunglasses'],['mono','Monocle'],['patch','Eye patch']],
  outfit:[['shirt','Shirt'],['stripes','Sailor stripes'],['vest','Open vest'],['overalls','Overalls'],['dress','Dress'],['robe','Long robe'],['tank','Tank top'],['hoodie','Hoodie'],['jacket','Jacket'],['flannel','Checked shirt'],['sweater','Knitted sweater'],['suit','Suit and tie'],['wrap','Wrap top'],['coat','Long coat']],
  legs:[['long','Long trousers'],['shorts','Shorts'],['skirt','Skirt'],['bare','Bare legs']],
  feet:[['shoes','Shoes'],['boots','High boots'],['bare','Bare feet']],
  hat:[['none','No hat'],['straw','Straw hat'],['bandana','Bandana'],['cap','Cap'],['beanie','Beanie'],['flowers','Flower crown'],['tiara','Tide tiara'],['captain','Captain hat'],['headband','Headband'],['bucket','Bucket hat'],['hood','Hood'],['witch','Wizard hat'],['pirate','Pirate hat'],['horns','Horned helmet'],['crown','Crown'],['ears','Cat ears'],['santa','Christmas hat'],['party','Party hat']],
  extra:[['none','Nothing'],['bloom','Flower'],['earring','Earring'],['chain','Gold chain'],['scarf','Scarf'],['cape','Cape'],['stitch','Sewn flowers']]
};
const LOOK0={body:'n',skin:'#f1c27d',hair:'short',hairC:'#5b3a1e',eye:'#2b1d0e',outfit:'shirt',shirt:'#2a9d8f',pants:'#264653',hat:'straw',hatC:'#d62828',extra:'none',
  eyes:'plain',brow:'none',mouth:'calm',lip:'',beard:'none',mark:'none',markC:'#457b9d',wear:'none',tip:'',legs:'long',feet:'shoes',shoe:'#7a4e30'};
/* what comes with a body until the player picks something else: the face people had before there was a choice */
const BODYF={f:{eyes:'lashes',brow:'none',mark:'blush'},m:{eyes:'plain',brow:'line',mark:'none'},n:{eyes:'plain',brow:'none',mark:'none'}};
/* one list of extras became four */const XOLD={beard:'beard',stache:'beard',glasses:'wear',patch:'wear',freckles:'mark'};
const isHex=c=>typeof c==='string'&&/^#[0-9a-f]{6}$/i.test(c);
/* fills in what is missing and drops anything unknown (old saves, and looks sent by other players) */
function cleanLook(l){l=l&&typeof l==='object'?{...l}:{};const o={};if(typeof l.extra==='string'&&Object.hasOwn(XOLD,l.extra)){const k=XOLD[l.extra];if(!l[k])l[k]=l.extra;l.extra='none';}
  const d={...LOOK0,...(Object.hasOwn(BODYF,String(l.body))?BODYF[l.body]:0)};if(l.body==='f'&&l.outfit==='tank')d.legs='bare';
  for(const k in LOOK0){if(HOPT[k])o[k]=HOPT[k].some(q=>q[0]===l[k])?l[k]:d[k];else o[k]=isHex(l[k])?l[k]:d[k];}return o;}
/* the look as it travels to friends: only what differs from the start */
const packLook=l=>{const o={body:l.body};for(const k in LOOK0)if(l[k]!==LOOK0[k]||BODYF.f[k]||k==='legs')o[k]=l[k];return o;};
const cleanName=s=>String(s||'').replace(/[^\p{L}\p{N} '._-]/gu,'').replace(/\s+/g,' ').trim().slice(0,14);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function fixLook(s){const l=s.look||{};if((s.v||2)<4&&l.hat){if(l.hat==='hair')l.hat='none';if(l.hat==='cap')l.hatC='#457b9d';if(l.hat==='bandana')l.hatC='#d62828';}s.look=cleanLook(l);s.name=cleanName(s.name);}
const POSN=7;
function heroSprites(L,armor,kid){L=cleanLook(L);const ar=ARMORS[armor]||ARMORS.straw,t=ar.cls?ar.col:null,r=[];for(let p=0;p<POSN;p++)r.push(heroFrame(L,p,t,kid));const q={r,l:r.map(flipped),mk:(p,v,nh)=>{const l=nh?{...L,hat:'none'}:L;return v==='s'?heroFrame(l,p,t,kid):heroFrameV(l,p,t,kid,v==='u');}};/* front and back are drawn the first time somebody walks up or down */for(const v of ['d','u']){let a=null;Object.defineProperty(q,v,{get(){if(!a){a=[];for(let p=0;p<POSN;p++)a.push(heroFrameV(L,p,t,kid,v==='u'));}return a;}});}return q;}
/* lying down is its own picture, a quarter turn */
function drawLying(img,x,y,f){let a=img.lie;if(!a){a=img.lie=makeCanvas(img.height,img.width);const g=a.getContext('2d');g.translate(0,img.width);g.rotate(-Math.PI/2);g.drawImage(img,0,0);}cx.globalAlpha=0.8;if(f<0)cx.drawImage(flipped(a),Math.round(x/PS-16)*PS,Math.round(y/PS-8)*PS,a.width*PS,a.height*PS);else cx.drawImage(a,Math.round(x/PS-16)*PS,Math.round(y/PS-8)*PS,a.width*PS,a.height*PS);cx.globalAlpha=1;}
let PSET=null;function buildPlayerSprites(){const q=PSET=heroSprites({...S.look},S.armor);PSPR.length=0;PSPRL.length=0;q.r.forEach((f,i)=>{PSPR.push(f);PSPRL.push(q.l[i]);});}
const myName=()=>S.name||'Farmer';

/* ---------- the creator: you, your path, your island ---------- */
function heroPreview(b){const c=el('canvas','hero');c.width=24;c.height=36;const k=Math.max(2,sizeFor(2)/1);c.style.width=24*k/DPR+'px';c.style.height=36*k/DPR+'px';b.appendChild(c);const g=c.getContext('2d');let t=0;const draw=()=>{if(!c.isConnected&&t)return;const w=Math.floor(t/12)%2,v=['d','r','u','l'][Math.floor(t/24)%4],q=PSET[v][w?t%4:t%8<4?4:5];t++;g.clearRect(0,0,24,36);g.drawImage(q,4,3);setTimeout(draw,100);};draw();}
let creatorTab='look',mkTab='body',lookWas=null;
/* every choice shows a small picture of your own character with it. They are drawn one after another, so the page opens at once */
const MKPIC={body:[0,31],eyes:[2,17],brow:[2,17],mouth:[2,17],beard:[4,21],mark:[2,17],wear:[2,17],hair:[0,21],outfit:[13,28],legs:[17,32],feet:[20,32],hat:[0,17],extra:[3,27]};let MKQ=[];
function mkDraw(){const f=MKQ.shift();if(!f)return;f();setTimeout(mkDraw,0);}
function mkPic(k,v){const [y0,y1]=MKPIC[k],l={...S.look,[k]:v},c=el('canvas'),n=k==='body'?Math.max(2,sizeFor(2)):sizeFor(3);c.width=16;c.height=y1-y0;c.style.width=16*n/DPR+'px';c.style.height=(y1-y0)*n/DPR+'px';
  /* what would hide the choice is left out of its picture */
  if(['hair','eyes','brow'].includes(k)&&!(PHAT[l.hat]||{keep:1}).keep)l.hat='none';if(['eyes','brow','mark'].includes(k))l.wear='none';if(k==='eyes'||k==='brow')l.brow=k==='brow'?v:'none';if(k==='extra'&&v==='bloom'&&l.hat==='hood')l.hat='none';if(k==='legs'&&['dress','robe','coat'].includes(l.outfit))l.outfit='shirt';if(k==='feet'&&l.outfit==='robe')l.outfit='shirt';
  MKQ.push(()=>{if(c.isConnected)c.getContext('2d').drawImage(personFrame(cleanLook(l),4,null,false,'d'),0,-y0);});return c;}
/* chance decides, but most people stay plain in the places where everything at once would be too much */
function randomLook(){const l={},some=(k,p)=>Math.random()<p?pick(HOPT[k])[0]:LOOK0[k];for(const k in HOPT)l[k]=pick(HOPT[k])[0];l.brow=pick(HOPT.brow.slice(0,5))[0];l.beard=l.body==='f'?'none':some('beard',0.5);l.mark=some('mark',0.45);l.wear=some('wear',0.25);l.extra=some('extra',0.5);l.legs=some('legs',0.5);l.feet=some('feet',0.4);
  l.skin=pick(SKINS.slice(0,SKINN));l.hairC=pick(HAIRC);l.eye=pick(EYEC);l.shirt=pick(CLOTHC);l.pants=pick(CLOTHC);l.hatC=pick(CLOTHC);l.markC=pick(CLOTHC);l.shoe=pick(SHOEC);l.lip=l.body==='f'&&Math.random()<0.5?pick(LIPC):'';l.tip=Math.random()<0.2?pick(HAIRC):'';return cleanLook(l);}
/* whole looks, one tap each */
const LOOKSET=[['Denim',{body:'m',skin:'#a0683a',hair:'buzz',hairC:'#1d1820',eye:'#2b1d0e',brow:'line',mouth:'smirk',beard:'thin',outfit:'jacket',shirt:'#457b9d',pants:'#1f2f66',hat:'none',legs:'long',feet:'shoes',shoe:'#3d3a45'}],
  ['Denim and flowers',{body:'f',skin:'#8d5524',hair:'wavy',hairC:'#1d1820',eye:'#2b1d0e',eyes:'lashes',brow:'line',mark:'none',mouth:'grin',outfit:'jacket',shirt:'#457b9d',pants:'#3d3a45',hat:'none',legs:'long',feet:'boots',extra:'stitch'}],
  ['Christmas',{body:'n',skin:'#cf8f5a',hair:'curls',hairC:'#5b3a1e',eye:'#2b1d0e',mouth:'smile',outfit:'sweater',shirt:'#d62828',pants:'#2a9d6f',hat:'santa',hatC:'#d62828',feet:'boots'}],
  ['Captain',{body:'n',skin:'#e0a570',hair:'bob',hairC:'#8a5a34',eye:'#2f7fd0',mouth:'smirk',outfit:'coat',shirt:'#1f2f66',pants:'#e9c46a',hat:'captain',hatC:'#1f2f66'}],
  ['Farmer',{body:'n',skin:'#f1c27d',hair:'braids',hairC:'#b5512c',eye:'#2a9d6f',mark:'freckles',mouth:'smile',outfit:'overalls',shirt:'#e9c46a',pants:'#457b9d',hat:'straw',hatC:'#d62828',feet:'boots'}],
  ['Night',{body:'n',skin:'#6b3e1c',hair:'locs',hairC:'#c9a7f0',eye:'#7b52c4',mouth:'calm',outfit:'robe',shirt:'#7b52c4',pants:'#e9c46a',hat:'witch',hatC:'#7b52c4'}]].map(([n,l])=>[n,cleanLook(l)]);
function lookSets(opts,again){opts.appendChild(el('div','sh','Ready looks'));const g=el('div','chips mkp');for(const [n,l] of LOOKSET){const q=el('button','chip'),c=el('canvas'),k=Math.max(2,sizeFor(2));c.width=16;c.height=32;c.style.width=16*k/DPR+'px';c.style.height=32*k/DPR+'px';MKQ.push(()=>{if(c.isConnected)c.getContext('2d').drawImage(personFrame(l,4,null,false,'d'),0,0);});q.appendChild(c);q.appendChild(el('small','',n));q.onclick=()=>{lookWas={...S.look};S.look={...l};buildPlayerSprites();SFX.click();save();again();};g.appendChild(q);}opts.appendChild(g);}
function openCharacter(first,tab){if(tab)creatorTab=tab;else if(first)creatorTab='look';const again=()=>openCharacter(first,creatorTab),set=(k,v)=>{const l=S.look;if(k==='body')for(const q in BODYF.f)if(l[q]===(BODYF[l.body]||{})[q])l[q]=BODYF[v][q];l[k]=v;buildPlayerSprites();SFX.click();save();again();};
  openPanel(first?{look:'Who are you?',isle:'Choose your island',path:'Choose your path'}[creatorTab]:'You',b=>{
    if(!first&&!CHED)tabs(b,[['look','👤 Look'],['path','⚔️ Path'],['isle','🏝️ Island']],creatorTab,t=>openCharacter(false,t));
    const next=(l,f,off)=>{const r=el('div','actions sticky');if(first&&creatorTab!=='look'){const k=el('button','btn ghost','Back');k.onclick=()=>openCharacter(true,creatorTab==='path'?'isle':'look');r.appendChild(k);}const d=el('button','btn big',l);d.disabled=!!off;d.style.flex='1';d.onclick=()=>{SFX.click();f();};r.appendChild(d);b.appendChild(r);};
    if(creatorTab==='look'){const top=el('div','herotop');heroPreview(top);const side=el('div','heroside');side.appendChild(el('div','sh','Your name'));const inp=el('input','name');inp.maxLength=14;inp.placeholder='Farmer';inp.value=S.name||'';inp.autocomplete='off';inp.oninput=()=>{S.name=cleanName(inp.value);save();};inp.onkeydown=e=>{e.stopPropagation();if(e.key==='Enter')inp.blur();};side.appendChild(inp);
      const rs=el('div','mkr'),rb=el('button','btn sm ghost','🎲 Surprise me');rb.onclick=()=>{if(!S.name||NAMES.includes(S.name))S.name=pick(NAMES);lookWas={...S.look};S.look=randomLook();buildPlayerSprites();SFX.click();save();again();};rs.appendChild(rb);
      if(lookWas){const u=el('button','btn sm ghost','Undo');u.onclick=()=>{S.look=cleanLook(lookWas);lookWas=null;buildPlayerSprites();SFX.click();save();again();};rs.appendChild(u);}
      side.appendChild(rs);top.appendChild(side);const wrap=el('div','mkw'),opts=el('div','mko');wrap.appendChild(top);wrap.appendChild(opts);b.appendChild(wrap);MKQ=[];
      const sub=el('div','chips mkt');for(const [id,n] of [['body','Body'],['face','Face'],['hair','Hair'],['wear','Clothes'],['hat','Hat & more']]){const q=el('button','chip'+(mkTab===id?' on':''),n);q.onclick=()=>{SFX.click();mkTab=id;again();const y=$('#modal .pb');if(y)y.scrollTop=0;};sub.appendChild(q);}opts.appendChild(sub);
      const L=S.look,chips=(t,k)=>{opts.appendChild(el('div','sh',t));const g=el('div','chips mkp');for(const [v,n] of HOPT[k]){const q=el('button','chip'+(L[k]===v?' on':''));q.appendChild(mkPic(k,v));q.appendChild(el('small','',n));q.onclick=()=>set(k,v);g.appendChild(q);}opts.appendChild(g);},
        cols=(t,k,a,no)=>{opts.appendChild(el('div','sh',t));const g=el('div','swatches');if(no){const q=el('button','chip'+(L[k]?'':' on'),no);q.onclick=()=>set(k,'');g.appendChild(q);}for(const v of a){const q=el('button','sw'+(L[k]===v?' on':''));q.style.background=v;q.setAttribute('aria-label',t+' '+v);q.onclick=()=>set(k,v);g.appendChild(q);}opts.appendChild(g);};
      if(mkTab==='body'){lookSets(opts,again);chips('Body','body');cols('Skin','skin',SKINS);}
      if(mkTab==='face'){chips('Eyes','eyes');if(L.eyes!=='happy')cols('Eye colour','eye',EYEC);chips('Eyebrows','brow');chips('Mouth','mouth');cols('Lip colour','lip',LIPC,'Natural');chips('Beard','beard');chips('Cheeks and marks','mark');if(['bars','stripe','fangs'].includes(L.mark))cols('Paint colour','markC',CLOTHC);}
      if(mkTab==='hair'){chips('Hair','hair');if(L.hat!=='none'&&!PHAT[L.hat].keep)opts.appendChild(el('div','note','You wear a hat, so in the game it covers the top of your hair.'));cols(L.beard==='none'?'Hair colour':'Hair and beard colour','hairC',HAIRC);if(L.hair!=='bald')cols('Coloured tips','tip',HAIRC,'None');}
      if(mkTab==='wear'){chips('Clothes','outfit');cols('Main colour','shirt',CLOTHC);if(!['dress','robe','coat'].includes(L.outfit))chips('Legs','legs');cols('Trousers and trim','pants',CLOTHC);if(L.outfit!=='robe')chips('Feet','feet');if(L.feet!=='bare')cols('Shoe colour','shoe',SHOEC);}
      if(mkTab==='hat'){chips('Hat','hat');chips('Extra','extra');if(L.hat!=='none'||L.extra==='scarf'||L.extra==='cape')cols('Colour of hat, scarf and cape','hatC',CLOTHC);chips('Glasses','wear');}
      setTimeout(mkDraw,30);
      if(first)next('Next: your island',()=>openCharacter(true,'isle'));else if(CHED)next('Save changes',editSave);else next('Done',closePanel);}
    if(creatorTab==='path'){note(b,first?`Pick your path with care. It stays until level ${CLSLV}, and changing it then is very expensive. Marco forges weapons and armor made just for your path. For another path you can also make a second character.`:`Current path: <b>${CLASSES[S.cls]?CLASSES[S.cls].n:'none'}</b>. ${S.level<CLSLV?`🔒 You can change it from level ${CLSLV}. You are level ${S.level}.`:`Changing costs <b>${clsCost()}g</b> now, and twice as much every time after that.`} You keep all your gear, and your best wearable pieces are put on. To try another path you can also make a second character.`);
      for(const id in CLASSES){const c=CLASSES[id],cur=S.cls===id;const r=row(b,{icon:c.e,title:c.n+(cur?' (current)':''),sub:c.desc,btns:cur?[]:[{l:first||!S.cls?'Choose':clsCost()+'g',off:first||!S.cls?'':clsWhy(),sure:first||!S.cls?0:`Pay ${clsCost()}g?`,f:()=>{if(!first&&S.cls){if(clsWhy())return;S.gold-=clsCost();S.clsN=(S.clsN||0)+1;}changeClass(id);P.hp=maxHp();P.en=maxEn();updateTopbar();SFX.win();save();again();}}]});if(cur)r.classList.add('hot');}
      if(first)next("Let's go!",()=>{if(HELLO.making){finishNew();return;}closePanel();S.made=1;goIsland();save();toast(`Welcome to ${ISLES[S.isle].n}, ${myName()}! Your farm is the fenced field. Mira sells seeds.`);},!S.cls);else next('Done',closePanel);}
    if(creatorTab==='isle'){note(b,first?'Where do you want to live? You can travel to another island later from Settings.':'Every island keeps its own buildings, garden and layout. Travel back and forth as often as you like. Your bag, gold, gear, quests and crops come with you.');isleCards(b,again);if(first)next('Next: your path',()=>openCharacter(true,'path'));else next('Done',closePanel);}
  },again);}
function isleCards(b,again){const g=el('div','isles');for(const id in ISLES){if(ISLES[id].wild)continue;const q=ISLES[id],cur=S.isle===id,c=el('button','isle'+(cur?' on':''));const im=el('canvas');isleThumb(im,id,cur?S.st:S.isles[id]&&S.isles[id].st);c.appendChild(im);c.appendChild(el('b','',`${q.e} ${q.n}${cur?' ✓':''}`));c.appendChild(el('small','',q.d+(S.isles[id]?'<br><i>You have a home here.</i>':'')));c.onclick=()=>{if(cur)return;if(HM!==S){return;}SFX.portal();goIsle(id);again();};g.appendChild(c);}b.appendChild(g);}

const NAMES=['Coral','Reef','Marlin','Pearl','Kai','Sandy','Finn','Lagoon','Skipper','Wave','Pebble','Drift','Shelly','Tide','Mango','Breeze'];
