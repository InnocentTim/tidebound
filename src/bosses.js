/* ================= BOSSES: big, drawn pixel by pixel, and different for every player =================
   Each boss is put together from parts on a small pad. Every pixel knows its material and how light it is, so the light
   always comes from the upper left and there are never more than 12 colours. What a boss remembers about a player
   (S.mem) decides which parts it has: scars, a wound, armour against a favourite skill, things it took. */

/* ---------- the pad. 0 is empty, else material * 4 + light + 1; light: 0 line, 1 shade, 2 middle, 3 light ----------
   K shrinks or grows the plan of a boss; the pixels stay the same size */
function bossPad(w,h,ox,oy,K){K=K||1;
  const v=new Uint8Array(w*h),mats=[],mi=m=>{let i=mats.indexOf(m);if(i<0)i=mats.push(m)-1;return i;};
  const at=(x,y)=>{const i=Math.floor(x*K+ox),j=Math.floor(y*K+oy);return i<0||j<0||i>=w||j>=h?-1:j*w+i;};
  /* put a finished shape down: one dark line around it, and a little shade on what lies below it */
  function lay(mat,lv,o,X0,Y0,X1,Y1){const m=mi(mat)*4+1,mt=(m-1)>>2,cast=o.cast===undefined?2:o.cast;
    X0=Math.max(1,X0-1);Y0=Math.max(1,Y0-1);X1=Math.min(w-2,X1+1);Y1=Math.min(h-2,Y1+1);
    if(cast)for(let y=Y0;y<=Y1;y++)for(let x=X0;x<=X1;x++)if(lv[y*w+x])for(let k=1;k<=cast+1&&y+k<h;k++){const i=(y+k)*w+x+1;if(!lv[i]&&v[i]&&(v[i]-1)%4>1)v[i]--;}
    for(let y=Y0;y<=Y1;y++)for(let x=X0;x<=X1;x++){const i=y*w+x;if(lv[i]){v[i]=m+lv[i]-1;continue;}if(o.bare)continue;
      const a=lv[i-w]||lv[i-1],b=lv[i+w]||lv[i+1];if(!a&&!b)continue;const u=v[i],same=u&&((u-1)>>2)===mt;if(same&&!a)continue;if(o.soft&&same){v[i]=m+1;continue;}v[i]=m;}}
  const lit=(nx,ny,o)=>{const z=Math.sqrt(Math.max(0,1-nx*nx-ny*ny)),l=-0.5*nx-0.68*ny+0.52*z+(o.lo||0);return l>0.8?3:l>0.2?2:1;};
  const P={w,h,v,
    blob(mat,cx,cy,rx,ry,o){o=o||{};cx*=K;cy*=K;rx=Math.max(1,rx*K);ry=Math.max(1,ry*K);const lv=new Uint8Array(w*h),c=Math.cos(o.rot||0),s=Math.sin(o.rot||0),q=Math.max(rx,ry)+1,X0=Math.max(0,Math.floor(cx-q+ox)),X1=Math.min(w-1,Math.ceil(cx+q+ox)),Y0=Math.max(0,Math.floor(cy-q+oy)),Y1=Math.min(h-1,Math.ceil(cy+q+oy));
      for(let y=Y0;y<=Y1;y++)for(let x=X0;x<=X1;x++){const dx=x+0.5-ox-cx,dy=y+0.5-oy-cy,a=(dx*c+dy*s)/rx,b=(dy*c-dx*s)/ry;if(a*a+b*b<=1)lv[y*w+x]=1+(o.lv!==undefined?o.lv:lit(a*c-b*s,b*c+a*s,o));}
      lay(mat,lv,o,X0,Y0,X1,Y1);return P;},
    /* a bent limb: points with a radius, joined smoothly */
    tube(mat,pts,o){o=o||{};const lv=new Uint8Array(w*h),best=new Float32Array(w*h).fill(9),n=pts.length,g=i=>pts[Math.max(0,Math.min(n-1,i))];let X0=w,Y0=h,X1=0,Y1=0;
      for(let i=0;i<n-1;i++){const a=g(i-1),b=g(i),c=g(i+1),d=g(i+2),N=Math.ceil(Math.hypot(c[0]-b[0],c[1]-b[1])*K*1.6)+1;
        for(let k=0;k<=N;k++){const t=k/N,f=q=>K*0.5*(2*b[q]+(c[q]-a[q])*t+(2*a[q]-5*b[q]+4*c[q]-d[q])*t*t+(3*b[q]-a[q]-3*c[q]+d[q])*t*t*t),X=f(0),Y=f(1),r=Math.max(0.72,(b[2]+(c[2]-b[2])*t)*K);
          for(let y=Math.max(0,Math.floor(Y-r+oy));y<=Math.min(h-1,Y+r+oy);y++)for(let x=Math.max(0,Math.floor(X-r+ox));x<=Math.min(w-1,X+r+ox);x++){const nx=(x+0.5-ox-X)/r,ny=(y+0.5-oy-Y)/r,e=nx*nx+ny*ny,j=y*w+x;if(e<=1&&e<best[j]){best[j]=e;lv[j]=1+(o.lv!==undefined?o.lv:r<1.3?2:lit(nx,ny,o));if(x<X0)X0=x;if(x>X1)X1=x;if(y<Y0)Y0=y;if(y>Y1)Y1=y;}}}}
      lay(mat,lv,o,X0,Y0,X1,Y1);return P;},
    /* a flat plate: light on the edge towards the light, shade on the other */
    poly(mat,pts,o){o=o||{};const lv=new Uint8Array(w*h),n=pts.length,L=o.lv===undefined?2:o.lv;let X0=w,X1=0,Y0=h,Y1=0;
      for(let y=0;y<h;y++){const Y=(y+0.5-oy)/K,xs=[];for(let i=0;i<n;i++){const a=pts[i],b=pts[(i+1)%n];if((a[1]<=Y)!==(b[1]<=Y))xs.push(a[0]+(Y-a[1])/(b[1]-a[1])*(b[0]-a[0]));}xs.sort((a,b)=>a-b);
        for(let k=0;k+1<xs.length;k+=2)for(let x=Math.max(0,Math.ceil(xs[k]*K+ox-0.5));x<w&&x+0.5-ox<xs[k+1]*K;x++){lv[y*w+x]=1+L;if(x<X0)X0=x;if(x>X1)X1=x;if(y<Y0)Y0=y;if(y>Y1)Y1=y;}}
      if(!o.flat){const e=o.edge||1,d=o.dark||2,src=lv.slice(),q=(x,y)=>x>=0&&y>=0&&x<w&&y<h&&src[y*w+x];for(let y=Y0;y<=Y1;y++)for(let x=X0;x<=X1;x++)if(src[y*w+x]){if(!q(x-e,y)||!q(x,y-e))lv[y*w+x]=1+Math.min(3,L+1);else if(!q(x+d,y)||!q(x,y+d))lv[y*w+x]=1+Math.max(1,L-1);}}
      lay(mat,lv,o,X0,Y0,X1,Y1);return P;},
    dot(mat,l,x,y,on){const i=at(x,y);if(i>=0&&(!on||v[i]))v[i]=mi(mat)*4+1+l;return P;},
    /* a one pixel line. on: only where something is already drawn */
    line(mat,l,pts,on){const m=mi(mat)*4+1+l;for(let k=0;k+1<pts.length;k++){const a=pts[k],b=pts[k+1],N=Math.max(1,Math.round(Math.max(Math.abs(b[0]-a[0]),Math.abs(b[1]-a[1]))*K));for(let t=0;t<=N;t++){const i=at(a[0]+(b[0]-a[0])*t/N,a[1]+(b[1]-a[1])*t/N);if(i>=0&&(!on||v[i]))v[i]=m;}}return P;},
    /* rows of letters, each letter a [material, light]. x, y: the upper left pixel, in the plan */
    map(rows,key,x,y,flip){const X=Math.floor(x*K+ox),Y=Math.floor(y*K+oy);rows.forEach((r,j)=>{for(let i=0;i<r.length;i++){const k=key[flip?r[r.length-1-i]:r[i]],q=(Y+j)*w+X+i;if(k&&q>=0&&q<w*h)v[q]=mi(k[0])*4+1+k[1];}});return P;},
    /* the picture. pal: material -> [line, shade, middle, light] */
    done(pal){const c=makeCanvas(w,h),g=c.getContext('2d'),im=g.createImageData(w,h),d=im.data,L=mats.map(m=>pal[m].map(hexRgb));for(let i=0;i<w*h;i++)if(v[i]){const q=v[i]-1,k=L[q>>2][q&3];d[i*4]=k[0];d[i*4+1]=k[1];d[i*4+2]=k[2];d[i*4+3]=255;}g.putImageData(im,0,0);return{c,ox,oy};}};
  return P;}

/* ---------- the Grotto Warden: a drowned gatekeeper. Broken stone on living flesh, and a mouth where the belly should be ---------- */
const WPAL=(mad,k)=>{const ink='#1b1033',eye=mad?'#ff5a1f':'#ffc21a';return{
  stone:mad?[ink,'#33476b','#5f7f9b','#b9d3c6']:[ink,'#3b5878','#6d96a8','#c9e2c4'],
  flesh:mad?[ink,'#7d1450','#cf2f63','#ff8a70']:[ink,'#5c1758','#a32a72','#ea6a86'],
  bone:[ink,mad?'#7d1450':'#5c1758','#d8b07c','#fff0c2'],eye:[ink,eye,eye,'#fff0c2'],wound:[ink,k.wound||eye,k.wound||eye,'#fff0c2'],hat:[ink,k.hat||'#d8b07c',k.hat||'#d8b07c','#fff0c2']};};
/* teeth: long and uneven. s 1 hangs down, -1 stands up */
function fangs(B,l,s,L){for(const [x,y,n,r] of l)B.poly('bone',[[x-r,y-s*2],[x+r,y-s*2],[x+r*0.2,y+s*n]],{flat:1,lv:L||3,cast:0});}
/* what it took from you: a skull with your hair, or with your hat */
function skull(B,k,x,y){B.map(k.hatOn?['..0000000..','..0hhhhh0..','..0hhhhh0..','00hhhhhhh00','0hhhhhhhhh0','000lllll000','.0l00l00l0.','.0l00l00l0.','..0ll0ll0..','...0l0l0...','....000....']:['....000....','...0hhh0...','.000hhh000.','.0hhhhhhh0.','.0hhlllhh0.','.0hlllllh0.','.0l00l00l0.','.0l00l00l0.','..0ll0ll0..','...0l0l0...','....000....'],{h:['hat',2],l:['bone',3],'0':['bone',0]},x-2,y-3);}
/* the wound that never closed, in the colour of the skill that made it */
function gash(B,x,y,b){for(const q of b?[-7,0,6]:[-4,3]){for(const [d,l] of [[-1.2,0],[2.4,0],[0,2],[1.2,2]])B.line('wound',l,[[x+q-3+d,y-8],[x+q-1+d,y-2],[x+q+3+d,y+8]],1);B.line('wound',3,[[x+q-1,y-2],[x+q+1,y+3]],1);}}
/* crystals that drink magic */
function crystal(B,mat,x,y,a,b,r){B.poly(mat,[[x-r,y],[x+r,y],[a+r*0.9,b+r*1.6],[a,b],[a-r*0.9,b+r*1.8]],{lv:2,edge:1,dark:2,cast:0});B.line(mat,3,[[x-r*0.2,y-2],[a-r*0.1,b+r*1.2]],1);}
/* m: idle, raise (slam), low (charge), wide (ring), daze */
function wardenDraw(k,m,f,mad){
  const B=bossPad(112,104,56,80,0.86),up=[0,0,1.2,1.2][f],low=m==='low'?9:m==='daze'?6:0,open=m==='wide'?3:m==='raise'||m==='low'?2:mad?1:0,ty=low-up,hy=-42+low*1.2-up;
  /* tentacles: back row first */
  const T0=[[-15,4,-34,2,-42,-9],[15,4,35,3,43,-7],[-12,6,-29,13,-41,8],[12,6,28,13,40,9],[-5,8,-13,18,-24,17],[5,8,12,19,23,18]];
  T0.forEach((t,i)=>{const s=[0,1,2,1][(f+i)%4]*(i%2?1:-1),e=[1,0,-1,0][(f+i)%4]*2;
    B.tube('flesh',[[t[0],t[1],7],[(t[0]+t[2])/2,(t[1]+t[3])/2+2,6],[t[2],t[3]+e*0.5,3.8],[t[4]+s,t[5]+e,0.8]]);
    for(let q=0;q<4;q++){const a=0.3+q*0.22,x=t[0]+(t[2]-t[0])*a,y=t[1]+(t[3]-t[1])*a+4.5;B.dot('bone',2,x,y,1);}});
  /* the arm that is only flesh, with hooks */
  const L=m==='wide'?[[-24,-36+ty,9],[-41,-33+ty,7],[-47,-50+ty,5]]:m==='low'?[[-24,-32+ty,9],[-41,-18+ty,7],[-38,2,5]]:m==='daze'?[[-24,-32+ty,9],[-39,-12+ty,7],[-42,5,5]]:[[-24,-36+ty,9],[-41,-24+ty,7],[-38,-8-up,5]];
  B.tube('flesh',L);{const a=L[0],b=L[1];for(const q of [0.35,0.6,0.85])B.line('flesh',1,[[a[0]+(b[0]-a[0])*q-5,a[1]+(b[1]-a[1])*q-1],[a[0]+(b[0]-a[0])*q-1,a[1]+(b[1]-a[1])*q+3]],1);
    const [x,y]=L[2],u=m==='wide'?-1:1;for(const q of [-1,1,0])B.tube('bone',[[x+q*4.5,y+u*2,2.6],[x+q*8,y+u*9,2],[x+q*6+(u>0?2:0),y+u*17,0.7]],{cast:1});}
  /* body */
  B.poly('flesh',[[-21,-40+ty],[21,-40+ty],[25,-16+ty],[18,6],[-18,6],[-25,-16+ty]]);
  for(const s of [-1,1])for(let q=0;q<3;q++)B.line('flesh',1,[[s*22,-18+q*6+ty],[s*17,-20+q*6+ty]],1);
  B.poly('stone',[[-26,-46+ty],[26,-46+ty],[25,-26+ty],[17,-23+ty],[12,-27+ty],[5,-24+ty],[-6,-27+ty],[-15,-22+ty],[-25,-26+ty]]);
  B.poly('stone',[[-20,1],[-10,8],[-4,6],[3,9],[10,7],[20,1],[18,12],[9,15],[2,12],[-8,15],[-18,12]]);
  /* the belly mouth */
  {const h=[5,7,10,13][open],cy=-9+ty/2,e=x=>Math.sqrt(Math.max(0.1,1-(x/20)*(x/20)))*h;B.blob('flesh',0,cy,21,h+3,{lv:1,cast:0});B.blob('eye',0,cy,19,h,{lv:0,bare:1,cast:0});if(open>1)B.tube('flesh',[[0,cy+h*0.7,5],[2,cy+h*0.2,4],[7,cy+h*0.6,3],[9,cy+h+4,1.6]],{cast:0});
    const z=open?1:0.72;fangs(B,[[-15,7,2.4],[-9.5,11,2.8],[-4,6,2],[1,8,2.4],[6,12,2.8],[11,7,2.4],[15.5,6,2]].map(([x,n,r])=>[x,cy-e(x),n*z,r]),1);fangs(B,[[-12.5,8,2.4],[-7,6,2],[-1.5,11,2.8],[4,6,2],[9,9,2.6],[13.5,6,2]].map(([x,n,r])=>[x,cy+e(x),n*z,r]),-1,2);}
  /* cracks in the breastplate */
  B.line('stone',0,[[12,-45+ty],[15,-38+ty],[12,-34+ty],[17,-28+ty]],1);B.line('stone',0,[[-15,-40+ty],[-12,-34+ty],[-15,-29+ty]],1);
  if(mad){B.line('eye',2,[[13,-45+ty],[16,-38+ty],[13,-34+ty],[18,-28+ty]],1);B.line('eye',2,[[-16,-42+ty],[-13,-35+ty],[-16,-30+ty],[-13,-25+ty]],1);}
  /* shoulders, high and heavy, grown over with coral */
  const spike=(x,y,a,b,r)=>B.poly('stone',[[x-r,y+ty],[x+r,y+ty],[a,b+ty]],{cast:0});
  if(k.guard==='magic')for(const [x,y,a,b,r] of [[-24,-50,-22,-76,5],[-32,-48,-38,-72,6],[-38,-44,-52,-58,5],[24,-52,22,-74,5],[33,-52,38,-80,7],[41,-46,55,-62,5]])crystal(B,'stone',x,y+ty,a,b+ty,r);
  else{spike(-36,-48,-46,-60,5);spike(-28,-52,-33,-68,5);spike(38,-50,50,-60,5);spike(29,-54,35,-72,6);}
  B.blob('stone',-28,-44+ty,13,10,{rot:-0.35});B.blob('stone',29,-45+ty,15,12,{rot:0.35});
  B.line('stone',1,[[-40,-38+ty],[-31,-36+ty],[-20,-41+ty]],1);B.line('stone',1,[[18,-41+ty],[29,-35+ty],[42,-37+ty]],1);
  for(const [x,y] of [[24,-49],[33,-47],[28,-42],[-32,-46],[-25,-49]]){B.map(['lm','m.'],{l:['stone',3],m:['stone',0]},x,y+ty);}
  if(mad){B.line('eye',2,[[22,-52+ty],[27,-46+ty],[25,-41+ty],[30,-36+ty]],1);if(!k.wound)B.line('eye',2,[[-34,-49+ty],[-30,-44+ty],[-32,-39+ty]],1);}
  if(k.wound)gash(B,-28,-44+ty,1);
  if(k.scar>2){B.tube('bone',[[30,-46+ty,1.4],[44,-66+ty,1.4],[53,-80+ty,1.4]],{cast:1});B.tube('bone',[[48,-82+ty,1],[53,-79+ty,1.6],[57,-75+ty,1]],{cast:0});B.poly('stone',[[-26,-37+ty],[-14,-41+ty],[-10,-31+ty],[-23,-27+ty]],{lv:3,dark:2});for(const [x,y] of [[-24,-36],[-15,-39],[-12,-32],[-21,-29]])B.dot('stone',0,x,y+ty);}
  /* the stone fist */
  const R=m==='raise'?[[30,-42+ty,9],[45,-54+ty,8],[38,-74+ty,8]]:m==='wide'?[[30,-38+ty,9],[45,-36+ty,8],[47,-54+ty,8]]:m==='low'?[[30,-34+ty,9],[44,-20+ty,8],[41,0,8]]:[[30,-38+ty,9],[44,-25+ty,8],[41,-7-up,8]];
  B.tube('flesh',R);{const [x,y]=R[2],u=m==='raise'||m==='wide'?-1:1;B.poly('stone',[[x-10,y-u*11],[x+10,y-u*13],[x+15,y+u*2],[x+12,y+u*10],[x-12,y+u*10],[x-14,y+u*1]]);for(let q=0;q<4;q++)B.blob('stone',x-10.5+q*7,y+u*10,4.4,5,{cast:1});B.line('stone',0,[[x-9,y-4],[x-3,y],[x+2,y-2],[x+8,y+2]],1);if(mad)B.line('eye',2,[[x-9,y-3],[x-3,y+1],[x+2,y-1],[x+8,y+3]],1);}
  if(k.guard==='slash'){const [a,b]=[L[0],L[1]];for(const q of [0.55,1.05]){const x=a[0]+(b[0]-a[0])*q,y=a[1]+(b[1]-a[1])*q;B.poly('stone',[[x-9,y-4],[x+7,y-7],[x+9,y+3],[x-7,y+7]]);B.poly('stone',[[x-8,y-2],[x-7,y+4],[x-16,y-2]],{cast:0});}B.poly('stone',[[-23,-26+ty],[-13,-24+ty],[-15,-4],[-22,-6]]);B.poly('stone',[[23,-26+ty],[13,-24+ty],[15,-4],[22,-6]]);}
  if(k.guard==='arrow'){const [x,y]=[L[2][0]-1,L[2][1]+(m==='wide'?8:-1)],q=[];for(let i=0;i<=12;i++){const a=Math.PI*(1.08+i/12*0.84),r=i%2?20:17.5;q.push([x+Math.cos(a)*r*0.92,y+4+Math.sin(a)*r*1.15]);}B.poly('bone',[...q,[x+5,y+17],[x-5,y+17]]);for(const q of [-11,-6,0,6,11])B.line('bone',q<-7?3:1,[[x+q*0.3,y+15],[x+q*0.85,y],[x+q*1.05,y-13]],1);B.blob('stone',x,y+15,6,4);}
  if(k.took){const n=Math.min(3,k.took);for(let i=0;i<n;i++)skull(B,k,[-4,-20,12][i],[2,-2,-2][i]);}
  wardenHead(B,k,m,f,mad,m==='low'?-2:0,hy);
  return B.done(WPAL(mad,k));}
function wardenHead(B,k,m,f,mad,x,y){
  /* horns, then a helmet with a face so deep inside that only the eyes are seen */
  for(const s of [-1,1]){const cut=s>0&&k.scar>0;B.tube('bone',cut?[[x+s*9,y-8,5],[x+s*18,y-13,4.4],[x+s*24,y-20,3.8]]:[[x+s*9,y-8,5],[x+s*20,y-14,4.2],[x+s*25,y-26,3],[x+s*17,y-41,0.7]]);
    for(const q of cut?[13,17]:[13,17,21])B.line('bone',1,[[x+s*q,y-14-(q-13)*0.7],[x+s*(q+1),y-7-(q-13)*1.1]],1);}
  /* beard */
  for(const [i,q] of [-9,9,-5,5,0].entries()){const s=[0,1.2,0,-1.2][(f+i)%4],l=[14,13,18,17,20][i];B.tube('flesh',[[x+q*0.9,y+4,3.4],[x+q*1.1+s,y+4+l*0.5,2.6],[x+q*1.6+s*1.6,y+4+l,0.7]],{cast:1});}
  B.poly('stone',[[x-14,y-4],[x-10,y-13],[x,y-18],[x+10,y-13],[x+14,y-4],[x+14,y+8],[x+9,y+15],[x+4,y+6],[x-4,y+6],[x-9,y+15],[x-14,y+8]]);
  B.poly('stone',[[x-12,y-4],[x-3,y],[x+3,y],[x+12,y-4],[x+11,y+4],[x+4,y+7],[x-4,y+7],[x-11,y+4]],{lv:0,flat:1,cast:0,bare:1});
  B.poly('stone',[[x-2.5,y-20],[x+2.5,y-20],[x+2,y+1],[x,y+5],[x-2,y+1]],{cast:0});
  B.line('stone',0,[[x-11,y-11],[x-7,y-9],[x-8,y-6]],1);
  const key={e:['eye',2],w:['eye',3]},hot=m!=='idle'&&m!=='daze',one=k.scar>1;
  const E=hot||mad?['e...','we..','.ewe']:['e..','.we'],X=['e.e','.e.','e.e'];
  if(m==='daze'){B.map(X,key,x-9,y);if(!one)B.map(X,key,x+5.5,y);}else{B.map(E,key,x-9.2,y-1);if(!one)B.map(E,key,x+4.6,y-1,1);}
  if(one)B.line('stone',3,[[x+4,y-12],[x+8,y-3],[x+6,y+2],[x+10,y+12]],1);
}

/* ---------- the Tide Serpent: an old king of the sea. The head is a small model: along, across and up, seen in sixteen directions ---------- */
const VPAL=(mad,k)=>{const ink='#0b1233';return{
  scale:mad?[ink,'#3a1466','#8a35b8','#ff9ec0']:[ink,'#0f4f58','#1fa07c','#a5eb92'],
  bone:[ink,'#a8602a','#e2bd7c','#fff3c9'],fin:[ink,mad?'#a8280f':'#8f1746',mad?'#ff7a1f':'#f2434f','#ffc233'],gold:[ink,'#a8602a','#ffc233','#fff3c9'],
  wound:[ink,k.wound||'#ffc233',k.wound||'#ffc233','#fff3c9'],hat:[ink,k.hat||'#e2bd7c',k.hat||'#e2bd7c','#fff3c9']};};
/* m: calm, rear (about to strike), bite */
function serpentHeadDraw(k,d,m,mad){
  const B=bossPad(120,124,60,76),an=d*Math.PI/8,c=Math.cos(an),s=Math.sin(an),lift=m==='rear'?10:m==='bite'?1:4,gape=m==='calm'?0:m==='rear'?0.32:0.42;
  const p=(x,y,z,r)=>{const q=[x*c-y*s,(x*s+y*c)*0.9-z-lift];if(r!==undefined)q.push(r);return q;};
  /* up: how far the jaw is open at x */
  const U=x=>13+Math.max(0,x+2)*gape,D0=x=>5-Math.max(0,x+2)*gape*0.75,near=c>=0?1:-1;
  /* the neck comes up out of the body */
  B.tube('scale',[[p(-20,0,-lift+2)[0],p(-20,0,-lift+2)[1],10],p(-10,0,4,10),p(-2,0,9,10)]);
  const frill=q=>{const w=m==='calm'?0.62:1.05,t=[[-2,8,14],[-15,15,36],[-10,20,24],[-14,29,25],[-8,23,12],[-9,28,1],[-4,18,2],[-4,17,-7],[-2,8,5]].map(([x,y,z])=>p(x,q*(8+(y-8)*w),12+(z-12)*(0.6+w*0.4)));B.poly('fin',t);for(const i of [1,3,5,7])B.line('gold',2,[p(-3,q*8,10),t[i]],1);};
  const horn=q=>{const cut=q>0&&k.scar>0;B.tube('bone',cut?[p(-3,q*6,19,3.6),p(-11,q*10,25,3)]:[p(-3,q*6,19,3.6),p(-13,q*11,26,3),p(-24,q*11,33,1.9),p(-32,q*5,42,0.7)]);};
  const eye=q=>{if(q*c<-0.35&&s<0.3||s<-0.75)return;const [x,y]=p(8,q*8.6,U(8)+1.5);if(q>0&&k.scar>1){B.line('bone',3,[p(3,q*8,U(3)+9),p(8,q*9,U(8)+2),p(12,q*8,U(12)-5)]);return;}B.blob('gold',x,y,4,3.1,{lv:0,bare:1,cast:0});const h=m!=='calm'||mad;B.map(h?['ee...','ewwe.','.eeee']:['ee...','eewwe'],{e:['gold',2],w:['gold',3]},x-2.5,y-1,(Math.abs(c)>0.3?c<0:q>0)?1:0);};
  const side=q=>{frill(q);horn(q);};
  if(s>=-0.2){side(-near);}else{}
  /* lower jaw, throat, teeth */
  B.tube('scale',[p(-4,0,D0(-4),8),p(8,0,D0(8),7.5),p(18,0,D0(18),5.5),p(25,0,D0(25)+1,3.4)]);
  if(gape){B.tube('fin',[p(0,0,D0(0)+4,7),p(10,0,D0(10)+4,6),p(20,0,D0(20)+3,3.6)],{lv:1,cast:0});B.tube('gold',[p(-2,0,9,6.5),p(5,0,9,6)],{lv:0,bare:1,cast:0});B.tube('fin',[p(4,0,D0(4)+6,2.6),p(16,0,D0(16)+6,2),p(24,-3,D0(24)+9,1.2),p(30,2,D0(30)+14,0.7)],{cast:0});}
  const tooth=(x,y,z,l,up,r)=>{const a=p(x,y,z),b=p(x+1,y*0.95,z+(up?l:-l));B.poly('bone',[[a[0]-r,a[1]],[a[0]+r,a[1]],[b[0],b[1]]],{flat:1,lv:3,cast:0});};
  const T=[[22,3,7],[16,5.5,5],[10,7,8]];
  for(const q of [-near,near])for(const [x,y,l] of T)if(gape||q===near)tooth(x+2,q*y*0.95,D0(x)+3,gape?l:l*0.7,1,1.5);
  /* upper jaw and skull */
  B.tube('scale',[p(-6,0,U(-6)-1,10.5),p(3,0,U(3),10),p(13,0,U(13),7.4),p(21,0,U(21),5.4),p(27,0,U(27)-1,3.6)]);
  for(const q of [-near,near])if(gape?(q===near||s>-0.3):q===near)for(const [x,y,l] of T)tooth(x+1,q*y,U(x)-4.5,gape?l*1.35:l,0,1.7);
  /* plates down the snout, nostrils, brow */
  for(const [x,w] of [[20,2.6],[14,3.6],[7,4.6]])B.poly('scale',[p(x-3,-w,U(x-3)+6),p(x+3,0,U(x+3)+5.5),p(x-3,w,U(x-3)+6),p(x-6,0,U(x-6)+7)],{lv:2,cast:1});
  for(const q of [-1,1]){B.dot('scale',0,...p(25,q*2,U(25)+2));}
  for(const q of [-near,near]){eye(q);if(!(q*c<-0.35&&s<0.3))B.tube('bone',[p(1,q*8,U(1)+10,2.2),p(8,q*7.6,U(8)+7.5,1.6),p(14,q*5,U(14)+4.5,0.8)],{cast:0});}
  /* the crown: broken gold */
  for(const [x,y,h] of [[-10,-7,9],[-12,7,k.scar>2?3:10],[-4,-4,12],[-4,4,8],[-8,0,17]].sort((a,b)=>(a[0]*s+a[1]*c)-(b[0]*s+b[1]*c))){const a=p(x,y,20),b=p(x-3,y*1.2,20+h);B.poly('gold',[[a[0]-2.6,a[1]+2],[a[0]+2.6,a[1]+2],[b[0],b[1]]],{edge:1,dark:1,cast:1});}
  side(near);if(s<-0.2)side(-near);
  return B.done(VPAL(mad,k));}
/* one ring of the body: scales in a dark skin, an armour plate, a torn fin, spines. t: how far to the tail, r in pixels */
function serpentRing(k,what,r,d,mad,n){
  const q=Math.ceil(r*2.4)+16,B=bossPad(q*2,q*2,q,q),an=d*Math.PI/8,c=Math.cos(an),s=Math.sin(an),p=(x,y,z)=>[x*c-y*s,(x*s+y*c)*0.92-(z||0)];
  if(what==='o')B.blob('scale',0,0,r+1,r+1,{lv:0,bare:1});
  else if(what==='b'){B.blob('scale',0,0,r,r,{bare:1,lo:-0.06});}
  else if(what==='p'){/* plate, wide across the back, pointing to the tail */
    const mt=k.guard==='arrow'&&r>5?'bone':'scale',w=r*0.8,z=r*0.24;B.poly(mt,[p(4,-w*0.55,z+1),p(5,0,z+2),p(4,w*0.55,z+1),p(-1,w,z*0.3),p(-4,w*0.5,z),p(-7,0,z+1),p(-4,-w*0.5,z),p(-1,-w,z*0.3)],{lv:2,edge:1,dark:2,cast:1});
    if(r>6)for(const e of [-1,1])B.line(mt,1,[p(3,e*w*0.3,z+1),p(-3,e*w*0.3,z+1)],1);
    if(r>5)for(const e of c>=0?[-1,1]:[1,-1]){const a=p(1,e*r*0.86,0),f=p(-6,e*(r*(k.guard==='slash'?1.75:1.35)+1),2),u=p(-4,e*r*0.86,0);B.poly('bone',[a,f,u],{edge:1,dark:1,cast:0});}}
  else if(what==='f'){/* fin along the back, every spike another height, some torn */
    const h=[1.15,0.7,1.3,0.5,0.95][n%5]*r+3,z=r*0.3;if(k.guard==='magic'){const a=p(0,0,z),b=p(-3,0,z+h*1.15);crystal(B,'scale',a[0],a[1],b[0],b[1],Math.max(1.6,r*0.32));}
    else{const a=p(4,0,z),b=p(-6,0,z+h),e=p(-4,0,z+h*0.45),g=p(-9,0,z+h*0.4),i=p(-6,0,z),w=Math.abs(c)<0.45?2.4:0;B.poly('fin',[[a[0]-w,a[1]],b,[e[0]+w*0.6,e[1]],g,[i[0]+w,i[1]]],{edge:1,dark:2,cast:0});B.line('gold',2,[a,b],1);}}
  else if(what==='t'){const T=[[2,-3],[-10,-18],[-28,-24],[-20,-10],[-34,0],[-20,10],[-28,24],[-10,18],[2,3]].map(([x,y])=>p(x,y,0));B.poly('fin',T,{edge:1});for(const i of [2,4,6])B.line('gold',2,[p(0,0,0),T[i]],1);}
  else if(what==='w'){gash(B,-1,-r*0.15,1);}
  else if(what==='s'){const n2=Math.min(3,k.took);for(let i=0;i<n2;i++){const y=(n2===1?0:n2===2?[-6,6][i]:[-11,0,11][i]),a=p(-1,y,0);skull(B,k,a[0]-4,a[1]-1);}}
  else if(what==='h'){B.tube('bone',[[0,-2,1.3],[8,-14,1.3],[15,-25,1.3]],{cast:1});B.tube('bone',[[10,-27,1],[15,-24,1.6],[19,-20,1]],{cast:0});B.tube('bone',[[1,-4,1.2],[-5,-1,1],[-9,5,0.7]],{cast:0});}
  return B.done(VPAL(mad,k));}

/* ---------- the Lantern Mother: first a small kind light, then the mouth behind it. She carries her young on her sides ---------- */
const MPAL=(mad,k)=>{const ink='#150d2e';return{
  skin:mad?[ink,'#5a1238','#b02a48','#ff9a7a']:[ink,'#46457c','#8a86bd','#dcd8d6'],
  gum:mad?[ink,'#3c0a2c','#ff5a3a','#ffc21a']:[ink,'#6e1240','#c92f55','#ff8f7a'],
  bone:[ink,'#6e1240','#d9bd8a','#fff4c8'],lamp:[ink,'#ffc21a','#ffc21a','#fff4c8'],
  wound:[ink,k.wound||'#ffc21a',k.wound||'#ffc21a','#fff4c8'],hat:[ink,k.hat||'#d9bd8a',k.hat||'#d9bd8a','#fff4c8']};};
/* m: calm, stare (about to attack), gape (bite, ink), daze. F: which way she looks. The light hangs exactly where the beam starts */
function motherDraw(k,m,n,F,mad){
  const B=bossPad(116,112,58,84),up=[0,0,1,1][n],open=m==='gape'?2:m==='stare'?1:0,y0=-up,X=l=>l.map(([x,y,r])=>r===undefined?[x*F,y+y0]:[x*F,y+y0,r]),sw=[0,2,0,-2][n];
  /* tail and torn back fins */
  B.poly('gum',X([[-24,-22],[-36,-30+sw],[-50,-44+sw],[-44,-28+sw],[-54,-22+sw],[-43,-16+sw],[-48,-2+sw],[-34,-10+sw],[-22,-10]]),{});for(const e of [[-50,-44],[-54,-22],[-48,-2]])B.line('bone',2,X([[-26,-18],[e[0]+2,e[1]+sw+1]]),1);
  B.tube('skin',X([[-14,-18,17],[-26,-18,11],[-36,-19+sw*0.5,5]]));
  if(k.guard==='magic')for(const [x,y,a,b,r] of [[-24,-38,-36,-58,5],[-15,-44,-20,-72,6],[-5,-46,-4,-66,5]])crystal(B,'skin',x*F,y+y0,a*F,b+y0,r);
  else{const cut=k.scar>0;B.poly('gum',X(cut?[[-28,-32],[-40,-48],[-29,-44],[-27,-54],[-20,-46],[-12,-50],[-8,-44],[2,-42],[-6,-34]]:[[-28,-32],[-42,-50],[-30,-46],[-28,-66],[-18,-52],[-10,-70],[-5,-52],[4,-58],[4,-42],[-6,-34]]));for(const l of cut?[[-40,-48],[-27,-54]]:[[-42,-50],[-28,-66],[-10,-70]])B.line('bone',2,X([[l[0]*0.5-4,-38],[l[0]+1,l[1]+2]]),1);}
  /* far hand-fin */
  hand(B,F,30,-2,sw,1,y0);
  /* the body, heavy and low */
  B.blob('skin',-3*F,-19+y0,29,27,{lo:-0.07});
  for(const [x,y,r] of [[-20,-32,2],[-13,-38,1.5],[-25,-22,1.6],[-9,-43,1.4],[-17,-25,1.4]])B.blob('skin',x*F,y+y0,r,r,{lv:1,bare:1,cast:0});
  for(let q=0;q<3;q++)B.line('gum',1,X([[-23+q*4,-20],[-25+q*4,-13],[-22+q*4,-6]]),1);
  if(k.wound)gash(B,-18*F,-31+y0,1);
  if(k.guard==='arrow'){for(const [x,y,r] of [[-14,-40,9],[-1,-44,9],[12,-41,8]]){const a=[];for(let i=0;i<=8;i++){const t=Math.PI*(1+i/8);a.push([x+Math.cos(t)*r*(i%2?1.12:0.95),y+Math.sin(t)*r*(i%2?1.12:0.95)]);}B.poly('bone',X([...a,[x+r*0.8,y+4],[x-r*0.8,y+4]]),{cast:1});for(const e of [-0.4,0.1,0.55])B.line('bone',1,X([[x+e*r*0.5,y+3],[x+e*r*1.2,y-r*0.7]]),1);}}
  if(k.guard==='slash')for(const [x,y,a,b] of [[-26,-36,-37,-44],[-29,-26,-43,-30],[-28,-14,-41,-13],[-18,-43,-25,-56]])B.poly('bone',X([[x-2,y+5],[x+4,y-3],[a,b]]),{cast:1});
  /* the mouth: as wide as she is. The lower jaw stands out in front */
  const h=[5,11,17][open],cx=8,cy=-9-open*1.5,w=24+open,jaw=cy+h*0.72;
  B.blob('skin',cx*F,cy+h*0.35+y0,w+3,h+7,{lo:-0.12});
  B.blob('gum',cx*F,cy+y0,w,h+1.5,{lv:1,cast:0});B.blob('gum',(cx+1)*F,cy+y0,w-2.5,h-0.5,{lv:0,bare:1,cast:0});
  if(open){B.blob('gum',cx*F,cy+h*0.55+y0,w*0.55,h*0.4,{cast:0});B.line('gum',1,X([[cx,cy+h*0.35],[cx+1,cy+h*0.8]]),1);}
  const e=x=>Math.sqrt(Math.max(0.08,1-Math.pow((x-cx)/(w+1),2)))*(h+1),z=[0.8,1,1.25][open],miss=k.scar>1;
  const up_=[[-13,8,1.9],[-7,13,2.3],[-1,8,1.8],[5,15,2.4],[11,9,1.9],[17,13,2.2],[23,8,1.8],[28,6,1.5]],lo=[[-10,9,2],[-4,15,2.4],[2,8,1.8],[8,12,2.2],[14,17,2.4],[20,9,2],[26,11,1.9]];
  fangs(B,up_.filter((_,i)=>!(miss&&i===3)).map(([x,l,r])=>[x*F,cy-e(x)+y0,l*z,r]),1);
  fangs(B,lo.filter((_,i)=>!(miss&&i===4)).map(([x,l,r])=>[x*F,cy+e(x)+y0,l*z,r]),-1,2);
  if(miss){fangs(B,[[5*F,cy-e(5)+y0,3,2.2]],1);B.line('skin',3,X([[-2,-46],[4,-36],[2,-28],[7,-22]]),1);}
  /* what she took hangs from her chin */
  if(k.took)for(let i=0;i<Math.min(3,k.took);i++){const x=cx+[0,-12,12][i],y=cy+h+[5,3,3][i]+y0*0.5;skull(B,k,x*F-3.5,y);}
  /* eyes: many, small, never all in one row */
  const hot=m==='stare'||m==='gape'||mad,E=[[-3,-31,1],[17,-33,1],[5,-37,0],[11,-39,0],[-12,-28,0],[-3,-40,0],[8,-31,0]];
  E.forEach(([x,y,b],i)=>{y-=open*(b?3:1.2);const X0=x*F,Y=y+y0;if(b){B.blob('lamp',X0,Y,4.6,3.6,{lv:0,bare:1,cast:0});if(i===0&&k.scar>0){B.line('skin',3,[[X0-4,Y-5],[X0+3,Y+5]],1);B.line('skin',1,[[X0-3,Y-5],[X0+4,Y+5]],1);return;}
      if(m==='daze')B.map(['e.e','.e.','e.e'],{e:['lamp',2]},X0-1.5,Y-1.5);else B.map(hot?['ee...','ewwe.','eewwe','.eee.']:['.....','eee..','eewee'],{e:['lamp',2],w:['lamp',3]},X0-2.5,Y-2,x>9===(F>0)?1:0);}
    else{B.blob('lamp',X0,Y,2.2,1.9,{lv:0,bare:1,cast:0});if(m!=='daze')B.map(hot?['we','ee']:['..','ee'],{e:['lamp',2],w:['lamp',3]},X0-1,Y-1);}});
  /* near hand-fin and her young */
  hand(B,F,-24,2,-sw,-1,y0);
  young(B,-31*F,-9+y0,F,n);young(B,-12*F,9+y0,F,n+2);if(mad||k.took>2)young(B,31*F,-14+y0,-F,n+1);
  if(k.scar>2){B.tube('bone',X([[-14,-34,1.3],[-26,-52,1.3],[-36,-66,1.3]]),{cast:1});B.tube('bone',X([[-41,-63,1],[-36,-66,1.6],[-31,-70,1]]),{cast:0});}
  /* the stalk and the light. The light stands still, the stalk bends */
  B.tube('skin',[[0,-43+y0,3.4],[8*F,-62+y0,2.6],[22*F,-66+y0,1.9],[29*F,-52,1.4],[24*F,-34,1.1],[18.4*F,-24,1]],{cast:0});
  const L=[18.4*F,-17.6];for(const [a,b,c,d] of [[-5,-2,-9,-5],[5,-2,9,-6],[-4,4,-7,9],[4,4,7,9]])B.line('gum',2,[[L[0]+a,L[1]+b],[L[0]+c,L[1]+d+(n%2)]]);
  B.blob('lamp',L[0],L[1],5.6,5.6,{lv:2,cast:0});B.blob('lamp',L[0]-0.8,L[1]-0.8,3.4,3.4,{lv:3,bare:1,cast:0});if(hot){B.poly('lamp',[[L[0]-1,L[1]-4],[L[0]+1,L[1]-4],[L[0]+1.6,L[1]],[L[0]+1,L[1]+4],[L[0]-1,L[1]+4],[L[0]-1.6,L[1]]],{lv:0,flat:1,bare:1,cast:0});}
  return B.done(MPAL(mad,k));}
/* a fin with bones like fingers, set on the ground */
function hand(B,F,x,y,sw,s,y0){const T=[[x-s*2,y-6],[x+s*14,y-8+sw],[x+s*11,y-1],[x+s*17,y+5+sw*0.5],[x+s*9,y+6],[x+s*9,y+13],[x+s*2,y+8],[x-s*3,y+12],[x-s*6,y+2]].map(([a,b])=>[a*F,b+y0*0.5]);B.poly('gum',T);for(const i of [1,3,5,7])B.tube('bone',[[x*F,y-2+y0*0.5,1.5],[T[i][0],T[i][1],0.7]],{bare:1,cast:0,lv:2});}
/* one of her young: a mouth, an eye, a light of its own */
function young(B,x,y,F,n){const R=['...0.0.0....','..0g0g0g0...','.00ssssss00.','g0slssssss0.','.gslssseels0','g00ssssee0s0','.0sssb0b0b0.','..0ssbbbbb0.','...0000000..'];B.map(R,{'0':['skin',0],s:['skin',2],l:['skin',3],g:['gum',2],e:['lamp',2],b:['bone',3]},x-6,y-4-n%2,F<0);}

/* ---------- the Drowned Bell: something very old and lonely. The bell the village lost sits on its head like a hat; it hears, but does not see ---------- */
const KPAL=(mad,k)=>{const ink='#10122e';return{
  bell:mad?[ink,'#7a3a1c','#d9822b','#ffe58a']:[ink,'#2f6a5c','#5fae86','#e8dc8a'],
  hide:mad?[ink,'#4a1f4f','#8c3a68','#e58a8a']:[ink,'#33395f','#66749a','#c3cfc4'],
  bone:[ink,mad?'#4a1f4f':'#33395f','#d6b98c','#fff3cd'],glow:[ink,mad?'#ff4a2a':'#59e0c8',mad?'#ff4a2a':'#59e0c8','#fff3cd'],
  wound:[ink,k.wound||'#59e0c8',k.wound||'#59e0c8','#fff3cd'],hat:[ink,k.hat||'#d6b98c',k.hat||'#d6b98c','#fff3cd']};};
/* m: calm, raise (slam), down (the blow), toll, walk, daze */
function keeperDraw(k,m,f,mad){
  const B=bossPad(132,152,66,128,0.9),shy=m==='bare'||m==='gone',up=[0,0,1.2,1.2][f],step=m==='walk'?[4,0,-4,0][f]:0,ty=(m==='down'?16:m==='daze'||shy?8:m==='raise'?-5:m==='walk'?4:0)-up,sw=m==='toll'?[-7,0,7,0][f]:m==='daze'?[-3,0,3,0][f]:0,open=m==='toll'||m==='raise'||m==='down'||mad;
  /* the hump of its back, grown over with coral and the ribs of a boat */
  B.blob('hide',4,-42+ty,36,27,{lo:-0.08});
  if(k.guard==='magic')for(const [x,y,a,b,r] of [[-14,-62,-24,-88,6],[2,-66,2,-96,7],[20,-62,32,-90,6],[33,-52,50,-70,5]])crystal(B,'hide',x,y+ty,a,b+ty,r);
  else for(const [x,y,a,b,c,d] of [[-16,-60,-26,-78,-18,-92],[0,-66,-4,-84,6,-99],[17,-64,20,-82,31,-93],[32,-54,44,-66,55,-70]])B.tube('bone',[[x,y+ty,3.6],[a,b+ty,2.8],[c,d+ty,0.8]],{cast:1});
  for(const [x,y,r] of [[16,-58,2.6],[25,-50,2],[8,-62,1.8],[30,-40,2.2],[22,-38,1.6]]){B.blob('bone',x,y+ty,r,r,{cast:0});B.dot('bone',0,x,y+ty);}
  /* legs like tree roots */
  for(const s of [-1,1]){const q=s*step;B.tube('hide',[[s*14,-22+ty*0.6,12],[s*20,-6,10],[s*19,8-Math.max(0,q),8]]);for(const e of [-7,0,7])B.tube('bone',[[s*19+e,9-Math.max(0,q),2.6],[s*20+e*1.4,14-Math.max(0,q),1.4]],{cast:0});}
  /* body, thin ribs under the skin */
  B.blob('hide',0,-28+ty,25,22,{lo:-0.1});
  for(let q=0;q<4;q++)for(const s of [-1,1]){const y=-32+q*6+ty;B.line('hide',1,[[s*4,y],[s*12,y+1],[s*20,y-3]],1);B.line('hide',3,[[s*5,y+1],[s*12,y+2],[s*18,y]],1);}
  B.blob('hide',0,-17+ty,8,7,{lv:1,cast:0,bare:1});
  if(mad||open){B.blob('glow',0,-18+ty,4.4,5,{lv:0,bare:1,cast:0});B.blob('glow',0,-18+ty,2.6,3.2,{lv:2,bare:1,cast:0});}
  if(k.scar>1)B.line('hide',3,[[-14,-36+ty],[-8,-28+ty],[-11,-22+ty],[-5,-14+ty]],1);
  if(k.scar>2){B.tube('bone',[[26,-50+ty,1.4],[42,-68+ty,1.4],[54,-82+ty,1.4]],{cast:1});B.tube('bone',[[48,-85+ty,1],[54,-81+ty,1.6],[59,-76+ty,1]],{cast:0});}
  /* arms, much too long */
  const A={calm:[[-28,-46],[-45,-26],[-42,2]],walk:[[-28,-44],[-48,-30],[-50,-8+step]],toll:[[-28,-46],[-46,-40],[-32,-62]],raise:[[-28,-48],[-47,-66],[-25,-86]],down:[[-28,-34],[-47,-26],[-27,-14]],daze:[[-28,-40],[-42,-18],[-46,8]]}[shy?'daze':m];
  const hands=[];
  for(const s of [-1,1]){const Q=A.map(([x,y],i)=>[-s*x,y+(i<2?ty:m==='toll'||m==='raise'?ty:m==='walk'&&s>0?-2*step:0),[9,6.4,4.6][i]]);B.tube('hide',Q);if(s<0&&k.wound)gash(B,(Q[0][0]+Q[1][0])/2,(Q[0][1]+Q[1][1])/2,0);
    if(k.guard==='slash'){const x=Q[1][0]*0.6+Q[2][0]*0.4,y=Q[1][1]*0.6+Q[2][1]*0.4;B.poly('bell',[[x-9,y-6],[x+9,y-6],[x+8,y+7],[x-8,y+7]]);B.poly('bell',[[x+s*8,y-4],[x+s*17,y-9],[x+s*8,y+4]],{cast:0});}
    const [x,y]=Q[2],u=m==='raise'||m==='toll'?-1:1;if(m==='raise'||m==='down')hands.push([x,y,s,u]);for(const e of [-1,1,0])if(m!=='raise'&&m!=='down')B.tube('bone',[[x+e*4,y+u*3,2.6],[x+e*8-(u<0?s*4:0),y+u*10,2.1],[x+e*7-(u<0?s*9:0),y+u*(u<0?14:18),0.7]],{cast:1});}
  if(k.guard==='arrow')for(const s of [-1,1]){const q=[],x=s*30,y=-50+ty;for(let i=0;i<=10;i++){const a=Math.PI*(1+i/10),r=i%2?15:13;q.push([x+Math.cos(a)*r,y+4+Math.sin(a)*r]);}B.poly('bone',[...q,[x+7,y+10],[x-7,y+10]]);for(const e of [-7,-3,3,7])B.line('bone',1,[[x+e*0.5,y+8],[x+e*1.3,y-7]],1);}
  if(k.took)for(let i=0;i<Math.min(3,k.took);i++){const x=[0,-15,15][i],y=[-8,-14,-14][i]+ty;B.line('bone',1,[[x,y-7],[x*1.3,-32+ty]],1);skull(B,k,x-4,y-4);}
  /* for the blow it takes the bell off: what is under it has never seen light */
  if(m==='raise'){keeperHead(B,k,ty,mad);keeperBell(B,k,m,mad,sw,-2,-84+ty);}
  else if(m==='down'){keeperHead(B,k,ty,mad);keeperBell(B,k,m,mad,0,0,4);}
  else if(shy){keeperShy(B,ty,f);if(m==='bare')keeperBell(B,k,'down',0,0,30,13);}
  else keeperBell(B,k,m,mad,sw,-2,-46+ty);
  for(const [x,y,s] of hands)for(const e of [-1,1,0])B.tube('bone',[[x+s*2,y+e*4.5,2.4],[x-s*7,y+e*6,2],[x-s*14,y+e*4.5+2,0.7]],{cast:1});
  return B.done(KPAL(mad,k));}
/* without the bell: two shy eyes that blink, and a small mouth */
function keeperShy(B,ty,f){const x=-1,y=-46+ty;B.blob('hide',x,y+5,19,18,{});B.blob('hide',x,y+11,13,10,{lv:2,cast:0,bare:1});
  for(const s of [-1,1]){B.tube('hide',[[x+s*13,y-6,3],[x+s*21,y-12,2.4],[x+s*25,y-7,1.2]],{cast:0});const e=x+s*8;if(f===3)B.line('hide',0,[[e-4,y+4],[e,y+6],[e+4,y+4]],1);else{B.blob('glow',e,y+3,5.4,6,{lv:0,bare:1,cast:0});B.blob('glow',e,y+4,4,4.4,{lv:2,bare:1,cast:0});B.blob('glow',e-1,y+2.4,1.6,1.6,{lv:3,bare:1,cast:0});}}
  B.line('hide',0,[[x-4,y+15],[x-1,y+17],[x+2,y+17],[x+5,y+15]],1);}
function keeperHead(B,k,ty,mad){const x=-1,y=-42+ty;
  B.blob('hide',x,y+4,17,20,{});B.blob('glow',x,y+12,13,13,{lv:0,cast:0});B.blob('glow',x,y+17,6,6,{lv:2,bare:1,cast:0});B.blob('glow',x,y+18,3,3,{lv:3,bare:1,cast:0});
  fangs(B,[[-9,9,2],[-4,12,2.2],[1,8,1.8],[6,13,2.3],[10,8,1.8]].map(([a,l,w])=>[x+a,y+12-Math.sqrt(1-a*a/196)*12,l,w]),1);fangs(B,[[-7,9,2],[-2,7,1.8],[4,11,2.2],[9,7,1.8]].map(([a,l,w])=>[x+a,y+12+Math.sqrt(1-a*a/196)*12,l,w]),-1,2);
  for(const s of [-1,1]){B.blob('glow',x+s*8,y-6,4.6,3.8,{lv:0,bare:1,cast:0,rot:s*0.4});B.map(['ew','ee'],{e:['glow',2],w:['glow',3]},x+s*8-1,y-6);}
  for(const q of [-5,0,5])B.line('hide',1,[[x+q,y-15],[x+q*0.7,y-10]],1);}
function keeperBell(B,k,m,mad,sw,x,y){
  /* the bell hangs low over its face, so only the mouth shows, and two lights in the dark under the rim */
  const r=([a,b])=>[x+a+sw*(b+34)/-40,y+b],T=l=>l.map(r),off=m==='raise'||m==='down',hot=m==='toll'||mad,j=hot?9:3;
  if(!off){B.blob('hide',x,y+11,17,13+j*0.6,{lo:-0.05});B.blob('glow',x,y+12+j*0.5,13,7+j,{lv:0,bare:1,cast:0});
    if(hot)B.blob('glow',x,y+17+j*0.6,5,3,{lv:2,bare:1,cast:0});
    fangs(B,[[-10,6,1.8],[-5,9,2.2],[0,6,1.8],[5,10,2.2],[10,6,1.8]].map(([a,l,w])=>[x+a,y+15+j*1.5,l*(hot?1:0.6),w]),-1,2);}
  B.poly('bell',T([[-23,4],[-19,-2],[-17,-14],[-13,-25],[-6,-32],[6,-32],[13,-25],[17,-14],[19,-2],[23,4]]),{edge:2,dark:4});
  B.poly('bell',T([[-25,3],[25,3],[24,9],[13,8],[8,10],[-4,8],[-14,10],[-24,9]]),{edge:1,dark:2});
  if(m==='raise'){B.poly('glow',T([[-20,8],[20,8],[16,13],[-16,13]]),{lv:0,flat:1,bare:1,cast:0});B.blob('bell',...r([sw*0.4,13]),4,4.4,{});}
  B.tube('bell',T([[-5,-33],[-6,-40],[0,-44],[6,-40],[5,-33]]).map(q=>[...q,1.9]),{cast:0});
  B.line('bell',1,T([[-16,-10],[-5,-8],[6,-8],[16,-10]]),1);B.line('bell',3,T([[-16,-12],[-5,-10],[6,-10],[16,-12]]),1);
  /* a crack from the wreck, and what grew on it */
  const c=k.scar>0?[[8,-30],[4,-22],[10,-16],[6,-8],[12,-2],[9,7]]:[[13,-18],[9,-12],[13,-6],[10,2]];B.line('bell',0,T(c),1);if(mad||k.scar>0)B.line('glow',2,T(c.map(([a,b])=>[a+1.2,b])),1);
  if(k.scar>0)B.poly('glow',T([[14,2],[20,1],[24,10],[16,11]]),{lv:0,flat:1,bare:1,cast:0});
  for(const [a,b,q] of [[-13,-3,2.2],[-9,-1,1.5],[-15,-8,1.4]]){B.blob('bone',...r([a,b]),q,q,{cast:0});B.dot('bone',0,...r([a,b]));}
  if(off)return;
  const E=hot?['ee...','ewwe.','.eewe']:['eee.','.ewe'],X=['e.e','.e.','e.e'],K={e:['glow',2],w:['glow',3]},e1=[x-12,y+12],e2=[x+7,y+12];
  if(m==='daze'){B.map(X,K,...e1);B.map(X,K,...e2);}else{B.map(E,K,...e1);B.map(E,K,...e2,1);}
}

/* GAME */
/* ---------- what a boss remembers about this player, as parts ---------- */
const SKKIND={slash:'slash',whirl:'slash',quake:'slash',cleave:'slash',warcry:'slash',arrow:'arrow',volley:'arrow',trap:'arrow',arain:'arrow',gale:'arrow',harpoon:'arrow'};
const skKind=s=>SKKIND[s]||(S.cls==='ranger'?'arrow':S.cls==='warrior'?'slash':'magic');
/* scar: your wins, up to 3. took: the times it beat you. wound: the skill it fears. guard: against the skill it knows best */
function bossLook(kind,learned){const m=S.mem[kind]||{},lost=Math.max(0,(m.attempts||0)-(m.wins||0)-(fighting?1:0)),k={scar:Math.min(3,m.wins||0),took:lost>5?3:lost>2?2:lost?1:0,wound:null,guard:null,hatOn:0,hat:null};
  if(m.feared&&SK[m.feared]){const e=ELS[SK[m.feared].el];k.wound=e?{fire:'#ff7a2a',water:'#35c8ff',frost:'#a8f0ff',storm:'#ffe03a',wind:'#8ff0b0',earth:'#d09a58',poison:'#9be34a',shadow:'#a070e8'}[SK[m.feared].el]:SK[m.feared].col;}
  const u=m.use||{},g=(learned&&learned[0])||Object.keys(u).filter(s=>u[s]>=6&&SK[s]).sort((a,b)=>u[b]-u[a])[0];if(g)k.guard=skKind(g);
  if(k.took){const L=S.look||{};k.hatOn=L.hat&&L.hat!=='none'?1:0;let c=(k.hatOn?L.hatC||L.shirt:L.hairC)||'#d8b07c',q=hexRgb(c);const lum=q[0]*0.3+q[1]*0.6+q[2]*0.1;if(lum<62)c=mixHex(c,'#8f7fd0',0.45);else if(lum>205)c='#c4cdf0';k.hat=c;}
  k.key=[k.scar,k.took,k.wound,k.guard,k.hatOn,k.hat].join();return k;}
/* pictures are made once. While you walk up to a boss, the rest is made ahead of time, one a frame, so no blow comes late */
const BPIC={kind:'',key:'',m:new Map(),q:[]};
function bossPic(kind,k,id,f){if(BPIC.kind!==kind||BPIC.key!==k.key){BPIC.kind=kind;BPIC.key=k.key;BPIC.m.clear();BPIC.q=[];}let a=BPIC.m.get(id);if(!a){a=f();BPIC.m.set(id,a);}return a;}
function bossAhead(kind,k,all){if(BPIC.done!==kind+k.key){BPIC.done=kind+k.key;BPIC.q=all();}while(BPIC.q.length){const [id,f]=BPIC.q.shift();if(BPIC.m.has(id))continue;bossPic(kind,k,id,f);return;}}
const lookOf=b=>{const q=(b.learned||[]).join()+fighting+S.mem[b.kind].wins;if(b.lkq!==q){b.lkq=q;b.lk=bossLook(b.kind,b.learned);}return b.lk;};
/* set a picture down on whole pixels. Whoever stands behind a big boss shines through in a fine checked pattern */
let SEEC=null;
function putBoss(a,x,y){const X=Math.round(x/PS)-a.ox,Y=Math.round(y/PS)-a.oy,px=Math.round(P.x/PS)-X,py=Math.round(P.y/PS)-Y;let c=a.c;
  if(P.y<y&&py>12&&px>4&&px<c.width-4){const w=c.width,h=c.height;if(!SEEC||SEEC.width!==w||SEEC.height!==h)SEEC=makeCanvas(w,h);const g=SEEC.getContext('2d');g.globalCompositeOperation='copy';g.drawImage(c,0,0);g.globalCompositeOperation='destination-out';for(let j=-34;j<6;j++)for(let i=-11;i<12;i++)if(((px+i)&1||(py+j)&1)&&(i*i)/121+Math.pow((j+14)/20,2)<1)g.fillRect(px+i,py+j,1,1);g.globalCompositeOperation='source-over';c=SEEC;}
  cx.drawImage(c,X*PS,Y*PS,c.width*PS,c.height*PS);}
/* names it has earned with you */
function bossTitle(b){const m=S.mem[b.kind],k=lookOf(b),n=(S.name||'').trim();return k.took>1&&n?'Bane of '+n:k.guard==='magic'?'Spell Drinker':k.guard==='arrow'?'Arrow Breaker':k.guard==='slash'?'Blade Eater':m.wins>0?'The Scarred':'';}

/* ---------- drawing them in the fight. Warnings lie on the floor, their edge is drawn again on top, so a big boss never hides one ---------- */
const lane=(b,dx,dy,len,a)=>{cx.save();cx.translate(b.x,b.y);cx.rotate(Math.atan2(dy,dx));cx.fillStyle=`rgba(255,93,115,${a})`;cx.fillRect(0,-b.r,len,b.r*2);cx.strokeStyle='rgba(255,93,115,0.85)';cx.lineWidth=4;for(let k=0;k<5;k++){const ox=((time*280)+k*70)%len;cx.beginPath();cx.moveTo(ox,-14);cx.lineTo(ox+14,0);cx.lineTo(ox,14);cx.stroke();}cx.restore();};
const spot=(a,rgb,over)=>{const k=1-a.t/a.T;if(!over){cx.beginPath();cx.arc(a.x,a.y,a.r,0,7);cx.fillStyle=`rgba(${rgb},0.14)`;cx.fill();cx.beginPath();cx.arc(a.x,a.y,a.r*k,0,7);cx.fillStyle=`rgba(${rgb},0.3)`;cx.fill();}cx.strokeStyle=`rgb(${rgb})`;cx.lineWidth=3;cx.beginPath();cx.arc(a.x,a.y,a.r,0,7);cx.stroke();};
const WMODES=['idle','low','raise','wide','daze'];
function drawWarden(b){
  const a=b.atk,k=lookOf(b),mad=b.enraged?1:0,t=a&&a.type,m=b.stag>0?'daze':t==='slam'?'raise':t==='charge'?'low':t==='ring'?'wide':'idle',f=m==='daze'?beat(4,3):beat(4,mad?8:5);
  /* the fist comes down after the slam */
  if(t==='slam')b.fist=time+0.3;const hit=!a&&b.fist>time,shake=t&&t!=='ring'&&a.phase!=='go'?[0,PS][beat(2,12)]:0;
  shadow(b.x,b.y+b.r*0.75,b.r*2.5,b.r*0.75);
  if(t==='charge'&&a.phase==='tele')lane(b,a.dx,a.dy,340,0.2);if(t==='slam')spot(a,'255,93,115');if(t==='ring')circle(b.x,b.y,b.r+34+Math.sin(time*30)*4,'rgba(76,201,240,0.3)');
  if(b.hurtT>0)cx.filter='brightness(1.7)';putBoss(bossPic('warden',k,(hit?'low':m)+f+mad,()=>wardenDraw(k,hit?'low':m,f,mad)),b.x+shake,b.y+(hit?PS*2:0));cx.filter='none';
  bossAhead('warden',k,()=>[0,1].flatMap(e=>WMODES.flatMap(q=>[0,1,2,3].map(n=>[q+n+e,()=>wardenDraw(k,q,n,e)]))));
  if(t==='slam')spot(a,'255,93,115',1);drawStance(b,b.r);
}
function drawMother(b){
  const a=b.atk,k=lookOf(b),mad=b.enraged?1:0,t=a&&a.type,m=b.stag>0?'daze':t==='ink'||(t==='bite'&&a.phase!=='dark')?'gape':t?'stare':'calm',n=beat(4,mad?8:6),F=b.face;
  shadow(b.x,b.y+b.r*0.85,b.r*2.2,b.r*0.6);if(b.hurtT>0)cx.filter='brightness(1.7)';cx.globalAlpha=1-b.dark*0.75;putBoss(bossPic('mother',k,m+n+F+mad,()=>motherDraw(k,m,n,F,mad)),b.x,b.y);cx.globalAlpha=1;cx.filter='none';
  bossAhead('mother',k,()=>[0,1].flatMap(e=>['calm','stare','gape','daze'].flatMap(q=>[-1,1].flatMap(d=>[0,1,2,3].map(n=>[q+n+d+e,()=>motherDraw(k,q,n,d,e)])))));
  drawStance(b,b.r);
}
/* the Drowned Bell. b.atk.type: toll (rings the bell), slam (x, y, r, t, T like the Warden's), walk (dx, dy, phase tele or go) */
const KMODES=['calm','toll','raise','walk','daze','down'];
function drawKeeper(b){
  const a=b.atk,k=lookOf(b),mad=b.enraged?1:0,t=a&&a.type;if(t==='slam')b.fist=time+0.35;
  const m=b.sit?(b.bare===1?'bare':b.bare?'gone':b.sit===2?'calm':'daze'):b.stag>0?'daze':!a&&b.fist>time?'down':t==='slam'?'raise':t==='toll'?'toll':t==='walk'&&a.phase!=='tele'?'walk':'calm',f=beat(4,m==='daze'||b.sit?3:m==='toll'||m==='walk'?8:mad?7:4),shake=t==='slam'||(t==='walk'&&a.phase==='tele')?[0,PS][beat(2,12)]:0;
  shadow(b.x,b.y+b.r*0.6,b.r*2.4,b.r*0.7);if(t==='walk'&&a.phase==='tele'&&a.dx!==undefined)lane(b,a.dx,a.dy,340,0.2);if(t==='slam'&&a.r)spot(a,'255,93,115');
  if(b.hurtT>0)cx.filter='brightness(1.7)';putBoss(bossPic('keeper',k,m+f+mad,()=>keeperDraw(k,m,f,mad)),b.x+shake,b.y);cx.filter='none';
  bossAhead('keeper',k,()=>[0,1].flatMap(e=>KMODES.flatMap(q=>[0,1,2,3].map(n=>[q+n+e,()=>keeperDraw(k,q,n,e)]))));
  if(t==='slam'&&a.r)spot(a,'255,93,115',1);drawStance(b,b.r);
}
/* how thick the serpent is, in pixels, from the neck (0) to the tail (1) */
const serpR=t=>Math.max(2,Math.round(t<0.18?9+t*16:12.6*Math.pow(1-(t-0.18)/0.82,0.72)));
function drawSerpent(b){
  const tr=b.trail,n=Math.min(tr.length,196),k=lookOf(b),mad=b.enraged?1:0,L=[],D8=a=>((Math.round(a/(Math.PI/8))%16)+16)%16;
  for(let i=n-1;i>=8;i-=4){const s=tr[i],q=tr[Math.max(0,i-5)],t=i/n;L.push({x:s.x,y:s.y,r:serpR(t),d:D8(Math.atan2(q.y-s.y,q.x-s.x)),i,j:i>>2,t});}
  const put=(w,s,d,v)=>putBoss0(bossPic('serpent',k,[w,s.r,d,v,mad].join(),()=>serpentRing(k,w,s.r,d,mad,v)),s.x,s.y);
  for(const s of L)if(s.j%2)shadow(s.x,s.y+s.r*PS*0.75,s.r*PS*1.05,s.r*PS*0.4);
  if(L.length)put('t',{...L[0],r:12},L[0].d,0);
  for(const s of L)put('o',s,0,0);for(const s of L)put('b',s,0,0);
  for(const s of L){if(s.j%3===0&&s.t<0.93)put('p',s,s.d,0);if(s.j%3===1&&s.t<0.9)put('f',s,s.d,(s.j/3|0)%5);
    if(k.scar>2&&(s.j===20||s.j===31))put('h',s,0,0);}
  /* on top of everything: the wound, and what it took, on a chain around its neck */
  for(const s of L){if(k.wound&&(s.j===17||s.j===26))put('w',s,0,0);if(k.took&&s.j===9)put('s',s,s.d,0);}
  const a=b.atk,t=a&&a.type,m=b.stag>0?'calm':t==='lunge'?(a.phase==='tele'?'rear':'bite'):t==='summon'||t==='wave'||t==='spout'?'rear':'calm',d=D8(b.ang),sh=t==='lunge'&&a.phase==='tele'?[0,PS][beat(2,12)]:0;
  if(b.hurtT>0)cx.filter='brightness(1.7)';putBoss(bossPic('serpent',k,'H'+m+d+mad,()=>serpentHeadDraw(k,d,m,mad)),b.x+sh,b.y);cx.filter='none';
  bossAhead('serpent',k,()=>[0,1].flatMap(e=>['calm','rear','bite'].flatMap(q=>Array.from({length:16},(_,z)=>['H'+q+z+e,()=>serpentHeadDraw(k,z,q,e)]))));
  if(t==='spout')for(const s of a.spots)if(s.on&&!s.done)spot(s,'76,201,240',1);
  drawStance(b,b.r+4);
}
const putBoss0=(a,x,y)=>cx.drawImage(a.c,(Math.round(x/PS)-a.ox)*PS,(Math.round(y/PS)-a.oy)*PS,a.c.width*PS,a.c.height*PS);

/* in a boss fight the view leans towards the boss, so its face is not under the health bar. It never pushes you under the bar or
   behind the item button, and where the whole hall fits on the screen it only moves sideways */
const BCAM={x:0,y:0,t:0};
function bossCam(vw,vh,h){const b=scene==='dungeon'&&D&&D.boss&&(D.boss.alive||D.boss.sit)?D.boss:null,k=Math.min(1,Math.max(0,time-BCAM.t)*2.5),bar=(land()?54:138)/zoom;BCAM.t=time;let x=0,y=0;
  if(b&&dist(P,b)<vw*0.5+vh*0.5+160){x=clamp((b.x-P.x)*0.45,-vw*0.2,vw*0.2);if(h>=vh)y=b.y>P.y+40?clamp((b.y-P.y)*0.35,0,vh*0.12):clamp(b.y-b.r*5.4-bar-(P.y-20-vh/2),-vh*0.24,0);}
  if(scene==='island')y=xLean(vh);BCAM.x+=(x-BCAM.x)*k;BCAM.y+=(y-BCAM.y)*k;
  if(Math.abs(BCAM.x)>1){const x0=camX,q=camX+BCAM.x;camX=BCAM.x>0?Math.max(x0,Math.min(q,P.x-70/zoom)):Math.min(x0,Math.max(q,P.x-(land()?vw*0.64:vw-64/zoom)));}
  if(Math.abs(BCAM.y)>1){const y0=camY,hi=P.y-62-bar,lo=P.y+14-vh+(land()&&barItems(1).length?66:20)/zoom;y=Math.max(y0+BCAM.y,-170);camY=BCAM.y<0?Math.min(y0,Math.max(y,lo)):Math.max(y0,Math.min(y,hi));}}
