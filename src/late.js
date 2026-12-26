/* ================= LATE PIECES: new pieces go here, behind all others. The code of an island counts pieces by their place in the list, and kept pictures must stay readable ================= */
addDeco({
  duo:{n:'Table for two',cat:'fest',w:2,h:1,p:0,b:60,block:1,aw:104,ah:66,made:'You both get one when a friend becomes your partner.',glow:['255,190,110',70,-34]},
  idol:{n:'Old sea idol',cat:'fest',p:0,b:70,block:1,vars:9,aw:44,ah:76,made:'?',hide:1},
  turtlen:{n:'Turtle nest',cat:'fest',p:0,b:45,block:1,aw:52,ah:34,made:'?',hide:1}
});
const IDOLC=['#5fae7a','#4f9fc4','#d9a24a','#d9795a','#7a8fd0','#c9604a','#6fc4b8','#9a8f86','#8fae4a'];
Object.assign(GART,{
  duo:g=>{for(const x of [-44,34]){box(g,'#7a4d2b',x,-20,10,20);box(g,'#a9744a',x,-22,10,6);box(g,'#8a5a34',x<0?x-1:x+8,-44,4,26);}ell(g,0,-2,16,4,'#5c3a1a');box(g,'#8a5a34',-4,-22,8,20);ell(g,0,-26,28,10,'#b3202c');ell(g,0,-28,28,10,'#fff3d8');ell(g,0,-29,23,7,'#ffe3b8');ell(g,-13,-29,7,3,'#f4fbfd');ell(g,13,-29,7,3,'#f4fbfd');ell(g,-13,-30,4,2,'#e2874a');ell(g,13,-30,4,2,'#6fb35a');box(g,'#f4ead6',-2,-46,4,15);ell(g,0,-49,3,5,'#ffb347');ell(g,0,-49,1.6,3,'#ffe98a');},
  idol:(g,v)=>{const c=IDOLC[v]||IDOLC[0],d=shade(c,-0.35),l=shade(c,0.3);box(g,'#6b6470',-17,-9,34,9);box(g,'#948b98',-17,-9,34,3);box(g,d,-13,-50,26,42);box(g,c,-13,-50,21,42);box(g,l,-13,-50,6,40);ell(g,0,-52,15,11,d);ell(g,-1,-53,14,10,c);ell(g,-5,-57,6,3,l);box(g,'#2b2233',-9,-47,6,5);box(g,'#2b2233',3,-47,6,5);box(g,'#ffe066',-7,-46,3,3);box(g,'#ffe066',5,-46,3,3);box(g,d,-2,-43,4,8);box(g,'#2b2233',-8,-32,16,5);box(g,'#fff3d8',-6,-32,3,2);box(g,'#fff3d8',3,-32,3,2);box(g,d,-10,-22,16,3);box(g,d,-10,-16,16,3);},
  turtlen:g=>{ell(g,0,-6,24,8,'#c9a566');ell(g,0,-8,21,7,'#f3dba6');ell(g,0,-9,14,4,'#d9b877');for(const [x,y] of [[-8,-11],[1,-13],[9,-11],[-2,-9]]){ell(g,x,y,4.6,5.4,'#b9c9b4');ell(g,x-1,y-1,3.4,4,'#f2f4e4');}}
});
Object.assign(ITEMS,{vow:{n:'Promise Ring',e:'💍',sell:400,k:'farm',nt:1}});WHERE.vow='Marco makes it, at his forge under Rings';
