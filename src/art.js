/* ================= ART: draws a picture at full size, then turns it into crisp outlined pixel art ================= */
/* art(w,h,fn): fn draws with (0,0) at the bottom centre, y goes up as negative */
let LEAFQ=[];const hueOf=(r,g,b)=>{const m=Math.max(r,g,b),n=Math.min(r,g,b),d=m-n;return d<12?-1:60*(m===r?((g-b)/d+6)%6:m===g?(b-r)/d+2:(r-g)/d+4);},hueGap=(a,b)=>a<0||b<0?0:Math.min(Math.abs(a-b),360-Math.abs(a-b));
function art(w,h,fn,plain,max){const q0=LEAFQ;LEAFQ=[];const S=4/PS,c=makeCanvas(w*S,h*S),g=c.getContext('2d',{willReadFrequently:true});g.scale(S,S);g.translate(w/2,h);g.lineCap='round';g.lineJoin='round';fn(g);const l=LEAFQ;LEAFQ=q0;
  const k=crisp(c,!plain,4,max,l.length&&((on,px,w1)=>{for(const [x,y,n,col,hu] of l){const X=Math.floor(x/4)+1,Y=Math.floor(y/4)+1,q=hexRgb(col);for(let i=0;i<n;i++){const z=Y*w1+X+i;if(X+i>=0&&X+i<w1&&on[z]&&hueGap(hueOf(px[z*3],px[z*3+1],px[z*3+2]),hu)<52)for(let u=0;u<3;u++)px[z*3+u]=q[u];}}}));return{c:k,w,h};}
function drawArt(a,x,y,g){g=g||cx;const X=Math.round((x-a.w/2)/PS)*PS-PS,Y=Math.round((y-a.h)/PS)*PS-PS;g.drawImage(a.c,X,Y,a.c.width*PS,a.c.height*PS);}
const ell=(g,x,y,rx,ry,c)=>{g.fillStyle=c;g.beginPath();g.ellipse(x,y,rx,ry,0,0,7);g.fill();};
const poly=(g,c,...p)=>{g.fillStyle=c;g.beginPath();g.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);g.closePath();g.fill();};
const strk=(g,c,w,...p)=>{g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);g.stroke();};
const box=(g,c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h);};
function shade(hex,k){const n=parseInt(hex.slice(1),16),c=hueStep(n>>16,(n>>8)&255,n&255,k);return`rgb(${c[0]},${c[1]},${c[2]})`;}
function mushroomArt(g,h,r,cap,spot,glowy){const st=glowy?'#cdeee8':'#efe3cf';poly(g,st,-r*0.24,0,-r*0.17,-h*0.6,r*0.17,-h*0.6,r*0.26,0);poly(g,'rgba(60,40,60,0.25)',r*0.05,0,r*0.05,-h*0.6,r*0.17,-h*0.6,r*0.26,0);
  ell(g,0,-h*0.6,r*0.86,r*0.24,shade(cap,-0.5));g.fillStyle=cap;g.beginPath();g.ellipse(0,-h*0.6,r,h*0.42,0,Math.PI,0);g.ellipse(0,-h*0.6,r,r*0.2,0,0,Math.PI);g.fill();
  g.fillStyle=shade(cap,0.25);g.beginPath();g.ellipse(-r*0.32,-h*0.78,r*0.42,h*0.13,-0.4,0,7);g.fill();
  for(const [a,b,s] of [[-0.5,0.68,0.13],[0.02,0.86,0.15],[0.5,0.7,0.14],[-0.15,0.66,0.1],[0.24,0.62,0.09],[-0.76,0.6,0.09],[0.78,0.6,0.08]])ell(g,a*r,-h*b,s*r*1.15,s*r*0.9,spot);}
