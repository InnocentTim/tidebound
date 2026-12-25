/* ================= THE REEF TITAN: a temple that stood up =================
   Sandstone, grown over with coral, a carved mask for a face and temple doors for a chest. Drawn on the same pad as the other
   bosses (bosses.js), so the light, the outlines and the twelve colours are the same. The shield is drawn on its own: eight signs in
   an arch around it, two elements in turn, one sign gone for every eighth that is broken. The wells show the same four signs. */
const TPAL=(mad,k,heal)=>{const ink='#1d0f33',eye=mad?'#ff4a1f':'#3df0d8',lite='#fff0c4';return{
  stone:mad?[ink,'#5c2250','#b0573f','#ffb46e']:[ink,'#6b4263','#c08a5e','#f3d594'],
  coral:heal?[ink,'#1f6b3a','#4fc04a','#c8f06a']:[ink,'#8f1f5c','#e8447a','#ffa08a'],
  bone:[ink,mad?'#5c2250':'#6b4263','#dcb98a',lite],glow:[ink,eye,eye,lite],
  wound:[ink,k.wound||eye,k.wound||eye,lite],hat:[ink,k.hat||'#dcb98a',k.hat||'#dcb98a',lite]};};
/* a branch of coral: a stem, twigs, round ends. a: its angle, n: its length */
function reefTwig(B,x,y,a,n,r){const e=(d,l)=>[x+Math.cos(a+d)*l,y+Math.sin(a+d)*l];
  for(const [d,u,v] of [[0.62,0.42,0.86],[-0.66,0.5,0.92]]){const p=e(0,n*u),q=[p[0]+Math.cos(a+d)*n*v*0.55,p[1]+Math.sin(a+d)*n*v*0.55];B.tube('coral',[[...p,r*0.75],[...q,r*0.6]],{cast:0});B.blob('coral',q[0],q[1],r*0.95,r*0.95,{cast:0});}
  const q=e(0.06,n);B.tube('coral',[[x,y,r],[...e(-0.05,n*0.5),r*0.9],[...q,r*0.7]],{cast:0});B.blob('coral',q[0],q[1],r*1.1,r*1.1,{cast:0});}
/* what grows flat on the stone */
function reefPatch(B,x,y,r){for(const [a,b,q] of [[-0.9,0.25,0.62],[0.85,0.3,0.6],[0,0,0.85],[0.35,-0.75,0.5],[-0.55,-0.6,0.52]])B.blob('coral',x+a*r,y+b*r,r*q,r*q*0.85,{cast:1});for(const [a,b] of [[0,0],[-0.9,0.2],[0.85,0.3]])B.dot('coral',0,x+a*r,y+b*r,1);}
/* a broken temple column, leaning */
function reefPillar(B,x,y,a,b,r,broken){const L=(u,v)=>[x+(a-x)*u+v*r,y+(b-y)*u];
  B.poly('stone',[L(0,-1),L(0,1),L(1,1),L(1.02,0.3),L(0.93,-0.1),L(1.04,-0.6),L(0.96,-1)],{edge:1,dark:3,cast:1});for(const v of [-0.35,0.25])B.line('stone',1,[L(0.04,v),L(0.9,v)],1);
  if(!broken)B.poly('stone',[L(0.96,-1.45),L(0.96,1.45),L(1.1,1.45),L(1.12,-1.45)],{cast:1});}
/* m: calm, raise (slam), down (the blow), open (toll), low (about to run), run, plant (spout), kneel. F: the side it leads with */
function titanDraw(k,m,f,F,mad,heal){
  const B=bossPad(152,140,76,120,0.88),up=[0,0,1,1][f],low=m==='low'||m==='run',step=m==='run'?[6,0,-6,0][f]:0;
  const ty=5+(m==='down'?9:m==='kneel'?14:low?8:m==='plant'?5:m==='raise'?-3:0)-(m==='run'?[0,2,0,2][f]:up),lx=low?F*7:m==='plant'?F*4:0,open=m==='kneel'?2:m==='open'?2:mad?1:0;
  const seam=(p,l)=>B.line('stone',l===undefined?1:l,p,1);
  /* on its back: columns of the temple it slept in, and a reef */
  reefTwig(B,-36+lx*0.6,-72+ty,-2.0,32,3.4);reefTwig(B,38+lx*0.6,-74+ty,-1.2,28,3.4);reefTwig(B,-48+lx*0.6,-68+ty,-2.6,20,2.8);reefTwig(B,50+lx*0.6,-70+ty,-0.55,19,2.8);if(heal){reefTwig(B,-6+lx,-80+ty,-1.75,34,3);reefTwig(B,10+lx,-80+ty,-1.3,30,3);}
  reefPillar(B,-19+lx*0.7,-62+ty,-22+lx,-104+ty+(k.scar>1?16:0),6,k.scar>1);reefPillar(B,19+lx*0.7,-62+ty,25+lx,-96+ty+(k.scar>0?6:0),6.5,k.scar>0);
  if(k.scar>2){B.tube('bone',[[8,-66+ty,1.4],[10,-88+ty,1.4],[13,-104+ty,1.4]],{cast:1});B.tube('bone',[[7,-103+ty,1],[13,-104+ty,1.7],[19,-101+ty,1]],{cast:0});}
  /* legs: two pillars that learned to walk */
  for(const s of [-1,1]){const q=Math.max(0,s*step),kn=m==='kneel'&&s===F;
    if(kn){B.blob('stone',s*22,1,19,12);B.poly('stone',[[s*22-15,4],[s*22+15,4],[s*22+18,13],[s*22-18,13]],{cast:1});B.line('stone',0,[[s*22-6,-6],[s*22-2,0],[s*22+4,-2]],1);}
    else{const x=s*(20+(low?3:0)),y=-q,t=-24+ty*0.7;B.poly('stone',[[x-13,t],[x+13,t],[x+15,y+1],[x+13,y+5],[x-13,y+5],[x-15,y+1]],{edge:2,dark:4});seam([[x-13,(t+y)/2],[x+13,(t+y)/2]]);seam([[x-3,t+2],[x-3,(t+y)/2]]);seam([[x+5,(t+y)/2],[x+5,y+3]]);
      B.poly('stone',[[x-15,y+2],[x+15,y+2],[x+19,y+9],[x+18,y+14],[x-18,y+14],[x-19,y+9]],{edge:1,dark:2});for(const v of [-7,0,7])B.poly('stone',[[x+v-3.4,y+7],[x+v+3.4,y+7],[x+v+3.8,y+14],[x+v-3.8,y+14]],{edge:1,dark:1,cast:0});
      B.blob('coral',x+s*12,y+1,3.2,2.6,{cast:0});B.blob('coral',x+s*8,y+3,2.2,2,{cast:0});}}
  /* the trunk, laid in blocks */
  B.poly('stone',[[lx*0.4-24,-34+ty],[lx*0.4+24,-34+ty],[lx*0.4+27,-9+ty],[lx*0.4-27,-9+ty]],{lv:1,edge:1});
  B.blob('stone',lx*0.5,-53+ty,40,27,{lo:-0.04});
  for(const [y,a] of [[-40,35],[-32,28]])seam([[lx*0.5-a,y+ty],[lx*0.5+a,y+ty]]);for(const [x,y] of [[-24,-40],[25,-40],[-30,-49],[31,-49],[-19,-32],[20,-32]])seam([[lx*0.5+x,y+ty],[lx*0.5+x,y+8+ty]]);
  /* ribs of the old roof press out at the waist */
  for(const s of [-1,1])for(const q of [0,1])B.tube('stone',[[lx*0.4+s*12,-27+q*7+ty,2.4],[lx*0.4+s*22,-26+q*7+ty,2.4],[lx*0.4+s*29,-31+q*7+ty,1.6]],{cast:1});
  /* a belt of rope and what it took from you */
  B.tube('bone',[[lx*0.4-27,-20+ty,1.8],[lx*0.4,-13+ty,2],[lx*0.4+27,-20+ty,1.8]],{lv:1,cast:1});
  if(k.took)for(let i=0;i<Math.min(3,k.took);i++)skull(B,k,lx*0.4+[-3.5,-19,12][i],-12+ty+[1,-3,-3][i]);
  /* the doors in its chest. Behind them the heart */
  const cx0=lx*0.55-(m==='kneel'?F*6:0),cy0=-37+ty;
  B.poly('stone',[[cx0-15,cy0+16],[cx0-15,cy0-10],[cx0-9,cy0-18],[cx0+9,cy0-18],[cx0+15,cy0-10],[cx0+15,cy0+16]],{lv:3,edge:1,dark:2});
  const door=[[cx0-12,cy0+14],[cx0-12,cy0-9],[cx0-7,cy0-15],[cx0+7,cy0-15],[cx0+12,cy0-9],[cx0+12,cy0+14]];
  if(open){B.poly('glow',door,{lv:0,flat:1,bare:1,cast:0});const h=open===2?(m==='kneel'?[10,11,12,11]:[9,10,11,10])[f]:[4,4.6,5,4.6][f];
    if(open===2){for(const [a,b,c,d] of [[-7,-9,-12,-14],[7,-8,11,-13],[-8,5,-12,9],[8,6,12,10],[0,-9,1,-15],[1,9,0,14]])B.tube('coral',[[cx0+a*0.6,cy0+b*0.6,2],[cx0+c,cy0+d,1.2]],{cast:0});
      B.blob('glow',cx0,cy0,h,h*0.95,{lv:2,cast:0});B.blob('glow',cx0-1.5,cy0-1.5,h*0.5,h*0.45,{lv:3,bare:1,cast:0});B.line('glow',0,[[cx0+2,cy0-h+1],[cx0-1,cy0-2],[cx0+3,cy0+2],[cx0+1,cy0+h-2]],1);
      /* the leaves stand open */for(const s of [-1,1]){B.poly('stone',[[cx0+s*13,cy0-10],[cx0+s*22,cy0-16],[cx0+s*22,cy0+15],[cx0+s*13,cy0+14]],{edge:1,dark:2});B.line('stone',1,[[cx0+s*18,cy0-10],[cx0+s*18,cy0+11]],1);}}
    else{for(const s of [-1,1]){B.poly('stone',[[cx0+s*3,cy0-14],[cx0+s*8,cy0-14],[cx0+s*12,cy0-9],[cx0+s*12,cy0+14],[cx0+s*3,cy0+14]],{edge:1,dark:2,cast:0});B.line('stone',0,[[cx0+s*7,cy0-4],[cx0+s*7,cy0+6]],1);}B.line('glow',2,[[cx0-1,cy0-12],[cx0-1,cy0+12]]);B.line('glow',2,[[cx0,cy0-13],[cx0,cy0+13]]);B.line('glow',3,[[cx0,cy0-5],[cx0,cy0+4]]);}}
  else{B.poly('stone',door,{lv:2,edge:1,dark:2,cast:0});B.line('stone',0,[[cx0,cy0-14],[cx0,cy0+13]],1);for(const s of [-1,1]){B.line('stone',1,[[cx0+s*6,cy0-9],[cx0+s*6,cy0+10]],1);B.line('stone',0,[[cx0+s*3,cy0-1],[cx0+s*3,cy0+3]],1);}
    B.map(['.ee.','ewwe','.ee.'],{e:['glow',2],w:['glow',3]},cx0-1.5,cy0-9);}
  /* arms: [elbow, wrist] on each side, s -1 left, 1 right */
  const A=s=>{const lead=s===F;return m==='raise'?[[s*56,-70+ty],[s*38,-94+ty,-1]]:m==='down'?[[s*49,-32+ty],[s*24,1,1]]:m==='open'?[[s*58,-50+ty],[s*57,-24+ty,1]]:m==='kneel'?[[s*50,-28+ty],[s*50,3,2]]:
    low?(lead?[[s*56,-30+ty],[s*42,-8+ty+(m==='run'?-step*0.4:0),1]]:[[s*50,-48+ty],[s*55,-20+ty+step*0.5,1]]):m==='plant'&&lead?[[s*54,-34+ty],[s*46,1,3]]:[[s*56,-44+ty],[s*53,-6-up,1]];};
  const arm=s=>{const lead=low&&s===F,sx=s*39+lx*(lead?1:0.7),sy=-66+ty+(lead?13:0),[e,h]=A(s),q=h[2],w=m==='plant'&&s===F;
    B.tube('stone',[[sx,sy,11],[e[0],e[1],10],[h[0],h[1]-(q<0?-9:9),10.5]]);
    /* cuffs of coral at the elbow */
    for(const [a,b] of [[-6,-3],[0,-6],[6,-2],[-2,3],[5,4]])B.blob('coral',e[0]+a,e[1]+b,3.2,2.8,{cast:1});
    if(k.guard==='slash')for(const t of [0.35,0.75]){const x=e[0]+(h[0]-e[0])*t,y=e[1]+(h[1]-e[1])*t;B.poly('bone',[[x-12,y-4],[x+12,y-4],[x+10,y+4],[x-10,y+4]],{lv:2,edge:1,dark:1});B.poly('bone',[[x+s*10,y-3],[x+s*10,y+3],[x+s*18,y-2]],{lv:3,flat:1,cast:0});}
    if(k.guard==='magic')for(const [a,b,c,d,r] of [[-5,-3,-6,-25,4.5],[6,0,13,-18,5],[2,-3,5,-31,6]])crystal(B,'bone',e[0]+s*a,e[1]+b,e[0]+s*c,e[1]+d,r);
    /* the fist: one block and four fingers of stone. In the ground only the wrist is seen, and broken floor around it */
    const x=h[0],y=h[1];
    if(w){B.poly('stone',[[x-13,y-10],[x+13,y-10],[x+14,y+9],[x-14,y+9]],{edge:2,dark:3});for(const [a,b,r] of [[-17,8,5],[-9,12,4.4],[0,13,5],[9,12,4.4],[17,8,5],[-22,3,3],[23,3,3]])B.poly('stone',[[x+a-r,y+b+r*0.7],[x+a-r*0.4,y+b-r],[x+a+r*0.7,y+b-r*0.6],[x+a+r,y+b+r*0.7]],{cast:1});for(const a of [-9,2,10])B.line('glow',2,[[x+a,y+7],[x+a+[1,-1,1,0][f],y-3-f%2]],1);return;}
    B.poly('stone',[[x-13,y-9],[x+12,y-10],[x+15,y+3],[x+13,y+11],[x-13,y+11],[x-15,y+2]],{edge:2,dark:3});
    if(q===2)for(let i=0;i<4;i++)B.tube('stone',[[x-10+i*7,y+7,3.6],[x-12+i*8,y+12,3]],{cast:1});else for(let i=0;i<4;i++)B.blob('stone',x-10.5+i*7,y+(q<0?-7:9),4.2,5,{cast:1});
    B.line('stone',0,[[x-7,y-6],[x-3,y-1],[x+1,y-3],[x+7,y+2]],1);if(mad)B.line('glow',2,[[x-7,y-5],[x-3,y],[x+1,y-2],[x+7,y+3]],1);
    if(k.guard==='arrow'){const v=[];for(let i=0;i<=10;i++){const t=Math.PI*(1.06+i/10*0.88),r=i%2?18:15.5;v.push([x+Math.cos(t)*r*0.95,y-3+Math.sin(t)*r]);}B.poly('bone',[...v,[x+5,y+8],[x-5,y+8]]);for(const a of [-9,-3,3,9])B.line('bone',1,[[x+a*0.3,y+6],[x+a,y-12]],1);}};
  const shoulder=s=>{const lead=low&&s===F,x=s*39+lx*(lead?1:0.7),y=-70+ty+(lead?13:0),R=lead?24:20;
    B.blob('stone',x,y,R,R*0.8,{rot:s*0.3});seam([[x-R*0.7,y+4],[x,y+7],[x+R*0.7,y+3]]);B.line('stone',0,[[x-4,y-R*0.7],[x-1,y-5],[x-5,y+1],[x-1,y+6]],1);B.line('stone',0,[[x-1,y-5],[x+6,y-3],[x+9,y+2]],1);for(const [a,b,q] of [[-11,-2,2.4],[-7,3,1.7],[10,7,1.8]]){B.blob('bone',x+a,y+b,q,q,{cast:0});B.dot('bone',0,x+a,y+b);}
    reefPatch(B,x+s*6,y-R*0.55,heal?9:6.5);if(heal)reefPatch(B,x-s*6,y+4,6);if(mad)B.line('glow',2,[[x-3,y-R*0.6],[x,y-5],[x-4,y+1],[x,y+6]],1);
    if(k.wound&&s===-F)gash(B,x,y+1,1);};
  /* the side away from you first when it runs */
  for(const s of low?[-F,F]:[-1,1]){if(m!=='raise'&&!(low&&s===F))arm(s);shoulder(s);}
  if(low)titanMask(B,k,m,f,mad,lx*1.3,-60+ty,heal);
  for(const s of [-1,1])if(m==='raise'||(low&&s===F))arm(s);
  if(!low)titanMask(B,k,m,f,mad,m==='kneel'?F*19:lx,(m==='kneel'?-75:m==='open'?-78:m==='down'?-66:-71)+ty,heal);
  return B.done(TPAL(mad,k,heal));}
/* the mask: a calm stone face from the temple. Something looks out from behind it, and when it is angry the mask is not enough */
function titanMask(B0,k,m,f,mad,x,y,heal){
  /* the plan of the mask is drawn a quarter larger, around its middle */
  const Z=1.25,X=q=>x+(q-x)*Z,Y=q=>y+(q-y)*Z,B={poly:(t,p,o)=>B0.poly(t,p.map(([a,b])=>[X(a),Y(b)]),o),line:(t,l,p,o)=>B0.line(t,l,p.map(([a,b])=>[X(a),Y(b)]),o),blob:(t,a,b,c,d,o)=>B0.blob(t,X(a),Y(b),c*Z,d*Z,o),tube:(t,p,o)=>B0.tube(t,p.map(([a,b,c])=>[X(a),Y(b),c*Z]),o),dot:(t,l,a,b,o)=>B0.dot(t,l,X(a),Y(b),o),map:(rows,key,a,b,o)=>B0.map(rows,key,X(a),Y(b),o)};const jaw=mad||m==='raise'||m==='run'||m==='down'?1:0,hot=m!=='calm'&&m!=='kneel';
  /* a beard of coral, always moving a little */
  for(const [i,q] of [-10,10,-6,6,0].entries()){const s=[0,1.4,0,-1.4][(f+i)%4],l=[9,8,13,12,15][i]+jaw*4;B.tube('coral',[[x+q*0.9,y+8,3],[x+q+s,y+8+l*0.6,2.4],[x+q*1.25+s*1.5,y+8+l,1]],{cast:1});}
  /* headdress */
  for(const [a,h] of [[-14,9],[14,9],[-8,13],[8,13],[0,16]])B.poly('stone',[[x+a-3.6,y-11],[x+a+3.6,y-11],[x+a*1.18+2,y-11-h],[x+a*1.18-2,y-11-h]],{edge:1,dark:2,cast:1});
  if(jaw){B.blob('glow',x,y+10,11,9,{lv:0,cast:0});B.blob('glow',x,y+12,5,4,{lv:2,bare:1,cast:0});fangs(B,[[x-8,y+6,7,1.9],[x-3,y+6,9,2],[x+3,y+6,7,1.9],[x+8,y+6,9,2]],1);fangs(B,[[x-6,y+18,7,1.9],[x,y+19,8,2],[x+6,y+18,7,1.9]],-1,2);}
  B.poly('stone',jaw?[[x-16,y-10],[x+16,y-10],[x+17,y+1],[x+13,y+8],[x+7,y+6],[x+2,y+9],[x-4,y+6],[x-12,y+9],[x-17,y+1]]:[[x-16,y-10],[x+16,y-10],[x+17,y+2],[x+12,y+13],[x+6,y+18],[x-6,y+18],[x-12,y+13],[x-17,y+2]],{edge:1,dark:3,lv:2});
  B.poly('stone',[[x-18,y-13],[x+18,y-13],[x+17,y-7],[x+3,y-5],[x-3,y-5],[x-17,y-7]],{lv:2,edge:1,dark:2});for(const a of [-11,-4,3,10])B.dot('stone',0,x+a,y-10,1);
  /* eyes, deep and slanted */
  const one=k.scar>1;for(const s of [-1,1]){const e=x+s*8.5;B.poly('stone',[[e-s*5.5,y-1],[e+s*5.5,y-5],[e+s*5.5,y+2],[e+s*1,y+4],[e-s*5,y+3]],{lv:0,flat:1,cast:0,bare:1});
    if(one&&s>0){B.line('stone',3,[[e-4,y-6],[e+3,y+6]],1);B.line('stone',1,[[e-3,y-6],[e+4,y+6]],1);continue;}
    if(m==='kneel')B.map(['e...e','.e.e.','..e..','.e.e.','e...e'],{e:['glow',2]},e-2,y-2.5);else B.map(hot||mad?['....ee.','..eeewe','.eewwee','eewwee.','.eeee..']:['.......','...eeee','.eewwe.','..eee..'],{e:['glow',2],w:['glow',3]},s>0?e-3.4:e-2.6,y-3,s<0);}
  /* nose, and tears of glow that ran down for a thousand years */
  B.poly('stone',[[x-2.4,y-6],[x+2.4,y-6],[x+3.4,y+5],[x-3.4,y+5]],{lv:2,edge:1,dark:2,cast:1});
  if(!jaw){B.line('stone',0,[[x-7,y+10],[x-3,y+9],[x+3,y+9],[x+7,y+10]],1);for(const a of [-5,-1,3])B.line('stone',0,[[x+a,y+9],[x+a,y+12]],1);B.line('stone',1,[[x-6,y+13],[x+6,y+13]],1);}
  const c=k.scar>0?[[x+3,y-13],[x+7,y-8],[x+3,y-3],[x+10,y+3],[x+6,y+9]]:[[x+9,y-13],[x+12,y-7],[x+10,y-4]];B.line('stone',0,c,1);if(mad||k.scar>0)B.line('glow',2,c.map(([a,b])=>[a+1,b]),1);
  if(heal){B.blob('coral',x-13,y-11,4.5,3.4,{cast:1});B.blob('coral',x+12,y+6,3.6,3,{cast:1});}}

/* ---------- the four elements as signs: a drop, a flame, a shard of ice, a bolt. 0 line, 1 shade, 2 middle, 3 light ---------- */
const ELSIGN={
  water:['......0......','.....020.....','.....020.....','....02220....','....03220....','...0322220...','...0322220...','..032222210..','..032222210..','.03322222210.','.03322222210.','.02322222110.','.02222222110.','..022221110..','...0111110...','....00000....'],
  fire:['......0......','.....010.....','.....0110....','..0..01210...','.010.012210..','.0110122210..','.0121222210.0','0122222321010','0122323322110','0123333332210','0123333332210','.01233333210.','.01123332110.','..011222110..','...0011100...','.....000.....'],
  frost:['......0......','.....030.....','.....0320....','....03220....','.0..033210.0.','030.032210030','0320032210320','.032032210210','.032032210210','..0303221110.','..0303221110.','...003221100.','....0322110..','....0322110..','.....02110...','......000....'],
  storm:['......00000..','.....033220..','....033220...','....03220....','...033220....','...03220000..','..0332222210.','..0333222210.','..000032210..','....032210...','....03210....','...032100....','...0210......','..0210.......','..010........','..00.........']};
const ELPAL={water:['#0c2358','#1b5fc4','#2f9ff5','#c9f3ff'],fire:['#520d2e','#cf2f1c','#ff7a24','#ffe27a'],frost:['#39387c','#8aa9f0','#cdeeff','#f8fbf0'],storm:['#4d260f','#d98414','#ffd62a','#fff7c0']};
const TPIC=new Map(),tpic=(id,f)=>{let a=TPIC.get(id);if(!a){if(TPIC.size>90)TPIC.clear();a=f();TPIC.set(id,a);}return a;};
/* a sign on a dark round plate, so it stands out against coral and stone */
function signDraw(el){const B=bossPad(24,24,12,12);B.blob('e',0,0,10.6,10.6,{lv:2});B.blob('e',0.6,0.6,9.6,9.6,{lv:1,bare:1,cast:0});B.blob('e',0,0,8.6,8.6,{lv:0,bare:1,cast:0});B.map(ELSIGN[el],{0:['e',0],1:['e',1],2:['e',2],3:['e',3]},-6,-8);return B.done({e:ELPAL[el]});}
/* ---------- the shield. Which two elements break it stands around it in big signs ---------- */
const SHKEL=[['water','fire'],['water','frost'],['water','storm'],['frost','fire']],SHCNT=8;
/* where sign i stands, in pixels from the feet; between two signs for the band. Upright they make an arch over it. Sideways the top of
   the screen is close, so there they stand in two rows beside it. They break from the ends, left and right in turn, the top one last */
const shAt=(u,L,q)=>{q=q||0;if(L){const s=u<3.5?-1:1,v=u<3.5?u:7-u;return[s*(72+q),-2-v*21];}const a=-Math.PI*(1.04-u/(SHCNT-1)*1.08);return[Math.cos(a)*(58+q),-49+Math.sin(a)*(55+q)];};
const SHORDER=[0,7,1,6,2,5,3,4];
const shLeft=p=>Math.max(0,Math.min(SHCNT,Math.ceil(p*SHCNT-0.001)));
/* the band behind the signs: two colours twisted together, only where both neighbours still stand */
function bandDraw(c,n,L){const B=bossPad(180,140,90,120),[a,b]=SHKEL[c],on=i=>SHORDER.indexOf(i)>=SHCNT-n;
  for(let i=0;i<SHCNT-1;i++)if(on(i)&&on(i+1)&&!(L&&i===3))for(const [el,q] of [[a,-1.8],[b,1.8]])B.tube(el,[0,1,2,3,4,5,6].map(j=>[...shAt(i+j/6,L,q*(j%2?1:-1)),1.6]),{cast:0,lv:2});
  return B.done(ELPAL);}
function drawShield(b,over){const c=b.shk;if(!(c>=0&&c<=3))return;const n=shLeft(b.shp===undefined?1:b.shp),L=land()?1:0;if(!n)return;
  if(!over){putBoss0(tpic('band'+c+n+L,()=>bandDraw(c,n,L)),b.x,b.y);return;}
  const f=beat(4,6);for(let i=0;i<SHCNT;i++){if(SHORDER.indexOf(i)<SHCNT-n)continue;const el=SHKEL[c][i%2],[x,y]=shAt(i,L);putBoss0(tpic('sg'+el,()=>signDraw(el)),b.x+Math.round(x)*PS,b.y+(Math.round(y)-((f+i)%4===0?1:0))*PS);}}

/* ---------- a well of one element: a stone bowl on a round step, the sign on its front. 48 x 48 pixels ---------- */
function wellDraw(el,on,f){const B=bossPad(48,48,24,36),st='stone';
  B.poly(st,[[-19,1],[19,1],[22,5],[22,10],[-22,10],[-22,5]],{lv:2,edge:1,dark:1});B.poly(st,[[-20,1],[20,1],[22,4.6],[-22,4.6]],{lv:3,flat:1,bare:1,cast:0});for(const x of [-11,0,11])B.line(st,1,[[x,6],[x,9]],1);
  B.poly(st,[[-9,-4],[9,-4],[13,3],[-13,3]],{edge:1,dark:3});B.poly(st,[[-18,-13],[18,-13],[17,-7],[11,-2],[-11,-2],[-17,-7]],{edge:1,dark:4});B.blob(st,0,-13,19,6,{lv:3});B.blob(st,0,-13,17,4.8,{lv:1,bare:1,cast:0});B.blob(st,0,-13,16,4.4,{lv:0,bare:1,cast:0});
  if(on){B.blob(el,0,-13.4,14,3.6,{lv:1,bare:1,cast:0});B.blob(el,0,-13.8,12,2.6,{lv:2,bare:1,cast:0});
    if(el==='fire')for(const [x,h,r] of [[-8,8,2.6],[8,9,2.6],[-3,14,3.4],[4,16,3.4]]){const s=[0,1,0,-1][(f+x+9)%4];B.poly(el,[[x-r,-13],[x+r,-13],[x+r*0.8,-13-h*0.5],[x+s*1.6,-13-h],[x-r*0.8+s*0.6,-13-h*0.55]],{lv:2,edge:1,dark:1,cast:0});B.line(el,3,[[x,-14],[x+s*0.5,-13-h*0.45]],1);}
    if(el==='water'){for(const [x,h,r] of [[-9,3,3.4],[9,3,3.4],[0,9,4.6]]){const u=h+[0,1,2,1][(f+x+9)%4];B.poly(el,[[x-r-2,-13],[x-r*0.6,-15-u*0.5],[x,-15-u],[x+r*0.6,-15-u*0.5],[x+r+2,-13]],{lv:2,edge:1,dark:1,cast:0});B.line(el,3,[[x-1,-15],[x-0.5,-13-u*0.8]],1);}for(const [x,y] of [[-6,-22],[7,-24],[0,-30]])B.blob(el,x,y+[0,-2,-3,-1][(f+x+9)%4],1.6,2,{cast:0});}
    if(el==='frost')for(const [x,h,a,r] of [[-9,9,-13,2.8],[9,10,13,2.8],[-4,14,-6,3],[5,13,7,3],[0,18,0,3.4]])B.poly(el,[[x-r,-12],[x+r,-12],[a+r*0.6,-12-h*0.7],[a,-13-h],[a-r*0.7,-12-h*0.7]],{lv:2,edge:1,dark:2,cast:0});
    if(el==='storm'){const g=f%2?-1:1;for(const p of [[[-9*g,-13],[-5*g,-19],[-8*g,-22],[-2*g,-29]],[[8*g,-13],[10*g,-18],[5*g,-21],[8*g,-27]],[[0,-13],[3*g,-17],[-1*g,-20],[2*g,-24]]]){for(let q=-1;q<2;q++)B.line(el,q?0:3,p.map(([x,y])=>[x+q,y]));B.line(el,2,p.map(([x,y])=>[x+1,y]));B.line(el,3,p);}}}
  B.map(ELSIGN[el],on?{0:[el,0],1:[el,1],2:[el,2],3:[el,3]}:{0:[st,0],1:[st,1],2:[st,1],3:[st,2]},-6,-10);
  return B.done({stone:on?['#1a1a3a','#2f6276','#58a8a0','#d9e6a8']:['#1a1a3a','#2f4c66','#527f88','#a3b89a'],...ELPAL});}
/* the feet of the well stand at x, y */
function drawWell(el,on,x,y){const f=on?beat(4,8):0;putBoss0(tpic('w'+el+(on?1:0)+f,()=>wellDraw(el,on,f)),x||0,y||0);}

/* GAME */
/* b.atk.type: slam (x, y, r, t, T), toll, walk (dx, dy, phase tele or go), spout (spots like the serpent's). b.shk, b.shp: the shield. b.heal: it heals */
const TMODES=['calm','raise','down','open','kneel','plant'];
function drawTitan(b){
  const a=b.atk,k=lookOf(b),mad=b.enraged?1:0,heal=b.heal?1:0,t=a&&a.type;if(t==='slam')b.fist=time+0.35;if(t==='walk'&&a.dx!==undefined)b.side=a.dx<0?-1:1;if(t==='spout'&&!b.sp0)b.side=P.x<b.x?-1:1;b.sp0=t==='spout';
  const tele=t==='walk'&&a.phase==='tele',m=b.big?(b.big.k?'open':'raise'):b.stag>0?'kneel':!a&&b.fist>time?'down':t==='slam'?'raise':t==='toll'?'open':t==='walk'?(tele?'low':'run'):t==='spout'?'plant':'calm',F=m==='low'||m==='run'||m==='plant'||m==='kneel'?b.side||1:1;
  const f=beat(4,m==='kneel'?3:m==='run'?10:mad?6:4),shake=t==='slam'||tele?[0,PS][beat(2,12)]:0;
  titanRing(b);shadow(b.x,b.y+PS*6,PS*52,PS*13);if(tele&&a.dx!==undefined)lane(b,a.dx,a.dy,340,0.2);if(t==='slam'&&a.r)spot(a,'255,93,115');
  if(m!=='kneel')drawShield(b,0);
  if(b.hurtT>0)cx.filter='brightness(1.7)';putBoss(bossPic('titan',k,m+f+F+mad+heal,()=>titanDraw(k,m,f,F,mad,heal)),b.x+shake,b.y);cx.filter='none';
  if(m!=='kneel')drawShield(b,1);
  bossAhead('titan',k,()=>[0,1].flatMap(e=>[...TMODES.map(q=>[q,1]),['low',-1],['low',1],['run',-1],['run',1],['plant',-1],['kneel',-1]].flatMap(([q,s])=>[0,1,2,3].map(n=>[q+n+s+e+0,()=>titanDraw(k,q,n,s,e,0)]))));
  if(t==='slam'&&a.r)spot(a,'255,93,115',1);if(t==='spout'&&a.spots)for(const s of a.spots)if(s.on&&!s.done)spot(s,'76,201,240',1);drawStance(b,b.r);
}

/* ---------- the Mender: a soft leafy creature that swims in and heals the Titan. Calm it is mint green with a golden heart, its eyes
   shut, and little plus signs rise from it. Angry it is red, its leaves are thorns and its eyes are open ---------- */
const MENDP=[{body:['#12363c','#2f9a6c','#74e39a','#e6ffc4'],leaf:['#12363c','#1f7d58','#3fbf62','#b4f070'],gold:['#8a4a1c','#f0a020','#ffd23f','#fff3b0']},
  {body:['#3a0f2c','#a8243c','#f0523c','#ffb070'],leaf:['#3a0f2c','#6a1c48','#a8243c','#f0523c'],gold:['#3a0f2c','#ff9d2a','#ffe26a','#fff3b0']}];
function menderDraw(f,mad){const B=bossPad(36,40,18,25,0.76),u=[0,-1,-1,0][f],w=[-4,-1,3,0][f],s=[0,1,0,-1][f];
  /* a tail that curls like a seahorse's */
  B.tube('body',[[0,-3+u,4.4],[1+s*0.5,3+u,3],[4+s,7+u,2],[7+s,5+u,1.5],[6+s,2.6+u,1.1]],{cast:0});
  /* two pairs of leaves for fins */
  for(const e of [-1,1]){const lv=e<0?2:1;
    if(mad){B.poly('leaf',[[e*5,-13+u],[e*11,-19+w],[e*19,-21+w],[e*14.6,-15+w],[e*19,-12+w],[e*12.6,-10+w*0.6],[e*14,-5+w*0.5],[e*6,-6+u]],{lv,edge:1,dark:1});B.line('leaf',3,[[e*7,-10+u],[e*16,-18+w]],1);}
    else{B.poly('leaf',[[e*5,-11+u],[e*9,-17+w],[e*14,-19+w],[e*18,-17+w],[e*17,-12+w],[e*12,-8+w*0.6],[e*6,-7+u]],{lv,edge:1,dark:1});B.poly('leaf',[[e*5,-6+u],[e*10,-6+w*0.4],[e*13,-2+w*0.4],[e*8,0+u],[e*4,-2+u]],{lv,edge:1,dark:1});B.line('leaf',3,[[e*7,-10+u],[e*15,-16+w]],1);}}
  /* round body, and what grows on its head */
  if(mad)for(const [x,h] of [[-5,6],[0,8],[5,6]])B.poly('leaf',[[x-2.4,-17+u],[x+2.4,-17+u],[x*1.5,-18-h+u]],{lv:2,edge:1,dark:1});
  else{B.line('leaf',0,[[-1,-19+u],[-1,-23+u]]);B.line('leaf',2,[[0,-19+u],[0,-23+u]]);B.line('leaf',0,[[1,-19+u],[1,-23+u]]);B.poly('leaf',[[0,-21+u],[-4,-25+u],[-8,-24+u],[-5,-20+u]],{lv:2,edge:1,dark:1,cast:0});B.poly('leaf',[[0,-21+u],[4,-25+u],[8,-24+u],[5,-20+u]],{lv:2,edge:1,dark:1,cast:0});B.blob('gold',0,-24.6+u,2.4,2.4,{cast:0});}
  B.blob('body',0,-11+u,8.6,8.4);
  /* the face */
  if(mad){for(const e of [-1,1])B.map(['0...','0y0.','0yy0','.00.'],{0:['body',0],y:['gold',3]},e<0?-6.2:1.4,-15+u,e>0);B.map(['.0000.','0y00y0','.0000.'],{0:['body',0],y:['gold',3]},-4,-8.6+u);}
  else{for(const e of [-1,1])B.map(['0..0','.00.'],{0:['body',0]},e<0?-6.2:1.4,-13.4+u);B.dot('body',0,-1,-10+u);B.dot('body',0,0,-10+u);B.dot('gold',1,-6,-10+u,1);B.dot('gold',1,5,-10+u,1);}
  /* the heart it gives away, and beats with */
  if(mad)B.map(['g.g','.g.','g.g'],{g:['gold',1]},-1.5,-5+u);else B.map(f%2?['.gg.gg.','gwggggg','ggggggg','.ggggg.','..ggg..','...g...']:['.......','.gg.gg.','.gwggg.','..ggg..','...g...','.......'],{g:['gold',2],w:['gold',3]},-4.4,-7.4+u);
  if(!mad)for(const [x,y,o] of [[-14,-20,0],[13,-24,2],[-10,-6,1]]){const k=(f+o)%4;if(k<3)B.map(k===1?['.0.','0g0','.0.']:['.g.','ggg','.g.'],{g:['gold',k===2?2:3],0:['gold',2]},x-1,y-k*2);}
  return B.done(MENDP[mad?1:0]);}
/* m.x, m.y as with the other swimmers; m.aggro: it leaves the Titan and comes for you */
function drawMender(m,f){f=((f||0)|0)&3;const mad=m.aggro?1:0;shadow(m.x,m.y+20,m.r,m.r*0.32);if(m.hurtT>0)cx.filter='brightness(1.7)';putBoss0(tpic('mend'+mad+f,()=>menderDraw(f,mad)),m.x,m.y+4);cx.filter='none';}
