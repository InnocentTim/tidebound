/* ================= RENDER: backgrounds, scenes, entities, lighting, HUD ================= */
const M=100;let islandBG=null;
function circle(x,y,r,col){cx.beginPath();cx.arc(x,y,r,0,Math.PI*2);cx.fillStyle=col;cx.fill();}
let deferText=false;const textQ=[];
function qText(kind,s,x,y,size,col,a2,a3){const m=cx.getTransform(),p=m.transformPoint(new DOMPoint(x,y));textQ.push([kind,s,p.x*PX,p.y*PX,size*Math.min(1.15,Math.abs(m.a)*PX),col,a2,a3,cx.globalAlpha]);}
function flushText(){for(const q of textQ){cx.globalAlpha=q[8];if(q[0])olabel(q[1],q[2],q[3],q[4],q[5],q[6]);else label(q[1],q[2],q[3],q[4],q[5],q[6],q[7]);}cx.globalAlpha=1;textQ.length=0;flushTags();}
function label(s,x,y,size,col,align,weight){if(deferText){qText(0,s,x,y,size||12,col,align,weight);return;}cx.font=`${weight||700} ${size||12}px system-ui,sans-serif`;cx.fillStyle=col||'#fff';cx.textAlign=align||'center';cx.fillText(s,x,y);}
function olabel(s,x,y,size,col,stroke,al){if(deferText){qText(1,s,x,y,size,col,stroke);return;}cx.font=`800 ${size}px system-ui,sans-serif`;cx.textAlign=al||'center';cx.lineJoin='round';cx.lineWidth=Math.max(3,size/5);cx.strokeStyle=stroke||'rgba(0,0,0,0.7)';cx.strokeText(s,x,y);cx.fillStyle=col;cx.fillText(s,x,y);}
function shadow(x,y,rx,ry){if(NOSH)return;cx.fillStyle='rgba(24,18,58,0.27)';cx.beginPath();cx.ellipse(x,y,rx,ry,0,0,Math.PI*2);cx.fill();}
/* light falls off in four clear steps */
const GLOWS={};function glow(x,y,r,rgb,a){if(r<=0||a<=0)return;const n=Math.max(2,Math.round(r/PS/2)*2),k=rgb+n;let c=GLOWS[k];if(!c){c=GLOWS[k]=makeCanvas(n*2,n*2);const g=c.getContext('2d'),im=g.createImageData(n*2,n*2),q=rgb.split(',').map(Number);for(let j=0;j<n*2;j++)for(let i=0;i<n*2;i++){const t=Math.hypot(i+0.5-n,j+0.5-n)/n,z=(j*n*2+i)*4;if(t>=1)continue;const b=Math.ceil((1-t)*4)/4;im.data[z]=q[0];im.data[z+1]=q[1];im.data[z+2]=q[2];im.data[z+3]=b*b*200;}g.putImageData(im,0,0);}
  const o=cx.globalAlpha;cx.globalAlpha=Math.min(1,a*o);cx.drawImage(c,x-n*PS,y-n*PS,n*2*PS,n*2*PS);cx.globalAlpha=o;}
const radC={};function radSpr(k,stops){if(radC[k])return radC[k];const c=makeCanvas(96,96),g=c.getContext('2d'),q=g.createRadialGradient(48,48,0,48,48,48);for(const [p,s] of stops)q.addColorStop(p,s);g.fillStyle=q;g.fillRect(0,0,96,96);return radC[k]=c;}
function softGlow(x,y,r,rgb,a){if(a<=0)return;const s=radSpr(rgb,[[0,`rgba(${rgb},1)`],[1,`rgba(${rgb},0)`]]),o=cx.globalAlpha;cx.globalAlpha=Math.min(1,a);cx.drawImage(s,x-r,y-r,r*2,r*2);cx.globalAlpha=o;}
/* all garden lights are added up on a small canvas first, so a hundred lamps cost about as much as one */
let glowC=null;function gardenGlow(n){const q=8,w=Math.ceil(W/q),h=Math.ceil(H/q);if(!glowC||glowC.width!==w||glowC.height!==h)glowC=makeCanvas(w,h);const L=[];gardenLights((x,y,g)=>L.push([x,y,g]));if(!L.length)return;const o=cx;cx=glowC.getContext('2d');cx.setTransform(1,0,0,1,0,0);cx.clearRect(0,0,w,h);cx.setTransform(zoom/q,0,0,zoom/q,(shX-camX*zoom)/q,(shY-camY*zoom)/q);for(const [x,y,g] of L){/* many lamps close together share their light, or the garden turns white */let c=0;for(const b of L){const d=Math.hypot(b[0]-x,b[1]-y),r=(b[2][1]+g[1])*0.7;if(d<r)c+=1-d/r;}softGlow(x,y,g[1]*0.75,g[0],0.42*n/(c||1));}cx=o;cx.drawImage(glowC,camX-shX/zoom,camY-shY/zoom,w*q/zoom,h*q/zoom);}
function lightPass(col,lights){
  const s=0.25,o=cx;lx.setTransform(1,0,0,1,0,0);lx.globalCompositeOperation='source-over';lx.clearRect(0,0,light.width,light.height);lx.fillStyle=col;lx.fillRect(0,0,light.width,light.height);lx.globalCompositeOperation='destination-out';
  for(const L of lights){const x=((L.x-camX)*zoom+shX)*s,y=((L.y-camY)*zoom+shY)*s,r=L.r*zoom*s;if(r<=1||x+r<0||y+r<0||x-r>light.width||y-r>light.height)continue;lx.globalAlpha=Math.min(1,L.a||1);lx.drawImage(radSpr('hole',[[0,'rgba(0,0,0,1)'],[0.55,'rgba(0,0,0,0.6)'],[1,'rgba(0,0,0,0)']]),x-r,y-r,r*2,r*2);}lx.globalAlpha=1;
  lx.globalCompositeOperation='source-over';lightOut(light.width*4,light.height*4);
}

/* ---------- island static background ---------- */
/* the light layer is spread over the picture in whole pixels: one tone per pixel */
function lightOut(w,h){const f=CanvasRenderingContext2D.prototype.drawImage;pcx.imageSmoothingEnabled=true;f.call(pcx,light,0,0,w,h);pcx.imageSmoothingEnabled=false;}
function drawBG(img){cx.drawImage(img,-M,-M,img.width*PS,img.height*PS);}
/* ---------- dungeon floor background ---------- */
function drawCrystalShape(g,x,y,rgb,down){const col=`rgb(${rgb})`;g.save();if(!down){g.translate(x,y);g.scale(1,-1);g.translate(-x,-y);}
  const shard=(ox,w,h,ang)=>{g.save();g.translate(x+ox,y);g.rotate(ang);g.fillStyle=col;g.beginPath();g.moveTo(0,-h);g.lineTo(w/2,-h*0.6);g.lineTo(w/2,0);g.lineTo(-w/2,0);g.lineTo(-w/2,-h*0.6);g.closePath();g.fill();
    g.fillStyle='rgba(255,255,255,0.45)';g.beginPath();g.moveTo(0,-h);g.lineTo(-w/2,-h*0.6);g.lineTo(-w/2,0);g.lineTo(-w/6,0);g.closePath();g.fill();g.restore();};
  shard(-10,10,22,-0.35);shard(10,10,20,0.35);shard(0,14,32,0);g.restore();}
/* ---------- island dynamic objects ---------- */
function drawWater(){
  const x0=camX-80,y0=camY-80,w=W/zoom+160,h=H/zoom+160,dn=dayInfo();
  const sea=S.rain?'#1d5d7e':dn.night>0.45?'#0f3b62':dn.dusk>0.35?'#1e5f88':dn.dawn>0.35?'#226c96':'#1872a4';
  cx.fillStyle=sea;cx.fillRect(x0,y0,w,h);
  /* warm golden-hour or dawn horizon reflection on the sea */
  if(!S.rain&&(dn.dusk>0.08||dn.dawn>0.08)){const k=Math.max(dn.dusk,dn.dawn*0.75);const g=cx.createLinearGradient(0,y0,0,y0+h);g.addColorStop(0,`rgba(255,${dn.dusk>dn.dawn?158:188},105,${(0.24*k).toFixed(2)})`);g.addColorStop(0.55,`rgba(255,190,130,${(0.08*k).toFixed(2)})`);g.addColorStop(1,'rgba(20,50,90,0)');cx.fillStyle=g;cx.fillRect(x0,y0,w,h);}
  cx.strokeStyle=dn.night>0.45?'#1c5582':dn.dusk>0.35?'#3d7ea3':'#2a84b2';cx.lineWidth=2;
  for(let y=Math.floor(y0/34)*34;y<y0+h;y+=34){cx.beginPath();for(let x=x0;x<=x0+w;x+=24){const yy=y+Math.sin(x*0.03+time*1.4+y)*4;if(x===x0)cx.moveTo(x,yy);else cx.lineTo(x,yy);}cx.stroke();}
  /* animated pixel glints: golden at sunset/sunrise, silver moonlight at night, bright aqua by day */
  const hi=dn.dusk>0.3||dn.dawn>0.3?'#ffe9a8':dn.night>0.45?'#c8e2ff':'#d8f4ff',lo=dn.dusk>0.3||dn.dawn>0.3?'#f4a261':dn.night>0.45?'#5d8db8':'#7cc4de';
  for(let i=0;i<42;i++){const sx=((i*263+Math.floor(time*6)*(i%3===0?1:0))%1600)-240,sy=((i*157)%1300)-220,tw=Math.sin(time*2.8+i*1.3)*0.5+0.5;if(tw>0.72){cx.fillStyle=tw>0.88?hi:lo;cx.fillRect(sx,sy,tw>0.9?6:3,3);}}
}
function drawChimneySmoke(){const h=island&&island.house;if(!h||VIN||flatOn()||!HM.st.house||turnedNow('house')||!stSeen('house'))return;const bx=h.x+h.w*0.72,by=h.y+6;for(let i=0;i<5;i++){const u=(time*0.24+i*0.2)%1,px=bx+Math.sin(u*5+i)*9+u*16,py=by-u*52,r=3.5+u*6.5,a=(1-u)*0.34;cx.fillStyle=`rgba(248,242,232,${a.toFixed(2)})`;cx.beginPath();cx.arc(px,py,r,0,7);cx.fill();}}
/* waves that roll in and fade on the sand */
function drawFoam(){const x0=camX-20,x1=camX+W/zoom+20,y0=camY-20,y1=camY+H/zoom+20;for(let k=0;k<foam.length;k++){const u=(time*0.28+k/foam.length)%1,i=foam.length-1-Math.floor(u*foam.length),a=Math.sin(((u*foam.length)%1)*Math.PI)*(0.75-i*0.14);if(a<=0.03)continue;cx.fillStyle=`rgba(240,252,255,${(Math.ceil(a*4)/4*0.8).toFixed(2)})`;const l=foam[i];for(let n=0;n<l.length;n+=2)if(l[n]>x0&&l[n]<x1&&l[n+1]>y0&&l[n+1]<y1)cx.fillRect(l[n],l[n+1],PS,PS);}}
/* the rod in the hand, and where its line begins */
const rodTip=()=>{const v=P.view,f=P.fx<0?-1:1,o=v==='d'?[P.x+44,P.y-40]:v==='u'?[P.x+14,P.y-56]:[P.x+f*42,P.y-46],F=FISHING;if(F&&F.phase==='reel'){const k=0.2+F.q.t*0.8,dx=F.x-o[0],dy=F.y-o[1],L=Math.hypot(dx,dy)||1;o[0]+=dx/L*13*k;o[1]+=dy/L*13*k;}return o;};
function drawRod(){const [x,y]=rodTip(),f=P.fx<0?-1:1,v=P.view,a=P.x+(v==='d'||v==='u'?9:f*8),b=P.y-14;cx.lineCap='butt';for(const [c,w] of [['#2b1a10',6],['#f0c070',3]]){cx.strokeStyle=c;cx.lineWidth=w;cx.beginPath();cx.moveTo(a-(x-a)*0.25,b-(y-b)*0.25);cx.lineTo(x,y);cx.stroke();}box(cx,'#8a929c',a-2.5,b-2.5,5,5);}
function drawNPC(id){const st=npcState[id],spr=wedSpr(id),hp=habitPose(id),img=sprOf(spr,{fx:hp?hp.fx:st.fx||st.face,fy:hp?hp.fy:st.fy||0,get view(){return st.view;},set view(v){st.view=v;}},hp?hp.f%4:st.moving?beat(4,10):beat(2,1.6,id.length)?5:4);
  shadow(st.x,st.y+5,15,5);putSpr(img,st.x,st.y+9-(hp?hp.up:0));habitDraw(id,st.x,st.y);
  if(id==='nana'&&!st.moving&&!habitBusy(id)){cx.strokeStyle='#8d6a45';cx.lineWidth=3;cx.beginPath();cx.moveTo(st.x+18,st.y-26);cx.lineTo(st.x+18,st.y+8);cx.stroke();}
  if(id==='marco'){cx.fillStyle='#495057';cx.fillRect(st.x+(st.face<0?-27.5:15),st.y-35,12.5,7.5);cx.fillStyle='#8d6a45';cx.fillRect(st.x+(st.face<0?-22.5:20),st.y-27.5,2.5,17.5);}
  if(id==='teo'){cx.strokeStyle='#6b4f2a';cx.lineWidth=2;cx.beginPath();cx.moveTo(st.x+15*st.face,st.y-15);cx.lineTo(st.x+32*st.face,st.y-72);cx.stroke();}
  if(EVE)return;if(dist(P,st)>46||buildMode)nameTag(NPCS[id].n,st.x,st.y-78,'#fff3d6',1);if(moodOf(id)>1&&dist(P,st)>46)label('💢',st.x+18,st.y-80,14,'#fff');else if(taleReady(id)&&dist(P,st)>46)label('📖',st.x+18,st.y-80+Math.sin(time*4)*2,14,'#fff');else if(bdayOf(id)&&S.gifted[id]!==S.day&&dist(P,st)>46)label('🎂',st.x+18,st.y-80+Math.sin(time*4)*2,14,'#fff');else if(teachNew(id)&&S.talked[id]&&dist(P,st)>46)label('🎓',st.x+18,st.y-80+Math.sin(time*4)*2,13,'#fff');else if(S.talked[id]!==S.day&&dist(P,st)>46)label('💬',st.x+18,st.y-80+Math.sin(time*4)*2,12,'#fff');}
function drawClouds(){for(const c of clouds){cx.fillStyle='rgba(10,30,60,0.07)';cx.beginPath();cx.ellipse(c.x,c.y,c.r,c.r*0.55,0,0,7);cx.ellipse(c.x+c.r*0.6,c.y+8,c.r*0.6,c.r*0.4,0,0,7);cx.ellipse(c.x-c.r*0.6,c.y+6,c.r*0.5,c.r*0.35,0,0,7);cx.fill();}}
function drawFlies(night){for(const f of flies){if(night>0.4||S.rain)continue;const fl=Math.abs(Math.sin(time*14+f.ph))*5;cx.fillStyle=f.c;cx.fillRect(f.x-fl,f.y-3,fl,4);cx.fillRect(f.x+1,f.y-3,fl,4);cx.fillStyle='#333';cx.fillRect(f.x,f.y-3,1,5);}}

/* ---------- house interior ---------- */
function drawFurn(t,x,y,w,h){
  if(FFRONT[t]){shadow(x+w/2,y+h-3,w*0.45,6);cx.save();cx.translate(x+w/2,y+h);FFRONT[t](cx);cx.restore();return;}
  switch(t){
    case'bed':shadow(x+w/2,y+h-2,w/2,6);cx.fillStyle='#6b4f2a';rrg(cx,x+4,y+4,w-8,h-6,6);cx.fill();cx.fillStyle='#fff8ec';rrg(cx,x+8,y+8,w-16,h-16,5);cx.fill();
      cx.fillStyle='#2a9d8f';rrg(cx,x+8,y+h*0.42,w-16,h*0.5-6,5);cx.fill();cx.fillStyle='#e9c46a';for(let k=0;k<4;k++)cx.fillRect(x+14+k*15,y+h*0.42+8,8,4);
      cx.fillStyle='#ffffff';rrg(cx,x+14,y+12,w-28,16,6);cx.fill();break;
    case'rug_round':cx.fillStyle='#e76f51';cx.beginPath();cx.ellipse(x+w/2,y+h/2,w/2-4,h/2-6,0,0,7);cx.fill();cx.strokeStyle='#f4a261';cx.lineWidth=5;cx.beginPath();cx.ellipse(x+w/2,y+h/2,w/2-14,h/2-16,0,0,7);cx.stroke();cx.fillStyle='#e9c46a';cx.beginPath();cx.ellipse(x+w/2,y+h/2,10,8,0,0,7);cx.fill();break;
    case'rug_long':cx.fillStyle='#264653';rrg(cx,x+4,y+6,w-8,h-12,4);cx.fill();for(let k=0;k<5;k++){cx.fillStyle=['#2a9d8f','#e9c46a','#f4a261','#e76f51','#2a9d8f'][k];cx.fillRect(x+10+k*(w-20)/5,y+10,(w-20)/10,h-20);}break;
    case'chair':shadow(x+w/2,y+h-4,12,4);cx.fillStyle='#8d6a45';cx.fillRect(x+10,y+6,20,8);cx.fillStyle='#a47c52';cx.fillRect(x+10,y+16,20,14);cx.fillStyle='#6b4f2a';cx.fillRect(x+11,y+30,3,8);cx.fillRect(x+26,y+30,3,8);break;
    case'table':shadow(x+w/2,y+h-3,w/2-4,5);cx.fillStyle='#a47c52';rrg(cx,x+4,y+6,w-8,18,4);cx.fill();cx.fillStyle='#6b4f2a';cx.fillRect(x+8,y+24,5,14);cx.fillRect(x+w-13,y+24,5,14);circle(x+w/2,y+10,5,'#e76f51');cx.fillStyle='#52b788';cx.fillRect(x+w/2-1,y+2,2,6);break;
    case'plant':shadow(x+w/2,y+h-4,12,4);cx.fillStyle='#b5651d';rrg(cx,x+12,y+22,16,14,3);cx.fill();for(const [a,b,r] of [[-6,-2,8],[6,-4,8],[0,-10,9]])circle(x+w/2+a,y+18+b,r,'#52b788');break;
    case'kadushi':shadow(x+w/2,y+h-4,12,4);cx.fillStyle='#b5651d';rrg(cx,x+11,y+26,18,11,3);cx.fill();cx.fillStyle='#3f7d4e';rrg(cx,x+16,y+4,8,24,4);cx.fill();rrg(cx,x+9,y+12,6,16,3);cx.fill();rrg(cx,x+25,y+10,6,18,3);cx.fill();break;
    case'lamp':shadow(x+w/2,y+h-4,10,4);cx.fillStyle='#6c757d';cx.fillRect(x+w/2-2,y+14,4,22);cx.fillRect(x+w/2-8,y+34,16,4);cx.fillStyle='#ffd166';cx.beginPath();cx.moveTo(x+10,y+16);cx.lineTo(x+30,y+16);cx.lineTo(x+25,y+4);cx.lineTo(x+15,y+4);cx.fill();break;
    case'radio':shadow(x+w/2,y+h-4,14,4);cx.fillStyle='#c0392b';rrg(cx,x+6,y+14,28,20,4);cx.fill();circle(x+15,y+24,6,'#3d2c2e');cx.fillStyle='#ffd166';cx.fillRect(x+24,y+19,7,3);cx.strokeStyle='#adb5bd';cx.lineWidth=2;cx.beginPath();cx.moveTo(x+28,y+14);cx.lineTo(x+34,y+2);cx.stroke();
      if(Math.floor(time*2)%2){label('♪',x+6,y+10+Math.sin(time*3)*3,12,'#ffd166');}break;
    case'wardrobe':shadow(x+w/2,y+h-3,16,4);cx.fillStyle='#7f5539';rrg(cx,x+4,y-12,w-8,h+8,4);cx.fill();cx.strokeStyle='#5c3a1a';cx.lineWidth=2;cx.beginPath();cx.moveTo(x+w/2,y-10);cx.lineTo(x+w/2,y+h-6);cx.stroke();circle(x+w/2-4,y+12,2,'#ffd166');circle(x+w/2+4,y+12,2,'#ffd166');break;
    case'bookshelf':shadow(x+w/2,y+h-3,w/2-4,4);cx.fillStyle='#6b4f2a';rrg(cx,x+4,y-14,w-8,h+10,3);cx.fill();for(let r=0;r<2;r++)for(let k=0;k<8;k++){cx.fillStyle=['#e63946','#2a9d8f','#e9c46a','#9b5de5','#4cc9f0','#f4a261'][(k+r*3)%6];cx.fillRect(x+9+k*8,y-10+r*20,6,16);}break;
    case'sofa':shadow(x+w/2,y+h-3,w/2-4,5);cx.fillStyle='#9b5de5';rrg(cx,x+4,y+2,w-8,16,6);cx.fill();cx.fillStyle='#b388eb';rrg(cx,x+4,y+16,w-8,18,6);cx.fill();cx.fillStyle='#7b52c4';rrg(cx,x+2,y+8,10,26,5);cx.fill();rrg(cx,x+w-12,y+8,10,26,5);cx.fill();break;
    case'hammock':cx.fillStyle='#6b4f2a';cx.fillRect(x+4,y+2,6,34);cx.fillRect(x+w-10,y+2,6,34);cx.strokeStyle='#f4a261';cx.lineWidth=10;cx.beginPath();cx.moveTo(x+10,y+10);cx.quadraticCurveTo(x+w/2,y+40,x+w-10,y+10);cx.stroke();cx.strokeStyle='#e76f51';cx.lineWidth=3;cx.stroke();break;
    case'coral_lamp':shadow(x+w/2,y+h-4,10,4);cx.fillStyle='#495057';cx.fillRect(x+12,y+30,16,6);cx.strokeStyle='#ff8fab';cx.lineWidth=4;cx.lineCap='round';cx.beginPath();cx.moveTo(x+20,y+30);cx.lineTo(x+20,y+8);cx.moveTo(x+20,y+20);cx.lineTo(x+12,y+10);cx.moveTo(x+20,y+16);cx.lineTo(x+28,y+6);cx.stroke();break;
    case'aquarium':shadow(x+w/2,y+h-3,w/2-4,5);cx.fillStyle='#495057';cx.fillRect(x+4,y+30,w-8,8);cx.fillStyle='rgba(76,201,240,0.55)';rrg(cx,x+6,y,w-12,32,3);cx.fill();cx.strokeStyle='#adb5bd';cx.lineWidth=2;cx.stroke();
      for(let k=0;k<3;k++){const fx2=x+14+((time*30+k*25)%(w-28)),fy2=y+10+k*7;cx.fillStyle=['#ffb703','#ff5d73','#ffffff'][k];cx.beginPath();cx.ellipse(fx2,fy2,5,3,0,0,7);cx.fill();}cx.fillStyle='#52b788';cx.fillRect(x+12,y+18,3,12);cx.fillRect(x+w-16,y+14,3,16);break;
    case'drawing':shadow(x+w/2,y+h-4,12,4);cx.fillStyle='#8d6a45';cx.fillRect(x+10,y+12,3,26);cx.fillRect(x+27,y+12,3,26);cx.fillStyle='#fff8ec';cx.fillRect(x+7,y,26,22);circle(x+20,y+8,4,'#f4a261');cx.strokeStyle='#2a9d8f';cx.lineWidth=2;cx.beginPath();cx.moveTo(x+20,y+12);cx.lineTo(x+20,y+18);cx.moveTo(x+14,y+14);cx.lineTo(x+26,y+14);cx.stroke();circle(x+28,y+5,2,'#ffd166');break;
    case'trophy_warden':case'trophy_mother':case'trophy_serpent':case'trophy_bell':case'trophy_titan':case'statue':{shadow(x+w/2,y+h-4,12,4);cx.fillStyle='#adb5bd';cx.fillRect(x+10,y+26,20,10);cx.fillStyle='#6c757d';cx.fillRect(x+8,y+34,24,4);
      if(t==='statue'){cx.fillStyle='#ffd166';circle(x+20,y+8,6,'#ffd166');cx.fillRect(x+15,y+14,10,12);}
      break;}
  }
}
let buildSel=null,buildHover=null,buildRot=0;
function roomBG(R){const k=R.w+'x'+R.h;if(roomBG.k===k)return roomBG.c;const c=makeCanvas(R.w,R.h),g=c.getContext('2d'),q=rand(12);
  box(g,'#f3d6ae',0,0,R.w,2*T);for(let x=0;x<R.w;x+=30){box(g,'#ecc797',x,0,14,2*T);for(let y=14;y<2*T-24;y+=22){ell(g,x+22,y+(x/30%2)*10,3.4,3.4,'#e59a7a');ell(g,x+22,y+(x/30%2)*10,1.6,1.6,'#fff3d6');ell(g,x+27,y+5+(x/30%2)*10,2.6,1.8,'#8fb87a');}}
  box(g,'#6b4424',0,0,R.w,9);box(g,'#a9744a',0,2,R.w,3);box(g,'#a56c3c',0,2*T-25,R.w,25);for(let x=0;x<R.w;x+=20){box(g,'#c08a55',x+2,2*T-21,15,14);box(g,'#8a5a30',x+2,2*T-9,15,2.5);}box(g,'#dba972',0,2*T-26,R.w,4);box(g,'#6b4424',0,2*T-4,R.w,4);
  for(let y=2*T,n=0;y<R.h;y+=20,n++)for(let x=-((n*37)%80);x<R.w;x+=80){const b=['#c58b5a','#b97d4f','#cd9563','#bf8454'][Math.floor(q()*4)];box(g,b,x,y,80,20);box(g,shade(b,0.2),x,y+1,80,3);box(g,shade(b,-0.35),x,y+18,80,2.5);box(g,shade(b,-0.4),x,y,2.5,20);for(let i=0;i<3;i++)box(g,shade(b,-0.14),x+8+q()*50,y+6+q()*9,10+q()*14,2);if(q()<0.2)ell(g,x+20+q()*40,y+10,4,2.6,shade(b,-0.3));}
  box(g,'rgba(40,20,10,0.25)',0,2*T,R.w,9);roomBG.k=k;return roomBG.c=pixelate(c);}
function drawHouseInterior(){
  const R=room(),dn=dayInfo();
  box(cx,'#2a160c',-20,-20,R.w+40,R.h+40);box(cx,'#5c361d',-15,-15,R.w+30,R.h+30);box(cx,'#7d4d2a',-15,-15,R.w+30,5);box(cx,'#7d4d2a',-15,-15,5,R.h+30);box(cx,'#3a2011',-5,-5,R.w+10,R.h+10);
  drawBGat(roomBG(R),0,0);
  const sky=dn.night>0.5?'#1d3557':dn.dusk>0.4?'#f4a261':S.rain?'#8d99ae':'#8ecae6';
  for(let wx=1.5*T;wx<R.w-T;wx+=4*T){cx.fillStyle='#fff4e0';cx.fillRect(wx-4,14,T*1.2+8,T*1.1+8);cx.fillStyle=sky;cx.fillRect(wx,18,T*1.2,T*1.1);
    if(dn.night>0.5){cx.fillStyle='#fff';for(let k=0;k<4;k++)cx.fillRect(wx+6+k*11,24+(k%2)*10,2,2);}else{circle(wx+34,32,6,'rgba(255,255,255,0.7)');}
    cx.fillStyle='#fff4e0';cx.fillRect(wx+T*0.6-1,18,2,T*1.1);cx.fillRect(wx,18+T*0.55,T*1.2,2);
    if(S.rain){cx.strokeStyle='rgba(255,255,255,0.5)';cx.lineWidth=1;for(let k=0;k<5;k++){const ry=(time*120+k*13)%(T*1.1);cx.beginPath();cx.moveTo(wx+k*9+4,18+ry);cx.lineTo(wx+k*9+1,24+ry);cx.stroke();}}}
  /* daylight falls in through the windows */
  if(dn.night<0.4&&!S.rain){cx.fillStyle=`rgba(255,${dn.dusk>0.4?196:232},${dn.dusk>0.4?120:168},${0.2*(1-dn.night*2.5)})`;for(let wx=1.5*T;wx<R.w-T;wx+=4*T){cx.beginPath();cx.moveTo(wx+4,2*T+6);cx.lineTo(wx+T*1.2+4,2*T+6);cx.lineTo(wx+T*1.2+44,2*T+94);cx.lineTo(wx+36,2*T+94);cx.fill();}}
  cx.fillStyle='rgba(0,0,0,0.15)';cx.fillRect(0,2*T,R.w,6);
  cx.fillStyle='#3d2c2e';cx.fillRect(R.door.x-T*0.6,R.h-6,T*1.2,10);cx.fillStyle='#e76f51';rrg(cx,R.door.x-T*0.55,R.h-26,T*1.1,18,4);cx.fill();
  if(buildMode){cx.strokeStyle='rgba(255,255,255,0.18)';cx.lineWidth=1;for(let i=0;i<=R.cols;i++){cx.beginPath();cx.moveTo(i*T,2*T);cx.lineTo(i*T,R.h);cx.stroke();}for(let j=0;j<=R.rows;j++){cx.beginPath();cx.moveTo(0,(j+2)*T);cx.lineTo(R.w,(j+2)*T);cx.stroke();}
    const dc=R.cols/2;cx.fillStyle='rgba(255,93,115,0.18)';cx.fillRect((dc-1)*T,(R.rows+1)*T,2*T,T);}
}
const furnArts={};
/* furniture is drawn once at full size and outlined like everything outside */
function furnArt(t,w,h){const fr=t==='aquarium'?Math.floor(time%1.7333*8):0,k=t+w+fr;if(furnArts[k])return furnArts[k];const c=makeCanvas((w+24)*4/PS,(h+42)*4/PS),g=c.getContext('2d',{willReadFrequently:true}),oc=cx,ot=time,od=deferText,on=NOSH;g.scale(4/PS,4/PS);g.translate(12,30);NOSH=true;cx=g;time=fr/8;deferText=false;try{drawFurn(t,0,0,w,h);}finally{cx=oc;time=ot;deferText=od;NOSH=on;}furnArts[k]=crisp(c,true,4);if(TROP[t]){const a=furnArts[k];a.getContext('2d').drawImage(troArt(t),Math.round((a.width-18)/2),8);}return furnArts[k];}
function drawFurnR(t,x,y,w,h,rot,mf){const note=()=>{if(t==='radio'&&Math.floor(time*2)%2)label('♪',x+6,y+10+Math.sin(time*3)*3,12,'#ffd166');};
  /* seen from above, so it may simply be turned by quarters */
  if(rot&&FURN[t].rug){cx.save();cx.translate(x+w/2,y+h/2);cx.rotate(Math.PI/2*rot);const p=rot&1?h:w,q=rot&1?w:h,i=furnArt(t,p,q);if(!FURN[t].rug)shadow(0,0,p*0.44,q*0.44);cx.drawImage(i,Math.round((-p/2-12)/PS)*PS-PS,Math.round((-q/2-30)/PS)*PS-PS,i.width*PS,i.height*PS);cx.restore();return;}
  if(!FURN[t].rug)shadow(x+w/2+2,y+h-3,w*0.44,6);if(rot&&!(rot===2&&mf)){drawArt(furnFace(t,rot),x+w/2,y+h);note();return;}
  if(rot){const m=x+w/2;cx.save();cx.translate(m,0);cx.scale(-1,1);cx.translate(-m,0);}const i=furnArt(t,w,h);cx.drawImage(i,Math.round((x-12)/PS)*PS-PS,Math.round((y-30)/PS)*PS-PS,i.width*PS,i.height*PS);if(rot)cx.restore();note();}
function houseEntities(ents){
  for(const p of hPl())if(FURN[p.t].flo){const r=furnRect(p);floorPic(p,r.x,r.y);}
  for(const p of hPl()){const f=FURN[p.t],r=furnRect(p);if(f.rug)drawFurnR(p.t,r.x,r.y,r.w,r.h,p.r||0);}
  for(const p of hPl()){const f=FURN[p.t];if(f.rug||f.flo)continue;const r=furnRect(p);ents.push({y:r.y+r.h-6,d:()=>drawPlaced(p,r.x,r.y,r.w,r.h)});}
}
function drawBuildGhost(){if(!buildMode)return;{const R=room();gridLines(0,0,Math.floor(R.w/T),Math.floor(R.h/T)-2,[0,0,Math.floor(R.w/T),Math.floor(R.h/T)-2],T*2);}if(RUNP){runDraw();return;}if(!buildHover||!buildSel)return;const d=fdim(buildSel,buildRot),ok=placeOK(buildSel,buildHover.x,buildHover.y,null,buildRot)&&(fStock(buildSel,buildV)>0||(!!FURN[buildSel].price&&!needWhy(fNeed(buildSel,buildV))));
  const x=buildHover.x*T,y=(buildHover.y+2)*T;cx.globalAlpha=0.6;drawPlaced({t:buildSel,r:buildRot,v:buildV},x,y,d.w*T,d.h*T);cx.globalAlpha=1;cx.strokeStyle=ok?'#06d6a0':'#ff5d73';cx.lineWidth=3;cx.strokeRect(x+1,y+1,d.w*T-2,d.h*T-2);}

/* ---------- entities ---------- */
/* a swing has four drawn positions instead of a turning picture */
function drawClassWeapon(w,x,y,f,sw){const big=Math.min(2,Math.max(0,(w.rank||0)-(w.hands===2?0:2))),p=sw>0?1+Math.min(2,Math.floor((1-sw)*3)):0,orb=w.look==='staff'&&big?beat(4,6):0;putPose(posed(['w',w.look,w.col,big,p,f,orb].join(),110,110,55,55,()=>weaponPic(w,f,big,p,orb)),x,y);}
function weaponPic(w,f,big,p,orb){const time=orb*0.5236;cx.save();if(p)cx.rotate(f*[1.5,0.55,-0.4][p-1]);cx.scale(f*1.35,1.35);cx.lineCap='butt';const sw=p?1-p*0.3:0;
  if(w.look==='blade'){cx.strokeStyle=w.col;cx.lineWidth=4+big*0.7;cx.beginPath();cx.moveTo(0,0);cx.lineTo(5,-16-big*3);cx.stroke();cx.fillStyle='#ffd166';cx.fillRect(-4,-1,8,3);}
  else if(w.look==='sword'){cx.strokeStyle=w.col;cx.lineWidth=7+big;cx.beginPath();cx.moveTo(0,0);cx.lineTo(8+big*2,-24-big*4);cx.stroke();cx.strokeStyle='#fff3d6';cx.lineWidth=2;cx.beginPath();cx.moveTo(2,-2);cx.lineTo(10+big*2,-24-big*4);cx.stroke();cx.fillStyle='#5c3a1a';cx.fillRect(-7,-1,14,3);cx.fillRect(-1.5,0,3,8);}
  else if(w.look==='staff'){cx.strokeStyle='#8d6a45';cx.lineWidth=3;cx.beginPath();cx.moveTo(0,14);cx.lineTo(0,-20);cx.stroke();circle(0,-24,6+big,w.col);circle(-1.5,-25.5,2,'#ffffff');for(let k=0;k<big+1;k++){const a=time*3+k*Math.PI*2/(big+1);circle(Math.cos(a)*11,-24+Math.sin(a)*5,1.8,w.col);}}
  else if(w.look==='wandlet'){cx.strokeStyle='#8d6a45';cx.lineWidth=3;cx.beginPath();cx.moveTo(0,3);cx.lineTo(5,-10);cx.stroke();circle(6,-13,3.5+big*0.6,w.col);cx.fillStyle='#ffffff';cx.fillRect(5,-15,2,2);}
  else if(w.look==='crossbow'){cx.strokeStyle='#8d6a45';cx.lineWidth=4;cx.beginPath();cx.moveTo(-5,1);cx.lineTo(10,-3);cx.stroke();cx.strokeStyle=w.col;cx.lineWidth=3;cx.beginPath();cx.moveTo(5,-10-big);cx.quadraticCurveTo(13,-3,8,6+big);cx.stroke();cx.fillStyle='#e9ecef';cx.fillRect(10,-5,4,3);}
  else{const h=17+big*2,pull=sw*5;cx.strokeStyle=w.col;cx.lineWidth=4;cx.beginPath();cx.moveTo(0,-h);cx.quadraticCurveTo(13+big,0,0,h);cx.stroke();cx.strokeStyle='#f1faee';cx.lineWidth=1.5;cx.beginPath();cx.moveTo(0,-h);cx.lineTo(-3-pull,0);cx.lineTo(0,h);cx.stroke();}
  cx.restore();}
function drawOffhand(f){const o=offOn();if(!o||scene==='house')return;const b=o.cls==='mage'&&beat(2,2)?PS:0;putPose(posed(['o',o.cls,o.col,f].join(),50,60,25,35,()=>{
  if(o.cls==='warrior'){ell(cx,0,0,11,14,shadeHex(o.col,-0.4));ell(cx,-1,-1,9,11.5,o.col);ell(cx,-3,-5,4,4,shadeHex(o.col,0.35));ell(cx,0,0,3,3,'#ffd166');}
  else if(o.cls==='mage'){box(cx,shadeHex(o.col,-0.4),-12,-8,24,17);box(cx,o.col,-11,-8,22,14);box(cx,'#fff3d0',-8.5,-7,7,11);box(cx,'#fff3d0',1,-7,7,11);box(cx,'#c9b48e',-6.5,-4,3,2);box(cx,'#c9b48e',3,-4,3,2);}
  else{poly(cx,'#6b4326',-5,-9,7,-9,5,14,-5,14);poly(cx,o.col,-5,-5,6,-5,5,10,-5,10);for(let k=0;k<3;k++)box(cx,['#ff6b6b','#fff3d0','#ffd166'][k],-5+k*4,-17,3,8);}}),P.x-f*(P.view==='s'?14:17),P.y-20+b);}
function heroFrameNo(o,moving){if(moving)return beat(4,10);return beat(2,1.6)?5:4;}
function drawPlayer(){if(!started&&!plNow())return;if(sitting()){sitDraw(PSET,P.sit);const q=[P.x,P.y];P.x=P.sit.x;P.y=P.sit.b;drawSelfCo();[P.x,P.y]=q;return;}
  const blink=P.inv>0&&P.dashT<=0&&Math.floor(time*20)%2===0;shadow(P.x,P.y+5,15,5);drawSelfCo();if(blink)return;if(P.down>0){drawLying(PSPR[4],P.x,P.y,1);return;}
  const f=P.fx<0?-1:1,sw=P.swing>0?P.swing/0.16:0,fr=sw>0?(sw>0.75?5:6):heroFrameNo(P,P.moving),img=sprOf(PSET,P,fr),away=P.view==='u',/* a long weapon at rest stands behind the shoulder, so it never covers the face */rest=!away&&!sw&&WEAPONS[S.weapon].hands===2;
  const held=!FISHING&&(scene==='dungeon'||WEAPONS[S.weapon].rank),wp=WEAPONS[S.weapon];const arm=()=>drawClassWeapon(wp.look?wp:{look:'blade',col:wp.col},P.x+f*(rest?18:14),P.y-17,f,sw);if(held){if(away||rest)arm();if(!away)drawOffhand(f);}
  if(FISHING&&FISHING.phase!=='done'&&away)drawRod();putSpr(fishPic(img),P.x,P.y+9);fishTop();if(FISHING&&FISHING.phase!=='done'&&!away)drawRod();if(held&&away)drawOffhand(f);
  if(S.name&&CO.peers.size&&(scene==='island'||(CO.run&&mates().length)))nameTag(S.name,P.x,P.y+17,'#d9f2ff',2);
  if(held){if(P.cryT>0){cx.strokeStyle='rgba(255,93,115,0.6)';cx.lineWidth=3;cx.beginPath();cx.ellipse(P.x,P.y+6,22,9,0,0,7);cx.stroke();}if(P.windT>0&&P.moving&&Math.random()<0.5)emit(P.x,P.y-8,1,'#95d5b2',30,0.4,3);if(!away&&!rest)arm();}
  if(P.shieldT>0){cx.save();cx.globalAlpha=0.35+Math.sin(time*12)*0.1;cx.strokeStyle='#ff8fab';cx.lineWidth=3;cx.beginPath();cx.arc(P.x,P.y-26,40,0,7);cx.stroke();cx.fillStyle='rgba(255,143,171,0.15)';cx.fill();cx.restore();}
  drawArtsPlayer();
  if(P.buff){const a=0.25+Math.sin(time*6)*0.1;cx.strokeStyle=`rgba(255,209,102,${a})`;cx.lineWidth=2;cx.beginPath();cx.ellipse(P.x,P.y+6,17,7,0,0,7);cx.stroke();}
}
function hpBar(x,y,w,v,col){rrg(cx,x-w/2,y,w,4,2);cx.fillStyle='rgba(0,0,0,0.5)';cx.fill();rrg(cx,x-w/2,y,w*clamp(v,0,1),4,2);cx.fillStyle=col;cx.fill();}
/* ---------- monsters: four drawn frames each, sixteen pixels to a tile like everything else ---------- */
const SLC=[['#5fd07f','#d9ffd0'],['#b07cf0','#f6dcff'],['#3fbdf0','#d8fbff']];
const eyes=(x,y,r,c,d)=>{ell(cx,x,y,r,r,c||'#fff3d0');box(cx,'#241a38',x-1.2+(d||0),y-1.6,2.6,3.6);};
function slimePic(c,l,f){const h=[26,22,26,30][f],w=[20,22,20,18][f];cx.fillStyle=c;cx.beginPath();cx.moveTo(-w,-3);cx.quadraticCurveTo(-w,-h,0,-h);cx.quadraticCurveTo(w,-h,w,-3);cx.quadraticCurveTo(0,3,-w,-3);cx.fill();cx.fillStyle=shadeHex(c,-0.25);cx.beginPath();cx.moveTo(w,-3);cx.quadraticCurveTo(w,-h*0.8,w*0.55,-h*0.8);cx.quadraticCurveTo(w*0.8,-8,-w*0.4,-2);cx.quadraticCurveTo(w*0.3,2,w,-3);cx.fill();ell(cx,-w*0.42,-h*0.72,5,3.4,l);for(const x of [-6,6]){box(cx,'#241a38',x-1.3,-h*0.5,3.2,6);}box(cx,'#241a38',-2,-h*0.5+7,5,2.4);}
function crabPic(f,hot){const c=hot?'#ff8a4a':'#e8573f',d=shadeHex(c,-0.3),s=[0,2.5,0,-2.5][f];for(const [x,k] of [[-13,1],[-6,-1],[6,1],[13,-1]])strk(cx,d,3.4,x*0.8,-8,x*1.35,-4,x*1.3+s*k,1);for(const q of [-1,1]){strk(cx,d,4,q*15,-14,q*21,-20);ell(cx,q*21,-26+(hot?-3:0),6.5,6,c);poly(cx,'#fff3d0',q*21-2,-33,q*21+2,-33,q*21,-26);strk(cx,d,2.6,q*6,-18,q*7,-27);eyes(q*7,-29,3.6,'#fff3d0');}ell(cx,0,-12,18,10,c);ell(cx,-5,-16,8,3.4,shadeHex(c,0.35));ell(cx,4,-6,11,4,d);}
function batPic(f){const c='#7b5fb8',d='#553d8c',y=[-14,-4,8,-2][f];for(const q of [-1,1]){poly(cx,q<0?c:d,q*4,-4,q*16,-8+y*0.6,q*29,y,q*24,y*0.4+8,q*19,y*0.3+3,q*13,8,q*8,4);poly(cx,q<0?shadeHex(c,0.25):c,q*4,-4,q*16,-8+y*0.6,q*27,y,q*15,y*0.3);}ell(cx,0,1,8,9,'#5a3f94');ell(cx,-2,-2,4,4,'#8d6fd0');poly(cx,'#5a3f94',-7,-4,-6,-14,-1,-7);poly(cx,'#5a3f94',7,-4,6,-14,1,-7);for(const x of [-3,3.4])box(cx,'#ff5d73',x-1.4,-2,2.8,3);poly(cx,'#fff3d0',-3,4,0,4,-1.5,8);poly(cx,'#fff3d0',1,4,4,4,2.5,8);}
function golemPic(f,tele){const s=[0,1,0,-1][f]*2.5,c='#8c8794',d='#5d586c',l='#b9b4b0';for(const q of [-1,1]){box(cx,d,q*10-6,6+(q>0?s:-s)*0.5,12,12);box(cx,c,q*10-6,6+(q>0?s:-s)*0.5,9,8);poly(cx,q<0?c:d,q*20-7,-20-s*q,q*20+7,-20-s*q,q*22+8,4-s*q,q*22-7,6-s*q);if(q<0)poly(cx,l,-27,-20+s,-15,-20+s,-20,-8+s);}poly(cx,d,-19,-26,-10,-36,12,-36,20,-24,18,8,-17,8);poly(cx,c,-19,-26,-10,-36,8,-36,12,-22,8,4,-17,6);poly(cx,l,-17,-25,-9,-34,5,-34,-4,-22);ell(cx,-10,-35,6,4,'#5cae4a');ell(cx,12,-33,5,4,'#3f8f4a');const e=tele?'#ff5d73':'#ffb03a';box(cx,'#2c2440',-13,-21,24,8);box(cx,e,-10,-19.5,6,5);box(cx,e,3,-19.5,6,5);strk(cx,e,2.6,-3,-6,2,-1,-2,4);strk(cx,'#ff8fab',4,-14,-32,-18,-43);strk(cx,'#ff8fab',4,12,-34,17,-45);if(tele){ell(cx,0,-46,10,8,d);ell(cx,-2,-48,7,5,c);}}
function jellyPic(f,tele){const c=tele?'#ff6fc4':'#a765ee',w=[17,19,17,15][f],h=[21,18,21,24][f];for(let k=-2;k<=2;k++){const o=[0,3,0,-3][(f+k+4)%4];strk(cx,k%2?shadeHex(c,-0.22):c,3.2,k*6,0,k*6+o,8,k*5-o,18);}cx.fillStyle=shadeHex(c,-0.2);cx.beginPath();cx.ellipse(0,0,w,h,0,Math.PI,0);cx.fill();cx.fillStyle=c;cx.beginPath();cx.ellipse(-2.5,-1,w-4,h-3,0,Math.PI,0);cx.fill();ell(cx,-7,-h*0.62,5,3.6,'#f2d4ff');ell(cx,3,-h*0.72,2.4,2,'#f2d4ff');box(cx,shadeHex(c,-0.36),-w,-1,w*2,3);for(const x of [-6,4])box(cx,'#2a1040',x,-8,3,5);}
function anglerPic(f,fc,tele){const w=[0,3,0,-3][f];cx.scale(fc,1);poly(cx,'#22485c',-12,0,-28,-12+w,-23,w*0.5,-28,12+w);poly(cx,'#22485c',-8,-12,-2,-22,8,-13);ell(cx,0,0,20,15,'#2f6276');ell(cx,-3,-4,14,8,'#478ba0');ell(cx,-6,-8,6,3,'#7dc0cc');ell(cx,2,9,12,4,'#22485c');poly(cx,'#1c1a34',20,-5,3,3,17,12);for(let k=0;k<3;k++){box(cx,'#fff3d0',7+k*4,-1-k*1.4,2.6,4);box(cx,'#fff3d0',7+k*3.5,5+k*1.6,2.6,3);}ell(cx,7,-7,4.4,4.4,tele?'#ff5d73':'#ffd60a');box(cx,'#241a38',7,-9,2.6,4);strk(cx,'#22485c',3,2,-14,8,-26,18,-28,24,-22);ell(cx,24,-19,5.5,5.5,tele?'#ff5d73':'#ffd84a');ell(cx,23,-20.5,2.6,2.6,'#fff3d0');}
function eelPic(f,d,tele){const a=d*Math.PI/4,co=Math.cos(a),si=Math.sin(a);for(let k=6;k>=1;k--){const w=Math.sin(f*1.571+k)*4,x=-co*k*7-si*w,y=-si*k*7+co*w,r=10-k*0.9;ell(cx,x+1,y+1.5,r,r,'#1c5680');ell(cx,x-1,y-1,r*0.8,r*0.8,k%2?'#2f8fc4':'#3fa8d8');}ell(cx,1,1.5,11.5,11,'#2b87b8');ell(cx,-1,-1,10,9,'#4cc9f0');ell(cx,-4,-5,4,2.6,'#c4f2ff');for(const q of [-1,1])box(cx,tele?'#ff5d73':'#ffd60a',co*5+q*3.4*(Math.abs(si)>0.8?1:0.8)-1.6,si*5-4,3.2,3.6);}
function drawMob(m){rankLook(m);try{drawMob1(m);}finally{RKZ=null;}if(!hid(m))rankName(m);}
function drawMob1(m){
  const flash=m.hurtT>0,tele=m.st==='tele',j=tele?rnd(-1,1)*PS:0;let o=(m.x*0+(m.wob||0))|0,p;const f=(beat(4,8)+(m.id||0))%4;
  if(tele&&m.t==='slime'){const k=clamp(1-m.stT/0.8,0,1);cx.beginPath();cx.arc(m.lx,m.ly,HOPR,0,7);cx.fillStyle='rgba(255,93,115,0.14)';cx.fill();cx.beginPath();cx.arc(m.lx,m.ly,HOPR*k,0,7);cx.fillStyle='rgba(255,93,115,0.3)';cx.fill();cx.strokeStyle='#ff5d73';cx.lineWidth=3;cx.beginPath();cx.arc(m.lx,m.ly,HOPR,0,7);cx.stroke();}
  if(tele&&m.t==='crab'){cx.save();cx.translate(m.x,m.y);cx.rotate(Math.atan2(m.ly,m.lx));cx.fillStyle='rgba(255,93,115,0.2)';cx.fillRect(0,-m.r,158,m.r*2);cx.strokeStyle='rgba(255,93,115,0.85)';cx.lineWidth=3;for(let k=0;k<3;k++){const o=((time*200)+k*52)%156;cx.beginPath();cx.moveTo(o,-8);cx.lineTo(o+8,0);cx.lineTo(o,8);cx.stroke();}cx.restore();}
  if(m.t==='slime'){shadow(m.x,m.y+9,17,5);const v=D.floor<=5?0:D.floor<=9?1:2,k=beat(4,6,m.r+(m.seed||0));p=posed('sl'+v+k,56,44,28,38,()=>slimePic(...SLC[v],k));o=m.y+10-(m.st==='lunge'?Math.round(Math.sin(clamp(1-m.stT/0.28,0,1)*Math.PI)*26/PS)*PS:0);}
  else if(m.t==='crab'){shadow(m.x,m.y+10,20,5);p=posed('cr'+f+tele,66,50,33,42,()=>crabPic(f,tele));o=m.y+10;}
  else if(m.t==='bat'){shadow(m.x,m.y+22,12,4);const k=beat(4,12);p=posed('bt'+k,70,50,35,25,()=>batPic(k));o=m.y-8;}
  else if(m.t==='golem'){shadow(m.x,m.y+18,27,7);p=posed('go'+f+tele,76,90,38,62,()=>golemPic(f,tele));o=m.y;}
  else if(m.t==='jelly'){shadow(m.x,m.y+18,14,5);const k=beat(4,6);p=posed('je'+k+tele,56,56,28,30,()=>jellyPic(k,tele));o=m.y-7;}
  else if(m.t==='angler'){const fc=m.face||(P.x<m.x?-1:1);shadow(m.x,m.y+13,20,6);p=posed('an'+f+tele+fc,74,60,37,38,()=>anglerPic(f,fc,tele));o=m.y-4;}
  else if(m.t==='eel'){const d=((Math.round(Math.atan2(P.y-m.y,P.x-m.x)/(Math.PI/4))%8)+8)%8;shadow(m.x,m.y+10,18,5);p=posed('ee'+f+d+tele,130,130,65,65,()=>eelPic(f,d,tele));o=m.y;}
  else if(DEEPPIC[m.t])[p,o]=DEEPPIC[m.t](m,f,tele);
  if(p){if(flash)cx.filter='brightness(2)';{const a=cx.globalAlpha;if(hid(m))cx.globalAlpha=m.aggro?0.65:0.45;putPose(p,m.x+j,o);cx.globalAlpha=a;}cx.globalAlpha=1;cx.filter='none';}
  hallWeakTag(m);if(m.hp<m.max&&!hid(m)&&!D.hall)hpBar(m.x,m.y-m.r-(m.t==='golem'?38:m.t==='listener'||m.t==='hermit'?44:22),m.rk?28+m.rk*12:28,m.hp/m.max,m.rk?RNK[m.rk].col:'#9be564');
}
function drawNode(n){if(n.hp<=0)return;const n0=n;shadow(n.x,n.y+12,16,5);if(n.hurtT>0)cx.filter='brightness(2)';
  if(n.ore)drawArt(oreArt(n),n.x,n.y+16);else putPose(posed('no'+(n.kind==='coral'),50,50,25,30,()=>{const n={x:0,y:0,kind:n0.kind};if(n.kind==='coral'){cx.strokeStyle='#ff8fab';cx.lineCap='round';cx.lineWidth=6;cx.beginPath();cx.moveTo(n.x,n.y+10);cx.lineTo(n.x,n.y-14);cx.moveTo(n.x,n.y);cx.lineTo(n.x-10,n.y-10);cx.moveTo(n.x,n.y-4);cx.lineTo(n.x+11,n.y-16);cx.stroke();cx.strokeStyle='#ffc2d1';cx.lineWidth=2;cx.stroke();}
  else{circle(n.x,n.y,14,'#3c096c');circle(n.x,n.y-2,9,'#9d4edd');circle(n.x-3,n.y-5,3,'#e0aaff');}}),n.x,n.y);
  cx.filter='none';if(n.hp<n.max)hpBar(n.x,n.y-(n.ore?36:26),26,n.hp/n.max,'#ffc2d1');}
function drawPortal(p,rgb,lbl,on){const a=on?1:0.25;cx.save();cx.globalAlpha=a;
  for(let k=0;k<3;k++){cx.strokeStyle=`rgba(${rgb},${0.9-k*0.25})`;cx.lineWidth=4-k;cx.beginPath();cx.ellipse(p.x,p.y,22+k*7,30+k*8,0,time*(2+k)+k,time*(2+k)+k+Math.PI*1.4);cx.stroke();}
  const g=cx.createRadialGradient(p.x,p.y,2,p.x,p.y,26);g.addColorStop(0,'rgba(255,255,255,0.9)');g.addColorStop(1,`rgba(${rgb},0.1)`);cx.fillStyle=g;cx.beginPath();cx.ellipse(p.x,p.y,18,26,0,0,7);cx.fill();
  if(on&&Math.random()<0.3)emit(p.x+rnd(-20,20),p.y+rnd(-26,26),1,`rgb(${rgb})`,20,0.7,2,-40);
  if(on)olabel(lbl,p.x,p.y-46,11,`rgb(${rgb})`);cx.restore();}
function drawChest(c0){shadow(c0.x,c0.y+12,20,5);putPose(posed('ch'+!!c0.open,48,44,24,28,()=>{const c={x:0,y:0,open:c0.open};cx.fillStyle=c.open?'#6b4f2a':'#9c6b3c';cx.fillRect(c.x-16,c.y-8,32,20);cx.fillStyle=c.open?'#3d2c2e':'#7f5539';cx.fillRect(c.x-17,c.y-16,34,10);cx.fillStyle='#c98f54';cx.fillRect(c.x-16,c.y-14,30,2.6);cx.fillStyle='#ffd166';cx.fillRect(c.x-3,c.y-8,6,8);}),c0.x,c0.y);const c=c0;
  if(!c.open&&Math.random()<0.05)emit(c.x+rnd(-14,14),c.y-16,1,'#ffd166',20,0.7,2,-30);}
function drawMotherTele(b){const a=b.atk;if(!a)return;
  if(a.type==='bite'&&a.phase==='tele'){cx.save();cx.translate(b.x,b.y);cx.rotate(Math.atan2(a.dy,a.dx));cx.fillStyle='rgba(255,93,115,0.22)';cx.fillRect(0,-b.r,350,b.r*2);cx.strokeStyle='rgba(255,93,115,0.9)';cx.lineWidth=4;for(let k=0;k<5;k++){const o=((time*300)+k*70)%350;cx.beginPath();cx.moveTo(o,-14);cx.lineTo(o+14,0);cx.lineTo(o,14);cx.stroke();}cx.restore();}
  if(a.type==='beam'){const l=a.lock?a:lureOf(b),go=a.phase==='go';cx.save();cx.lineCap='butt';for(const g of beamAngles(a)){const x=l.x+Math.cos(g)*1300,y=l.y+Math.sin(g)*1300;cx.strokeStyle=go?`rgba(255,224,102,${a.t/0.35})`:a.lock?'rgba(255,93,115,0.5)':'rgba(255,224,102,0.25)';cx.lineWidth=go?26:a.lock?14:6;cx.beginPath();cx.moveTo(l.x,l.y);cx.lineTo(x,y);cx.stroke();if(go){cx.strokeStyle=`rgba(255,255,255,${a.t/0.35})`;cx.lineWidth=10;cx.stroke();}}cx.restore();}}
function drawStance(b,R){if(!b.stance)return;const col=SK[b.stance.skill].col;cx.save();cx.strokeStyle=col;cx.lineWidth=4;cx.beginPath();cx.arc(b.x,b.y,R+12+Math.sin(time*10)*3,0,7);cx.stroke();cx.restore();olabel('COUNTERING '+SK[b.stance.skill].name.toUpperCase(),b.x,b.y+R+34,12,col);}
function drawSerpentTele(b){const a=b.atk;if(!a)return;
  if(a.type==='wave'){const x0=a.left?2.4*T:D.w-1.2*T,k=1-a.t/a.T;cx.fillStyle=`rgba(76,201,240,${0.15+0.25*k})`;cx.fillRect(x0-14,1.2*T,28,D.h-2.4*T);cx.fillStyle='rgba(6,214,160,0.25)';cx.fillRect(a.left?2.4*T:0,a.gap-70,D.w,140);
    olabel('SAFE GAP',D.w/2,a.gap+5,12,'#06d6a0');}
  if(a.type==='spout')for(const s of a.spots){if(!s.on||s.done)continue;const k=1-s.t/s.T;cx.beginPath();cx.arc(s.x,s.y,s.r,0,7);cx.fillStyle='rgba(76,201,240,0.12)';cx.fill();cx.beginPath();cx.arc(s.x,s.y,s.r*k,0,7);cx.fillStyle='rgba(76,201,240,0.3)';cx.fill();cx.strokeStyle='#4cc9f0';cx.lineWidth=3;cx.beginPath();cx.arc(s.x,s.y,s.r,0,7);cx.stroke();}
  if(a.type==='lunge'&&a.phase==='tele'){cx.save();cx.translate(b.x,b.y);cx.rotate(b.ang);cx.fillStyle='rgba(255,93,115,0.18)';cx.fillRect(0,-b.r,360,b.r*2);cx.strokeStyle='rgba(255,93,115,0.8)';cx.lineWidth=4;for(let k=0;k<5;k++){const ox=((time*300)+k*72)%360;cx.beginPath();cx.moveTo(ox,-14);cx.lineTo(ox+14,0);cx.lineTo(ox,14);cx.stroke();}cx.restore();}}
function drawFx(){
  for(const f of fx){
    if(f.type==='arc'){const k=f.t/0.16;cx.save();cx.globalCompositeOperation='lighter';cx.strokeStyle=f.col||'#ffd166';cx.globalAlpha=k;cx.lineWidth=10*k+2;const rk=f.k||1;cx.beginPath();cx.arc(f.x,f.y,50*rk,f.a-1.15,f.a+1.15);cx.stroke();cx.strokeStyle='#ffffff';cx.lineWidth=3;cx.beginPath();cx.arc(f.x,f.y,44*rk,f.a-0.9,f.a+0.9);cx.stroke();cx.restore();}
    if((f.type==='arcline'||f.type==='jet')&&drawArtFx(f))continue;
    if(f.type==='spin'){const k=f.t/0.32,a=(1-k)*12;cx.save();cx.globalCompositeOperation='lighter';for(let q=0;q<2;q++){cx.strokeStyle=f.col;cx.globalAlpha=k;cx.lineWidth=12*k+3;cx.beginPath();cx.arc(f.x,f.y,f.r*0.85,a+q*Math.PI,a+q*Math.PI+2.2);cx.stroke();cx.strokeStyle='#ffffff';cx.lineWidth=3;cx.stroke();}cx.restore();}
    if(f.type==='boom'){cx.strokeStyle=`rgba(${f.col},${f.t/0.35})`;cx.lineWidth=10;cx.beginPath();cx.arc(f.x,f.y,f.r*(1.35-f.t),0,7);cx.stroke();}
    if(f.type==='ghost'){cx.globalAlpha=f.t*2;const img=(f.fl?PSPRL:PSPR)[0];cx.filter='hue-rotate(60deg) brightness(1.4)';putSpr(img,f.x,f.y+9);cx.filter='none';cx.globalAlpha=1;}
    if(f.type==='wave'){const k=f.t/0.4,rr=60+(1-k)*110;cx.save();cx.globalCompositeOperation='lighter';cx.strokeStyle=`rgba(72,202,228,${k})`;cx.lineWidth=16*k+4;cx.beginPath();cx.arc(f.x,f.y,rr,f.a-0.85,f.a+0.85);cx.stroke();cx.strokeStyle=`rgba(255,255,255,${k})`;cx.lineWidth=3;cx.beginPath();cx.arc(f.x,f.y,rr-10,f.a-0.7,f.a+0.7);cx.stroke();cx.restore();}
    if(f.type==='bolt'){const k=f.t/0.3;cx.save();cx.globalCompositeOperation='lighter';cx.strokeStyle=`rgba(255,230,102,${k})`;cx.lineWidth=5;cx.beginPath();let bx=f.x+rnd(-20,20),by=f.y-260;cx.moveTo(bx,by);while(by<f.y){by+=26;bx=f.x+rnd(-14,14)*(1-(by-f.y+260)/260+0.3);cx.lineTo(bx,by);}cx.lineTo(f.x,f.y);cx.stroke();cx.strokeStyle=`rgba(255,255,255,${k})`;cx.lineWidth=2;cx.stroke();glow(f.x,f.y,50,'255,230,102',0.6*k);cx.restore();}
    if(f.type==='ring'){cx.strokeStyle=`rgba(${f.col},${f.t/0.35})`;cx.lineWidth=6;cx.beginPath();cx.arc(f.x,f.y,40+(0.35-f.t)*200,0,7);cx.stroke();}
  }
  for(const p of proj){
    if(p.from!=='b')drawPlayerProj(p);
    else if(p.spine){const k=Math.hypot(p.vx,p.vy)||1;strk(cx,'#3a2360',5,p.x-p.vx/k*9,p.y-p.vy/k*9,p.x+p.vx/k*7,p.y+p.vy/k*7);strk(cx,'#d9b8ff',2.4,p.x-p.vx/k*8,p.y-p.vy/k*8,p.x+p.vx/k*6,p.y+p.vy/k*6);}
    else if(p.rock){circle(p.x,p.y,p.r,'#6c5a50');circle(p.x-3,p.y-3,4,'#8d8579');}
    else if(p.ink){circle(p.x,p.y,p.r,'#9d4edd');circle(p.x-2,p.y-2,3,'#e0aaff');}
    else if(p.wave){circle(p.x,p.y,p.r,'rgba(144,224,239,0.9)');circle(p.x-3,p.y-4,4,'#ffffff');}
    else circle(p.x,p.y,p.r,p.src==='counter'?'#ff5d73':'#90e0ef');
  }
  for(const p of parts){const q=clamp(p.life/p.max,0,1);cx.globalAlpha=p.smoke?(q>0.5?0.55:0.3):1;cx.fillStyle=p.col;const s=p.smoke?p.size*(1+(1-q)*2):Math.max(PS,Math.round(p.size*1.2*(q>0.6?1:q>0.3?0.7:0.4)/PS)*PS);if(p.smoke){cx.beginPath();cx.arc(p.x,p.y,s,0,7);cx.fill();}else cx.fillRect(p.x-s/2,p.y-s/2,s,s);}cx.globalAlpha=1;
  for(const t of texts){const age=1-t.t/t.T,sc=age<0.15?1+(0.15-age)*4:1;cx.globalAlpha=Math.min(1,t.t*2);olabel(t.s,t.x,t.y,(t.big?17:13)*sc,t.c);cx.globalAlpha=1;}
}
/* what Act will do. The big button already says it, so this stays small: a frame on the bed, a little sign over anything else,
   and nothing while a reward is rising there or the golden arrow stands on the same thing */
function drawActTag(act){if(!act||act.x===undefined)return;
  if(act.farm){const q=6,a=act.bx-T/2+1,b=act.by-T/2+1,w=T-2;cx.globalAlpha=0.75+Math.sin(time*5)*0.25;for(const [c,o] of [['#3a1f0d',0],['#ffe89a',PS]]){cx.fillStyle=c;const t=PS,L=q+4;for(const [X,Y,sx,sy] of [[a,b,1,1],[a+w,b,-1,1],[a,b+w,1,-1],[a+w,b+w,-1,-1]]){const R=(x,y,m,n)=>cx.fillRect(sx>0?X+x:X-x-m,sy>0?Y+y:Y-y-n,m,n);R(o,o,L-o,t);R(o,o,t,L-o);}}cx.globalAlpha=1;if(act.farm!=='wait'&&act.farm!=='none')return;}
  if(Math.abs(act.x-P.x)<34&&act.y>P.y-66&&act.y<P.y+14)return;
  if(texts.some(t=>Math.abs(t.x-act.x)<110&&Math.abs(t.y-act.y)<80))return;const g=goalNow&&HM===S&&scene==='island'&&goalNow(),p=g&&placeOf(g);if(p&&Math.abs(p.x-act.x)<30&&Math.abs(p.y-act.y)<60)return;
  const bob=[0,1,2,1][beat(4,5)]*PS/2,y=act.y-4;cx.font='800 9.5px system-ui';const w=cx.measureText(act.l).width+12;
  rrg(cx,act.x-w/2,y-8+bob,w,14,4);cx.fillStyle='rgba(42,21,8,0.82)';cx.fill();cx.fillRect(act.x-3,y+6+bob,6,2);cx.fillRect(act.x-1,y+8+bob,2,2);label(act.l,act.x,y+2.4+bob,9.5,'#fff3d6','center',800);}
function drawAdditive(dn){
  cx.save();cx.globalCompositeOperation='lighter';
  if(scene==='dungeon'&&D){const acc=D.th.acc;for(const k of D.lights)glow(k.x,k.y,(k.wall?52:60)+Math.sin(time*2+k.x)*6,k.rgb,k.wall?0.42:0.3);
    const exitOn=!D.boss||!D.boss.alive;if(exitOn)glow(D.exit.x,D.exit.y,80,'76,201,240',0.35);if(D.wells)for(const w of D.wells)glow(w.x,w.y-10,60,hexRgb(ELS[w.el].col).join(),0.45);for(const o of D.lava||[])if(!o.c)glow(o.x,o.y,o.r*1.5,'255,120,50',0.34);if(D.anvil)glow(D.anvil.x,D.anvil.y-16,60,'255,160,70',0.5);if(D.cleared&&!noDown(D.floor))glow(D.down.x,D.down.y,80,'199,125,255',0.4);
    for(const n of D.nodes)if(n.hp>0&&n.kind==='pearl')glow(n.x,n.y,40,'157,78,221',0.4);else if(n.hp>0&&n.ore&&['gem','auore','cuore'].includes(n.kind))glow(n.x,n.y-6,n.kind==='gem'?44:30,n.kind==='gem'?'92,225,255':n.kind==='auore'?'255,216,74':'255,154,74',0.3);
    if(D.boss&&D.boss.alive&&D.boss.kind==='mother'){const b=D.boss,l=lureOf(b),red=b.atk&&b.atk.phase==='tele';glow(l.x,l.y,60+Math.sin(time*5)*6,red?'255,93,115':'255,224,102',0.75);}
    else if(D.boss&&D.boss.alive&&D.boss.kind==='keeper'){const b=D.boss;glow(b.x,b.y-b.r*2.2,54+Math.sin(time*4)*5,b.enraged?'255,122,74':'89,224,200',0.4);}
    else if(D.boss&&D.boss.alive&&D.boss.kind==='titan'){const b=D.boss,r=shNow(b);glow(b.x,b.y-60,r?90:70,r?hexRgb(ELS[REACT[r].b].col).join():'255,93,115',b.heal?0.2:0.42);}
    else if(D.boss&&D.boss.alive){const b=D.boss;glow(b.x,b.y-6,50,b.kind==='serpent'?'72,202,228':'255,214,10',0.28);if(b.stance)glow(b.x,b.y,90,'255,255,255',0.12);}
    for(const m of D.mobs)if(m.hp>0&&m.t==='angler')glow(m.x+(m.face||(P.x<m.x?-1:1))*24,m.y-26,26,'255,224,102',0.5);
    for(const p of proj)if(p.from==='p'&&p.look!=='arrow')glow(p.x,p.y,24,'144,224,239',0.45);else if(p.from==='b'&&!p.rock)glow(p.x,p.y,26,p.src==='counter'?'255,93,115':'144,224,239',0.5);}
  else if(VIN){const w=Math.max(dn.night,dn.dusk*0.5);if(w>0.05)gardenGlow(w);}
  else if(scene==='island'){const n=dn.night,w=Math.max(n,dn.dusk*0.72),h=island.house;
    if(w>0.05){if(island.stove)glow(island.stove.x,island.stove.y,64,'255,155,65',0.22*w);
      if(h){for(const wx of [h.x+h.w*0.15+13,h.x+h.w*0.68+13])glow(wx,h.y+h.h*0.48+12,58,'255,204,125',0.58*w);glow(h.x+h.w/2,h.y+h.h-4,56,'255,190,110',0.32*w);}
      const fg=island.forge;if(fg)glow(fg.x+fg.w/2,fg.y+fg.h-12,68,'247,135,20',0.42*w);
      const pr=island.pier;if(pr)for(const lx of [pr.x-26,pr.x+27])glow(lx,pr.y+82,52,'255,210,120',0.48*w);
      if(island.stall)glow(island.stall.x,island.stall.y-16,56,'255,206,125',0.32*w);
      if(island.cave)glow(island.cave.x,island.cave.y+10,64,'178,118,255',0.34*w);
      {const m=ISLES[island.type].mount;if(m)glow(m.x*T,(m.y-5.4)*T,125,'255,115,45',0.58*w);}
      gardenGlow(w);
      for(const f of flies){const tw=Math.sin(time*3.2+f.ph*2)*0.5+0.5;glow(f.x,f.y,16,'215,255,135',0.78*w*tw);}}}
  else if(scene==='house'&&Math.max(dn.night,dn.dusk*0.5)>0.05){const w=Math.max(dn.night,dn.dusk*0.5);for(const p of hPl()){const f=FURN[p.t];if(!f.glow||p.of)continue;const r=furnRect(p);glow(r.x+r.w/2,r.y+10,74,f.glow,0.48*w);}}
  cx.restore();
}
function drawRain(){if(!S.rain||VIN||scene==='dungeon'||scene==='house')return;cx.strokeStyle='rgba(200,220,255,0.5)';cx.lineWidth=1.5;for(let i=0;i<90;i++){const x=((i*97+time*60)%(W+60))-30,y=((i*53+time*620)%(H+40))-20;cx.beginPath();cx.moveTo(x,y);cx.lineTo(x-5,y+14);cx.stroke();}cx.fillStyle='rgba(30,40,70,0.18)';cx.fillRect(0,0,W,H);}

/* ---------- world render ---------- */
function setCamera(){const ox=camX,oy=camY,oz=zoom;setCam1();camPan(ox,oy,oz);}
function setCam1(){
  if(PHO&&PHO.all){setZoom(1);camX=PHO.x;camY=PHO.y;}
  else if(PHO&&!started){}
  else if(scene==='house')houseCam();
  else if(VIN&&!buildMode)insideCam(VIN);
  else if(EYE===2&&scene==='island'&&lookCam()){}
  else if(!started){/* the welcome screen drifts slowly over the island */setZoom(homeSize());const vw=W/zoom,vh=H/zoom,q=time*0.05,b=island.pier,c=Math.sin(q);camX=Math.round(clamp(b.x-vw/2+c*9*T,0,Math.max(0,island.w-vw))/PS)*PS;camY=Math.round(clamp(b.y-vh*0.62-(1-Math.cos(q))*3*T,0,Math.max(0,island.h-vh))/PS)*PS;}
  else if(scene==='island'&&buildMode&&gCam){setZoom(sizeFor(gZoom,1));const L=land(),vh=L?H:H-(renderGarden.h||210),vw=L&&!gMini()?W-292:W;camX=Math.round((gCam.x-vw/2/zoom)/PS)*PS;camY=Math.round((gCam.y-vh/2/zoom)/PS)*PS;}
  else if(scene==='island'&&EYE){setZoom([8,4,2,1].find(n=>island.w/PS*n<=cv.width*1.25&&island.h/PS*n<=cv.height*1.25)||1);camX=Math.round((island.w-W/zoom)/2/PS)*PS;camY=Math.round((island.h-H/zoom)/2/PS)*PS;}
  else{setZoom(FISHING&&scene==='island'?fishSize():playSize());const B=scene==='island'?island:D,vw=W/zoom,vh=H/zoom,effH=B.h;camX=B.w<vw&&!(scene==='dungeon'&&land())?(B.w-vw)/2:scene==='dungeon'&&land()?clamp(P.x-vw*.44,-60,B.w-vw+Math.min(260,vw*.3)):clamp(P.x-vw/2,-60,B.w-vw+60);camY=effH<vh?(effH-vh)/2-30:clamp(P.y-20-vh/2,-60,effH-vh+60);bossCam(vw,vh,effH);fishCam(vw,vh,B);camX=Math.round(camX/PS)*PS;camY=Math.round(camY/PS)*PS;}
}
function worldT(){cx.translate(shX,shY);cx.scale(zoom,zoom);cx.translate(-camX,-camY);}
function drawWorld(){
  insideSet();const dn=dayInfo();setCamera();shX=Math.round((Math.random()-0.5)*shake/PX)*PX;shY=Math.round((Math.random()-0.5)*shake/PX)*PX;
  cx=pcx;pcx.setTransform(1/PX,0,0,1/PX,0,0);pcx.imageSmoothingEnabled=false;deferText=true;textQ.length=0;
  cx.fillStyle=scene==='island'?'#13618f':scene==='house'?'#1c110c':'#0b0812';cx.fillRect(0,0,W+PX*4,H+PX*4);
  cx.save();worldT();const ents=[];
  if(scene==='island'){if(VIN)drawInside(VIN);else{drawWater();drawBG(islandBG);drawFoam();drawGround();drawPier();drawDigs();drawFarm();}cropEnts(ents);barnEnts(ents);{const I=island,E=(y,d)=>ents.push({y,d});const X=(k,y,d)=>!HM.st[k]||!stSeen(k)?0:turnedNow(k)?E((HM.st[k][1]+sd(k).h)*T-8,()=>drawTurned(k)):E(y,d);if(I.house)X('house',I.house.y+I.house.h-4,drawHouseOut);if(!VIN&&ISLES[I.type].mount)E((ISLES[I.type].mount.y+ISLES[I.type].mount.ry)*T-6,drawMount);X('forge',I.forge.y+I.forge.h-2,drawForge);if(HM.st.forge&&!turnedNow('forge')&&stSeen('forge'))E(I.forge.y+I.forge.h+4,drawAnvil);if(I.nbench)X('nbench',I.nbench.y+2,drawNanaBench);X('cave',I.cave.y+40,atLost()?()=>drawPeak(I.cave.x,I.cave.y+48):drawCave);landEnts(ents);if(I.stove)X('stove',I.stove.y+16,drawStove);X('bin',I.bin.y+14,drawBin);if(HM===S&&washN()&&inSpot(washAt().x,washAt().y))E(washAt().y,drawWash);X('stall',I.stall.y,drawStall);}gardenEnts(ents);houseEnts(ents);kidEnts(ents);palEnts(ents);xEnts(ents);funEnts(ents);secretEnts(ents);for(const id in NPCS)if(npcState[id].vis&&inSpot(npcState[id].x,npcState[id].y))ents.push({y:npcState[id].y,d:()=>drawNPC(id)});}
  else if(scene==='house'){drawBack();drawHouseInterior();houseEntities(ents);palEnts(ents);wedEnts(ents);}
  else if(D){drawBG(D.bg);const exitOn=!D.boss||!D.boss.alive;drawPortal(D.exit,'76,201,240','HOME',exitOn);if(VF(D.floor))volcDraw(ents);if(!noDown(D.floor))drawPortal(D.down,'199,125,255',VF(D.floor)?`LEVEL ${vLvl(D.floor)+1}`:`B${D.floor+1}`,D.cleared);if(D.wells)for(const w of D.wells)ents.push({y:w.y,d:()=>drawWell(w.el,true,w.x,w.y)});
    if(D.hall)hallEnts(ents);drawZones();drawFoeRings();drawRings();if(D.boss&&D.boss.alive&&D.boss.kind==='keeper')drawEar(D.boss);brewEnts(ents);cartEnts(ents);if(D.gongs)for(const z of D.gongs)ents.push({y:z.y,d:()=>drawGong(z)});if(D.chest)drawChest(D.chest);for(const o of D.rocks)if(o.x>camX-90&&o.x<camX+W/zoom+90&&o.y>camY-60&&o.y<camY+H/zoom+130)ents.push({y:o.y,d:()=>drawProp(o)});for(const n of D.nodes)if(n.hp>0)ents.push({y:n.y,d:()=>drawNode(n)});for(const m of D.mobs)if(m.hp>0)ents.push({y:m.y,d:()=>{drawMob(m);if(!hid(m))drawStatus(m);}});
    if(D.braz)for(const z of D.braz)ents.push({y:z.y,d:()=>drawBraz(z)});if(D.boss&&D.boss.alive){if(D.boss.kind==='serpent'){drawSerpentTele(D.boss);ents.push({y:D.boss.y,d:()=>drawSerpent(D.boss)});}else if(D.boss.kind==='mother'){drawMotherTele(D.boss);ents.push({y:D.boss.y,d:()=>drawMother(D.boss)});}else if(D.boss.kind==='keeper')ents.push({y:D.boss.y,d:()=>drawKeeper(D.boss)});else if(D.boss.kind==='titan')ents.push({y:D.boss.y,d:()=>drawTitan(D.boss)});else ents.push({y:D.boss.y,d:()=>drawWarden(D.boss)});}else if(D.boss&&D.boss.sit)ents.push({y:D.boss.y,d:()=>drawKeeper(D.boss)});}
  if((!buildMode||scene==='island')&&EYE!==2&&!(PHO&&PHO.hide))ents.push({y:sitting()?sitY(P.sit):P.y,d:()=>{drawSpin(0);drawPlayer();if(CSHOW)capeSign(P.x,P.y,CSHOW.k,CSHOW.t);drawTool();drawSpin(1);}});if(!buildMode&&!(PHO&&PHO.hide))coEnts(ents);if(flatOn()){ents.length=0;drawFlat();}ents.sort((a,b)=>a.y-b.y);for(const e of ents)e.d();if(VIN)insideDoors(VIN);else if(scene==='island'&&!flatOn()){drawFalls();drawChimneySmoke();}
  if(scene==='house')drawBuildGhost();else{drawGardenGrid();planDraw();selDraw();footDraw();}
  drawFx();if(D&&D.hall)hallOver();if(started&&!PHO)drawGuide();if(scene==='island'&&!VIN){drawFlies(dn.night);drawClouds();if(FISHING&&FISHING.phase!=='done')drawBobber();}
  cx.restore();
  if(INS.f>0){cx.globalAlpha=Math.min(1,Math.ceil(INS.f*5)/5);cx.fillStyle='#1c3233';cx.fillRect(0,0,W+PX*4,H+PX*4);cx.globalAlpha=1;}
  if(vivid()){cx.globalCompositeOperation='soft-light';cx.globalAlpha=0.38;cx.drawImage(pix,0,0,pix.width*PX,pix.height*PX);cx.globalAlpha=1;cx.globalCompositeOperation='source-over';}
  if(scene==='dungeon'&&D){const mb=D.boss&&D.boss.alive&&D.boss.kind==='mother'?D.boss:null,dk=mb?mb.dark:0;const L=[{x:P.x,y:P.y-10,r:(pot('pnight')?310:190)+ringPerk('glow')-dk*85+Math.sin(time*7)*6},...(CO.run?mates():[]).map(o=>({x:o.x,y:o.y-10,r:150-dk*70})),...D.lights.map(k=>({x:k.x,y:k.y,r:k.r*(1+Math.sin(time*3+k.x)*0.04),a:0.85*(1-dk)+0.01})),...proj.filter(p=>p.from==='b').map(p=>({x:p.x,y:p.y,r:50,a:0.6})),...D.mobs.filter(m=>m.hp>0&&(m.t==='angler'||m.t==='jelly'||m.t==='chimer')).map(m=>({x:m.x+(m.t==='angler'?(m.face||(P.x<m.x?-1:1))*24:0),y:m.y-14,r:m.t==='angler'?62:54,a:0.65}))];
    if(D.braz)for(const z of D.braz)if(z.t>0)L.push({x:z.x,y:z.y-20,r:330+Math.sin(time*8+z.x)*8});
    if(D.boss&&D.boss.sit)L.push({x:D.boss.x,y:D.boss.y-50,r:210});if(!D.boss||!D.boss.alive)L.push({x:D.exit.x,y:D.exit.y,r:150});if(D.cleared||noDown(D.floor)&&!D.hall)L.push({x:D.down.x,y:D.down.y,r:150});if(mb){const l=lureOf(mb);L.push({x:l.x,y:l.y,r:90,a:0.9},{x:mb.x,y:mb.y-50,r:230,a:0.85*(1-dk)+0.01});}else if(D.boss&&D.boss.alive)L.push({x:D.boss.x,y:D.boss.y-50,r:230,a:0.85});
    {const dk2=darkOf(D.th.dark)*(1-dk)+dk*Math.max(0.5,LT().max);if(LT().lift){cx.globalCompositeOperation='screen';cx.fillStyle=`rgba(190,205,235,${LT().lift*(1-dk)})`;cx.fillRect(0,0,W,H);cx.globalCompositeOperation='source-over';}lightPass(`rgba(6,2,16,${dk2})`,L);}}
  else{if(scene==='island'&&!VIN&&!S.rain){
      if(dn.dusk>0.02){const g=cx.createLinearGradient(0,0,0,H);g.addColorStop(0,`rgba(255,148,72,${(0.22*dn.dusk).toFixed(2)})`);g.addColorStop(0.55,`rgba(255,122,82,${(0.14*dn.dusk).toFixed(2)})`);g.addColorStop(1,`rgba(98,52,108,${(0.16*dn.dusk).toFixed(2)})`);cx.fillStyle=g;cx.fillRect(0,0,W,H);}
      else if(dn.dawn>0.02){const g=cx.createLinearGradient(0,0,0,H);g.addColorStop(0,`rgba(255,196,138,${(0.16*dn.dawn).toFixed(2)})`);g.addColorStop(0.6,`rgba(255,168,145,${(0.08*dn.dawn).toFixed(2)})`);g.addColorStop(1,'rgba(110,135,195,0.04)');cx.fillStyle=g;cx.fillRect(0,0,W,H);}
    }
    if(dn.night>0.02){const L=[{x:P.x,y:P.y-10,r:136}];if(VIN)gardenLights((x,y,g)=>L.push({x,y,r:g[1],a:0.75}));else if(scene==='island'){const h=island.house,f=island.forge,pr=island.pier;{const m=ISLES[island.type].mount;if(m)L.push({x:m.x*T,y:(m.y-5.4)*T,r:190,a:0.9});}if(island.stove)L.push({x:island.stove.x,y:island.stove.y,r:96,a:0.75});if(h)L.push({x:h.x+h.w/2,y:h.y+h.h*0.6,r:145,a:0.85});if(pr)for(const lx of [pr.x-26,pr.x+27])L.push({x:lx,y:pr.y+82,r:105,a:0.78});L.push({x:island.cave.x,y:island.cave.y,r:128,a:0.65},{x:island.stall.x,y:island.stall.y-20,r:100,a:0.68},{x:f.x+f.w/2,y:f.y+f.h,r:120,a:0.82});gardenLights((x,y,g)=>L.push({x,y,r:g[1],a:0.78}));if(HUNT)for(const o of HUNT.l){const p=huntPos(o);L.push({x:p.x,y:p.y-22,r:o.on?150:46,a:o.on?0.9:0.45});}secretLights(L);}
      else for(const p of hPl()){if(FURN[p.t].glow&&!p.of){const r2=furnRect(p);L.push({x:r2.x+r2.w/2,y:r2.y+10,r:155});}}
      lightPass(`rgba(10,18,50,${(scene==='house'||VIN?0.45:0.58)*[1,0.8,0.4][UIP.light]*dn.night})`,L);}
    drawRain();drawAir();}
  cx.save();worldT();drawAdditive(dn);if(scene==='island')xGlow(dn);cx.restore();
  /* the finished picture, enlarged in whole steps */
  deferText=false;cx=MAINCX;cx.setTransform(1,0,0,1,0,0);cx.imageSmoothingEnabled=false;cx.drawImage(pix,0,0,pix.width*PN,pix.height*PN);cx.setTransform(DPR,0,0,DPR,0,0);cx.imageSmoothingEnabled=true;
  if(PHO){textQ.length=0;TAGS.length=0;SIGNQ.length=0;}else flushText();
  cx.save();worldT();if(!dead&&!paused&&!PHO&&!FISHING&&!EYE){const a=getAct();if(!a||!a.hand)drawActTag(a);}cx.restore();
  return dn;
}

/* --- HD Sprite & Sheet Overlay (256x256, 4x4 grid, 64x64 frames) --- */
(function(){
  const load = (p) => { const im = new Image(); im.src = p; return im; };
  window.TB_SHEETS = {
    playerWalk: load('assets/sprites/player_walk.png'),
    terrain:    load('assets/tilesets/terrain_shore_tileset.png'),
    buildings:  load('assets/tilesets/buildings_sheet.png'),
    props:      load('assets/tilesets/props_trees_sheet.png')
  };
  const _origDrawArtsPlayer = (typeof drawArtsPlayer === 'function') ? drawArtsPlayer : null;
  if (_origDrawArtsPlayer) {
    drawArtsPlayer = function() {
      const im = window.TB_SHEETS.playerWalk;
      if (!im || !im.complete || !im.naturalWidth) return _origDrawArtsPlayer();
      const d = (P.dir !== undefined ? P.dir : P.face);
      const map = { down:0, left:1, right:2, up:3, s:0, a:1, d:2, w:3 };
      let row = 0;
      if (typeof d === 'string' && d.toLowerCase() in map) row = map[d.toLowerCase()];
      else if (typeof d === 'number') row = Math.max(0, Math.min(3, d|0));
      const moving = !!(P.moving || P.walk || (Math.hypot(P.vx||0, P.vy||0) > 0.1));
      const _pt = (typeof time === 'number' ? time : performance.now()/1000);
      const _pbob = moving ? 0 : Math.round(Math.sin(_pt * 2.8) * 1);
      const col = moving ? (Math.floor(_pt * 8) % 4) : 0;
      const prev = cx.imageSmoothingEnabled;
      cx.imageSmoothingEnabled = false;
      cx.drawImage(im, col * 64, row * 64, 64, 64, Math.round(P.x - 32), Math.round(P.y - 63 + _pbob), 64, 64);
      cx.imageSmoothingEnabled = prev;
    };
  }
})();

/* --- Batch 5: NPC & Animal Sheet Overlay --- */
(function(){
  const load = (p) => { const im = new Image(); im.src = p; return im; };
  window.TB_SHEETS = window.TB_SHEETS || {};
  window.TB_SHEETS.npcs = load('assets/sprites/npcs_sheet.png');
  window.TB_SHEETS.animals = load('assets/sprites/animals_sheet.png');

  const _origDrawNPC = (typeof drawNPC === 'function') ? drawNPC : null;
  if (_origDrawNPC) {
    const npcRows = { mira: 0, teo: 1, marco: 2 };
    drawNPC = function(id) {
      const im = window.TB_SHEETS.npcs;
      const st = (typeof npcState !== 'undefined') ? npcState[id] : null;
      const key = String(id || '').toLowerCase();
      const row = Object.prototype.hasOwnProperty.call(npcRows, key) ? npcRows[key] : -1;
      if (!im || !im.complete || !im.naturalWidth || !st || row < 0) {
        return _origDrawNPC(id);
      }
      const cols = 4, cw = Math.floor(im.naturalWidth / cols), ch = Math.floor(im.naturalHeight / 3);
      const t = (typeof time === 'number') ? time : performance.now() / 1000;
      const bob = st.moving ? 0 : Math.round(Math.sin(t * 2.5 + (key.charCodeAt(0) || 0)) * 1);
      const col = st.moving ? (Math.floor(t * 6) % cols) : (Math.floor(t * 1.2) % 2 === 0 ? 0 : 1);
      const prev = cx.imageSmoothingEnabled;
      cx.imageSmoothingEnabled = false;
      cx.drawImage(im, col * cw, row * ch, cw, ch, Math.round(st.x - 32), Math.round(st.y - 63 + bob), 64, 64);
      cx.imageSmoothingEnabled = prev;
    };
  }
})();
