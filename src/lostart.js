/* ================= LOST ISLE: pictures for the second island and Fire Mountain =================
   Drawn on the same pads as the bosses (bossPad in bosses.js): one pixel there is one pixel of the game, light from the upper
   left, never more than 12 colours. All of them take the foot of the thing as x, y. */
const LINK='#1b1033';
const LPAL={
  wood:[LINK,'#7a3b2a','#b96a35','#eeb062'],dark:[LINK,'#4a2440','#7a3b2a','#b96a35'],hull:['#1a2352','#17607f','#22a2a6','#8ee6c0'],
  sail:['#5c3350','#d8a679','#f7e2b0','#fff6d8'],red:['#5c1238','#b4233f','#ef5340','#ff9c62'],sea:['#1b4f8a','#2f8fd0','#6fd0ea','#d9fbf0'],
  rock:[LINK,'#46305e','#76506e','#c08a72'],lava:['#6b1030','#d8321f','#ff8a1f','#ffe26a'],moss:['#173a3a','#2c7a4a','#5fb84c','#c4e86a']};
/* the boat has so many parts that they share colours */
const BPAL={
  wood:[TIDE_ART.ink,TIDE_ART.harbor.timberDark,TIDE_ART.harbor.timberMid,TIDE_ART.harbor.timberLight],
  dark:[TIDE_ART.ink,TIDE_ART.harbor.deep,TIDE_ART.harbor.shadow,TIDE_ART.harbor.iron],
  hull:[TIDE_ART.ink,TIDE_ART.harbor.hullDark,TIDE_ART.harbor.hull,TIDE_ART.harbor.hullLight],
  sail:[TIDE_ART.ink,TIDE_ART.harbor.sailShade,TIDE_ART.harbor.sail,TIDE_ART.harbor.sailLight],
  red:[TIDE_ART.ink,TIDE_ART.harbor.coralDark,TIDE_ART.harbor.coral,TIDE_ART.harbor.coralLight],
  sea:[TIDE_ART.harbor.waterDark,TIDE_ART.harbor.water,TIDE_ART.harbor.waterLight,TIDE_ART.harbor.foam]
};
const beatOf=(t,n,fps)=>Math.floor(t*fps)%n;

/* ---------- Teo's sailing boat. x, y: the water line under its middle ---------- */
function boatDraw(fixed,f){const B=bossPad(64,72,32,62,0.86);
  if(fixed){
    /* mast, boom and two sails full of wind */
    B.poly('wood',[[-3,-52],[-1,-52],[-1,-8],[-3,-8]],{edge:1,dark:1});
    const w=[0,0.8,1.4,0.8][f];
    B.poly('sail',[[0,-50],[4+w,-41],[11+w,-30],[20+w,-17],[0,-14]],{edge:1,dark:2});B.poly('red',[[0.6,-33],[9.6+w,-32],[13+w,-27],[0.6,-27]],{lv:2,edge:1,dark:1,bare:1,cast:0});
    for(const [a,b] of [[-44,3],[-22,14]])B.line('sail',1,[[1,b>9?-21:-42],[b+w,b>9?-20:-41]],1);
    B.poly('sail',[[-5,-46],[-5,-14],[-18-w*0.5,-13],[-13-w,-26]],{edge:1,dark:2});B.line('sail',1,[[-7,-34],[-8,-16]],1);
    B.poly('wood',[[-4,-14],[21,-15],[21,-13],[-4,-12]],{edge:1,dark:1});
    B.poly('red',f%2?[[-1,-58],[-1,-53],[-11,-55]]:[[-1,-58],[-1,-53],[-7,-54],[-11,-57]],{edge:1,dark:1});B.line('wood',2,[[-2,-58],[-2,-52]]);
  }else{
    /* a splintered stump, the rest of the mast in the boat, a rag of the sail */
    B.poly('wood',[[-4,-24],[-2.4,-20],[-1.4,-26],[0,-19],[0.4,-8],[-4,-8]],{edge:1,dark:1});
    B.poly('sail',[[-2,-13],[8,-20],[17,-16],[21,-7],[16,-3],[13,-8],[9,-3],[4,-8],[-1,-6]],{edge:1,dark:2});B.line('sail',1,[[5,-15],[12,-10],[17,-10]],1);
    B.poly('wood',[[2,-9],[23,-23],[25,-21],[4,-7]],{edge:1,dark:1});
  }
  /* the hull: bow to the left */
  B.poly('dark',[[-22,-13],[21,-12],[19,-7],[-18,-7]],{lv:1,edge:1,dark:1});B.poly('wood',[[5,-12],[11,-12],[11,-8],[5,-8]],{edge:1,dark:1});
  B.poly('hull',[[-27,-15],[-20,-10],[-8,-8],[10,-8],[22,-12],[20,-3],[16,2],[-13,2],[-20,-3]],{edge:1,dark:2});
  B.line('sail',2,[[-24,-11],[-19,-8],[-8,-6],[10,-6],[21,-10]],1);B.line('hull',1,[[-20,-4],[-8,-2],[10,-2],[19,-5]],1);
  B.line('wood',3,[[-27,-16],[-20,-11],[-8,-9],[10,-9],[22,-13]]);B.line('wood',0,[[-27,-17],[-20,-12],[-8,-10],[10,-10],[22,-14]]);
  if(fixed){B.poly('wood',[[-1,-5],[8,-5],[8,1],[-1,1]],{edge:1,dark:1,cast:0});B.line('wood',1,[[0,-2],[7,-2]],1);for(const [x,y] of [[0,-4],[6,-4],[0,0],[6,0]])B.dot('wood',0,x,y,1);
    B.map(['.0000.','0rrrr0','0rssr0','0rssr0','0rrrr0','.0000.'],{0:['wood',0],r:['red',2],s:['sail',3]},-18,-8);}
  else{B.poly('dark',[[-6,-6],[-2,-7],[1,-5],[5,-7],[8,-3],[6,1],[9,3],[-7,3],[-4,-1]],{lv:0,flat:1,cast:0,bare:1});for(const p of [[[-6,-6],[-3,-4]],[[5,-7],[4,-4]],[[8,-3],[5,-2]]])B.line('wood',3,p,1);B.line('wood',2,[[-4,-3],[4,-1]],1);B.line('hull',0,[[12,-8],[14,-4],[12,0]],1);B.line('hull',0,[[-14,-8],[-12,-5],[-15,-2]],1);}
  /* the water it lies in */
  for(const [x,n,k] of [[-24,9,0],[-10,12,1],[5,10,2],[17,9,3]]){const o=[0,1,2,1][(f+k)%4];B.line('sea',2,[[x+o,3],[x+n+o,3]]);B.line('sea',3,[[x+2+o,2],[x+n-3+o,2]]);}B.line('sea',1,[[-15,4],[17,4]]);B.line('sea',2,[[-8+f,5],[4+f,5]]);
  return B.done(BPAL);}
function drawBoat(x,y,fixed){const f=beat(4,3),phase=(x*0.013+y*0.017)+(fixed?0.9:0),swell=Math.sin(time*1.55+phase)+0.32*Math.sin(time*2.2+phase*1.7),bob=swell*2.5,roll=Math.sin(time*0.92+phase)*0.045;cx.save();cx.translate(x,y+bob);cx.rotate(roll);putBoss0(tpic('boat'+(fixed?1:0)+f,()=>boatDraw(fixed?1:0,f)),0,[0,PS,2*PS,PS][beat(4,1.6)]);cx.restore();}

/* ---------- the way into Fire Mountain: a giant face cut into the rock, and its mouth is the door ---------- */
function peakDraw(f){const B=bossPad(100,78,50,70,0.88);
  /* the shoulders of the mountain */
  B.poly('rock',[[-42,4],[-39,-12],[-31,-20],[-28,-34],[-20,-44],[-16,-56],[-6,-60],[5,-59],[14,-55],[20,-42],[28,-35],[32,-21],[40,-13],[43,4]],{lv:1,edge:2,dark:3});
  B.poly('rock',[[-41,4],[-37,-9],[-30,-13],[-24,4]],{edge:1,dark:3});B.poly('rock',[[25,4],[29,-14],[36,-10],[42,4]],{edge:1,dark:3});
  /* two veins of lava run down behind the face */
  for(const p of [[[-19,-44,1.6],[-25,-33,1.7],[-24,-25,1.5],[-32,-16,1.8],[-32,-8,1.4]],[[20,-41,1.5],[25,-31,1.7],[24,-24,1.5],[33,-14,1.8]]])B.tube('lava',p,{lv:1,cast:0});
  for(const p of [[[-19,-44],[-25,-33],[-24,-25],[-32,-16]],[[20,-41],[25,-31],[24,-24],[33,-14]]]){B.line('lava',2,p,1);const i=f%3,a=p[i],b=p[i+1];B.line('lava',3,[a,[(a[0]+b[0])/2,(a[1]+b[1])/2]],1);}
  /* the head: crown, brow, cheeks */
  for(const [a,h] of [[-15,7],[15,7],[-8,10],[8,10],[0,13]])B.poly('rock',[[a-3.4,-48],[a+3.4,-48],[a*1.1+2,-49-h],[a*1.1-2,-49-h]],{edge:1,dark:2});
  B.poly('rock',[[-21,-48],[21,-48],[24,-30],[23,-8],[20,4],[-20,4],[-23,-8],[-24,-30]],{edge:1,dark:3});
  B.poly('rock',[[-23,-50],[23,-50],[22,-44],[-22,-44]],{edge:1,dark:2});for(const a of [-16,-8,0,8,16])B.poly('lava',[[a-1,-48],[a+1,-48],[a+1,-46],[a-1,-46]],{lv:f===(a+16)/8%4?3:2,flat:1,bare:1,cast:0});
  for(const s of [-1,1]){const e=s*11;B.poly('rock',[[e-s*7,-34],[e+s*8,-40],[e+s*8,-31],[e+s*3,-28],[e-s*6,-29]],{lv:0,flat:1,bare:1,cast:0});B.map(f%2?['....oo.','..ooyoo','.ooyyoo','ooyyoo.','.oooo..']:['.......','..ooyoo','.ooyyoo','ooyoo..','.oo....'],{o:['lava',2],y:['lava',3]},s>0?e-3:e-3,-36,s<0);B.line('lava',1,[[e+s*2,-29],[e+s*3,-24],[e+s*2,-21]],1);B.line('lava',2,[[e+s*3,-28],[e+s*3,-26]],1);
    B.poly('rock',[[e-s*8,-37],[e-s*7,-41],[e+s*10,-45],[e+s*10,-41]],{edge:1,dark:1});}
  B.poly('rock',[[-3,-38],[3,-38],[5,-25],[-5,-25]],{edge:1,dark:2});B.dot('rock',0,-3,-26,1);B.dot('rock',0,2,-26,1);
  /* the mouth, warm from far inside */
  B.poly('rock',[[-17,4],[-17,-12],[-13,-20],[-6,-23],[6,-23],[13,-20],[17,-12],[17,4]],{edge:1,dark:2});
  B.poly('rock',[[-14,5],[-14,-11],[-10,-17],[-5,-19.6],[5,-19.6],[10,-17],[14,-11],[14,5]],{lv:0,flat:1,bare:1,cast:0});
  const g=[0,0.8,1.4,0.6][f];B.poly('lava',[[-11-g*0.4,5],[-10,-7-g],[-5,-12-g],[5,-12-g],[10,-7-g],[11+g*0.4,5]],{lv:0,flat:1,bare:1,cast:0});B.poly('lava',[[-9,5],[-8,-4-g],[-3,-8-g],[3,-8-g],[8,-4-g],[9,5]],{lv:1,flat:1,bare:1,cast:0});B.poly('lava',[[-7,5],[-6,-1-g],[0,-4-g],[6,-1-g],[7,5]],{lv:2,flat:1,bare:1,cast:0});B.poly('lava',[[-4,5],[-3,1.5-g],[3,1.5-g],[4,5]],{lv:3,flat:1,bare:1,cast:0});
  fangs2(B,[[-9,-17,8,2.6],[-3,-19,6,2.4],[3,-19,6,2.4],[9,-17,8,2.6]]);
  /* two steps, and stones that fell */
  B.poly('rock',[[-15,2],[15,2],[17,5],[-17,5]],{lv:3,edge:1,dark:1,cast:0});B.line('rock',2,[[-15,4],[16,4]],1);
  for(const [x,y,r] of [[-26,4,4],[-34,5,3],[27,4,4.4],[36,5,2.6]])B.blob('rock',x,y-r*0.6,r,r*0.8,{lo:0.1});
  for(const [x,y,r] of [[-37,-10,3],[-33,-12,2.4],[31,-14,2.6],[-22,-49,2.4]])B.blob('moss',x,y,r,r*0.6);
  return B.done(LPAL);}
const fangs2=(B,l)=>{for(const [x,y,n,r] of l)B.poly('rock',[[x-r,y-2],[x+r,y-2],[x+r*0.3,y+n],[x-r*0.3,y+n]],{lv:2,edge:1,dark:1,cast:0});};
function drawPeak(x,y){const f=beat(4,5);shadow(x+4,y+3,104,14);putBoss0(tpic('peak'+f,()=>peakDraw(f)),x,y);if(Math.random()<0.06)emit(x+rnd(-28,28),y-rnd(20,50),1,pick(['#ff8a1f','#ffe26a']),14,1.2,3,-34);}

/* ---------- a pool of lava on the dungeon floor, r in units. Cooled it is a black crust you can walk on ---------- */
function lavaDraw(R,seed,cooled,f){const n=Math.ceil(R)*2+8,B=bossPad(n,n,n/2,n/2),wob=a=>1+Math.sin(a*2+seed*2.1)*0.03+Math.sin(a*5+seed*4.7)*0.02+Math.sin(a*7+seed)*0.014,ring=(q,dx,dy)=>Array.from({length:40},(_,i)=>{const a=i/40*Math.PI*2;return[Math.cos(a)*R*q*wob(a)+(dx||0),Math.sin(a)*R*q*wob(a)+(dy||0)];}),R0=i=>{const v=Math.sin(seed*37.7+i*91.3)*43758.5;return v-Math.floor(v);};
  B.poly('rock',ring(0.97),{lv:2,edge:1,dark:2});
  if(cooled){B.poly('rock',ring(0.84),{lv:1,flat:1,bare:1,cast:0});
    /* plates of crust with the last warmth in the cracks */
    const m=Math.max(2,Math.round(R/3));for(let i=0;i<m;i++){let a=R0(i*7)*6.283,x=Math.cos(i/m*6.283+seed)*R*0.62,y=Math.sin(i/m*6.283+seed)*R*0.62;const p=[[x,y]];for(let k=1;k<4;k++){x+=Math.cos(a)*R*0.2;y+=Math.sin(a)*R*0.2;a+=(R0(i*7+k)-0.5)*2.4;if(Math.hypot(x,y)>R*0.76)break;p.push([x,y]);}B.line('rock',0,p,1);if(i%2===0)B.line('lava',(i/2+f)%4===0?1:0,p.slice(0,2),1);}
    for(let i=0;i<m;i++){const a=R0(i+40)*6.283,q=0.2+R0(i+50)*0.5;B.line('rock',2,[[Math.cos(a)*R*q,Math.sin(a)*R*q],[Math.cos(a)*R*q+2,Math.sin(a)*R*q]],1);}
    return B.done(LPAL);}
  B.poly('lava',ring(0.86),{lv:0,flat:1,bare:1,cast:0});B.poly('lava',ring(0.8),{lv:1,flat:1,bare:1,cast:0});B.poly('lava',ring(0.68,0.4,0.6),{lv:2,flat:1,bare:1,cast:0});
  /* slow bright streams, plates of crust that drift, bubbles */
  const m=Math.max(3,Math.round(R/2.6));for(let i=0;i<m;i++){const a=R0(i)*6.283,q=Math.sqrt(R0(i+9))*0.56*R,x=Math.cos(a)*q+[0,1,2,1][(f+i)%4]-1,y=Math.sin(a)*q,l=2+R0(i+20)*R*0.16;B.line('lava',3,[[x-l,y],[x+l,y]],1);B.line('lava',3,[[x-l*0.4,y+1],[x+l*0.7,y+1]],1);}
  for(let i=0;i<Math.round(R/6);i++){const a=R0(i+70)*6.283,q=0.45*R,x=Math.cos(a)*q,y=Math.sin(a)*q+(f>1?1:0);B.poly('rock',[[x-2.6,y-1],[x+1.6,y-1.6],[x+3,y+1],[x-1,y+1.6]],{lv:1,flat:1,cast:0,bare:1});B.line('lava',0,[[x-2,y+2],[x+2,y+2]],1);}
  for(let i=0;i<Math.max(1,Math.round(R/9));i++){const a=R0(i+31)*6.283,q=0.3*R+R0(i+33)*0.25*R,x=Math.round(Math.cos(a)*q),y=Math.round(Math.sin(a)*q),k=(f+i)%4;if(k===1)B.dot('lava',0,x,y,1);if(k===2)B.map(['.0.','030','.0.'],{0:['lava',1],3:['lava',3]},x,y);if(k===3)B.map(['.111.','13331','13221','.111.'],{1:['lava',1],2:['lava',2],3:['lava',3]},x-1,y-1);}
  return B.done(LPAL);}
function drawLava(x,y,r,cooled){const R=Math.round(r/PS),s=(Math.round(x/T)*3+Math.round(y/T)*5)%4+1,f=beat(4,cooled?1.5:3,s);putBoss0(tpic(['lv',R,s,cooled?1:0,f].join(),()=>lavaDraw(R,s,cooled,f)),x,y);if(!cooled&&!NOSH&&Math.random()<0.012*r/40)emit(x+rnd(-r,r)*0.6,y+rnd(-r,r)*0.6,1,'#ffb13a',16,0.9,3,-40);}

/* ---------- a parrot. It sits and looks about: to one side, to the other, a wink, a stretch. x, y: its feet ----------
   col 0 to 4: scarlet, green, blue, sun, violet. t: a running time, so that two of them do not nod together. busy: it digs with its beak */
const PARC=[['#7a1238','#c9243c','#f4503c','#ff9a5a','#2f7fe0','#8fd4ff'],['#123f45','#1f8a50','#4cc456','#c8f06a','#e8452f','#ffb03a'],['#1c2468','#2a55c4','#3f9bf0','#a4ecff','#ffb81f','#fff0a0'],['#7a3a1c','#d98a14','#ffcb2a','#fff3a0','#22a06a','#a4ec8a'],['#3a1a62','#7a35b8','#b468ec','#f2bcff','#16a8b0','#9cf4e0']];
function parrotDraw(col,m){const c=PARC[col]||PARC[0],B=bossPad(30,34,15,29),dig=m==='dig'||m==='dig2',L=m==='left',hx=dig?6:L?-2:2,hy=dig?(m==='dig'?-7:-5):m==='up'?-19:-17;
  /* tail, feet, body, wing */
  B.poly('a',dig?[[-3,-9],[-7,-8],[-12,-12],[-10,-15]]:[[-4,-7],[-1,-4],[-5,5],[-8,4]],{lv:1,edge:1,dark:1});B.line('b',2,dig?[[-10,-13],[-5,-10]]:[[-6,3],[-3,-4]],1);
  for(const x of [-1,3])B.line('beak',1,[[x,-2],[x,0],[x+1,0]]);
  if(dig)B.blob('a',0,-8,6.4,5,{rot:0.35});else B.blob('a',0,-8,5,6.6,{rot:0.12});
  if(!dig)B.blob('b',2.6,-9,2,3.4,{lv:3,bare:1,cast:0});
  if(m==='up'){B.poly('b',[[-2,-12],[-6,-18],[-13,-21],[-12,-14],[-8,-8],[-3,-6]],{edge:1,dark:2});B.line('b',1,[[-4,-10],[-10,-17]],1);}
  else B.poly('b',dig?[[2,-12],[-4,-12],[-9,-10],[-5,-6],[1,-6]]:[[-1,-13],[-5,-12],[-7,-6],[-5,-2],[-1,-5],[1,-9]],{edge:1,dark:2});
  /* head: a white cheek, a hooked beak, one round eye */
  B.blob('a',hx,hy,4.6,4.4);const s=L?-1:1;B.blob('w',hx+s*2.2,hy+0.6,2.3,2,{lv:2,bare:1,cast:0});
  if(dig)B.map(['.bb.','bBBb','.bbk','..k.'],{b:['beak',2],B:['beak',3],k:['beak',0]},hx+2,hy+1);else B.map(['bb..','bBb.','.bbk','..bk'],{b:['beak',2],B:['beak',3],k:['beak',0]},s>0?hx+4:hx-7,hy-1,s<0);
  B.dot('beak',m==='wink'?1:0,hx+s*1.6,hy-1.2);if(m!=='wink')B.dot('beak',0,hx+s*1.6,hy-0.2);B.line('b',2,[[hx-s*1,hy-5],[hx-s*3,hy-6]]);B.line('b',3,[[hx-s*2,hy-4],[hx-s*4,hy-4]]);
  return B.done({a:c.slice(0,4),b:[c[0],c[4],c[4],c[5]],w:[c[0],c[3],'#fff6dc','#fff6dc'],beak:[LINK,'#5a4a5e','#5a4a5e','#c9b8a8']});}
const PARM=['right','right','right','wink','right','left','left','left','wink','right','right','up','right','right'];
function drawParrot(x,y,col,t,busy){t=t||0;const m=busy?(beatOf(t,2,5)?'dig':'dig2'):PARM[beatOf(t,PARM.length,1.4)];shadow(x,y+1,12,4);putBoss0(tpic('pa'+(col||0)+m,()=>parrotDraw(col||0,m)),x,y);}

/* ---------- a crab pot in shallow water, with a float on a rope. x, y: the middle of the pot, where the water meets it ----------
   state: 'empty', 'baited' or 'full', or 0, 1, 2 */
const CPAL={wood:[LINK,'#7a3b2a','#c98544','#f6c774'],red:[LINK,'#b4233f','#ef5340','#ffb08a'],sea:['#1b4f8a','#2f8fd0','#8fe0ee','#e4fbf0']};
function potDraw(st,f){const B=bossPad(46,36,18,26,0.84),j=st===2?[0,1,0,-1][f]:0;
  for(const [a,b] of [[-13,5],[-9,7]])B.line('sea',2,[[a+f%2,b],[a+20+f%2,b]]);
  B.blob('wood',0,-12,11,5,{lv:1});B.poly('wood',[[-11,-12],[11,-12],[12,3],[-12,3]],{lv:0,edge:0,flat:1});
  if(st===1)B.map(['...ssss....s','.ssSSSSs..ss','sSkSSSSSsss.','sSSSSSSSsss.','.ssssssss.ss','...sss.....s'],{s:['sea',1],S:['sea',2],k:['wood',0]},-6,-7);
  if(st===2){B.blob('red',j*0.6,-2,7,4.6);for(const e of [-1,1]){const u=f%2&&e>0?1:0;B.blob('red',e*7.4+j*0.5,-6-u,3,2.8);B.line('red',0,[[e*7.4+j*0.5,-9-u],[e*7.4+j*0.5,-7-u]]);B.map(['ww','wk'],{w:['wood',3],k:['wood',0]},e*2.4-1+j,-6);}}
  /* the wicker in front of it */
  for(const x of st?[-11,11]:[-11,-4,4,11])B.line('wood',2,[[x,-12],[x*1.08,3]]);for(const y of [-9,0])for(const o of [-1,0])B.line('wood',o?3:1,[[-11,y+o+1],[11,y+o+1]]);B.line('wood',0,[[-12,-12],[-13,3]]);B.line('wood',0,[[12,-12],[13,3]]);
  B.blob('wood',0,-13,11.4,4.6,{lv:2});B.blob('wood',0,-13.4,9.4,3.2,{lv:1,bare:1,cast:0});B.blob('wood',0,-13,4.4,2,{lv:0,bare:1,cast:0});for(const x of [-7,7])B.line('wood',3,[[x-1,-15],[x+1,-12]],1);B.line('wood',3,[[-9,-15],[-4,-17],[3,-17]],1);
  if(st===2){const u=f%2;B.tube('red',[[-1,-12,1.5],[-2,-16-u,1.5]],{cast:0});B.blob('red',-2,-19-u,3.4,3.2);B.line('red',0,[[-2,-23-u],[-2,-19-u]]);}/* one claw got out */
  /* water in front, the rope and the float */
  for(const [a,n,k] of [[-14,11,0],[0,13,1]]){const o=[0,1,2,1][(f+k)%4];B.line('sea',2,[[a+o,3],[a+n+o,3]]);B.line('sea',3,[[a+2+o,2],[a+n-4+o,2]]);}B.line('sea',1,[[-10,5],[11,5]]);
  const by=(st===2?[0,2,1,2]:[0,0,1,1])[f];B.line('wood',3,[[11,-12],[15,-5],[19,-2+by]]);B.blob('red',20,-2+by,3.8,4,{});B.line('wood',3,[[17,-2+by],[23,-2+by]],1);B.line('red',0,[[20,-6+by],[20,-8+by]]);B.line('sea',3,[[16,2+by],[24,2+by]]);
  return B.done(CPAL);}
function drawPot(x,y,state){const st=state==='full'||state===2?2:state==='baited'||state===1?1:0,f=beat(4,st===2?6:2.5,Math.round(x/T));putBoss0(tpic('pot'+st+f,()=>potDraw(st,f)),x,y);}

/* ---------- three monsters of Fire Mountain. s: walk, sleep or tele (about to strike); q 1 looks right, -1 left ---------- */
const MPL={rock:[LINK,'#4b2f58','#7d4d66','#d08a6c'],lava:['#7a1230','#e0381f','#ff941f','#ffe873'],
  skin:[LINK,'#8f1f3c','#e8492c','#ffab4a'],ash:[LINK,'#4d4468','#8b7d98','#d6c3c0']};
/* cooling lava with legs. Asleep it is a stone with a little warmth in it */
function cinderDraw(s,f,q){const B=bossPad(48,40,24,32,0.72),z=s==='sleep',t=s==='tele',g=[0,1.6,0,-1.6][f],y=z?2:t?-1:0,hot=t?3:2;
  if(!z)for(const [x,k] of [[-6,1],[-2,-1],[4,1],[8,-1]]){const e=x<1?-1:1;B.tube('rock',[[x,-6+y,1.4],[x+e*5,-6+y+(g*k>0?-1:0),1.4],[x+e*7+g*k*0.7,1,1]],{cast:0});}
  if(z){B.blob('rock',-10,-2,4.4,3.4);B.blob('rock',10,-2,4.4,3.4);}
  B.blob('rock',0,-8+y,11,7.4);B.poly('rock',[[-7,-13+y],[-3,-18+y],[1,-14+y]],{edge:1,dark:2,cast:0});B.poly('rock',[[1,-14+y],[5,-17+y],[8,-11+y]],{edge:1,dark:2,cast:0});
  for(const p of [[[-8,-11],[-4,-8],[-5,-4]],[[-4,-8],[1,-10],[4,-6],[9,-7]],[[1,-10],[2,-14]]]){B.line('lava',z?(f%2?0:1):hot-1,p.map(([a,b])=>[a,b+y+1]),1);if(!z)B.line('lava',hot,p.map(([a,b])=>[a,b+y]),1);}
  if(z){for(const e of [2,6])B.line('rock',0,[[q*e-1,-4],[q*e+1,-4]],1);return B.done(MPL);}
  if(t)for(const [x,h] of [[-6,6],[-2,9],[3,10],[7,6]])B.poly('lava',[[x-2.2,-14],[x+2.2,-14],[x+[0,1,0,-1][(f+x+4)%4],-15-h]],{lv:2,edge:1,dark:1,cast:0});
  /* claws, molten inside */
  for(const e of [-1,1]){const cy=t?-17+(f%2):-6+(e*g>0?-1:0),cx=e*(t?14:14.5),big=e===q?1:0.86;B.tube('rock',[[e*8,-7,1.6],[e*12,cy+4,1.6]],{cast:0});B.blob('rock',cx,cy,5.4*big,5*big);B.poly('rock',[[cx-2.6,cy-6],[cx+2.6,cy-6],[cx-e*0.8,cy+0.5]],{lv:0,flat:1,cast:0,bare:1});B.line('lava',t?3:2,[[cx-2.4,cy-4],[cx-e*0.8,cy+1]],1);B.line('lava',t?3:2,[[cx+2,cy-4],[cx-e*0.8,cy+1]],1);B.line('lava',1,[[cx-e*0.8,cy+1],[cx-e*0.8,cy+2]],1);}
  for(const e of [q*2-3.4,q*2+3.4]){B.line('rock',0,[[e-1,-13+y],[e-1,-15+y]]);B.line('rock',2,[[e,-13+y],[e,-15+y]]);B.line('rock',0,[[e+1,-13+y],[e+1,-15+y]]);B.map(['.000.','0yyy0','0yyk0','.000.'],{0:['rock',0],y:['lava',3],k:['rock',0]},e-2.6,-20+y,q<0);}
  return B.done(MPL);}
/* a salamander with a burning back, seen from the side */
function salamDraw(s,f,q){const B=bossPad(56,40,28,32,0.76),X=x=>x*q,z=s==='sleep',t=s==='tele',g=[0,2.4,0,-2.4][f],w=[0,1,0,-1][f];
  const fl=(x,y,h,r)=>B.poly('lava',[[X(x-r),y],[X(x+r),y],[X(x-1+w*0.8),y-h]],{lv:2,edge:1,dark:1,cast:0});
  if(z){/* curled up, the tail over its nose */
    B.tube('skin',[[X(6),-3,3.4],[X(9),-8,3.8],[X(0),-12,4.2],[X(-9),-8,4],[X(-8),-2,3.2],[X(0),0,2.4],[X(7),0.6,1.4]],{cast:1});fl(-3,-15,3+f%2,1.6);fl(1,-15,4-f%2,1.8);
    B.blob('skin',X(-2),-4-(f>1?0.5:0),6.6,4.4,{lo:0.12});for(const [x,y] of [[-9,-7],[-4,-12]])B.blob('rock',X(x),y,1.6,1.2,{lv:1,bare:1,cast:0});B.line('skin',0,[[X(-5),-4],[X(-2),-4]],1);B.dot('skin',0,X(-6),-5,1);return B.done(MPL);}
  for(const [x,k] of [[-6,1],[7,-1]])B.tube('skin',[[X(x),-4,1.8],[X(x+2+g*k*0.4),-1,1.6],[X(x+3+g*k),1,1.4]],{lo:-0.35,cast:0});
  B.tube('skin',[[X(-6),-6,3.6],[X(-13),-4+w*0.5,2.8],[X(-19),-7+w,2],[X(-20),-12+w,1.2]],{cast:0});B.poly('lava',[[X(-22),-11+w],[X(-18),-11+w],[X(-17.6),-15+w],[X(-20+w),-20+w],[X(-22.4),-15+w]],{lv:2,edge:1,dark:1,cast:0});B.dot('lava',3,X(-20),-13+w);
  for(const [x,h] of [[-9,4],[-5,6],[0,7],[5,5]])fl(x,-9,h+((f+x+9)%2?1:0)+(t?3:0),2.2);
  B.tube('skin',[[X(-8),-6,4],[X(0),-7,4.8],[X(8),-8,4.4]],{cast:1});B.line('lava',2,[[X(-7),-3],[X(0),-3],[X(7),-4]],1);
  for(const [x,y] of [[-7,-8],[-1,-9],[4,-7]])B.blob('rock',X(x),y,1.7,1.3,{lv:1,bare:1,cast:0});
  for(const [x,k] of [[-7,-1],[6,1]])B.tube('skin',[[X(x),-4,2],[X(x+1+g*k*0.4),-1,1.8],[X(x+2.6+g*k),1.4,1.6]],{cast:0});
  const hy=t?-14:-10;if(t){B.blob('lava',X(12),hy+5,5,4,{lv:2});B.blob('lava',X(12),hy+5,2.6,2,{lv:3,bare:1,cast:0});}
  B.blob('skin',X(13),hy,6.4,4.4);if(t){B.poly('lava',[[X(15),hy],[X(22),hy-2],[X(22),hy+4],[X(15),hy+3]],{lv:1,flat:1});B.blob('lava',X(20),hy+1,2,2,{lv:3,bare:1,cast:0});}else B.line('skin',0,[[X(13),hy+2],[X(18),hy+1]],1);
  B.blob('lava',X(13.4),hy-2,1.9,1.9,{lv:3,cast:0});B.dot('skin',0,X(14),hy-2);B.dot('skin',0,X(14),hy-1.2);return B.done(MPL);}
/* ash that learned to fly. Its wings glow where they tear */
function ashbatDraw(s,f,q){const B=bossPad(56,44,28,24,0.74);
  if(s==='sleep'){const o=f>1?0.5:0;B.poly('ash',[[-4,-9],[-6,-15],[-1,-10]],{edge:1,dark:1});B.poly('ash',[[4,-9],[6,-15],[1,-10]],{edge:1,dark:1});B.blob('ash',0,0,7,10.4+o);B.poly('ash',[[-7,-5],[0,-1],[0,10],[-4,8],[-8,3]],{edge:1,dark:1});B.poly('ash',[[7,-5],[0,-1],[0,10],[4,8],[8,3]],{lv:1,edge:1,dark:1});B.line('lava',f%2?1:2,[[-7,4],[-4,8],[-1,10]],1);B.line('lava',f%2?1:2,[[7,4],[4,8],[1,10]],1);for(const x of [-3,2])B.line('ash',0,[[x,-5],[x+1,-5]],1);return B.done(MPL);}
  const t=s==='tele',y=t?[-13,-12,-13,-12][f]:[-11,-3,7,-2][f],b=[0,-1,-1,0][f];
  for(const e of [-1,1]){B.poly('ash',[[e*3,-4+b],[e*9,y*0.55-5],[e*20,y],[e*21,y*0.6+5],[e*16,y*0.4+4],[e*14,y*0.3+8],[e*9,y*0.2+5],[e*7,7+b],[e*3,4+b]],{lv:e<0?2:1,edge:1,dark:1});
    B.line('ash',0,[[e*5,-1+b],[e*10,y*0.55-3],[e*18,y+2]],1);B.line('ash',0,[[e*10,y*0.55-3],[e*13,y*0.3+5]],1);
    B.line('lava',2,[[e*20,y*0.6+4],[e*16,y*0.4+3],[e*14,y*0.3+7],[e*9,y*0.2+4],[e*7,6+b]],1);B.dot('lava',3,e*14,y*0.3+7,1);B.dot('lava',3,e*20,y+2,1);}
  B.poly('ash',[[-5,-5+b],[-7,-13+b],[-1,-8+b]],{edge:1,dark:1});B.poly('ash',[[5,-5+b],[7,-13+b],[1,-8+b]],{edge:1,dark:1});B.blob('ash',0,b,6,7);B.poly('lava',[[-2,3+b],[2,3+b],[0,6+b]],{lv:1,flat:1,bare:1,cast:0});
  for(const x of [-3,1]){B.map(x<0?['y..','yyy']:['..y','yyy'],{y:['lava',t?3:2]},x+q*0.6-(x<0?0.6:0.4),-4+b);}
  if(t){B.blob('ash',q,1+b,3,2.6,{lv:0,bare:1,cast:0});B.blob('lava',q,1.6+b,1.8,1.4,{lv:3,bare:1,cast:0});}
  B.map(['w..w'],{w:['ash',3]},-2+q*0.6,b-0.4+(t?-1:1));
  /* sparks that come off */
  for(const [x,h,k] of [[-9,12,0],[8,14,1],[1,16,2]]){const o=(f+k)%4;if(o<3)B.dot('lava',3-o,x+o,h-o*2);}
  return B.done(MPL);}

/* GAME */
/* the same corner that posed() gives, so drawMob can put them down */
const lpic=(k,f)=>{const a=tpic(k,f);if(a.ax===undefined){a.ax=(a.ox-1)*PS;a.ay=(a.oy-1)*PS;}return a;};
const lface=m=>m.face||(m.aggro||m.st==='tele'?(P.x<m.x?-1:1):(m.vx||0)<0?-1:1),lmode=(m,t)=>t?'tele':m.aggro?'walk':'sleep';
Object.assign(DEEPPIC,{
  cinder(m,f,t){const s=lmode(m,t),q=lface(m),k=s==='sleep'?beat(4,1.5,m.seed||0):f;shadow(m.x,m.y+10,24,6);if(s!=='sleep'&&Math.random()<0.04)emit(m.x+rnd(-14,14),m.y-24,1,'#ff941f',12,0.6,3,-30);return[lpic(['ci',s,k,q].join(),()=>cinderDraw(s,k,q)),m.y+10];},
  salam(m,f,t){const s=lmode(m,t),q=lface(m),k=s==='sleep'?beat(4,2,m.seed||0):f;shadow(m.x,m.y+9,26,6);return[lpic(['sa',s,k,q].join(),()=>salamDraw(s,k,q)),m.y+9];},
  ashbat(m,f,t){const s=lmode(m,t),q=lface(m),k=s==='sleep'?beat(4,2,m.seed||0):beat(4,12);shadow(m.x,m.y+22,13,4);if(s!=='sleep'&&Math.random()<0.08)emit(m.x+rnd(-20,20),m.y,1,pick(['#ff941f','#8b7d98']),10,0.6,3,30);return[lpic(['ab',s,k,q].join(),()=>ashbatDraw(s,k,q)),m.y-8];}
});
