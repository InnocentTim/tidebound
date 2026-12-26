/* ================= PEOPLE: everybody on the island, 16 x 32, drawn pixel by pixel =================
   Every pixel has a role (hair, skin, shirt ...), not just a colour. That is what keeps people readable from afar:
   1. colours are only ever joined inside one part (light into middle), so hair never turns into skin and glasses never into hair;
   2. what lies on top throws one pixel of shade on what lies below: hat on hair, hair on face, chin on shirt;
   3. where two parts have nearly the same colour, a dark line of the upper part goes between them;
   4. the head is as wide as the shoulders, eyes have a white, a colour and a lash. */
/* roles. hair: L light H middle h shade K line. skin: S s, c cheek, m mouth. top: l T t. trousers: P p. boots: B b. hat: Z A a.
   armor: R r. eyes: W white E colour. I ink, G gold, C cream, F flower, q glass.
   X x coloured hair tips, u stubble, M face paint, V v cape (the colour of the hat) */
const PZ={g:7,e:6,Z:6,A:6,a:6,F:6,L:5,H:5,h:5,K:5,S:4,s:4,c:4,m:4,W:9,E:9,I:9,q:9,G:7,R:3,r:3,C:2,l:2,T:2,t:2,P:1,p:1,B:0.5,b:0.5,X:5,x:5,u:4,M:4,V:2.5,v:2.5};
const PDARK={Z:'a',A:'a',L:'h',H:'h',S:'s',R:'r',l:'t',T:'t',C:'n',P:'p',B:'b',X:'x',V:'v'};
/* a look may need more than twelve colours. Then the shade that is missed least joins the colour nearest to it: these weights say how much each one matters. The main colour of a part, the eyes and the line around never give way */
const PKEEP={c:0.25,m:0.6,b:0.3,l:0.45,L:0.6,Z:0.6,n:0.4,B:0.7,q:3,r:0.7,g:0.6,e:1.2,C:0.8,K:0.7,h:1.5,p:0.9,t:1.8,a:1.1,s:30,G:3,F:3,R:3,x:1.2,X:15,u:4,M:12,v:1.1};
const N2=new Map(),near2=(a,b)=>{const k=a+b;let v=N2.get(k);if(v===undefined)N2.set(k,v=cDist(hexRgb(a),hexRgb(b)));return v;};
function pplPal(L,trim){const D=shadeHex,sk=L.skin,lum=q=>{const c=hexRgb(q);return c[0]*0.3+c[1]*0.59+c[2]*0.11;},ink='#2b1b36',dk=q=>lum(q)<60?0.16:0;
  const ramp=(q,a,b)=>{const d=lum(q)<62;return[D(q,d?a+0.06:a),q,D(q,b)];};
  const h=ramp(lum(L.hairC)<44?D(L.hairC,0.1):L.hairC,0.3,-0.3),t=ramp(L.shirt,0.26,-0.3),p=ramp(L.pants,0.2,-0.32),k=ramp(L.hatC,0.3,-0.32);
  const s=mixHex(sk,lum(sk)<70?'#2a1030':'#8a2f4a',lum(sk)<70?0.42:0.3);
  return{L:h[0],H:h[1],h:h[2],K:mixHex(D(L.hairC,-0.66),ink,0.35),S:sk,s,c:mixHex(sk,'#f0506a',0.42),/* lips: the colour the player picked. Without one, m only holds the place while the colours are settled, and lookPal puts in N, a little darker than the skin (lighter on very dark skin) */m:L.lip||(lum(sk)<80?'#c9545a':mixHex(sk,'#8a1f3a',0.62)),N:lum(sk)<80?mixHex(sk,'#d98a72',0.4):mixHex(sk,'#7a2f3a',0.5),l:t[0],T:t[1],t:t[2],P:p[1],p:p[2],B:L.shoe,b:L.shoe==='#7a4e30'?'#47302e':D(L.shoe,-0.36),X:L.tip||h[1],x:D(L.tip||h[1],-0.3),u:mixHex(sk,L.hairC,0.42),M:L.mark==='scar'?mixHex(sk,lum(sk)<80?'#e8a08a':'#a02a3c',0.55):L.markC,V:k[1],v:k[2],Z:k[0],A:k[1],a:k[2],
    R:trim||'#888888',r:D(trim||'#888888',-0.34),W:'#fdf6e6',E:L.eye,I:ink,G:'#ffcf5a',C:'#fbf1d8',n:'#cbb9b4',F:'#ff7fc0',q:'#bfe6f2',g:'#c98a35',e:'#3f9a4c'};}
/* ---------- heads. Each picture is 14 wide; the number is the row it starts in, points are empty ---------- */
const PH={
 face:{d:[4,'..SSSSSSSSSS../..SSSSSSSSSS../..SSSSSSSSSS../..SSSSSSSSSS../.SSSSSSSSSSSs./.SSSSSSSSSSSs./.SSSSSSSSSSSs./..SSSSSSSSSs../..SSSSSSSSSs../...SSSSSSss...'],
  s:[4,'..SSSSSSSSSS../..SSSSSSSSSS../..SSSSSSSSSS../..SSSSSSSSSS../..SSSSSSSSSS../..SSSSSSSSSS../..SSSSSSSSSS../...SSSSSSSSs../....SSSSSSSs../.....SSSSSs...'],
  u:[4,'..SSSSSSSSss../..SSSSSSSSss../..SSSSSSSSss../..SSSSSSSSss../.SSSSSSSSSsss./.SSSSSSSSSsss./..SSSSSSSSss../..SSSSSSSSss../...SSSSSsss.../....ssssss....']},
 cap:{d:[1,'....HHHHHH..../..HHLLLHHHHH../.HLLLHHHHHHHh./.HLHHHHHHHHHh./.HHHHHHHHHHhh./.HHHHHHHHhHhh./.HHh.H....hhh./.Hh........hh.'],
  s:[1,'....HHHHHH..../..HHLLLHHHHH../.HLLLHHHHHHHH./.HLHHHHHHHHHh./.HHHHHHHHHHhh./.HHHHHHHHhHhh./.HHHHHHHh..hh./.HHHHHHh....../.hHHHHSs....../.hhHHhss....../..hhhh......../...hh.........'],
  u:[1,'....HHHHHH..../..HHLLLHHHHH../.HLLLHHHHHHHh./.HLLHHHHHHHhh./.HLHHHHHHHHhh./.HHHHHHHHHHhh./.HHHHHHHHHHhh./.HHHHHHHHHHhh./.HHHHHHHHHhhh./..HHhHHHhHhh../..hh.hhHh.hh..']}};
const PHAIR={
 short:{},
 spiky:{own:1,hat0:{d:[0,'..H..HH..H..../.HHH.HHHHHH.H./.HLHHHLHHHHHHh./HLLHHHHHHHHHhh/.HLHHHHHHHHHh./HHHHHHHHHHHhhh/.HHHhHHhHHhhh./.Hh..H..h..hh.'],s:[0,'..H..HH..H..../.HHH.HHHHHH.../HHLHHHLHHHHHH./.HLLHHHHHHHHHH/HHLHHHHHHHHHh./.HHHHHHHHHHHh./HHHHHHHHhhHh../.HHHHHHh..h.../HHHHHHh......./.hHHHHSs....../.hhHHhss......'],u:[0,'..H..HH..H..../.HHH.HHHHHH.H./.HLHHHLHHHHHHh./HLLHHHHHHHHHhh/.HLHHHHHHHHhh./HHHHHHHHHHHhhh/.HHHHHHHHHHhh./HHHhHHHHhHHhhh/.HHHHhHHHHhhh./..HhHHhHhHhh../..h.hh.hh.hh..']}},
 curls:{both:{d:[0,'...HHH.HHH..../..HLLHHLLHHH../.HHLHHHLHHHHhh./HLLHhHHHhHLHHh/HLHHHHLHHHHHhh/HHhHHHHHhHHHhh/.HHHhHHhHHhHh./HLHh.H....HLHh/HHHh......hHhh/hHh........hhh/HHh........Hhh/.hh........hh.'],s:[0,'...HHH.HHH..../..HLLHHLLHHH../.HHLHHHLHHHHhh./HLLHhHHHhHLHHh/HLHHHHLHHHHHhh/HHhHHHHHhHHHh./HLHHhHHhHHhH../HLHhHHHh..h.../HHHHHhH......./hHLHHSs......./HHHhHss......./.hHHhh......../..hhh.........'],u:[0,'...HHH.HHH..../..HLLHHLLHHH../.HHLHHHLHHHHhh./HLLHhHHHhHLHHh/HLHHHHLHHHHHhh/HHhHLLHHhHHHhh/HLHHHLHhHHLHh./HLHhHHHHHhHLHh/HHHHhLLHHHHHhh/hHLHHHLHhHHhhh/HHHhHHHHHHhhh./.hHHhHHhHhhh../..hh.hhh.hh...']}},
 afro:{both:{d:[0,'....HHHHHH..../..HHLLLHHHHH../.HHLLLHHHHHHh./HHLLLHHHHHHHHh/HLLLHHHHHHHHhh/HLLHHHHHHHHHhh/HHHHHHHHHHHhhh/HHHh.....hhhhh/HHh........hhh/HHh........hhh/hHh........hhh/.hh........hh.'],s:[0,'....HHHHHH..../..HHLLLHHHHH../.HHLLLHHHHHHh./HLLLHHHHHHHHHh/HLLHHHHHHHHHhh/HLHHHHHHHHHHhh/HHHHHHHHHHhhh./HHHHHHHHhh..h./HHHHHHHh....../HHHHHHSs....../hHHHHHss....../hHHHHhh......./.hhhhh........'],u:[0,'....HHHHHH..../..HHLLLHHHHH../.HHLLLHHHHHHh./HLLLHHHHHHHHHh/HLLHHHHHHHHHhh/HLHHHHHHHHHHhh/HHHHHHHHHHHHhh/HHHHHHHHHHHhhh/HHHHHHHHHHHhhh/HHHHHHHHHHhhhh/hHHHHHHHHhhhhh/hhHHHHHHhhhhh./..hhhhhhhhhh..']}},
 bob:{both:{d:[7,'HHh..H....hhhh/HHh........hhh/HLh........hhh/HLh........hhh/HHH........hhh/HHHh......hhhh/.hh........hh.'],s:[6,'HHHHHHHHhHh.../HHHHHHHh..h.../HHLHHHHh....../HHLHHHHh....../HHLHHHHh....../HHHHHHHh....../.HHHHHhh....../..hhhhh.......'],u:[5,'HHLHHHHHHHHhh./HHLHHHHHHHHhhh/HHLHHHHHHHHhhh/HHLHHHHHHHhhhh/HHHHHHHHHHhhhh/HHHHHHHHHHhhhh/HHHHHHHHHHhhhh/.HHHHHHHHhhhh./..hhhhhhhhhh..']}},
 long:{both:{d:[7,'HHh..H....hhhh/HHh........hhh/HLh........hhh/HLh........hhh/HLh........hhh/HLh........hhh/HHHh......hhhh/HHHh......hhhh/HHH........hhh/HHH........hhh/.HH........hh./.hh........hh.'],s:[6,'HHHHHHHHhHh.../HHHHHHHh..h.../HLHHHHHh....../HLHHHHHh....../HLHHHHh......./HLHHHHh......./HLHHHHh......./HHHHHHh......./HHHHHh......../HHHHHh......../HHHHh........./HHHhh........./.hhh..........'],u:[5,'HHLHHHHHHHHhh./HHLHHHHHHHHhhh/HHLHHHHHHHHhhh/HHLHHHHhHHhhhh/HHLHHHHhHHhhhh/HHLHHHHhHHhhhh/HHHHhHHhHHhhhh/HHHHhHHhHHhhhh/HHHHhHHhHHhhhh/.HHHhHHHHhhhh./.HHHhHHHHhhhh./.HHHHHHhHhhhh./..HHHHHhhhhh../..hhHhhhhhh...']}},
 pony:{both:{d:[3,'............hh/............Hh/............Hh/............hh/............h.'],s:[4,'HH............/HHK.........../HHK.........../HLH.........../HLH.........../HHH.........../HHh.........../HHh.........../.Hh.........../.Hh.........../.hh...........'],u:[6,'.....hhhh...../.....HHHH...../....KHLHHK..../.....HLHh...../.....HLHh...../.....HLHh...../.....HHHh...../.....HHHh...../......Hh....../......hh......']}},
 bun:{own:1,hat0:{d:[0,'.....HLHh...../....HLHHHh..../....HHHHhh..../..HHKKKKKKHH../.HLLLHHHHHHHh./.HLHHHHHHHHhh./.HHHHHHHHHHhh./.HHh......hhh./.Hh........hh.'],s:[0,'..HLHh......../.HLHHHh......./.HHHHhhHHH..../..KKKKHHHHHH../.HLLHHHHHHHHh./.HHHHHHHHHHhh./.HHHHHHHHhhhh./.HHHHHHh...hh./.HHHHHh......./.hHHHSs......./..hHhss......./...hh.........'],u:[0,'.....HLHh...../....HLHHHh..../....HHHHhh..../..HHKKKKKKHH../.HLLHHHHHHHhh./.HLHHHHHHHHhh./.HHHHHHHHHHhh./.HHHHHHHHHHhh./.HHHHHHHHHHhh./.HHHHHHHHHhhh./..HHHHHHHhhh../....hhhhhh....']}},
 braids:{both:{d:[8,'.H..........h./HHh........Hhh/hHH........hHh/HLh........Hhh/hHH........hHh/HHh........Hhh/hHH........hHh/HLh........Hhh/hHH........hHh/.GG........GG./.hh........hh.'],s:[9,'...HHh......../...hHH......../...HLh......../...hHH......../...HHh......../...hHH......../...HLh......../....GG......../....hh........'],u:[9,'.HHh......HHh./.hHH......hHH./.HLh......HHh./.hHH......hHh./.HHh......HHh./.hHH......hHh./.HLh......HHh./..GG......GG../..hh......hh..']}},
 locs:{both:{d:[1,'....HHHHHH..../..HHhLHhHHhH../.HLhHHhHHhHHh./.HhLHhHHhHHhh./HHhHHhHHhHHhHh/HhHHhHHhHHhHhh/HhH..H....HhHh/HhH........Hhh/HhH........Hhh/HhL........Hhh/HhH........hHh/HhH........hHh/HhH........hHh/.hH........hH./.hh........hh./..h........h..'],s:[1,'....HHHHHH..../..HHhLHhHHhH../.HLhHHhHHhHHh./.HhLHhHHhHHhH./HHhHHhHHhHHhH./HhHHhHHhHHhH../HhHHhHh..h..../HhHHhHh......./HhLHhHh......./HhHHhHh......./HhHHhHh......./HhHHhH......../HhHHhh......../.hHhHh......../.hhhh........./..h.h.........'],u:[1,'....HHHHHH..../..HHhLHhHHhH../.HLhHHhHHhHHh./.HhLHhHHhHHhh./HHhHHhHHhHHhHh/HhHHhHHhHHhHhh/HhHHhHHhHHhHhh/HhLHhHHhHHhHhh/HhLHhHHhHHhHhh/HhHHhHHhHHhHhh/HhHHhHHhHHhHhh/HhHHhHHhHHhHhh/HhHHhHHhHHhHhh/.hHHhHHhHhhHh./.hhHhHhhHh.hh./..h.hhh.hh.h..']}},
 mohawk:{bare:1,hat0:{d:[0,'.....HLHh...../....HLLHHh..../....HLHHHh..../....HLHHHh..../....HHHHHh..../.....HHHh...../......hh......'],s:[0,'...HH.HH.H..../..HLLHLLHHH.../.HLLHHHHHHHH../.HLHHHHHHHHHh../HHHhhhhhhhhh../.Hh.........../HHh.........../.hh...........'],u:[0,'.....HLHh...../....HLLHHh..../....HLHHHh..../....HLHHHh..../....HLHHHh..../....HHHHHh..../....HHHHHh..../....HHHHHh..../.....HHHh...../.....HHhh...../......hh......']}},
 bald:{bare:1},
 buzz:{bare:1,both:{d:[2,'....HHHHHH..../..HLLHHHHHhh../..HLHHHHHHhh../..HHhhhhhhhh../..h........h../..h........h..'],s:[2,'....HHHHHH..../..HLLHHHHHHH../..HLHHHHHHhh../..HHHHHHhhh.../..HHHHHh....../..HHHHh......./..hHHHSs....../..hhHHss....../...hhh........'],u:[2,'....HHHHHH..../..HLLHHHHHhh../..HLHHHHHHhh../..HHHHHHHHhh../..HHHHHHHHhh../..HHHHHHHHhh../..HHHHHHHHhh../..HHHHHHHhhh../..hHHHHHHhhh../...hhhhhhhh...']}},
 swept:{own:1,hat0:{d:[0,'.....HHHHHH.../...HHLLLHHHH../..HLLLHHHHHHH./.HLLHHHHHHHHHh./.HLHHHHHHHHHHhh/.HHHHHHHHHHHHhh/.HHh.hHHHHHHhh/.Hh....hHHHhhh/.Hh.......Hhh./...........h..'],s:[0,'....HHHHHH..../..HHLLLHHHHHH./.HLLLHHHHHHHHH/.HLHHHHHHHHHHHh/.HHHHHHHHHHHhh./.HHHHHHHHHHhh../.HHHHHHHhHHh.../.HHHHHHh..hh.../.HHHHHh......./.hHHHSs......./.hhHHss......./..hhhh......../...hh.........'],u:[0,'....HHHHHH..../..HHHHHLLLHH../.HHHHHHHHLLHHh./.HHHHHHHHHLHHh./HHHHHHHHHHLHhh./HHHHHHHHHHHHhh./HHHHHHHHHHHhhh./HHHhHHHHHHHhhh./.HHHhHHHHhHhhh./.HHHHhHHhHhhhh./..HHHHHHHHhhh../...hhhhhhhh...']}},
 slick:{own:1,hat0:{d:[0,'....HHHHHH..../..HHLHHLHHHH../..HLHHLHHHHh../..HLHHLHHhHh../..HHHhHHhHhh../..hh......hh../..h........h../..h........h..'],s:[0,'...HHHHHHHH.../..HHLLLHHHHHH./.HLLLHHHHHHHHh./.HHHHLLLHHHhhh./.HHLHHHHHHhh.../.HHHHHhhhh...../..HHhhhh....../..hhhhh......./..hhhhSs....../...hhhss....../....hh........'],u:[0,'....HHHHHH..../..HHLHHLHHHH../..HLHHLHHHHh../..HLHHLHHhHh../..HLHHHHHhHh../..HHHHHHHhhh../..HHHhHHhHhh../..hHHhHHhHhh../..hhHhHHhhhh../..hhhhHhhhhh../...hhhhhhhh...']}},
 fluffy:{own:1,hat0:{d:[0,'...HHHHHHHH.../..HHLLLHHHHHH./.HHLLHHHHLLHHh./HHLLHHHHLLHHHhh/HHLHHHhHHHHHHhh/HHHHhHHHHhHHhhh/HHHhHHHhHHHhhhh/HHHhHHh.HHh.hhh/.HHh......hhhh./.Hh........hh.'],s:[0,'...HHHHHHHH.../..HHLLLHHHHHH./.HHLLHHHHLLHHh./HHLLHHHHLLHHHHh/HHLHHHhHHHHHHhh/HHHHhHHHHhHHHh./HHHhHHHHHHhHh../HHHHHHHHh.hh.../HHHHhHHh....../HHHHHSs......./.hHHHss......./.hhHHh......../..hhh.........'],u:[0,'...HHHHHHHH.../..HHLLLHHHHHH./.HHLLHHHHLLHHh./HHLLHHHHLLHHHhh/HHLHHHhHHHHHHhh/HHHHhHHHHhHHhhh/HHHhHHLLHHHHhhh/HHHHHLHHHhHHhhh/HHhHHHHHhHHhhhh/HHHHhHHHHHhHhh./.HHhHHHhHHhhhh./..hh.hhh.hhh..']}},
 topknot:{own:1,hat0:{d:[0,'.....HLHh...../.....HHHh...../.....KKKK...../...HHLHHLHH.../..HLHHLHHhHh../..HHhHHhHHhh../..h........h../..h........h..'],s:[0,'...HLHh......./...HHHh......./....KKKHHHH.../...HHLHHHHHHH../..HLHHLLHHHHh../..HHHHHHhhhh.../..HHHHHHh...../..hHHHh......./..hhHHSs....../...hhhss......'],u:[0,'.....HLHh...../.....HHHh...../.....KKKK...../...HHLHHLHH.../..HLHHHHLHHh../..HHHhHHHhHh../..HHhHHHhHhh../..HHhHHHhHhh../..HhHHHhHHhh../..hhHHHHhhhh../...hhhhhhhh...']}},
 pigtails:{both:{d:[5,'.G..........G./HHh........HHh/HLH........HHh/HLH........HHh/HLh........HHh/HLh........HHh/HLh........HHh/HHh........Hhh/HHh........Hhh/.Hh........hh./.h..........h.'],s:[6,'...GG........./..HHHh......../..HLHh......../..HLHh......../..HLHh......../..HLHh......../..HHHh......../..HHHh......../...HHh......../...Hh........./...h..........'],u:[5,'.G..........G./HHh........HHh/HLH........HHh/HLH........HHh/HLh........HHh/HLh........HHh/HLh........HHh/HHh........Hhh/HHh........Hhh/.Hh........hh./.h..........h.']}},
 buns2:{own:1,hat0:{d:[0,'.HHh......HHh./HLHHh....HLHHh/HHHhHHHHHHHHhh/.KKHLLLHHHHKK./.HLLHHHHHHHHhh./.HHHHHHHHHHhhh./.HHHHHHHHhHhhh./.HHh.H....hhh./.Hh........hh.'],s:[0,'....HHh......./...HLHHh....../...HHHhhHHH..../..HHKKKHHHHH../.HLLHHHHHHHHh./.HHHHHHHHHHhh./.HHHHHHHHhHhh./.HHHHHHHh..hh./.HHHHHHh....../.hHHHHSs....../.hhHHhss....../..hhhh......../...hh.........'],u:[0,'.HHh......HHh./HLHHh....HLHHh/HHHhHHHHHHHHhh/.KKHLLLHHHHKK./.HLLHHHHHHHHhh./.HLHHHHHHHHhhh./.HHHHHHHHHHhhh./.HHHHHHHHHHhhh./.HHHHHHHHHHhhh./.HHHHHHHHHhhhh./..HHhHHHhHhhh../..hh.hhhh.hh..']}},
 wavy:{both:{d:[6,'HHHHHHHHHhHhhh/HHHh.H....Hhhh/HLh........HHh/.HLh......HHh./.HHh......hHh./HHh........hhh/HLh........Hhh/HLHh......HHhh/.HHh......hHh./.HHh......hHh./HHh........hhh/HHh........Hhh/.hHh......hhh./..h........h..'],s:[5,'HHLHHHHHHHHHh./HHHHHHHHhHh.../HLHHHHHh..h.../.HLHHHHh....../.HHHHHHh....../HHLHHHh......./HLHHHHh......./HLHHHHh......./.HHHHHh......./.HHHHh......../HHHHHh......../HLHHh........./.HHHh........./..hh..........'],u:[5,'HHLHHHHHHHHhhh/HLLHHHHHHHHhhh/HLHHHHLHHHHHhh/.HHHHLLHHHHhh./.HHhHLHHHhHhh./HHhHHHHHhHHhhh/HLHHHHHHHLHHhh/HLHHhHHHLLHHhh/.HHHhHHHLHhhh./.HHhHHHhHHhhh./HHhHHHhHHHHhhh/HHHHHHhHHHhhhh/.hHHhHHHHhHhh./..hh.hhh.hhh..']}},
 rows:{bare:1,both:{d:[2,'....HsHsHs..../..HsHsHsHsHs../..HsHsHsHsHs../..hshshshshs../..h........h../..h........h../.Hh........hh./.Hh........hh./.Hh........hh./.Hh........hh./.Hh........hh./.GG........GG.'],s:[2,'....HHHHHH..../..HHssssssHs../..HsHHHHHHss../..HHssssss..../..HsHHHh....../..HHsss......./..HsHHSs....../..HHhsss....../..HHh........./..HHh........./..Hhh........./..GGG.........'],u:[2,'....HsHsHs..../..HsHsHsHsHs../..HsHsHsHsHs../..HsHsHsHsHs../..HsHsHsHsHs../..HsHsHsHsHs../..HsHsHsHsHs../..HhHhHhHhHh../..HhHhHhHhHh../..HhHhHhHhHh../..HhHhHhHhHh../..GGGGGGGGGG..']}},
 sidebraid:{both:{d:[6,'.HHHHHHHHhHhhh/.HHh.H....Hhhh/.Hh........Hhh/..........HHhh/..........HLHh/.........HHHh./.........hHHh./.........HLHh./.........HHhh./.........hHHh./.........HLHh./.........HHhh./.........GGG../..........h...'],s:[8,'.HHHHHHh....../.hHHHHSs....../.hhHHHss....../..hHHHh......./...HLHh......./...HHHh......./...hHHh......./...HLHh......./...HHhh......./....GGG......./.....h........'],u:[6,'.HHHHHHHHHHhh./.HHHHHHHHHhhh./.HHHHHHHHHhhh./.HHHHHHHHhhh../HHHHHHHhhhh.../HLHHHhhhh...../HHHhhh......../.HHh........../.hHh..........']}},
 mullet:{both:{d:[8,'.HH........hh./HHh........hhh/HHh........hhh/HLh........hhh/HLh........hhh/HHh........hhh/HHh........hhh/.hh........hh.'],s:[8,'.HHHHHHh....../HHHHHHSs....../HLHHHHss....../HLHHHh......../HLHHHh......../HHHHh........./HHHHh........./.hHhh........./..hh..........'],u:[8,'.HHHHHHHHHHhh./HHHhHHHHhHHhhh/HLHhHHHHhHHhhh/HLHhHHhHhHHhhh/HHHhHHhHhHHhhh/HHhHHHhHHhHhhh/HHhHHHhHHhHhhh/.hh.Hhh.hh.hh.']}},
 bangs:{both:{d:[4,'HHLHHHHHHHHHhh/HLLHHHHHHHHHhh/HLHHhHHHhHHhhh/HLHhHHHhHHhHhh/HLH........hhh/HLH........hhh/HLH........hhh/HLH........hhh/HLH........hhh/HHH........hhh/HHH........hhh/HHH........hhh/HHH........hhh/hhh........hhh'],s:[4,'HHLHHHHHHHHHh./HLLHHHHHHHHhh./HLHHHHHHHHhhh./HLHHHHHHHhhhh./HLHHHHHH....../HLHHHHHH....../HLHHHHHh....../HLHHHHHh....../HLHHHHHh....../HHHHHHHh....../HHHHHh......../HHHHHh......../HHHHHh......../hhhhhh........'],u:[4,'HHLHHHHHHHHHhh/HLLHHHHHHHHhhh/HLHHHHHHHHHhhh/HLHHHHHHHHHhhh/HLHHHHHHHHHhhh/HLHHhHHHhHHhhh/HLHHhHHHhHHhhh/HLHHhHHHhHHhhh/HLHHhHHHhHHhhh/HHHHhHHHhHHhhh/HHHHhHHHhHHhhh/HHHHhHHHhHHhhh/HHHHhHHHhHHhhh/hhhhhhhhhhhhhh']}}};
for(const h of ['curls','afro','locs'])PHAIR[h].full=1;
/* a bald head is round on top; the light sits on it */
const PBALD={d:[2,'....SSSSSS..../..SSWSSSSSss../'],s:[2,'....SSSSSS..../..SSWSSSSSSS../'],u:[2,'....SSSSSS..../..SSWSSSSsss../']};
const PHAT={
 straw:{d:[0,'....GGGGGG..../...GGGGGGGg.../...GGGGGGGg.../...AAAAAAAa.../.GGGGGGGGGGGg./GGGGGGGGGGGGgg/.gg........gg.'],s:0,u:0},
 bandana:{d:[1,'....AAAAAA..../..AAZZAAAAAA../.AZZWAAAWAAAa./.AZAAAWAAAWAa./.AAAAAAAAAAaa./.aaaaaaaaaaaa.'],s:[1,'....AAAAAA..../..AAZZAAAAAA../.AZZWAAAWAAAa./.AZAAAWAAAWAa./.AAAAAAAAAAaa./AAaaaaaaaaaa../AAa.........../.aA.........../..a...........'],u:[1,'....AAAAAA..../..AAZZAAAAAA../.AZZWAAAWAAAa./.AZAAAWAAAWAa./.AAAAAAAAAAaa./.aaaaAAAaaaaa./.....aAAa...../....AAaaAa..../....Aa..aa....']},
 cap:{d:[1,'....AAAAAA..../..AAZZAAAAAA../.AZZZAAAAAAAa./.AZZAAAAAAAAa./.AAAAAAAAAAaa./.ZZZZZZZZZZZa./.aaaaaaaaaaaa.'],s:[1,'....AAAAAA..../..AAZZAAAAAA../.AZZZAAAAAAAa./.AZZAAAAAAAAa./.AAAAAAAAAAaa./.AAAAAAAZZZZZZZ/.......aaaaaaa'],u:[1,'....AAAAAA..../..AAZZAAAAAA../.AZZZAAAAAAAa./.AZZAAAAAAAAa./.AAAAAAAAAAaa./.AAAAhhhhAaaa./.aaaaaaaaaaaa.']},
 beanie:{d:[0,'.....CCCn...../....ACCnAA..../..AAZAAaAAaA../.AZZaAAaAAaAa./.AZAaAAaAAaAa./.AAAaAAaAAaaa./.ZZZZZZZZZZZA./.aaaaaaaaaaaa.'],s:0,u:0},
 flowers:{d:[2,'..AA..CC..AA../.AAAACCCCAAAA./.AGAACGCCAAGA./.eAAeeCCeeAAe../..e..ee..ee...'],s:0,u:0},
 tiara:{d:[1,'......GG....../...G.GGGG.G.../..GG.GAAG.GG../..GGGGAAGGGG../.gg........gg.'],s:[1,'........GG..../...G..GGGG.G../..GG..GAAG.G../..GGGGGAAGGG../.gg........gg.'],u:[4,'..gggggggggg../.gg........gg.']},
 captain:{d:[0,'...CCCCCCCC.../.CCCCCCCCCCCn./CCCCCCGGCCCCnn/.CCCCGGGGCCnn./.AAAAAGGAAAAa./.IIIIIIIIIIII./..aaaaaaaaaa..'],s:[0,'...CCCCCCCC.../.CCCCCCCCCCCn./CCCCCCCCCCGCnn/.CCCCCCCCGGGn./.AAAAAAAAAGAa./.AAAAAAIIIIIIII/..........aaaa'],u:[0,'...CCCCCCCC.../.CCCCCCCCCCCn./CCCCCCCCCCCCnn/.CCCCCCCCCCnn./.AAAAAAAAAAAa./.aaaaaaaaaaaa.']},
 /* '_' takes away the hair beside a narrow hat */
 witch:{d:[0,'.......AAAa.../......AAAaa.../.....AZAAa..../....AZZAAa..../___GGGGGGGg___/.AZZAAAAAAAAa./AAAAAAAAAAAAaa/.aa........aa.'],s:[0,'..AAAa......../..aAAAa......./....AZAAa...../....AZZAAAa..../___GGGGGGGg___/.AZZAAAAAAAAa./AAAAAAAAAAAAaa/.aa........aa.'],u:[0,'...aAAA......./...aAAAA....../....AZAAa...../....AZZAAa..../___GGGGGGGg___/.AZZAAAAAAAAa./AAAAAAAAAAAAaa/.aa........aa.']},
 pirate:{d:[0,'.....AAAA...../...AZZAAAAa.../.AAZAACCCAAAa./AZZAACICICAAAa/AZAAACCCCCAAaa/_GGGGGCICGGGGg/..aaaaaaaaaa..'],s:[0,'....AAAA....../...AZZAAAA..../..AZZAAAAAAA../.AZZAAAAAAAAAa./AZAAAAAAAAAAAa/GGGGGGGGGGGGgg/..aaaaaaaaaa..'],u:[0,'.....AAAA...../...AZZAAAAa.../.AAZAAAAAAAAa./AZZAAAAAAAAAAa/AZAAAAAAAAAAaa/_GGGGGGGGGGGGg/..aaaaaaaaaa..']},
 santa:{d:[0,'....AAAAA...../...AZZAAAAa.../..AZZAAAAAAaCC/.AZZAAAAAAAaCn/.AZAAAAAAAAaa./.CCCCCCCCCCCn./.nnnnnnnnnnnn.'],s:0,u:0},
 party:{keep:1,d:[0,'......CC....../......AA....../.....AZAa...../.....GGGg...../....AZAAAa..../...GGGGGGGg...'],s:0,u:0},
 crown:{keep:1,d:[0,'..G...GG...G../..GG.GGGG.GG../..GGGGAAGGGG../..GAGGAAGGAG../..gggggggggg..'],s:0,u:0},
 headband:{keep:1,d:[4,'.AZZAAAAAAAAa./.aaaaaaaaaaaa.'],s:[4,'.AZZAAAAAAAAa./AAaaaaaaaaaaa./Aa............/.A............/.a............'],u:[4,'.AZZAAAAAAAAa./.aaaaAAAaaaaa./....AAaAA...../...Aa...Aa..../...a.....a....']},
 ears:{keep:1,d:[0,'.A..........A./.AA........AA./.AFA......AFa./.AFFA....AFFa.'],s:[0,'..A......A..../..AA.....AA.../..AFA....AFA../..AAAA..AAAA..'],u:[0,'.A..........A./.AA........AA./.AAA......AAa./.AAAA....AAAa.']},
 bucket:{d:[1,'....AAAAAA..../...AZZAAAAa.../..AZZAAAAAAa../__AZAAAAAAaa__/.CCCCCCCCCCCn./AZZAAAAAAAAAaa/.aa........aa.'],s:0,u:0},
 horns:{d:[0,'C............C/CC..AAAAAA..Cn/CCnAZZAAAAaCCn/.nCZZAAAAAAnn../__AZAAAAAAaa__/.GGGGGGGGGGGg./.aaaaaaaaaaaa.'],s:[0,'......C......./....AACCAA..../...AZZCCnAAa../..AZZACCnAAAa./__AZAAAnAAAaa_/.GGGGGGGGGGGg./.aaaaaaaaaaaa.'],u:0},
 hood:{d:[0,'....AAAAAA..../..AAZZAAAAAA../.AZZAAAAAAAAa./AZZAAAAAAAAAaa/AZAAaaaaaaAAaa/AAAa......aAaa/AAa........aaa/AAa........aaa/AAa........aaa/AAa........aaa/AAa........aaa/AAa........aaa/.AAa......aaa./..AAaaaaaaaa..'],s:[0,'...AAAAAA...../..AAZZAAAAAA../.AZZAAAAAAAAa./AZZAAAAAAAAAa./AZAAAAAAAaaaa./AAAAAAAAa...../AAAAAAAa....../AAAAAAAa....../AAAAAAa......./AAAAAAa......./AAAAAAa......./aAAAAAAa....../.aAAAAAaa...../..aaaaaaaa....'],u:[0,'....AAAAAA..../..AAZZAAAAAA../.AZZAAAAAAAAa./AZZAAAAAAAAAaa/AZAAAAAAAAAAaa/AAAAAAAAAAAAaa/AAAAAAAAAAAaaa/AAAAAAAAAAAaaa/AAAAAAaAAAAaaa/AAAAAAaAAAAaaa/aAAAAAaAAAaaaa/aAAAAAAAAAaaaa/.aAAAAAAAaaaa./..aaaaaaaaaa..']}};
for(const h of ['flowers','tiara'])PHAT[h].keep=1;
/* what may cover the face: beards (they leave the mouth open), glasses, marks */
const PBEARD={
 stubble:{d:[10,'..u........u../..u........u../..uuuu..uuuu../...uuuuuuuu...'],s:[10,'....u........./....uu.uuuu.../....uuuu..uu../.....uuuuuu...']},
 stache:{lip:1,d:[11,'....HHhhHh..../....H....h....'],s:[11,'.......HHhHh../.......H......']},
 handle:{lip:1,d:[10,'..H........h../..HHHHhhHHHh../....h....h....'],s:[10,'......H......./......HHHHhh../.......h......']},
 thin:{lip:1,d:[11,'....HHHHHH..../............../......Hh......'],s:[11,'........HHHH../............../.........Hh...']},
 goatee:{lip:1,d:[11,'....HHHHHh..../....H....h..../....HHHHHh..../.....hhhh.....'],s:[11,'.......HHHHh../.......H..Hh../.......HHHHh../........hhh...']},
 chops:{d:[8,'..H........h../..HH......hh../..HH......hh../..HHH....hhh../..HHH....hhh../...Hh....hh...'],s:[8,'....HH......../....HHH......./....HHH......./....HHHH....../....HHHHH...../.....hhhh.....']},
 beard:{lip:1,d:[10,'..H........h../..HHHHHHHHHh../..HHHH..HHhh../..HHHHHHHHhh../...hhhhhhhh...'],s:[10,'....H........./....HHH.HHHH../....HHHHHH..../....hHHHHHHh.../.....hhhhh....']},
 long:{lip:1,d:[10,'..H........h../..HHHHHHHHHh../..HLHH..HHhh../..HLHHHHHHhh../..HLHHHHHHhh../...HHHHHHhh.../...HHhHHHhh.../....HHhHhh..../....hHHhhh..../.....hhhh.....'],s:[10,'....H........./....HHH.HHHH../....HLHHHH..../....HLHHHHHh../....HLHHHHHh../.....HHHHHhh../.....HHHHhh.../......HHHhh.../......hHhh..../.......hh.....']}};
const PWEAR={
 glasses:{d:[8,'..IIIIIIIIII../...IqEIIEqI.../...IqE..EqI.../....II..II....'],s:[8,'..IIIIIIIII.../.......IqEI.../.......IqEI.../........II....']},
 round:{d:[8,'..gGGGggGGGg../...GqEGGEqG.../...GqEGGEqG.../....GG..GG....'],s:[8,'..gggggGGGG.../.......GqEG.../.......GqEG.../........GG....']},
 shades:{d:[8,'..IIIIIIIIII../...IqIIIIqI.../...qIIIIqII.../...III..III...'],s:[8,'..IIIIIIIIII../.......IIqI.../.......IqII.../........II....']},
 mono:{d:[8,'........GG..../.......GqEG.../.......GqEG.../........GG..../..........G.../..........G...'],s:[8,'........GGG.../.......GqEG.../.......GqEG.../........GG..../.......G....../.......G......']},
 patch:{d:[6,'..IIII......../......IIII..../.......IIII.../.......IIII.../........II....'],s:[6,'..IIIIIIII.../........IIII../........IIII../........III.../.........I....']}};
const PMARK={
 blush:{d:[11,'...c......c...'],s:[11,'........c.....']},
 rosy:{d:[11,'..cc......cc..'],s:[11,'.......cc.....']},
 freckles:{d:[11,'...s.s..s.s.../....s....s....'],s:[11,'.......s.s..../........s.....']},
 mole:{d:[11,'....I.........'],s:[11,'........I.....']},
 scar:{d:[7,'..........M.../..........M.../..........M.../.........M..../.........M..../........M.....'],s:[7,'.......M....../.......M....../.......M....../........M...../........M...../.........M....']},
 bars:{d:[11,'..MMM....MMM..'],s:[11,'......MMMM....']},
 stripe:{d:[11,'..MMMMMMMMMM..'],s:[11,'.....MMMMMMM..']},
 fangs:{d:[7,'...M......M.../............../............../..M........M../...M......M.../...M......M...'],s:[7,'.......M....../............../............../......M......./.......M....../.......M......']}};
/* ---------- one frame. v: 'd' towards you, 's' to the right, 'u' away. Poses as before: 0 to 3 walk, 4 stands, 5 bends, 6 stretches ---------- */
function personGrid(L,pose,trim,kid,v){const w=14,hh=30,a=Array(w*hh).fill('');let U=0;
  const put=(x,y,q)=>{y+=U;if(x>=0&&x<w&&y>=0&&y<hh)a[y*w+x]=q;},B=(x,y,n,m,q)=>{for(let j=0;j<m;j++)for(let i=0;i<n;i++)put(x+i,y+j,q);},
    M=p=>{if(!p)return;p[1].split('/').forEach((r,j)=>{for(let i=0;i<r.length;i++)if(r[i]!=='.')put(i,p[0]+j,r[i]==='_'?'':r[i]);});};
  const K=kid?5:0,up=pose===7?4:pose===5?1:pose===1||pose===3||pose===6?-1:0,f=L.body==='f',m=L.body==='m',O=L.outfit,H=L.hair,hat=L.hat!=='none',side=v==='s',back=v==='u',st=PHAIR[H]||{};
  const long=O==='robe',coat=O==='coat',skirt=O==='dress'||long,G=skirt||coat?'long':L.legs,bare=O==='dress'||(!skirt&&!coat&&G!=='long'),cape=L.extra==='cape';
  /* shoulders and waist: x0 and n are the trunk, arms go left and right of it */
  const x0=side?4:f?4:3,n=side?(f?6:7):f?6:8;
  /* a cape hangs behind the legs */
  const sway=pose===0||pose===2?1:0;
  if(cape&&!back){U=up+K;const e=25-K;if(side){for(let y=15;y<=e;y++){const o=(y>16?1:0)+(y>19?1:0)+(y>22?1-sway:0);B(x0-1-o,y,6+o,1,'V');if(y>17)B(x0-1,y,1,1,'v');}}else for(let y=15;y<=e;y++){const o=y>16?1:0;B(x0-2-o,y,n+4+o*2,1,'v');B(x0-2-o,y,1,1,'V');}U=0;}
  /* legs */
  const leg=(x,lift,far)=>{const y=21+K,k=8-lift-K,c=bare?(far?'s':'S'):(far?'p':'P');B(x,y,3,k-2,c);if(!far)B(x+2,y,1,k-2,bare?'s':'p');if(G==='bare'&&!f&&!far){B(x,y,2,1,'P');B(x+2,y,1,1,'p');}if(G==='shorts'){const j=Math.max(1,Math.min(3,k-2));B(x,y,3,j,far?'p':'P');if(!far)B(x+2,y,1,j,'p');}
    const F=L.feet;if(F==='bare'){B(x,y+k-2,3,1,far?'s':'S');B(x,y+k-1,side?4:3,1,'s');}else{const j=F==='boots'?Math.max(1,Math.min(3,k-2)):0;B(x,y+k-2-j,3,1+j,far?'b':'B');if(j&&!far)B(x+2,y+k-2-j,1,1+j,'b');B(x,y+k-1,side?4:3,1,'b');}};
  if(side){if(pose===7){const c=bare?'S':'P',e=bare?'s':'p',Q=L.feet==='bare',F=Q?'S':'B',D=Q?'s':'b';B(5,24,6,3,c);B(5,26,4,1,e);B(8,26,3,2,c);B(10,26,1,2,e);B(8,28,4,1,F);B(8,29,4,1,D);}else if(pose===0||pose===2){leg(pose?8:7,pose?1:0,pose===2);leg(pose?3:2,pose?0:1,pose===0);}else if(pose===1||pose===3){leg(4,pose===1?2:0,pose===1);leg(6,pose===1?0:2,pose===3);}else{leg(7,0,true);leg(4,0,false);}}
  else{const l=pose===0?[0,1]:pose===2?[1,0]:pose===1?[0,2]:pose===3?[2,0]:[0,0],q=f?1:0;leg(3+q,l[0],l[0]>0);leg(8-q,l[1],l[1]>0);if(pose===7){B(2+q,24,4,2,bare?'S':'P');B(8-q,24,4,2,bare?'S':'P');B(2+q,26,4,1,bare?'s':'p');B(8-q,26,4,1,bare?'s':'p');}}
  U=up+K;
  /* trunk */
  B(x0,14,n,7,'T');B(x0,14,2,3,'l');B(x0+n-2,15,2,6,'t');
  if(O==='stripes'){B(x0,14,n,7,'C');for(const y of [15,17,19])B(x0,y,n,1,'T');}
  if(O==='vest'&&!back){const c=side?x0+n-4:x0+(n>>1)-2;B(c,14,4,7,'C');B(c+(side?2:1),16,1,1,'n');B(c+(side?2:1),18,1,1,'n');}
  if(O==='overalls'){B(x0,17,n,4,'P');B(x0+1,14,1,3,'P');B(x0+n-2,14,1,3,'P');B(x0+n-2,17,2,4,'p');if(!back){B(x0+1,16,1,1,'G');B(x0+n-2,16,1,1,'G');if(!side)B(x0+(n>>1)-1,18,2,1,'p');}}
  if(O==='tank'){B(x0,14,1,2,'S');B(x0+n-1,14,1,2,'s');}
  if(O==='jacket'&&!back){const c=side?x0+n-3:x0+(n>>1)-1;B(c,14,2,6,'C');B(c+1,16,1,1,'n');B(c-1,14,1,3,'l');if(!side)B(c+2,14,1,3,'t');}
  if(O==='suit'&&!back){const c=side?x0+n-3:x0+(n>>1)-2,k=side?3:4;B(c,14,k,3,'C');B(c+k-1,16,1,1,'t');B(c,16,1,1,'l');B(c+1,14,side?1:2,5,'P');}
  if(O==='sweater'){B(x0,16,n,1,'C');for(let i=0;i<n;i++)B(x0+i,17,1,1,i&1?'P':'C');B(x0,18,n,1,'C');}
  if(O==='flannel'){for(let y=14;y<20;y++)for(let i=0;i<n;i++)if(y%3===1||i%3===1)B(x0+i,y,1,1,y%3===1&&i%3===1?'P':'t');}
  if(O==='wrap'){if(!back)for(let j=0;j<5;j++){const c=side?x0+n-1-j:x0+n-2-j;B(c,14+j,1,1,'C');if(j<2)B(side?c+1:x0+2+j,14+j,1,1,j?'C':'S');}B(x0,18,n,2,'P');B(x0+n-2,18,2,2,'p');}
  if(O==='hoodie'){if(back){B(x0+1,14,n-2,3,'l');B(x0+2,16,n-4,1,'t');}else{B(x0+1,14,n-2,1,'l');for(const c of side?[x0+n-2]:[x0+(n>>1)-2,x0+(n>>1)+1])B(c,15,1,2,'C');B(x0+2,18,side?n-3:n-4,2,'t');B(x0+2,18,side?n-3:n-4,1,'l');}}
  if(!skirt&&!coat&&O!=='overalls'&&O!=='wrap'&&!(O==='hoodie'&&G!=='skirt')){B(x0,20,n,1,'p');if(!back)B(side?x0+n-3:6,20,2,1,'G');}
  if(skirt){B(x0,19,n,1,'P');const e=long?27-K-up:24;for(let y=20;y<=e;y++){const o=(y>20?1:0)+(f&&y>22?1:0);B(x0-o,y,n+o*2,1,'T');B(x0-o,y,1,1,'l');B(x0+n-2+o,y,2,1,'t');}B(x0+2,21,1,e-20,'t');B(x0+n-4,22,1,e-21,'t');const o=f?2:1;B(x0-o,e,n+o*2,1,'P');}
  if(coat){const e=26-K-up;for(let y=20;y<=e;y++){const o=y>21?1:0;if(back)B(x0-o,y,n+o*2,1,'T');else if(side)B(x0-o,y,n-2+o,1,'T');else{B(x0-o,y,3+o,1,'T');B(x0+n-3,y,3+o,1,'t');}B(x0-o,y,1,1,'l');if(back)B(x0+n-2+o,y,2,1,'t');}if(back)B(x0+(n>>1),21,1,e-20,'t');else{const c=side?x0+n-2:x0+(n>>1);B(c,14,1,6,'t');for(const y of [15,17,19])B(c-1,y,1,1,'G');}B(x0,20,n,1,'p');}
  if(G==='skirt'){const e=23;for(let y=20;y<=e;y++){const o=y>20?1:0;B(x0-o,y,n+o*2,1,'P');B(x0+n-2+o,y,2,1,'p');}for(let x=x0+1;x<x0+n-2;x+=3)B(x,22,1,e-21,'p');}
  /* arms */
  const sl=O==='tank'||O==='vest'?0:long||coat?5:['hoodie','jacket','suit','sweater','flannel','wrap'].includes(O)?5:3,c0=O==='stripes'?'C':'T',arm=(x,y,k,far,o)=>{const y1=y+k;for(let j=0;j<k;j++){const X=x+(o&&j>k-4?o:0)+(o&&j>k-2?Math.sign(o):0),q=j<sl?(far?'t':c0):(far?'s':'S');put(X,y+j,!far&&j<sl&&c0==='T'?'l':q);put(X+1,y+j,j<sl&&!far&&c0==='T'?'T':q);}};
  const sw=pose===0?1:pose===2?-1:0;
  if(side){for(let j=0;j<5;j++)put(x0+n+(sw<0&&j>2?1:0),15+j,j<sl?(c0==='C'?'n':'t'):'s');if(sw<0)put(x0+n,18,'s');for(let j=0;j<7;j++)put(x0+3,14+j,j<sl+1?(c0==='C'?'n':'t'):'t');arm(x0+1,14,7,false,sw);}
  else{const y=m?14:15;arm(x0-2,y,21-y-(sw>0?1:0),false,0);arm(x0+n,y,21-y-(sw<0?1:0),true,0);}
  if(trim){const p=side?[x0,x0+n-2]:[x0-2,x0+n-1];for(const x of p){if(side&&x!==x0)continue;B(x,14,3,2,'R');B(x+1,15,2,1,'r');B(x,14,2,1,'R');}B(x0,20,n,1,'r');if(!back)B(side?x0+n-3:6,20,2,1,'G');}
  if(cape){if(back)for(let y=14;y<=25-K;y++){const o=y>16?1:0,w0=x0-2-o,m0=n+4+o*2;B(w0,y,m0,1,'V');B(w0+m0-2,y,2,1,'v');if(y>16)for(const i of [3,7])B(w0+i+(y>21?sway:0),y,1,1,'v');}else{B(side?x0:x0-1,14,side?n-1:n+2,1,'V');B(side?x0+n-2:6,14,side?1:2,1,'G');}}
  /* neck and head */
  if(!back)B(side?6:5,14,4,1,'s');M(PH.face[v]);
  if(!back){const ey=L.eyes,br=L.brow,bd=PBEARD[L.beard],mk=PMARK[L.mark]||(kid?PMARK.blush:null),mo=L.mouth,
      /* one eye, x is its left column, o says that the white is on the left */
      e=(x,o)=>{const a=o?x:x+1,c=o?x+1:x;if(ey==='happy'){const q=side?x:o?x-1:x;B(q,10,1,1,'I');B(q+1,9,1,1,'I');B(q+2,10,1,1,'I');return;}if(ey==='sleepy'){B(x,8,2,1,'s');B(x,9,2,1,'I');put(a,10,'W');put(c,10,'E');return;}if(ey==='big'){B(x,7,2,1,'I');B(a,8,1,3,'W');B(c,8,1,3,'E');return;}if(ey==='sharp'){const out=side?-1:o?-1:1,z=side?x:o?x:x+1;put(z+out,7,'I');put(z,8,'I');put(z-out,9,'I');put(z,9,'W');put(z,10,'W');put(z-out,10,'E');return;}B(x,8,2,1,'I');B(a,9,1,2,'W');B(c,9,1,2,'E');if(ey==='bright')put(a,10,'E');};
    if(!side&&!mk&&mo==='calm')put(7,11,'s');if(mk)M(mk[v]);
    if(side){e(9,1);if(ey==='lashes')put(8,8,'I');}
    else{e(4,1);e(8,0);if(ey==='lashes'){put(3,8,'I');put(10,8,'I');}}
    if(br==='line')side?B(9,7,2,1,'h'):(B(4,7,2,1,'h'),B(8,7,2,1,'h'));
    if(br==='thick')side?B(8,7,4,1,'h'):(B(3,7,3,1,'h'),B(8,7,3,1,'h'));
    if(br==='stern')for(const [x,y] of side?[[8,7],[9,7],[10,7],[11,8]]:[[4,7],[5,7],[6,8],[7,8],[8,7],[9,7]])put(x,y,'h');
    if(br==='gentle')for(const [x,y] of side?[[8,8],[9,7],[10,7]]:[[3,8],[4,7],[5,7],[8,7],[9,7],[10,8]])put(x,y,'h');
    if(br==='one')side?B(8,7,4,1,'h'):B(4,7,6,1,'h');
    if(bd)M(bd[v]);
    /* the mouth. A beard over the lip leaves only the lower row free */
    const up1=!(bd&&bd.lip),x=side?9:6;
    if(mo==='wide')B(side?8:5,12,side?3:4,1,'m');else if(mo==='full'&&up1){B(side?8:5,12,side?3:4,1,'m');B(side?8:6,13,2,1,'m');}else if(mo==='grin'&&(side||!up1)){B(x,12,2,1,'W');if(up1)B(x-1,13,2,1,'m');}else B(x,12,2,1,'m');
    if(up1){if(mo==='smile'||mo==='grin'){put(x-1,11,'m');if(!side)put(8,11,'m');}if(mo==='grin'&&!side)B(x,11,2,1,'W');if(mo==='smirk')put(8,11,'m');}
    if(PWEAR[L.wear])M(PWEAR[L.wear][v]);}
  /* hair, hat, small things */
  const hr=[];if(st.bare)M(PBALD[v]);else if(!st.full&&!(st.own&&!hat))hr.push(PH.cap[v]);if(st.both)hr.push(st.both[v]);if(st.hat0&&!hat)hr.push(st.hat0[v]);hr.forEach(M);
  /* coloured tips: the lower part of the hair */
  if(L.tip&&hr.length){const z=new Map();let y0=99,y1=0;for(const q of hr)q[1].split('/').forEach((t,j)=>{for(let i=0;i<t.length;i++)if('LHh'.includes(t[i])){const y=q[0]+j;z.set(y*w+i,1);y0=Math.min(y0,y);y1=Math.max(y1,y);}});const lim=y0+(y1-y0)*(y1-y0>11?0.55:0.74);for(const k of z.keys()){const y=k/w|0,x=k%w,q=a[(y+U)*w+x];if(y>lim&&'LHh'.includes(q)&&q)put(x,y,q==='h'?'x':'X');}}
  if(hat){/* nothing of the hair stands out above a hat */const q=PHAT[L.hat];if(!q.keep)for(let y=0;y<4;y++)B(0,y,w,1,'');M(q[v]||q.d);}
  if(L.extra==='earring'){if(side)B(6,11,1,2,'G');else{B(1,11,1,2,'G');B(12,11,1,2,'G');}}
  if(L.extra==='stitch')M(back?[15,'....F....F..../...FGF......../....F...FGF.../.........F....']:side?[16,'......F......./.....FGF....../......F.......']:[15,'...F.......... /..FGF.....F.../...F.....FGF../..........F...'.replace(' ','')]);
  if(L.extra==='bloom')M(back?[4,'..........F.../.........FGF../..........F...']:[4,'..F.........../.FGF........../..F...........']);
  if(L.extra==='scarf'){if(side){B(4,13,6,2,'A');B(4,14,6,1,'a');B(4,13,2,1,'Z');B(3,15,2,3+sway,'A');B(3,17+sway,2,1,'a');}else{B(3,13,8,2,'A');B(3,14,8,1,'a');B(3,13,3,1,'Z');B(back?5:8,15,2,4,'A');B(back?6:9,15,1,4,'a');}}
  if(L.extra==='chain'&&!back){if(side){B(x0+n-3,14,1,1,'G');B(x0+n-2,15,1,2,'G');}else{put(5,14,'G');put(8,14,'G');B(6,15,2,1,'G');put(6,16,'G');}}
  return joinParts(a,w,hh,pplPal(L,trim));}
function joinParts(a,w,hh,P0){const o=a.slice();
  /* what lies above throws shade on what lies below */
  for(let y=1;y<hh;y++)for(let x=0;x<w;x++){const q=o[y*w+x],u=o[(y-1)*w+x];if(!q||!u||!PDARK[q])continue;if(PZ[u]>PZ[q]&&PZ[u]<9&&u!=='G')a[y*w+x]=PDARK[q];}
  /* two parts of nearly the same colour get a line between them, in the dark of the upper one */
  const b=a.slice(),ln={L:'K',H:'K',h:'K',Z:'a',A:'a',S:'s',T:'t',l:'t',t:'I',X:'K',x:'K',V:'v'};
  for(let y=0;y<hh;y++)for(let x=0;x<w;x++){const q=b[y*w+x];if(!q||!ln[q])continue;for(const [i,j] of [[0,1],[1,0],[-1,0]]){const z=x+i<0||x+i>=w||y+j>=hh?'':b[(y+j)*w+x+i];if(!z||!PZ[z]||PZ[z]>=PZ[q]||PZ[z]>8)continue;if(near2(P0[q],P0[z])<4200){a[y*w+x]=ln[q];break;}}}
  return a;}
/* the colours of one look, settled once for all views and steps, so nothing changes colour while walking. At most twelve */
const PPAL=new Map();
function lookPal(L,trim,kid){const id=JSON.stringify([L,trim,!!kid]),/* what the player picked on purpose stays, natural lips and brown shoes may give way */keep={...PKEEP,m:L.lip?12:0.6,B:L.shoe==='#7a4e30'&&L.feet!=='boots'?0.7:4};let P0=PPAL.get(id);if(P0)return P0;P0=pplPal(L,trim);const num={I:200,K:40};for(const v of ['d','s','u'])for(let p=0;p<7;p++)for(const q of personGrid(L,p,trim,kid,v))if(q)num[q]=(num[q]||0)+1;
  const has=Object.keys(num),grp={},/* bit sets of the parts a colour is used in, so light and shade of one part join first */
    bit={W:0,E:0,I:0,q:0};let gn=0;for(const q of has){const k=q==='X'||q==='x'?'tip':PZ[q];if(PZ[q]<9)bit[q]=1<<(grp[k]??=gn++);}
  const own=(g,c,d)=>(g.get(c)&g.get(d))>0,sets=()=>{const g=new Map();for(const q of has)g.set(P0[q],g.get(P0[q])|bit[q]);return g;},cnt=()=>{const m=new Map();for(const q of has)m.set(P0[q],(m.get(P0[q])||0)+num[q]);return m;};
  /* a colour that is there anyway and looks like lips */
  const mouth=()=>{const n=P0.N,all=[...cnt().keys()];let v=near2(n,P0.S)*0.6,c='';for(const d of all){const z=near2(d,n);if(z<v){v=z;c=d;}}return c;};
  /* settle the colours. If that costs a face with natural lips the shade of its skin, and so its mouth, do it again and hold on to that shade */
  const P1={...P0};for(const hold of [0,300]){if(hold){if(L.lip||P0.s!==P0.S||mouth())break;Object.assign(P0,P1);}
  for(let m=cnt();m.size>MAXC;m=cnt()){const g=sets();const fix=new Set(has.filter(q=>!keep[q]).map(q=>P0[q]));let v=1e18,from='',to='';
    for(const q of has){const c=P0[q],n=m.get(c);if(!keep[q]||fix.has(c))continue;for(const d of m.keys()){if(d===c)continue;const z=near2(c,d)*(hold&&c===P0.s?hold:keep[q])*Math.sqrt(n)*(own(g,c,d)?1:d===P0.I?1.5:4+hueGap(hueOf(...hexRgb(c)),hueOf(...hexRgb(d)))/8);if(z<v){v=z;from=c;to=d;}}}
    if(!from)break;for(const q in P0)if(P0[q]===from)P0[q]=to;}}
  /* natural lips: their own colour if there is room for it, else the shade of the skin */
  if(!L.lip){const c=P0.m;P0.m=P0.s;if(!has.some(q=>q!=='m'&&P0[q]===c)||cnt().size<MAXC)P0.m=P0.N;}
  if(P0.m===P0.S)P0.m=mouth()||P0.K;
  if(PPAL.size>400)PPAL.clear();PPAL.set(id,P0);return P0;}
/* ---------- one finished frame, with the line around it: dark hair colour around hair, ink around the rest ---------- */
function personFrame(L,pose,trim,kid,v){const w=14,hh=30,a=personGrid(L,pose,trim,kid,v),P0=lookPal(L,trim,kid),at=(x,y)=>x<0||y<0||x>=w||y>=hh?'':a[y*w+x];
  const c=makeCanvas(w+2,hh+2),g=c.getContext('2d');
  for(let y=-1;y<=hh;y++)for(let x=-1;x<=w;x++){let q=at(x,y);if(q)q=P0[a[y*w+x]];else{const n=at(x,y+1)||at(x+1,y)||at(x-1,y)||at(x,y-1);if(!n)continue;q=PZ[n]===5?P0.K:P0.I;}g.fillStyle=q;g.fillRect(x+1,y+1,1,1);}
  return c;}
function heroFrame(L,pose,trim,kid){return personFrame(L,pose,trim,kid,'s');}
function heroFrameV(L,pose,trim,kid,back){return personFrame(L,pose,trim,kid,back?'u':'d');}
