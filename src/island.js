/* ================= ISLAND LOOK: ground, house, market, forge, farm and crops as detailed pixel art ================= */
/* the ground is painted pixel by pixel from the distance to the sea: shallow water, wet sand, dry sand, grass */
let foam=[];
/* the volcano of Ember Peak */
function drawMount(){const m=ISLES[island.type].mount,x=m.x*T,y=(m.y+m.ry)*T,a=behind(x,y,540,250)?0.5:1;cx.globalAlpha=a;drawArt(iart('mount',560,330,g=>{const R=rand(77);poly(g,'#2e2833',-262,0,-230,-34,-168,-86,-120,-168,-74,-262,-52,-286,52,-286,80,-258,124,-164,176,-82,236,-30,262,0);poly(g,'#443b4a',-240,-8,-160,-88,-112,-170,-66,-262,-46,-282,0,-282,-20,-160,-60,-60,-90,-4);
    for(let i=0;i<90;i++){const t=R(),w=50+t*200,q=-w+R()*w*2,b=-270+t*262;poly(g,['#544a5b','#38303f','#61566a'][i%3],q-10-R()*10,b+8,q-4,b-6-R()*8,q+8+R()*8,b-2,q+12,b+9);}
    ell(g,0,-284,54,13,'#1c1620');ell(g,0,-282,44,9,'#ff7b2e');ell(g,-6,-283,26,5,'#ffd166');for(const p of [[-20,-276,-34,-220,-20,-176,-44,-120],[22,-276,40,-214,30,-160,58,-96,50,-58],[2,-274,-4,-236,8,-200]]){strk(g,'#b8371b',11,...p);strk(g,'#ff7b2e',6,...p);strk(g,'#ffd166',2.4,...p.slice(0,-2));}
    for(let i=0;i<22;i++){const q=-250+i*24;ell(g,q,-6,17,12,i%2?'#4a4150':'#38303f');}for(let i=0;i<16;i++)ell(g,-240+R()*480,-14-R()*26,10,6,i%2?'#4d6e35':'#5f8438');}),x,y);cx.globalAlpha=1;if(Math.random()<0.16)parts.push({x:x+rnd(-26,26),y:y-292,vx:rnd(-6,6),vy:-24,life:3,max:3,col:'rgba(90,80,95,0.5)',size:8,grav:-3,smoke:1});if(Math.random()<0.05)emit(x+rnd(-20,20),y-286,2,['#ffd166','#ff7b2e'],70,1,3,60);}
const IART={};const iart=(k,w,h,f)=>IART[k]||(IART[k]=art(w,h,f));
function houseArt(){return iart('house',290,226,g=>{const R=rand(4),W2=100,wy=-92;
  box(g,'#f0a35c',-W2,wy,W2*2,-wy);for(let i=0;i<70;i++)box(g,i%2?'#e2934c':'#f8b575',-W2+R()*192,wy+R()*84,9,3);box(g,'#d9843f',W2-12,wy,12,-wy);
  roof(g,-W2,W2,wy+6,-162,'#c1443a',14);
  /* curled Dutch-Caribbean gable */
  const gab=(q,col)=>{g.fillStyle=col;g.beginPath();g.moveTo(-52-q,wy+8);g.lineTo(-52-q,-108);g.bezierCurveTo(-66-q,-128,-40-q,-130,-36-q,-142);g.bezierCurveTo(-34-q,-160,-20,-160-q,-18,-172);g.quadraticCurveTo(0,-198-q,18,-172);g.bezierCurveTo(20,-160-q,34+q,-160,36+q,-142);g.bezierCurveTo(40+q,-130,66+q,-128,52+q,-108);g.lineTo(52+q,wy+8);g.closePath();g.fill();};
  gab(7,'#c9b48e');gab(5,'#fff8ea');gab(-1,'#f0a35c');for(let i=0;i<16;i++)box(g,i%2?'#e2934c':'#f8b575',-38+R()*68,-138+R()*40,9,3);
  ell(g,0,-140,14,14,'#fff8ea');ell(g,0,-140,10,10,'#2b6f8f');ell(g,-3,-143,4,4,'#a9e4f5');strk(g,'#fff8ea',2.5,0,-150,0,-130);strk(g,'#fff8ea',2.5,-10,-140,10,-140);ell(g,0,-181,4,4,'#ffd166');
  box(g,'#fff8ea',-W2-4,wy+2,W2*2+8,8);box(g,'#d8c9a6',-W2-4,wy+9,W2*2+8,3);for(const x of [-W2,W2-9]){box(g,'#fff8ea',x,wy,9,-wy);for(let y=wy+12;y<-8;y+=13)box(g,'#d8c9a6',x,y,9,2);}
  box(g,'#8b929c',-W2-3,-13,W2*2+6,13);for(let i=0;i<17;i++)box(g,['#b5bbc1','#9aa1a8','#c5cad0'][i%3],-W2-1+i*12,-12,10,9);
  for(const x of [-62,62]){box(g,'#fff8ea',x-19,-70,38,38);box(g,'#2b6f8f',x-15,-66,30,30);poly(g,'#9fe0f2',x-15,-48,x+3,-66,x+15,-66,x-15,-37);box(g,'#fff8ea',x-1.5,-66,3,30);box(g,'#fff8ea',x-15,-52,30,3);for(const s of [-1,1]){const a=x+s*25-7;box(g,'#1f8f82',a,-71,14,40);for(let y=-67;y<-34;y+=6)box(g,'#3fc1b0',a+2,y,10,3);}box(g,'#9c6b3c',x-22,-30,44,8);for(let i=0;i<7;i++){ell(g,x-19+i*6.3,-32-(i%2)*4,5,5,'#4aa554');ell(g,x-19+i*6.3,-35-(i%2)*4,3.6,3.6,['#e63946','#ffd166','#f15bb5'][i%3]);}}
  box(g,'#fff8ea',-23,-68,46,60);box(g,'#1c7a70',-18,-63,36,55);box(g,'#2ba597',-16,-61,15,51);box(g,'#2ba597',1,-61,15,51);for(const x of [-13,4]){box(g,'#1c7a70',x,-56,9,18);box(g,'#1c7a70',x,-33,9,16);}ell(g,-4,-32,2.6,2.6,'#ffd166');ell(g,4,-32,2.6,2.6,'#ffd166');
  box(g,'#c3c8cc',-28,-9,56,5);box(g,'#a9b0ba',-34,-5,68,5);
  /* lamp, bougainvillea and pots */
  box(g,'#3f5561',30,-66,3,10);ell(g,31,-55,5,6,'#ffe9a8');
  for(let i=0;i<46;i++){const t=R(),x=-104+R()*14+(t>0.6?(t-0.6)*90:0),y=-6-t*104;ell(g,x,y,6,5,i%2?'#3f9a4c':'#58b85c');if(i%2)ell(g,x+2,y-2,4.4,4.2,i%4===1?'#f15bb5':'#ff8fc7');}
  for(const x of [106,122]){poly(g,'#a9552f',x-9,-16,x+9,-16,x+6,0,x-6,0);box(g,'#d27a4a',x-10,-18,20,5);foliage(g,x,-28,11,11,'#4aa554',R,x>110?'#ffd166':'#e63946');}});}
function drawHouseOut(){const h=island.house,x=h.x+h.w/2,y=h.y+h.h+6;shadow(x+6,y-3,h.w*0.56,11);cx.globalAlpha=behind(x,y,230,226)?0.5:1;drawArt(houseArt(),x,y);cx.globalAlpha=1;const n=dayInfo().night;if(n>0.05){for(const s of [-62,62]){cx.fillStyle=`rgba(255,214,120,${0.75*n})`;cx.fillRect(x+s-15,y-66,13,14);cx.fillRect(x+s+2,y-66,13,14);cx.fillRect(x+s-15,y-49,13,13);cx.fillRect(x+s+2,y-49,13,13);}}
  if(!S.rain&&Math.random()<0.02)emit(x+rnd(-100,-80),y-70,1,'#ff8fc7',14,2.2,3,18);}
function drawCave(){const v=island.cave;shadow(v.x+6,v.y+42,92,14);drawArt(iart('cave',210,150,g=>{const R=rand(9);const rock=(x,y,r,c)=>{ell(g,x,y+3,r,r*0.8,shade(c,-0.35));ell(g,x,y,r,r*0.78,c);ell(g,x-r*0.25,y-r*0.28,r*0.5,r*0.28,shade(c,0.25));};
    g.fillStyle='#565c66';g.beginPath();g.ellipse(0,-4,88,118,0,Math.PI,0);g.fill();for(let i=0;i<34;i++){const a=Math.PI+R()*Math.PI,q=0.45+R()*0.5;rock(Math.cos(a)*84*q,-6+Math.sin(a)*108*q,10+R()*9,['#7d8590','#6c737d','#959ca6'][i%3]);}for(let i=0;i<10;i++)rock(-88+i*19.5,-8-(i%2)*5,13,['#8b929c','#737a85'][i%2]);
    g.fillStyle='#2b2438';g.beginPath();g.ellipse(0,0,44,72,0,Math.PI,0);g.fill();g.fillStyle='#120d1c';g.beginPath();g.ellipse(0,0,36,62,0,Math.PI,0);g.fill();for(const x of [-24,-8,10,24])poly(g,'#565c66',x-6,-64+Math.abs(x)*0.5,x+6,-64+Math.abs(x)*0.5,x,-44+Math.abs(x)*0.3);
    for(let i=0;i<30;i++){const a=Math.PI+R()*Math.PI;ell(g,Math.cos(a)*80,-10+Math.sin(a)*104,9,6,i%2?'#4a9a3c':'#6cbd55');}for(const x of [-60,54,-30,30]){for(let k=0;k<4;k++)ell(g,x,-96+Math.abs(x)*0.7+k*9,4,5,k%2?'#4a9a3c':'#3f8a3c');}
    for(const [x,c] of [[-58,'#4cc9f0'],[60,'#c77dff']])for(const [d,h,t] of [[-6,20,-0.3],[6,17,0.35],[0,30,0]]){g.save();g.translate(x+d,-2);g.rotate(t);poly(g,c,-5,0,-5,-h*0.7,0,-h,5,-h*0.7,5,0);poly(g,shade(c,0.5),-5,0,-5,-h*0.7,0,-h,-1,0);g.restore();}
    for(const x of [-47,47]){box(g,'#6b4a2f',x-3,-52,6,52);poly(g,'#3f4650',x-8,-58,x+8,-58,x+5,-46,x-5,-46);}}),v.x,v.y+48);FIRE(v.x-47,v.y-9,0.8);FIRE(v.x+47,v.y-9,0.8);}
/* every crop has its own plant: seedling, half grown, ripe */
function cropArt(id,st){return iart('crop'+id+st,58,86,g=>{const R=rand(id.length*7+st),col=(CROPS[id]||{}).col||'#ffd166';
  if(st===0){strk(g,'#3f8f45',3,0,0,0,-12);poly(g,'#7ddc62',0,-8,-13,-21,-15,-13,-8,-7);poly(g,'#4fae46',1,-8,12,-24,15,-15,9,-8);poly(g,'#b4f08a',-6,-14,-13,-21,-14,-16);return;}const ripe=st===2;
  if(CROPART[id])CROPART[id](g,ripe,R);else if(id==='aloe'){const n=ripe?9:6,L=ripe?40:26;for(let i=0;i<n;i++){const a=-Math.PI/2+(i-(n-1)/2)*(ripe?0.3:0.36),l=L*(1-Math.abs(i-(n-1)/2)*0.05),x=Math.cos(a),y=Math.sin(a);poly(g,i%2?'#4fae8a':'#3c9474',-y*-5,-2,x*l,y*l-2,y*-5,-2);poly(g,'#a6e8c8',x*3,-3,x*l*0.9,y*l*0.9-2,x*4-2,-4);}if(ripe){strk(g,'#4fae8a',3,0,-30,0,-58);for(let k=0;k<5;k++)ell(g,(k%2?4:-4),-46-k*5,4,4,'#ff9f5a');}}
  else if(id==='pepper'){strk(g,'#3f8f45',5,0,0,0,-24);foliage(g,0,ripe?-30:-20,ripe?21:15,ripe?18:12,'#3f9a4c',R);if(ripe)for(const [x,y] of [[-13,-22],[-3,-30],[9,-20],[14,-32],[2,-14],[-12,-36]]){poly(g,'#d62828',x-4,y-6,x+4,y-6,x+1,y+8);ell(g,x-1,y-4,1.6,2.6,'#ff8a7a');box(g,'#2f7a3a',x-2,y-9,4,3);}}
  else if(id==='papaya'){const h=ripe?52:30;for(let y=0;y<h;y+=7)box(g,(y/7)%2?'#b08a5a':'#9a7446',-4,-y-7,8,7);for(let i=0;i<7;i++){const a=Math.PI+i*Math.PI/6,l=ripe?25:18,x=Math.cos(a)*l,y=-h+Math.sin(a)*l*0.65;strk(g,'#5cae4a',3,0,-h,x,y);ell(g,x*0.95,y,8,5,i%2?'#4aa554':'#63c05c');}if(ripe)for(const [x,y] of [[-8,-43],[8,-44],[0,-37],[-7,-33],[8,-33]]){ell(g,x,y,6,8,'#ff9a3c');ell(g,x-2,y-3,2,3,'#ffd08a');}}
  else if(id==='starfruit'){strk(g,'#7a5a3a',6,0,0,0,-30);foliage(g,0,ripe?-44:-28,ripe?25:17,ripe?22:14,'#3a8f5c',R);if(ripe)for(const [x,y] of [[-14,-34],[2,-44],[14,-32],[-6,-58],[12,-54],[-1,-28]]){const p=[];for(let k=0;k<10;k++){const a=-1.57+k*0.628,r=k%2?3.4:8;p.push(x+Math.cos(a)*r,y+Math.sin(a)*r);}poly(g,'#ffe14d',...p);ell(g,x-1,y-1,2,2,'#fff8c0');}}
  else{strk(g,'#3f8f45',5,0,0,0,ripe?-30:-20);ell(g,-9,-12,9,5,'#58b84a');ell(g,9,-17,9,5,'#6ccc5a');if(ripe){for(let k=0;k<10;k++){const a=k*0.628;ell(g,Math.cos(a)*13,-42+Math.sin(a)*13,5.5,5.5,k%2?'#ff9f1c':'#ffd166');}ell(g,0,-42,12,12,col);ell(g,-4,-46,5,4,'#fff3b0');}else{ell(g,0,-24,8,9,'#7ed06a');ell(g,-2,-27,3,3,'#c8f0b0');}}});}
function drawBGat(img,x,y){cx.drawImage(img,Math.round(x/PS)*PS,Math.round(y/PS)*PS,img.width*PS,img.height*PS);}
function drawStove(){const s=island.stove,mk=!!HM.mk;shadow(s.x+4,s.y+17,34,8);drawArt(iart('stove'+mk,86,80,g=>{const st=(x,y,w,h,a)=>{box(g,shade(a,-0.4),x,y,w,h);for(let r=0;r<h/9;r++)for(let q=-1;q<w/13;q++){const X=Math.max(x+1,x+q*13+(r%2?6:0)+1),E=Math.min(x+w-1,x+q*13+(r%2?6:0)+12);if(E>X)box(g,shade(a,((q*3+r*5)%4)*0.08-0.08),X,y+r*9+1,E-X,7.5);}};
    const c=mk?'#c07a55':'#8b929c';st(-30,-44,60,44,c);st(8,-76,18,34,c);box(g,'#3d434d',5,-79,24,6);box(g,mk?'#e8d3b0':'#5c6470',-34,-49,68,8);g.fillStyle='#15101a';g.beginPath();g.moveTo(-17,-3);g.lineTo(-17,-20);g.arc(0,-20,17,Math.PI,0);g.lineTo(17,-3);g.fill();box(g,'#6b4a2f',-13,-7,26,5);
    if(mk){ell(g,-14,-50,14,5,'#8a5320');box(g,'#c9803d',-28,-64,28,15);ell(g,-14,-64,14,5,'#e8a765');ell(g,-14,-64,10,3,'#7a3f16');}else{ell(g,-14,-51,12,4,'#2b2f36');box(g,'#495057',-26,-56,24,6);strk(g,'#495057',4,-3,-54,7,-57);}}),s.x,s.y+20);FIRE(s.x,s.y+14,0.8);if(Math.random()<0.05)parts.push({x:s.x+17,y:s.y-60,vx:rnd(-4,4),vy:-20,life:1.8,max:1.8,col:'rgba(150,150,150,0.45)',size:5,grav:-4,smoke:1});}
function drawAnvil(){const f=island.forge,x=f.x-26,y=f.y+f.h+6;shadow(x,y,20,5);drawArt(iart('anvil',52,44,g=>{box(g,'#6b4a2f',-13,-16,26,16);box(g,'#8a5f3b',-13,-16,26,5);strk(g,'#4f351f',2,-6,-1,-6,-10);box(g,'#3f4650',-7,-24,14,9);poly(g,'#565e6a',-22,-35,18,-35,18,-24,-8,-24);box(g,'#c3c8cc',-22,-36,40,4);strk(g,'#8a5f3b',4,2,-38,14,-42);box(g,'#737a85',-6,-42,10,7);}),x,y+2);if(S.forgeJob&&marcoAtForge()&&!jobReady()&&Math.random()<0.2)emit(x+rnd(-8,8),y-34,1,['#ffd166','#f77f00'],90,0.4,3,200);}
function drawBin(){const b=island.bin;shadow(b.x+3,b.y+15,30,7);drawArt(iart('bin',66,62,g=>{wallBoards(g,-24,-32,48,32,'#b0763f');box(g,'#6b4424',-28,-42,56,12);box(g,'#c98f4f',-27,-41,54,6);box(g,'#8a8f96',-19,-42,5,14);box(g,'#8a8f96',14,-42,5,14);ell(g,0,-16,10,10,'#8a5a00');ell(g,0,-17,9,9,'#ffd166');ell(g,-3,-20,3,3,'#fff4c4');box(g,'#a87400',-1.5,-23,3,12);}),b.x,b.y+17);}
function drawStall(){const s=island.stall;shadow(s.x+4,s.y+4,66,10);drawArt(iart('stallback',140,124,g=>{for(const x of [-54,54]){box(g,'#7a4f30',x-4,-104,8,104);box(g,'#a9744a',x-4,-104,3,104);}box(g,'#8a5a34',-54,-60,108,30);box(g,'#7a4d2b',-54,-60,108,4);for(let i=0;i<8;i++){box(g,['#e63946','#ffd166','#4cc9f0','#7cb342'][i%4],-48+i*12.5,-56,8,12);}}),s.x,s.y+4);
  if(!EVE)putSpr(wedSpr('mira').r[beat(2,1.6)?5:4],s.x,s.y-10);habitDraw('mira',s.x,s.y);if(!EVE&&HM===S&&started&&!buildMode&&dist(P,s)>70){const k=taleReady('mira')?'📖':bdayOf('mira')&&S.gifted.mira!==S.day?'🎂':'';if(k)label(k,s.x+18,s.y-122+Math.sin(time*4)*2,14,'#fff');}
  drawArt(iart('stall',140,132,g=>{wallBoards(g,-58,-30,116,30,'#b9794a');box(g,'#e0a86c',-61,-35,122,7);
    const it=[['#ffb703',0],['#e63946',1],['#7cb342',0],['#ff9a3c',1],['#ffe14d',0]];it.forEach(([c,k],i)=>{const x=-46+i*23;box(g,'#7a4f30',x-10,-43,20,9);box(g,'#a9744a',x-10,-43,20,3);for(let q=0;q<5;q++)ell(g,x-7+q%3*7,-45-(q>2?5:0),4.6,4.6,q%2?c:shade(c,0.2));});
    box(g,'#6b4424',-32,-25,64,18);box(g,'#f4e4c1',-30,-23,60,14);
    for(let i=0;i<8;i++){const x=-64+i*16,c=i%2?'#fffaf0':'#e63946';poly(g,c,x+4,-122,x+16-(i>3?0:0),-122,x+16,-98,x,-98);ell(g,x+8,-97,8,7,c);box(g,shade(c,-0.15),x,-101,16,3);}box(g,'#b3202c',-60,-125,120,5);
    for(const x of [-60,60]){ell(g,x,-84,5,7,'#ffb347');ell(g,x-1,-86,2,3,'#fff0c0');}}),s.x,s.y+4);signTag('MARKET',s.x,s.y-9-3);}
function drawForge(){const f=island.forge,x=f.x+f.w/2,y=f.y+f.h+6;shadow(x+4,y-3,f.w*0.62,10);drawArt(iart('forge',138,150,g=>{box(g,'#565c66',-46,-66,92,66);for(let r=0;r<7;r++)for(let q=-1;q<6;q++){const X=Math.max(-45,-46+q*17+(r%2?8:0)+1),E=Math.min(45,-46+q*17+(r%2?8:0)+16);if(E>X)box(g,['#8b929c','#7d8590','#9aa1a8','#878e96'][(q*3+r*5+9)%4],X,-65+r*9.4,E-X,8);}
    box(g,'#5b5148',18,-138,20,70);for(let r=0;r<6;r++)box(g,r%2?'#7a6c60':'#8d7d6f',19,-137+r*10,18,8.5);box(g,'#3d434d',14,-142,28,7);roof(g,-46,46,-60,-112,'#59616e',9);
    g.fillStyle='#120d10';g.beginPath();g.moveTo(-20,-3);g.lineTo(-20,-24);g.arc(0,-24,20,Math.PI,0);g.lineTo(20,-3);g.fill();box(g,'#4a4e57',-24,-6,48,6);
    box(g,'#6b4a2f',-42,-58,17,20);strk(g,'#c3c8cc',3,-37,-54,-37,-42);strk(g,'#c3c8cc',3,-30,-54,-30,-44);box(g,'#8a5f3b',30,-26,14,26);box(g,'#adb5bd',29,-22,16,3);box(g,'#adb5bd',29,-8,16,3);}),x,y);
  FIRE(x-7,y-7,1);FIRE(x+7,y-7,0.9);if(Math.random()<0.12)parts.push({x:x+28,y:y-142,vx:rnd(-5,5),vy:-22,life:2.2,max:2.2,col:'rgba(110,110,115,0.5)',size:6,grav:-4,smoke:1});signTag('FORGE',x,y-56);}
function drawNanaBench(){const b=island.nbench;shadow(b.x,b.y+9,42,7);drawArt(decoArt('bench',0,0),b.x,b.y+13);}

/* --- Batch 4: House Sprite Overlay (buildings_sheet.png) --- */
(function(){
  const _origDrawHouseOut = (typeof drawHouseOut === 'function') ? drawHouseOut : null;
  if (!_origDrawHouseOut) return;
  drawHouseOut = function() {
    const im = window.TB_SHEETS && window.TB_SHEETS.buildings;
    if (!im || !im.complete || !im.naturalWidth || typeof island === 'undefined' || !island.house) {
      return _origDrawHouseOut();
    }
    const h = island.house, x = h.x + h.w / 2, y = h.y + h.h + 6;
    if (typeof shadow === 'function') shadow(x + 6, y - 3, h.w * 0.56, 11);
    const prevSmooth = cx.imageSmoothingEnabled;
    cx.imageSmoothingEnabled = false;
    cx.globalAlpha = (typeof behind === 'function' && behind(x, y, 230, 226)) ? 0.5 : 1;
    // Top-left quadrant of 256x256 buildings_sheet.png (128x128) mapped to house footprint
    cx.drawImage(im, 0, 0, 128, 128, Math.round(x - 115), Math.round(y - 226), 230, 226);
    cx.globalAlpha = 1;
    cx.imageSmoothingEnabled = prevSmooth;
    const n = (typeof dayInfo === 'function') ? dayInfo().night : 0;
    if (n > 0.05) {
      for (const s of [-62, 62]) {
        cx.fillStyle = `rgba(255,214,120,${0.75 * n})`;
        cx.fillRect(x + s - 15, y - 66, 13, 14);
        cx.fillRect(x + s + 2, y - 66, 13, 14);
        cx.fillRect(x + s - 15, y - 49, 13, 13);
        cx.fillRect(x + s + 2, y - 49, 13, 13);
      }
    }
  };
})();
