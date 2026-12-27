/* ================= INSIDE YOUR OWN HOUSES: go in and only the house is there, step out and the island is back =================
   The house stays one and the same thing: these are its own tiles, walls and furniture, only the island around it is not drawn.
   So everything built inside shows outside and the other way round, and building works the same in both. */
let VIN=null;/* the house that is drawn from inside right now, or null */
const INS={on:false,wide:false,f:0,t:-9,was:null};
/* a house without a roof is a courtyard: it stays part of the island */
const hasRoof=h=>h.rs!==5;
function insideTick(dt,me){const k=gk(Math.floor(P.x/T),Math.floor(P.y/T));
  /* in the doorway you are still where you came from */
  if(!me||!hasRoof(me))INS.on=false;else if(ROOMAT.has(k))INS.on=true;
  if(!buildMode)INS.wide=false;else if(INS.on&&!INS.wide&&gCam){const h=me;if(gCam.x<(h.x0-2)*T||gCam.x>(h.x1+3)*T||gCam.y<(h.y0-3)*T||gCam.y>(h.y1+3)*T)insWide(true);}
  if(EYE===2&&(!INS.on||P.moving))endEye();
  for(const h of HOUSES)h.shut=hasRoof(h)&&h.rm!==4&&h.ro<=0&&h!==VIN&&!(P.x>h.x0*T-60&&P.x<(h.x1+1)*T+60&&P.y<h.y0*T+20&&P.y>h.y0*T-190);}
function insWide(v){if(INS.wide===v)return;INS.wide=v;if(buildMode)renderGarden();}
/* asked once for each picture */
function insideSet(){if(PHO&&PHO.all){VIN=null;return null;}if(scene==='island')findHouses();const h=scene==='island'&&started&&INS.on&&!EYE&&!flatOn()&&!(buildMode&&INS.wide)?inHouse():null;
  if(!!h!==!!INS.was){INS.was=h;if(scene==='island'){INS.t=time;PANC.on=1;if(!buildMode)parts=[];}}INS.f=scene==='island'?clamp(1-(time-INS.t)*3.2,0,1):0;VIN=h;return h;}
const inTile=(x,y)=>{const k=gk(x,y);return ROOMAT.get(k)===VIN||HWALL.get(k)===VIN;};
const inSpot=(x,y)=>!VIN||inTile(Math.floor(x/T),Math.floor(y/T));
/* a piece counts as inside when one of its tiles is */
const inPiece=(o,d)=>{if(inTile(o.x,o.y))return true;if(d.w*d.h<2)return false;for(let j=0;j<d.h;j++)for(let i=0;i<d.w;i++)if(inTile(o.x+i,o.y+j))return true;return false;};
/* what does not have to be drawn: the island while you are inside, the furniture while the roof is closed */
function unseen(o,d){if(VIN)return !inPiece(o,d);if(buildMode||scene!=='island'||isKit(o))return false;const h=ROOMAT.get(gk(o.x,o.y))||(d.hang?ROOMAT.get(gk(o.x,o.y+1)):null);return !!h&&!!h.shut;}
const stSeen=k=>{if(!VIN)return true;const s=HM.st[k],d=s&&sd(k);if(!d)return false;for(let j=0;j<d.h;j++)for(let i=0;i<d.w;i++)if(inTile(s[0]+i,s[1]+j))return true;return false;};

/* ---------- around the house: a quiet evening hedge instead of the island ---------- */
let backC=null;
function backTile(){if(backC)return backC;const n=64,c=makeCanvas(n,n),g=c.getContext('2d'),R=rand(4711),q=(k,x,y,w,h)=>{g.fillStyle=k;for(const i of [0,-n])for(const j of [0,-n])g.fillRect(x+i,y+j,w,h);};q('#22413f',0,0,n,n);
  for(let i=0;i<26;i++){const x=Math.floor(R()*n),y=Math.floor(R()*n);q('#1d3838',x,y+2,7,3);q('#1d3838',x+1,y+5,5,1);q('#294b46',x+1,y,5,4);q('#294b46',x,y+1,7,2);q('#31564d',x+1,y,3,1);q('#31564d',x+1,y+1,1,1);}
  return backC=c;}
function drawBack(){const n=64*PS,c=backTile();for(let y=Math.floor(camY/n)*n;y<camY+H/zoom+PS;y+=n)for(let x=Math.floor(camX/n)*n;x<camX+W/zoom+PS;x+=n)cx.drawImage(c,x,y,n,n);}
/* the ground of the house: its rooms, and half of the walls around them */
function insideShape(h){if(h.shape)return h.shape;const rows=new Map();for(const [x,y] of h.rooms){if(!rows.has(y))rows.set(y,[]);rows.get(y).push(x);}const l=[];for(const [y,xs] of rows){xs.sort((a,b)=>a-b);let s=xs[0],e=s;const put=()=>l.push([s*T-T/2,y*T-24,(e-s+2)*T,T+50]);for(let i=1;i<xs.length;i++){if(xs[i]===e+1)e=xs[i];else{put();s=e=xs[i];}}put();}return h.shape=l;}
function drawInside(h){drawBack();const S0=insideShape(h),e=PS*3;
  cx.fillStyle='#152a2b';for(const [x,y,w,q] of S0)cx.fillRect(x-e,y-e,w+e*2,q+e*2+PS);
  /* the way out: light falls through each door */
  for(const o of h.walls){const k=o.t==='hdoor'?doorSide(o):-1;if(k<0)continue;const x=o.x*T,y=o.y*T,n=dayInfo().night;cx.fillStyle=n>0.4?'#3d5a72':'#7fa76a';if(k===0)cx.fillRect(x+6,y+T-6,T-12,T-10);else if(k===2)cx.fillRect(x+6,y-T+30,T-12,T-10);else cx.fillRect(k===1?x-T+16:x+T-6,y+8,T-10,T-10);cx.fillStyle=n>0.4?'#56788f':'#a9cc86';if(k===0)cx.fillRect(x+12,y+T-6,T-24,T-20);else if(k===2)cx.fillRect(x+12,y-T+40,T-24,T-20);else cx.fillRect(k===1?x-T+26:x+T-6,y+14,T-20,T-22);}
  cx.save();cx.beginPath();for(const r of S0)cx.rect(...r);cx.clip();cx.fillStyle='#1872a4';cx.fillRect(h.x0*T,h.y0*T-T,(h.x1-h.x0+1)*T,(h.y1-h.y0+3)*T);drawBG(islandBG);drawGround();drawFarm();cx.restore();}
/* the side of a door that leads out: 0 towards you, 1 left, 2 up, 3 right */
function doorSide(o){const f=(i,j)=>{const k=gk(o.x+i,o.y+j);return!ROOMAT.has(k)&&!HWALL.has(k);};return f(0,1)?0:f(-1,0)?1:f(0,-1)?2:f(1,0)?3:-1;}
/* small arrows at the doors, over everything else */
function insideDoors(h){if(buildMode||paused)return;const D=new Map();for(const o of h.walls){const k=o.t==='hdoor'?doorSide(o):-1;if(k>=0)D.set(gk(o.x,o.y),k);}
  for(const o of h.walls){const k=D.get(gk(o.x,o.y)),v=k&1;if(k===undefined||D.get(gk(o.x-(v?0:1),o.y-(v?1:0)))===k)continue;/* doors side by side share one arrow */let n=1;while(D.get(gk(o.x+(v?0:n),o.y+(v?n:0)))===k)n++;
    const b=[0,PS][beat(2,1.5)],x=(o.x+(v?0.5:n/2))*T,y=(o.y+(v?n/2:0.5))*T,q=[[0,T*0.95+b],[-T*0.75-b,8],[0,-T*0.5-b],[T*0.75+b,8]][k];putPose(posed('outarr'+k,36,36,18,18,()=>{const r=l=>l.flatMap(([a,c])=>[[a,c],[-c,a],[-a,-c],[c,-a]][k]);poly(cx,'#1c3233',...r([[-6,-12],[6,-12],[6,0],[14,0],[0,14],[-14,0],[-6,0]]));poly(cx,'#fff3d6',...r([[-3,-9],[3,-9],[3,3],[7,3],[0,10],[-7,3],[-3,3]]));}),x+q[0],y+q[1]);}}
/* the camera stays with the house: small houses sit in the middle */
function insideCam(h){setZoom(playSize());const lo=(land()?(barItems(1).length?64:24):150)/zoom,hi=(land()?6:40)/zoom,vw=W/zoom,vh=H/zoom,x0=h.x0*T-T,x1=(h.x1+2)*T,y0=h.y0*T-70,y1=(h.y1+2)*T;
  camX=x1-x0<vw?(x0+x1-vw)/2:clamp(P.x-vw/2,x0,x1-vw);camY=y1-y0<vh-lo-hi?(y0+y1-vh+lo-hi)/2:clamp(P.y-20-vh/2,y0-hi,y1-vh+lo);camX=Math.round(camX/PS)*PS;camY=Math.round(camY/PS)*PS;}
/* a look at your house from outside: the roof goes on and the whole house comes into view */
function lookOut(){if(!VIN||buildMode)return;SFX.click();EYE=2;updateTopbar();stickUp();joy.id=null;joy.dx=joy.dy=0;}
function lookCam(){const h=inHouse();if(!h){endEye();return false;}const w=(h.x1-h.x0+5)*T,q=(h.y1-h.y0+5)*T+130;setZoom([8,4,2,1].find(n=>w/PS*n<=cv.width&&q/PS*n<=cv.height)||1);camX=Math.round(((h.x0+h.x1+1)/2*T-W/zoom/2)/PS)*PS;camY=Math.round((((h.y0+h.y1+1)/2)*T-40-H/zoom/2)/PS)*PS;return true;}
/* the door to take when the goal is outside */
function insideExit(p){if(!VIN||inSpot(p.x,p.y)||inSpot(p.x,p.y+50))return null;let b=null,bd=1e9;for(const o of VIN.walls){if(o.t!=='hdoor'||doorSide(o)<0)continue;const x=(o.x+0.5)*T,y=(o.y+0.5)*T,d=Math.hypot(x-P.x,y-P.y)+Math.hypot(x-p.x,y-p.y);if(d<bd){bd=d;b={x,y:y-30,l:'door'};}}return b;}
/* nothing outside can be used through a wall */
const actInside=a=>!a||!VIN||(a.in!==undefined?a.in:a.x===undefined||[0,42,84].some(k=>inSpot(a.x,a.y+k)));
