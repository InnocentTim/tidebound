/* ================= PIXEL: the rules every picture in the game follows =================
   A tile is still authored on a 16 by 16 design grid and a character on a 16 by 32 grid, but the world now renders at a finer hybrid pixel density.
   Detail pixels are smaller on screen while silhouettes, palette discipline and crisp edges remain intact. At most 12 colours in one picture,
   never pure black or white. Light comes from the upper left; shade leans to blue and purple, light to yellow. */
const MAXC=12;
/* pure black and pure white get a hue, everything else stays */
function hueSafe(r,g,b){const m=Math.max(r,g,b),n=Math.min(r,g,b);if(m<34)return[Math.max(r,30),Math.max(g,20),Math.max(b,38)];if(n>244)return[255,250,232];return[r,g,b];}
/* shade: darker leans to blue and purple. Light: lighter leans to yellow */
function hueStep(r,g,b,k){const f=v=>clamp(Math.round(v),0,255);if(k<0){const q=-k;return[f(r*(1-q*1.04)+q*10),f(g*(1-q*1.08)+q*4),f(b*(1-q*0.8)+q*22)];}return[f(r+(255-r)*k),f(g+(246-g)*k*0.98),f(b+(196-b)*k*(b>196?0:0.82))];}
const cDist=(a,b)=>{const r=a[0]-b[0],g=a[1]-b[1],u=a[2]-b[2];return r*r*2+g*g*4+u*u*3;};
/* the few colours that say the most about a picture: the biggest areas first, then whatever differs most from those */
function pickPal(cols,max){const l=[...cols.values()].map(c=>[c[0]/c[3],c[1]/c[3],c[2]/c[3],c[3]]);if(!l.length)return[];l.sort((a,b)=>b[3]-a[3]);const p=[l[0]],d=l.map(c=>cDist(c,l[0]));while(p.length<max&&p.length<l.length){let bi=-1,bv=0;for(let i=0;i<l.length;i++){const v=d[i]*Math.sqrt(l[i][3]);if(v>bv){bv=v;bi=i;}}if(bi<0||d[bi]<260)break;p.push(l[bi]);for(let i=0;i<l.length;i++)d[i]=Math.min(d[i],cDist(l[i],l[bi]));}
  return p.map(c=>hueSafe(Math.round(c[0]),Math.round(c[1]),Math.round(c[2])));}
function histo(px,n,on){const m=new Map();for(let i=0;i<n;i++){if(on&&!on[i])continue;const r=px[i*3],g=px[i*3+1],b=px[i*3+2],k=(r>>3)<<10|(g>>3)<<5|b>>3,q=m.get(k);if(q){q[0]+=r;q[1]+=g;q[2]+=b;q[3]++;}else m.set(k,[r,g,b,1]);}return m;}
const nearC=(p,c)=>{let b=0,v=1e9;for(let i=0;i<p.length;i++){const d=cDist(p[i],c);if(d<v){v=d;b=i;}}return b;};
/* a big drawing becomes pixels: every pixel takes the colour that covers most of its square, so nothing blurs together */
function sampleArt(src,w,h,k,ox,oy,cover){const W0=src.width,H0=src.height,d=src.getContext('2d',{willReadFrequently:true}).getImageData(0,0,W0,H0).data,on=new Uint8Array(w*h),px=new Uint8Array(w*h*3),keys=new Int32Array(64),cnt=new Int32Array(64),sum=new Int32Array(192);
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const x0=Math.max(0,Math.round((x-ox)*k)),x1=Math.min(W0,Math.max(Math.round((x-ox)*k)+1,Math.round((x-ox+1)*k))),y0=Math.max(0,Math.round((y-oy)*k)),y1=Math.min(H0,Math.max(Math.round((y-oy)*k)+1,Math.round((y-oy+1)*k)));if(x1<=x0||y1<=y0)continue;let n=0,hit=0,all=0;
      for(let j=y0;j<y1;j++)for(let i=x0;i<x1;i++){all++;const z=(j*W0+i)*4;if(d[z+3]<128)continue;hit++;const q=(d[z]>>4)<<8|(d[z+1]>>4)<<4|d[z+2]>>4;let s=0;while(s<n&&keys[s]!==q)s++;if(s===n){if(n>=64)continue;n++;keys[s]=q;cnt[s]=0;sum[s*3]=sum[s*3+1]=sum[s*3+2]=0;}cnt[s]++;sum[s*3]+=d[z];sum[s*3+1]+=d[z+1];sum[s*3+2]+=d[z+2];}
      if(hit<all*cover)continue;let b=0;for(let s=1;s<n;s++)if(cnt[s]>cnt[b])b=s;const i=y*w+x;on[i]=1;for(let c=0;c<3;c++)px[i*3+c]=sum[b*3+c]/cnt[b];}
  return{on,px};}
/* the finished picture. outline: one pixel around it, in a dark shade of the colour beside it, lighter on the side the light comes from */
function crisp(src,outline,k,max,leaves){k=k||PS;const w=Math.ceil(src.width/k)+2,h=Math.ceil(src.height/k)+2,{on,px}=sampleArt(src,w,h,k,1,1,k>1?0.42:0.5),n=w*h,out=makeCanvas(w,h),g=out.getContext('2d'),im=g.createImageData(w,h),d=im.data;
  if(leaves)leaves(on,px,w,h);max=max||(outline?MAXC-3:MAXC);const P0=pickPal(histo(px,n,on),max),ix=new Int16Array(n).fill(-1),memo=new Map();
  for(let i=0;i<n;i++)if(on[i]){const c=[px[i*3],px[i*3+1],px[i*3+2]],q=c[0]<<16|c[1]<<8|c[2];let v=memo.get(q);if(v===undefined)memo.set(q,v=nearC(P0,c));ix[i]=v;}
  /* one light for everything: the edge toward the light is never the dark one, the edge away from it never the bright one */
  if(outline&&P0.length>2){const lum=c=>c[0]*0.3+c[1]*0.59+c[2]*0.11,step=(i,s)=>{const c=P0[i],want=hueStep(...c,s*0.24);let b=i,v=cDist(c,want)*0.8;P0.forEach((q,j)=>{if(j===i||(lum(q)-lum(c))*s<=0)return;const e=cDist(q,want);if(e<v){v=e;b=j;}});return b;},up=P0.map((_,i)=>step(i,1)),dn=P0.map((_,i)=>step(i,-1)),o=ix.slice(),at=(x,y)=>x<0||y<0||x>=w||y>=h?-1:o[y*w+x];
    for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){const i=y*w+x,c=o[i];if(c<0)continue;const lit=at(x,y-1)<0||at(x-1,y)<0,sh=at(x,y+1)<0||at(x+1,y)<0;if(lit&&!sh)ix[i]=up[c];else if(sh&&!lit)ix[i]=dn[c];}}
  if(outline){const m=[],lit=[],dark=new Map();for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x;if(on[i])continue;const a=x>0&&on[i-1]?i-1:-1,b=y>0&&on[i-w]?i-w:-1,c=x<w-1&&on[i+1]?i+1:-1,e=y<h-1&&on[i+w]?i+w:-1,q=a>=0?a:b>=0?b:c>=0?c:e;if(q<0)continue;const s=P0[ix[q]],L=a<0&&b<0,t=hueStep(...s,L?-0.6:-0.76),K=(t[0]>>4)<<8|(t[1]>>4)<<4|t[2]>>4,z=dark.get(K);m.push(i);lit.push(t);if(z){z[3]++;for(let u=0;u<3;u++)z[u]+=t[u];}else dark.set(K,[...t,1]);}
    const O=pickPal(dark,Math.max(1,Math.min(3,MAXC-P0.length)));m.forEach((i,j)=>{const c=O[nearC(O,lit[j])];d[i*4]=c[0];d[i*4+1]=c[1];d[i*4+2]=c[2];d[i*4+3]=255;});}
  for(let i=0;i<n;i++)if(ix[i]>=0){const c=P0[ix[i]];d[i*4]=c[0];d[i*4+1]=c[1];d[i*4+2]=c[2];d[i*4+3]=255;}
  g.putImageData(im,0,0);return out;}
/* floors and rooms: big pictures keep one shared set of colours, a little larger because many things lie on them */
function pixelate(c,max){const w=Math.ceil(c.width/PS),h=Math.ceil(c.height/PS),d=c.getContext('2d',{willReadFrequently:true}).getImageData(0,0,c.width,c.height).data,n=w*h,px=new Uint8Array(n*3),al=new Uint8Array(n);for(let y=0;y<h;y++)for(let x=0;x<w;x++){const z=(Math.min(c.height-1,Math.floor((y+0.5)*PS))*c.width+Math.min(c.width-1,Math.floor((x+0.5)*PS)))*4,i=y*w+x;al[i]=d[z+3]>127?1:0;px[i*3]=d[z];px[i*3+1]=d[z+1];px[i*3+2]=d[z+2];}
  const P0=pickPal(histo(px,n,al),max||28),o=makeCanvas(w,h),g=o.getContext('2d'),im=g.createImageData(w,h),q=im.data,memo=new Map();for(let i=0;i<n;i++)if(al[i]){const r=px[i*3],gg=px[i*3+1],b=px[i*3+2],k=r<<16|gg<<8|b;let v=memo.get(k);if(v===undefined)memo.set(k,v=nearC(P0,[r,gg,b]));const t=P0[v];q[i*4]=t[0];q[i*4+1]=t[1];q[i*4+2]=t[2];q[i*4+3]=255;}g.putImageData(im,0,0);return o;}
/* ---------- the world picture itself: whatever is drawn into it lands on whole pixels with hard edges ---------- */
(()=>{const C=pcx,N=CanvasRenderingContext2D.prototype,n={};for(const k of ['beginPath','moveTo','lineTo','closePath','arc','ellipse','quadraticCurveTo','bezierCurveTo','rect','roundRect','fill','stroke','fillRect','strokeRect','drawImage','clip','save','restore','translate','scale','rotate','transform','setTransform','createRadialGradient'])n[k]=N[k];
  let M0=null,sub=[],cur=null,rad=null,stack=[];const mt=()=>M0||(M0=C.getTransform()),fs=Object.getOwnPropertyDescriptor(N,'fillStyle');
  for(const k of ['translate','scale','rotate','transform','setTransform'])C[k]=function(...a){M0=null;return n[k].apply(C,a);};
  C.save=()=>{stack.push(rad);n.save.call(C);};C.restore=()=>{if(stack.length)rad=stack.pop();M0=null;n.restore.call(C);};
  Object.defineProperty(C,'fillStyle',{get:()=>rad||fs.get.call(C),set:v=>{if(v&&v.stops)rad=v;else{rad=null;fs.set.call(C,v);}}});
  C.createRadialGradient=(x0,y0,r0,x1,y1,r1)=>{const s=[];return{x0,y0,x1,y1,r1,stops:s,addColorStop:(p,c)=>{s.push([p,rgbaOf(c)]);}};};
  const pt=(x,y)=>{const m=mt();cur.push(m.a*x+m.c*y+m.e,m.b*x+m.d*y+m.f);},go=()=>{cur=[];cur.shut=false;sub.push(cur);},last=()=>{if(!cur)go();return cur;};
  C.beginPath=()=>{sub=[];cur=null;C.ux=C.uy=0;};C.moveTo=(x,y)=>{go();pt(x,y);C.ux=x;C.uy=y;};C.lineTo=(x,y)=>{last();pt(x,y);C.ux=x;C.uy=y;};C.closePath=()=>{if(!cur||!cur.length)return;cur.shut=true;const a=cur[0],b=cur[1];cur=null;C.reopen=[a,b];};
  C.ellipse=(x,y,rx,ry,ro,a0,a1,ccw)=>{let da=a1-a0;if(ccw){if(da>0)da=da%6.28319-6.28319;if(da<-6.28319)da=-6.28319;}else{if(da<0)da=da%6.28319+6.28319;if(da>6.28319)da=6.28319;}const m=mt(),R=Math.max(rx,ry)*Math.hypot(m.a,m.b),s=Math.max(3,Math.ceil(Math.abs(da)/6.283*clamp(R*2.4,10,64))),c=Math.cos(ro),z=Math.sin(ro);last();for(let i=0;i<=s;i++){const a=a0+da*i/s,u=Math.cos(a)*rx,v=Math.sin(a)*ry;pt(x+u*c-v*z,y+u*z+v*c);if(i===s){C.ux=x+u*c-v*z;C.uy=y+u*z+v*c;}}};
  C.arc=(x,y,r,a,b,ccw)=>C.ellipse(x,y,r,r,0,a,b,ccw);
  C.quadraticCurveTo=(a,b,x,y)=>{last();const u=C.ux,v=C.uy;for(let i=1;i<=10;i++){const t=i/10,q=1-t;pt(q*q*u+2*q*t*a+t*t*x,q*q*v+2*q*t*b+t*t*y);}C.ux=x;C.uy=y;};
  C.bezierCurveTo=(a,b,c,d,x,y)=>{last();const u=C.ux,v=C.uy;for(let i=1;i<=14;i++){const t=i/14,q=1-t;pt(q*q*q*u+3*q*q*t*a+3*q*t*t*c+t*t*t*x,q*q*q*v+3*q*q*t*b+3*q*t*t*d+t*t*t*y);}C.ux=x;C.uy=y;};
  C.rect=(x,y,w,h)=>{go();pt(x,y);pt(x+w,y);pt(x+w,y+h);pt(x,y+h);cur.shut=true;cur=null;};
  C.roundRect=(x,y,w,h,r)=>{r=Math.min(Array.isArray(r)?r[0]:r||0,w/2,h/2);if(r<=0){C.rect(x,y,w,h);return;}go();C.arc(x+w-r,y+r,r,-1.5708,0);C.arc(x+w-r,y+h-r,r,0,1.5708);C.arc(x+r,y+h-r,r,1.5708,3.1416);C.arc(x+r,y+r,r,3.1416,4.7124);cur.shut=true;cur=null;};
  /* rows of whole pixels inside the shape (non-zero winding) */
  const rows=(l,f)=>{let y0=1e9,y1=-1e9,X0=1e9,X1=-1e9;for(const s of l)for(let i=0;i<s.length;i+=2){y0=Math.min(y0,s[i+1]);y1=Math.max(y1,s[i+1]);X0=Math.min(X0,s[i]);X1=Math.max(X1,s[i]);}if(!(y1>=y0)||X1<0||y1<0||X0>pix.width||y0>pix.height)return;let any=false;const a=Math.max(0,Math.ceil(y0-0.5)),b=Math.min(pix.height-1,Math.ceil(y1-0.5)-1),q=[];
    for(let y=a;y<=b;y++){const c=y+0.5;q.length=0;for(const s of l){const m=s.length;if(m<6)continue;for(let i=0;i<m;i+=2){const j=(i+2)%m,p=s[i+1],r=s[j+1];if(p<=c===r<=c)continue;q.push([s[i]+(c-p)/(r-p)*(s[j]-s[i]),r>p?1:-1]);}}if(!q.length)continue;q.sort((u,v)=>u[0]-v[0]);let w=0,st=0;for(const [x,k] of q){if(!w)st=x;w+=k;if(!w){const u=Math.max(0,Math.ceil(st-0.5)),v=Math.min(pix.width,Math.ceil(x-0.5));if(v>u){any=true;f(u,y,v-u);}}}}
    if(!any&&X1-X0<3&&y1-y0<3)f(Math.floor((X0+X1)/2),Math.floor((y0+y1)/2),1);};
  const flat=f=>{const m=mt();n.setTransform.call(C,1,0,0,1,0,0);f();n.setTransform.call(C,m);};
  const paint=(l,style)=>{if(style&&style.stops){const m=mt(),k=Math.hypot(m.a,m.b)||1,X=m.a*style.x1+m.c*style.y1+m.e,Y=m.b*style.x1+m.d*style.y1+m.f,U=m.a*style.x0+m.c*style.y0+m.e,V=m.b*style.x0+m.d*style.y0+m.f,R=style.r1*k,B=5,col=[];for(let i=0;i<B;i++)col.push(radCol(style.stops,(i+0.3)/B));flat(()=>{let lc=-1;rows(l,(x,y,w)=>{let s=x,p=-1;for(let i=x;i<=x+w;i++){let b=-1;if(i<x+w){const t=Math.hypot(i+0.5-(U*0.7+X*0.3),y+0.5-(V*0.7+Y*0.3))/R;b=Math.min(B-1,Math.floor(t*B));}if(b!==p){if(p>=0){if(lc!==p){fs.set.call(C,col[p]);lc=p;}n.fillRect.call(C,s,y,i-s,1);}p=b;s=i;}}});});return;}
    flat(()=>rows(l,(x,y,w)=>n.fillRect.call(C,x,y,w,1)));};
  C.fill=()=>{paint(sub,rad);};
  C.fillRect=(x,y,w,h)=>{const m=mt();if(Math.abs(m.b)>1e-6||Math.abs(m.c)>1e-6||rad){const o=sub,c=cur;sub=[];C.rect(x,y,w,h);paint(sub,rad);sub=o;cur=c;return;}let a=m.a*x+m.e,b=m.d*y+m.f,c=a+m.a*w,d=b+m.d*h;if(c<a)[a,c]=[c,a];if(d<b)[b,d]=[d,b];const X=Math.round(a),Y=Math.round(b);n.setTransform.call(C,1,0,0,1,0,0);n.fillRect.call(C,X,Y,Math.max(1,Math.round(c)-X),Math.max(1,Math.round(d)-Y));n.setTransform.call(C,m);};
  /* lines: thin ones are a row of single pixels, thick ones are filled shapes */
  const dashed=(l,d)=>{const o=[];for(const s0 of l){const s=s0.shut?[...s0,s0[0],s0[1]]:s0;let k=0,left=d[0],on=true,c=[s[0],s[1]];for(let i=2;i<s.length;i+=2){let x=s[i-2],y=s[i-1];const X=s[i],Y=s[i+1];let L=Math.hypot(X-x,Y-y);while(L>left){const t=left/L;x+=(X-x)*t;y+=(Y-y)*t;L-=left;if(on){c.push(x,y);o.push(c);}on=!on;c=[x,y];k=(k+1)%d.length;left=d[k];}left-=L;if(on)c.push(X,Y);}if(on&&c.length>2)o.push(c);}return o;};
  C.stroke=()=>{const m=mt(),sc=(Math.hypot(m.a,m.b)+Math.hypot(m.c,m.d))/2,w=C.lineWidth*sc,D=C.getLineDash();let l=sub.filter(s=>s.length>=4);if(D.length)l=dashed(l,D.map(v=>Math.max(1,v*sc)));const F=fs.get.call(C),st=C.strokeStyle;fs.set.call(C,st);
    if(w<1.7)flat(()=>{const seen=new Set(),dot=(x,y)=>{if(x<0||y<0||x>=pix.width||y>=pix.height)return;const k=y*8192+x;if(seen.has(k))return;seen.add(k);n.fillRect.call(C,x,y,1,1);};for(const s0 of l){const s=s0.shut?[...s0,s0[0],s0[1]]:s0;for(let i=2;i<s.length;i+=2){let x=Math.floor(s[i-2]),y=Math.floor(s[i-1]);const X=Math.floor(s[i]),Y=Math.floor(s[i+1]),dx=Math.abs(X-x),dy=-Math.abs(Y-y),a=x<X?1:-1,b=y<Y?1:-1;if(dx-dy>4000)continue;let e=dx+dy;for(;;){dot(x,y);if(x===X&&y===Y)break;const q=2*e;if(q>=dy){e+=dy;x+=a;}if(q<=dx){e+=dx;y+=b;}}}}});
    else{const r=w/2,o=[],disc=(x,y)=>{const s=[],k=Math.max(8,Math.min(24,Math.ceil(r*3)));for(let i=0;i<k;i++){const a=i/k*6.28319;s.push(x+Math.cos(a)*r,y+Math.sin(a)*r);}o.push(s);},round=C.lineCap==='round';
      for(const s0 of l){const s=s0.shut?[...s0,s0[0],s0[1]]:s0,m2=s.length;let pa=null;for(let i=2;i<m2;i+=2){const dx=s[i]-s[i-2],dy=s[i+1]-s[i-1],L=Math.hypot(dx,dy);if(L<0.01)continue;const a=Math.atan2(dy,dx),nx=-dy/L*r,ny=dx/L*r;o.push([s[i-2]-nx,s[i-1]-ny,s[i]-nx,s[i+1]-ny,s[i]+nx,s[i+1]+ny,s[i-2]+nx,s[i-1]+ny]);if(pa!==null&&Math.abs(angDiff(a,pa))>0.22)disc(s[i-2],s[i-1]);pa=a;}if(round&&!s0.shut){disc(s[0],s[1]);disc(s[m2-2],s[m2-1]);}}
      paint(o,null);}
    fs.set.call(C,F);};
  C.strokeRect=(x,y,w,h)=>{const o=sub,c=cur;sub=[];C.rect(x,y,w,h);C.stroke();sub=o;cur=c;};
  C.clip=()=>{const m=mt();n.setTransform.call(C,1,0,0,1,0,0);n.beginPath.call(C);for(const s of sub){if(s.length===8&&s[1]===s[3]&&s[0]===s[6]){const x=Math.round(s[0]),y=Math.round(s[1]);n.rect.call(C,x,y,Math.round(s[4])-x,Math.round(s[5])-y);}else for(let i=0;i<s.length;i+=2)i?n.lineTo.call(C,s[i],s[i+1]):n.moveTo.call(C,s[i],s[i+1]);}n.clip.call(C);n.setTransform.call(C,m);};
  /* pictures: always on whole pixels. A picture that leans is moved row by row, never bent */
  C.drawImage=(img,...a)=>{const m=mt();if(Math.abs(m.b)>1e-6){n.drawImage.call(C,img,...a);return;}let sx=0,sy=0,sw=img.width,sh=img.height,x,y,w,h;if(a.length===2){[x,y]=a;w=sw;h=sh;}else if(a.length===4)[x,y,w,h]=a;else[sx,sy,sw,sh,x,y,w,h]=a;const fx=m.a<0,dw=Math.max(1,Math.round(Math.abs(m.a*w))),dh=Math.max(1,Math.round(Math.abs(m.d*h))),Y=Math.round(m.b*x+m.d*y+m.f),lean=v=>Math.round(m.a*(fx?x+w:x)+m.c*v+m.e);
    const put=(X,Y0,v0,v1)=>{if(X>pix.width||X+dw<0)return;if(fx){n.setTransform.call(C,-1,0,0,1,X+dw,0);X=0;}else n.setTransform.call(C,1,0,0,1,0,0);n.drawImage.call(C,img,sx,sy+sh*v0,sw,sh*(v1-v0),X,Y0,dw,dh*(v1-v0));};
    if(Math.abs(m.c)<1e-6)put(lean(y),Y,0,1);else{let s=0,p=null;for(let r=0;r<=dh;r++){const X=r<dh?lean(y+h*(r+0.5)/dh):null;if(X!==p){if(p!==null)put(p,Y+s,s/dh,r/dh);p=X;s=r;}}}
    n.setTransform.call(C,m);};
})();
function rgbaOf(c){if(c[0]==='#'){const q=parseInt(c.slice(1),16);return[q>>16,(q>>8)&255,q&255,1];}const l=c.match(/[\d.]+/g).map(Number);return[l[0],l[1],l[2],l.length>3?l[3]:1];}
function radCol(s,t){let i=0;while(i<s.length-1&&s[i+1][0]<t)i++;const a=s[i],b=s[Math.min(i+1,s.length-1)],k=b[0]>a[0]?clamp((t-a[0])/(b[0]-a[0]),0,1):0;return`rgba(${a[1].map((v,j)=>j<3?Math.round(v+(b[1][j]-v)*k):+(v+(b[1][j]-v)*k).toFixed(3)).join()})`;}
/* ---------- figures that move: every pose is drawn once and kept, like the frames of a sprite sheet ---------- */
const POSES={};let NOSH=false;
let RKZ=null;
function posed(k,w,h,ax,ay,f){if(RKZ){/* rare monsters: the same picture drawn bigger, not blown up, with the colour of their element */const z=RKZ,K=z.k,q=f;k=z.id+k;w=Math.ceil(w*K);h=Math.ceil(h*K);ax*=K;ay*=K;f=()=>{cx.save();cx.scale(K,K);q();cx.restore();cx.save();cx.globalCompositeOperation='source-atop';cx.globalAlpha=0.34;cx.fillStyle=z.c;cx.fillRect(-ax-2,-ay-2,w+4,h+4);cx.restore();};}let a=POSES[k];if(!a){const c=makeCanvas(w*4/PS,h*4/PS),g=c.getContext('2d',{willReadFrequently:true}),o=cx,t=deferText,n=NOSH;g.scale(4/PS,4/PS);g.translate(ax,ay);cx=g;deferText=false;NOSH=true;try{f();}finally{cx=o;deferText=t;NOSH=n;}a=POSES[k]={c:crisp(c,true,4),ax,ay};}return a;}
/* the same without the dark line around it, for parts that join into one body */
function raw(k,w,h,f){let a=POSES[k];if(!a){const c=makeCanvas(w*4/PS,h*4/PS),g=c.getContext('2d',{willReadFrequently:true}),o=cx,t=deferText,n=NOSH;g.scale(4/PS,4/PS);g.translate(w/2,h/2);cx=g;deferText=false;NOSH=true;try{f();}finally{cx=o;deferText=t;NOSH=n;}a=POSES[k]={c:crisp(c,false,4),ax:w/2,ay:h/2};}return a;}
const putRaw=(a,x,y)=>putPose(a,x,y);
function putPose(a,x,y){cx.drawImage(a.c,Math.round((x-a.ax)/PS)*PS-PS,Math.round((y-a.ay)/PS)*PS-PS,a.c.width*PS,a.c.height*PS);}
const beat=(n,fps,o)=>Math.floor(time*fps+(o||0))%n;
/* a character: x is the middle, y the soles of the feet */
function putSpr(img,x,y,g){(g||cx).drawImage(img,Math.round(x/PS-img.width/2)*PS,Math.round(y/PS-img.height)*PS,img.width*PS,img.height*PS);}
