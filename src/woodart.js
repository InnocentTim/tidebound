/* ================= QUARRY, MINECARTS AND THE OLD FOREST: drawn on the pads of bosses.js, like lostart.js =================
   x, y is the foot of the thing. One pixel on a pad is one pixel of the game, 12 colours at most. */
const WLINK='#1d1230';
const FPAL={
  wood:[WLINK,'#6e3a30','#b0703c','#e8b566'],iron:[WLINK,'#41506e','#7b90a4','#d3e0d2'],lamp:[WLINK,'#6e3a30','#ff9d2a','#ffe98a'],off:[WLINK,'#41506e','#41506e','#7b90a4'],
  stone:[WLINK,'#4c4668','#837c94','#c4b8ac'],bark:[WLINK,'#4b2c40','#7d4d42','#b8804f'],cut:['#7d4d42','#c98a4a','#efc27a','#ffe6a8'],leaf:['#14323c','#1f6446','#3f9a48','#a2d450'],
  copper:[WLINK,'#8c3a2c','#e07a38','#ffc07a'],gold:[WLINK,'#8c3a2c','#ffc52e','#fff09a'],blue:[WLINK,'#2a55a8','#4fb4e8','#c8f6f4']};
const forB=(l,f)=>{for(const a of l)f(...a);};

/* ---------- a minecart station: a cart on a piece of rail, a signpost with an arrow, and a lamp ---------- */
function cartDraw(on){const B=bossPad(50,48,24,40),L=on?'lamp':'off';
  /* rail bed */
  for(const x of [-18,-11,-4,3,10,17])B.poly('wood',[[x-1.6,-2],[x+1.6,-2],[x+2.2,5],[x-1.8,5]],{lv:1,edge:1,dark:1,cast:0});
  forB([[-1],[3]],y=>{B.line('iron',0,[[-21,y+1],[20,y+1]]);B.line('iron',y<0?2:3,[[-21,y],[20,y]]);});
  /* the signpost */
  B.poly('wood',[[13,-32],[16,-32],[16,0],[13,0]],{edge:1,dark:1});B.poly('wood',[[5,-30],[19,-30],[23,-26],[19,-22],[5,-22]],{edge:1,dark:1,lv:2});
  B.line('wood',0,[[8,-26],[18,-26]],1);B.line('wood',0,[[15,-28],[18,-26]],1);B.line('wood',0,[[15,-24],[18,-26]],1);B.poly('stone',[[11,-3],[18,-3],[19,1],[10,1]],{edge:1,dark:1});
  /* the lamp on its hook */
  B.line('iron',0,[[15,-37],[0,-37]]);B.line('iron',2,[[15,-36],[0,-36]]);B.line('iron',0,[[15,-35],[2,-35]]);B.line('iron',2,[[14,-34],[14,-33]]);B.line('iron',0,[[0,-35],[0,-34]]);
  B.poly(L,[[-2,-34],[2,-34],[4,-26],[-4,-26]],{lv:2,edge:1,dark:1});B.poly('iron',[[-3,-34],[3,-34],[3,-32],[-3,-32]],{edge:1,dark:1});if(on)B.poly(L,[[-1.6,-32],[1.6,-32],[2.6,-27],[-2.6,-27]],{lv:3,flat:1,bare:1,cast:0});B.line('iron',0,[[-4,-26],[3,-26]]);
  /* the cart: iron bands on planks, and it is big enough to sit in */
  B.poly('iron',[[-20,-19],[7,-19],[7,-15],[-20,-15]],{lv:0,flat:1});B.poly('wood',[[-19,-18],[6,-18],[5,-15],[-18,-15]],{lv:1,flat:1,cast:0,bare:1});
  B.poly('wood',[[-21,-15],[8,-15],[4,-4],[-17,-4]],{edge:1,dark:1});B.line('wood',1,[[-19,-11],[6,-11]],1);B.line('wood',1,[[-18,-8],[5,-8]],1);
  B.poly('iron',[[-22,-17],[9,-17],[9,-14],[-22,-14]],{edge:1,dark:1});B.poly('iron',[[-10,-14],[-7,-14],[-7,-4],[-10,-4]],{edge:1,dark:1,cast:0});B.poly('iron',[[-18,-5],[5,-5],[5,-2.6],[-18,-2.6]],{edge:1,dark:1});forB([[-20],[-9],[7]],x=>B.dot('iron',3,x,-15.5,1));
  for(const x of [-13,0]){B.blob('iron',x,-0.6,3.6,3.6);B.blob('iron',x,-0.6,1.2,1.2,{lv:0,bare:1,cast:0});}
  return B.done(FPAL);}
function drawCart(x,y,on){shadow(x-10,y+4,44,8);putBoss0(tpic('cart'+(on?1:0),()=>cartDraw(on?1:0)),x,y);if(on){cx.save();cx.globalAlpha=0.16+0.03*beat(2,3);circle(x,y-74,26,'#ffc24a');cx.restore();}}

/* ---------- the quarry ---------- */
/* a wooden crane. The hook sways a little */
function craneDraw(f){const B=bossPad(56,56,20,48),s=[0,1,0,-1][f];
  B.poly('wood',[[-12,-3],[12,-3],[14,3],[-14,3]],{edge:1,dark:1});forB([[-12,3],[9,3]],(x,w)=>B.poly('iron',[[x,-3],[x+w,-3],[x+w,3],[x,3]],{edge:1,dark:1,cast:0}));
  B.tube('wood',[[-11,-3,1.5],[-1,-18,1.4]],{cast:0});B.tube('wood',[[11,-3,1.5],[1,-18,1.4]],{cast:0});
  B.poly('wood',[[-2.5,-41],[2.5,-41],[2.5,-2],[-2.5,-2]],{edge:1,dark:2});forB([[-13],[-26]],y=>B.poly('iron',[[-3.4,y],[3.4,y],[3.4,y+2.4],[-3.4,y+2.4]],{edge:1,dark:1,cast:0}));
  B.tube('wood',[[1,-24,1.3],[17,-36,1.3]],{cast:0});B.poly('wood',[[-8,-41],[28,-41],[28,-37.4],[-8,-37.4]],{edge:1,dark:1});B.poly('stone',[[-12,-42],[-6,-42],[-6,-34],[-12,-34]],{edge:1,dark:2});
  B.blob('iron',25,-39,3,3);B.dot('iron',0,25,-39);B.blob('iron',0,-43,2.6,2.6);
  for(const o of [0,1])B.line('cut',o?1:3,[[25+o,-36],[25+o+s*0.6,-24]]);
  const hx=25+s;B.poly('iron',[[hx-2,-24],[hx+2,-24],[hx+2,-21],[hx-2,-21]],{edge:1,dark:1});B.line('iron',2,[[hx,-20],[hx+1,-18],[hx,-16],[hx-2,-16],[hx-3,-18]]);B.line('iron',0,[[hx+2,-19],[hx+2,-17],[hx,-15],[hx-2,-15],[hx-4,-17]]);
  /* the winch */
  B.blob('wood',0,-9,4.2,4.2);B.blob('cut',0,-9,2.6,2.6,{bare:1,cast:0,lv:1});B.line('cut',3,[[-2,-10],[2,-10]],1);B.line('iron',2,[[0,-9],[5,-12]]);B.line('iron',0,[[1,-8],[6,-11]]);B.dot('wood',3,6,-13);B.dot('wood',0,7,-12);
  return B.done(FPAL);}
function drawCrane(x,y){const f=beat(4,2,Math.round(x/T));shadow(x+10,y+4,44,9);putBoss0(tpic('crane'+f,()=>craneDraw(f)),x,y);}
/* a lying piece of rail, one tile long, and the ends meet the next one. x, y: the middle of the tile */
function railDraw(v){const B=bossPad(16,16,8,8),p=(m,l,a,b)=>B.dot(m,l,v?b:a,v?a:b);
  for(const s of [-7,-3,1,5])for(let q=-6;q<6;q++){p('wood',q===-6?3:2,s,q);p('wood',1,s+1,q);p('wood',0,s+(v?0:0),6);p('wood',0,s+1,6);}
  for(let a=-8;a<8;a++)for(const q of [-4,3]){p('iron',3,a,q);p('iron',1,a,q+1);p('iron',0,a,q+2);}
  return B.done(FPAL);}
function drawRails(x,y,vertical){putBoss0(tpic('rail'+(vertical?1:0),()=>railDraw(vertical?1:0)),x,y);}
/* a heap of ore. kind 0 mixed, 1 copper, 2 gold, 3 blue */
function heapDraw(k){const B=bossPad(36,28,18,22),m=k?[['copper'],['gold'],['blue']][k-1]:['copper','gold','blue'];
  forB([[-9,-2,4.6],[9,-2,4.4],[0,-3,5.6],[-5,-7,4.6],[5,-8,4.6],[0,-12,4]],(x,y,r)=>B.blob('stone',x,y,r,r*0.82));
  forB([[-10,-3,0],[-3,-9,1],[4,-3,2],[8,-8,0],[1,-14,1],[-4,-2,2],[11,-1,1]],(x,y,i)=>{const c=m[i%m.length];B.poly(c,[[x-2,y+1],[x-1,y-2],[x+1.6,y-1.6],[x+2,y+1],[x,y+2]],{lv:2,edge:1,dark:1,cast:0,bare:1});B.dot(c,3,x-1,y-1,1);});
  forB([[-14,2,1.8],[13,2,2],[3,3,1.6]],(x,y,r)=>B.blob('stone',x,y,r,r*0.8));return B.done(FPAL);}
function drawOreHeap(x,y,kind){shadow(x+2,y+3,34,8);putBoss0(tpic('heap'+(kind||0),()=>heapDraw(kind||0)),x,y);}

/* ---------- the old forest ---------- */
function stumpDraw(cut){const B=bossPad(44,38,22,28),bark='bark';
  forB([[-9,-3,-16,2],[9,-3,16,2],[-3,0,-6,5],[5,0,8,5]],(a,b,c,d)=>B.tube(bark,[[a,b,3.4],[(a+c)/2,(b+d)/2+0.6,2.6],[c,d,1.3]],{cast:0}));
  B.poly(bark,[[-11,-13],[11,-13],[12,-2],[9,3],[-9,3],[-12,-2]],{edge:1,dark:3});for(const x of [-8,-4,3,7])B.line(bark,x<0?1:0,[[x,-9],[x+(x<0?-1:1),1]],1);
  if(cut){/* two halves leaning apart */
    B.blob(bark,-6,-14,6.4,3.8,{rot:0.35});B.blob('cut',-6,-14.4,5,2.6,{rot:0.35,lv:2,bare:1,cast:0});B.blob(bark,7,-13.6,6,3.6,{rot:-0.35});B.blob('cut',7,-14,4.6,2.4,{rot:-0.35,lv:2,bare:1,cast:0});
    B.poly('cut',[[-3,-16],[4,-16],[2,-4],[0,3],[-2,-4]],{lv:1,flat:1,bare:1,cast:0});B.poly(bark,[[-1,-17],[2,-17],[1,-5],[0,1]],{lv:0,flat:1,bare:1,cast:0});B.line('cut',3,[[-3,-14],[-2,-5],[-1,0]],1);forB([[-15,3],[14,4],[-10,6]],(x,y)=>{B.line('cut',2,[[x,y],[x+3,y-1]]);B.line('cut',0,[[x,y+1],[x+3,y]]);});}
  else{B.blob(bark,0,-13,12.4,6,{lv:2});B.blob('cut',0,-13.4,10.8,4.8,{lv:2,bare:1,cast:0});B.blob('cut',0.6,-13,8,3.4,{lv:1,bare:1,cast:0});B.blob('cut',0.6,-13,6.4,2.4,{lv:3,bare:1,cast:0});B.blob('cut',0.6,-13,2.4,0.9,{lv:1,bare:1,cast:0});B.line('cut',0,[[2,-13],[8,-11]],1);}
  forB(cut?[[-11,-11,3,2],[11,-9,3.4,2.2],[-14,1,2.6,1.6]]:[[-11,-10,2.8,3],[9,-8,3,1.8],[14,1,2.6,1.6],[-9,0,3,1.6]],(x,y,a,b)=>B.blob('leaf',x,y,a,b,{cast:1}));
  return B.done(FPAL);}
function drawBigStump(x,y,cut){shadow(x+3,y+4,40,10);putBoss0(tpic('bst'+(cut?1:0),()=>stumpDraw(cut?1:0)),x,y);}
/* the oldest tree. Its face is only bark, until the eyes open for a moment. eye 0 closed, 1 half, 2 open */
function elderDraw(eye){const B=bossPad(100,104,50,94),b='bark',R=rand0(77);
  /* the crown at the back */
  /* a cloud of leaves: many small tufts, from the lower right to the upper left, so the light ones lie on top */
  const puff=(x,y,r,lo)=>{const l=[];for(let i=0;i<r*r*0.42;i++){const a=R()*6.283,q=Math.sqrt(R());l.push([Math.cos(a)*q,Math.sin(a)*q]);}for(let i=0;i<r;i++){const a=i/r*6.283;l.push([Math.cos(a),Math.sin(a)]);}
    l.sort((a,b)=>(b[0]*0.5+b[1])-(a[0]*0.5+a[1]));B.blob('leaf',x,y,r,r*0.76,{lv:1,soft:1});for(const [u,v] of l){const k=-0.5*u-0.75*v+lo+(R()-0.5)*0.35;B.blob('leaf',x+u*r,y+v*r*0.76,2.6,1.9,{lv:k>0.52?3:k>-0.1?2:1,soft:1,cast:0});}};
  forB([[-26,-54,13],[27,-55,13],[-10,-70,14],[12,-70,14],[0,-56,16]],(x,y,r)=>puff(x,y,r,-0.35));
  /* trunk, arms and roots */
  forB([[-10,-30,-22,-42,-28,-52,4.6],[10,-32,21,-42,27,-52,4.4],[-2,-36,-6,-50,-9,-62,4],[4,-36,8,-50,12,-62,3.6]],(x,y,u,v,p,q,r)=>B.tube(b,[[x,y,r],[u,v,r*0.8],[p,q,r*0.5]],{cast:1}));
  forB([[-12,-7,-22,-1,-32,4,5],[12,-7,22,-1,33,3,5],[-6,-3,-10,4,-17,8,4],[7,-3,10,4,16,8,4]],(x,y,u,v,p,q,r)=>B.tube(b,[[x,y,r],[u,v,r*0.72],[p,q,r*0.36]],{cast:1}));
  B.poly(b,[[-13,-40],[13,-41],[14,-28],[17,-14],[19,-2],[12,4],[0,6],[-12,4],[-19,-2],[-17,-14],[-14,-28]],{edge:2,dark:5});
  /* furrows that happen to look like an old face */
  for(const x of [-14,-11,12,15])B.line(b,x<0?1:0,[[x*0.8,-38],[x*0.86,-26],[x,-12],[x*1.12,0]],1);
  for(const s of [-1,1]){const e=s*6.4;
    B.poly(b,[[e-s*5,-30],[e-s*3,-33],[e+s*4.6,-32],[e+s*6,-28],[e+s*2,-29.6]],{lv:2,edge:1,dark:1,cast:2,soft:1});/* brow */
    B.blob(b,e,-25,4.4,3.6,{lv:1,bare:1,cast:0});if(eye===0){B.line(b,0,[[e-3,-25],[e-1,-24],[e+1,-24],[e+3,-25]],1);B.line(b,2,[[e-2,-27],[e+2,-27]],1);}
    else{B.blob(b,e,-24.6,3.2,eye>1?2.4:1.3,{lv:0,bare:1,cast:0});B.line('gold',2,[[e-1,-24.6],[e+1,-24.6]],1);if(eye>1){B.line('gold',3,[[e-1,-25.6],[e,-25.6]],1);B.line('gold',2,[[e-1,-23.6],[e+1,-23.6]],1);}}
    B.line(b,1,[[e-s*1,-20],[e+s*3,-17],[e+s*3,-12]],1);}
  B.poly(b,[[-2,-29],[2,-29],[4,-18],[3,-15],[-3,-15],[-4,-18]],{edge:1,dark:2,lv:2,cast:2,soft:1});
  B.line(b,0,[[-7,-10],[-4,-9],[0,-9.6],[4,-9],[7,-10]],1);B.line(b,1,[[-5,-7],[0,-6],[5,-7]],1);B.line(b,3,[[-5,-11],[-1,-11]],1);
  /* moss: brows, beard, roots */
  forB([[-9,-33,3.6,1.6],[8,-33.4,3.2,1.5],[-6,-5,3,2.4],[-1,-3.6,3.4,3],[5,-5,3,2.4],[0,0.4,2,2.4],[-25,1,3.6,1.8],[24,0,3.6,1.8],[-13,-14,2,2.8]],(x,y,p,q)=>B.blob('leaf',x,y,p,q,{cast:1,soft:1}));
  /* the crown in front, open over the face */
  forB([[0,-80,13],[-20,-73,13],[21,-74,13],[-34,-61,11],[35,-62,11],[-31,-48,8],[32,-49,8],[-13,-58,12],[14,-59,12],[-7,-45,7],[8,-46,7],[0,-66,12]],(x,y,r)=>puff(x,y,r,0));
  forB([[-33,-42,6],[34,-43,5],[-18,-47,5],[21,-48,6]],(x,y,n)=>{B.line('leaf',2,[[x,y],[x,y+n]]);B.line('leaf',0,[[x+1,y],[x+1,y+n]]);B.dot('leaf',3,x,y+n-1);});
  return B.done(FPAL);}
const rand0=s=>()=>(s=s*16807%2147483647)/2147483647;
/* it looks at you for a moment, once in a while */
function drawElder(x,y){const q=(time+x*0.13)%11,e=q<0.25?1:q<1.5?2:q<1.75?1:0;shadow(x+6,y+4,92,18);putBoss0(tpic('elder'+e,()=>elderDraw(e)),x,y);}
/* an owl of stone that nobody remembers, half eaten by moss */
function owlDraw(){const B=bossPad(36,46,18,39),s='stone';
  B.poly(s,[[-9,-4],[9,-4],[12,4],[-12,4]],{edge:1,dark:2});B.line(s,1,[[-10,0],[11,0]],1);forB([[-5],[1],[6]],x=>B.line(s,0,[[x,1],[x,3]],1));
  /* body with breast feathers, folded wings, toes */
  B.blob(s,0,-12,8,10);for(const y of [-14,-11,-8,-5])for(let x=-4+(y%2?0:2);x<5;x+=4)B.line(s,1,[[x-1,y],[x,y+1],[x+1,y]],1);
  B.poly(s,[[-10,-17],[-7,-20],[-5,-10],[-7,-3],[-10,-8]],{edge:1,dark:1,lv:2});B.poly(s,[[10,-17],[7,-20],[5,-10],[7,-3],[10,-8]],{edge:1,dark:1,lv:1});forB([[-3],[2]],x=>B.map(['1.1.1','00000'],{1:[s,3],0:[s,0]},x-1.6,-4));
  /* the head: two tufts, two round eyes, a beak */
  B.poly(s,[[-9,-36],[-3,-30],[-8,-26]],{edge:1,dark:1});B.poly(s,[[9,-36],[3,-30],[8,-26]],{edge:1,dark:1,lv:1});B.blob(s,0,-25,9.4,7);B.poly(s,[[-6,-31],[6,-31],[1.6,-26],[-1.6,-26]],{edge:1,dark:1,lv:1,cast:0,soft:1});
  for(const e of [-1,1]){B.blob(s,e*4.4,-25,3.7,3.7,{lv:3,cast:0});B.blob(s,e*4.4,-25,2,2,{lv:0,bare:1,cast:0});B.dot(s,2,e*4.4-1,-25.6);}B.poly(s,[[-1.6,-25],[1.6,-25],[0,-20.6]],{edge:1,dark:1,lv:2,cast:0});
  B.line(s,0,[[8,-29],[5,-31],[4,-30]],1);B.line(s,0,[[4,-17],[1,-13],[3,-10],[1,-7]],1);
  forB([[-6,-31.6,3.6,1.6],[-9,-13,2,3.4],[8,-6,2.8,2],[-9,2,3.4,1.8],[9,3,2.4,1.4]],(x,y,a,b)=>B.blob('leaf',x,y,a,b,{cast:1}));B.line('leaf',2,[[-9,-9],[-9,-6]]);B.line('leaf',2,[[-9,-30],[-9,-27]]);
  return B.done(FPAL);}
function drawMossStatue(x,y){shadow(x+3,y+3,32,8);putBoss0(tpic('owl',owlDraw),x,y);}

/* ---------- a cauldron with a brew: 0 green, 1 violet, 2 amber ---------- */
const BREW=[['#123f45','#1f8a50','#62d24a','#dcf78a'],['#3a1a62','#8a35c8','#d070f0','#ffd0ff'],['#6e2430','#d8641f','#ffb02a','#fff0a0']];
function cauldronDraw(v,f){const B=bossPad(26,30,13,25),bub=(x,y,k)=>{if(k===1)B.dot('brew',3,x,y);else if(k===2)B.map(['.00.','0320','0220','.00.'],{0:['brew',1],2:['brew',2],3:['brew',3]},x-1,y-1);else if(k===3)forB([[-1,-1],[2,-1],[0,-3]],(a,b)=>B.dot('brew',3,x+a,y+b));};
  forB([[-7,2,4,-1],[7,2,-4,-1]],(a,b,c,d)=>B.tube('wood',[[a,b,1.4],[c,d,1.2]],{cast:0}));B.map(['..3..','.323.','32123','.111.'],{1:['fire',1],2:['fire',2],3:['fire',3]},-3+[0,1,0,-1][f],-2);
  B.blob('pot',0,-8,9,7.4);for(const e of [-1,1]){B.blob('pot',e*9,-10,1.8,2.4,{cast:0});B.dot('pot',0,e*9,-10);}
  B.blob('pot',0,-13.6,9.6,3.4,{lv:2});B.blob('brew',0,-13.8,7.8,2.2,{lv:1,cast:0});B.blob('brew',-0.4,-14,6.4,1.4,{lv:2,bare:1,cast:0});
  forB([[-4,-14,0],[3,-14,1],[0,-15,2],[-1,-13,3]],(x,y,o)=>bub(x,y,(f+o)%4));
  B.line('brew',2,[[6,-12],[6,-9+(f>1?1:0)]],1);B.dot('brew',3,6,-9+(f>1?1:0),1);return B.done({pot:[WLINK,'#3a3560','#5f6488','#a3b4b8'],wood:[WLINK,'#6e3a30','#b0703c','#b0703c'],fire:['#6e3a30','#e8562a','#ff9d2a','#ff9d2a'],brew:[WLINK,...(BREW[v]||BREW[0]).slice(1)]});}
function drawCauldron(x,y,v){const f=beat(4,5,Math.round(x/T));shadow(x+2,y+2,22,6);putBoss0(tpic('caul'+(v||0)+f,()=>cauldronDraw(v||0,f)),x,y);if(Math.random()<0.03)emit(x+rnd(-10,10),y-40,1,BREW[v||0][2],10,0.9,3,-26);}

/* ---------- a bomb on the ground. x, y: where it lies. big: iron bands and an ember inside. f 0 to 2: the spark on the fuse ---------- */
const BOMBP={ball:[WLINK,'#34325c','#565a86','#b4bccc'],iron:[WLINK,'#565a86','#93a0b8','#e8ecdf'],rope:[WLINK,'#8a4a34','#c98a4a','#c98a4a'],fire:['#8a2a34','#ff5a2a','#ff9d2a','#fff09a']};
function bombDraw(big,f){const B=bossPad(30,34,14,28),r=big?7.2:5.2,y=-r+1,tx=big?6:5,ty=y-r-(big?6:5);
  /* fuse and spark. The spark is a small star that turns */
  B.line('rope',0,[[1,y-r],[2,ty+1],[tx,ty-1]]);B.line('rope',2,[[0,y-r],[1,ty+1],[tx-1,ty]]);
  B.blob('ball',0,y,r,r);B.poly(big?'iron':'ball',[[-2,y-r-2],[2,y-r-2],[2,y-r+1],[-2,y-r+1]],{edge:1,dark:1,lv:2,cast:1});
  if(big){B.poly('iron',[[-7.4,y-1.5],[7.4,y-1.5],[7.4,y+1.5],[-7.4,y+1.5]],{edge:1,dark:1,cast:1});for(const x of [-5.5,5])B.dot('iron',0,x,y,1);
    B.blob('iron',0,y,3.8,3.8,{cast:0});B.blob('fire',0,y,2.6,2.6,{lv:f===1?2:1,bare:1,cast:0});B.blob('fire',0,y,1.4,1.4,{lv:3,bare:1,cast:0});}
  B.map([['..o..','..y..','oywyo','..y..','..o..'],['o...o','.yoy.','.owo.','.yoy.','o...o'],['.....','..y..','.ywy.','..yo.','...o.']][f],{o:['fire',1],y:['fire',2],w:['fire',3]},tx-2,ty-3);
  if(f!==0)B.dot('fire',f===1?2:1,tx+(f===1?4:-3),ty+(f===1?1:-4));
  return B.done(BOMBP);}
function drawBomb(x,y,big,f){f=((f||0)|0)%3;shadow(x+2,y+2,big?20:15,big?6:5);putBoss0(tpic('bomb'+(big?1:0)+f,()=>bombDraw(big?1:0,f)),x,y);}

/* ---------- the same pictures as pieces to place. art() puts its own dark line around a piece, so the outer one comes off first ---------- */
function padPiece(g,a,low){const w=a.c.width,h=a.c.height,c=makeCanvas(w,h),q=c.getContext('2d',{willReadFrequently:true});q.drawImage(a.c,0,0);const im=q.getImageData(0,0,w,h),d=im.data,o=new Uint8Array(w*h);for(let i=0;i<w*h;i++)o[i]=d[i*4+3]?1:0;const at=(x,y)=>x>=0&&y>=0&&x<w&&y<h&&o[y*w+x];
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=(y*w+x)*4;if(d[i+3]&&d[i]+d[i+1]+d[i+2]<200&&!(at(x-1,y)&&at(x+1,y)&&at(x,y-1)&&at(x,y+1)))d[i+3]=0;}
  q.putImageData(im,0,0);const s=g.imageSmoothingEnabled;g.imageSmoothingEnabled=false;g.drawImage(c,-a.ox*PS,-(a.oy+low)*PS,w*PS,h*PS);g.imageSmoothingEnabled=s;}
/* GAME */
/* cartst: {w:2,h:2,block:1,aw:120,ah:120}. cauldron: {block:1,aw:50,ah:65,vars:3} */
Object.assign(GART,{cartst:g=>padPiece(g,cartDraw(1),7),cauldron:(g,v)=>padPiece(g,cauldronDraw((v||0)%3,1),4)});
