'use strict';
/* ================= CORE: canvas, helpers, storage, sound, sprites ================= */
const cv=document.getElementById('c'),MAINCX=cv.getContext('2d');let cx=MAINCX;
const PS=2.5,pix=document.createElement('canvas'),pcx=pix.getContext('2d');
const light=document.createElement('canvas'),lx=light.getContext('2d');
let W=0,H=0,DPR=1;
/* the screen is drawn at its real sharpness, and one pixel of the game is exactly 2, 4 or 8 of its dots (1 only for the view from the sky) */
let PN=2,PX=2;
function resize(){DPR=Math.min(window.devicePixelRatio||1,3);W=innerWidth;H=innerHeight;cv.width=Math.round(W*DPR);cv.height=Math.round(H*DPR);cv.style.width=cv.width/DPR+'px';cv.style.height=cv.height/DPR+'px';{const q=document.documentElement.style;q.setProperty('--ic',picSize(16,18,1)+'px');q.setProperty('--is',picSize(16,11,1)+'px');q.setProperty('--ib',picSize(16,38)+'px');}light.width=Math.ceil(W/4);light.height=Math.ceil(H/4);pixSize(PN);}
function pixSize(n){PN=n;PX=n/DPR;const w=Math.ceil(cv.width/n)+1,h=Math.ceil(cv.height/n)+1;if(pix.width!==w||pix.height!==h){pix.width=w;pix.height=h;}}
/* the enlargement that comes closest to the size asked for */
function sizeFor(z,all){const want=z*PS*DPR,L=all?[1,2,3,4,5,6,8,10,12]:[2,3,4,5,6,8,10,12];let b=L[0];for(const n of L)if(Math.abs(Math.log(n/want))<Math.abs(Math.log(b/want)))b=n;return b;}
/* how large a picture of n pixels is shown in a panel or a line of text: whole steps only, whichever comes nearest to the wanted size */
const picSize=(n,want,all)=>{let b=0,v=1e9;const d=window.devicePixelRatio||1;for(const k of all?[1,2,4,8]:[2,4,8]){const e=Math.abs(Math.log(n*k/d/want));if(e<v){v=e;b=k;}}return n*b/d;};
const homeSize=()=>sizeFor(clamp(Math.min(W,H)/335,1.25,2.0));
function setZoom(n){pixSize(n);zoom=PX/PS;}
addEventListener('resize',resize);resize();

const T=40;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const lerp=(a,b,t)=>a+(b-a)*t;
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const angDiff=(a,b)=>{let d=a-b;while(d>Math.PI)d-=Math.PI*2;while(d<-Math.PI)d+=Math.PI*2;return d;};
const cap=s=>s.charAt(0).toUpperCase()+s.slice(1);
const pick=a=>a[Math.floor(Math.random()*a.length)];
const rnd=(a,b)=>a+Math.random()*(b-a);
function rand(seed){let s=seed%2147483647;if(s<=0)s+=2147483646;return()=>{s=(s*16807)%2147483647;return(s-1)/2147483646;};}
function makeCanvas(w,h){const c=document.createElement('canvas');c.width=Math.max(1,Math.ceil(w));c.height=Math.max(1,Math.ceil(h));return c;}
function rrg(g,x,y,w,h,r){g.beginPath();if(g.roundRect)g.roundRect(x,y,w,h,r);else g.rect(x,y,w,h);}
function ordinal(n){const s=['th','st','nd','rd'],v=n%100;return n+(s[(v-20)%10]||s[v]||s[0]);}
function fmtTime(min){const h=Math.floor(min/60)%24,m=Math.floor((min%60)/10)*10,ap=h<12?'am':'pm',hh=h%12===0?12:h%12;return `${hh}:${String(m).padStart(2,'0')}${ap}`;}

const store={get(k,d){try{const v=localStorage.getItem(k);return v?JSON.parse(v):d;}catch(e){return d;}},set(k,v){const s=JSON.stringify(v);try{localStorage.setItem(k,s);}catch(e){for(const old of ['tb2_before118','tb2_other','tb_trash'])if(old!==k)try{localStorage.removeItem(old);}catch(q){}try{localStorage.setItem(k,s);}catch(q){}}}};

/* ---------- synthesized sound ---------- */
let AC=null,muted=store.get('tb_mute',false),noiseBuf=null,SGAIN=null;
/* loudness in steps, one for sounds and one for music. 3 is what it always was */
const VOL=Object.assign({s:3,m:3},store.get('tb_vol',{})),VOLK=[0,0.3,0.6,1],VOLS=[[0,'Off'],[1,'Low'],[2,'Middle'],[3,'Full']];
const outS=()=>{if(!SGAIN){SGAIN=AC.createGain();SGAIN.connect(AC.destination);}SGAIN.gain.value=VOLK[VOL.s];return SGAIN;};
function audio(){if(!AC){try{AC=new(window.AudioContext||window.webkitAudioContext)();}catch(e){}}if(AC&&AC.state==='suspended')AC.resume();}
function tone(f,d,type,v,slide,delay){if(!AC||muted||!VOL.s||HUSH)return;const t=AC.currentTime+(delay||0);const o=AC.createOscillator(),g=AC.createGain();o.type=type||'square';o.frequency.setValueAtTime(f,t);if(slide)o.frequency.exponentialRampToValueAtTime(Math.max(30,f+slide),t+d);g.gain.setValueAtTime(v||0.06,t);g.gain.exponentialRampToValueAtTime(0.0001,t+d);o.connect(g);g.connect(outS());o.start(t);o.stop(t+d+0.03);}
function noise(d,v,freq,type){if(!AC||muted||!VOL.s||HUSH)return;if(!noiseBuf){noiseBuf=AC.createBuffer(1,AC.sampleRate,AC.sampleRate);const a=noiseBuf.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1;}
  const t=AC.currentTime,s=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();s.buffer=noiseBuf;f.type=type||'highpass';f.frequency.value=freq||2000;g.gain.setValueAtTime(v||0.1,t);g.gain.exponentialRampToValueAtTime(0.0001,t+d);s.connect(f);f.connect(g);g.connect(outS());s.start(t);s.stop(t+d+0.03);}
const SFX={
  slash:()=>noise(0.12,0.13,1800),hit:()=>tone(240,0.08,'square',0.05,-140),
  dash:()=>{noise(0.2,0.08,600,'bandpass');tone(300,0.18,'sine',0.05,500);},
  plant:()=>tone(440,0.07,'triangle',0.05),water:()=>noise(0.25,0.06,1200,'bandpass'),
  harvest:()=>{tone(660,0.08,'triangle',0.06);tone(990,0.1,'triangle',0.06,0,0.08);},
  cook:()=>{tone(523,0.08,'triangle',0.05);tone(659,0.08,'triangle',0.05,0,0.08);tone(784,0.14,'triangle',0.05,0,0.16);},
  hurt:()=>tone(170,0.18,'sawtooth',0.07,-80),roar:()=>{tone(95,0.7,'sawtooth',0.09,-45);noise(0.5,0.05,300,'lowpass');},
  hiss:()=>{noise(0.8,0.08,3000);tone(140,0.6,'sawtooth',0.05,-60);},
  counter:()=>{tone(1250,0.15,'square',0.05,-650);tone(1800,0.22,'triangle',0.04,0,0.05);},
  slam:()=>{noise(0.45,0.16,200,'lowpass');tone(60,0.38,'sine',0.13,-20);},ring:()=>tone(520,0.3,'sine',0.05,-300),
  splash:()=>{noise(0.5,0.12,800,'lowpass');tone(300,0.3,'sine',0.05,-200);},
  die:()=>{tone(440,0.2,'triangle',0.06,-200);tone(330,0.3,'triangle',0.06,-150,0.2);tone(220,0.55,'triangle',0.06,-100,0.45);},
  win:()=>[523,659,784,1046].forEach((f,i)=>tone(f,0.2,'triangle',0.06,0,i*0.12)),
  level:()=>[392,523,659,784,1046].forEach((f,i)=>tone(f,0.14,'square',0.035,0,i*0.07)),
  gel:()=>tone(880,0.06,'sine',0.04,220),coin:()=>{tone(988,0.06,'square',0.03);tone(1319,0.12,'square',0.03,0,0.06);},
  eat:()=>{tone(392,0.08,'triangle',0.05);tone(523,0.12,'triangle',0.05,0,0.09);},click:()=>tone(700,0.04,'triangle',0.03),
  door:()=>{tone(200,0.1,'triangle',0.05);tone(150,0.12,'triangle',0.05,0,0.1);},portal:()=>{tone(300,0.5,'sine',0.05,600);tone(450,0.5,'sine',0.04,900,0.1);},
  breakit:()=>{noise(0.2,0.12,1500);tone(400,0.1,'square',0.04,-200);},buy:()=>{tone(784,0.06,'triangle',0.04);tone(1046,0.1,'triangle',0.04,0,0.06);},
  sleep:()=>[523,440,392,330].forEach((f,i)=>tone(f,0.3,'sine',0.04,0,i*0.25)),place:()=>tone(330,0.06,'square',0.04,-60),
  chest:()=>[660,880,1100].forEach((f,i)=>tone(f,0.1,'triangle',0.05,0,i*0.08))
};

/* ---------- pixel sprites ---------- */
function sprite(rows,pal,s,noOutline){const h=rows.length,w=rows[0].length,o=noOutline?0:1,c=makeCanvas((w+o*2)*s,(h+o*2)*s),g=c.getContext('2d');
  const filled=(x,y)=>x>=0&&y>=0&&x<w&&y<h&&rows[y][x]!=='.'&&pal[rows[y][x]];
  if(o){g.fillStyle='#3a2030';for(let y=-1;y<=h;y++)for(let x=-1;x<=w;x++){if(filled(x,y))continue;if(filled(x-1,y)||filled(x+1,y)||filled(x,y-1)||filled(x,y+1))g.fillRect((x+o)*s,(y+o)*s,s,s);}}
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const k=rows[y][x];if(k==='.'||!pal[k])continue;g.fillStyle=pal[k];g.fillRect((x+o)*s,(y+o)*s,s,s);}
  // soft top-left highlight for depth
  return c;}
function flipped(src){const c=makeCanvas(src.width,src.height),g=c.getContext('2d');g.translate(src.width,0);g.scale(-1,1);g.drawImage(src,0,0);return c;}
const PSPR=[],PSPRL=[];
const PLANT_ROWS=["....LL....","...LllL...","..LlllllL.",".fLllllLf.",".ffLllLff.","..fLllLf..","...LllL...","....ss....","....ss....","...ssss..."];
const plantSprCache={};
function plantSprites(col){if(plantSprCache[col])return plantSprCache[col];const pal={L:'#2d6a4f',l:'#52b788',f:col,s:'#40916c'};
  const r=plantSprCache[col]=[sprite(PLANT_ROWS.slice(5).map(x=>x.replace(/f/g,'.')),pal,3),sprite(PLANT_ROWS.map(x=>x.replace(/f/g,'.')),pal,3),sprite(PLANT_ROWS,pal,3)];return r;}
