/* 1.41: two presents from newcomers, the cactus with lights, and a box of fireworks. Behind all others in the list, see late.js */
addDeco({
  quilt:{n:'Blanket of ten families',cat:'fun',w:2,h:1,p:0,b:60,block:1,aw:100,ah:92,made:'A gift from Mila, at 6 hearts'},
  scope:{n:'Telescope',cat:'fun',w:1,h:1,p:0,b:50,block:1,aw:64,ah:84,made:'A gift from Inés, at 6 hearts'},
  xtree:{n:'Cactus Christmas tree',cat:'fest',w:2,h:1,p:0,b:60,block:1,aw:96,ah:136,made:'Lay under the big tree at Christmas',glow:['255,210,120',95,-60]},
  fwbox:{n:'Box of fireworks',cat:'fest',w:1,h:1,p:0,b:40,block:1,aw:56,ah:60,made:'Everybody gets one on New Year\'s Eve'}
});
const XCOL=['#e2475a','#ffd94a','#4fb4e6','#ff8fc0','#8fd860'];
Object.assign(GART,{
  quilt:g=>{for(const x of [-46,42]){box(g,'#6b4a2a',x,-84,5,84);box(g,'#a9794a',x,-84,2,84);}box(g,'#a9794a',-48,-84,97,4);box(g,'#4a2d3a',-40,-80,80,62);const c=['#c9604a','#5f9fc4','#f3dba6','#7fae5a','#d98fb0','#e2b04a','#6b7fc0','#f4ead6','#9a6ab0','#4f86c6'];for(let i=0;i<10;i++){const x=-38+(i%5)*15.4,y=-78+(i/5|0)*29;box(g,c[i],x,y,14,27);box(g,shade(c[i],0.25),x,y,14,3);box(g,i%2?'#fff3d8':'#4a2d3a',x+5,y+11,4,4);}},
  scope:g=>{strk(g,'#6b4a2a',4,0,-34,-16,0);strk(g,'#6b4a2a',4,0,-34,16,0);strk(g,'#8a5f3b',4,0,-34,0,0);ell(g,0,-36,5,5,'#8a5a1a');strk(g,'#8a5a1a',15,-16,-28,18,-66);strk(g,'#d9a24a',11,-16,-29,18,-67);strk(g,'#ffe08a',3,-19,-32,13,-68);strk(g,'#4a3a5a',17,15,-62,21,-70);ell(g,-18,-26,5,5,'#4a3a5a');},
  xtree:g=>{const L=(c,x,y,w,h)=>{ell(g,x+w/2,y+w/2,w/2,w/2,c);box(g,c,x,y+w/2,w,h-w/2);};L('#2f6b4a',-11,-106,22,106);L('#4a9a62',-11,-106,15,106);L('#2f6b4a',-36,-80,14,42);L('#4a9a62',-36,-80,9,42);box(g,'#2f6b4a',-34,-48,26,12);box(g,'#4a9a62',-34,-48,26,6);L('#2f6b4a',22,-92,14,42);L('#4a9a62',22,-92,9,42);box(g,'#2f6b4a',9,-62,24,12);box(g,'#4a9a62',9,-62,24,6);for(let y=-96;y<-8;y+=12)box(g,'#8fd08a',-7,y,2,6);
    [[-6,-90],[5,-78],[-7,-62],[5,-48],[-5,-34],[5,-20],[-30,-72],[-27,-52],[28,-84],[30,-66],[-18,-43],[18,-57]].forEach(([x,y],i)=>{ell(g,x,y,4,4,shade(XCOL[i%5],-0.3));ell(g,x-0.6,y-0.6,3,3,XCOL[i%5]);});poly(g,'#d09a2c',0,-128,5,-116,14,-115,7,-108,9,-98,0,-104,-9,-98,-7,-108,-14,-115,-5,-116);poly(g,'#ffe066',0,-125,4,-114,10,-113,4,-108,0,-107,-6,-102,-5,-109,-10,-113,-4,-114);box(g,'#8a4a34',-18,-14,36,14);box(g,'#c9704a',-18,-14,30,14);box(g,'#e39a6b',-20,-16,40,4);},
  fwbox:g=>{box(g,'#7a2838',-20,-24,40,24);box(g,'#c43f4f',-20,-24,34,24);box(g,'#ffd94a',-20,-15,40,5);box(g,'#e8687a',-20,-24,40,3);for(const [x,h,c] of [[-14,24,'#4fb4e6'],[-4,30,'#ffd94a'],[6,22,'#8fd860'],[14,27,'#ff8fc0']]){box(g,shade(c,-0.3),x-3,-24-h,7,h);box(g,c,x-3,-24-h,4,h);poly(g,'#e2475a',x-5,-24-h,x+5,-24-h,x,-33-h);}}
});
