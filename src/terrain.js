/* ================= TERRAIN: controlled, persistent island sculpting =================
   Sparse quarter-level height deltas over the authored island. The authored base is immutable; edits are deterministic, bounded, saved per island, and shared with visitors. */
let TERRAIN_TOOL='raise',TERRAIN_SIZE=1,TERRAIN_PREVIEW=null,TERRAIN_UNDO=[],TERRAIN_CACHE=null;
const TERRAIN_RADII=[48,88,132],TERRAIN_MAX=12,TERRAIN_MIN=-8;
function terrainData(h=HM,type=island.type){
  if(!h.terrainByIsland||typeof h.terrainByIsland!=='object')h.terrainByIsland={};
  const k=type;
  if(!h.terrainByIsland[k]||typeof h.terrainByIsland[k]!=='object')h.terrainByIsland[k]={};
  return h.terrainByIsland[k];
}
function terrainField(){const d=terrainData();if(TERRAIN_CACHE&&TERRAIN_CACHE.owner===HM&&TERRAIN_CACHE.type===island.type&&TERRAIN_CACHE.source===d)return TERRAIN_CACHE.field;const f=new Float32Array(FW*FH);for(const k in d){const i=+k,v=d[k];if(Number.isInteger(i)&&i>=0&&i<f.length&&Number.isFinite(v))f[i]=v;}TERRAIN_CACHE={owner:HM,type:island.type,source:d,field:f};return f;}
function terrainRadius(){return TERRAIN_RADII[TERRAIN_SIZE]||88;}
function terrainCanEdit(){return !!HM&&HM===S&&scene==='island'&&buildMode;}
function terrainVal(d,k){const v=d&&d[k];return Number.isFinite(v)?v:0;}
function terrainHeightAt(x,y,d=terrainField()){
  const a=clamp(x/FC,0,FW-1.001),b=clamp(y/FC,0,FH-1.001),i=a|0,j=b|0,u=a-i,v=b-j,k=j*FW+i;
  const p=terrainVal(d,k),q=terrainVal(d,k+1),r=terrainVal(d,k+FW),s=terrainVal(d,k+FW+1);
  return ((p*(1-u)+q*u)*(1-v)+(r*(1-u)+s*u)*v)*0.25;
}
function terrainSlopeAt(x,y,d=terrainField()){
  if(d instanceof Float32Array){const i=clamp(Math.round(x/FC),1,FW-2),j=clamp(Math.round(y/FC),1,FH-2),k=j*FW+i;return Math.hypot((d[k+1]-d[k-1])*0.125,(d[k+FW]-d[k-FW])*0.125);}
  const dx=(terrainHeightAt(x+FC,y,d)-terrainHeightAt(x-FC,y,d))*0.5,dy=(terrainHeightAt(x,y+FC,d)-terrainHeightAt(x,y-FC,d))*0.5;return Math.hypot(dx,dy);
}
function terrainProtected(x,y){
  if(!Number.isFinite(x)||!Number.isFinite(y)||!island||!P||!Array.isArray(SOLID))return true;
  if(x<FC*2||y<FC*2||x>island.w-FC*2||y>island.h-FC*2||sampleF(isleField(island.type),x,y)<-140)return true;
  if(inMount(x,y,24))return true;
  const a=Math.floor(x/T),b=Math.floor(y/T);{const k=gk(a,b);if(stTile.has(k)||gObj.has(k)||gGround.has(k))return true;}
  if(Math.hypot(x-P.x,y-P.y)<76)return true;
  if(Math.hypot(x-island.pier.x,y-(island.pier.y+30))<112)return true;
  for(const r of SOLID||[])if(x>r.x-54&&x<r.x+r.w+54&&y>r.y-54&&y<r.y+r.h+54)return true;
  return false;
}
function terrainStamp(d,x,y,tool,radius){
  const i0=Math.max(1,Math.floor((x-radius)/FC)),i1=Math.min(FW-2,Math.ceil((x+radius)/FC));
  const j0=Math.max(1,Math.floor((y-radius)/FC)),j1=Math.min(FH-2,Math.ceil((y+radius)/FC));
  const old=Object.assign({},d),updates=[];
  for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){
    const px=i*FC,py=j*FC,dist=Math.hypot(px-x,py-y);if(dist>radius||terrainProtected(px,py))continue;
    const w=1-dist/radius,fall=w*w*(3-2*w),k=j*FW+i,cur=terrainVal(old,k);let next=cur;
    if(tool==='raise')next=Math.min(TERRAIN_MAX,cur+Math.max(1,Math.round(2.4*fall)));
    else if(tool==='lower')next=Math.max(TERRAIN_MIN,cur-Math.max(1,Math.round(2.4*fall)));
    else{
      let sum=0,n=0;for(let yy=-1;yy<=1;yy++)for(let xx=-1;xx<=1;xx++)if(xx||yy){sum+=terrainVal(old,k+yy*FW+xx);n++;}
      const avg=sum/n;next=Math.round(cur+(avg-cur)*fall*0.42);
    }
    if(next!==cur)updates.push([k,next]);
  }
  for(const [k,v] of updates){if(v===0)delete d[k];else d[k]=v;}
  return updates.length;
}
function terrainStroke(a,b){
  if(!terrainCanEdit()){toast('Only the island owner can sculpt this land.');return;}
  if(!a||!b||![a.x,a.y,b.x,b.y].every(Number.isFinite))return;
  const d=terrainData(),before=Object.assign({},d),radius=terrainRadius(),dist=Math.hypot(b.x-a.x,b.y-a.y),steps=Math.min(32,Math.max(1,Math.ceil(dist/Math.max(12,radius*0.45))));
  let changed=0;for(let i=0;i<=(dist<1?0:steps);i++){const t=dist<1?0:i/steps;changed+=terrainStamp(d,a.x+(b.x-a.x)*t,a.y+(b.y-a.y)*t,TERRAIN_TOOL,radius);}
  if(!changed){toast('That spot is protected or already at its limit.');return;}
  try{terrainRefresh(before,d);save();}
  catch(e){for(const k of Object.keys(d))delete d[k];Object.assign(d,before);TERRAIN_CACHE=null;try{terrainRefresh({},d,true);}catch(_){}console.error('Tidebound terrain rebuild failed; stroke rolled back',e);toast('Terrain could not rebuild. Your changes were rolled back.');return;}
  TERRAIN_UNDO.push({owner:HM,type:island.type,before});if(TERRAIN_UNDO.length>8)TERRAIN_UNDO.shift();
  toast(TERRAIN_TOOL==='raise'?'Land raised.':TERRAIN_TOOL==='lower'?'Land lowered.':'Terrain smoothed.');
}
function terrainUndo(){
  if(!TERRAIN_UNDO.length){toast('No terrain stroke to undo.');return;}
  const entry=TERRAIN_UNDO[TERRAIN_UNDO.length-1];if(entry.owner!==HM||entry.type!==island.type){toast('Undo is available on the island where that stroke was made.');return;}const d=terrainData(),old=entry.before,before=Object.assign({},d);try{for(const k of Object.keys(d))delete d[k];Object.assign(d,old);terrainRefresh(before,d);save();TERRAIN_UNDO.pop();renderGarden();toast('Terrain stroke undone.');}catch(e){for(const k of Object.keys(d))delete d[k];Object.assign(d,before);try{terrainRefresh({},d,true);}catch(_){}console.error(e);toast('Undo could not finish.');}
}
function terrainEncode(type=island.type){
  const d=S.terrainByIsland&&S.terrainByIsland[type];if(!d)return'';
  return Object.keys(d).map(Number).filter(k=>Number.isInteger(k)&&k>=0&&k<FW*FH&&Number.isInteger(d[k])&&d[k]>=TERRAIN_MIN&&d[k]<=TERRAIN_MAX).sort((a,b)=>a-b).slice(0,4000).map(k=>k.toString(36).padStart(4,'0')+(d[k]+12).toString(36)).join('');
}
function terrainDecode(code){
  const d={};if(typeof code!=='string')return d;
  for(let i=0;i+5<=code.length;i+=5){const k=parseInt(code.slice(i,i+4),36),v=parseInt(code[i+4],36)-12;if(Number.isInteger(k)&&k>=0&&k<FW*FH&&Number.isInteger(v)&&v>=TERRAIN_MIN&&v<=TERRAIN_MAX&&v!==0)d[k]=v;}
  return d;
}
function drawTerrainPreview(){
  if(gCat!=='terrain'||!TERRAIN_PREVIEW||!terrainCanEdit())return;
  if(!cx||!terrainCanEdit())return;const p=TERRAIN_PREVIEW,r=terrainRadius();if(!p||!Number.isFinite(p.x)||!Number.isFinite(p.y))return;cx.save();cx.beginPath();cx.ellipse(p.x,p.y,r,r,0,0,Math.PI*2);
  cx.fillStyle=TERRAIN_TOOL==='lower'?'rgba(235,128,93,0.12)':TERRAIN_TOOL==='smooth'?'rgba(115,190,205,0.14)':'rgba(168,220,125,0.14)';cx.fill();
  cx.setLineDash([8,5]);cx.lineWidth=2.2;cx.strokeStyle=TERRAIN_TOOL==='lower'?'#f2a083':TERRAIN_TOOL==='smooth'?'#a7e1e8':'#d7f0a5';cx.stroke();cx.setLineDash([]);
  cx.beginPath();cx.arc(p.x,p.y,3.5,0,Math.PI*2);cx.fillStyle='#fff5d8';cx.fill();cx.restore();
}

/* Island surface v2: stable map coordinates, a shared sea-level field, and bounded
   incremental redraws. A world pixel is 2.5 units, independent of actor resolution.
   No canvas allocation proportional to a whole island occurs during a brush stroke. */
// Optional new island, not a migration or overwrite of existing player homes.
const havenBase=ISLES.meadow;
ISLES.tidehaven={...havenBase,n:'Tidehaven',e:'🏝️',d:'A fresh sheltered island with a wide building plateau, bright beaches and a turquoise inlet.',seed:137,rough:.38,big:1.54,
  shape:cutS(2,rbx(31,16.5,25,12.5,5.2),elp(52,28,7,7)),sand:56,
  pal:{sand:'#edce93',wet:'#c6a979',grass:'#589f63',alt:'#85c879',dark:'#34774d',bank:'#876345',tuft:'#3e8853'},
  st:JSON.parse(JSON.stringify(havenBase.st)),farm:havenBase.farm.slice(),groves:JSON.parse(JSON.stringify(havenBase.groves)),lawn:[49,23],coast:['palm','tree','bush','hibiscus'],trees:30};
const WORLD_PX=2.5;
let surfaceOwner=null,surfaceType=null,surfaceCtx=null,surfaceStyle=null;
function terrainBaseLevel(q){return clamp(q/85,-1.5,1.25);}
function terrainEffective(q,v){
  if(!v)return q;
  const h=terrainBaseLevel(q)+v*0.25;
  return v<0?Math.min(q,h*85):Math.max(q,h*85);
}
function terrainSyncField(h=HM){
  const base=isleField(h.isle||island.type),d=h.terrainByIsland&&h.terrainByIsland[h.isle||island.type];
  if(!d||!Object.keys(d).length){FLD=base;return;}
  const f=new Float32Array(base);
  for(const k in d){const i=+k,v=d[k];if(Number.isInteger(i)&&i>=0&&i<f.length&&Number.isFinite(v))f[i]=terrainEffective(base[i],clamp(v,TERRAIN_MIN,TERRAIN_MAX));}
  FLD=f;
}
const originalSurfaceLayout=applyLayout;
applyLayout=function(h){originalSurfaceLayout(h);terrainSyncField(h);};
function surfaceHash(i,j){let n=(Math.imul(i,73856093)^Math.imul(j,19349663))|0;n=Math.imul(n^(n>>>13),1274126177);return (n^(n>>>16))>>>0;}
function surfacePalette(){
  const y=ISLES[island.type],p=y.pal,RGB=hexRgb;
  const blend=(a,b,n)=>RGB(mixHex(a,b,n));
  return {y,base:isleField(island.type),noise:vnoise(y.seed+771),
    grass:[blend(p.grass,'#244b42',.29),blend(p.grass,'#387d61',.18),RGB(p.grass),blend(p.alt,'#f2dc79',.13),blend(p.alt,'#fff4b5',.24)],
    sand:[blend(p.wet,'#91654f',.22),RGB(p.wet),RGB(p.sand),blend(p.sand,'#fff6d9',.38)],
    rock:[blend(p.bank,'#302d3c',.42),blend(p.bank,'#4c4b50',.22),RGB(p.bank),blend(p.bank,'#e7bc82',.42)],
    water:[[35,118,157],[38,154,175],[55,188,185],[111,214,199],[188,235,218]],foam:[235,250,228]};
}
function surfacePaint(x0,y0,x1,y1){
  if(!surfaceCtx||!islandBG)return;
  const c=islandBG,g=surfaceCtx,p=surfaceStyle,td=terrainField(),Y=p.y;
  const a=Math.max(0,Math.floor((x0+M)/WORLD_PX)),b=Math.max(0,Math.floor((y0+M)/WORLD_PX)),e=Math.min(c.width,Math.ceil((x1+M)/WORLD_PX)),f=Math.min(c.height,Math.ceil((y1+M)/WORLD_PX));
  if(e<=a||f<=b)return;
  const w=e-a,h=f-b,im=g.createImageData(w,h),d=im.data;
  for(let j=b;j<f;j++)for(let i=a;i<e;i++){
    const x=i*WORLD_PX-M,y=j*WORLD_PX-M,k=((j-b)*w+i-a)*4;
    if(x<0||y<0||x>island.w||y>island.h)continue;
    const q=sampleF(FLD,x,y);if(q<-105)continue;
    const rnd=surfaceHash(i,j),r=(rnd&255)/255,n=p.noise(x/96,y/82),n2=p.noise(x/28+31,y/28);
    let col,alpha=255,l=1;
    if(q<=0){
      const v=q+n2*8;
      const band=v<-73?0:v<-48?1:v<-25?2:v<-8?3:4;
      col=p.water[band];alpha=band===0?100:band===1?157:band===2?198:band===3?225:245;
      if(q>-4&&r>.42){col=p.foam;alpha=235;}
      else if((j+Math.floor(n*5))%9===0&&r>.55&&band>=2)l=1.12;
    }else{
      const base=sampleF(p.base,x,y),th=sampleF(td,x,y)*.25,level=terrainBaseLevel(base)+th;
      const edge=q-Y.sand-n*14-n2*5;
      if(edge<0){
        col=p.sand[q<7?0:q<18?1:2];if(q>18&&r>.92)col=p.sand[3];
        if(r<.025&&q>12)l=.82;
        if(q>15&&((rnd>>>8)&127)===0)col=p.rock[3];
      }else{
        const t=n*.8+n2*.3,idx=t<-.31?0:t<-.05?1:t<.3?2:3;
        col=p.grass[idx];
        const tuft=surfaceHash(Math.floor(i/4),Math.floor(j/4))%29===0;
        if(tuft&&((i%4===1&&j%4>0)||(i%4===2&&j%4>1)))col=p.grass[j%4===1?4:0];
        else if(r>.97)col=p.grass[4];else if(r<.055)col=p.grass[Math.max(0,idx-1)];
        if(edge<5)col=p.grass[0];else if(edge<10)col=p.grass[3];
      }
      if(Math.abs(th)>.02){
        const dy=sampleF(td,x,y+WORLD_PX*2)*.25,dx=sampleF(td,x-WORLD_PX*2,y)*.25;
        const z=th-dy,side=th-dx;
        const tier=Math.floor(level*2),other=Math.floor((terrainBaseLevel(sampleF(p.base,x,y+WORLD_PX*2))+dy)*2);
        if(z>.035&&tier>other&&q>8){col=p.rock[(rnd>>>8)%3];if(j%4===0)col=p.rock[3];}
        else if(Math.abs(z)+Math.abs(side)>.025)l=clamp(1+side*.8-z*.7,.72,1.18);
        else l=clamp(1+th*.045,.85,1.15);
      }
    }
    d[k]=col[0]*l;d[k+1]=col[1]*l;d[k+2]=col[2]*l;d[k+3]=alpha;
  }
  g.putImageData(im,a,b);
}
function surfaceFoam(){foam=[-4,-14,-26,-40].map(l=>contour(FLD,l));}
buildIsland=function(){
  seaSync();terrainSyncField();TERRAIN_CACHE=null;
  const w=Math.ceil((island.w+M*2)/WORLD_PX),h=Math.ceil((island.h+M*2)/WORLD_PX);
  if(!islandBG||islandBG.width!==w||islandBG.height!==h)islandBG=makeCanvas(w,h);
  surfaceCtx=islandBG.getContext('2d');surfaceOwner=HM;surfaceType=island.type;surfaceStyle=surfacePalette();
  // Bounded raster allocations even during initial island load.
  for(let y=-M;y<island.h+M;y+=400)for(let x=-M;x<island.w+M;x+=400)surfacePaint(x,y,x+400,y+400);
  surfaceFoam();
};
const priorDrawBG=drawBG;
drawBG=function(img){if(img===islandBG&&surfaceCtx){cx.drawImage(img,-M,-M,img.width*WORLD_PX,img.height*WORLD_PX);}else priorDrawBG(img);};
function terrainRefresh(before,after,all=false){
  TERRAIN_CACHE=null;terrainSyncField();navV++;
  if(all||surfaceOwner!==HM||surfaceType!==island.type||!surfaceCtx){buildIsland();return;}
  let x0=Infinity,y0=Infinity,x1=-Infinity,y1=-Infinity;
  for(const k of new Set([...Object.keys(before),...Object.keys(after)])){
    if(terrainVal(before,k)===terrainVal(after,k))continue;
    const x=(+k%FW)*FC,y=Math.floor(+k/FW)*FC;
    x0=Math.min(x0,x);y0=Math.min(y0,y);x1=Math.max(x1,x);y1=Math.max(y1,y);
  }
  if(!Number.isFinite(x0))return;
  // A changed sample affects only adjacent pixels. Pad for texture/cliff highlights.
  const pad=FC*3;
  for(let y=y0-pad;y<y1+pad;y+=400)for(let x=x0-pad;x<x1+pad;x+=400)
    surfacePaint(x,y,Math.min(x+400,x1+pad),Math.min(y+400,y1+pad));
  surfaceFoam();
}
