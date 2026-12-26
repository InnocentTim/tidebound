/* ================= PET: one animal that walks with you, wears hats, and lies where you want to sleep =================
   S.pal={k kind, v colour, n name, h hat, hats bought, f friendship 0-100, d day it was last stroked, fd day of the last treat, stay}. It is never in the way: it has no body to bump into. */
/* one letter is one pixel. K outline, B fur, b shade, L light, W belly, E eye, N nose, X mark. Side looks right */
const PALS={
  cat:{n:'Cat',e:'🐱',say:['Mrrp?','Prrrr...','Miau!'],like:'fish',likes:'fish',cols:[['Orange',{K:'#4a2413',B:'#e8893a',b:'#b85c26',L:'#ffb765',W:'#fff0d8',E:'#2c5a3a',N:'#e0607a'}],['Grey',{K:'#2a2c3f',B:'#8a90a8',b:'#636884',L:'#b7bdcf',W:'#eef0f4',E:'#d9a520',N:'#e07a8e'}],['Night',{K:'#14121f',B:'#3f3b55',b:'#2a273d',L:'#5f5a7c',W:'#5f5a7c',E:'#ffe066',N:'#a8607a'}],['Cream',{K:'#5a4232',B:'#f2dcb8',b:'#cda97c',L:'#fff3dc',W:'#fffaf0',E:'#3a78b8',N:'#e58a96'}]],
    side:['..........K..K..','.........KLKKLK.','.K.......KLBBBK.','KBK......KBBEBK.','KBK......KBBBBNK','.KBKKKKKKBBWWWK.','.KBLLLLLBBBWKK..','..KLBBBBBBBWK...','..KBBBBBBBWWK...'],sl:[['..KBbKKKKBbK....','..KBK...KKBK....','..KK.....KKK....'],['..KKBbKKBbKK....','...KBK.KBK......','...KKK.KKK......']],sh:[12,1],
    front:['.K......K.','KLK....KLK','KNLKKKKBNK','KLBBBBBBbK','KLEBBBBEbK','KBBWNNWBbK','.KBWWWWbK.','..KKKKKK..','.KLWWWWbK.','.KBWWWWbK.'],fl:[['.KBKKKKbK.','.KK....KK.'],['.KBKKKKKK.','.KK.......']],fh:[5,1],
    back:['.K......K.','KLK....KbK','KBLKKKKBbK','KLBBBBBBbK','KLBBBBBBbK','KBBBBBBBbK','.KBBBBBbK.','..KKBBKK..','.KLBKKBbK.','.KBBKBKbK.'],bh:[5,1],
    nap:['..............','...KKKKKKK....','.KKLLLLBBBKK..','KLBKKBBBBBBbK.','KLLLKLLBBBBBbK','KEELLKBBKKBBbK','KBWNBKKKBBbbbK','.KKKKKBBBbbKK.','.....KKKKKK...'],nh:[3,3]},
  dog:{n:'Dog',e:'🐶',say:['Woof!','Wuf wuf!','*wags tail*'],like:'animal',likes:'eggs, milk and cheese',cols:[['Brown',{K:'#3a2118',B:'#b5733c',b:'#824a28',L:'#d99a5b',W:'#fbe6c8',E:'#2a1712',N:'#2f1b1b',X:'#6d3c22'}],['Golden',{K:'#54341a',B:'#ecb75c',b:'#c0853a',L:'#ffdb8f',W:'#fff3d8',E:'#2a1712',N:'#3a221c',X:'#c98a3c'}],['Spotted',{K:'#2b2a38',B:'#ece6dc',b:'#bdb4b0',L:'#fffaf2',W:'#fffaf2',E:'#241d2a',N:'#2b2230',X:'#4b465c'}],['Grey',{K:'#23293a',B:'#7e8aa0',b:'#5a647c',L:'#a9b3c4',W:'#edf0f3',E:'#2f6fb0',N:'#22202e',X:'#4d566e'}]],
    side:['.........KKKK...','........KXLBBK..','.K......KXBBEK..','KBK.....KXBBBKKK','KBK.....KXBBWWNK','.KBKKKKKKKBWWWK.','.KBLLLLLBBBKKK..','..KLBBBBBBWWK...','..KBBBBBBWWK....'],sl:[['..KBbKKKKBbK....','..KBK...KKBK....','..KK.....KKK....'],['..KKBbKKBbKK....','...KBK.KBK......','...KKK.KKK......']],sh:[11,0],
    front:['..KKKKKK..','.KLBBBBbK.','KXKBBBBKXK','KXEBWWBEXK','KXBBWWBbXK','KXKWNNWKXK','.KKWWWWKK.','..KKKKKK..','.KLWWWWbK.','.KBWWWWbK.'],fl:[['.KBKKKKbK.','.KK....KK.'],['.KBKKKKKK.','.KK.......']],fh:[5,0],
    back:['..KKKKKK..','.KLBBBBbK.','KXKBBBBKXK','KXBBBBBbXK','KXBBBBBbXK','KXKBBBBKXK','.KBBBBBbK.','..KKBBKK..','.KLBKKBbK.','.KBBKBKbK.'],bh:[5,0],
    nap:['..............','...KKKKKKK....','.KKLLLLBBBKK..','KXXBBBBBBBBbK.','KXXBLLLBBBBBbK','KXKKBWKBKKBBbK','KBBBWNKKBBbbbK','.KKKKKBBBbbKK.','.....KKKKKK...'],nh:[4,3]},
  iguana:{n:'Iguana',e:'🦎',say:['*blinks slowly*','Tssk.','*bobs its head*'],like:'crop',likes:'crops and fruit',cols:[['Green',{K:'#173a26',B:'#5fb24a',b:'#3a8240',L:'#97d866',W:'#dff0a8',E:'#2a1712',N:'#ef8f3c',X:'#ef8f3c'}],['Sea blue',{K:'#14304a',B:'#4a9fc9',b:'#2f6f9e',L:'#85d0e6',W:'#d5f1ee',E:'#1c1430',N:'#ffd166',X:'#ffd166'}],['Red',{K:'#4a1a1c',B:'#cf5a3e',b:'#96352f',L:'#f08c5c',W:'#ffdcae',E:'#2a1217',N:'#ffc857',X:'#ffc857'}],['Stone',{K:'#2c2f33',B:'#8d9488',b:'#656c66',L:'#b9c0ac',W:'#e6e6cc',E:'#2a2018',N:'#c96a4a',X:'#c96a4a'}]],
    side:['................','..........KKKK..','....X.X.XKLLBBK.','...XKXKXKLBBEBBK','..XKKKKKKLBBBBBK','.KKLLLLLBBBWWWK.','KBLBBBBBBBWNKK..','KBBBWWWWWBKNK...','KBKKKKKKKKKK....'],sl:[['KBK.KBbK.KBbK...','.KBKKKK..KKK....','..KK............'],['KBK..KBbKBbK....','.KBK.KKK.KKK....','..KK............']],sh:[12,1],
    front:['..........','..KKXXKK..','.KLLXXBBK.','KLEBXXBEbK','KLBBBBBBbK','.KWWWWWWK.','..KNWWNK..','.KKLNNbKK.','KBKLWWbKBK','KKKLWWbKKK'],fl:[['.KBKKKKbK.','.KK....KK.'],['.KBKKKKKK.','.KK.......']],fh:[5,1],
    back:['..........','..KKXXKK..','.KLLXXBBK.','KLBBXXBBbK','KLBBXXBBbK','.KBBXXBbK.','..KBXXbK..','.KKLXXbKK.','KBKLXXbKBK','KKKLBBbKKK'],bh:[5,1],
    nap:['..............','..............','....X.X.X.....','...XKXKXKXK...','.KKKLLLLLLLKK.','KLLBBBBBBBBBbK','KKKBBBWWKKBBbK','KBBBWWKKBBbbbK','.KKKKKKKKKKKK.'],nh:[3,4]},
  bird:{n:'Trupial',e:'🐦',say:['Tru-pi-al!','Fiu fiu!','*tilts its head*'],like:'seed',likes:'seeds',fly:1,cols:[['Orange',{K:'#241a2c',B:'#f59a2e',b:'#cf6a24',L:'#ffc65c',W:'#ffe3a0',E:'#fff3c8',N:'#7f8aa6',X:'#3a3050'}],['Yellow',{K:'#2b2433',B:'#f2cf3a',b:'#c9992a',L:'#ffec86',W:'#fff6c4',E:'#fff3c8',N:'#7f8aa6',X:'#3f3850'}],['Blue',{K:'#15233f',B:'#3f8fd6',b:'#2a64a8',L:'#7cc4ef',W:'#d6effa',E:'#fff3c8',N:'#e0a03c',X:'#25406e'}],['Pink',{K:'#4a1c38',B:'#ee6f9c',b:'#b8437a',L:'#ffa6bf',W:'#ffe0e4',E:'#fff3c8',N:'#e8b04a',X:'#7c2c5c'}]],
    side:['................','................','.......KKKK.....','......KXXXXK....','......KXXEXKK...','......KXXXXNNK..','..KKKKKXXBBKK...','.KXXXWWLBBBK....','KXXXXXXBBBbK....'],sl:[['.KKKKKBBBbK.....','.....KKKKK......','......K..K......'],['.KKKKKBBBbK.....','.....KKKKK......','.....K...K......']],sh:[8,2],
    front:['..........','..........','...KKKK...','..KXXXXK..','..KEXXEK..','..KXNNXK..','.KKXNNXKK.','KXKBBBBKXK','KXLBWWBbXK','KXKBWWBKXK'],fl:[['..KKBBKK..','...K..K...'],['..KKBBKK..','...K......']],fh:[5,2],
    back:['..........','..........','...KKKK...','..KXXXXK..','..KXXXXK..','..KXXXXK..','.KKBBBBKK.','KXKBBBBKXK','KXWXBBXWXK','KXKXXXXKXK'],bh:[5,2],
    nap:['..............','..............','....KKKK......','...KXXXXKK....','..KXXKXXBBKK..','.KNNXXBBWXXXK.','.KKLBBBXXXXXXK','..KLBBBbXXXKK.','...KKKKKKKK...'],nh:[5,2]}
};
/* the hats: a small drawing whose lowest row sits on the head. C and c are its colour */
const PALHATS={none:{n:'No hat',g:0},
  bow:{n:'Bow',g:0,p:{R:'#e2475a',r:'#a32c48',K:'#4a1428'},m:['RR.RR','RrKrR','RR.RR']},
  flower:{n:'Flower',g:0,p:{P:'#ff9ac0',p:'#d9608f',Y:'#ffd94a'},m:['.PP.','PYYP','pYYp','.pp.']},
  straw:{n:'Straw hat',g:200,p:{S:'#f0cf7a',s:'#c89a48',R:'#cf4a3c',K:'#6a4a22'},m:['..KKKK..','.KSSSsK.','.KRRRRK.','KSSSSSsK','.KKKKKK.']},
  party:{n:'Party hat',g:300,p:{B:'#4a9fd9',Y:'#ffd94a',K:'#233a66',W:'#fff3d8'},m:['...W...','...K...','..KBK..','..KYK..','.KBBBK.','.KYYYK.']},
  beanie:{n:'Beanie',g:300,p:{G:'#4fae7a',g:'#2f7a58',W:'#fff3d8',K:'#1c3f36'},m:['..WW..','.KGGK.','KGGGgK','KWWWWK']},
  chef:{n:'Chef hat',g:450,p:{W:'#fffaf0',w:'#d3cbd0',K:'#6a5f72'},m:['.KKKKK.','KWWWWwK','KWWWWwK','.KWWwK.','.KwwwK.']},
  pirate:{n:'Pirate hat',g:700,p:{D:'#3a3350',d:'#272138',W:'#fff3d8',Y:'#e0b040'},m:['..DDDD..','.DDWWDd.','DDDWWDdd','YYYYYYYY']},
  witch:{n:'Witch hat',g:900,p:{V:'#6b4bb0',v:'#472f80',K:'#261a48',Y:'#ffd94a'},m:['...KK..','..KVK..','..KVvK.','.KVVvK.','.KYYYK.','KVVVVvK']},
  crown:{n:'Crown',g:1500,p:{Y:'#ffd94a',y:'#d09a2c',R:'#e2475a',K:'#6a4412'},m:['K.K.K','YKYKY','YYRYY','yyyyy'],ok:()=>(S.mem.warden||{}).wins>0,ul:'Beat the Grotto Warden first'},
  santa:{n:'Christmas hat',g:400,p:{R:'#d62839',r:'#971c30',W:'#fff3d8',K:'#4a1428'},m:['..KKK...','.KRRRKWW','KRRRRrWW','KRRRRrK.','WWWWWWW.']}};
const PALLIST=Object.keys(PALS),HATLIST=Object.keys(PALHATS);
const hatOk=(p,h)=>h==='none'||PALHATS[h].g===0||(p.hats||[]).includes(h);
function fixPal(s){const p=s.pal;if(!p||typeof p!=='object'||!PALS[p.k]){delete s.pal;return;}const N=(v,m)=>clamp(Math.floor(+v)||0,0,m);s.pal={k:p.k,v:N(p.v,PALS[p.k].cols.length-1),n:cleanName(p.n)||PALS[p.k].n,h:PALHATS[p.h]?p.h:'none',hats:(Array.isArray(p.hats)?p.hats:[]).filter(h=>PALHATS[h]),f:N(p.f,100),d:N(p.d,1e6),fd:N(p.fd,1e6),...(p.stay?{stay:1}:{})};if(!hatOk(s.pal,s.pal.h))s.pal.h='none';}
/* ---------- pictures ---------- */
const PALC={};
/* view: side, front, back, nap. f: which legs. The canvas leaves room for a hat */
function palArt(k,v,h,view,f){const key=[k,v,h,view,f].join();if(PALC[key])return PALC[key];const A=PALS[k],pal=A.cols[v][1],rows=view==='nap'?A.nap:[...A[view],...(view==='side'?A.sl:A.fl)[f?1:0]],w=rows[0].length,up=6,c=makeCanvas(w+2,rows.length+up),g=c.getContext('2d');
  const put=(rows,pal,x0,y0)=>rows.forEach((r,y)=>[...r].forEach((q,x)=>{if(pal[q]){g.fillStyle=pal[q];g.fillRect(x0+x,y0+y,1,1);}}));put(rows,pal,1,up);
  const H=PALHATS[h];if(H&&H.m){const [hx,hy]=A[{side:'sh',front:'fh',back:'bh',nap:'nh'}[view]],hw=H.m[0].length;put(H.m,H.p,Math.max(0,Math.min(w+2-hw,1+Math.round(hx-hw/2))),Math.max(0,up+hy-H.m.length+2));}
  return PALC[key]=c;}
const PALF={};function palFlip(c,key){return PALF[key]||(PALF[key]=(()=>{const o=makeCanvas(c.width,c.height),g=o.getContext('2d');g.translate(c.width,0);g.scale(-1,1);g.drawImage(c,0,0);return o;})());}
const PALU={};function palUrl(k,v,h,view){const key=[k,v,h,view].join();if(PALU[key])return PALU[key];const a=palArt(k,v,h,view||'front',0),c=document.createElement('canvas');c.width=a.width;c.height=a.height;c.getContext('2d').drawImage(a,0,0);return PALU[key]=c.toDataURL();}
const palImg=(p,view,z)=>{const a=palArt(p.k,p.v,p.h,view||'front',0),n=picSize(1,z||3,1);return`<img class="palp" alt="" src="${palUrl(p.k,p.v,p.h,view||'front')}" style="width:${a.width*n}px;height:${a.height*n}px">`;};
/* ---------- walking behind somebody ---------- */
/* st: {x,y,tr trail of the one it follows, mode} */
const PALME={x:0,y:0,tr:[],on:0,t:0,sc:''};
function palFollow(st,q,dt,sc,spd){const far=Math.hypot(q.x-st.x,q.y-st.y);if(!st.on||st.sc!==sc||far>560){st.on=1;st.sc=sc;st.x=q.x-(q.fx||0)*34;st.y=q.y-(q.fy||0)*22+2;if(HM&&sc==='island'&&!dry(st.x,st.y)){st.x=q.x;st.y=q.y;}st.tr=[];st.t=0;st.mv=0;return;}
  const l=st.tr,e=l[l.length-1];if(!e||Math.hypot(e[0]-q.x,e[1]-q.y)>7)l.push([q.x,q.y]);let len=0,p=[q.x,q.y];for(let i=l.length-1;i>=0;i--){len+=Math.hypot(l[i][0]-p[0],l[i][1]-p[1]);p=l[i];}
  st.mv=0;let go=Math.min(1,dt*20)&&spd*dt*(len>130?1.5:len>84?1.12:0.95);if(len>58)while(l.length&&go>0){const [x,y]=l[0],d=Math.hypot(x-st.x,y-st.y);if(d<0.5){l.shift();continue;}const s=Math.min(d,go);st.fx=(x-st.x)/d;st.fy=(y-st.y)/d;st.x+=st.fx*s;st.y+=st.fy*s;go-=s;st.mv=1;if(s<d)break;l.shift();}
  st.t=st.mv?0:st.t+dt;if(l.length>140)l.splice(0,l.length-140);}
/* the bed it likes best: yours, late in the evening, on some days */
const palLazy=()=>S.pal&&S.min>=1200&&rand(S.day*977+41)()<0.45;
function palBed(){if(HM!==S)return null;if(scene==='house'){const p=S.placed.find(p=>p.t==='bed');if(!p)return null;const r=furnRect(p);return{x:r.x+r.w/2,y:r.y+r.h+16};}if(!VIN)return null;const o=HM.deco.find(o=>DECO[o.t].sleep&&inTile(o.x,o.y));if(!o)return null;const d=dd(o);return{x:(o.x+d.w/2)*T,y:(o.y+d.h)*T+14};}
const palHere=()=>!!S.pal&&(scene==='island'||scene==='house')&&!(S.pal.stay&&(HM!==S||away()));
function palTick(dt){const q=S.pal,st=PALME;if(!q||!started){strayTick();return;}if(!palHere()){st.on=0;return;}
  if(q.stay){const b=scene==='house'?{x:room().door.x-46,y:room().door.y-26}:homeDoors()[0]?{x:homeDoors()[0].x+34,y:homeDoors()[0].y+8}:spawnPoint();if(!st.on||st.sc!=='stay'+scene){Object.assign(st,{on:1,sc:'stay'+scene,x:b.x,y:b.y,tr:[],fx:0,fy:1});}st.mv=0;st.t+=dt;st.nap=st.t>8;return;}
  const bed=palLazy()&&st.up!==S.day?palBed():null;if(bed){if(st.sc!=='bed'){Object.assign(st,{on:1,sc:'bed',x:bed.x,y:bed.y,tr:[],t:0,mv:0,fx:0,fy:1});}st.nap=1;if(Math.hypot(P.x-st.x,P.y-st.y)<30&&!st.say){st.say=1;popText(st.x,st.y-34,PALS[q.k].say[0],'#fff3d6');if(q.k==='cat'||q.k==='dog')SFX.click();toast(`${q.n} lies in front of your bed. You step around.`);}return;}
  st.say=0;palFollow(st,P,dt,scene,200);st.nap=st.t>14;}
function palEnts(ents){if(EYE===2)return;if(S.pal&&palHere()&&PALME.on&&inSpot(PALME.x,PALME.y))ents.push({y:PALME.y-1,d:()=>palDraw(S.pal,PALME,1)});if(strayOn()){const s=strayAt();if(inSpot(s.x,s.y))ents.push({y:s.y,d:()=>{palDraw({k:'cat',v:0,h:'none'},{x:s.x,y:s.y,t:4,fx:0,fy:1});label('❔',s.x,s.y-46+Math.sin(time*3)*3,18);}});}
  if(CO.room)for(const o of CO.peers.values())if(o.pal&&o.ps&&o.ps.on&&o.spr&&coSame(o)&&inSpot(o.ps.x,o.ps.y))ents.push({y:o.ps.y-1,d:()=>palDraw(o.pal,o.ps)});}
function palDraw(p,st){const fx=st.fx||0,fy=st.fy===undefined?1:st.fy,nap=st.nap&&!st.mv,fly=PALS[p.k].fly&&st.mv,view=nap?'nap':!st.mv&&st.t>2.2?'front':Math.abs(fx)>=Math.abs(fy)*0.8?'side':fy<0?'back':'front',f=st.mv?beat(2,8):0;let img=palArt(p.k,p.v,p.h,view,f);if(view==='side'&&fx<0)img=palFlip(img,[p.k,p.v,p.h,view,f].join());else if(view==='front'&&st.mv&&f===0&&beat(4,8)>1)img=palFlip(img,[p.k,p.v,p.h,view,1].join());
  const up=fly?14+Math.round(Math.sin(time*9)*1.5)*PS:nap?0:!st.mv&&beat(2,1.4)?0:st.mv?beat(2,8)*PS:0;shadow(st.x,st.y+2,fly?8:11,4);putSpr(img,st.x,st.y+4-up);if(nap&&beat(5,1)<3)label('💤',st.x+16,st.y-24-beat(3,1)*3,11);if(st.lv>time)label('❤️',st.x,st.y-40-(1-(st.lv-time))*10,16);}
/* friends see it too */
const palCode=()=>S.pal&&!S.pal.stay?[PALLIST.indexOf(S.pal.k),S.pal.v,HATLIST.indexOf(S.pal.h)]:0;
function palParse(q){if(!Array.isArray(q))return null;const k=PALLIST[Math.round(num(q[0],0,99,99))];return k?{k,v:Math.round(num(q[1],0,PALS[k].cols.length-1,0)),h:HATLIST[Math.round(num(q[2],0,99,0))]||'none'}:null;}
function palPeers(dt){for(const o of CO.peers.values())if(o.pal&&(o.sc==='island'||o.sc==='house')){o.ps=o.ps||{x:0,y:0,tr:[],on:0,t:0,sc:''};palFollow(o.ps,o,dt,o.sc+o.at,190);o.ps.nap=o.ps.t>14;}}
/* ---------- the stray at the pier, until you have a pet ---------- */
const strayAt=()=>({x:island.pier.x+30,y:island.pier.y-26}),strayOn=()=>started&&!S.pal&&!INTRO&&HM===S&&scene==='island'&&!VIN&&S.day>=2&&!buildMode;
function strayTick(){if(strayOn()&&!S.strayT){S.strayT=1;logIt('🐾','Somebody small is waiting at the pier.');if(!bossUp())toast('🐾 Somebody small is waiting at the pier.');}}
/* stroking: once a day, when both of you stand still and nothing else is to do */
function palAct(){if(strayOn()){const s=strayAt();if(dist(P,s)<44)return{l:'Say hello',x:s.x,y:s.y-40,f:openPal};}const q=S.pal;if(!q||!palHere()||!PALME.on||P.moving||q.d===S.day||dist(P,PALME)>64)return null;return{l:`Pet ${q.n}`,x:PALME.x,y:PALME.y-38,f:palPet};}
const palHearts=p=>Math.min(5,Math.floor(p.f/20)),palRow=p=>'❤️'.repeat(palHearts(p))+'🤍'.repeat(5-palHearts(p));
function palLove(n){const p=S.pal,h=palHearts(p);p.f=Math.min(100,p.f+n);PALME.lv=time+1;if(palHearts(p)>h){SFX.level();toast(`${p.n} likes you more: ${palHearts(p)} of 5 hearts.${palHearts(p)===3?' From now on it brings you something some mornings.':''}`);}}
function palPet(){const p=S.pal;if(p.d===S.day)return;p.d=S.day;SFX.click();palLove(4);PALME.t=3;PALME.nap=0;PALME.up=S.day;popText(PALME.x,PALME.y-36,pick(PALS[p.k].say),'#fff3d6');emit(PALME.x,PALME.y-20,6,['#ff8fab','#ffd6e0'],60,0.7,3,-60);save();}
/* the cheapest thing it likes, from the bag only and never what is locked */
const palTreat=()=>{const g=PALS[S.pal.k].like;return Object.keys(S.inv).filter(id=>S.inv[id]>0&&!S.lock[id]&&grpOf(id)===g).sort((a,b)=>((itemOf(a)||{}).sell||0)-((itemOf(b)||{}).sell||0))[0]||null;};
function palFeed(){const p=S.pal,id=palTreat();if(!id||p.fd===S.day)return;add(id,-1);p.fd=S.day;SFX.eat?SFX.eat():SFX.click();palLove(6);save();}
/* a find in the morning */
const PALGIFT=[['fiber',3],['wood',4],['acorn',1],['shell',2],['clay',2],['sandb',2],['resin',1],['coal',2],['geode',1]];
function palDawn(){const p=S.pal;if(!p)return;PALME.up=0;if(palHearts(p)<3||Math.random()>(palHearts(p)>4?0.5:0.35))return;const [id,n]=pick(PALGIFT);add(id,n);logIt('🐾',`${p.n} brought you ${n} ${ITEMS[id].n}.`);setTimeout(()=>toast(`🐾 ${p.n} brought you ${ITEMS[id].e} ${n} ${ITEMS[id].n}.`),5200);}
/* ---------- the panel ---------- */
let PNEW=null;
function openPal(){openPanel('Pet',b=>{const p=S.pal;if(!p){if(S.day<2){note(b,'A small animal comes to the pier on your second day. Then it can live with you.');return;}
    if(!PNEW)PNEW={k:'cat',v:0,h:'none',n:'Dushi'};note(b,'It wants to stay with you. What is it?');const g=el('div','palg');for(const k of PALLIST){const c=el('button','palc'+(PNEW.k===k?' on':''),palImg({k,v:PNEW.k===k?PNEW.v:0,h:'none'},'front',3)+`<b>${PALS[k].n}</b>`);c.onclick=()=>{PNEW.k=k;PNEW.v=0;SFX.click();refresh();};g.appendChild(c);}b.appendChild(g);palCols(b,PNEW);
    const r=el('div','actions'),i=palName(PNEW,()=>{}),y=el('button','btn big','🐾 Take it home');y.onclick=()=>{S.pal={k:PNEW.k,v:PNEW.v,n:cleanName(i.value)||PALS[PNEW.k].n,h:'none',hats:[],f:10,d:0,fd:0};PNEW=null;fixPal(S);SFX.win();logIt('🐾',`${S.pal.n} lives with you now.`);save();closePanel();showBanner('A NEW FRIEND',`${S.pal.n} walks with you now`,'#ffd166');};r.append(i);b.appendChild(r);const r2=el('div','actions');r2.appendChild(y);b.appendChild(r2);note(b,'It costs nothing, follows you on every island and into the house, and waits at home while you are in the Grotto. You can change everything later.');return;}
  const t=palTreat(),L=PALS[p.k];note(b,`<div class="npc"><span class="av pal">${palImg(p,'front',4)}</span><div><b>${esc(p.n)}</b> · ${L.n}<br><span class="hearts">${palRow(p)}</span><br><i>${pick(L.say)}</i></div></div>`);
  row(b,{icon:'✋',title:'Stroke',sub:p.d===S.day?'Done for today':'Once a day makes it happy',btns:[{l:'Stroke',off:p.d===S.day||!palHere(),f:()=>{palPet();refresh();}}]});row(b,{icon:t?itemOf(t).e:'🍽️',title:'Give a treat',sub:p.fd===S.day?'It had one today':`It loves ${L.likes}.${t?` You would give 1 ${itemOf(t).n}.`:' There is none in your bag.'}`,btns:[{l:'Give',off:!t||p.fd===S.day,f:()=>{palFeed();refresh();}}]});
  row(b,{icon:p.stay?'🏠':'👣',title:p.stay?'Waits at home':'Walks with you',sub:'It never goes into the Grotto.',btns:[{l:p.stay?'Come along':'Stay home',cls:'ghost',f:()=>{if(p.stay)delete p.stay;else p.stay=1;PALME.on=0;SFX.click();save();refresh();}}]});
  b.appendChild(el('div','sh','Hats'));const g=el('div','palg');for(const h of HATLIST){const H=PALHATS[h],own=hatOk(p,h),lock=H.ok&&!H.ok(),c=el('button','palc'+(p.h===h?' on':'')+(own?'':' buy'),palImg({k:p.k,v:p.v,h},'front',3)+`<b>${H.n}</b><small>${own?'':lock?'🔒 '+H.ul:`💰 ${H.g}g`}</small>`);c.onclick=()=>{if(!own){if(lock){toast(H.ul+'.');return;}if(S.gold<H.g){toast(`That hat costs ${H.g}g. You have ${S.gold}g.`);return;}if(!c.sure){c.sure=1;c.classList.add('on');c.querySelector('small').textContent='Tap again to buy';setTimeout(()=>{c.sure=0;},3000);SFX.click();return;}S.gold-=H.g;p.hats.push(h);SFX.buy();}else SFX.click();p.h=h;save();refresh();};g.appendChild(c);}b.appendChild(g);
  b.appendChild(el('div','sh','Name and looks'));const r=el('div','actions'),i=palName(p,()=>{p.n=cleanName(i.value)||p.n;save();});r.appendChild(i);b.appendChild(r);const k=el('div','tabs subs');for(const q of PALLIST){const c=el('button','chip'+(p.k===q?' on':''),PALS[q].n);c.onclick=()=>{p.k=q;p.v=0;SFX.click();save();refresh();};k.appendChild(c);}b.appendChild(k);palCols(b,p);},openPal);}
function palName(p,f){const i=el('input','name');i.maxLength=14;i.value=p.n;i.setAttribute('aria-label','Name of your pet');i.onkeydown=e=>{e.stopPropagation();if(e.key==='Enter')i.blur();};i.oninput=()=>{if(p===PNEW)p.n=i.value;};i.onchange=f;return i;}
function palCols(b,p){const r=el('div','tabs subs');PALS[p.k].cols.forEach((c,v)=>{const q=el('button','chip'+(p.v===v?' on':''),`<i class="pdot" style="background:${c[1].B}"></i>${c[0]}`);q.onclick=()=>{p.v=v;SFX.click();if(p===S.pal)save();refresh();};r.appendChild(q);});b.appendChild(r);}
