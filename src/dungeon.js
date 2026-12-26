/* ================= DUNGEON: biomes, rooms and corridors, walls, path finding, scenery and minimap ================= */
/* each stretch of floors is the home of one kind of monster, and looks like it */
const BIOMES={
  moss:{name:'Mossy Hollow',mobs:['slime','slime','slime','bat'],shape:'cave',floor:'#46614a',alt:'#3b5542',top:'#101c17',face:'#4d5a4a',lip:'#6fa35c',acc:'122,226,180',dark:0.52,props:['shroom','rock','fern'],fine:['tuft','tuft','pebble','minishroom','vine'],part:'#a7f3b0',mode:'float'},
  shallows:{name:'Crab Shallows',mobs:['crab','crab','bat','slime'],shape:'cave',floor:'#b8975f',alt:'#a98853',top:'#2b2118',face:'#8a6a42',lip:'#d9b777',acc:'120,220,240',dark:0.38,props:['rock','kelp','driftwood'],fine:['shell','star','pebble','pool','tuft2'],part:'#d5f5ff',mode:'sparkle'},
  works:{name:'Golem Stoneworks',mobs:['golem','golem','bat','crab'],shape:'rooms',floor:'#4d5263',alt:'#434858',top:'#12131c',face:'#5b6076',lip:'#8f96b0',acc:'255,176,84',dark:0.62,props:['pillar','crystal','cart'],fine:['crack','rubble','rail','rune'],part:'#ffb45a',mode:'ember'},
  gardens:{name:'Eel Gardens',mobs:['eel','eel','crab','slime'],shape:'cave',floor:'#24555c',alt:'#1d4a52',top:'#07191e',face:'#2d6a6e',lip:'#59b3a5',acc:'255,143,171',dark:0.58,props:['coraltree','kelp','clam'],fine:['pool','shell','minicoral','star','minicoral'],part:'#bff3ff',mode:'bubble'},
  bloom:{name:'Jelly Bloom',mobs:['jelly','jelly','eel','bat'],shape:'cave',floor:'#3a2656',alt:'#30204a',top:'#0f0719',face:'#51347a',lip:'#a26bd6',acc:'214,130,255',dark:0.64,props:['glowplant','shroomv','glowplant'],fine:['tuftv','minishroomv','tuftv','pool','vine'],part:'#f0a6ff',mode:'float'},
  trench:{name:'Angler Trench',mobs:['angler','angler','golem','jelly'],shape:'cave',floor:'#1f2c3d',alt:'#1a2534',top:'#04070c',face:'#27384c',lip:'#48617c',acc:'255,213,110',dark:0.79,props:['ribs','wreck','rock'],fine:['bone','bone','pebble','crack','plank'],part:'#8fb3d1',mode:'snow'},
  ruins:{name:'Drowned Ruins',mobs:['golem','jelly','angler','eel','bat'],shape:'rooms',floor:'#5b6f78',alt:'#4b5e67',top:'#0b1418',face:'#7c949c',lip:'#d7c27a',acc:'92,240,214',dark:0.62,props:['column','statue','coraltree'],fine:['rune','crack','rubble','pool','star'],part:'#aef7e8',mode:'bubble'},
  hall:{name:"Warden's Hall",shape:'rooms',floor:'#3b2d58',alt:'#33274d',top:'#100a1c',face:'#54407c',lip:'#a07be0',acc:'199,125,255',dark:0.66,props:['column'],fine:['rune','crack','rubble'],part:'#c77dff',mode:'ember'},
  maw:{name:"Serpent's Maw",shape:'cave',floor:'#1d3563',alt:'#192e57',top:'#050b1d',face:'#294b86',lip:'#5fa8e6',acc:'76,201,240',dark:0.68,props:['coraltree'],fine:['pool','minicoral','star','bone'],part:'#90e0ef',mode:'bubble'},
  lair:{name:'The Last Light',shape:'cave',floor:'#182230',alt:'#141d29',top:'#04060a',face:'#213044',lip:'#6b5a2a',acc:'255,209,102',dark:0.83,props:['ribs'],fine:['bone','bone','plank','crack'],part:'#ffd166',mode:'snow'}
};
/* lighter ground and walls than the first drawings: these places have to be readable outdoors */
{const up=(c,k)=>'#'+[1,3,5].map(i=>{const v=parseInt(c.substr(i,2),16);return Math.round(v+(255-v)*k).toString(16).padStart(2,'0');}).join('');
  for(const k in BIOMES){const b=BIOMES[k],n=parseInt(b.floor.slice(1),16),l=((n>>16)*3+(n>>8&255)*6+(n&255))/2550,q=l<0.25?0.2:l<0.36?0.13:0.05;for(const f of ['floor','alt','face','lip'])b[f]=up(b[f],q);b.top=up(b.top,0.05);}}
for(const k in BIOMES)BIOMES[k].id=k;
function themeFor(n){if(n===HALLF)return BIOMES.prac;if(VF(n))return lostTheme(n);const b=bossKind(n);if(b)return BIOMES[{warden:'hall',serpent:'maw',mother:'lair',keeper:'belfry',titan:'temple'}[b]];
  if(n<=2)return BIOMES.moss;if(n<=4)return BIOMES.shallows;if(n<=7)return BIOMES.works;if(n<=9)return BIOMES.gardens;
  return n<16?BIOMES[n<13?'bloom':'trench']:deepTheme(n);}
/* ---------- map ---------- */
const tileFloor=(x,y)=>!!D&&!!D.grid&&x>=0&&y>=0&&x<D.cols&&y<D.rows&&D.grid[y*D.cols+x]===1;
function solidAt(x,y,r){if(!D||!D.walls)return false;const x0=Math.floor((x-r)/T),x1=Math.floor((x+r)/T),y0=Math.floor((y-r)/T),y1=Math.floor((y+r)/T);
  for(let j=y0;j<=y1;j++)for(let i=x0;i<=x1;i++){if(tileFloor(i,j))continue;const nx=clamp(x,i*T,i*T+T),ny=clamp(y,j*T,j*T+T);if(Math.hypot(x-nx,y-ny)<r)return true;}return false;}
function los(a,b){if(!D||!D.walls)return true;const d=Math.hypot(b.x-a.x,b.y-a.y),n=Math.ceil(d/11);for(let i=1;i<n;i++){const k=i/n;if(!tileFloor(Math.floor((a.x+(b.x-a.x)*k)/T),Math.floor((a.y+(b.y-a.y)*k)/T)))return false;}return true;}
function collideWalls(o){if(!D||!D.walls)return;for(let pass=0;pass<2;pass++){const i0=Math.floor((o.x-o.r)/T),i1=Math.floor((o.x+o.r)/T),j0=Math.floor((o.y-o.r)/T),j1=Math.floor((o.y+o.r)/T);
    for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){if(tileFloor(i,j))continue;const nx=clamp(o.x,i*T,i*T+T),ny=clamp(o.y,j*T,j*T+T),dx=o.x-nx,dy=o.y-ny,d=Math.hypot(dx,dy);
      if(d>=o.r)continue;if(d>0.01){o.x=nx+dx/d*o.r;o.y=ny+dy/d*o.r;}else{/* centre is inside the wall: leave by the nearest open side */let best=null,bd=1e9;for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]])if(tileFloor(i+a,j+b)){const ex=a?(a>0?(i+1)*T+o.r:i*T-o.r):o.x,ey=b?(b>0?(j+1)*T+o.r:j*T-o.r):o.y,q=Math.hypot(ex-o.x,ey-o.y);if(q<bd){bd=q;best=[ex,ey];}}if(best){o.x=best[0];o.y=best[1];}}}}}
/* moves in small steps so nothing fast slips through a wall */
function slide(o,dx,dy){const n=Math.max(1,Math.ceil(Math.hypot(dx,dy)/9));for(let i=0;i<n;i++){o.x+=dx/n;o.y+=dy/n;if(o===P)collideRocks(o);collideWalls(o);}}
function bfs(sx,sy){const f=new Int16Array(D.cols*D.rows).fill(-1);if(!tileFloor(sx,sy))return f;const q=[sy*D.cols+sx];f[q[0]]=0;for(let h=0;h<q.length;h++){const c=q[h],x=c%D.cols,y=(c-x)/D.cols;for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]])if(tileFloor(x+a,y+b)){const k=c+a+b*D.cols;if(f[k]<0){f[k]=f[c]+1;q.push(k);}}}return f;}
function genMap(n,R,th){
  const gx=n<3||R()<0.5?3:4,gy=n<3||gx===4||R()<0.5?2:3,cw=14,ch=12;D.cols=gx*cw+3;D.rows=gy*ch+3;D.w=D.cols*T;D.h=D.rows*T;D.grid=new Uint8Array(D.cols*D.rows);D.walls=true;
  const set=(x,y)=>{if(x>0&&y>1&&x<D.cols-1&&y<D.rows-1)D.grid[y*D.cols+x]=1;},cave=th.shape==='cave',rooms=[];
  for(let j=0;j<gy;j++)for(let i=0;i<gx;i++){const w=8+Math.floor(R()*4),h=7+Math.floor(R()*3),x=2+i*cw+Math.floor(R()*(cw-w-1)),y=2+j*ch+Math.floor(R()*(ch-h-1));rooms.push({i,j,x,y,w,h,cx:x+w/2|0,cy:y+h/2|0,links:[]});}
  for(const r of rooms)for(let y=r.y;y<r.y+r.h;y++)for(let x=r.x;x<r.x+r.w;x++){if(cave){const u=(x+0.5-r.x-r.w/2)/(r.w/2),v=(y+0.5-r.y-r.h/2)/(r.h/2);if(u*u+v*v>1.12+R()*0.35)continue;}else if(r.w>6&&r.h>5&&(x===r.x||x===r.x+r.w-1)&&(y===r.y||y===r.y+r.h-1)&&n%2)continue;set(x,y);}
  /* corridors: a random tree joins every room, then one or two loops so there is a choice of way */
  const carve=(a,b)=>{let x=a.cx,y=a.cy;const wide=R()<0.3?4:3,dot=()=>{for(let q=0;q<wide;q++)for(let p=0;p<wide;p++)set(x+p,y+q);};dot();
    if(cave){let g=0;while((x!==b.cx||y!==b.cy)&&g++<400){const dx=Math.sign(b.cx-x),dy=Math.sign(b.cy-y);if(R()<0.24){R()<0.5?x+=R()<0.5?1:-1:y+=R()<0.5?1:-1;x=clamp(x,1,D.cols-5);y=clamp(y,2,D.rows-5);}else if(dx&&(!dy||R()<Math.abs(b.cx-x)/(Math.abs(b.cx-x)+Math.abs(b.cy-y))))x+=dx;else y+=dy;dot();}}
    else{const horiz=a.j===b.j,mid=horiz?Math.round((a.cx+b.cx)/2):Math.round((a.cy+b.cy)/2);const go=(tx,ty)=>{while(x!==tx){x+=Math.sign(tx-x);dot();}while(y!==ty){y+=Math.sign(ty-y);dot();}};if(horiz){go(mid,y);go(mid,b.cy);go(b.cx,b.cy);}else{go(x,mid);go(b.cx,mid);go(b.cx,b.cy);}}
    a.links.push(b);b.links.push(a);};
  const near=r=>rooms.filter(q=>Math.abs(q.i-r.i)+Math.abs(q.j-r.j)===1);
  const inT=[rooms[Math.floor(R()*gy)*gx]];while(inT.length<rooms.length){const e=[];for(const a of inT)for(const b of near(a))if(!inT.includes(b))e.push([a,b]);const [a,b]=e[Math.floor(R()*e.length)];carve(a,b);inT.push(b);}
  for(let k=0;k<1+(n>5?1:0);k++){const a=rooms[Math.floor(R()*rooms.length)],b=near(a).find(q=>!a.links.includes(q));if(b)carve(a,b);}
  const start=inT[0],f=bfs(start.cx,start.cy),dd=r=>f[r.cy*D.cols+r.cx];let end=rooms[0];for(const r of rooms)if(dd(r)>dd(end))end=r;
  D.rooms=rooms;D.start=start;D.end=end;D.fromStart=f;D.exit={x:(start.cx+0.5)*T,y:(start.cy+0.5)*T};D.down={x:(end.cx+0.5)*T,y:(end.cy+0.5)*T};
  D.seen=new Uint8Array(D.cols*D.rows);return{rooms,start,end,f};}
const isOpen=(x,y)=>{const i=Math.floor(x/T),j=Math.floor(y/T);return tileFloor(i,j)&&tileFloor(i-1,j)&&tileFloor(i+1,j)&&tileFloor(i,j-1)&&tileFloor(i,j+1);};
/* how wide each piece of scenery is on the ground: it blocks exactly there */
const PROP_R={rock:25,shroom:25,shroomv:25,fern:22,kelp:22,driftwood:30,pillar:24,column:24,crystal:24,cart:31,coraltree:24,clam:29,glowplant:26,ribs:36,wreck:38,statue:23};
function fillMap(n,R,th){
  const {rooms,start,end,f}=genMap(n,R,th),used=[D.exit,D.down];
  const spot=(r,rad,gap)=>{for(let k=0;k<60;k++){const x=(r.x+0.6+R()*(r.w-1.2))*T,y=(r.y+0.6+R()*(r.h-1.2))*T;if(solidAt(x,y,rad+4))continue;if(used.some(o=>Math.hypot(x-o.x,y-o.y)<(o.r||34)+rad+(gap||40)))continue;return{x,y};}return null;};
  /* solid scenery and ore stand against a wall, with open floor in front and room to pass on every side */
  const edge=(r,rad)=>{for(let k=0;k<70;k++){const i=r.x+Math.floor(R()*r.w),j=r.y+Math.floor(R()*r.h);if(!tileFloor(i,j))continue;const side=[[0,-1],[-1,0],[1,0]].find(([a,b])=>!tileFloor(i+a,j+b));if(!side)continue;const [a,b]=side;let open=true;for(let q=1;q<=4;q++)for(let p=-1;p<=1;p++)if(!tileFloor(i-a*q+(b?p:0),j-b*q+(a?p:0)))open=false;if(!open)continue;
      const x=a?(a<0?i*T+rad:(i+1)*T-rad):(i+0.5)*T,y=b?j*T+rad*0.8:(j+0.5)*T;if(used.some(o=>Math.hypot(x-o.x,y-o.y)<(o.r||34)+rad+80))continue;return{x,y};}return null;};
  for(const r of rooms){const k=r===start?1:1+Math.floor(R()*2);for(let i=0;i<k;i++){const type=th.props[Math.floor(R()*th.props.length)],rad=PROP_R[type]||24,p=edge(r,rad);if(p){const o={x:p.x,y:p.y,r:rad,type,v:Math.floor(R()*3)};D.rocks.push(o);used.push(o);}}}
  const far=rooms.filter(r=>r!==start),leaf=far.filter(r=>r!==end&&r.links.length===1);
  const nodes=(kind,c,hp)=>{for(let i=0;i<c;i++){const p=edge(far[Math.floor(R()*far.length)],18);if(p){const o={x:p.x,y:p.y,r:17,hp,max:hp,kind,hurtT:0,node:1};D.nodes.push(o);used.push(o);}}};
  if(!VF(D.floor)){nodes('coral',2+Math.floor(R()*3),40+n*4);if(n>=6)nodes('pearl',1+Math.floor(R()*3),90+n*5);}
  oreNodes(n,R,(kind,hp,x)=>{const p=edge(far[Math.floor(R()*far.length)],18);if(p){const o=Object.assign({x:p.x,y:p.y,r:17,hp,max:hp,kind,hurtT:0,node:1},x);D.nodes.push(o);used.push(o);}});
  if(leaf.length||R()<0.45){const r=leaf.length?leaf[Math.floor(R()*leaf.length)]:end,p=spot(r,16)||{x:(r.cx+0.5)*T,y:(r.cy+0.5)*T};D.chest={x:p.x,y:p.y,open:false};used.push(D.chest);}
  while(D.rocks.length&&!wayClear([D.down,...(D.chest?[D.chest]:[]),...far.map(r=>({x:(r.cx+0.5)*T,y:(r.cy+0.5)*T}))]))D.rocks.splice(Math.floor(R()*D.rocks.length),1);
  /* monsters live in the other rooms, never close to where you arrive */
  const types=th.mobs||floorMobTypes(n),count=Math.round(Math.min(5+n,14)*(1+0.35*(D.k-1))),sc=mobScale(n);
  /* the first floors: two or three together instead of one by one */
  let pk=0,left=0,lead=null;
  for(let i=0;i<count;i++){if(left>0&&lead){let q=null;for(let t=0;t<24&&!q;t++){const a=R()*6.28,l=44+R()*34,x=lead.x+Math.cos(a)*l,y=lead.y+Math.sin(a)*l;if(!solidAt(x,y,20)&&Math.hypot(x-D.exit.x,y-D.exit.y)>400&&f[Math.floor(y/T)*D.cols+Math.floor(x/T)]>=10&&!used.some(o=>Math.hypot(x-o.x,y-o.y)<(o.r||34)+18)&&!D.mobs.some(o=>Math.hypot(x-o.x,y-o.y)<34))q={x,y};}left--;if(q){const m=makeMob(types[Math.floor(R()*types.length)],q.x,q.y,sc);m.pk=pk;D.mobs.push(m);continue;}}
    let p=null;for(let t=0;t<30&&!p;t++){const q=spot(far[(i+t)%far.length],14,56);if(q&&f[Math.floor(q.y/T)*D.cols+Math.floor(q.x/T)]>=10&&Math.hypot(q.x-D.exit.x,q.y-D.exit.y)>400)p=q;}
    if(p){lead=makeMob(types[Math.floor(R()*types.length)],p.x,p.y,sc);D.mobs.push(lead);if(n<=4||n>5&&R()<0.4){lead.pk=++pk;left=n===1||n>5&&R()<0.4?1:1+Math.floor(R()*2);}}}
  if(!D.mobs.length)D.mobs.push(makeMob(types[0],D.down.x-50,D.down.y,sc));
  D.total=D.mobs.length;D.need=Math.ceil(D.total*0.6);
  P.x=D.exit.x+46;P.y=D.exit.y+6;if(solidAt(P.x,P.y,P.r)){P.x=D.exit.x;P.y=D.exit.y+34;collideWalls(P);}
}
/* can the player walk from the entrance to all of these, around the scenery? */
function wayClear(goals){const g=10,cw=Math.ceil(D.w/g),ch=Math.ceil(D.h/g),v=new Uint8Array(cw*ch),r=P.r;
  for(let y=0;y<ch;y++)for(let x=0;x<cw;x++)if(!tileFloor(Math.floor(x*g/T),Math.floor(y*g/T)))v[y*cw+x]=2;else if(solidAt(x*g,y*g,r))v[y*cw+x]=2;
  for(const o of D.rocks){const q=o.r+r;for(let y=Math.floor((o.y-q)/g);y<=(o.y+q)/g;y++)for(let x=Math.floor((o.x-q)/g);x<=(o.x+q)/g;x++)if(x>=0&&y>=0&&x<cw&&y<ch&&Math.hypot(x*g-o.x,y*g-o.y)<q)v[y*cw+x]=2;}
  const s=Math.round(D.exit.y/g)*cw+Math.round(D.exit.x/g),Q=[s];v[s]=1;for(let h=0;h<Q.length;h++){const c=Q[h];for(const d of [1,-1,cw,-cw])if(!v[c+d]){v[c+d]=1;Q.push(c+d);}}
  return goals.every(p=>{const a=Math.round(p.x/g),b=Math.round(p.y/g);for(let y=-3;y<=3;y++)for(let x=-3;x<=3;x++)if(v[(b+y)*cw+a+x]===1)return true;return false;});}
function floorMobTypes(n){return themeFor(n).mobs||['slime'];}
/* where a monster should walk: straight at you when it sees you, else along the shortest way */
function mobAim(m,d,see,Q){const go=[(Q.x-m.x)/Math.max(1,d),(Q.y-m.y)/Math.max(1,d)];if(!D.walls||(see&&(MOBS[m.t].fly||bodyFits(m,Q,d))))return go;const flow=flowOf(Q),none=see?go:[0,0];
  const i=Math.floor(m.x/T),j=Math.floor(m.y/T);let b=null,bv=flow?flow[j*D.cols+i]:-1;if(bv<0||bv%FAR>34)return none;for(const [a,c] of [[1,0],[-1,0],[0,1],[0,-1]])if(tileFloor(i+a,j+c)){const v=flow[(j+c)*D.cols+i+a];if(v>=0&&v<bv){bv=v;b=[a,c];}}
  if(!b)return none;const gx=(i+b[0]+0.5)*T-m.x,gy=(j+b[1]+0.5)*T-m.y,l=Math.hypot(gx,gy)||1;return[gx/l,gy/l];}
/* seeing you is not enough: is the straight way wide enough for its body, past corners and rocks? */
function bodyFits(m,Q,d){const x=(Q.x-m.x)/Math.max(1,d),y=(Q.y-m.y)/Math.max(1,d),w=m.r*0.9;for(const k of [w,-w])if(!los({x:m.x-y*k,y:m.y+x*k},Q))return false;
  for(const l of [D.rocks,D.nodes])for(const o of l){if(o.deco||o.hp<=0)continue;const u=(o.x-m.x)*x+(o.y-m.y)*y;if(u>0&&u<d-10&&Math.abs((o.y-m.y)*x-(o.x-m.x)*y)<o.r+m.r*0.8)return false;}return true;}
/* steps to someone from every tile. Tiles with a rock on them are only used where there is no way around (counted from FAR up) */
const FAR=1000;
function flowMap(sx,sy){const f=bfs(sx,sy);if(!D.rocks.length&&!D.nodes.length)return f;const bad=new Uint8Array(f.length);for(const l of [D.rocks,D.nodes])for(const o of l){if(o.deco||o.hp<=0)continue;const q=o.r+13;for(let y=Math.floor((o.y-q)/T);y<=(o.y+q)/T;y++)for(let x=Math.floor((o.x-q)/T);x<=(o.x+q)/T;x++)if(tileFloor(x,y)&&Math.hypot((x+0.5)*T-o.x,(y+0.5)*T-o.y)<q)bad[y*D.cols+x]=1;}
  if(!tileFloor(sx,sy))return f;const g=new Int16Array(f.length).fill(-1),q=[sy*D.cols+sx];g[q[0]]=0;for(let h=0;h<q.length;h++){const c=q[h];for(const e of [1,-1,D.cols,-D.cols]){const k=c+e;if(f[k]>=0&&g[k]<0&&!bad[k]){g[k]=g[c]+1;q.push(k);}}}
  for(let k=0;k<f.length;k++)if(g[k]<0&&f[k]>=0)g[k]=FAR+f[k];return g;}
let flowT=0,ambT=3;
function updateDungeonMap(dt){
  if(D.walls){flowT-=dt;if(flowT<=0||!D.flow){flowT=0.25;const i=Math.floor(P.x/T),j=Math.floor(P.y/T);D.flow=flowMap(i,j);for(let y=-5;y<=5;y++)for(let x=-6;x<=6;x++){const a=i+x,b=j+y;if(a>=0&&b>=0&&a<D.cols&&b<D.rows&&x*x+y*y<36&&(tileFloor(a,b)?los(P,{x:(a+0.5)*T,y:(b+0.5)*T}):false))D.seen[b*D.cols+a]=1;}}}
  /* air of the place: spores, bubbles, embers, drips */
  const th=D.th,m=th.mode;if(Math.random()<dt*(m==='sparkle'?5:9)){const x=camX+Math.random()*W/zoom,y=camY+Math.random()*H/zoom;if(!D.walls||tileFloor(Math.floor(x/T),Math.floor(y/T))){const up=m==='snow'?14:m==='ember'?-26:m==='bubble'?-30:-8;parts.push({x,y,vx:rnd(-9,9),vy:up,life:2.6,max:2.6,col:th.part,size:m==='bubble'?rnd(3,6):3,grav:up*0.5,amb:1});}}
  ambT-=dt;if(ambT<=0){ambT=rnd(4,10);if(m==='ember')tone(70,0.7,'sine',0.03,-20);else if(m==='snow')tone(rnd(90,140),1.6,'sine',0.025,-40);else{const f=rnd(900,1500);tone(f,0.07,'sine',0.02,-400);tone(f*0.8,0.09,'sine',0.012,-300,0.16);}}
}
/* ---------- props ---------- */
const PROPS={};
function propArt(type,v,th){const k=type+v+th.id;if(PROPS[k])return PROPS[k];const R=rand(v*977+type.length*131+7);let a;const dp=DEEPPROP[type];if(dp)return PROPS[k]=art(dp[0],dp[1],g=>dp[2](g,v,R));
  if(type==='rock')a=art(66,56,g=>{const c=th.face;ell(g,0,-9,30,11,'rgba(0,0,0,0.0)');poly(g,shade(c,-0.35),-28,-6,-24,-30,-6,-46-v*3,16,-40,28,-18,26,-4,8,0,-14,0);poly(g,c,-22,-12,-19,-30,-5,-43-v*3,10,-34,4,-16,-10,-8);poly(g,shade(c,0.22),-18,-26,-6,-42-v*3,5,-36,-4,-28);if(th.id==='moss'){ell(g,-4,-41,15,5,'#6fa35c');ell(g,-14,-34,6,4,'#5b8f4c');}});
  else if(type==='shroom'||type==='shroomv')a=art(78,92,g=>{const c=type==='shroom'?['#2ec4b6','#3bd6a0','#48bfe3'][v]:['#c77dff','#f15bb5','#8f6bff'][v];mushroomArt(g,78,34,c,'#eafff8',true);g.save();g.translate(-22,0);mushroomArt(g,32,13,c,'#eafff8',true);g.restore();});
  else if(type==='fern')a=art(74,56,g=>{for(let i=0;i<9;i++){const t=-1.35+i*0.34,L=30+R()*16;for(let q=0;q<9;q++){const u=q/8,x=Math.sin(t)*L*u,y=-Math.cos(t)*L*u*1.05-2+u*u*14;ell(g,x,y,4.8*(1-u*0.6),3.2,i%2?'#4f9a56':'#69b868');}}});
  else if(type==='kelp')a=art(60,86,g=>{for(let i=0;i<4;i++){const x=-18+i*12,L=52+R()*28;let px=x,py=0;for(let q=1;q<=8;q++){const nx=x+Math.sin(q*0.9+i)*6,ny=-L*q/8;strk(g,i%2?'#3f8f5f':'#57ad6b',6-q*0.35,px,py,nx,ny);ell(g,nx+(q%2?6:-6),ny,5.5,2.6,i%2?'#57ad6b':'#79cc85');px=nx;py=ny;}}});
  else if(type==='driftwood')a=art(84,48,g=>{strk(g,'#6d4f33',15,-32,-10,8,-16,30,-26);strk(g,'#a1784d',9,-32,-13,8,-19,29,-28);strk(g,'#6d4f33',7,2,-18,10,-40);strk(g,'#a1784d',4,2,-19,9,-39);ell(g,-34,-11,5,7,'#d3aa78');});
  else if(type==='pillar'||type==='column')a=art(56,104,g=>{const c=type==='pillar'?'#7a8099':th.id==='hall'?'#7a5fb0':'#a9c0c4',h=v===2?46:88;box(g,shade(c,-0.35),-24,-14,48,14);box(g,shade(c,-0.1),-22,-15,44,7);box(g,shade(c,-0.25),-16,-h,32,h-14);box(g,c,-15,-h,12,h-14);box(g,shade(c,0.25),-12,-h,4,h-14);for(let y=-h+14;y<-16;y+=18)box(g,shade(c,-0.45),-16,y,32,2);if(v===2)poly(g,shade(c,0.1),-16,-h,-8,-h-12,0,-h-3,8,-h-9,16,-h);else{box(g,shade(c,-0.3),-22,-h-10,44,12);box(g,shade(c,0.2),-22,-h-12,44,6);}if(type==='column'&&v<2)strk(g,'#4f9a7a',4,-14,-h+4,-6,-h+22,-12,-h+38);});
  else if(type==='crystal')a=art(66,76,g=>{const s=(x,w,h,t,c)=>{g.save();g.translate(x,0);g.rotate(t);poly(g,c,-w,0,-w,-h*0.7,0,-h,w,-h*0.7,w,0);poly(g,shade('#ffb454',0.5),-w,0,-w,-h*0.7,0,-h,-w*0.2,-h*0.6,-w*0.2,0);g.restore();};s(-12,8,42,-0.4,'#d97a26');s(13,8,46,0.36,'#d97a26');s(0,11,68-v*8,0,'#f79a3c');});
  else if(type==='cart')a=art(74,56,g=>{poly(g,'#4a3a2f',-30,-40,30,-40,24,-10,-24,-10);poly(g,'#6e5644',-28,-38,28,-38,25,-26,-25,-26);box(g,'#adb5bd',-31,-42,62,5);for(let i=0;i<7;i++)ell(g,-22+i*7.4,-43-R()*5,6,6,i%2?'#f79a3c':'#7a8099');for(const x of [-15,15]){ell(g,x,-7,8,8,'#2b2b33');ell(g,x,-7,3,3,'#adb5bd');}});
  else if(type==='coraltree')a=art(80,88,g=>{const c=['#ff6f91','#ff9e5e','#b388eb'][v];const br=(x,y,t,L,w)=>{const nx=x+Math.sin(t)*L,ny=y-Math.cos(t)*L;strk(g,shade(c,-0.25),w+2,x,y,nx,ny);strk(g,c,w,x-1,y-1,nx-1,ny-1);if(L>9){br(nx,ny,t-0.5-R()*0.25,L*0.7,w*0.72);br(nx,ny,t+0.45+R()*0.25,L*0.7,w*0.72);}else ell(g,nx,ny,3.4,3.4,shade(c,0.45));};br(0,0,0,26,11);});
  else if(type==='clam')a=art(70,50,g=>{g.fillStyle='#8e6ea8';g.beginPath();g.ellipse(0,-12,31,12,0,0,7);g.fill();g.fillStyle='#d8bfe8';g.beginPath();g.ellipse(0,-15,31,30,0,Math.PI,0);g.fill();for(let i=-2;i<=2;i++)strk(g,'#a98bc4',2.5,i*5,-15,i*12,-40+Math.abs(i)*5);ell(g,0,-13,24,6,'#4b2f5e');ell(g,0,-15,7,7,'#fff6ff');});
  else if(type==='glowplant')a=art(70,84,g=>{for(let i=0;i<5;i++){const x=-22+i*11,h=34+R()*36,c=['#f15bb5','#9b5de5','#00d5ff'][(i+v)%3];strk(g,'#5a3f8a',4,x*0.4,0,x*0.8,-h*0.5,x,-h);ell(g,x,-h-2,8,9,c);ell(g,x-2,-h-5,3,3,'#ffffff');}});
  else if(type==='ribs')a=art(92,70,g=>{strk(g,'#b9b39e',7,-40,-8,40,-8);for(let i=0;i<5;i++){const x=-32+i*16,h=30+Math.sin(i/4*Math.PI)*26;g.strokeStyle='#8f8a78';g.lineWidth=7;g.beginPath();g.moveTo(x,-6);g.quadraticCurveTo(x-10,-h*0.8,x+8,-h);g.stroke();g.strokeStyle='#ddd7c2';g.lineWidth=4;g.stroke();}});
  else if(type==='wreck')a=art(96,78,g=>{poly(g,'#3c2a20',-42,0,-46,-34,-10,-26,38,-46,44,0);for(let i=0;i<4;i++)strk(g,i%2?'#6b4a35':'#7d583f',6,-41+i,-6-i*8,40-i,-7-i*11);strk(g,'#4d3526',7,2,-28,12,-74);strk(g,'#4d3526',5,-6,-58,28,-62);poly(g,'#8795a3',10,-60,26,-61,24,-38,14,-46);});
  else a=art(58,96,g=>{const c='#8fa9ad';box(g,shade(c,-0.35),-24,-18,48,18);box(g,c,-22,-20,44,6);poly(g,shade(c,-0.1),-15,-20,-12,-58,12,-58,15,-20);poly(g,shade(c,0.2),-13,-22,-10,-56,-3,-56,-4,-22);ell(g,0,-68,12,13,c);ell(g,-3,-71,6,7,shade(c,0.25));strk(g,c,7,13,-50,22,-70);strk(g,'#d7c27a',3,23,-34,23,-90);poly(g,'#d7c27a',17,-88,23,-95,29,-88);box(g,'#5cf0d6',-6,-70,4,3);box(g,'#5cf0d6',3,-70,4,3);});
  return PROPS[k]=a;}
const LIT={shroom:['122,226,200',88],shroomv:['214,130,255',88],crystal:['255,170,80',92],glowplant:['230,130,255',84],statue:['92,240,214',74],clam:['240,200,255',56]};
/* ---------- floor painting ---------- */
function speck(g,R,x,y,w,h,n,cols){for(let i=0;i<n;i++){g.fillStyle=cols[Math.floor(R()*cols.length)];const s=R()<0.7?3:6;g.fillRect(x+R()*(w-s),y+R()*(h-3),s,3);}}
function paintFloorTile(g,R,th,x,y,i,j){const c=(i+j)%2?th.floor:th.alt;
  if(['works','hall','bells','belfry'].includes(th.id)){g.fillStyle=shade(th.alt,-0.35);g.fillRect(x,y,T,T);g.fillStyle=shade(c,R()*0.12-0.05);g.fillRect(x+1.5,y+1.5,T-3,T-3);g.fillStyle=shade(c,0.16);g.fillRect(x+1.5,y+1.5,T-3,3);g.fillStyle=shade(c,-0.2);g.fillRect(x+1.5,y+T-4.5,T-3,3);speck(g,R,x+3,y+4,T-6,T-8,3,[shade(c,-0.15),shade(c,0.1)]);}
  else if(th.id==='ruins'){g.fillStyle='#39484f';g.fillRect(x,y,T,T);for(let a=0;a<2;a++)for(let b=0;b<2;b++){const q=(a+b+i+j)%2?th.floor:th.alt;g.fillStyle=shade(q,R()*0.1-0.04);g.fillRect(x+a*20+1,y+b*20+1,18,18);g.fillStyle='rgba(255,255,255,0.1)';g.fillRect(x+a*20+1,y+b*20+1,18,3);}if((i*3+j*5)%11===0){g.fillStyle='#d7c27a';g.fillRect(x+14,y+17,12,6);g.fillRect(x+17,y+14,6,12);}}
  else{g.fillStyle=th.floor;g.fillRect(x,y,T+1,T+1);for(let k=0;k<4;k++){g.fillStyle=R()<0.5?th.alt:shade(th.floor,0.06);g.beginPath();g.ellipse(x+R()*T,y+R()*T,7+R()*10,4+R()*6,R()*3,0,7);g.fill();}
    speck(g,R,x,y,T,T,th.id==='shallows'?14:8,[shade(th.floor,0.14),shade(th.floor,-0.16),shade(th.alt,-0.12)]);}}
function paintFine(g,R,th,type,x,y){const q=(c,a,b,w,h)=>{g.fillStyle=c;g.fillRect(x+a,y+b,w,h);};
  if(type==='tuft'||type==='tuft2'||type==='tuftv'){const c=type==='tuft'?['#6fbf5a','#4f9a4a','#8fd672']:type==='tuft2'?['#8ea65a','#6f8a45','#b0c46d']:['#9b5de5','#7a3fc0','#d38bff'];for(let i=0;i<7;i++)strk(g,c[i%3],3,x+i*4-12,y+2,x+i*4-12+R()*6-3,y-9-R()*9);}
  else if(type==='pebble'||type==='rubble'){for(let i=0;i<(type==='rubble'?7:3);i++){const a=x+R()*30-15,b=y+R()*14-7,r=2.5+R()*4;ell(g,a,b+1.5,r,r*0.7,'rgba(0,0,0,0.35)');ell(g,a,b,r,r*0.75,shade(th.face,R()*0.3));}}
  else if(type==='minishroom'||type==='minishroomv'){const c=type==='minishroom'?'#2ec4b6':'#f15bb5';for(let i=0;i<3;i++){const a=x+i*9-9,h=7+R()*7;strk(g,'#dff5ee',3,a,y,a,y-h);ell(g,a,y-h,5.5,3.6,c);ell(g,a-1.5,y-h-1,1.6,1.2,'#ffffff');}}
  else if(type==='shell'){ell(g,x,y,6,5,'#f7d6c4');for(let i=-1;i<=1;i++)strk(g,'#d59a86',1.6,x,y+4,x+i*4,y-4);}
  else if(type==='star'){const c=['#ff8a5c','#ffd166','#e76f9b'][Math.floor(R()*3)];for(let k=0;k<5;k++){const a=k*1.257-1.57;strk(g,c,4.5,x,y,x+Math.cos(a)*8,y+Math.sin(a)*7);}ell(g,x,y,2.4,2.4,'#fff3d6');}
  else if(type==='pool'){const rx=22+R()*18,ry=12+R()*8;ell(g,x,y+2,rx+4,ry+4,shade(th.floor,-0.28));ell(g,x,y,rx,ry,th.id==='bloom'?'#5b3bb0':'#2f8fb0');ell(g,x-2,y-2,rx*0.78,ry*0.7,th.id==='bloom'?'#7a5ae0':'#55b9d6');ell(g,x-rx*0.3,y-ry*0.35,rx*0.28,2.4,'rgba(255,255,255,0.75)');}
  else if(type==='crack')strk(g,shade(th.alt,-0.45),2.4,x-16,y-8,x-6,y-2,x-3,y+7,x+8,y+4,x+16,y+11);
  else if(type==='rail'){strk(g,'#6b4a35',5,x-18,y-10,x-18,y+14);strk(g,'#6b4a35',5,x-3,y-10,x-3,y+14);strk(g,'#6b4a35',5,x+12,y-10,x+12,y+14);strk(g,'#9aa3b8',3,x-26,y-5,x+22,y-5);strk(g,'#9aa3b8',3,x-26,y+9,x+22,y+9);}
  else if(type==='rune'){g.strokeStyle=`rgba(${th.acc},0.75)`;g.lineWidth=3;g.beginPath();g.arc(x,y,12,0,7);g.stroke();g.beginPath();g.moveTo(x,y-8);g.lineTo(x+6,y+5);g.lineTo(x-7,y-1);g.lineTo(x+7,y-1);g.lineTo(x-6,y+5);g.closePath();g.stroke();}
  else if(type==='minicoral'){const c=['#ff8fab','#ff9e5e','#ffd166','#c39bff'][Math.floor(R()*4)];for(const [a,b] of [[-8,-11],[0,-16],[8,-10],[-3,-7],[5,-14]])strk(g,c,3.6,x,y,x+a,y+b);}
  else if(type==='bone'){g.save();g.translate(x,y);g.rotate(R()*3);strk(g,'#cfc8b2',4,-10,0,10,0);for(const [a,b] of [[-11,-3],[-11,3],[11,-3],[11,3]])ell(g,a,b,3.4,3.2,'#ddd7c2');g.restore();}
  else if(type==='plank'){g.save();g.translate(x,y);g.rotate(R()-0.5);q;g.fillStyle='#4d3526';g.fillRect(-20,-5,40,10);g.fillStyle='#6b4a35';g.fillRect(-20,-5,40,4);g.fillStyle='#2b1d14';g.fillRect(-16,-1,3,3);g.fillRect(13,-1,3,3);g.restore();}
  else if(type==='vine'){for(let i=0;i<4;i++)ell(g,x+i*7-10,y+Math.sin(i*2)*4,4,3,i%2?shade(th.lip,0):shade(th.lip,-0.25));}}
function buildFloorBG(D0,R){
  const th=D.th,c=makeCanvas(D.w+M*2,D.h+M*2),g=c.getContext('2d');g.translate(M,M);g.lineCap='round';g.lineJoin='round';g.fillStyle=th.top;g.fillRect(-M,-M,D.w+M*2,D.h+M*2);D.lights=[];
  for(let i=0;i<D.cols*D.rows/2;i++){const x=R()*D.w,y=R()*D.h;g.fillStyle=R()<0.5?shade(th.top,0.05):shade(th.top,0.09);g.beginPath();g.ellipse(x,y,8+R()*16,5+R()*8,0,0,7);g.fill();}
  const F=(i,j)=>tileFloor(i,j);
  for(let j=0;j<D.rows;j++)for(let i=0;i<D.cols;i++)if(F(i,j))if(D.hall)hallPlank(g,R,i,j);else paintFloorTile(g,R,th,i*T,j*T,i,j);
  if(D.boss){const ax=D.w*0.62,ay=D.h/2;g.strokeStyle=`rgba(${th.acc},0.35)`;for(const [r,w] of [[82,3],[140,5],[205,3]]){g.lineWidth=w;g.beginPath();g.arc(ax,ay,r,0,7);g.stroke();}for(let i=0;i<16;i++){const a=i/16*6.283;g.save();g.translate(ax+Math.cos(a)*172,ay+Math.sin(a)*172);g.rotate(a);g.strokeStyle=`rgba(${th.acc},0.5)`;g.lineWidth=3;g.beginPath();g.moveTo(-8,-8);g.lineTo(8,0);g.lineTo(-8,8);g.moveTo(-3,0);g.arc(-3,0,3,0,7);g.stroke();g.restore();}}
  /* small scenery */
  const tiles=[];for(let j=0;j<D.rows;j++)for(let i=0;i<D.cols;i++)if(F(i,j))tiles.push([i,j]);
  for(const [i,j] of tiles)if(R()<0.13)paintFine(g,R,th,th.fine[Math.floor(R()*th.fine.length)],i*T+8+R()*24,j*T+14+R()*18);
  /* walls: soft shadow on the floor, stone face above floors, bright lip */
  for(const [i,j] of tiles){const x=i*T,y=j*T;
    const sh=(x0,y0,x1,y1,rx,ry,rw,rh,a)=>{const q=g.createLinearGradient(x0,y0,x1,y1);q.addColorStop(0,`rgba(0,0,0,${a})`);q.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=q;g.fillRect(rx,ry,rw,rh);};
    if(!F(i,j-1))sh(0,y,0,y+24,x,y,T,24,0.5);if(!F(i-1,j))sh(x,0,x+13,0,x,y,13,T,0.38);if(!F(i+1,j))sh(x+T,0,x+T-13,0,x+T-13,y,13,T,0.38);}
  const cave=th.shape==='cave';
  for(let j=0;j<D.rows;j++)for(let i=0;i<D.cols;i++){if(F(i,j))continue;const x=i*T,y=j*T,S0=F(i,j+1),N=F(i,j-1),Wt=F(i-1,j),E=F(i+1,j);
    if(S0){/* wall face */const h=T+8,y0=y-8;g.fillStyle=shade(th.face,-0.2);g.fillRect(x,y0,T+1,h);
      if(cave)for(let k=0;k<6;k++){const a=x+R()*T,b=y0+8+R()*(h-12);g.fillStyle=shade(th.face,R()*0.24-0.12);g.beginPath();g.ellipse(a,b,7+R()*7,5+R()*6,0,0,7);g.fill();g.fillStyle='rgba(255,255,255,0.1)';g.fillRect(a-4,b-5,6,3);}
      else for(let r=0;r<4;r++)for(let q=0;q<3;q++){const w=T/2,a=x+q*w-(r%2?w/2:0),b=y0+r*12;const xa=Math.max(x,a+1),xb=Math.min(x+T,a+w-1);if(xb<=xa)continue;g.fillStyle=shade(th.face,R()*0.16-0.06);g.fillRect(xa,b+1,xb-xa,10);g.fillStyle='rgba(255,255,255,0.12)';g.fillRect(xa,b+1,xb-xa,3);}
      g.fillStyle='rgba(0,0,0,0.3)';g.fillRect(x,y+T-6,T+1,6);g.fillStyle=th.lip;for(let k=0;k<T;k+=6)g.fillRect(x+k,y0-3,7,4+(cave?Math.floor(R()*3)*3:2));g.fillStyle=shade(th.top,0.02);
      if(cave&&R()<0.3){for(let k=0;k<3;k++){const a=x+6+k*12,L=8+R()*20;strk(g,shade(th.lip,-0.25),3,a,y0,a+R()*4-2,y0+L);ell(g,a,y0+L,3,3,th.lip);}}
      if(R()<(D.boss?0.2:0.085)&&!D.lights.some(l=>Math.hypot(l.x-x,l.y-y)<170)){/* wall lamp */const a=x+T/2,b=y+14;box(g,'#2b1d14',a-3,b-2,6,16);ell(g,a,b-6,8,8,`rgb(${th.acc})`);ell(g,a-1,b-8,4,4,'#ffffff');D.lights.push({x:a,y:b,r:135,rgb:th.acc,wall:1});}}
    g.fillStyle=shade(th.lip,-0.35);if(N)g.fillRect(x-1,y,T+2,4);if(Wt)g.fillRect(x,y-8,4,T+(S0?0:8));if(E)g.fillRect(x+T-4,y-8,4,T+(S0?0:8));}
  for(const o of D.rocks){const L=LIT[o.type];if(L)D.lights.push({x:o.x,y:o.y-30,r:L[1]*1.35,rgb:L[0]});}
  return pixelate(c);
}
function drawProp(o){const a=propArt(o.type||'rock',o.v||0,D.th);shadow(o.x+3,o.y+o.r*0.55,o.r*1.15,o.r*0.42);drawArt(a,o.x,o.y+o.r*0.75);}
/* the arena for bosses keeps its old size, framed with walls and scenery */
function bossArena(R){D.cols=26;D.rows=15;D.grid=new Uint8Array(26*15);for(let y=1;y<14;y++)for(let x=(y<2||y>12)?1:0;x<26;x++)D.grid[y*26+x]=(x===0||x===25)?0:1;D.walls=false;
  for(const x of [2.4,7.6,13,18.4,23.6])D.rocks.push({x:x*T,y:0.95*T,r:1,deco:1,type:D.th.props[0],v:Math.floor(R()*3)});}
/* ---------- minimap ---------- */
let mapCv=null,mapT=0;
function drawMinimap(){MAPR.w=0;if(scene!=='dungeon'||!D||!D.walls||(!UIP.map&&!ARR))return;const s=land()?1.75:Math.min(1.9,W*0.24/D.cols),w=D.cols*s,h=D.rows*s,q=layAt('map'),x=q?clamp(q.x,6,W-w-6):land()?W-topW()-w-8:W-w-12,y=q?clamp(q.y,6,H-h-6):land()?10:58;Object.assign(MAPR,{x,y,w,h});
  if(!mapCv||mapCv.D!==D){mapCv=makeCanvas(D.cols,D.rows);mapCv.D=D;mapT=0;}
  if(time>mapT){mapT=time+0.3;const g=mapCv.getContext('2d');g.clearRect(0,0,D.cols,D.rows);for(let j=0;j<D.rows;j++)for(let i=0;i<D.cols;i++)if(D.seen[j*D.cols+i]){g.fillStyle=`rgba(${D.th.acc},0.62)`;g.fillRect(i,j,1,1);}}
  cx.save();rrg(cx,x-5,y-5,w+10,h+10,8);if(!land())cx.globalAlpha=0.8;cx.fillStyle='rgba(10,8,20,0.55)';cx.fill();cx.strokeStyle='rgba(201,143,79,0.8)';cx.lineWidth=2;cx.stroke();cx.imageSmoothingEnabled=false;cx.drawImage(mapCv,x,y,w,h);
  const scout=withCls('ranger'),dot=(p,c,r,far)=>{const i=Math.floor(p.x/T),j=Math.floor(p.y/T);if(p!==P&&!far&&!D.seen[j*D.cols+i])return;circle(x+p.x/T*s,y+p.y/T*s,r,c);};
  dot(D.exit,'#4cc9f0',3);dot(D.down,D.cleared?'#ff9ef5':capeOn('ranger')&&(D.kc||0)*2>=D.need?'#ffd166':'#7a5a96',capeOn('ranger')&&(D.kc||0)*2>=D.need?5:3.5);if(D.chest&&!D.chest.open)dot(D.chest,'#ffd166',2.5);for(const m of D.mobs)if(m.hp>0&&(scout&&m.rk||!hid(m)&&(m.aggro||los(P,m)&&dist(P,m)<260)))dot(m,m.rk?RNK[m.rk].col:'#ff5d73',m.rk?3.4:2,scout&&m.rk);if(CO.run)for(const o of mates())circle(x+o.x/T*s,y+o.y/T*s,2.6,'#ffe066');dot(P,'#ffffff',2.8);for(const p of livePings())if(Math.sin(time*10)>-0.5)circle(x+p.x/T*s,y+p.y/T*s,3.6,'#ff5d73');cx.restore();
  }
