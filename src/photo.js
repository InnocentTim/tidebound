/* ================= PICTURE: what you built, without buttons, to keep or to send. And how it all began =================
   The first day is not kept as a picture but as the plan of the island (the same text visitors get), so it stays small and is drawn when you want to see it. S.snap={d day, c code} */
let PHO=null;/* while it is set the world is drawn for a picture: no buttons, no arrow, no signs over chests */
const PHOMAX=60000;
function snapTick(){if(!started)return;if(S.snap&&!S.snap.k)S.snap.k=snapKeys(S.snap.c);if(S.snap||HM!==S||scene!=='island'||away()||buildMode)return;const c=isleCode();if(c.length<PHOMAX)S.snap={d:S.day,c,k:snapKeys(c)};}
/* the plan names pieces and crops by their number in the lists of this version. New pieces move those numbers, so the names are kept beside it: k={t pieces, g crops} */
function snapKeys(c){const a=c.split('|'),t={},g={};for(let i=0;a[2]&&i+8<=a[2].length;i+=8){const n=D36(a[2],i,2);if(DECOK[n])t[n]=DECOK[n];}for(let i=0;a[1]&&i+3<=a[1].length;i+=3){const n=parseInt(a[1][i],36);if(CROPK[n])g[n]=CROPK[n];}return{t,g};}
/* the same plan with the numbers of today. A piece that no longer exists is left out */
function snapCode(q){if(!q.k)q.k=snapKeys(q.c);const a=q.c.split('|'),t=q.k.t,g=q.k.g;let s='';for(let i=0;a[2]&&i+8<=a[2].length;i+=8){const n=DECOK.indexOf(t[D36(a[2],i,2)]);s+=(n<0?'zz':E36(n,2))+a[2].substr(i+2,6);}a[2]=s;s='';for(let i=0;a[1]&&i+3<=a[1].length;i+=3){const n=CROPK.indexOf(g[parseInt(a[1][i],36)]);s+=n<0||n>35?'-00':E36(n,1)+a[1].substr(i+1,2);}a[1]=s;return a.join('|');}
/* runs while the page is still starting: nothing in here may use DECOK or CROPK, which coop.js makes later. A plan of 1.38 without names gets them in snapTick */
function fixSnap(s){const q=s.snap;if(!q||typeof q!=='object'||typeof q.c!=='string'||q.c.length>PHOMAX||!(q.d>0))delete s.snap;else{const n=o=>o&&typeof o==='object'?o:{},k=n(q.k);s.snap={d:Math.floor(q.d),c:q.c};if(k.t)s.snap.k={t:n(k.t),g:n(k.g)};}}
/* draw the world at a size of our own and hand it back as a canvas. Everything happens between two pictures on the screen */
function phoShoot(o){const keep={pn:PN,zoom,camX,camY,min:S.min,rain:S.rain,p:paused,sh:shake,texts};let c=null;
  try{shake=0;texts=[];if(o.day){S.min=11*60;S.rain=false;}if(o.w){PHO=o;DPR=1;W=o.w;H=o.h;cv.width=W;cv.height=H;light.width=Math.ceil(W/4);light.height=Math.ceil(H/4);pixSize(1);}else PHO={};paused=true;drawWorld();c=document.createElement('canvas');c.width=cv.width;c.height=cv.height;c.getContext('2d').drawImage(cv,0,0);}
  finally{PHO=null;S.min=keep.min;S.rain=keep.rain;shake=keep.sh;texts=keep.texts;paused=keep.p;if(o.w)resize();pixSize(keep.pn);zoom=keep.zoom;camX=keep.camX;camY=keep.camY;}return c;}
/* the whole island, one dot for one pixel of the game, then twice as large */
const phoSize=()=>({w:Math.ceil(island.w/PS),h:Math.ceil(island.h/PS)});
function phoIsle(code,day){let h=null;const u0=gUndo;if(code){h=isleFrom(code,{nm:myName()});if(!h)return null;}
  const at=scene,px=P.x,py=P.y,vis={},d0=S.lastDoor;for(const id in npcState)vis[id]=Object.assign({},npcState[id]);
  try{if(h){setHome(h);}scene='island';const v=VIN;VIN=null;const c=phoShoot({...phoSize(),x:0,y:0,all:1,day:h?1:0,hide:!!h||at!=='island'});VIN=v;return c;}
  finally{scene=at;if(h){setHome(S);for(const id in npcState)Object.assign(npcState[id],vis[id],{nav:null});}P.x=px;P.y=py;S.lastDoor=d0;gUndo=u0;}}
/* the strip with the name. Letters are drawn at the size of the finished picture */
function phoFrame(l,k){k=k||1;const W0=Math.max(...l.map(q=>q.c.width*k)),bar=Math.max(34,Math.round(W0*0.036)),c=document.createElement('canvas');c.width=W0;c.height=l.reduce((a,q)=>a+q.c.height*k+bar,0);const g=c.getContext('2d');g.imageSmoothingEnabled=false;let y=0;
  for(const q of l){g.fillStyle='#4a2d18';g.fillRect(0,y,W0,q.c.height*k+bar);g.drawImage(q.c,Math.round((W0-q.c.width*k)/2),y,q.c.width*k,q.c.height*k);y+=q.c.height*k;g.fillStyle='#e8b567';g.fillRect(0,y,W0,Math.max(2,bar*0.08));g.fillStyle='#ffe9b8';g.textBaseline='middle';g.font=`800 ${Math.round(bar*0.5)}px system-ui,sans-serif`;g.textAlign='left';g.fillText(q.t,bar*0.4,y+bar*0.54,W0*0.68);g.textAlign='right';g.font=`700 ${Math.round(bar*0.38)}px system-ui,sans-serif`;g.fillStyle='#d9a860';g.fillText('Tidebound: Saltwater Breeze',W0-bar*0.4,y+bar*0.54,W0*0.3);y+=bar;}return c;}
const phoTitle=d=>`${myName()} · ${ISLES[S.isle].n} · Day ${d}`;
function phoMake(k){if(k==='view'){const c=phoShoot({});return phoFrame([{c,t:HM===S?phoTitle(S.day):`${homeName()} · visited on day ${S.day}`}]);}
  if(k==='isle')return phoFrame([{c:phoIsle(),t:HM===S?phoTitle(S.day):`${homeName()}'s island`}],2);if(!S.snap)return null;const a=phoIsle(snapCode(S.snap));if(!a)return null;if(k==='first')return phoFrame([{c:a,t:phoTitle(S.snap.d)}],2);
  return phoFrame([{c:a,t:`Before · Day ${S.snap.d}`},{c:phoIsle(),t:`Now · Day ${S.day} · ${myName()}`}]);}
function openPhoto(){snapTick();openPanel('Picture',b=>{const wild=HM.wild||scene==='dungeon',own=HM===S,B=(e,t,s,k,off)=>row(b,{icon:e,title:t,sub:s,dim:!!off,btns:[{l:'📷 Take',off,f:()=>phoShow(k)}]});
  B('🖼️','What you see now','The same view, without buttons and text.','view');B('🏝️','The whole island','Everything you built, in one big picture.','isle',wild);
  if(own&&S.snap){B('🌅',S.snap.d===1?'Your first day':`How it looked on day ${S.snap.d}`,S.snap.d===1?'The island as you found it.':'The oldest picture the game has of your island.','first',wild);B('↕️','Before and now','Both under each other, nice to show how far you came.','both',wild);
    row(b,{icon:'📌',title:'Make today the new “before”',sub:'For when you are about to change everything. The old one is gone then.',btns:[{l:'Use today',cls:'ghost',off:wild,sure:'Replace it?',f:()=>{delete S.snap;const s=scene;scene='island';snapTick();scene=s;SFX.click();save();toast(S.snap?'Kept. Now go and change something.':'That did not work here.');refresh();}}]});}},openPhoto);}
let PHOURL=null;
/* a big picture takes a moment on a phone, so say it first */
function phoShow(k){const w=el('div','work','<div class="wbox"><b>📷 Taking the picture...</b></div>');$('#modal .panel').appendChild(w);setTimeout(()=>{w.remove();phoTake(k);},60);}
/* inside claude.ai only the viewer itself may save a file */
async function phoSave(bl,name){const d=window.claude&&window.claude.use?await Promise.race([window.claude.use('downloads').catch(()=>null),new Promise(r=>setTimeout(()=>r(null),2500))]):null;if(d){try{await d.save({filename:name,data:bl});toast('Saved.');}catch(e){toast('Not saved. You can also hold your finger on the picture.');}return;}const a=el('a');a.href=PHOURL;a.download=name;document.body.appendChild(a);a.click();a.remove();toast('Saved, if your browser allows it. If not, hold your finger on the picture.');}
function phoTake(k){let c=null;try{c=phoMake(k);}catch(e){console.error(e);}if(!c){toast('That picture did not work. Try it on your own island.');return;}SFX.click();const name=`tidebound-day-${S.day}.png`;c.toBlob(bl=>{if(!bl){toast('The picture is too big for this device.');return;}if(PHOURL)URL.revokeObjectURL(PHOURL);PHOURL=URL.createObjectURL(bl);
  openPanel('Your picture',b=>{const r=el('div','actions'),s=el('button','btn big','⬇️ Save');s.onclick=()=>{SFX.click();phoSave(bl,name);};r.appendChild(s);let f=null;try{f=new window.File([bl],name,{type:'image/png'});}catch(e){}if(f&&navigator.canShare&&navigator.canShare({files:[f]})){const t=el('button','btn ghost','📤 Send');t.onclick=()=>{SFX.click();navigator.share({files:[f]}).catch(()=>{});};r.appendChild(t);}b.appendChild(r);const i=el('img','pho');i.alt='Your picture';i.src=PHOURL;b.appendChild(i);note(b,'You can also hold your finger on the picture and choose to save it.');});},'image/png');}
