/* ================= HERO, FRONT AND BACK: the same 16 x 32 person, walking towards you (d) or away from you (u) ================= */
/* same poses as heroFrame: 0 to 3 are the walk, 4 stands, 5 bends one pixel, 6 stretches one pixel. The middle of the picture lies between columns 6 and 7 */
function heroFrameV(L,pose,trim,kid,back){const c=makeCanvas(14,30),g=c.getContext('2d',{willReadFrequently:true}),D=(q,k)=>shadeHex(q,k);let U=0;const B=(x,y,w,h,q)=>{g.fillStyle=q;g.fillRect(x,y+U,w,h);},E=(x,y)=>g.clearRect(x,y+U,1,1);
  const K=kid?5:0,up=pose===5?1:pose===1||pose===3||pose===6?-1:0,sk=L.skin,skD=mixHex(sk,'#7a2f4a',0.26),h=L.hairC,hD=D(h,-0.32),hL=D(h,0.24),s=L.shirt,sD=D(s,-0.28),sL=D(s,0.24),p=L.pants,pD=D(p,-0.3),f=L.body==='f',m=L.body==='m',H=L.hair,O=L.outfit,hat=L.hat!=='none';
  const long=O==='robe',skirt=O==='dress'||long,x0=m?2:3,w=m?10:8,cream='#fbf1d8',k=L.hatC,kD=D(k,-0.3),kL=D(k,0.28);
  U=up+K;
  /* hair that hangs behind the body, seen from the front */
  if(!back){if(H==='long'){B(2,6,10,13,hD);}if(H==='afro'){B(1,2,12,10,hD);B(0,4,14,7,hD);B(1,3,11,8,h);}if(H==='locs')for(const [x,l] of [[1,9],[2,12],[10,12],[11,9]]){B(x,6,1,l,x<7?h:hD);B(x,6+l,1,1,hD);}if(H==='curls')B(1,5,12,8,hD);if(H==='pony')B(10,4,3,6,hD);}
  /* legs: one steps towards you, the other stays behind */
  U=0;const bare=O==='dress'||(O==='tank'&&f),leg=(x,lift,far)=>{const y=21,n=8-lift-K;B(x,y+K,3,n-2,bare?(far?skD:sk):(far?pD:p));if(!bare)B(x+2,y+K,1,n-2,pD);B(x,y+K+n-3,3,3,'#6b4630');B(x,y+K+n-1,3,1,'#3f2a26');};
  const l=pose===0?[0,1]:pose===2?[1,0]:pose===1?[0,2]:pose===3?[2,0]:[0,0];leg(m?3:3,l[0],l[0]>0);leg(m?8:8,l[1],l[1]>0);
  U=up+K;
  /* body */
  B(x0,14,w,8,s);B(x0+w-2,14,2,8,sD);B(x0,20,w,2,sD);B(x0,14,2,4,sL);if(f&&!skirt){E(x0,18);E(x0+w-1,18);}
  if(O==='stripes'){B(x0,14,w,7,cream);for(const y of [15,17,19])B(x0,y,w,1,s);if(back)B(5,14,4,3,s);}
  if(O==='vest'&&!back){B(5,14,4,7,cream);B(6,16,1,1,sD);B(6,18,1,1,sD);}
  if(O==='overalls'){B(x0,17,w,5,p);B(x0+1,14,2,3,p);B(x0+w-3,14,2,3,p);B(x0+w-2,17,2,5,pD);if(back){B(x0+2,16,w-4,1,p);}else{B(5,18,4,2,D(p,0.24));B(x0+1,16,1,1,'#ffd166');B(x0+w-3,16,1,1,'#ffd166');}}
  if(O==='tank'){B(x0,14,2,2,sk);B(x0+w-2,14,2,2,skD);if(!back)B(6,14,2,1,sk);}
  if(!skirt&&O!=='overalls'){B(x0,21,w,1,pD);if(!back)B(6,21,2,1,'#ffd166');}
  if(skirt){B(x0,19,w,1,D(p,0.1));const e=long?27-K-up:24;for(let y=20;y<=e;y++){const o=y>21?1:0;B(x0-o,y,w+o*2,1,s);B(x0+w-2+o,y,2,1,sD);}B(x0+2,21,1,e-20,sD);B(x0+w-4,22,1,e-21,back?sD:sL);B(x0-1,e,w+2,1,long?D(p,0.1):sL);}
  /* arms swing towards and away from you, so they grow and shrink by a pixel */
  const sl=O==='tank'||O==='vest'?0:long?6:3,arm=(x,o,far)=>{const n=7+o;B(x,14,2,n,far?skD:sk);if(sl){const q=O==='stripes'?cream:far?sD:s;B(x,14,2,sl,q);if(!far)B(x,14,1,sl-1,O==='stripes'?cream:sL);}};
  const sw=pose===0?1:pose===2?-1:0;arm(x0-2,-sw,false);arm(x0+w,sw,true);
  if(trim){for(const x of [x0-2,x0+w-1]){B(x,13,3,3,trim);B(x,13,3,1,D(trim,0.36));B(x+2,14,1,2,D(trim,-0.3));}B(x0,20,w,1,D(trim,-0.2));if(!back)B(6,20,2,1,'#ffd166');}
  /* head */
  B(5,13,4,2,skD);B(3,6,8,7,sk);B(3,12,8,1,skD);B(10,7,1,5,skD);B(2,9,1,2,sk);B(11,9,1,2,skD);if(!m){E(3,12);E(10,12);}
  if(!back){for(const x of [5,8]){B(x,9,1,2,L.eye);B(x,9,1,1,'#2a1a2c');}
    if(f){B(4,9,1,1,'#2a1a2c');B(9,9,1,1,'#2a1a2c');B(6,12,2,1,'#c9445a');B(4,11,1,1,'#f08a86');B(9,11,1,1,'#f08a86');}else{B(6,11,2,1,skD);B(6,12,2,1,D(sk,-0.42));}if(m){B(4,8,2,1,hD);B(8,8,2,1,hD);}
    if(L.extra==='freckles')for(const x of [4,9])B(x,11,1,1,mixHex(sk,'#7a2f4a',0.42));
    if(L.extra==='beard'){B(3,11,8,3,h);B(4,14,6,1,hD);B(9,11,2,3,hD);B(6,12,2,1,'#c06a5a');B(6,11,2,1,skD);}
    if(L.extra==='stache'){B(4,11,6,1,hD);B(4,12,1,1,hD);B(9,12,1,1,hD);}}
  /* hair on top */
  if(H!=='bald'&&H!=='mohawk'){if(back){B(3,3,8,8,h);B(2,4,10,6,h);B(4,2,6,1,h);B(9,4,3,6,hD);B(3,10,8,1,hD);B(4,3,3,1,hL);B(3,4,2,2,hL);}
    else{B(3,3,8,3,h);B(2,4,10,3,h);B(4,2,6,1,h);B(2,7,1,2,h);B(11,6,1,3,hD);B(10,4,2,2,hD);B(4,3,3,1,hL);B(3,4,2,1,hL);B(4,6,2,1,h);B(8,6,1,1,h);}}
  if(H==='spiky'&&!hat){for(const x of [2,5,8]){B(x,1,2,3,h);B(x,0,1,2,hL);}B(11,2,1,3,hD);}
  if(H==='curls'){const a=back?[[2,2],[5,1],[8,2],[10,4],[1,5],[1,8],[4,6],[7,5],[10,8],[4,10],[7,10]]:[[2,2],[5,1],[8,2],[10,4],[1,5],[1,8],[10,8]];for(const [x,y] of a){B(x,y,3,3,h);B(x,y,1,1,hL);B(x+2,y+2,1,1,hD);}}
  if(H==='bob'){if(back){B(1,5,12,8,h);B(1,12,12,1,hD);B(10,5,3,8,hD);B(2,5,1,5,hL);}else{B(1,5,2,8,h);B(11,5,2,8,hD);B(1,12,2,1,hD);B(1,6,1,4,hL);}}
  if(H==='long'){if(back){B(2,5,10,14,h);B(9,6,3,13,hD);B(3,18,8,1,hD);B(3,6,1,9,hL);B(6,8,1,10,hD);}else{B(1,5,2,11,h);B(11,5,2,11,hD);B(1,6,1,7,hL);}}
  if(H==='pony'&&back){B(5,7,4,2,hD);B(5,9,4,8,h);B(8,9,1,8,hD);B(5,10,1,5,hL);B(6,17,2,1,hD);}
  if(H==='bun'&&!hat){B(5,0,4,3,h);B(5,0,2,1,hL);B(5,2,4,1,hD);}
  if(H==='braids'){const a=back?[3,9]:[1,11];for(const x of a)for(let y=back?9:7;y<18;y++){B(x+(y%2),y,1,1,y%3?h:hD);B(x+1-(y%2),y,1,1,y%3?hL:h);}}
  if(H==='mohawk'&&!hat){B(5,0,4,back?11:6,h);B(5,0,2,1,hL);B(8,1,1,back?10:5,hD);}
  if(H==='afro'){if(back){B(1,2,12,10,h);B(0,4,14,6,h);B(3,1,8,2,h);B(10,3,3,8,hD);B(2,11,10,1,hD);}else{B(2,3,10,3,h);B(1,5,2,7,h);B(11,5,2,7,hD);B(3,1,8,3,h);}B(3,2,5,1,hL);}
  if(H==='locs'){if(back){for(let x=2;x<12;x++){const n=12+(x*5%3);B(x,4,1,n,x%2?h:hD);}B(2,4,10,3,h);B(3,3,4,1,hL);}else{B(2,3,10,3,h);for(let x=3;x<11;x+=2)B(x,3,1,3,hD);B(2,3,1,3,hL);}}
  if(L.extra==='glasses'){if(back){B(2,9,1,1,'#33304f');B(11,9,1,1,'#33304f');}else{for(const x of [4,8]){B(x,8,2,1,'#33304f');B(x-(x>5?0:1),9,3,2,'#c9ecf5');}B(6,9,2,1,'#33304f');for(const x of [5,8])B(x,9,1,2,'#2a1a2c');}}
  if(L.extra==='patch'){if(back)B(2,7,10,1,'#2a2238');else{B(7,8,3,3,'#2a2238');B(2,7,10,1,'#2a2238');}}if(L.extra==='earring'){B(2,11,1,2,'#ffd166');B(11,11,1,2,'#ffd166');}
  /* hats */
  const low=back?1:0;
  if(L.hat==='straw'){B(3,1,8,4,'#f6cf5f');B(3,1,3,2,'#ffe99a');B(9,2,2,3,'#d39a34');B(3,4,8,1,k);B(9,4,2,1,kD);B(0,5,14,1,'#ffe08a');B(0,6,14,1,'#d39a34');}
  if(L.hat==='bandana'){B(2,2,10,4,k);B(3,1,8,1,k);B(3,2,3,1,kL);B(2,5,10,1,kD);for(const [x,y] of [[4,3],[7,3],[9,4]])B(x,y,1,1,cream);if(back){B(5,5,4,2,k);B(5,7,1,3,kD);B(8,7,1,3,kD);}}
  if(L.hat==='cap'){B(2,2,10,4,k);B(3,1,8,1,k);B(3,2,3,2,kL);B(9,2,3,4,kD);if(back){B(5,5,4,1,L.hair==='bald'?skD:hD);}else{B(3,5,8,1,kL);B(2,6,10,1,kD);}}
  if(L.hat==='beanie'){B(2,2,10,4,k);B(3,1,8,1,k);B(3,2,2,2,kL);for(let x=4;x<12;x+=2)B(x,2,1,3,kD);B(2,5,10,2,kL);B(9,5,3,2,k);B(5,0,4,1,cream);}
  if(L.hat==='flowers')for(let i=0;i<5;i++){const x=1+i*2+(i>2?1:0);B(x,4+low,3,2,'#4fae4c');B(x,3+low,2,2,[k,cream,'#ffd166'][i%3]);B(x+1,4+low,1,1,i%3===2?'#d98a2c':'#ffd166');}
  if(L.hat==='tiara'){B(2,5,10,1,'#ffd166');B(9,5,3,1,'#d39a34');if(!back){for(const [x,y] of [[4,3],[6,1],[7,1],[9,3]])B(x,y,1,5-y,'#ffd166');B(6,3,2,2,k);B(4,3,1,1,cream);B(9,3,1,1,cream);}}
  if(L.hat==='captain'){B(1,2,12,3,cream);B(2,1,10,1,cream);B(10,2,3,3,'#d9cdb8');B(2,5,10,1,k);if(!back){B(2,6,10,1,'#33304f');B(6,2,2,2,'#ffd166');}}
  if(L.extra==='bloom'){const x=back?10:1;B(x,5,3,3,'#f15bb5');B(x+1,4,1,5,'#ff8fc7');B(x+1,6,1,1,'#ffd166');}
  return crisp(c,true,1,MAXC-2);}
/* which way somebody looks. Sideways wins a tie, and the last view holds for a moment, so a thumb on the diagonal does not make them flicker */
function viewOf(o){const x=Math.abs(o.fx||0),y=Math.abs(o.fy||0),k=o.view==='u'||o.view==='d'?0.85:1.2;return o.view=y>x*k?(o.fy<0?'u':'d'):'s';}
const sprOf=(q,o,fr)=>{const v=viewOf(o);return v==='s'?(o.fx<0?q.l:q.r)[fr]:q[v][fr];};
