/* ================= HOUSES YOU BUILD: walls that join into one building, rooms, roofs, and a view inside when you walk in =================
   A wall stands in the middle of its tile. Closed rings of walls and doors make rooms; a group of rooms is one house with one roof.
   Step inside and the roof and the walls in front of you are cut away. */
WCOL.push('#a9b0ba','#7a4f30','#f4ead6',
  '#e8604c','#f2c14e','#5fb3a1','#3f6c9b','#b38cc9','#7f8f4e','#c7cdd4','#4a525e','#e9dccb',
  '#b8563f','#e6dccd','#8d6a5b','#6f7f92','#d8bb85','#6a707b','#4f3524','#c99a62','#f7dfae','#bfe0e6','#f2c4bd',
  '#4a9cc7','#dd5a55','#f0b93c','#5fae72','#6fa8a0','#9c7bb0','#f0eadf');
/* how each wall is made. The number of a wall never changes: old houses keep their look */
const WNAM=['Orange boards','Cream boards','Sky blue boards','Pink boards','Leaf green boards','Brown boards','Grey stone','Log cabin','Half-timber, cream','Coral boards','Mustard boards','Sea green boards','Navy boards','Lavender boards','Olive boards','Light grey boards','Charcoal boards','Sand boards','Red brick','White brick','Brown brick','Slate brick','Sandstone','Dark stone','Dark log cabin','Light log cabin','Half-timber, honey','Half-timber, mint','Half-timber, rose','Beach hut, blue','Beach hut, red','Beach hut, yellow','Beach hut, green','Sea shingles','Lilac shingles','Upright boards'],
  WST={6:'stone',7:'log',8:'timber',18:'brick',19:'brick',20:'brick',21:'brick',22:'stone',23:'stone',24:'log',25:'log',26:'timber',27:'timber',28:'timber',29:'hut',30:'hut',31:'hut',32:'hut',33:'shingle',34:'shingle',35:'upright'},wStone=v=>WST[v]==='stone'||WST[v]==='brick';
for(const k of ['hwall','hwin','hdoor'])DECO[k].vars=WCOL.length;
const WH=59,WCUT=9,WT=8;/* wall height, height when cut away, half the thickness */
const isKit=o=>!!o&&!!DECO[o.t]&&DECO[o.t].jg==='h';
const ROOFC=['#c1443a','#3a7ca5','#5a9e52','#8e5bb0','#e08e3a','#6b4f3a','#5f6b7a','#d98aa6','#2ba597','#e9b949','#e6dcc6','#3d4252','#e8604c','#2f5d8a','#8fc7a8','#b39ad6','#7f8f4e','#c98f5b','#8a2f3f','#8fc4e0'];
let HOUSES=[],ROOMAT=new Map(),HWALL=new Map(),houseV=-1,houseHM=null;
function findHouses(){if(houseV===navV&&houseHM===HM)return;const was=HOUSES,old=new Set([...ROOMAT.keys(),...HWALL.keys()]);houseV=navV;houseHM=HM;HOUSES=[];ROOMAT=new Map();HWALL=new Map();
  const W=new Map();let x0=1e9,y0=1e9,x1=-1,y1=-1;for(const o of HM.deco)if(isKit(o)){W.set(gk(o.x,o.y),o);x0=Math.min(x0,o.x);y0=Math.min(y0,o.y);x1=Math.max(x1,o.x);y1=Math.max(y1,o.y);}
  if(W.size>7){x0--;y0--;x1++;y1++;const out=new Set([gk(x0,y0)]),q=[[x0,y0]];while(q.length){const [x,y]=q.pop();for(const [i,j] of [[1,0],[-1,0],[0,1],[0,-1]]){const a=x+i,b=y+j,k=gk(a,b);if(a<x0||b<y0||a>x1||b>y1||out.has(k)||W.has(k))continue;out.add(k);q.push([a,b]);}}
    const seen=new Set(),room=(x,y)=>x>x0&&y>y0&&x<x1&&y<y1&&!out.has(gk(x,y))&&!W.has(gk(x,y));
    for(let y=y0+1;y<y1;y++)for(let x=x0+1;x<x1;x++){if(!room(x,y)||seen.has(gk(x,y)))continue;const h={rooms:[],walls:[],a:0,ro:0},s=[[x,y]];seen.add(gk(x,y));
      while(s.length){const [a,b]=s.pop(),k=gk(a,b),w=W.get(k);if(w){h.walls.push(w);HWALL.set(k,h);}else{h.rooms.push([a,b]);ROOMAT.set(k,h);}
        for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){const c=a+i,d=b+j,n=gk(c,d);if(seen.has(n))continue;/* a wall leads on only to rooms, a room to everything around it */if(room(c,d)||(!w&&W.has(n))){seen.add(n);s.push([c,d]);}}}
      h.x0=Math.min(...h.walls.map(o=>o.x));h.y0=Math.min(...h.walls.map(o=>o.y));h.x1=Math.max(...h.walls.map(o=>o.x));h.y1=Math.max(...h.walls.map(o=>o.y));
      const r=h.walls.find(o=>o.rc!==undefined);h.rc=r?r.rc:h.walls[0].v===0?1:0;h.rs=(r&&r.rs||0)%ROOFS_.length;h.rm=(r&&r.rm||0)%ROOFM.length;h.sh=h.walls.map(o=>o.x+','+o.y).sort().join(' ');h.key=h.sh+'|'+[h.rc,h.rs,h.rm,h.walls[0].v||0];const p=was.find(q=>q.key===h.key)||was.find(q=>q.sh===h.sh);if(p){h.a=p.a;h.ro=p.ro;if(p.key===h.key)h.roof=p.roof;}HOUSES.push(h);}}
  /* the floor runs on under the walls, so repaint the tiles that changed */
  for(const k of ROOMAT.keys())old.delete(k)||old.add(k);for(const k of HWALL.keys())old.add(k);for(const k of old)groundDirty(Math.floor(k/1000),k%1000);}
const houseAt=(x,y)=>{const k=gk(Math.floor(x/T),Math.floor(y/T));return ROOMAT.get(k)||HWALL.get(k)||null;};
/* the house you are standing in, also in its doorway */
const inHouse=()=>scene==='island'?houseAt(P.x,P.y):null;
/* when is a roof out of the way? Always while you build or stand inside, and as you like it otherwise: when you come near (as it comes), never, or always */
/* the inside is a place of its own, so the roof stays on until you go in, unless somebody chose otherwise */
const roofMode=()=>UIP.roof||'on';let ROOFSEE={k:'',t:0};
function roofOff(h,me){if(h.rs===5)return true;if(EYE===2)return false;if(ROOFSEE.k===h.sh&&time<ROOFSEE.t)return false;if(me||buildMode)return true;const m=roofMode();if(m==='off')return true;if(m==='on')return false;const x=Math.max(h.x0*T-P.x,0,P.x-(h.x1+1)*T),y=Math.max(h.y0*T-P.y,0,P.y-(h.y1+1)*T);return Math.hypot(x,y)<(h.ro>0.5?T*2.8:T*2.1);}
/* while you build, walls are low so you can reach everything. The button puts them up, and painting does so for a moment */
let WSEE=0;const wallsUp=()=>!!UIP.wup||WSEE>time;
let doorV=new Map();
function houseTick(dt){if(scene!=='island'||!started)return;findHouses();const me=inHouse();for(const h of HOUSES){const t=(buildMode?!wallsUp():h===me)&&EYE!==2?1:0,u=roofOff(h,h===me)?1:0;h.a+=clamp(t-h.a,-dt*5,dt*5);h.ro+=clamp(u-h.ro,-dt*5,dt*5);}
  for(const o of HM.deco)if(o.t==='hdoor'){const d=Math.hypot(P.x-(o.x+0.5)*T,P.y-(o.y+0.5)*T)<44;if(d!==!!doorV.get(o)){doorV.set(o,d);if(d&&!buildMode&&!paused)SFX.door();}}
  insideTick(dt,me);}

/* ---------- drawing one piece of wall ---------- */
/* q: k 0 wall, 1 window, 2 door · v colour · m neighbours (1 right, 2 left, 4 up, 8 down) · in: the south side is a room · hh/hv heights · nd: height of the piece below · open, lit */
function wallDraw(g,q){const c=WCOL[q.v]||WCOL[0],m=q.m||0,U=m&4,D=m&8,Rr=m&1,L=m&2,horiz=Rr||L||!(U||D),ws=WST[q.v]||'',stone=ws==='stone',log=ws==='log',timber=ws==='timber';
  const cap=shade(c,-0.42),capL=shade(c,-0.2),edge='#2b1a10',H=q.hh,V=q.hv,cutH=H<WH,cutV=V<WH,capC=k=>k?'#efe0c2':cap;
  /* top of a stretch of wall running towards you */
  const top=(x0,y0,x1,y1,h,cut,eL,eR,eT,eB)=>{box(g,capC(cut),x0,y0-h,x1-x0,y1-y0);if(!cut){if(x1-x0>=y1-y0||eT||eB)box(g,capL,x0,y0-h+3,x1-x0,3);if(eL)box(g,capL,x0+3,y0-h,3,y1-y0);}if(eL)box(g,edge,x0,y0-h,3,y1-y0);if(eR)box(g,edge,x1-3,y0-h,3,y1-y0);if(eT)box(g,edge,x0,y0-h,x1-x0,3);if(eB)box(g,edge,x0,y1-h-3,x1-x0,3);};
  const face=(x0,x1,y,h0,h1,inn)=>{const w=x1-x0,h=h0-h1,t=y-h0;if(h<=0)return;if(inn){const p=shade(c,0.42);box(g,p,x0,t,w,h);for(let x=Math.ceil(x0/9)*9;x<x1;x+=9)box(g,shade(c,0.28),x,t,3,h);if(h>24){box(g,'#8a5a34',x0,y-h1-15,w,15);box(g,'#b98250',x0,y-h1-15,w,3);box(g,'#6b4226',x0,y-h1-3,w,3);}box(g,'rgba(40,20,10,0.28)',x0,t,w,5);return;}
    if(ws==='brick'){box(g,shade(c,q.v===19?-0.22:0.3),x0,t,w,h);for(let r=0;r*7<h;r++)for(let i=-3;i<4;i++){const s=i*12+(r%2?6:0),a=Math.max(x0,s+1),b=Math.min(x1,s+11);if(b>a){const z=(i*5+r*3+21)%4;box(g,shade(c,[0,-0.13,0.1,-0.05][z]),a,t+r*7+1,b-a,Math.min(5,h-r*7-1));}}}
    else if(ws==='shingle'){box(g,shade(c,-0.34),x0,t,w,h);for(let r=0;r*8<h;r++)for(let i=-4;i<5;i++){const s=i*10+(r%2?5:0),a=Math.max(x0,s+0.5),b=Math.min(x1,s+9.5);if(b>a){const e=Math.min(7,h-r*8);box(g,shade(c,[0,-0.1,0.1][(i*2+r+12)%3]),a,t+r*8,b-a,e);box(g,shade(c,0.24),a,t+r*8,b-a,2);}}}
    else if(ws==='hut'||ws==='upright'){const hut=ws==='hut';for(let i=-3;i<4;i++){const a=Math.max(x0,i*10-5),b=Math.min(x1,i*10+5);if(b<=a)continue;box(g,hut?(i&1?'#fff6e4':c):shade(c,i&1?-0.06:0),a,t,b-a,h);box(g,hut?(i&1?'#dccdb0':shade(c,-0.2)):shade(c,-0.24),b-2,t,2,h);}}
    else if(stone&&q.v>8){box(g,shade(c,-0.4),x0,t,w,h);for(let r=0;r*9<h;r++)for(let i=-2;i<3;i++){const a=Math.max(x0,i*15+(r%2?7:0)+1),b=Math.min(x1,i*15+(r%2?7:0)+14);if(b>a){box(g,shade(c,[0,-0.12,0.14][(i*2+r+9)%3]),a,t+r*9+1,b-a,Math.min(7,h-r*9-1));}}}
    else if(stone){box(g,'#6f7681',x0,t,w,h);for(let r=0;r*9<h;r++)for(let i=-2;i<3;i++){const a=Math.max(x0,i*15+(r%2?7:0)+1),b=Math.min(x1,i*15+(r%2?7:0)+14);if(b>a)box(g,['#a9b0ba','#969da8','#bac1c8'][(i*2+r+9)%3],a,t+r*9+1,b-a,Math.min(7,h-r*9-1));}}
    else{box(g,c,x0,t,w,h);for(let yy=t+8;yy<y-h1-6;yy+=9){box(g,shade(c,-0.17),x0,yy,w,3);if(log)box(g,shade(c,0.2),x0,yy+3,w,2);}if(timber&&h>24){for(const x of [-20,17])if(x>=x0-1&&x<x1)box(g,'#7a5234',x,t,4,h);box(g,'#7a5234',x0,t+h*0.45,w,4);}}
    box(g,shade(c,0.35),x0,t,w,3);if(h>24){box(g,'#7d8590',x0,y-h1-8,w,8);for(let i=-3;i<4;i++){const a=Math.max(x0,i*12+1),b=Math.min(x1,i*12+11);if(b>a)box(g,'#b5bbc1',a,y-h1-7,b-a,4);}}else box(g,shade(c,-0.35),x0,y-h1-3,w,3);};
  const Y0=-18-WT,Y1=-18+WT,E=23;/* a little over the edge, so no gap shows between neighbours */
  if(U){top(-WT,-E*1.8,WT,horiz?Y0:Y1,V,cutV,1,1,0,0);if(!horiz&&!D){face(-WT,WT,Y1,V,0,q.in);box(g,edge,-WT,Y1-V,3,V);box(g,edge,WT-3,Y1-V,3,V);}}
  if(horiz){const a=L?-E:-WT-(U||D||Rr?0:12),b=Rr?E:WT+(U||D||L?0:12);
    if(q.k===2){const inner=13;
      if(!cutH){if(q.open){box(g,'rgba(40,22,12,0.0)',-inner,Y1-40,inner*2,40);}else{box(g,'#5c3a1a',-inner,Y1-41,inner*2,41);box(g,'#a9693a',-inner+3,Y1-38,inner*2-6,38);box(g,'#8a5230',-1.5,Y1-38,3,38);box(g,'#c98a4c',-inner+3,Y1-38,inner*2-6,3);box(g,'#7fd3ea',-inner+5,Y1-33,6,9);box(g,'#7fd3ea',inner-11,Y1-33,6,9);ell(g,-4,Y1-17,2,2,'#ffd166');ell(g,4,Y1-17,2,2,'#ffd166');}
        face(a,-inner,Y1,H,0,q.in);face(inner,b,Y1,H,0,q.in);face(-inner,inner,Y1,H,41,q.in);box(g,'#fff8ea',-inner-3,Y1-43,3,43);box(g,'#fff8ea',inner,Y1-43,3,43);box(g,'#fff8ea',-inner-3,Y1-44,inner*2+6,3);if(q.open){box(g,'#8a5230',-inner,Y1-41,4,40);box(g,'#c98a4c',-inner,Y1-41,2,40);box(g,'#8a5230',inner-4,Y1-41,4,40);}
        top(a,Y0,b,Y1,H,0,!L,!Rr,!U,1);}
      else{face(a,-inner,Y1,H,0,q.in);face(inner,b,Y1,H,0,q.in);top(a,Y0,-inner,Y1,H,1,!L,1,!U,1);top(inner,Y0,b,Y1,H,1,1,!Rr,!U,1);box(g,'#c0563f',-10,Y0+4,20,11);box(g,'#e89a6b',-10,Y0+4,20,3);}}
    else{face(a,b,Y1,H,0,q.in);if(q.k===1&&!cutH){box(g,'#5c3a1a',-13,Y1-45,26,29);box(g,q.lit?'#ffd37a':'#7fd3ea',-10,Y1-42,20,23);if(!q.lit)poly(g,'#d5f5ff',-10,Y1-25,4,Y1-40,10,Y1-40,-10,Y1-19);else box(g,'#fff0b8',-7,Y1-37,6,8);box(g,'#fff8ea',-1.5,Y1-40,3,21);box(g,'#fff8ea',-10,Y1-31,20,3);if(!q.in){box(g,'#8a5a34',-15,Y1-16,30,5);for(let i=0;i<4;i++)ell(g,-11+i*7.4,Y1-18,3.6,3.4,GCOLS[(i+q.v)%4]);}else for(const x of [-15,9])box(g,shade(c,-0.1),x,Y1-45,6,31);}
      if(!L)box(g,edge,a,Y1-H,3,H);if(!Rr)box(g,edge,b-3,Y1-H,3,H);top(a,Y0,b,Y1,H,cutH,!L,!Rr,!U,1);if(q.k===1&&cutH)box(g,'#7fd3ea',-10,Y0-H+6,20,4);}
    box(g,edge,a,Y1-2,q.k===2?-13-a:b-a,2);if(q.k===2)box(g,edge,13,Y1-2,b-13,2);}
  if(D){top(-WT,horiz?Y1-3:U?-E*1.8:Y0,WT,3,V,cutV,1,1,!U&&!horiz,0);if(q.nd<V){face(-WT,WT,0,V,q.nd,0);box(g,edge,-WT,-V,3,V-q.nd);box(g,edge,WT-3,-V,3,V-q.nd);}}
  if(!horiz&&q.k===2){box(g,'#c98a4c',-WT+3,-32-V,WT*2-6,24);box(g,'#8a5230',-WT+3,-32-V,WT*2-6,3);box(g,'#8a5230',-WT+3,-11-V,WT*2-6,3);box(g,'#ffd166',-1.5,-22-V,3,4);}
  if(!horiz&&q.k===1){box(g,'#7fd3ea',-WT+4,-32-V,WT*2-8,22);box(g,'#d5f5ff',-WT+4,-32-V,3,22);box(g,'#fff8ea',-WT+4,-22-V,WT*2-8,3);}}
const KK={hwall:0,hwin:1,hdoor:2},wallArts={};
for(const t in KK)GART[t]=(g,v)=>{g.translate(0,-4);wallDraw(g,{k:KK[t],v,m:3,hh:WH,hv:WH,nd:WH});};
const wallN=(x,y)=>{const o=gObj.get(gk(x,y));return isKit(o)?o:null;};
function wallHeights(o){const h=HWALL.get(gk(o.x,o.y)),R=(i,j)=>ROOMAT.has(gk(o.x+i,o.y+j)),u=wallN(o.x,o.y-1),d=wallN(o.x,o.y+1),l=wallN(o.x-1,o.y),r=wallN(o.x+1,o.y);if(!h||h.a<0.5)return[WH,WH];
  const cut=(l||r)&&(R(0,-1)||(r&&R(1,-1))||(l&&R(-1,-1)));return[cut?WCUT:WH,cut&&!d?WCUT:WH];}
function drawWall(o,a){findHouses();const u=wallN(o.x,o.y-1),d=wallN(o.x,o.y+1),l=wallN(o.x-1,o.y),r=wallN(o.x+1,o.y),m=(r?1:0)|(l?2:0)|(u?4:0)|(d?8:0),k=KK[o.t],[hh,hv]=wallHeights(o),dn=d?wallHeights(d):null,nd=dn?((wallN(o.x-1,o.y+1)||wallN(o.x+1,o.y+1))&&!wallN(o.x,o.y+2)?dn[0]:dn[1]):0,inn=ROOMAT.has(gk(o.x,o.y+1)),open=k===2&&!!doorV.get(o),h=HWALL.get(gk(o.x,o.y)),lit=k===1&&!!h&&!inn&&dayInfo().night>0.25;
  const q={k,v:o.v||0,m,hh,hv,nd,in:inn,open,lit},key=[k,q.v,m,hh,hv,nd,+inn,+open,+lit].join();const A=wallArts[key]||(wallArts[key]=art(72,121,g=>{g.translate(0,-10);wallDraw(g,q);},true));
  const x=(o.x+0.5)*T,y=(o.y+1)*T;cx.globalAlpha=a||(!h&&behind(x,y,60,90)?0.5:1);drawArt(A,x,y+10);cx.globalAlpha=1;}
/* the walls of a house hide you when you walk behind it */
function houseEnts(ents){findHouses();if(VIN)return;for(const h of HOUSES){const w=(h.x1-h.x0+1)*T,x=h.x0*T+w/2,yb=(h.y1+1)*T;if(x+w<camX-80||x-w>camX+W/zoom+80||yb<camY-60||h.y0*T-240>camY+H/zoom)continue;if(h.ro<1)ents.push({y:yb-7,d:()=>{drawRoof(h);doorSigns(h);}});}}

/* ---------- the roof: a height for every pixel, then a covering on top ---------- */
const ROOFS_=[['hip','Four sides'],['long','Long gable'],['front','Front gable'],['round','Round'],['flat','Flat'],['none','No roof']],ROOFM=[['tile','Shingles'],['thatch','Thatch'],['clay','Clay tiles'],['plank','Planks'],['glass','Glass']];
function roofArt(h){if(h.roof)return h.roof;const M=3,ox=h.x0*T-M*PS,oy=h.y0*T-M*PS,w=Math.ceil((h.x1-h.x0+1)*T/PS)+M*2,n=Math.ceil((h.y1-h.y0+1)*T/PS)+M*2,d=new Int16Array(w*n),foot=new Set([...h.walls.map(o=>gk(o.x,o.y)),...h.rooms.map(([x,y])=>gk(x,y))]),sh=ROOFS_[h.rs||0][0],mt=ROOFM[h.rm||0][0];
  for(let y=0;y<n;y++)for(let x=0;x<w;x++){let ok=0;for(const [i,j] of [[-2,-2],[2,-2],[-2,2],[2,2]])if(foot.has(gk(Math.floor((ox+(x+i+0.5)*PS)/T),Math.floor((oy+(y+j+0.5)*PS)/T)))){ok=1;break;}d[y*w+x]=ok?999:0;}
  const at=(x,y)=>x<0||y<0||x>=w||y>=n?0:d[y*w+x],long=sh==='long'||sh==='round';
  if(long)for(let x=0;x<w;x++){for(let y=0;y<n;y++)if(at(x,y))d[y*w+x]=at(x,y-1)+1;for(let y=n-1;y>=0;y--)if(at(x,y))d[y*w+x]=Math.min(at(x,y),at(x,y+1)+1);}
  else if(sh==='front')for(let y=0;y<n;y++){for(let x=0;x<w;x++)if(at(x,y))d[y*w+x]=at(x-1,y)+1;for(let x=w-1;x>=0;x--)if(at(x,y))d[y*w+x]=Math.min(at(x,y),at(x+1,y)+1);}
  else{for(let y=0;y<n;y++)for(let x=0;x<w;x++)if(d[y*w+x])d[y*w+x]=Math.min(at(x-1,y),at(x,y-1),at(x-1,y-1),at(x+1,y-1))+1;for(let y=n-1;y>=0;y--)for(let x=w-1;x>=0;x--)if(d[y*w+x])d[y*w+x]=Math.min(d[y*w+x],Math.min(at(x+1,y),at(x,y+1),at(x+1,y+1),at(x-1,y+1))+1);}
  let top=1;for(const v of d)if(v>top)top=v;const flat=sh==='flat',CAP=flat?5:long||sh==='front'?999:52,zmax=flat?4:Math.min(34,Math.round(Math.min(top,CAP)*(sh==='front'?0.8:0.62))),K=zmax/Math.min(top,CAP),z=v=>{v=Math.min(v,CAP);return Math.round(sh==='round'?zmax*Math.sqrt(Math.max(0,1-(1-v/top)**2)):v*K);},zm=zmax+3;
  const hex=mt==='thatch'?roofMix('#dcb75c',ROOFC[h.rc%ROOFC.length],0.22):mt==='glass'?roofMix('#9adbe0',ROOFC[h.rc%ROOFC.length],0.25):ROOFC[h.rc%ROOFC.length],rgb=k=>shade(hex,k).match(/\d+/g).map(Number),pal={S:[0,0.1,-0.07],N:[-0.4,-0.34,-0.46],W:[-0.13,-0.05,-0.2],E:[-0.28,-0.2,-0.34]},P1={};for(const k in pal)P1[k]=pal[k].map(rgb);
  const line={S:rgb(-0.3),N:rgb(-0.55),W:rgb(-0.4),E:rgb(-0.5)},ridge=rgb(0.34),dark=[43,26,16],trim=[255,243,220],ribs=[238,246,247],wall=shade(WCOL[(h.walls[0].v||0)]||WCOL[0],0).match(/\d+/g).map(Number),wallD=wall.map((c,i)=>Math.round(c*[0.72,0.68,0.76][i]));
  /* the covering: which colour a pixel of a slope gets */
  const skin=(s,x,y,v)=>{const al=s==='S'||s==='N'?x:y;if(mt==='thatch'){const r=((x*7+y*13+x*y)%11);return v%7===0?line[s]:P1[s][r<3?2:r<7?0:1];}if(mt==='clay')return al%4===3?line[s]:v%6===0?P1[s][2]:P1[s][al%4===1?1:0];if(mt==='plank'){const e=Math.floor(v/4);return v%4===0?line[s]:(al+e*11)%19===0?line[s]:P1[s][(e*5)%3];}if(mt==='glass')return v%9===0||al%10===0?0:P1[s][(x+y)%13<2?1:0];const e=Math.floor(v/5);return v%5===0?line[s]:(al+(e%2)*4)%8===0?line[s]:P1[s][(Math.floor((al+(e%2)*4)/8)*7+e*5)%3];};
  const c=makeCanvas(w+2,n+zm+4),g=c.getContext('2d'),im=g.createImageData(w+2,n+zm+4),A=im.data,W2=w+2,set=(x,y,q,a)=>{const i=((y+1)*W2+x+1)*4;A[i]=q[0];A[i+1]=q[1];A[i+2]=q[2];A[i+3]=a||255;};
  for(let x=0;x<w;x++){let last=-1;for(let y=0;y<n;y++){const v=at(x,y);if(!v){last=-1;continue;}const gx=at(x+1,y)-at(x-1,y),gy=at(x,y+1)-at(x,y-1),s=long?(gy>0?'N':gy<0?'S':0):sh==='front'?(gx>0?'W':gx<0?'E':0):Math.abs(gy)>=Math.abs(gx)?(gy>0?'N':gy<0?'S':0):gx>0?'W':'E',r=y-z(v)+zm;
      let q,a=255;if(v>=CAP){q=flat?(mt==='glass'?(x%10===0||y%10===0?ribs:P1.S[(x+y)%13<2?1:0]):skin('S',x,y,y+100)):(v%4===0||(x+Math.floor(y/4)*3)%7===0)?line.S:P1.S[1];if(flat&&mt==='glass'&&q!==ribs)a=70;}
      else if(!s||(!long&&at(x-1,y)<v&&at(x+1,y)<v)||(sh!=='front'&&at(x,y-1)<v&&at(x,y+1)<v))q=mt==='glass'?ribs:ridge;else{q=skin(s,x,y,v);if(mt==='glass'){if(!q)q=ribs;else a=s==='N'?120:80;}}
      if(flat&&v<CAP&&v>1){q=v===CAP-1?ridge:P1[s||'S'][0];a=255;}
      const edge=v<=1||(long&&(!at(x-1,y)||!at(x+1,y)))||(sh==='front'&&!at(x,y-1));if(edge){q=dark;a=255;}else if((v<=3&&s==='S')||(long&&(!at(x-2,y)||!at(x+2,y)))){q=trim;a=255;}
      for(let k=last<0?r:Math.min(r,last+1);k<=r;k++)set(x,k,q,a);last=r;
      if(!at(x,y+1)){const b=y-z(1)+zm;if(b-r>3){/* the triangle over the front wall */for(let k=r+1;k<=b;k++)set(x,k,k<r+4?trim:k===r+4?dark:(k%4===0?wallD:wall));if(Math.abs(x-w/2)<4&&b-r>zmax*0.6)for(let k=b-9;k<b-3;k++)if(k>r+5)set(x,k,Math.abs(x-w/2)<3?[127,211,234]:trim);}set(x,b+1,trim);set(x,b+2,dark);}}}
  /* outline */
  const B=new Uint8ClampedArray(A);for(let y=1;y<n+zm+3;y++)for(let x=1;x<W2-1;x++){const i=(y*W2+x)*4+3;if(B[i])continue;if(B[i-4]||B[i+4]||B[i-W2*4]||B[i+W2*4]){A[i-3]=43;A[i-2]=26;A[i-1]=16;A[i]=255;}}
  g.putImageData(im,0,0);return h.roof={c,x:ox-PS,y:oy-(zm+1)*PS-WH-15,ht:(x,y)=>z(at(Math.floor((x-ox)/PS),Math.floor((y-oy)/PS)))*PS+WH+18};}
function roofMix(a,b,k){const f=s=>[1,3,5].map(i=>parseInt(s.substr(i,2),16)),p=f(a),q=f(b);return'#'+p.map((v,i)=>Math.round(v+(q[i]-v)*k).toString(16).padStart(2,'0')).join('');}
function drawRoof(h){const r=roofArt(h),hid=P.x>r.x-6&&P.x<r.x+r.c.width*PS+6&&P.y<h.y0*T+20&&P.y>h.y0*T-150;cx.globalAlpha=(1-h.ro)*(hid?0.45:1);cx.drawImage(r.c,Math.round(r.x/PS)*PS,Math.round(r.y/PS)*PS,r.c.width*PS,r.c.height*PS);
  /* a chimney where there is a fire */
  if(!h.fires||h.fv!==navV){h.fv=navV;h.fires=HM.deco.filter(o=>(o.t==='ohearth'||o.t==='kstove')&&ROOMAT.get(gk(o.x,o.y))===h);const s=HM.st.stove;if(s&&ROOMAT.get(gk(s[0],s[1]))===h)h.fires.push({x:s[0],y:s[1]});}
  for(const o of h.fires.slice(0,3)){const x=(o.x+0.8)*T,y=(o.y+0.6)*T,q=y-r.ht(x,y)+12;drawArt(iart('chimney',36,48,g=>{box(g,'#7a5a4c',-10,-38,20,38);for(let k=0;k<4;k++)for(let i=0;i<2;i++)box(g,k%2?'#b0735c':'#a0654f',-9+i*10-(k%2?3:0)+(k%2&&!i?3:0),-37+k*9,k%2&&!i?6:9,7);box(g,'#59616e',-13,-44,26,7);}),x,q);if(h.ro<0.5&&Math.random()<0.06)parts.push({x,y:q-42,vx:rnd(-5,5),vy:-20,life:2.2,max:2.2,col:'rgba(170,170,175,0.45)',size:6,grav:-4,smoke:1});}
  cx.globalAlpha=1;}
/* where the doors are, shown on top of the roof: a small lantern board with an arrow to the side the door is on */
const signPic=k=>iart('dsign'+k,30,34,g=>{box(g,'#6b4a2f',-2,-10,4,10);box(g,'#5c3a1a',-12,-31,24,22);box(g,'#c98f5b',-10,-29,20,18);g.save();g.translate(0,-20);g.rotate(k*Math.PI/2);poly(g,'#fff3d6',-3,-6,3,-6,3,1,7,1,0,8,-7,1,-3,1);g.restore();});
function doorSigns(h){if(buildMode||VIN||h.ro>0.5)return;const r=h.roof;for(const o of h.walls){if(o.t!=='hdoor')continue;const f=(i,j)=>{const k=gk(o.x+i,o.y+j);return!ROOMAT.has(k)&&!HWALL.has(k);},k=f(0,1)?0:f(-1,0)?1:f(0,-1)?2:f(1,0)?3:-1;if(k<0)continue;const x=(o.x+0.5)*T,y=(o.y+0.6)*T;if(k===0){/* the front door: a lit lamp on each side of the way in */const n=dayInfo().night;if(n>0.2)for(const s of [-1,1]){cx.globalAlpha=0.8*(1-h.ro);circle(x+s*21,y-30,3,'#ffe9a8');}cx.globalAlpha=1;continue;}
    cx.globalAlpha=1-h.ro;drawArt(signPic(k),x+(k===1?6:k===3?-6:0),y-(r?r.ht(x,y):60)+12-[0,PS][beat(2,1.5)]);cx.globalAlpha=1;}}
/* ---------- choosing a roof: it belongs to the whole house ---------- */
function roofSet(sh,k,v){findHouses();const h=HOUSES.find(q=>q.sh===sh);if(!h)return;for(const w of h.walls){if(k==='rc')w.rc=v;else if(v)w[k]=v;else delete w[k];if(w.rc===undefined)w.rc=h.rc;}houseV=-1;findHouses();SFX.click();save();}
function openRoof(o){findHouses();const h0=HWALL.get(gk(o.x,o.y));if(!h0)return;const sh=h0.sh,go=()=>{findHouses();const h=HOUSES.find(q=>q.sh===sh);if(!h)return closePanel();ROOFSEE={k:sh,t:time+4.5};openPanel('Roof',b=>{
    const wrap=el('div','mkw'),top=el('div','herotop'),opts=el('div','mko'),c=el('canvas','roofpic'),D=window.devicePixelRatio||1,a=roofArt(h).c,w=land()?168:Math.min(300,innerWidth-70),m=130,k=Math.max(1,Math.floor(Math.min(w*D/a.width,m*D/a.height)*1))||1;c.width=a.width;c.height=a.height;c.getContext('2d').drawImage(a,0,0);const f=Math.min(w*D/a.width,m*D/a.height)<1?Math.min(w*D/a.width,m*D/a.height):k;c.style.width=a.width*f/D+'px';c.style.height=a.height*f/D+'px';const bx=el('div','roofbox');if(h.rs===5)bx.appendChild(el('span','','Open to the sky'));else bx.appendChild(c);top.appendChild(bx);wrap.appendChild(top);wrap.appendChild(opts);b.appendChild(wrap);
    const chips=(t,l,cur,set)=>{opts.appendChild(el('div','sh',t));const g=el('div','chips');l.forEach(([v,n])=>{const q=el('button','chip'+(v===cur?' on':''),n);q.onclick=()=>set(v);g.appendChild(q);});opts.appendChild(g);};
    chips('Shape',ROOFS_.map((r,i)=>[i,r[1]]),h.rs,v=>{roofSet(sh,'rs',v);go();});if(h.rs!==5){chips('Made of',ROOFM.map((r,i)=>[i,r[1]]),h.rm,v=>{roofSet(sh,'rm',v);go();});opts.appendChild(el('div','sh','Colour'));const g=el('div','swatches');ROOFC.forEach((v,i)=>{const q=el('button','sw'+(h.rc===i?' on':''));q.style.background=v;q.setAttribute('aria-label','Roof colour '+(i+1));q.onclick=()=>{roofSet(sh,'rc',i);go();};g.appendChild(q);});opts.appendChild(g);}
    roofRow(opts,chips,go);const r=el('div','actions sticky'),d=el('button','btn big','Done');d.style.flex='1';d.onclick=()=>{SFX.click();closePanel();ROOFSEE={k:sh,t:time+4.5};};r.appendChild(d);b.appendChild(r);},go);};go();}
function roofRow(b,chips,again){chips('All roofs on the island',[['on','Open only when I go in'],['near','Open when I come near'],['off','Always off']],roofMode(),v=>{UIP.roof=v;saveUI();SFX.click();again();});}
/* floor under the walls: only the side that faces a room */
function wallFloor(g,x,y){const k=gk(x,y);if(!HWALL.has(k))return false;for(const [i,j] of [[-1,-1],[1,-1],[-1,1],[1,1]]){const n=[[x+i,y],[x,y+j],[x+i,y+j]].find(([a,b])=>ROOMAT.has(gk(a,b))&&gGround.has(gk(a,b)));if(!n)continue;if(!ROOMAT.has(gk(x+i,y))&&!ROOMAT.has(gk(x,y+j))&&!(ROOMAT.has(gk(x+i,y+j))))continue;const o=gGround.get(gk(n[0],n[1]));if(o.t==='pond'||o.t==='soil')continue;
    g.save();g.beginPath();g.rect((x+(i>0?0.5:0))*T,j>0?y*T+22:y*T,T/2,j>0?T-22:22);g.clip();paintGround(g,Object.assign({},o,{x,y}));g.restore();}return true;}
