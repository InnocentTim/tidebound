/* ================= PEOPLE: everybody on the island, 16 x 32, drawn pixel by pixel =================
   Every pixel has a role (hair, skin, shirt ...), not just a colour. That is what keeps people readable from afar:
   1. colours are only ever joined inside one part (light into middle), so hair never turns into skin and glasses never into hair;
   2. what lies on top throws one pixel of shade on what lies below: hat on hair, hair on face, chin on shirt;
   3. where two parts have nearly the same colour, a dark line of the upper part goes between them;
   4. the head is as wide as the shoulders, eyes have a white, a colour and a lash. */
/* roles. hair: L light H middle h shade K line. skin: S s, c cheek, m mouth. top: l T t. trousers: P p. boots: B b. hat: Z A a.
   armor: R r. eyes: W white E colour. I ink, G gold, C cream, F flower, q glass */
const PZ={g:7,e:6,Z:6,A:6,a:6,F:6,L:5,H:5,h:5,K:5,S:4,s:4,c:4,m:4,W:9,E:9,I:9,q:9,G:7,R:3,r:3,C:2,l:2,T:2,t:2,P:1,p:1,B:0.5,b:0.5};
const PDARK={Z:'a',A:'a',L:'h',H:'h',S:'s',R:'r',l:'t',T:'t',C:'n',P:'p',B:'b'};
/* a look may need more than twelve colours. Then the shade that is missed least joins the colour nearest to it: these weights say how much each one matters. The main colour of a part, the eyes and the line around never give way */
const PKEEP={c:0.25,m:0.6,b:0.3,l:0.45,L:0.6,Z:0.6,n:0.4,B:0.7,q:3,r:0.7,g:0.6,e:1.2,C:0.8,K:0.7,h:1.5,p:0.9,t:1.8,a:1.1,s:30,G:3,F:3,R:3};
const N2=new Map(),near2=(a,b)=>{const k=a+b;let v=N2.get(k);if(v===undefined)N2.set(k,v=cDist(hexRgb(a),hexRgb(b)));return v;};
function pplPal(L,trim){const D=shadeHex,sk=L.skin,lum=q=>{const c=hexRgb(q);return c[0]*0.3+c[1]*0.59+c[2]*0.11;},ink='#2b1b36',dk=q=>lum(q)<60?0.16:0;
  const ramp=(q,a,b)=>{const d=lum(q)<62;return[D(q,d?a+0.06:a),q,D(q,b)];};
  const h=ramp(lum(L.hairC)<44?D(L.hairC,0.1):L.hairC,0.3,-0.3),t=ramp(L.shirt,0.26,-0.3),p=ramp(L.pants,0.2,-0.32),k=ramp(L.hatC,0.3,-0.32);
  const s=mixHex(sk,lum(sk)<70?'#2a1030':'#8a2f4a',lum(sk)<70?0.42:0.3);
  return{L:h[0],H:h[1],h:h[2],K:mixHex(D(L.hairC,-0.66),ink,0.35),S:sk,s,c:mixHex(sk,'#f0506a',0.42),m:lum(sk)<80?'#c9545a':mixHex(sk,'#8a1f3a',0.62),l:t[0],T:t[1],t:t[2],P:p[1],p:p[2],B:'#7a4e30',b:'#47302e',Z:k[0],A:k[1],a:k[2],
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
 bald:{bare:1}};
/* a bald head is round on top; the light sits on it */
const PBALD={d:[2,'....SSSSSS..../..SSWSSSSSss../'],s:[2,'....SSSSSS..../..SSWSSSSSSS../'],u:[2,'....SSSSSS..../..SSWSSSSsss../']};
const PHAT={
 straw:{d:[0,'....GGGGGG..../...GGGGGGGg.../...GGGGGGGg.../...AAAAAAAa.../.GGGGGGGGGGGg./GGGGGGGGGGGGgg/.gg........gg.'],s:0,u:0},
 bandana:{d:[1,'....AAAAAA..../..AAZZAAAAAA../.AZZWAAAWAAAa./.AZAAAWAAAWAa./.AAAAAAAAAAaa./.aaaaaaaaaaaa.'],s:[1,'....AAAAAA..../..AAZZAAAAAA../.AZZWAAAWAAAa./.AZAAAWAAAWAa./.AAAAAAAAAAaa./AAaaaaaaaaaa../AAa.........../.aA.........../..a...........'],u:[1,'....AAAAAA..../..AAZZAAAAAA../.AZZWAAAWAAAa./.AZAAAWAAAWAa./.AAAAAAAAAAaa./.aaaaAAAaaaaa./.....aAAa...../....AAaaAa..../....Aa..aa....']},
 cap:{d:[1,'....AAAAAA..../..AAZZAAAAAA../.AZZZAAAAAAAa./.AZZAAAAAAAAa./.AAAAAAAAAAaa./.ZZZZZZZZZZZa./.aaaaaaaaaaaa.'],s:[1,'....AAAAAA..../..AAZZAAAAAA../.AZZZAAAAAAAa./.AZZAAAAAAAAa./.AAAAAAAAAAaa./.AAAAAAAZZZZZZZ/.......aaaaaaa'],u:[1,'....AAAAAA..../..AAZZAAAAAA../.AZZZAAAAAAAa./.AZZAAAAAAAAa./.AAAAAAAAAAaa./.AAAAhhhhAaaa./.aaaaaaaaaaaa.']},
 beanie:{d:[0,'.....CCCn...../....ACCnAA..../..AAZAAaAAaA../.AZZaAAaAAaAa./.AZAaAAaAAaAa./.AAAaAAaAAaaa./.ZZZZZZZZZZZA./.aaaaaaaaaaaa.'],s:0,u:0},
 flowers:{d:[2,'..AA..CC..AA../.AAAACCCCAAAA./.AGAACGCCAAGA./.eAAeeCCeeAAe../..e..ee..ee...'],s:0,u:0},
 tiara:{d:[1,'......GG....../...G.GGGG.G.../..GG.GAAG.GG../..GGGGAAGGGG../.gg........gg.'],s:[1,'........GG..../...G..GGGG.G../..GG..GAAG.G../..GGGGGAAGGG../.gg........gg.'],u:[4,'..gggggggggg../.gg........gg.']},
 captain:{d:[0,'...CCCCCCCC.../.CCCCCCCCCCCn./CCCCCCGGCCCCnn/.CCCCGGGGCCnn./.AAAAAGGAAAAa./.IIIIIIIIIIII./..aaaaaaaaaa..'],s:[0,'...CCCCCCCC.../.CCCCCCCCCCCn./CCCCCCCCCCGCnn/.CCCCCCCCGGGn./.AAAAAAAAAGAa./.AAAAAAIIIIIIII/..........aaaa'],u:[0,'...CCCCCCCC.../.CCCCCCCCCCCn./CCCCCCCCCCCCnn/.CCCCCCCCCCnn./.AAAAAAAAAAAa./.aaaaaaaaaaaa.']}};
/* ---------- one frame. v: 'd' towards you, 's' to the right, 'u' away. Poses as before: 0 to 3 walk, 4 stands, 5 bends, 6 stretches ---------- */
function personGrid(L,pose,trim,kid,v){const w=14,hh=30,a=Array(w*hh).fill('');let U=0;
  const put=(x,y,q)=>{y+=U;if(x>=0&&x<w&&y>=0&&y<hh)a[y*w+x]=q;},B=(x,y,n,m,q)=>{for(let j=0;j<m;j++)for(let i=0;i<n;i++)put(x+i,y+j,q);},
    M=p=>{if(!p)return;p[1].split('/').forEach((r,j)=>{for(let i=0;i<r.length;i++)if(r[i]!=='.')put(i,p[0]+j,r[i]);});};
  const K=kid?5:0,up=pose===5?1:pose===1||pose===3||pose===6?-1:0,f=L.body==='f',m=L.body==='m',O=L.outfit,H=L.hair,hat=L.hat!=='none',side=v==='s',back=v==='u',st=PHAIR[H]||{};
  const long=O==='robe',skirt=O==='dress'||long,bare=O==='dress'||(O==='tank'&&f);
  /* shoulders and waist: x0 and n are the trunk, arms go left and right of it */
  const x0=side?4:f?4:3,n=side?(f?6:7):f?6:8;
  /* legs */
  const leg=(x,lift,far)=>{const y=21+K,k=8-lift-K,c=bare?(far?'s':'S'):(far?'p':'P');B(x,y,3,k-2,c);if(!far)B(x+2,y,1,k-2,bare?'s':'p');B(x,y+k-2,3,1,far?'b':'B');B(x,y+k-1,side?4:3,1,'b');};
  if(side){if(pose===0||pose===2){leg(pose?8:7,pose?1:0,pose===2);leg(pose?3:2,pose?0:1,pose===0);}else if(pose===1||pose===3){leg(4,pose===1?2:0,pose===1);leg(6,pose===1?0:2,pose===3);}else{leg(7,0,true);leg(4,0,false);}}
  else{const l=pose===0?[0,1]:pose===2?[1,0]:pose===1?[0,2]:pose===3?[2,0]:[0,0],q=f?1:0;leg(3+q,l[0],l[0]>0);leg(8-q,l[1],l[1]>0);}
  U=up+K;
  /* trunk */
  B(x0,14,n,7,'T');B(x0,14,2,3,'l');B(x0+n-2,15,2,6,'t');
  if(O==='stripes'){B(x0,14,n,7,'C');for(const y of [15,17,19])B(x0,y,n,1,'T');}
  if(O==='vest'&&!back){const c=side?x0+n-4:x0+(n>>1)-2;B(c,14,4,7,'C');B(c+(side?2:1),16,1,1,'n');B(c+(side?2:1),18,1,1,'n');}
  if(O==='overalls'){B(x0,17,n,4,'P');B(x0+1,14,1,3,'P');B(x0+n-2,14,1,3,'P');B(x0+n-2,17,2,4,'p');if(!back){B(x0+1,16,1,1,'G');B(x0+n-2,16,1,1,'G');if(!side)B(x0+(n>>1)-1,18,2,1,'p');}}
  if(O==='tank'){B(x0,14,1,2,'S');B(x0+n-1,14,1,2,'s');}
  if(!skirt&&O!=='overalls'){B(x0,20,n,1,'p');if(!back)B(side?x0+n-3:6,20,2,1,'G');}
  if(skirt){B(x0,19,n,1,'P');const e=long?27-K-up:24;for(let y=20;y<=e;y++){const o=(y>20?1:0)+(f&&y>22?1:0);B(x0-o,y,n+o*2,1,'T');B(x0-o,y,1,1,'l');B(x0+n-2+o,y,2,1,'t');}B(x0+2,21,1,e-20,'t');B(x0+n-4,22,1,e-21,'t');const o=f?2:1;B(x0-o,e,n+o*2,1,'P');}
  /* arms */
  const sl=O==='tank'||O==='vest'?0:long?5:3,c0=O==='stripes'?'C':'T',arm=(x,y,k,far,o)=>{const y1=y+k;for(let j=0;j<k;j++){const X=x+(o&&j>k-4?o:0)+(o&&j>k-2?Math.sign(o):0),q=j<sl?(far?'t':c0):(far?'s':'S');put(X,y+j,!far&&j<sl&&c0==='T'?'l':q);put(X+1,y+j,j<sl&&!far&&c0==='T'?'T':q);}};
  const sw=pose===0?1:pose===2?-1:0;
  if(side){for(let j=0;j<5;j++)put(x0+n+(sw<0&&j>2?1:0),15+j,j<sl?(c0==='C'?'n':'t'):'s');if(sw<0)put(x0+n,18,'s');for(let j=0;j<7;j++)put(x0+3,14+j,j<sl+1?(c0==='C'?'n':'t'):'t');arm(x0+1,14,7,false,sw);}
  else{const y=m?14:15;arm(x0-2,y,21-y-(sw>0?1:0),false,0);arm(x0+n,y,21-y-(sw<0?1:0),true,0);}
  if(trim){const p=side?[x0,x0+n-2]:[x0-2,x0+n-1];for(const x of p){if(side&&x!==x0)continue;B(x,14,3,2,'R');B(x+1,15,2,1,'r');B(x,14,2,1,'R');}B(x0,20,n,1,'r');if(!back)B(side?x0+n-3:6,20,2,1,'G');}
  /* neck and head */
  if(!back)B(side?6:5,14,4,1,'s');M(PH.face[v]);
  if(!back){const e=(x,o)=>{B(x,8,2,1,'I');B(o?x:x+1,9,1,2,'W');B(o?x+1:x,9,1,2,'E');};
    if(side){e(9,1);if(f)put(8,8,'I');if(m)B(9,7,2,1,'h');put(10,12,'m');put(9,12,'m');if(f||kid)put(8,11,'c');}
    else{e(4,1);e(8,0);if(f){put(3,8,'I');put(10,8,'I');}if(m){B(4,7,2,1,'h');B(8,7,2,1,'h');}B(6,12,2,1,'m');if(f||kid){put(3,11,'c');put(10,11,'c');}else put(7,11,'s');}
    if(L.extra==='freckles')for(const [x,y] of side?[[7,11],[9,11],[8,12]]:[[3,11],[5,11],[4,12],[8,11],[10,11],[9,12]])put(x,y,'s');
    if(L.extra==='beard'){M(side?[10,'....H........./....HHH.HHHH../....HHHHmmHh../....hHHHHHh.../.....hhhhh....']:[10,'..H........h../..HHHHHHHHHh../..HHHHmmHHhh../..HHHHHHHHhh../...hhhhhhhh...']);}
    if(L.extra==='stache')M(side?[11,'.......HHhHh../.......H......']:[11,'....HHhhHh..../....H....h....']);
    if(L.extra==='glasses')M(side?[8,'..IIIIIIIII.../.......IqEI.../.......IqEI.../........II....']:[8,'..IIIIIIIIII../...IqEIIEqI.../...IqE..EqI.../....II..II....']);
    if(L.extra==='patch')M(side?[6,'..IIIIIIIII.../........IIII../........IIII../........III.../.........I....']:[6,'..IIII......../......IIII..../.......IIII.../.......IIII.../........II....']);}
  /* hair, hat, small things */
  if(st.bare){M(PBALD[v]);}else if(!(st.both&&(H==='curls'||H==='afro'||H==='locs'))&&!(st.own&&!hat))M(PH.cap[v]);
  if(st.both)M(st.both[v]);if(st.hat0&&!hat)M(st.hat0[v]);
  if(hat){/* nothing of the hair stands out above a hat */if(L.hat!=='flowers'&&L.hat!=='tiara')for(let y=0;y<4;y++)B(0,y,w,1,'');const q=PHAT[L.hat];M(q[v]||q.d);}
  if(L.extra==='earring'){if(side)B(6,11,1,2,'G');else{B(1,11,1,2,'G');B(12,11,1,2,'G');}}
  if(L.extra==='bloom')M(back?[4,'..........F.../.........FGF../..........F...']:[4,'..F.........../.FGF........../..F...........']);
  return joinParts(a,w,hh,pplPal(L,trim));}
function joinParts(a,w,hh,P0){const o=a.slice();
  /* what lies above throws shade on what lies below */
  for(let y=1;y<hh;y++)for(let x=0;x<w;x++){const q=o[y*w+x],u=o[(y-1)*w+x];if(!q||!u||!PDARK[q])continue;if(PZ[u]>PZ[q]&&PZ[u]<9&&u!=='G')a[y*w+x]=PDARK[q];}
  /* two parts of nearly the same colour get a line between them, in the dark of the upper one */
  const b=a.slice(),ln={L:'K',H:'K',h:'K',Z:'a',A:'a',S:'s',T:'t',l:'t',t:'I'};
  for(let y=0;y<hh;y++)for(let x=0;x<w;x++){const q=b[y*w+x];if(!q||!ln[q])continue;for(const [i,j] of [[0,1],[1,0],[-1,0]]){const z=x+i<0||x+i>=w||y+j>=hh?'':b[(y+j)*w+x+i];if(!z||!PZ[z]||PZ[z]>=PZ[q]||PZ[z]>8)continue;if(near2(P0[q],P0[z])<4200){a[y*w+x]=ln[q];break;}}}
  return a;}
/* the colours of one look, settled once for all views and steps, so nothing changes colour while walking. At most twelve */
const PPAL=new Map();
function lookPal(L,trim,kid){const id=JSON.stringify([L,trim,!!kid]);let P0=PPAL.get(id);if(P0)return P0;P0=pplPal(L,trim);const num={I:200,K:40};for(const v of ['d','s','u'])for(let p=0;p<7;p++)for(const q of personGrid(L,p,trim,kid,v))if(q)num[q]=(num[q]||0)+1;
  const has=Object.keys(num),own=(c,d)=>has.some(q=>P0[q]===c&&has.some(r=>P0[r]===d&&PZ[q]===PZ[r]&&PZ[q]<9)),cnt=()=>{const m=new Map();for(const q of has)m.set(P0[q],(m.get(P0[q])||0)+num[q]);return m;};
  for(let m=cnt();m.size>MAXC;m=cnt()){const fix=new Set(has.filter(q=>!PKEEP[q]).map(q=>P0[q]));let v=1e18,from='',to='';
    for(const q of has){const c=P0[q],n=m.get(c);if(!PKEEP[q]||fix.has(c))continue;for(const d of m.keys()){if(d===c)continue;const z=near2(c,d)*PKEEP[q]*Math.sqrt(n)*(own(c,d)?1:d===P0.I?1.5:4+hueGap(hueOf(...hexRgb(c)),hueOf(...hexRgb(d)))/8);if(z<v){v=z;from=c;to=d;}}}
    if(!from)break;for(const q in P0)if(P0[q]===from)P0[q]=to;}
  /* a face keeps its mouth: the present colour that comes closest */
  if(P0.m===P0.S){const w=pplPal(L,trim).m,H0=hueOf(...hexRgb(w));let v=1e18;for(const c of cnt().keys()){if(c===P0.S||c===P0.W||hueGap(hueOf(...hexRgb(c)),H0)>45)continue;const z=near2(c,w);if(z<v){v=z;P0.m=c;}}}
  if(PPAL.size>300)PPAL.clear();PPAL.set(id,P0);return P0;}
/* ---------- one finished frame, with the line around it: dark hair colour around hair, ink around the rest ---------- */
function personFrame(L,pose,trim,kid,v){const w=14,hh=30,a=personGrid(L,pose,trim,kid,v),P0=lookPal(L,trim,kid),at=(x,y)=>x<0||y<0||x>=w||y>=hh?'':a[y*w+x];
  const c=makeCanvas(w+2,hh+2),g=c.getContext('2d');
  for(let y=-1;y<=hh;y++)for(let x=-1;x<=w;x++){let q=at(x,y);if(q)q=P0[a[y*w+x]];else{const n=at(x,y+1)||at(x+1,y)||at(x-1,y)||at(x,y-1);if(!n)continue;q=PZ[n]===5?P0.K:P0.I;}g.fillStyle=q;g.fillRect(x+1,y+1,1,1);}
  return c;}
function heroFrame(L,pose,trim,kid){return personFrame(L,pose,trim,kid,'s');}
function heroFrameV(L,pose,trim,kid,back){return personFrame(L,pose,trim,kid,back?'u':'d');}
