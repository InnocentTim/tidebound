/* one piece from each of the four newcomers, at 6 hearts. Behind all others in the list, see late.js */
addDeco({
  boven:{n:'Bread oven',cat:'fun',w:2,h:2,p:0,b:55,block:1,aw:104,ah:104,made:'A gift from Elio, at 6 hearts',glow:['255,170,90',80,-30]},
  ydoor:{n:'The door without a house',cat:'fun',w:1,h:1,p:0,b:50,block:1,aw:56,ah:96,made:'A gift from Yara, at 6 hearts'},
  dhelm:{n:'Diving helmet',cat:'fun',w:1,h:1,p:0,b:50,block:1,aw:52,ah:60,made:'A gift from Soraya, at 6 hearts'},
  gramo:{n:'Gramophone',cat:'fun',w:1,h:1,p:0,b:50,block:1,aw:60,ah:84,made:'A gift from Dante, at 6 hearts'}
});
Object.assign(GART,{
  boven:g=>{box(g,'#6b6470',-42,-16,84,16);box(g,'#8d8794',-42,-16,84,4);ell(g,0,-36,42,34,'#8f4a34');ell(g,-2,-38,39,31,'#c9704a');ell(g,-10,-50,22,13,'#e39a6b');for(const [x,y] of [[-30,-30],[-20,-52],[8,-60],[24,-48],[30,-28]]){box(g,'#8f4a34',x-6,y,12,2);}box(g,'#8f4a34',10,-88,16,26);box(g,'#c9704a',10,-88,11,26);box(g,'#6b3a2a',7,-92,22,6);ell(g,0,-22,20,17,'#4a2a22');box(g,'#4a2a22',-20,-22,40,12);ell(g,0,-15,14,8,'#e2574a');ell(g,0,-13,10,6,'#ffb347');ell(g,0,-12,5,3,'#ffe98a');box(g,'#a9744a',-46,-20,92,5);ell(g,-32,-22,9,5,'#e2b06a');ell(g,-33,-23,6,3,'#f6d79a');},
  ydoor:g=>{box(g,'#6b4a2a',-24,-88,48,88);box(g,'#a9794a',-24,-88,44,4);box(g,'#3f7a8f',-19,-83,38,83);box(g,'#5fa3b5',-19,-83,34,3);for(const [x,y,h] of [[-14,-76,30],[2,-76,30],[-14,-40,32],[2,-40,32]]){box(g,'#2c5a6c',x,y,12,h);box(g,'#4d8fa3',x+2,y+2,10,h-2);}box(g,'#f0c348',11,-42,5,5);box(g,'#a97a22',12,-36,3,5);box(g,'#8d8794',-27,-4,54,4);},
  dhelm:g=>{box(g,'#6b4a2a',-16,-10,32,10);box(g,'#a9794a',-16,-10,32,3);ell(g,0,-16,20,7,'#8a5a1a');ell(g,-1,-18,19,6,'#d9a24a');ell(g,0,-34,18,18,'#8a5a1a');ell(g,-1,-35,17,17,'#d9a24a');ell(g,-6,-42,7,6,'#ffe08a');ell(g,0,-32,11,11,'#8a5a1a');ell(g,0,-32,8.5,8.5,'#2f5f7f');ell(g,-3,-35,3.5,3.5,'#9fd8e8');ell(g,16,-34,4,6,'#8a5a1a');box(g,'#8a5a1a',-4,-55,8,5);},
  gramo:g=>{box(g,'#6b3a2a',-20,-22,40,22);box(g,'#a9634a',-20,-22,36,18);box(g,'#d98a5f',-20,-22,36,3);box(g,'#f0c348',-6,-14,12,3);ell(g,0,-24,17,5,'#3a3040');ell(g,0,-25,5,2,'#e2574a');box(g,'#a97a22',12,-44,4,20);poly(g,'#a97a22',14,-42,-8,-80,26,-72);poly(g,'#f0c348',12,-44,-6,-78,18,-73);ell(g,8,-74,20,9,'#a97a22');ell(g,7,-75,17,7,'#ffe08a');ell(g,8,-74,9,4,'#8a5a1a');}
});
