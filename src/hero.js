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
