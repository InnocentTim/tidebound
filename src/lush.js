/* ================= LUSH: ground, paths, leaves and fences drawn with more depth =================
   Shadows lean to blue-green, light leans to warm yellow. Everything is our own drawing. */
const hexRgb=h=>{const n=parseInt(h.slice(1),16);return[n>>16,(n>>8)&255,n&255];};
const mixHex=(a,b,k)=>{const p=hexRgb(a),q=hexRgb(b);return'#'+p.map((v,i)=>clamp(Math.round(v+(q[i]-v)*k),0,255).toString(16).padStart(2,'0')).join('');};
/* tone: below zero is shade, above zero is sunlight */
const TN={};const tone2=(c,k)=>{const q=c+k.toFixed(2);return TN[q]||(TN[q]=k<0?mixHex(c,'#0e2f45',Math.min(0.85,-k)):mixHex(c,'#fff58a',Math.min(0.8,k)));};
const px3=v=>Math.round(v/PS)*PS;
/* leaves in heaps: every heap has its own dark underside and sunlit top, the lower ones overlap the ones behind */
function foliage(g,x,y,rx,ry,col,R,dots){
  ell(g,x,y+ry*0.06,rx*0.97,ry*0.96,tone2(col,-0.62));const L=[],m=Math.max(5,Math.round((rx+ry)/9)),cr=Math.max(5,Math.min(rx,ry)*0.34);
  for(let ring=0;ring<3;ring++){const q=[0.72,0.42,0.08][ring],n=Math.max(2,Math.round(m*[1.4,1,0.45][ring]));for(let i=0;i<n;i++){const a=(i+R()*0.6+ring*0.4)/n*6.283;L.push([x+Math.cos(a)*q*rx,y+Math.sin(a)*q*ry,cr*(0.85+R()*0.3)]);}}
  L.sort((a,b)=>a[1]-b[1]);const mt=g.getTransform(),leaf=(u,v,n,w,c)=>{for(let q=n+1;q<L.length;q++){const e=L[q];if(Math.hypot((u-e[0])/e[2],(v-e[1])/(e[2]*0.8))<0.94)return;}LEAFQ.push([mt.a*u+mt.c*v+mt.e,mt.b*u+mt.d*v+mt.f,w,c,hu]);},hu=hueOf(...hexRgb(col));
  L.forEach(([a,b,r],n)=>{const l=clamp(((x-a)/rx*0.45+(y-b)/ry)*0.36,-0.34,0.3),sm=r<7;ell(g,a+0.6,b+r*0.24,r*1.04,r*0.92,tone2(col,-0.56+l*0.4));ell(g,a,b,r*0.95,r*0.8,tone2(col,-0.2+l*0.9));ell(g,a-r*0.14,b-r*0.18,r*0.72,r*0.56,tone2(col,0.02+l*0.8));ell(g,a-r*0.24,b-r*0.34,r*0.42,r*0.28,tone2(col,0.2+l*0.7));
    /* single leaves, set after the picture is reduced so they stay sharp: a dark scallop below, light tips above */
    const S1=sm?0.5:0.3;for(let t=0.1;t<3.04;t+=S1)if(R()<0.8)leaf(a+Math.cos(t)*r*0.93,b+Math.sin(t)*r*0.8,n,1,tone2(col,-0.6+l*0.4));
    for(let t=3.5;t<5.6;t+=S1*1.3)if(R()<0.75)leaf(a+Math.cos(t)*r*0.6,b+Math.sin(t)*r*0.56,n,R()<0.5?2:1,tone2(col,clamp(0.4+l*0.8,0,0.72)));
    for(let i=0;i<r*0.45;i++){const t=R()*6.28,q=Math.sqrt(R())*0.8,v=b+Math.sin(t)*q*r*0.8;leaf(a+Math.cos(t)*q*r,v,n,R()<0.4?2:1,tone2(col,clamp((v<b?0.24:-0.38)+l*0.8,-0.7,0.6)));}});
  if(dots)for(let i=0;i<Math.max(6,rx*ry*0.02);i++){const a=R()*6.28,q=Math.sqrt(R())*0.82,u=x+Math.cos(a)*q*rx,v=y+Math.sin(a)*q*ry;ell(g,u+0.6,v+1.4,4,3.8,tone2(dots,-0.5));ell(g,u,v,3.6,3.4,dots);box(g,'#fffbe0',px3(u-1.4),px3(v-1.6),PS*0.8,PS*0.8);}}
/* bark with roots, a dark side and a few knots */
function trunk(g,w,h,c){const d=tone2(c,-0.45),l=mixHex(c,'#ffd9a0',0.3);poly(g,d,-w*2,1,-w*1.05,-6,-w*0.72,-h,w*0.74,-h,w*1.05,-7,w*2.1,1,w*0.9,-1,w*0.4,2,-w*0.3,-1,-w,2);poly(g,c,-w*1.7,0,-w*0.9,-7,-w*0.6,-h,w*0.35,-h,w*0.42,-6,w*0.9,-1,-w*0.2,-2);poly(g,l,-w*0.85,-6,-w*0.52,-h,-w*0.2,-h,-w*0.36,-8);
  for(let y=-9;y>-h+4;y-=8){box(g,d,-w*0.3,y,w*0.5,2.4);box(g,mixHex(c,'#ffffff',0.12),-w*0.1,y+2.6,w*0.4,2);}poly(g,tone2(c,-0.6),-w*0.75,-h*0.82,w*0.75,-h*0.82,w*0.75,-h,-w*0.75,-h);}
const LEAF={tree:'#4fae3f',tree2:'#79c843'};
Object.assign(GART,{
  tree:(g,v,R)=>{trunk(g,9,48,'#8a5a34');foliage(g,0,-74,47,40,'#48a83c',R);foliage(g,-7,-92,32,25,'#5cb93f',R);},
  pine:(g,v,R)=>{trunk(g,7,30,'#7a4f30');const c='#2f8f55';for(let i=0;i<6;i++){const y=-20-i*17.5,w=43-i*6.4;poly(g,tone2(c,-0.62),-w-2,y+5,0,y-30,w+2,y+5);const n=Math.max(3,Math.round(w/5.4));for(let k=0;k<=n;k++){const u=k/n*2-1,x=u*w,yy=y+4-Math.abs(u)*4;poly(g,tone2(c,-0.42+(u<0?0.1:-0.06)),x-7,yy-7,x,yy+7,x+7,yy-7);}poly(g,tone2(c,-0.16),-w*0.94,y-1,0,y-31,w*0.94,y-1,w*0.5,y+3,0,y,-w*0.5,y+3);poly(g,tone2(c,0.05),-w*0.88,y-2,-2,y-31,w*0.1,y-6,-w*0.42,y);
      for(let k=0;k<7-i*0.6;k++){const u=R()*1.5-1,q=R();box(g,tone2(c,u<0?0.3:-0.05),px3(u*w*0.75*(1-q*0.6)),px3(y-3-q*18),PS*2,PS);}}box(g,tone2(c,0.3),-3,-139+8,4,7);},
  bush:(g,v,R)=>{foliage(g,0,-20,26,19,'#4fae3f',R);for(let i=0;i<5;i++)strk(g,i%2?'#3a8a35':'#62b84a',3,-20+i*10,0,-22+i*11,-7);},
  berry:(g,v,R)=>{foliage(g,0,-20,26,19,'#3f9a45',R,['#e63946','#4361ee','#f15bb5','#ffd166'][v]);for(let i=0;i<5;i++)strk(g,i%2?'#2f7a35':'#55a84a',3,-20+i*10,0,-22+i*11,-7);},
});
/* fences and stone walls: rounded posts with light on the left, pegs, and grass around the foot */
const joinOld=joinArt;
joinArt=function(g,id,m,R){
  if(id==='fence'){const c='#b07a45',l='#e0ae6e',d='#6a4122',dd2='#472913';const rail=(x,y,w)=>{box(g,dd2,x,y+5,w,3);box(g,c,x,y,w,6);box(g,l,x,y,w,2.4);for(let i=6;i<w-4;i+=11)box(g,d,x+i,y+3.2,6,1.6);};
    if(m&4){box(g,dd2,-1,-50,6,34);box(g,c,-5,-50,7,33);box(g,l,-5,-50,2.6,33);for(let y=-46;y<-20;y+=9)box(g,d,-1.5,y,1.8,5);}
    if(m&2){rail(-29,-33,27);rail(-29,-18,27);}if(m&1){rail(2,-33,27);rail(2,-18,27);}
    box(g,dd2,3,-38,5,38);box(g,d,-7.5,-40,14,40);box(g,c,-7.5,-40,9.5,40);box(g,l,-7.5,-39,3.4,38);ell(g,-0.5,-40,7.6,4.6,l);ell(g,0.5,-39.4,5,2.8,'#c98f54');for(const y of [-31,-16]){box(g,dd2,-1.2,y,3,3);}box(g,d,-4,-10,6,1.8);box(g,d,-3,-25,5,1.8);
    for(const [x,h] of [[-10,9],[-7,5],[6,7],[9,10]])strk(g,x<0?'#4fae3f':'#3b8f38',3,x,1,x+(x<0?-2:2),-h);return;}
  if(id==='wall'){const st=(x,y,w,h)=>{box(g,'#4f5663',x,y,w,h);let r=0;for(let b=0;b<h-2;b+=8.6,r++)for(let a=(r%2?-6:0),i=0;a<w;a+=12,i++){const X=Math.max(x+1,x+a+1),E=Math.min(x+w-1,x+a+11.5);if(E-X<3)continue;const c=['#9aa3b0','#878f9d','#adb5c0','#939aa3','#a59f96'][(i*3+r*2+(m||0))%5];box(g,shade(c,-0.28),X,y+b+1,E-X,7.4);box(g,c,X,y+b+1,E-X,5);box(g,shade(c,0.35),X,y+b+1,(E-X)*0.7,1.9);}};
    if(m&4)st(-10,-50,20,28);const a=m&2?-28:-11,b=m&1?28:11;st(a,-31,b-a,31);box(g,'#c9d0d8',a-1,-36,b-a+2,6);box(g,'#eef1f4',a-1,-36,b-a+2,2.2);box(g,'#69717e',a-1,-30.5,b-a+2,2);for(let x=a+3,i=0;x<b-2;x+=9,i++)if((i+m)%3===0){ell(g,x,-35,5,3,'#5cae4a');ell(g,x+3,-31,3,4,'#3f8f3e');}for(let x=a+2,i=0;x<b;x+=8,i++)strk(g,i%2?'#4fae3f':'#3b8f38',3,x,1,x+(i%2?-2:2),-5-(i%3)*2);return;}
  return joinOld(g,id,m,R);};
/* a trodden path: warm earth, wheel marks and stones, with grass growing over the edge */
function lushPath(g,x,y,R,N,E,So,Wt,kind){const box=(g,c,a,b,w,h)=>{const X=px3(a),Y=px3(b);g.fillStyle=c;g.fillRect(X,Y,Math.max(PS,px3(a+w)-X),Math.max(PS,px3(b+h)-Y));},P0=ISLES[island.type].pal,Y0=ISLES[island.type].sand+30,lawn=(a,b)=>coast(x+T/2+a*T*0.8,y+T/2+b*T*0.8)>Y0,q=kind==='sand'?['#f0d59a','#dcb873','#fbeabf','#b98f50']:['#dda866','#c48a49','#efc88a','#8f5e2e'],G=[P0.grass,P0.alt,P0.tuft];
  box(g,q[0],x,y,T,T);
  for(let i=0;i<9;i++){const a=px3(x+R()*36),b=px3(y+R()*36);box(g,q[1+(i%2)],a,b,PS*(1+Math.floor(R()*3)),PS);if(i%3===0)box(g,q[1+(i%2)],a+PS,b+PS,PS*2,PS);}
  for(let i=0;i<2;i++)if(R()<0.55){const a=px3(x+7+R()*24),b=px3(y+7+R()*24),w=R()<0.4?9:6,c=['#b9b2a6','#a39c93','#cfc7b8'][Math.floor(R()*3)];box(g,q[3],a,b+PS,w+1.5,PS*1.4);box(g,c,a,b,w,PS*1.6);box(g,shade(c,0.45),a,b,w*0.6,PS*0.8);}
  /* the edge: a dark rim of earth, then teeth of grass hanging over it */
  const side=(open,f,grass)=>{if(!open)return;for(let t=0;t<T;t+=PS){const corner=Math.max(0,1-Math.min(t+f.a*99,T-PS-t+f.b*99)/12)*8,d=px3(3+R()*6+corner);if(!grass){const c=R()<0.6?P0.sand:mixHex(P0.sand,'#ffffff',0.3);f.r(t,0,d+PS,q[1]);f.r(t,0,d,c);continue;}f.r(t,0,d+PS,q[3]);f.r(t,0,d,R()<0.5?G[2]:G[0]);if(d>PS)f.r(t,0,d-PS,R()<0.3?G[1]:G[0]);}};
  side(!N,{a:Wt?1:0,b:E?1:0,r:(t,o,d,c)=>box(g,c,x+t,y,PS,d)},lawn(0,-1));side(!Wt,{a:N?1:0,b:So?1:0,r:(t,o,d,c)=>box(g,c,x,y+t,d,PS)},lawn(-1,0));
  side(!E,{a:N?1:0,b:So?1:0,r:(t,o,d,c)=>box(g,c,x+T-d,y+t,d,PS)},lawn(1,0));side(!So,{a:Wt?1:0,b:E?1:0,r:(t,o,d,c)=>{box(g,c===q[3]?q[1]:c,x+t,y+T-d,PS,d);if(c===G[1]||c===G[0])box(g,G[1],x+t,y+T-d,PS,PS);}},lawn(0,1));}
/* the whole island, painted pixel by pixel from the distance to the sea */
function buildIsland(){
  seaSync();const Y=ISLES[island.type],C=Y.pal,HL=C.hl||'#fff27a',HL2=C.hl2||'#fffbc0',SH=C.sh||'#0e3f4a',w=Math.ceil((island.w+M*2)/PS),h=Math.ceil((island.h+M*2)/PS),c=makeCanvas(w,h),g=c.getContext('2d'),im=g.createImageData(w,h),d=im.data,N=vnoise(Y.seed+9),N2=vnoise(Y.seed+31),R=rand(Y.seed+7),TD=terrainField(),pick=a=>a[Math.floor(R()*a.length)];
  const mx=(a,b,k)=>hexRgb(mixHex(a,b,k)),sand=hexRgb(C.sand),sandL=mx(C.sand,'#ffffff',0.35),sandD=mx(C.sand,C.wet,0.6),wet=hexRgb(C.wet),wetD=mx(C.wet,'#5a4a50',0.18),G=[mx(C.grass,SH,0.2),hexRgb(C.grass),hexRgb(C.alt),mx(C.alt,HL,0.24)],Gs=[mx(C.grass,SH,0.46),mx(C.grass,SH,0.32),mx(C.grass,SH,0.12),mx(C.alt,SH,0.14)],Gl=[mx(C.grass,HL,0.16),mx(C.grass,HL,0.36),mx(C.alt,HL,0.42),mx(C.alt,HL2,0.62)];
  const earth=[mx(C.bank,'#1c1024',0.5),mx(C.bank,'#1c1024',0.22),hexRgb(C.bank),mx(C.bank,'#ffd9a0',0.3)],edge=mx(C.dark,'#0e2f45',0.3);
  const hash=(x,y)=>{let n=(x*73856093^y*19349663)|0;n=Math.imul(n^(n>>>13),1274126177);return((n^(n>>>16))>>>0)/4294967295;},put=(i,j,q,a)=>{if(i<0||j<0||i>=w||j>=h)return;const k=(j*w+i)*4;d[k]=q[0];d[k+1]=q[1];d[k+2]=q[2];d[k+3]=a===undefined?255:a;},Z=new Int8Array(w*h).fill(-1);
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){const x=i*PS-M,y=j*PS-M,q=x<0||y<0||x>island.w||y>island.h?-200:sampleF(FLD,x,y);if(q<-84)continue;const r=hash(i,j),n=N(x/46,y/46);let col,a=255;
    if(q<0){const e=q+r*7+n*9;if(e<-58){col=[46,150,188];a=120;}else if(e<-24){col=[74,184,200];a=175;}else if(e<-6){col=[126,214,210];a=220;}else{col=[214,240,228];a=245;}if(q<-70)a*=0.55;put(i,j,col,a);continue;}
    const S0=Y.sand+n*16+N(x/17,y/17)*7,z=q-S0+hash(i>>1,3)*0+(hash(i,7)-0.5)*3;
    /* ground that drops toward you shows its side: earth with stones in it */
    let face=6;if(z>-8&&z<34){const s=clamp((sampleF(FLD,x,y-15)-sampleF(FLD,x,y+15))/26,-1,1);face=6+Math.max(0,s)*17;}
    if(q<9+n*4)col=q<4?wetD:r<0.12?wetD:wet;
    else if(z<0){const u=N(x/30+5,y/12);col=z>-5?sandD:u>0.5&&((j+Math.round(N(x/20,2)*3))%5===0)?sandD:r<0.035?sandD:r>0.965?sandL:n>0.3&&r>0.5?sandL:sand;}
    else if(z<face){const t=z/face,br=(i+((j>>1)&1?2:0))%5,s=hash(((i+((j>>1)&1?2:0))/5)|0,j>>1);col=face<9?(z<3?earth[0]:earth[2]):t<0.14?earth[0]:t>0.84?earth[0]:s<0.42?(br===0?earth[0]:(j&1)?earth[1]:mx('#a49c98',C.bank,0.35)):(r<0.2?earth[1]:r>0.9?earth[3]:earth[2]);}
    else{const e=z-face,u=N(x/88+9,y/70)*0.8+N(x/26,y/20)*0.42+(hash(i,j>>1)-0.5)*0.16,L=u<-0.42?0:u<0.16?1:u<0.6?2:3;Z[j*w+i]=L;col=e<3?Gl[1]:G[L];if(e>=3&&r<0.05)col=Gs[L];else if(e>=3&&r>0.975)col=Gl[L];if(e<-1)col=edge;}
    const th=terrainHeightAt(x,y,TD),sl=terrainSlopeAt(x,y,TD);
    if(th!==0){
      const high=th>0,amt=clamp(Math.abs(th)/3.2,0,0.58),tint=hexRgb(high?'#a8d985':'#bd9368');
      const shadeK=clamp(0.5-(high?1:-1)*(sampleF(FLD,x-12,y,)-sampleF(FLD,x+12,y,))*0.002,0.25,0.78);
      for(let c0=0;c0<3;c0++)col[c0]=Math.round(col[c0]*(1-amt)+tint[c0]*amt);
      if(sl>0.13){const rock=hexRgb(high?'#8d806d':'#9b704e'),f=clamp((sl-0.13)*1.6,0,0.62);for(let c0=0;c0<3;c0++)col[c0]=Math.round(col[c0]*(1-f)+rock[c0]*f);}
      if(shadeK<0.38)for(let c0=0;c0<3;c0++)col[c0]=Math.round(col[c0]*0.86);
    }
    put(i,j,col,a);}
  /* blades of grass, thicker in some places. Each tuft: dark at the foot, light at the tips */
  const LV=(i,j)=>i<0||j<0||i>=w||j>=h?-1:Z[j*w+i];const tuft=(i,j,k,L)=>{const B=[[-2,2,-1],[-1,k,0],[0,k+1,0],[1,k,0],[2,2,1]];for(const [a,len,lean] of B){if(hash(i+a,j+L)<0.22)continue;for(let q=0;q<len;q++)put(i+a+(q>len*0.6?lean:0),j-q,q===0?Gs[L]:q>=len-1?Gl[L]:q>len*0.45?G[Math.min(3,L+1)]:Gs[Math.min(3,L+1)]);}};
  for(let j=3;j<h-1;j++)for(let i=3;i<w-3;i++){const L=LV(i,j);if(L<0||LV(i,j-6)<0||LV(i-3,j)<0||LV(i+3,j)<0||LV(i,j+2)<0)continue;const m=N2(i/34,j/26)+N2(i/9,j/8)*0.5,p=m>0.5?0.05:m>0.05?0.02:0.006;if(hash(i*3+1,j*5+2)<p)tuft(i,j,m>0.5?3+(hash(i,j+9)*2|0):2,L);
    /* where the light meadow ends, its grass hangs over the darker one */
    const D=LV(i,j+1);if(D>=0&&D<L&&hash(i,j)<0.75){put(i,j+1,G[L]);if(hash(i,j+4)<0.5)put(i,j+2,G[L]);else put(i,j+2,Gs[D]);}}
  g.putImageData(im,0,0);g.setTransform(1/PS,0,0,1/PS,M/PS,M/PS);g.lineCap='round';g.lineJoin='round';
  const spotAt=()=>{const x=R()*island.w,y=R()*island.h;return[x,y,coast(x,y)];},onG=q=>q>Y.sand+40,B=(x,y,q,a,b)=>box(g,q,Math.round((x+M)/PS)*PS-M,Math.round((y+M)/PS)*PS-M,PS*(a||1),PS*(b||1));
  const fl=SEAN===0?['#ff8fbf','#ffb3d1','#ffffff','#c9a2ff','#ffe066','#ff6fa8']:SEAN===2?['#e0532f','#ffd166','#b83f6a','#ffb066']:SEAN===3?['#e8f4ff','#8fc7f0','#ffffff']:island.type==='pines'?['#ffffff','#9b5de5','#bde0fe']:island.type==='ember'?['#ff8c42','#ffd166','#ff5d73']:['#ff6b6b','#ffd166','#f15bb5','#ffffff','#b07cff','#ffa94d'];
  /* wild flowers in small families, each with a stem and a lit petal */
  for(let i=0,fn=[230,170,130,60][SEAN];i<fn;i++){const [x,y,q]=spotAt();if(!onG(q))continue;const col=pick(fl),dk=mixHex(col,'#3a1040',0.3),n=3+R()*4;for(let k=0;k<n;k++){const a=x+R()*46-23,b=y+R()*30-15;B(a,b+3,C.dark,1,2);B(a-3,b+6,C.tuft);B(a+3,b+4,C.tuft);B(a-3,b,dk);B(a+3,b,dk);B(a,b-3,mixHex(col,'#ffffff',0.35));B(a,b+3,dk);B(a,b,col==='#ffd166'?'#c96f2e':'#ffe066');}}
  /* clover, stones with moss, twigs, mushrooms and broad leaves */
  for(let i=0;i<430;i++){const [x,y,q]=spotAt();if(!onG(q))continue;const k=i%6;if(k<2){for(let s=0;s<5;s++){const a=x+R()*24-12,b=y+R()*15-7;B(a,b,mixHex(C.dark,C.grass,0.35),2,1);B(a,b-3,mixHex(C.alt,HL,0.2));}}
    else if(k===2){const s=R()<0.4?2:1;B(x-3,y+3*s,mixHex(C.dark,'#0e2f45',0.4),2+s*2,1);B(x,y,'#8f97a3',1+s,s);B(x,y-3,'#c3cad2',s+1,1);B(x+3*(s+1),y,'#6d7582',1,s);if(s>1)B(x+3,y-3,'#6fb851');}
    else if(k===3){for(let s=0;s<4;s++){const a=s*1.57+0.5;strk(g,mixHex(C.dark,'#0e2f45',0.25),4.5,x,y,x+Math.cos(a)*10,y+Math.sin(a)*6);strk(g,s%2?C.tuft:C.alt,3,x,y,x+Math.cos(a)*9-1,y+Math.sin(a)*5-2);}}
    else if(k===4&&R()<0.5){B(x,y,'#7a4f30',3,1);B(x+6,y-3,'#7a4f30',2,1);B(x,y-0.1,'#a9744a');}
    else if(R()<0.35){B(x,y,'#efe3cf',1,2);B(x-3,y-3,pick(['#d8483a','#b9774a']),3,1);B(x,y-5,'#ef8a6a');B(x+7,y+3,'#efe3cf');B(x+6,y,'#d8483a',2,1);}}
  /* shells, starfish, pebbles, driftwood and beach grass: all flat, you walk over them */
  for(let i=0,n=0;i<4500&&n<150;i++){const [x,y,q]=spotAt();if(q<16||q>Y.sand-14)continue;n++;const k=n%6,sh=mixHex(C.sand,'#5a3a2a',0.35);if(k===0){B(x-3,y+3,sh,4,1);ell(g,x,y,5.5,4.2,'#d98fa0');ell(g,x-1,y-1.4,4,2.6,'#ffd9e2');}else if(k===1){for(let s=0;s<5;s++){const a=s*1.257-1.57;strk(g,sh,4,x,y+2,x+Math.cos(a)*7,y+2+Math.sin(a)*6);}for(let s=0;s<5;s++){const a=s*1.257-1.57;strk(g,'#ee7f52',4,x,y,x+Math.cos(a)*7,y+Math.sin(a)*6);}ell(g,x,y,2.4,2.2,'#ffc09a');}else if(k===2){for(const [a,b,s] of [[0,0,2],[9,5,1],[-7,6,1]]){B(x+a,y+b+3,sh,s+1,1);B(x+a,y+b,'#a9a39c',s+0,1);B(x+a,y+b-1,'#d9d4cc');}}
    else if(k===3){for(const [a,b,h1] of [[-3,-6,9],[0,1,13],[3,7,8],[1,-3,10]])strk(g,mixHex(C.tuft,'#0e2f45',0.25),3,x+a+1.5,y+1,x+b+1.5,y-h1+1);for(const [a,b,h1] of [[-3,-6,10],[0,1,14],[3,7,9]])strk(g,mixHex(C.tuft,C.sand,0.28),3,x+a,y,x+b,y-h1);}
    else if(k===4&&R()<0.35){strk(g,sh,6,x-14,y+4,x+14,y);strk(g,'#a5825c',5,x-14,y,x+14,y-4);strk(g,'#d9ba8d',2.4,x-12,y-2,x+10,y-5);}else for(let s=0;s<3;s++)strk(g,mixHex(C.sand,C.wet,0.55),2.6,x+s*10,y,x+s*10+6,y-2);}
  islandBG=c;foam=[-4,-14,-26,-40].map(l=>contour(FLD,l));
}
/* the pier, the boat and Teo's sign */
function drawPier(){const p=island.pier,x0=p.x-0.6*T,dn=dayInfo(),warm=Math.max(dn.night,dn.dusk*0.72);
  /* gentle animated water ripples around the pier pilings and moored boat */
  for(let k=0;k<3;k++){const u=(time*0.42+k*0.33)%1,a=(1-u)*0.36;cx.strokeStyle=`rgba(220,248,255,${a.toFixed(2)})`;cx.lineWidth=1.5;cx.beginPath();cx.ellipse(p.x,p.y+28+k*36,18+u*22,6+u*7,0,0,7);cx.stroke();}
  cx.fillStyle='rgba(8,30,50,0.3)';cx.fillRect(px3(x0+6),px3(p.y-10),54,114);
  const H=TIDE_ART.harbor;
  drawArt(iart('pier',72,140,g=>{
    const w=52;
    /* dark cross-beams and the heavy pilings that carry the deck */
    box(g,H.ink,-31,-124,62,9);box(g,H.timberDark,-29,-124,58,6);
    for(const x of [-28,23])for(const y of [-100,-54,-8]){
      box(g,H.ink,x-1,y-15,9,29);box(g,H.timberDark,x,y-14,7,27);
      box(g,H.timberLight,x+1,y-13,2,23);box(g,H.timberDark,x+5,y-9,2,20);
      box(g,H.ironDark,x-0.5,y-15,8,3);box(g,H.timberSun,x+1,y-15,4,1.5);
    }
    /* individual deck boards: varied timber, cut ends, grain and iron fasteners */
    const boards=[H.timberMid,H.timber,H.timberLight,H.timberMid,H.timberDark];
    for(let i=0,y=-134;y<-10;y+=11.5,i++){
      const c=boards[i%boards.length],left=-w/2+(i%3===0?0:1);
      box(g,H.ink,left-1,y-1,w+2,12);
      box(g,c,left,y,w,9);
      box(g,tone2(c,0.2),left,y,w,2);
      box(g,tone2(c,-0.25),left,y+7,w,2);
      box(g,H.timberDark,left+5+(i*13)%25,y+4,11+(i%3)*4,1.2);
      box(g,tone2(c,0.32),left+7+(i*13)%25,y+3,7+(i%3)*3,1);
      for(const x of [left+3,left+w-5]){
        box(g,H.ironDark,x,y+3,2.8,2.8);
        box(g,H.ironLight,x,y+3,1,1);
      }
      if(i%3===1)box(g,H.timberSun,left+18,y+1,9,1);
    }
    /* outer mooring posts, caps and hand-worn rope lashings */
    for(const x of [-30,23]){
      for(const y of [-104,-62,-18]){
        box(g,H.ink,x-1,y-9,9,28);box(g,H.timberDark,x,y-8,7,26);
        box(g,H.timberLight,x+1,y-8,2,22);box(g,H.timberSun,x-1,y-10,9,3);
        box(g,H.ironDark,x+5,y-6,2,17);
      }
    }
    strk(g,H.rope,2.4,-26,-106,-24,-88,-26,-66);
    strk(g,H.rope,2.4,-26,-64,-24,-44,-26,-22);
    for(const [x,y] of [[-22,-112],[20,-112]]){
      box(g,H.ironDark,x-3,y,7,4);box(g,H.ironLight,x-2,y,4,1);
      strk(g,H.rope,1.6,x,y+2,x+3,y-3,x+6,y+2);
    }
  }),p.x,p.y+114);
  /* warm lanterns perched on the outer pier posts */
  for(const [lx,ly] of [[p.x-26,p.y+86],[p.x+27,p.y+86]]){box(cx,'#4a2f18',lx-3,ly-10,6,9);box(cx,warm>0.12?'#ffe694':'#d4b483',lx-2,ly-8,4,5);if(warm>0.12){cx.fillStyle=`rgba(255,214,120,${(0.32*warm).toFixed(2)})`;cx.fillRect(lx-4,ly+16+Math.sin(time*3+lx)*2,8,3);cx.fillRect(lx-2,ly+22+Math.sin(time*2.6+lx)*2,5,2);}}
  const boatWake=(x,y,phase)=>{for(let i=0;i<3;i++){const u=(time*0.22+i*0.34)%1,drift=Math.sin(time*0.7+phase)*7;cx.strokeStyle=`rgba(225,250,255,${((1-u)*0.32).toFixed(2)})`;cx.lineWidth=1.2;cx.beginPath();cx.moveTo(x-22+drift+u*9,y+5+i*3);cx.quadraticCurveTo(x-8+drift+u*13,y+1+i*4,x+5+drift+u*17,y+4+i*4);cx.stroke();}};
  if(HM===S||atLost()){const q=boatAt();boatWake(q.x,q.y,q.x*0.01);drawBoat(q.x,q.y,atLost()||!!S.lost.b);}else if(!away()){const bx=p.x+58,by=p.y+70;boatWake(bx,by,bx*0.01);drawBoat(bx,by,1);}
  drawArt(iart('fishsign',44,52,g=>{box(g,'#6b4526',-3,-30,6,30);box(g,'#a9744a',-3,-30,2.4,30);box(g,'#6b4526',-19,-48,38,24);box(g,'#d9b27c',-17,-46,34,18);box(g,'#eed2a0',-17,-46,34,3);ell(g,-2,-37,8,5,'#3a86b8');ell(g,-3,-38.5,5,2.4,'#8ed1ee');poly(g,'#3a86b8',5,-37,12,-42,12,-32);}),x0-52,p.y-10);}
