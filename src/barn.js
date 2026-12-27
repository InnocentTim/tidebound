/* ================= FARM LIFE: more crops, fruit trees, animals, machines, compost, scarecrows and the order board =================
   Everything here runs on the clock, also while you are away or in the Grotto, and nothing ever dies or spoils. */
Object.assign(ITEMS,{
  tomato:{n:'Tomato',e:'🍅',sell:32,k:'crop'},corn:{n:'Corn',e:'🌽',sell:95,k:'crop'},strawberry:{n:'Strawberry',e:'🍓',sell:50,k:'crop'},melon:{n:'Watermelon',e:'🍉',sell:235,k:'crop'},pineapple:{n:'Pineapple',e:'🍍',sell:155,k:'crop'},pampuna:{n:'Pampuna',e:'🎃',sell:500,k:'crop'},
  coconut:{n:'Coconut',e:'🥥',sell:26,k:'crop'},banana:{n:'Banana',e:'🍌',sell:30,k:'crop'},orange:{n:'Orange',e:'🍊',sell:24,k:'crop'},cherry:{n:'Shimaruku',e:'🍒',sell:28,k:'crop'},lemon:{n:'Lemon',e:'🍋',sell:26,k:'crop'},blueberry:{n:'Wild Berry',e:'🫐',sell:15,k:'crop'},
  egg:{n:'Egg',e:'🥚',sell:26,k:'crop'},gegg:{n:'Golden Egg',e:'🪺',sell:220,k:'crop'},milk:{n:'Goat Milk',e:'🥛',sell:58,k:'crop'},wool:{n:'Wool',e:'🧶',sell:92,k:'crop'},
  jam:{n:'Island Jam',e:'🫙',sell:95,k:'crop'},juice:{n:'Fresh Juice',e:'🧃',sell:60,k:'crop'},cheese:{n:'Goat Cheese',e:'🧀',sell:185,k:'crop'},cloth:{n:'Woven Cloth',e:'🧣',sell:300,k:'crop'},
  feed:{n:'Animal feed',e:'🌾',sell:2,k:'farm'},compost:{n:'Compost',e:'🍂',sell:4,k:'farm'}
});
Object.assign(WHERE,{tomato:'Grow it, farming level 1',corn:'Grow it, farming level 2',strawberry:'Grow it, farming level 3',melon:'Grow it, farming level 5',pineapple:'Grow it, farming level 6',pampuna:'Grow it, farming level 8',
  coconut:'Coconut palm (🔨 Build, Farm)',banana:'Banana plant (🔨 Build, Farm)',orange:'Fruit tree (🔨 Build, Farm)',cherry:'Red fruit tree (🔨 Build, Farm)',lemon:'Yellow fruit tree (🔨 Build, Farm)',blueberry:'Berry bush (🔨 Build, Farm)',
  egg:'Hens. Mira sells them, under Animals',gegg:'A hen that loves you',milk:'Goats. Mira sells them, under Animals',wool:'Sheep. Mira sells them, under Animals',jam:'Jam pot, from fruit',juice:'Juice press, from fruit',cheese:'Cheese vat, from milk',cloth:'Loom, from wool',feed:'Mira sells it, or grind corn in a feed mill',compost:'Compost bin, from any crop'});
const fl=n=>()=>lifeLv('farm')>=n;
Object.assign(CROPS,{
  tomato:{secs:60,seed:16,col:'#e63946',give:2,ok:fl(1),ul:'Farming level 1'},corn:{secs:110,seed:24,col:'#ffd166',ok:fl(2),ul:'Farming level 2'},strawberry:{secs:150,seed:45,col:'#ff4d6d',give:3,ok:fl(3),ul:'Farming level 3'},
  melon:{secs:210,seed:75,col:'#5fbf5a',ok:fl(5),ul:'Farming level 5'},pineapple:{secs:260,seed:90,col:'#ffb703',give:2,ok:fl(6),ul:'Farming level 6'},pampuna:{secs:360,seed:120,col:'#ff8c1a',ok:fl(8),ul:'Farming level 8'}
});
const CROPART={
  tomato:(g,r,R)=>{box(g,'#a9744a',-2,-54,4,54);box(g,'#a9744a',-13,-40,26,3);strk(g,'#3f8f45',4,0,0,-4,-24);foliage(g,0,r?-32:-22,r?18:13,r?20:12,'#4aa554',R);if(r)for(const [x,y] of [[-11,-24],[9,-22],[-3,-34],[12,-38],[-10,-44],[2,-16]]){ell(g,x,y,6,5.5,'#b3202c');ell(g,x-0.6,y-0.8,5,4.6,'#f04452');ell(g,x-2,y-2.4,1.8,1.4,'#ffc0b8');box(g,'#2f7a3a',x-2.5,y-6,5,2);}},
  corn:(g,r)=>{for(const [x,h] of r?[[-12,54],[2,66],[14,50]]:[[-8,28],[7,34]]){strk(g,'#3f8f45',4,x,0,x,-h);for(let k=0;k<4;k++){const y=-h*0.2-k*h*0.19,s=k%2?1:-1;strk(g,k%2?'#63c05c':'#4aa554',4,x,y,x+s*9,y-7);strk(g,k%2?'#63c05c':'#4aa554',3,x+s*9,y-7,x+s*14,y-1);}if(r){ell(g,x+3,-h*0.55,5,10,'#d99a00');ell(g,x+2.4,-h*0.56,4,9,'#ffd94a');poly(g,'#7ed06a',x-2,-h*0.4,x+8,-h*0.4,x+4,-h*0.62);for(let k=-1;k<2;k++)strk(g,'#e9c98a',2,x,-h,x+k*5,-h-9);}}},
  strawberry:(g,r,R)=>{for(let i=0;i<7;i++){const a=Math.PI+i*Math.PI/6,l=r?17:12;ell(g,Math.cos(a)*l,-8+Math.sin(a)*l*0.8,8,6,i%2?'#3f9a4c':'#58b84a');}ell(g,0,-12,9,7,'#6ccc5a');if(r)for(const [x,y] of [[-15,-4],[-5,-8],[6,-3],[15,-8],[0,-20]]){poly(g,'#c1121f',x-6,y-5,x+6,y-5,x,y+6);ell(g,x,y-4,6,4,'#ef233c');box(g,'#ffe5a0',x-3,y-3,2,2);box(g,'#ffe5a0',x+2,y-1,2,2);box(g,'#2f7a3a',x-4,y-9,8,3);}else for(const x of [-7,6])FL(g,x,-19,'#ffffff',6);},
  melon:(g,r)=>{strk(g,'#3f8f45',4,-20,-4,-6,-10);strk(g,'#3f8f45',4,-6,-10,14,-5);for(const [x,y] of [[-20,-9],[-9,-17],[15,-12],[22,-5]]){ell(g,x,y,8,5,'#4aa554');ell(g,x-1,y-1,5,3,'#7ed06a');}if(r){ell(g,2,-14,21,15,'#23642f');ell(g,1,-15,19,13,'#4caf50');for(const x of [-13,-5,4,12])strk(g,'#2f7d3a',3,x,-24+Math.abs(x)*0.3,x*1.15,-6);ell(g,-6,-21,5,3,'#a8e6a0');}else FL(g,2,-14,'#ffe066',8);},
  pineapple:(g,r)=>{for(let i=0;i<9;i++){const a=Math.PI+i*Math.PI/8,l=r?25:19;strk(g,i%2?'#3f9a6a':'#5cbf80',4,0,-3,Math.cos(a)*l,-5+Math.sin(a)*l*0.75);}if(r){ell(g,0,-31,11,15,'#b86f00');ell(g,-0.6,-32,10,14,'#ffb703');for(let y=0;y<4;y++)for(let x=0;x<3;x++)box(g,'#d98a00',-7+x*6+(y%2)*2,-42+y*6,3,3);for(let k=-2;k<=2;k++)strk(g,k%2?'#5cbf80':'#3f9a6a',4,0,-44,k*6,-60+Math.abs(k)*4);}},
  pampuna:(g,r)=>{strk(g,'#3f8f45',4,-23,-3,18,-6);for(const [x,y] of [[-22,-10],[-10,-18],[17,-15],[24,-6]]){ell(g,x,y,9,6,'#3f9a4c');ell(g,x-1,y-1,6,3.6,'#6ccc5a');}if(r){ell(g,0,-17,24,18,'#a84a00');for(const [x,w,c] of [[-13,10,'#f07c12'],[13,10,'#e06a08'],[0,12,'#ff9a3c']])ell(g,x,-18,w,16,c);ell(g,-5,-25,4,5,'#ffd0a0');box(g,'#5a7a2a',-3,-40,7,9);}else FL(g,1,-13,'#ff9f1c',9);}
};
/* ---------- pieces you build ---------- */
addDeco({
  oboard:{n:'Order board',cat:'farm',w:2,h:1,p:80,b:4,block:1,aw:92,ah:92},
  coop:{n:'Hen coop',cat:'farm',w:2,h:2,p:350,b:12,block:1,aw:104,ah:112,keep:'hen',cap:4,vars:5},
  barn:{n:'Barn',cat:'farm',w:4,h:2,p:900,b:26,block:1,aw:182,ah:162,keep:'big',cap:5,vars:5},
  trough:{n:'Feeding trough',cat:'farm',w:2,h:1,p:120,b:2,block:1,aw:92,ah:40,trough:1},
  coconut:{n:'Coconut palm',cat:'farm',p:140,b:5,block:1,aw:128,ah:142},banana:{n:'Banana plant',cat:'farm',p:180,b:5,block:1,aw:104,ah:112},
  jampot:{n:'Jam pot',cat:'mach',p:320,b:3,block:1,aw:58,ah:66,mach:1},press:{n:'Juice press',cat:'mach',p:220,b:3,block:1,aw:58,ah:78,mach:1},vat:{n:'Cheese vat',cat:'mach',p:450,b:3,block:1,aw:58,ah:64,mach:1},loom:{n:'Loom',cat:'mach',w:2,h:1,p:700,b:5,block:1,aw:92,ah:84,mach:1},mill:{n:'Feed mill',cat:'mach',p:260,b:4,block:1,aw:62,ah:88,mach:1},cbin:{n:'Compost bin',cat:'mach',p:90,b:1,block:1,aw:58,ah:52,mach:1}
});
Object.assign(DECO.citrus,{cat:'farm',p:150,lv:0});Object.assign(DECO.berry,{cat:'farm',p:45,lv:0});DECO.scarecrow.n='Scarecrow';
GCATS.splice(1,0,['mach','🫙 Machines']);
const FRUIT={coconut:()=>['coconut',3,420],banana:()=>['banana',3,300],citrus:v=>[['orange','cherry','lemon'][v]||'orange',4,360],berry:()=>['blueberry',4,200]};
Object.assign(GART,{
  oboard:g=>{for(const x of [-34,34]){box(g,'#5c3a1a',x-4,-70,8,70);box(g,'#a9744a',x-4,-70,3,70);}box(g,'#5c3a1a',-40,-68,80,46);box(g,'#c98f5b',-37,-65,74,40);for(let i=0;i<4;i++)box(g,'#b57a48',-37,-56+i*10,74,2);for(const [x,y,c] of [[-31,-61,'#fff8e0'],[-9,-58,'#ffe9b0'],[13,-62,'#fff8e0']]){box(g,'#8a5a34',x+1,y+1,19,27);box(g,c,x,y,19,27);for(let k=0;k<3;k++)box(g,'#b59a78',x+3,y+13+k*4,12-k*2,2);ell(g,x+9,y+1,2.6,2.6,'#e63946');}ell(g,-22,-54,3.5,3.5,'#f04452');ell(g,1,-51,3.5,3.5,'#ffb703');ell(g,22,-55,3.5,3.5,'#7ed06a');roof(g,-42,42,-68,-86,'#3a7ca5',5);},
  coop:(g,v)=>{for(const x of [-30,30])box(g,'#5c3a1a',x-4,-12,8,12);wallBoards(g,-38,-58,76,48,'#e8c58c');box(g,'#5c3a1a',-13,-44,26,32);ell(g,0,-44,13,9,'#5c3a1a');box(g,'#2a1a10',-9,-42,18,30);ell(g,0,-42,9,7,'#2a1a10');poly(g,'#8a5a34',-9,-12,9,-12,15,0,-15,0);for(let k=0;k<3;k++)box(g,'#d6a571',-10-k*1.6,-9+k*3.4,20+k*3.2,1.8);win(g,-34,-46,13,13);win(g,21,-46,13,13);for(let i=0;i<6;i++)ell(g,-7+i*2.8,-13,3,2,'#ffd166');roof(g,-42,42,-56,-94,ROOFS[v],6);ell(g,0,-99,5,5,'#ffffff');poly(g,'#e63946',-3,-102,0,-107,3,-102);poly(g,'#f4a261',5,-100,10,-98,5,-97);},
  barn:(g,v)=>{const c=['#b5382e','#c98f5b','#4f7ca0','#6f9a52','#8a6a9c'][v];wallBoards(g,-78,-76,156,72,c);box(g,'#7d8590',-80,-8,160,8);for(const x of [-78,74])box(g,'#fff3d6',x,-76,5,70);box(g,'#fff3d6',-28,-62,56,58);box(g,shade(c,-0.45),-24,-58,48,54);box(g,'#fff3d6',-2,-58,4,54);for(const [a,b] of [[-24,-2],[2,24]]){strk(g,'#fff3d6',3,a,-58,b,-5);strk(g,'#fff3d6',3,b,-58,a,-5);}win(g,-64,-50,22,20);win(g,42,-50,22,20);roof(g,-80,80,-74,-134,shadeHex('#5c4a42',-0.05),7);ell(g,0,-92,12,12,'#fff3d6');ell(g,0,-92,9,9,'#3d2614');for(let i=0;i<5;i++)ell(g,-6+i*3,-86+(i%2),3,2.4,'#ffd166');box(g,'#6b4a2f',-3,-150,6,18);poly(g,'#ffd166',-10,-148,10,-153,10,-143);},
  trough:g=>{for(const x of [-34,30])box(g,'#5c3a1a',x,-12,6,12);box(g,'#6b4528',-41,-26,82,17);box(g,'#a9744a',-41,-26,82,5);box(g,'#3d2614',-37,-25,74,4);},
  coconut:(g,v,R)=>GART.palm(g,v,R),
  banana:g=>{for(let y=0;y<44;y+=8)box(g,(y/8)%2?'#8aa84a':'#789440',-6,-y-8,12,8);for(let i=0;i<9;i++){const a=-Math.PI/2+(i-4)*0.42,L=44+(i%2)*6;for(let q=0;q<=9;q++){const u=q/9,x=Math.cos(a)*L*u,y=-46+Math.sin(a)*L*0.85*u+u*u*18,w=9*Math.sin(Math.PI*Math.min(1,u*0.85+0.15));ell(g,x,y,w,w*0.6,i%2?'#3f9a4c':'#5cbf56');}strk(g,'#b5e48c',2,0,-46,Math.cos(a)*L*0.7,-46+Math.sin(a)*L*0.6+9);}},
  jampot:g=>{ell(g,0,-4,22,7,'#5c6470');for(const x of [-14,14])box(g,'#3d434d',x-3,-12,6,10);ell(g,0,-22,22,17,'#7a3f16');ell(g,-1,-24,20,15,'#c9682a');ell(g,-8,-28,5,6,'#ffb47a');ell(g,0,-36,19,6,'#5c2a10');ell(g,0,-37,16,4.6,'#d6245a');ell(g,-5,-38,4,1.6,'#ff8fb0');strk(g,'#a9744a',4,8,-38,16,-60);box(g,'#f4d6a0',-24,-16,10,12);box(g,'#d6245a',-24,-12,10,8);box(g,'#c98f5b',-25,-19,12,4);},
  press:g=>{box(g,'#5c3a1a',-22,-6,44,6);for(const x of [-19,14]){box(g,'#6b4528',x,-64,6,60);box(g,'#a9744a',x,-64,2,60);}box(g,'#6b4528',-22,-68,44,8);box(g,'#a9744a',-22,-68,44,3);box(g,'#adb5bd',-3,-62,6,22);box(g,'#737a85',-1,-62,2,22);strk(g,'#8a5a34',4,-14,-72,14,-72);box(g,'#8a5a34',-14,-42,28,6);box(g,'#8a5a34',-13,-36,26,24);for(let i=0;i<4;i++)box(g,'#c98f5b',-12+i*6.6,-36,4,24);box(g,'#ff9f1c',-9,-10,18,4);ell(g,17,-6,6,5,'#d5f5ff');ell(g,17,-8,5,3,'#ff9f1c');},
  vat:g=>{ell(g,0,-4,23,7,'#3d2614');box(g,'#8a5a34',-22,-36,44,32);for(let i=0;i<6;i++)box(g,i%2?'#a9744a':'#b98250',-22+i*7.4,-36,6.6,32);box(g,'#737a85',-23,-31,46,4);box(g,'#737a85',-23,-13,46,4);ell(g,0,-37,22,8,'#5c3a1a');ell(g,0,-38,19,6,'#fff8e6');ell(g,-5,-39,6,2,'#ffffff');strk(g,'#c98f5b',4,6,-38,12,-58);poly(g,'#ffd94a',-27,0,-9,0,-9,-12,-27,-6);ell(g,-17,-4,2,1.6,'#d99a00');},
  loom:g=>{for(const x of [-38,32]){box(g,'#5c3a1a',x,-72,7,72);box(g,'#a9744a',x,-72,3,72);}box(g,'#6b4528',-41,-76,82,8);box(g,'#c98f5b',-41,-76,82,3);box(g,'#6b4528',-41,-18,82,7);for(let i=0;i<16;i++)box(g,'#fff3d6',-29+i*3.8,-68,1.6,50);for(let r=0;r<6;r++)box(g,['#e63946','#ffd166','#4cc9f0','#fff3d6'][r%4],-30,-40+r*4,60,4);box(g,'#a9744a',-34,-46,68,4);ell(g,22,-4,8,6,'#f2a7b5');ell(g,20,-6,4,3,'#ffd6de');},
  mill:g=>{ell(g,0,-4,25,8,'#565c66');ell(g,0,-9,24,9,'#8b929c');ell(g,0,-11,22,7,'#adb5bd');ell(g,0,-20,17,8,'#6c737d');ell(g,0,-23,16,6,'#9aa1a8');box(g,'#6b4528',-3,-74,6,52);poly(g,'#8a5a34',-17,-58,17,-58,7,-36,-7,-36);poly(g,'#c98f5b',-17,-58,3,-58,-1,-36,-7,-36);ell(g,0,-58,17,5,'#5c3a1a');ell(g,0,-59,14,4,'#ffd94a');strk(g,'#a9744a',5,-12,-26,-26,-36);for(let i=0;i<7;i++)ell(g,-20+i*6.6,-5,3,2,'#e9c46a');},
  cbin:(g,v,R)=>{box(g,'#4a3018',-22,-34,44,34);for(let r=0;r<4;r++){box(g,r%2?'#8a5a34':'#7a4d2b',-23,-33+r*8.4,46,6.6);box(g,'#b98250',-23,-33+r*8.4,46,1.8);}for(const x of [-23,18])box(g,'#5c3a1a',x,-38,5,38);ell(g,0,-36,18,7,'#3d2614');for(let i=0;i<14;i++)ell(g,-15+R()*30,-37-R()*5,3.4,2.6,['#7cb342','#ff9a3c','#5c3a1a','#a9552f'][i%4]);strk(g,'#4aa554',3,2,-42,2,-49);ell(g,5,-49,4,2.4,'#7ed06a');}
});
/* how the trees look while there is nothing to pick */
const bareArt=o=>{const v=o.v||0;return o.t==='citrus'?iart('bare_citrus',104,124,g=>{const R=rand(77);trunk(g,8,42,'#8a5a34');foliage(g,0,-74,44,40,'#58a63f',R);}):o.t==='berry'?iart('bare_berry',58,50,g=>GART.bush(g,0,rand(31))):null;};
/* a quick look-up of what stands on this island, renewed twice a second */
let YARD={t:-1,h:null};
function yard(){if(YARD.h===HM&&YARD.t>time-0.5&&YARD.t<=time)return YARD;const y={t:time,h:HM,trees:[],mach:[],homes:[],trough:[],crow:[],board:null};for(const o of HM.deco){const d=DECO[o.t];if(FRUIT[o.t])y.trees.push(o);else if(d.mach)y.mach.push(o);else if(d.keep)y.homes.push(o);else if(d.trough)y.trough.push(o);else if(o.t==='scarecrow')y.crow.push(o);else if(o.t==='oboard')y.board=o;}return YARD=y;}
const mc=o=>{const d=dd(o);return{x:(o.x+d.w/2)*T,y:(o.y+d.h)*T-8,w:d.w*T,h:d.h*T};};
/* how far you stand from the edge of a piece */
const edge=o=>{const d=dd(o),x0=o.x*T,y0=o.y*T,px=P.x,py=P.y+4;return Math.hypot(Math.max(x0-px,0,px-x0-d.w*T),Math.max(y0-py,0,py-y0-d.h*T));};
const nearest=(l,r)=>{let b=null,bd=r;for(const o of l){const d=edge(o);if(d<bd){bd=d;b=o;}}return b;};

/* ---------- scarecrows and compost make beds better ---------- */
const crowNear=(o,l)=>l.some(c=>Math.abs(c.x-o.x)<=4&&Math.abs(c.y-o.y)<=4);
const growRate=(o,l)=>(underGlass(o)?1:seaSpeed(o.c))*(wishOn('farm')?1.1:1)*(pk('farm',6,0)?1.2:1)*(o.cp?1.3:1)*(o.ti?1.15:1)*prettyGrow(o)*(l.length&&crowNear(o,l)?1.15:1);

/* ---------- fruit trees and bushes ---------- */
const fruitOf=o=>FRUIT[o.t](o.v||0),fruitLeft=o=>{const now=Date.now();if(!(o.hy<=now))o.hy=now;return Math.max(0,fruitOf(o)[2]-(now-o.hy)/1000);};
const fruitReady=o=>HM!==S||fruitLeft(o)<=0;
function pickFruit(o){const [id,n]=fruitOf(o);if(bagStop(id))return;const m=mc(o),k=n+(pk('farm',3,0)&&Math.random()<0.3?1:0);o.hy=Date.now();add(id,k);popText(m.x,m.y-46,`+${k} ${ITEMS[id].e}`,'#ffd166');emit(m.x,m.y-50,18,['#7ed06a','#ffd166','#ffffff'],140,0.7,4,120);SFX.pluck();gainXP(4);lifeXP('farm',6);S.stats.fruit=(S.stats.fruit||0)+k;checkQuests();save();}

/* ---------- animals ---------- */
const PETS={
  hen:{n:'Hen',e:'🐔',p:220,keep:'hen',secs:150,out:'egg',vars:3,say:['Tok tok!','Tok?'],col:'#ffffff'},
  goat:{n:'Goat',e:'🐐',p:500,keep:'big',secs:240,out:'milk',vars:3,say:['Mèèè!','Mè?'],col:'#f0e6d2'},
  sheep:{n:'Sheep',e:'🐑',p:900,keep:'big',secs:330,out:'wool',vars:3,say:['Bèèè!','Bè?'],col:'#ffffff'}
};
const PETNAMES=['Pika','Dushi','Bolo','Kokolishi','Suku','Chichi','Barbulètè','Mansa','Lola','Piska','Pampuna','Kenepa','Warawara','Solo','Luna','Funchi','Batata','Koko','Yuana','Shon'];
const petCap=k=>yardOf(S).filter(o=>DECO[o.t].keep===k).reduce((a,o)=>a+DECO[o.t].cap,0);
const yardOf=h=>h===HM?yard().homes:h.deco.filter(o=>DECO[o.t].keep);
const petsOf=k=>S.pets.filter(p=>PETS[p.k].keep===k);
/* the home of an animal: coops fill up in order. No home means it waits by the house, unharmed */
function petHome(p){const l=petsOf(PETS[p.k].keep);let i=l.indexOf(p);for(const o of yardOf(S))if(DECO[o.t].keep===PETS[p.k].keep){if(i<DECO[o.t].cap)return o;i-=DECO[o.t].cap;}return null;}
const petState=p=>!p.at?'hungry':p.at<=Date.now()?'ready':'busy';
const PETAT=new Map();/* where each one walks right now, not saved */
function petPos(p){let q=PETAT.get(p.id);if(!q){const h=petHome(p),a=h?{x:mc(h).x+rnd(-40,40),y:(h.y+dd(h).h+0.6)*T}:{x:island.stall.x+rnd(-60,60),y:island.stall.y+90},f=freeNear(a.x,a.y);q={x:f.x+rnd(-8,8),y:f.y+rnd(-6,6),tx:f.x,ty:f.y,t:rnd(1,5),f:1,w:0,say:0};PETAT.set(p.id,q);}return q;}
let petT=0;
function barnTick(dt){if(!S.pets)return;petT-=dt;if(petT<=0){petT=1;const l=yardOf(S);let ate=0;
    if((S.feed||0)>0&&S.deco.some(o=>o.t==='trough'))for(const p of S.pets)if(!p.at&&S.feed>0&&petHome(p)){feedPet(p);S.feed--;ate++;}
    if(ate)save();orderTick();}
  if(scene!=='island'||HM!==S||buildMode)return;const night=dayInfo().night>0.55;
  for(const p of S.pets){const q=petPos(p);q.t-=dt;if(q.say>0)q.say-=dt;const near=Math.hypot(P.x-q.x,P.y-q.y)<54;
    if(q.t<=0){q.t=rnd(2.5,8);const h=petHome(p),hx=h?h.x+dd(h).w/2:q.x/T,hy=h?h.y+dd(h).h+1:q.y/T,r=night?1.4:4.5;for(let k=0;k<8;k++){const a=Math.floor(hx+rnd(-r,r)),b=Math.floor(hy+rnd(night?0:-r*0.6,r*0.7));if(freeTile(a,b)&&!BEDAT.has(gk(a,b))&&!isKit(gObj.get(gk(a,b)))){q.tx=(a+rnd(0.3,0.7))*T;q.ty=(b+rnd(0.4,0.7))*T;break;}}if(Math.random()<0.12)q.say=1.4;}
    const dx=q.tx-q.x,dy=q.ty-q.y,d=Math.hypot(dx,dy);q.mv=d>3&&!near;if(q.mv){const s=Math.min(d,(p.k==='hen'?34:28)*dt),x=q.x+dx/d*s,y=q.y+dy/d*s;if(freeTile(Math.floor(x/T),Math.floor(y/T))||!freeTile(Math.floor(q.x/T),Math.floor(q.y/T))){q.x=x;q.y=y;q.w+=s;if(Math.abs(dx)>2)q.f=dx<0?-1:1;}else{q.tx=q.x;q.ty=q.y;}}
    else if(near&&Math.abs(P.x-q.x)>4)q.f=P.x<q.x?-1:1;}}
const love=p=>p.love||0,petLv=p=>Math.min(5,Math.floor(love(p)/20));
function feedPet(p){p.at=Date.now()+PETS[p.k].secs*1000*(1-petLv(p)*0.05);p.love=Math.min(100,love(p)+2);}
function petGive(p){const d=PETS[p.k];if(bagStop(d.out))return;const n=1+(Math.random()<petLv(p)*0.12?1:0),q=petPos(p),gold=p.k==='hen'&&petLv(p)>=3&&Math.random()<0.08;delete p.at;p.love=Math.min(100,love(p)+1);add(d.out,n);if(gold)add('gegg',1);popText(q.x,q.y-38,`+${n} ${ITEMS[d.out].e}${gold?' +1 🪺':''}`,'#ffd166',gold);emit(q.x,q.y-14,14,['#ffffff','#ffe066','#ffb3c6'],110,0.6,4);SFX.pluck();if(gold)SFX.win();gainXP(5);lifeXP('farm',7);S.stats.goods=(S.stats.goods||0)+n;checkQuests();save();}
function petPet(p){const q=petPos(p),now=Date.now();SFX.gel();q.say=1.4;for(let i=0;i<4;i++)emit(q.x+rnd(-10,10),q.y-26,1,['#ff8fab','#ff4d6d'],26,1,5,-50);if(now-(p.pt||0)>150000){p.pt=now;const a=petLv(p);p.love=Math.min(100,love(p)+6);if(petLv(p)>a){popText(q.x,q.y-50,`${p.n} ❤ ${petLv(p)}`,'#ff8fab',1);SFX.level();}lifeXP('farm',2);save();}}
function petCollectAll(home){const list=S.pets.filter(p=>petState(p)==='ready'&&(!home||petHome(p)===home));if(!list.length)return 0;const got={};let n=0,gold=0,full=false;for(const p of list){const d=PETS[p.k];if(bagRoom(d.out)<=0){full=true;continue;}const c=1+(Math.random()<petLv(p)*0.12?1:0),q=petPos(p),g=p.k==='hen'&&petLv(p)>=3&&Math.random()<0.08;delete p.at;p.love=Math.min(100,love(p)+1);add(d.out,c);got[d.out]=(got[d.out]||0)+c;if(g){add('gegg',1);gold++;}popText(q.x,q.y-38,`+${c} ${ITEMS[d.out].e}${g?' +1 🪺':''}`,'#ffd166',g);emit(q.x,q.y-14,10,['#ffffff','#ffe066','#ffb3c6'],100,0.5,3);gainXP(5);lifeXP('farm',7);S.stats.goods=(S.stats.goods||0)+c;n++;}if(n){SFX.pluck();if(gold)SFX.win();const s=Object.keys(got).map(k=>`${got[k]} ${ITEMS[k].e}`).concat(gold?[`${gold} 🪺`]:[]).join(', ');toast(`Collected ${s}${full?' (bag full for the rest)':''}`);checkQuests();save();}else if(full)bagStop(PETS[list[0].k].out);return n;}
function petPetAll(){const now=Date.now(),list=S.pets.filter(p=>now-(p.pt||0)>150000);if(!list.length)return 0;for(const p of list)petPet(p);toast(`Petted ${list.length} animal${list.length>1?'s':''} ❤️`);return list.length;}
function petAct(){if(HM!==S||!S.pets.length||VIN)return null;let b=null,bs=1e9;for(const p of S.pets){const q=petPos(p),d=Math.hypot(P.x-q.x,P.y-q.y);if(d>52)continue;const st=petState(p),s=d+(st==='ready'?-60:st==='hungry'&&avail('feed')?-40:0);if(s<bs){bs=s;b={p,q,st};}}
  if(!b)return null;const {p,q,st}=b,A=(l,f,farm)=>({l,x:q.x,y:q.y-46,f,...(farm?{farm}:{})});if(st==='ready')return A(PETS[p.k].out==='egg'?'Take egg':PETS[p.k].out==='milk'?'Milk':'Shear',()=>petGive(p),'pet');
  if(st==='hungry'&&petHome(p)&&avail('feed')>0)return A(`Feed ${p.n}`,()=>{spend('feed',1);feedPet(p);SFX.eat();emit(q.x,q.y-6,8,['#e9c46a','#ffd166'],60,0.5,3,200);save();},'pet');
  const due=Date.now()-(p.pt||0)>150000;return A(`Pet ${p.n}`,()=>petPet(p),due?'pet':null);}
function openPets(){openPanel('My animals',b=>{const l=S.pets;if(!l.length){note(b,'No animals yet. Build a hen coop or a barn (🔨 Build, Farm). Then Mira sells you animals, under 🐔 Animals.');return;}
  if(rareHas('hbell'))row(b,{icon:'🔔',title:'Tide Handbell',sub:BRARE.keeper.d,btns:[{l:S.rare.h===S.day?'Rung today':'Ring it',off:S.rare.h===S.day,f:()=>{closePanel();hbellRing();}}]});const hu=l.filter(p=>petState(p)==='hungry').length,rd=l.filter(p=>petState(p)==='ready').length,pt=l.filter(p=>Date.now()-(p.pt||0)>150000).length;note(b,`One 🌾 feed gives one product. Petting makes them give more. ${S.deco.some(o=>o.t==='trough')?`Your trough holds <b>${S.feed||0}</b> of ${troughMax()} feed.`:'With a feeding trough they eat by themselves.'}${!hu?'':S.deco.some(o=>o.t==='trough')&&(S.feed||0)>0?' They come to eat by themselves in a moment.':` <b>${hu} hungry.</b>`}`);
  {const tr=S.deco.some(o=>o.t==='trough'),k=Math.min(avail('feed'),tr?troughMax()-(S.feed||0):hu),r=el('div','actions'),B=(t,f,off,c)=>{const q=el('button','btn'+(c||''),t);q.disabled=!!off;q.onclick=f;r.appendChild(q);};
    if(rd>0)B(`🧺 Collect all (${rd})`,()=>{petCollectAll();refresh();});
    if(pt>0)B(`❤️ Pet all (${pt})`,()=>{petPetAll();refresh();},false,' ghost');
    if(tr&&(S.feed||0)<troughMax()&&k>0)B(`Fill trough · ${k} 🌾`,()=>{spend('feed',k);S.feed=(S.feed||0)+k;SFX.dig();save();refresh();});else if(!tr&&hu&&k>0)B(`Feed ${k} · ${k} 🌾`,()=>{let n=k;for(const p of l)if(n&&petState(p)==='hungry'&&petHome(p)){spend('feed',1);feedPet(p);n--;}SFX.eat();save();refresh();});
    if(!avail('feed')&&(tr?(S.feed||0)<Math.max(1,l.length):hu))B('No feed. Show me where to buy it',()=>showWay('stall'),false,' ghost');if(r.children.length)b.appendChild(r);}
  for(const p of l){const d=PETS[p.k],st=petState(p),h=petHome(p);const r=row(b,{icon:d.e,title:`${esc(p.n)} <span class="hearts">${'❤️'.repeat(petLv(p))}${'🤍'.repeat(5-petLv(p))}</span>`,sub:!h?`Needs a place in a ${d.keep==='hen'?'hen coop':'barn'}`:st==='ready'?`${ITEMS[d.out].e} ${ITEMS[d.out].n} ready`:st==='hungry'?(h&&(S.feed||0)>0&&S.deco.some(o=>o.t==='trough')?'On the way to the trough':'Hungry'):`${ITEMS[d.out].e} in ${clock((p.at-Date.now())/1000)}`,btns:[{l:'Rename',cls:'ghost',f:()=>{petEdit=petEdit===p.id?null:p.id;SFX.click();refresh();}}]});if(st==='ready')r.classList.add('hot');
    if(petEdit===p.id){const f=el('input','name');f.value=p.n;f.maxLength=12;f.setAttribute('aria-label','Name');f.onchange=()=>{p.n=cleanName(f.value)||p.n;save();};b.appendChild(f);const a=el('div','actions'),k=el('button','btn ghost',`Give back to Mira · ${Math.round(d.p/2)}g`);k.onclick=()=>{S.pets=S.pets.filter(q=>q!==p);earn(Math.round(d.p/2));petEdit=null;SFX.coin();save();refresh();};a.appendChild(k);b.appendChild(a);}}},openPets);}
let petEdit=null;
/* the trough: tip your feed in, everyone eats when hungry */
const troughMax=()=>S.deco.filter(o=>o.t==='trough').length*40;
function troughAct(o){const m=mc(o),k=Math.min(avail('feed'),troughMax()-(S.feed||0));return{l:k>0?'Fill trough':`Feed ${S.feed||0}/${troughMax()}`,x:m.x,y:m.y-44,f:()=>{if(k<=0){toast((S.feed||0)>=troughMax()?'The trough is full.':'No feed in your bag or chests. Mira sells it, or grind corn in a feed mill.');return;}spend('feed',k);S.feed=(S.feed||0)+k;SFX.dig();emit(m.x,m.y-20,12,['#e9c46a','#ffd166'],80,0.5,3,200);save();}};}
/* Mira's animal tab */
function petShop(b){for(const [k,n] of [['feed',5],['feed',20]]){const g=n*6;row(b,{icon:'🌾',title:`${n} animal feed`,sub:`${g}g · you have ${have('feed')}`,btns:[{l:'Buy',off:short({},g,'feed',n),f:()=>{S.gold-=g;add('feed',n);SFX.buy();save();refresh();}}]});}
  for(const k in PETS){const d=PETS[k],cap=petCap(d.keep),u=petsOf(d.keep).length,ok=u<cap;row(b,{icon:d.e,title:d.n,sub:`${d.p}g · gives ${ITEMS[d.out].e} ${ITEMS[d.out].n} (${sellOf(d.out)}g) about ${clock(d.secs)} after eating<br>${ok?`Room for ${cap-u} more`:cap?`Your ${d.keep==='hen'?'coops are':'barns are'} full. Build another one`:`🔒 Build a ${d.keep==='hen'?'hen coop':'barn'} first (🔨 Build, Farm)`}`,dim:!ok,btns:ok?[goalB('animal/'+k),{l:'Buy',off:short({},d.p),f:()=>{S.gold-=d.p;goalDid('animal/'+k,1);const used=S.pets.map(p=>p.n),nm=pick(PETNAMES.filter(n=>!used.includes(n)).concat(used.length>=PETNAMES.length?['Bon Bini']:[])),p={id:'p'+Date.now().toString(36)+Math.floor(Math.random()*99),k,n:nm,v:Math.floor(Math.random()*d.vars),love:0};S.pets.push(p);SFX.win();toast(`${d.e} ${nm} is on the way to your ${d.keep==='hen'?'coop':'barn'}!`);logIt(d.e,`${nm} the ${d.n.toLowerCase()} moved in.`);checkQuests();save();refresh();}}]:[]});}
  const r=el('div','actions'),q=el('button','btn ghost',`🐾 My animals (${S.pets.length})`);q.onclick=()=>openPets();r.appendChild(q);b.appendChild(r);}
/* drawings: two steps each, side view */
const PETART={
  hen:(g,v,s)=>{const c=['#ffffff','#c9783a','#4a4350'][v],d=shade(c,-0.22);for(const x of s?[-4,5]:[-1,2])strk(g,'#f4a261',2.4,x,-8,x+(s?(x<0?-3:3):0),0);poly(g,d,-9,-14,-20,-28,-14,-29,-6,-22);ell(g,-1,-14,12,9.5,shade(c,-0.35));ell(g,-1,-15,11,8.6,c);ell(g,-3,-14,7,5,d);ell(g,9,-25,6,6.4,c);poly(g,c,2,-18,13,-19,14,-26,5,-28);poly(g,'#e63946',4,-30,6,-35,8,-31,10,-36,12,-31,13,-29);poly(g,'#ffb703',14,-26,20,-23,14,-22);ell(g,13.5,-20,2,3,'#e63946');box(g,'#1b1b1b',10,-27,2.6,2.6);},
  goat:(g,v,s)=>{const c=['#f4ead6','#a9744a','#6d6a72'][v],d=shade(c,-0.25);for(const [x,k] of [[-14,1],[-8,-1],[8,1],[14,-1]])strk(g,shade(c,-0.35),4,x,-14,x+(s*k*3),-1);for(const [x,k] of [[-14,1],[-8,-1],[8,1],[14,-1]])box(g,'#3d2c2e',x+(s*k*3)-2.4,-3,5,3);ell(g,0,-22,20,11,shade(c,-0.4));ell(g,0,-23,19,10,c);ell(g,-5,-20,9,5,d);poly(g,d,-18,-28,-25,-34,-20,-24);poly(g,c,10,-26,16,-42,25,-40,20,-20);ell(g,23,-41,8,6,c);ell(g,29,-39,4.5,4,shade(c,0.25));box(g,'#3d2c2e',31,-40,2.4,2.4);strk(g,'#8d7d6f',3.4,20,-46,14,-55);strk(g,'#8d7d6f',3.4,24,-46,20,-56);poly(g,d,17,-44,9,-42,16,-39);box(g,'#1b1b1b',23,-43,3,3);poly(g,shade(c,0.2),25,-35,30,-35,27,-28);ell(g,-4,-11,4,3,'#ffc6c6');},
  sheep:(g,v,s)=>{const c=['#ffffff','#e9d8c0','#5a5560'][v],f=['#4a4048','#6b4a3a','#2b262e'][v];for(const [x,k] of [[-12,1],[-6,-1],[7,1],[13,-1]])strk(g,f,4.4,x,-12,x+(s*k*3),0);ell(g,0,-22,21,14,shade(c,-0.36));for(let i=0;i<11;i++){const a=i*0.571;ell(g,Math.cos(a)*15,-23+Math.sin(a)*9,7,6.4,shade(c,Math.sin(a)>0?-0.13:0));}ell(g,0,-24,14,9,c);for(const [x,y] of [[-9,-28],[2,-30],[-3,-21],[9,-24]])ell(g,x,y,3.4,2,shade(c,-0.12));ell(g,20,-30,7.4,8.4,f);ell(g,17,-37,7,5,c);poly(g,f,14,-33,7,-31,13,-28);box(g,'#ffffff',21,-33,4,3.4);box(g,'#1b1b1b',23,-33,2,2.4);ell(g,25,-26,2,1.4,shade(f,0.3));}
};
function petDraw(p){const q=petPos(p),d=PETS[p.k],st=petState(p),s=q.mv?[1,0,-1,0][Math.floor(q.w/7)%4]:0,peck=!q.mv&&p.k==='hen'&&Math.sin(time*1.3+q.x)>0.75,w=p.k==='hen'?48:74,h=p.k==='hen'?42:62,a=iart(`pet_${p.k}${p.v}${s}`,w,h,g=>PETART[p.k](g,p.v,s));shadow(q.x+2,q.y+1,p.k==='hen'?12:21,p.k==='hen'?4:6);cx.save();cx.translate(q.x,q.y+2);cx.scale(q.f,1);if(peck)cx.rotate(0.22);drawArt(a,0,0);cx.restore();
  const top=q.y-(p.k==='hen'?42:64);if(q.say>0)label(d.say[p.v%2],q.x,top-(st==='busy'?0:16),11,'#fff');if(st==='ready')label(ITEMS[d.out].e,q.x,top+Math.sin(time*4+q.x)*3,17);else if(st==='hungry'&&petHome(p))label('🌾',q.x,top+Math.sin(time*2)*1.5,12);}

/* ---------- machines: put something in, come back for something better ---------- */
const JUICY=['sunfruit','papaya','starfruit','strawberry','melon','pineapple','coconut','banana','orange','cherry','lemon','blueberry'];
/* what one round takes and gives, worked out from what the ingredient sells for */
const byValue=(v,k)=>s=>{let b=null,br=0;for(let a=1;a<=6;a++){const z=Math.floor(s*k*a/v),r=z*v/(s*a);if(z&&r>=1.2)return[a,z];if(z&&r>br){br=r;b=[a,z];}}return b||[Math.ceil(v/(s*k)),1];};
const MACH={
  jampot:{out:'jam',secs:100,ins:JUICY,r:byValue(95,1.55),say:'Fruit in, jam out. Worth about half more than the fruit.'},
  press:{out:'juice',secs:45,ins:[...JUICY,'tomato','aloe'],r:byValue(60,1.35),say:'Quick juice from fruit, tomatoes and aloe.'},
  vat:{out:'cheese',secs:150,ins:['milk'],r:()=>[2,1],say:'Two goat milk make one cheese.'},
  loom:{out:'cloth',secs:180,ins:['wool'],r:()=>[2,1],say:'Two wool make one woven cloth.'},
  mill:{out:'feed',secs:40,ins:['sunfruit','corn','pampuna','coconut'],r:s=>[1,Math.max(4,Math.round(s/8))],say:'Grinds crops into feed for your animals.'},
  cbin:{out:'compost',secs:60,ins:null,r:s=>[1,Math.max(1,Math.min(6,Math.round(s/30)))],say:'Any crop becomes compost. A bed with compost grows 30% faster and gives one more.'}
};
const NOBIN=['egg','gegg','milk','wool','jam','juice','cheese','cloth','honey','fhoney','ghoney'];
const machIns=k=>MACH[k].ins||Object.keys(ITEMS).filter(i=>ITEMS[i].k==='crop'&&!NOBIN.includes(i));
const machSecs=(k,n)=>Math.round(MACH[k].secs*(0.6+0.4*n)*(MACH[k].map?pk('gather',9,1)?0.6:1:pk('farm',6,1)?0.85:1)*millOn(k));
const machKey=o=>DECO[o.t]?o.t:FURN[o.t].deco;
const machDone=o=>!!o.m&&o.m.end<=Date.now();
function machTake(o,at){if(!machDone(o))return;const {o:id,n}=o.m;if(bagStop(id))return;delete o.m;add(id,n);popText(at.x,at.y-40,`+${n} ${ITEMS[id].e}`,'#ffd166');emit(at.x,at.y-20,16,['#ffffff','#ffe066','#ffb3c6'],130,0.6,4);SFX.chest();gainXP(5);lifeXP(MACH[machKey(o)].map?'gather':'farm',Math.round(4+ITEMS[id].sell*n/25));S.stats.made=(S.stats.made||0)+n;checkQuests();save();}
function machAct(o,at){const k=machKey(o),nm=DECO[k].n;return machDone(o)?{l:`Take ${ITEMS[o.m.o].n.toLowerCase().split(' ').pop()}`,...at,y:at.y-52,f:()=>machTake(o,at)}:o.m?{l:`Ready in ${clock((o.m.end-Date.now())/1000)}`,...at,y:at.y-52,f:()=>openMach(o)}:{l:nm,...at,y:at.y-52,f:()=>openMach(o)};}
function openMach(o){const k=machKey(o),M=MACH[k];openPanel(DECO[k].n,b=>{note(b,M.say);millRow(b,o,M);if(o.m){row(b,{icon:ITEMS[o.m.o].e,title:`${ITEMS[o.m.o].n} ×${o.m.n}`,sub:machDone(o)?'Ready':`Ready in ${clock((o.m.end-Date.now())/1000)}`,btns:machDone(o)?[{l:'Take',f:()=>{machTake(o,{x:P.x,y:P.y-20});if(!o.m)refresh();}}]:[]}).classList.add('hot');return;}
  const l=machIns(k).filter(i=>avail(i)>0);if(M.fuel)note(b,`${ITEMS.coal.e} Coal you have: ${avail('coal')}`);if(!l.length)note(b,`Nothing in your bag or chests fits in here. It takes ${M.ins?M.ins.slice(0,6).map(i=>ITEMS[i].e+' '+ITEMS[i].n.toLowerCase()).join(', ')+(M.ins.length>6?' and more':''):'any crop or fruit'}.`);
  for(const i of l){const [a,out,z]=machRec(M,i),mx=Math.min(M.map?10:5,Math.floor(avail(i)/a),M.fuel?avail('coal'):99),go=n=>({l:`×${n}`,off:mx>=n?'':M.fuel&&avail('coal')<n?'No coal':'Need more',f:()=>{spend(i,a*n);if(M.fuel)spend( 'coal',n);o.m={i:[i,a*n],o:out,n:z*n,end:Date.now()+machSecs(k,n)*1000};SFX.place();SFX.hammer();closePanel();save();}});row(b,{icon:ITEMS[i].e,title:`${a} ${ITEMS[i].n} <small>makes</small> ${z} ${ITEMS[out].e}`,sub:`You have ${avail(i)} · ${clock(machSecs(k,1))}${mx>1?`, ×${mx} in ${clock(machSecs(k,mx))}`:''}`,dim:mx<1,btns:mx>1?[go(1),go(mx)]:[go(1)]});}},()=>openMach(o));}

/* ---------- the order board: islanders ask for what your farm can make ---------- */
const ORDERS=3,ORDER_WAIT=100;
const ASK={teo:['For the boat, before sunset.','Rowing makes hungry.','I promised my sister.'],marco:['Hot work makes a man hungry.','For the lunch box.','My forge runs on this.'],kiki:['Pleeease? It is for a secret club.','I will share. Maybe.','My mom said to ask nicely.'],nana:['For the recipe my mother taught me.','Everybody comes by on Sunday. All four of them.','My knees are old, dushi. Help me out.']};
function orderPool(){const a=new Set(Object.keys(CROPS).filter(c=>CROPS[c].ok()&&inSea(c)));if(S.isle){for(const h of [S,...Object.values(S.isles||{})])for(const o of (h&&h.deco)||[]){if(FRUIT[o.t]&&!o.f)a.add(FRUIT[o.t](o.v||0)[0]);if(MACH[o.t]&&MACH[o.t].out&&!['feed','compost'].includes(MACH[o.t].out))a.add(MACH[o.t].out);if(o.t==='beehive')a.add('honey');}}for(const p of S.pets)a.add(PETS[p.k].out);if(S.rod)a.add('sardine');const mk=[...a];if(mk.includes('cheese')&&!S.pets.some(p=>p.k==='goat'))mk.splice(mk.indexOf('cheese'),1);if(mk.includes('cloth')&&!S.pets.some(p=>p.k==='sheep'))mk.splice(mk.indexOf('cloth'),1);return mk;}
function newOrder(){const l0=lifeLv('farm'),L=Math.min(10,l0)+Math.max(0,l0-10)*0.3,pool=orderPool(),busy=S.orders.flatMap(o=>(o.l||[]).map(q=>q[0])),two=Math.random()<0.3+L*0.04,l=[];let v=(70+L*45)*rnd(0.8,1.5);
  for(let k=0;k<(two?2:1);k++){const c=pool.filter(i=>!l.some(q=>q[0]===i)&&(!busy.includes(i)||pool.length<4)&&ITEMS[i].sell<=v*1.6);const id=pick(c.length?c:pool);if(l.some(q=>q[0]===id))continue;const n=clamp(Math.round(v*(two?0.6:1)/ITEMS[id].sell),1,ITEMS[id].sell<60?12:6);l.push([id,n]);}
  const g=Math.round(l.reduce((a,[i,n])=>a+ITEMS[i].sell*n,0)*1.6/5)*5+20,w=pick(Object.keys(ASK).filter(k=>!LOVEP[k]||S.came&&S.came[k])),seeds=Object.keys(CROPS).filter(c=>CROPS[c].ok()&&inSea(c)).sort((p,q)=>CROPS[p].seed-CROPS[q].seed),x=Math.random()<0.4?pick([['compost',4],['feed',6],['seed_'+seeds[seeds.length-1],2]]):null;return{w,l,g,s:pick(ASK[w]),...(x?{x}:{})};}
function orderTick(){if(!S.orders)return;const now=Date.now();for(let i=0;i<ORDERS;i++){const o=S.orders[i];if(!o||(o.at&&o.at<=now))S.orders[i]=newOrder();}}
const orderOk=o=>!!o.l&&o.l.every(([i,n])=>avail(i)>=n),orderN=()=>S.orders.filter(orderOk).length;
function giveOrder(i){const o=S.orders[i];if(!orderOk(o))return;for(const [id,n] of o.l)spend(id,n);earn(o.g);addFr(o.w,25);if(o.x)add(...o.x);S.stats.orders=(S.stats.orders||0)+1;lifeXP('farm',12+Math.round(o.g/40));gainXP(12);S.orders[i]={at:Date.now()+ORDER_WAIT*1000};SFX.coin();SFX.win();const n=S.stats.orders;if(n%5===0){earn(150+n*10);add('compost',5);showBanner(`${n} ORDERS`,`The island thanks you: +${150+n*10}g and 5 compost`,'#ffd166');}else toast(`${NPCS[o.w].e} ${NPCS[o.w].n}: masha danki! +${o.g}g`);logIt('📋',`You brought ${NPCS[o.w].n} what they asked for.`);checkQuests();save();}
function openOrders(){orderTick();openPanel('Order board',b=>{note(b,'Bring what they ask for, from your bag or your chests. Orders pay far more than the shipping bin. There is no hurry: an order waits for you.');
  S.orders.forEach((o,i)=>{if(!o.l){row(b,{icon:'🕐',title:'New order soon',sub:`In about ${clock(Math.max(1,(o.at-Date.now())/1000))}`,dim:true});return;}const N=NPCS[o.w],ok=orderOk(o);const r=row(b,{face:o.w,title:`${N.n} <small>“${o.s}”</small>`,sub:`<span class="nds">${o.l.map(([id,n])=>{const h=avail(id)>=n;return`<span class="nd ${h?'ok':'no'}">${h?'✓':'✗'} ${ITEMS[id].e} ${ITEMS[id].n} ${Math.min(n,avail(id))}/${n}${h?'':`<i>${WHERE[id]||''}</i>`}</span>`;}).join('')}</span><b>💰 ${o.g}g · ❤ +25${o.x?` · ${itemOf(o.x[0]).e} ${o.x[1]} ${itemOf(o.x[0]).n}`:''}</b>`,btns:[goalB(orderKey(o,i)),{l:'Bring',off:ok?'':'Not all yet',f:()=>{giveOrder(i);refresh();}},{l:'Skip',cls:'ghost',sure:1,f:()=>{S.orders[i]={at:Date.now()+30000};SFX.click();save();refresh();}}]});if(ok)r.classList.add('hot');});
  const n=S.stats.orders||0;note(b,`${n} order${n===1?'':'s'} done. A bonus after every 5: ${5-n%5} to go.`);},openOrders);}

/* ---------- which of these your hands are at ---------- */
function barnAct(guest){if(guest)return null;const a=petAct();if(a)return a;const y=yard(),inV=l=>VIN?l.filter(o=>inPiece(o,dd(o))):l;let o=nearest(inV(y.mach),36);if(o){const m=mc(o);return {...machAct(o,{x:m.x,y:m.y}),in:1};}
  o=nearest(inV(y.trees),34);if(o){const m=mc(o),[id]=fruitOf(o),l=fruitLeft(o);if(l<=0)return{l:`Pick ${ITEMS[id].n.toLowerCase()}`,x:m.x,y:m.y-60,in:1,f:()=>pickFruit(o)};}
  o=nearest(inV(y.trough),36);if(o)return {...troughAct(o),in:1};o=y.board&&(!VIN||inPiece(y.board,dd(y.board)))&&edge(y.board)<38?y.board:null;if(o){const m=mc(o);return{l:orderN()?'Bring order':'Orders',x:m.x,y:m.y-92,in:1,f:openOrders};}
  o=nearest(inV(y.homes),34);if(o){const rd=S.pets.filter(p=>petState(p)==='ready'&&petHome(p)===o).length;return rd?{l:`Collect (${rd})`,x:mc(o).x,y:mc(o).y-70,in:1,f:()=>petCollectAll(o)}:{l:'My animals',x:mc(o).x,y:mc(o).y-70,in:1,f:openPets};}return null;}
/* small signs above things: ready, busy, how full */
function barnSign(o,x,y,d){if(HM!==S&&!d.mach)return;if(FRUIT[o.t]){if(HM===S&&fruitLeft(o)<=0){const f=ITEMS[fruitOf(o)[0]].e;if(o.t==='coconut'||o.t==='banana')for(const [a,b] of o.t==='banana'?[[-9,-46],[8,-42]]:[[-3,-84],[11,-82],[3,-76]])label(f,x+a,y+b,14);if(dist(P,{x,y})<230)label(f,x,y-d.ah*0.86+Math.sin(time*3+x)*3,15);if(Math.random()<0.01)emit(x+rnd(-24,24),y-rnd(30,80),1,'#fff6b0',18,0.8,3,-20);}return;}
  if(d.mach){if(!o.m)return;if(machDone(o)){label(ITEMS[o.m.o].e,x,y-d.ah+Math.sin(time*4+x)*3,18);return;}const k=1-(o.m.end-Date.now())/(machSecs(o.t,1)*1000),sh=Math.sin(time*18+x)*0.6;if(Math.random()<0.06)parts.push({x:x+sh,y:y-d.ah*0.72,vx:rnd(-4,4),vy:-22,life:1.4,max:1.4,col:'rgba(255,255,255,0.5)',size:5,grav:-4,smoke:1});cx.fillStyle='rgba(30,14,6,0.6)';cx.fillRect(x-16,y+1,32,5);cx.fillStyle='#ffd166';cx.fillRect(x-16,y+1,32*clamp(1-(o.m.end-Date.now())/Math.max(1,o.m.end-(o.m.st||(o.m.st=Date.now()))),0.04,1),5);return;}
  if(o.t==='trough'&&(S.feed||0)>0){const f=clamp((S.feed||0)/troughMax(),0,1),r=o.r&1;for(let i=0;i<Math.ceil(f*8);i++)circle(r?x+((o.r===3?6:-6)+(o.r===3?-1:1)*i*1.5):x-30+i*8.5,y-(r?30+i*5.4:24+(i%2)*2),r?4:5,'#e9c46a');}
  if(o.t==='oboard'&&orderN())label('❗',x,y-94+Math.sin(time*4)*3,18);}
function barnEnts(ents){huntEnts(ents);eveEnts(ents);if(HM!==S||buildMode)return;for(const p of S.pets){const q=petPos(p);if(q.x>camX-60&&q.x<camX+W/zoom+60&&q.y>camY-20&&q.y<camY+H/zoom+80&&inSpot(q.x,q.y))ents.push({y:q.y,d:()=>petDraw(p)});}}
/* the small tracker and the journal */
function barnLines(a){const y=S.pets.filter(p=>petState(p)==='ready').length,h=S.pets.filter(p=>petState(p)==='hungry'&&petHome(p)).length,m=S.deco.concat(S.placed).filter(o=>o.m&&machDone(o)).length;if(y)a.push([`🐾 ${y} animal${y>1?'s':''} ready`,'#ffe066']);else if(h)a.push([`🌾 ${h} hungry`,'#ffddb0']);if(m)a.push([`🫙 ${m} machine${m>1?'s':''} done`,'#ffe066']);const o=orderN();if(o)a.push([`📋 ${o} order${o>1?'s':''} ready`,'#b5e48c']);}
function barnJournal(b){const pr=S.pets.filter(p=>petState(p)==='ready'),m=S.deco.concat(S.placed).filter(o=>o.m);if(pr.length)row(b,{icon:'🐾',title:'Animals ready',sub:pr.map(p=>`${ITEMS[PETS[p.k].out].e} ${esc(p.n)}`).join(', ')}).classList.add('hot');
  if(m.length)row(b,{icon:'🫙',title:'Machines',sub:m.slice(0,8).map(o=>`${ITEMS[o.m.o].e} ×${o.m.n} ${machDone(o)?'<b>ready</b>':clock((o.m.end-Date.now())/1000)}`).join(' · ')});
  const t=yard().h===S?yard().trees.filter(o=>fruitLeft(o)<=0).length:0;if(t)row(b,{icon:'🍊',title:'Fruit to pick',sub:`${t} tree${t>1?'s and bushes':' or bush'} on this island`});
  const r=el('div','actions');for(const [l,f] of [[`📋 Orders${orderN()?' ❗':''}`,openOrders],['🐾 Animals',openPets]]){const k=el('button','btn ghost',l);k.onclick=f;r.appendChild(k);}b.appendChild(r);}
/* ---------- saves ---------- */
function fixBarn(s){s.pets=(Array.isArray(s.pets)?s.pets:[]).filter(p=>p&&PETS[p.k]).map(p=>({id:String(p.id),k:p.k,n:cleanName(p.n)||PETS[p.k].n,v:clamp(p.v|0,0,2),love:clamp(+p.love||0,0,100),...(p.at>0?{at:+p.at}:{}),...(p.pt>0?{pt:+p.pt}:{})}));s.feed=Math.max(0,Math.floor(+s.feed||0));
  s.orders=(Array.isArray(s.orders)?s.orders:[]).slice(0,ORDERS).map(o=>o&&o.l&&ASK[o.w]&&o.l.every(q=>ITEMS[q[0]]&&q[1]>0)?o:{at:o&&o.at>0?+o.at:1});while(s.orders.length<ORDERS)s.orders.push({at:1});
  for(const o of [...(s.deco||[]),...(s.placed||[])])if(o.m&&!(ITEMS[o.m.o]&&o.m.n>0&&o.m.end>0))delete o.m;}
/* everyone gets one order board next to the stall */
/* the ground right in front of a place stays free: two tiles deep, one to each side */
function atDoor(x,y){for(const k in HM.st){if(!HM.st[k]||k==='farm')continue;const f=frontOf(k),a=(x+0.5)*T-f.x,b=(y+0.5)*T-f.y,u=f.dx?a*f.dx:b*f.dy,v=f.dx?b:a;if(u>-T*0.9&&u<T*2.4&&Math.abs(v)<T*1.7)return true;}return false;}
const boardBad=(x,y)=>atDoor(x,y)||atDoor(x+1,y)||atDoor(x,y+1)||atDoor(x+1,y+1);
/* until 1.18 the free board was put wherever there was room. If it still stands there and blocks a doorway, it steps aside */
function fixBoard(){if(S.brd19||HM!==S||scene!=='island')return;S.brd19=1;const o=S.deco.find(q=>q.t==='oboard'&&q.f&&!q.r);if(!o||!boardBad(o.x,o.y))return;gDel(o);const p=boardSpot(false),q=p&&p[0]===o.x&&p[1]===o.y&&boardSpot(true);if(q){o.x=q[0];o.y=q[1];}gAdd(o);save();}
function giveBoard(){fixBoard();if(S.gotBoard||HM!==S||scene!=='island')return;S.gotBoard=1;if(S.deco.some(o=>o.t==='oboard'))return;const p=boardSpot(true);if(p){gAdd({t:'oboard',x:p[0],y:p[1],f:1});save();return;}S.bulbs.oboard0=(S.bulbs.oboard0||0)+1;}
function boardSpot(clear){const I=island.stall,cx0=Math.floor(I.x/T),cy0=Math.floor(I.y/T);for(let r=2;r<9;r++)for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++){if(Math.max(Math.abs(i),Math.abs(j))!==r)continue;const x=cx0+i,y=cy0+j;let ok=true;for(let b=-1;b<=1&&ok;b++)for(let a=-1;a<=2;a++)if(!freeTile(x+a,y+b)||gObj.has(gk(x+a,y+b))||BEDAT.has(gk(x+a,y+b))){ok=false;break;}if(!ok||clear&&boardBad(x,y)||gWhyNot('oboard',x,y))continue;return[x,y];}return null;}

/* ---------- more to cook ---------- */
Object.assign(MEALS,{
  yambo:{n:'Tomato Soup',e:'🍅',need:{tomato:2},heal:60,en:40,desc:'Heals 60 HP and 40 energy'},
  omelet:{n:'Farmer\'s Omelette',e:'🍳',need:{egg:2,tomato:1},buff:{dmg:0.35,hp:30,t:300},heal:80,en:50,desc:'+35% damage and +30 max HP for 5 min, heals 80'},
  funchi:{n:'Funchi with Fish',e:'🍽️',need:{corn:2,sardine:1},buff:{hp:50,t:300},heal:999,en:60,desc:'+50 max HP for 5 min, full heal, +60 energy'},
  batido:{n:'Batido',e:'🥤',need:{banana:2,milk:1},heal:120,en:90,desc:'Heals 120 HP and 90 energy instantly'},
  pastechi:{n:'Cheese Pastechi',e:'🥟',need:{cheese:1,corn:1},buff:{dmg:0.45,t:300},heal:100,en:60,desc:'+45% damage for 5 min, heals 100, +60 energy'},
  fsalad:{n:'Island Fruit Salad',e:'🍨',need:{strawberry:2,orange:1,coconut:1},buff:{hp:60,t:300},heal:999,en:70,desc:'+60 max HP for 5 min, full heal, +70 energy'},
  psoup:{n:'Pampuna Pancakes',e:'🥞',need:{pampuna:1,egg:2,milk:1},buff:{dmg:0.8,hp:80,t:360},heal:999,master:1,en:90,desc:'+80% dmg, +80 max HP for 6 min, +90 energy'}
});
QUESTS.push(
  {id:'orders1',t:'Bring an order from the order board',ok:()=>(S.stats.orders||0)>=1,g:150},
  {id:'hen1',t:'Build a hen coop and buy a hen from Mira',ok:()=>S.pets.length>=1,g:250},
  {id:'fruit',t:'Pick 12 fruits from trees or bushes',ok:()=>(S.stats.fruit||0)>=12,g:200},
  {id:'made',t:'Make 5 things in machines (jam, juice, feed...)',ok:()=>(S.stats.made||0)>=5,g:300},
  {id:'orders10',t:'Bring 10 orders',ok:()=>(S.stats.orders||0)>=10,g:800},
  {id:'herd',t:'Keep 6 animals',ok:()=>S.pets.length>=6,g:800},
  {id:'orders30',t:'Bring 30 orders',ok:()=>(S.stats.orders||0)>=30,g:2500});
