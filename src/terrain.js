/* ================= TERRAIN: controlled, persistent island sculpting =================
   Sparse quarter-level height deltas over the authored island. The authored coast remains
   immutable; edits are deterministic, bounded, saved per island, and shared with visitors. */
let TERRAIN_TOOL='raise',TERRAIN_SIZE=1,TERRAIN_PREVIEW=null,TERRAIN_UNDO=[],TERRAIN_CACHE=null;
const TERRAIN_RADII=[48,88,132],TERRAIN_MAX=12,TERRAIN_MIN=-8;
function terrainData(){
  if(!HM.terrainByIsland||typeof HM.terrainByIsland!=='object')HM.terrainByIsland={};
  const k=island.type;
  if(!HM.terrainByIsland[k]||typeof HM.terrainByIsland[k]!=='object')HM.terrainByIsland[k]={};
  return HM.terrainByIsland[k];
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
  if(x<210||y<170||x>island.w-210||y>island.h-170||coast(x,y)<24)return true;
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
  if(!a||!b)return;
  const d=terrainData(),before=Object.assign({},d),radius=terrainRadius(),dist=Math.hypot(b.x-a.x,b.y-a.y),steps=Math.max(1,Math.ceil(dist/Math.max(12,radius*0.28)));
  let changed=0;for(let i=0;i<=steps;i++){const t=i/steps;changed+=terrainStamp(d,a.x+(b.x-a.x)*t,a.y+(b.y-a.y)*t,TERRAIN_TOOL,radius);}
  if(!changed){toast('That spot is protected or already at its limit.');return;}
  try{TERRAIN_CACHE=null;buildIsland();gCv=null;save();}
  catch(e){for(const k of Object.keys(d))delete d[k];Object.assign(d,before);TERRAIN_CACHE=null;console.error('Tidebound terrain rebuild failed; stroke rolled back',e);toast('Terrain could not rebuild. Your changes were rolled back.');return;}
  TERRAIN_UNDO.push({owner:HM,type:island.type,before});if(TERRAIN_UNDO.length>8)TERRAIN_UNDO.shift();
  toast(TERRAIN_TOOL==='raise'?'Land raised.':TERRAIN_TOOL==='lower'?'Land lowered.':'Terrain smoothed.');
}
function terrainUndo(){
  if(!TERRAIN_UNDO.length){toast('No terrain stroke to undo.');return;}
  const entry=TERRAIN_UNDO[TERRAIN_UNDO.length-1];if(entry.owner!==HM||entry.type!==island.type){toast('Undo is available on the island where that stroke was made.');return;}TERRAIN_UNDO.pop();const d=terrainData(),old=entry.before;for(const k of Object.keys(d))delete d[k];Object.assign(d,old);TERRAIN_CACHE=null;buildIsland();gCv=null;save();renderGarden();toast('Terrain stroke undone.');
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
