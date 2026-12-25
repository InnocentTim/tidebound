/* ================= PAVING: it runs on up to the walls of a house, becomes steps where the land drops, and sand or grass lies over its edge ================= */
const PAVEC={cobble:'#a7aeb8',brick:'#c96a50',plank:'#b98250',mosaic:'#5fa8c4',steps:'#bcc3cb',checker:['#d97b53','#4a94c4','#a86cc1'],htile:'#b9c2cc',hfloor:'#b98250',sand:'#e6c587',dirt:'#c99252',gravel:0,carpet:0};
const isPave=t=>PAVEC[t]!==undefined;
const kitAt=(x,y)=>isKit(gObj.get(gk(x,y)));
/* the half of a wall tile that looks outside takes over the paving beside it, so no strip of grass is left */
function wallPave(g,x,y){if(!kitAt(x,y))return;const own=gGround.get(gk(x,y));if(own&&!HWALL.has(gk(x,y)))return;
  const at=(a,b)=>{const k=gk(a,b),o=gGround.get(k);return o&&isPave(o.t)&&!ROOMAT.has(k)?o:null;};
  for(const [i,j] of [[-1,-1],[1,-1],[-1,1],[1,1]]){if(ROOMAT.has(gk(x+i,y))||ROOMAT.has(gk(x,y+j)))continue;const h=kitAt(x+i,y),v=kitAt(x,y+j);if(h&&v&&ROOMAT.has(gk(x+i,y+j)))continue;const o=h&&v?at(x+i,y+j):h?at(x,y+j):v?at(x+i,y):at(x+i,y)||at(x,y+j);if(!o)continue;
    g.save();g.beginPath();g.rect((x+(i>0?0.5:0))*T,j>0?y*T+22:y*T,T/2,j>0?T-22:22);g.clip();paintGround(g,Object.assign({},o,{x,y,u:0,dk:0}));g.restore();}}
let PVN={k:'',n:null};
const phash=(x,y)=>{let n=(x*73856093^y*19349663)|0;n=Math.imul(n^(n>>>13),1274126177);return((n^(n>>>16))>>>0)/4294967295;};
/* laid over the finished tile, dot by dot, along the same line where the island itself has its bank */
function paveLand(g,o,x,y,N,E,So,Wt){if(o.u||o.dk||!FLD||o.t==='gravel'||o.t==='carpet')return;const Y=ISLES[island.type],C=Y.pal,mid=coast(x+T/2,y+T/2);if(mid<=0)return;if(PVN.k!==Y.seed)PVN={k:Y.seed,n:vnoise(Y.seed+9)};const nz=PVN.n,c0=PAVEC[o.t],col=Array.isArray(c0)?c0[o.v||0]:c0,flat=mid>Y.sand+70,on=(i,j)=>{const q=gGround.get(gk(o.x+i,o.y+j));return q?isPave(q.t)&&q.t!=='gravel':kitAt(o.x+i,o.y+j);},soft=o.t==='sand'||o.t==='dirt';
  N=N||on(0,-1);E=E||on(1,0);So=So||on(0,1);Wt=Wt||on(-1,0);
  const lit=shade(col,0.32),tread=shade(col,0.06),ris=shade(col,-0.42),ris2=shade(col,-0.56),grs=[C.grass,C.tuft,C.alt],sn=[C.sand,mixHex(C.sand,'#ffffff',0.3),mixHex(C.sand,C.wet,0.5)],Q=(c,a,b)=>{g.fillStyle=c;g.fillRect(a,b,PS,PS);},x0=Math.ceil(x/PS)*PS,y0=Math.ceil(y/PS)*PS;
  for(let b=y0;b<y+T;b+=PS)for(let a=x0;a<x+T;a+=PS){const h=phash(Math.round(a/PS),Math.round(b/PS)),e=Math.min(Wt?99:a-x,E?99:x+T-PS-a,N?99:b-y,So?99:y+T-PS-b);let z=99,face=6;
    if(!flat){const n=nz(a/46,b/46);z=sampleF(FLD,a,b)-(Y.sand+n*16+nz(a/17,b/17)*7);if(z>-8&&z<34)face=6+Math.max(0,clamp((sampleF(FLD,a,b-15)-sampleF(FLD,a,b+15))/26,-1,1))*17;}
    if(z<0){/* on the beach: sand blown over the edge and into the joints, and the shadow under the last step */
      if(z>-4&&!soft)Q(h<0.5?ris:ris2,a,b);else if(!soft&&(e<PS*(1+Math.floor(h*3))||h<0.07+(e<12?0.16:0)))Q(sn[h*31%1<0.55?0:h*17%1<0.6?1:2],a,b);continue;}
    if(z<face){const k=face>15?3:face>9?2:1,u=z/face*k,f=u-Math.floor(u);Q(f<0.42?(h<0.25?ris2:ris):f<0.6?lit:h<0.12?shade(col,-0.12):tread,a,b);continue;}
    if(!soft&&e<PS*(h<0.3?2:h<0.72?1:0))Q(grs[Math.floor(h*97%1*3)],a,b);}}
