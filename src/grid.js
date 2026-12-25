/* ================= GRID: clear tile lines while building, and a ruler for symmetry =================
   Every line is a light and a dark pixel side by side, so it shows on grass, sand, floors and water. Every fifth line is gold.
   Around the house at hand the tiles are counted from both sides to the middle: the same number left and right is the same place. */
const gridMode=()=>UIP.grid===undefined?2:UIP.grid;/* 2 clear, 1 soft, 0 off */
function gridSet(v){UIP.grid=v;try{saveUI();}catch(e){}SFX.click();}
function gridNext(){gridSet((gridMode()+2)%3);toast(['Grid off.','Soft grid.','Clear grid, with the middle and the count of your house.'][gridMode()]);}
/* lines over the tiles x0..x1, y0..y1; the gold ones are counted from both ends of the building b, so they match left and right */
function gridLines(x0,y0,x1,y1,b,up=0){const m=gridMode();if(!m)return;const h=(y1-y0)*T,w=(x1-x0)*T,px=zoom*T,near=px>=11,five=(n,o,q)=>{const k=b?n*2<=o*2+q?n-o:o+q-n:n;return((k%5)+5)%5===0;},fx=x=>five(x,b&&b[0],b&&b[2]),fy=y=>five(y,b&&b[1],b&&b[3]),dark=m===2&&px>=20;
  const V=(x,c,q=PS,d=0)=>{cx.fillStyle=c;cx.fillRect(x*T+d,y0*T+up,q,h);},R=(y,c,q=PS,d=0)=>{cx.fillStyle=c;cx.fillRect(x0*T,y*T+up+d,w,q);},lt=m===2?'rgba(255,255,255,0.58)':'rgba(255,255,255,0.26)',dk='rgba(22,32,48,0.42)';
  if(near){for(let x=x0;x<=x1;x++)if(m===1||!fx(x)){if(dark)V(x,dk);V(x,lt,PS,-PS);}for(let y=y0;y<=y1;y++)if(m===1||!fy(y)){if(dark)R(y,dk);R(y,lt,PS,-PS);}}
  if(m===2){for(let x=x0;x<=x1;x++)if(fx(x)){V(x,'rgba(60,34,10,0.6)',PS*3,-PS*2);V(x,'#ffdf80',PS,-PS);}for(let y=y0;y<=y1;y++)if(fy(y)){R(y,'rgba(60,34,10,0.6)',PS*3,-PS*2);R(y,'#ffdf80',PS,-PS);}}}
/* ---------- which building is measured ---------- */
let RULE={t:-1,l:[]};
const kitTile=o=>DECO[o.t]&&DECO[o.t].cat==='kit';
function kitGroups(){if(RULE.h===HM&&time-RULE.t<0.4&&time>=RULE.t)return RULE.l;const at=new Map(),l=[];for(const o of HM.deco)if(kitTile(o))at.set(gk(o.x,o.y),o);
  while(at.size){const [k0,o0]=at.entries().next().value,q=[o0],b=[o0.x,o0.y,o0.x,o0.y];at.delete(k0);let n=0;while(q.length){const o=q.pop();n++;b[0]=Math.min(b[0],o.x);b[1]=Math.min(b[1],o.y);b[2]=Math.max(b[2],o.x);b[3]=Math.max(b[3],o.y);for(let j=-1;j<2;j++)for(let i=-1;i<2;i++){const k=gk(o.x+i,o.y+j),e=at.get(k);if(e){at.delete(k);q.push(e);}}}if(n>2)l.push(b);}
  RULE={t:time,h:HM,l};return l;}
/* [x, y, wide, deep] in tiles, or null */
function rulerBox(){if(buildMode&&!gCam)return null;const l=kitGroups();let b=null,kit=true;const put=(x,y,w,h)=>{b=b?[Math.min(b[0],x),Math.min(b[1],y),Math.max(b[2],x+w-1),Math.max(b[3],y+h-1)]:[x,y,x+w-1,y+h-1];};
  if(pendN()&&!inPend()){for(const e of PEND.one?[...PEND.l,PEND.one,...[oneMir(PEND.one)].filter(Boolean)]:PEND.l){if(e.t==='%bridge')return null;const d=pdim(e);put(e.x,e.y,d.w,d.h);if(e.t[0]!=='%'&&!kitTile(e))kit=false;}}
  else if(gGhost&&gSel&&gSel!=='%bridge'&&gSel[0]==='%'){const d=gDef();return[gGhost.x,gGhost.y,d.w,d.h];}
  else{const c=buildMode?gGhost||{x:Math.floor(gCam.x/T),y:Math.floor(gCam.y/T)}:{x:Math.floor(P.x/T),y:Math.floor(P.y/T)};let bd=5;for(const g of l){const d=Math.max(g[0]-c.x,c.x-g[2],g[1]-c.y,c.y-g[3],0);if(d<bd){bd=d;b=g;}}}
  {const r=roomBox();if(r)return r;}if(!b)return null;if(kit&&pendN())for(const g of l)if(g[0]<=b[2]+1&&g[2]>=b[0]-1&&g[1]<=b[3]+1&&g[3]>=b[1]-1)b=[Math.min(b[0],g[0]),Math.min(b[1],g[1]),Math.max(b[2],g[2]),Math.max(b[3],g[3])];
  /* furniture planned inside a house: the house is still what is counted */if(!kit&&pendN()){findHouses();const a=HOUSES.map(q=>[q.x0,q.y0,q.x1,q.y1]).concat(l),g=a.find(q=>q[0]<=b[0]&&q[1]<=b[1]&&q[2]>=b[2]&&q[3]>=b[3]);if(g)b=g;}
  const w=b[2]-b[0]+1,h=b[3]-b[1]+1;return w*h>1?[b[0],b[1],w,h]:null;}
function drawRuler(b){if(!b||gridMode()!==2)return;const [x,y,w,h]=b,X=x*T,Y=y*T,bw=w*T,bh=h*T,s=Math.max(13,11/zoom),big=zoom*T>=16,G='#ffdf80',M='#ff6f61',vb=camY+(H-(buildMode&&!land()?renderGarden.h||0:0))/zoom,NY=Math.min(Y+bh+T*0.75,vb-Math.max(T*0.9,22/zoom)),NX=Math.max(X-T*0.95,camX+s*1.2),D='rgba(60,34,10,0.75)';
  const bar=(a,c,e,f)=>{cx.fillStyle=D;cx.fillRect(a-PS,c-PS,e+PS*2,f+PS*2);cx.fillStyle=M;cx.fillRect(a,c,e,f);};
  /* the middle: a whole tile when the count is odd, a line between two tiles when it is even */
  if(w>2){if(w%2){cx.fillStyle='rgba(255,111,97,0.3)';cx.fillRect(X+(w-1)/2*T,Y-T,T,bh+T*2);}bar(X+bw/2-PS,Y-T,PS*2,T*0.8);bar(X+bw/2-PS,Y+bh+T*0.2,PS*2,T*0.5);if(!(w%2))bar(X+bw/2-PS/2,Y,PS,bh);}
  if(h>2)bar(NX+T*0.35,Y+bh/2-PS,T*0.4,PS*2);
  cx.strokeStyle=G;cx.lineWidth=PS;cx.strokeRect(X-PS/2,Y-PS/2,bw+PS,bh+PS);
  const AT=buildMode?aimTile():null,no=(i,n)=>Math.min(i,n-1-i)+1;
  for(let i=0;i<w;i++){const n=no(i,w);if(big||n%5===0||n===1)label(n,X+(i+0.5)*T,NY,AT&&AT.x===x+i?s*1.5:s,i===(w-1)/2?M:AT&&AT.x===x+i?G:'#fff','center',900);}
  for(let j=0;j<h;j++){const n=no(j,h);if(big||n%5===0||n===1)label(n,NX,Y+(j+0.5)*T+5,AT&&AT.y===y+j?s*1.5:s,j===(h-1)/2?M:AT&&AT.y===y+j?G:'#fff','center',900);}
  label(`${w} wide · ${h} deep`,X+bw/2,NY+Math.max(T*0.6,14/zoom),Math.max(15,13/zoom),G,'center',900);}
function gridDraw(x0,y0,x1,y1){if(!gridMode())return;const b=rulerBox();gridLines(x0,y0,x1,y1,b);drawRuler(b);}
