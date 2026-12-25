/* ================= A HOUSE FINISHED FOR YOU =================
   The plan knows the walls that already stand and only fills empty tiles: nothing that is there is moved or replaced.
   It is shown for real first. One tap keeps it, another takes all of it out again. */
const FINPLAN={isle:'twin',
  /* walls that have to stand already, as runs: x, y, dx, dy, length */
  have:[[15,11,1,0,10],[13,14,0,1,3],[11,17,0,1,16],[24,12,0,1,21],[11,33,1,0,6],[19,33,1,0,6]],
  walls:'',
  floor:[17,33,18,33],
  things:'obed@19,12 obed@20,12 hnight@18,12 hnight@21,12 tlamp@18,12 tlamp@21,12 hfern@16,12 hfern@23,12 rugx@18,14 hbooks@14,15 hbooks@22,15 hstand@14,17 hstand@21,17 obath@12,18 hdress@22,18 rugx@16,20 harm@15,21,1 harm@20,21,3 hcouch@17,22,2 hfern@13,25 hfire@14,25 hpiano@20,25 hfern@22,25 kpantry@12,29 kfridge@14,29 ksink@21,29 kstove@22,29 rugx@16,29 otable@17,30 tfruit@17,30 ochair@16,30,1 ochair@19,30,3 hfern@12,32 hfern@23,32 rugs@17,33 rugs@18,33'};
const finRun=()=>FINPLAN.have.flatMap(([x,y,i,j,n])=>Array.from({length:n},(_,k)=>[x+i*k,y+j*k]));
/* does this half built house stand on the island? It may have been moved as a whole */
function finMatch(){if(S.isle!==FINPLAN.isle||HM!==S)return null;const W=new Set(S.deco.filter(isKit).map(o=>gk(o.x,o.y))),r=finRun();if(W.size<r.length*0.85)return null;for(let q=0;q<=8;q++)for(let j=-q;j<=q;j++)for(let i=-q;i<=q;i++){if(Math.max(Math.abs(i),Math.abs(j))!==q)continue;let n=0;for(const [x,y] of r)if(W.has(gk(x+i,y+j)))n++;if(n>=r.length*0.9)return{i,j};}return null;}
/* everything that is still missing, on tiles where nothing of the player stands */
function finList(m,full){const l=[],own=o=>o&&!(o.f&&!o.nw),used=new Set();const free=(x,y)=>!own(gObj.get(gk(x,y)))&&!stTile.has(gk(x,y))&&rawLand(x,y);
  const v=(S.deco.find(o=>o.t==='hwall')||{}).v||0,fv=(S.deco.find(o=>o.t==='hfloor')||{}).v||0;
  for(const w of FINPLAN.walls.split(' ').filter(Boolean)){const [a,b]=w.split(','),x=+a+m.i,y=parseInt(b)+m.j,t={'#':'hwall',O:'hwin',D:'hdoor'}[b.slice(-1)];if(!free(x,y))continue;l.push({t,x,y,v});used.add(gk(x,y));}
  const [x0,y0,x1,y1]=FINPLAN.floor;for(let y=y0+m.j;y<=y1+m.j;y++)for(let x=x0+m.i;x<=x1+m.i;x++){const g=gGround.get(gk(x,y));if(used.has(gk(x,y))||g&&own(g)||isKit(gObj.get(gk(x,y)))||!rawLand(x,y))continue;l.push({t:'hfloor',x,y,v:fv});}
  if(full)for(const q of FINPLAN.things.split(' ')){const [t,p]=q.split('@'),[a,b,r]=p.split(',').map(Number),x=a+m.i,y=b+m.j,d=dd({t,r:r||0});if(!d)continue;let ok=true;for(let j=0;j<d.h&&ok;j++)for(let i=0;i<d.w&&ok;i++){const k=gk(x+i,y+j);if(d.hang)ok=!gHang.has(k);else if(d.top)ok=!gTop.has(k);else if(d.rug)ok=!gRug.has(k);else ok=free(x+i,y+j)&&!used.has(k);}if(!ok)continue;if(!d.hang&&!d.top&&!d.rug)for(let j=0;j<d.h;j++)for(let i=0;i<d.w;i++)used.add(gk(x+i,y+j));l.push({t,x,y,v:0,r:r||0});}
  return l;}
function finBuild(full){const m=finMatch();if(!m)return;store.set(SKEY+'_before_house',S);if(buildMode)endBuild(true);const l=finList(m,full),gone=[];S.fin='look';
  for(const q of l){const d=dd(q);if(!d.hang&&!d.top&&!d.rug)for(let j=0;j<d.h;j++)for(let i=0;i<d.w;i++){const k=gk(q.x+i,q.y+j),o=gObj.get(k),g=gGround.get(k);if(o&&o.f&&!o.nw&&!d.g){gone.push(o);S.deco.splice(S.deco.indexOf(o),1);gObj.delete(k);}if(d.g||isKit(q)){if(g&&g.f&&!g.nw){gone.push(g);S.deco.splice(S.deco.indexOf(g),1);gGround.delete(k);}if(o&&o.f&&!o.nw&&d.g){gone.push(o);S.deco.splice(S.deco.indexOf(o),1);gObj.delete(k);}}}
    const o={t:q.t,x:q.x,y:q.y,nw:1,fx:1};if(q.v)o.v=q.v;if(q.r)o.r=q.r;S.deco.push(o);gIndexAdd(o);}
  S.finw=gone;gIndex();gCv=null;navV++;findHouses();P.x=(18+m.i)*T;P.y=(27.5+m.j)*T;pushAllOut();gAfter();closePanel();SFX.win();showBanner('YOUR HOUSE','Walk around and have a look','#ffd166');save();}
function finKeep(){for(const o of S.deco)delete o.fx;delete S.finw;S.fin='done';SFX.win();logIt('🏠','Your house is finished.');toast('It is yours, and everything can still be moved. To wake up here, go to the bed and tap Sleep, Here.');save();}
function finDrop(){S.deco=S.deco.filter(o=>!o.fx).concat(S.finw||[]);delete S.finw;S.fin='no';gIndex();gCv=null;navV++;findHouses();pushAllOut();SFX.pluck();toast('Taken out again. Your own walls stand as before. ☰ Settings, Island and saves has it if you change your mind.');save();}
function openFinish(){openPanel('Your house',b=>{const m=finMatch(),n=m?finList(m,true).length:0;note(b,`Shall I furnish the house you built? Your walls, doors and floor stay exactly where they are. I only fill what is empty: <b>${n}</b> pieces, free of charge.`);
  note(b,'<b>Upper room:</b> beds, books, a bath and a sitting corner. <b>Lower room:</b> fireplace, piano, kitchen and dining table. All doors stay free, and left and right match.');
  const r=el('div','actions'),k=el('button','btn big','🏠 Build it with furniture');k.onclick=()=>finBuild(true);const x=el('button','btn ghost','No, I build it myself');x.onclick=()=>{S.fin='no';save();closePanel();};r.append(k,x);b.appendChild(r);note(b,'You see it for real first. Then you keep it, or take it all out again with one tap.');},openFinish);}
const finOffer=()=>S.fin!=='done'&&S.fin!=='look'&&HM===S&&!!finMatch();
/* the two buttons while you look around */
let FBAR=null;
function finTick(){const on=started&&S.fin==='look'&&HM===S&&S.isle===FINPLAN.isle&&scene==='island'&&!paused&&!buildMode&&!EYE&&!ARR;if(!on){if(FBAR){FBAR.remove();FBAR=null;}return;}if(FBAR)return;FBAR=el('div','finbar');const a=el('button','btn ghost','✕ Take it out'),b=el('button','btn','✓ Keep it');let sure=0;a.onclick=()=>{audio();if(time-sure<4&&sure){finDrop();return;}sure=time;a.textContent='Sure? Tap again';};b.onclick=()=>{audio();finKeep();};FBAR.append(a,b);document.body.appendChild(FBAR);}
