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
  const x0=camX-80,y0=camY-80,w=W/zoom+160,h=H/zoom+160,I=island;
  cx.fillStyle='#1872a4';cx.fillRect(x0,y0,w,h);
  cx.strokeStyle='#2a84b2';cx.lineWidth=2;
  for(let y=Math.floor(y0/34)*34;y<y0+h;y+=34){cx.beginPath();for(let x=x0;x<=x0+w;x+=24){const yy=y+Math.sin(x*0.03+time*1.4+y)*4;if(x===x0)cx.moveTo(x,yy);else cx.lineTo(x,yy);}cx.stroke();}
  for(let i=0;i<30;i++){const sx=((i*263)%1400)-200,sy=((i*157)%1200)-200,tw=Math.sin(time*3+i)*0.5+0.5;if(tw>0.75){cx.fillStyle=tw>0.9?'#d8f4ff':'#7cc4de';cx.fillRect(sx,sy,3,3);}}
}
/* waves that roll in and fade on the sand */
function drawFoam(){const x0=camX-20,x1=camX+W/zoom+20,y0=camY-20,y1=camY+H/zoom+20;for(let k=0;k<foam.length;k++){const u=(time*0.28+k/foam.length)%1,i=foam.length-1-Math.floor(u*foam.length),a=Math.sin(((u*foam.length)%1)*Math.PI)*(0.75-i*0.14);if(a<=0.03)continue;cx.fillStyle=`rgba(240,252,255,${(Math.ceil(a*4)/4*0.8).toFixed(2)})`;const l=foam[i];for(let n=0;n<l.length;n+=2)if(l[n]>x0&&l[n]<x1&&l[n+1]>y0&&l[n+1]<y1)cx.fillRect(l[n],l[n+1],PS,PS);}}
/* the rod in the hand, and where its line begins */
const rodTip=()=>{const v=P.view,f=P.fx<0?-1:1;return v==='d'?[P.x+44,P.y-40]:v==='u'?[P.x+14,P.y-56]:[P.x+f*42,P.y-46];};
function drawRod(){const [x,y]=rodTip(),f=P.fx<0?-1:1,v=P.view,a=P.x+(v==='d'||v==='u'?9:f*8),b=P.y-14;cx.lineCap='butt';for(const [c,w] of [['#2b1a10',6],['#f0c070',3]]){cx.strokeStyle=c;cx.lineWidth=w;cx.beginPath();cx.moveTo(a-(x-a)*0.25,b-(y-b)*0.25);cx.lineTo(x,y);cx.stroke();}box(cx,'#8a929c',a-2.5,b-2.5,5,5);}
function drawBobber(){const p=FISHAT?{x:FISHAT.x,y:FISHAT.y-150}:island.pier,F=FISHING;const by=p.y+150+Math.sin(time*4)*(F.phase==='bite'?6:2);cx.strokeStyle='rgba(255,255,255,0.6)';cx.lineWidth=1;cx.beginPath();const [rx,ry]=rodTip();cx.moveTo(rx,ry);cx.quadraticCurveTo((rx+p.x)/2,ry-6,p.x+4,by);cx.stroke();circle(p.x+4,by,5,'#ff5d73');circle(p.x+4,by-3,3,'#ffffff');if(F.phase==='bite')label('❗',p.x+4,by-14,16,'#ffd166');}
function drawNPC(id){const st=npcState[id],spr=npcSprites(id),img=sprOf(spr,{fx:st.fx||st.face,fy:st.fy||0,get view(){return st.view;},set view(v){st.view=v;}},st.moving?beat(4,10):beat(2,1.6,id.length)?5:4);
  shadow(st.x,st.y+5,15,5);putSpr(img,st.x,st.y+9);
  if(id==='nana'&&!st.moving){cx.strokeStyle='#8d6a45';cx.lineWidth=3;cx.beginPath();cx.moveTo(st.x+18,st.y-26);cx.lineTo(st.x+18,st.y+8);cx.stroke();}
  if(id==='marco'){cx.fillStyle='#495057';cx.fillRect(st.x+(st.face<0?-27.5:15),st.y-35,12.5,7.5);cx.fillStyle='#8d6a45';cx.fillRect(st.x+(st.face<0?-22.5:20),st.y-27.5,2.5,17.5);}
  if(id==='teo'){cx.strokeStyle='#6b4f2a';cx.lineWidth=2;cx.beginPath();cx.moveTo(st.x+15*st.face,st.y-15);cx.lineTo(st.x+32*st.face,st.y-72);cx.stroke();}
  if(dist(P,st)>46||buildMode)nameTag(NPCS[id].n,st.x,st.y-78,'#fff3d6',1);if(taleReady(id)&&dist(P,st)>46)label('📖',st.x+18,st.y-80+Math.sin(time*4)*2,14,'#fff');else if(bdayOf(id)&&S.gifted[id]!==S.day&&dist(P,st)>46)label('🎂',st.x+18,st.y-80+Math.sin(time*4)*2,14,'#fff');else if(S.talked[id]!==S.day&&dist(P,st)>46)label('💬',st.x+18,st.y-80+Math.sin(time*4)*2,12,'#fff');}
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
    case'trophy_warden':case'trophy_mother':case'trophy_serpent':case'statue':{shadow(x+w/2,y+h-4,12,4);cx.fillStyle='#adb5bd';cx.fillRect(x+10,y+26,20,10);cx.fillStyle='#6c757d';cx.fillRect(x+8,y+34,24,4);
      if(t==='statue'){cx.fillStyle='#ffd166';circle(x+20,y+8,6,'#ffd166');cx.fillRect(x+15,y+14,10,12);}
      else if(t==='trophy_mother'){cx.fillStyle='#2c5364';cx.beginPath();cx.ellipse(x+18,y+17,11,8,0,0,7);cx.fill();cx.fillStyle='#ffffff';cx.fillRect(x+21,y+18,2,4);cx.fillRect(x+25,y+17,2,4);circle(x+22,y+13,2,'#ffd60a');cx.strokeStyle='#2c5364';cx.lineWidth=2;cx.beginPath();cx.moveTo(x+18,y+9);cx.quadraticCurveTo(x+25,y-3,x+32,y+4);cx.stroke();circle(x+32,y+5,4,'#ffe066');}
      else if(t==='trophy_warden'){circle(x+20,y+16,10,'#5a189a');cx.fillStyle='#d4b8e8';cx.beginPath();cx.moveTo(x+12,y+10);cx.lineTo(x+10,y);cx.lineTo(x+16,y+8);cx.fill();cx.beginPath();cx.moveTo(x+28,y+10);cx.lineTo(x+30,y);cx.lineTo(x+24,y+8);cx.fill();circle(x+16,y+15,2,'#ffd60a');circle(x+24,y+15,2,'#ffd60a');}
      else{cx.strokeStyle='#2a9d8f';cx.lineWidth=7;cx.beginPath();cx.arc(x+20,y+16,8,0.3,Math.PI*1.8);cx.stroke();circle(x+27,y+9,5,'#4cc9f0');}break;}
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
function furnArt(t,w,h){const fr=t==='aquarium'?Math.floor(time%1.7333*8):0,k=t+w+fr;if(furnArts[k])return furnArts[k];const c=makeCanvas((w+24)*4/PS,(h+42)*4/PS),g=c.getContext('2d',{willReadFrequently:true}),oc=cx,ot=time,od=deferText,on=NOSH;g.scale(4/PS,4/PS);g.translate(12,30);NOSH=true;cx=g;time=fr/8;deferText=false;try{drawFurn(t,0,0,w,h);}finally{cx=oc;time=ot;deferText=od;NOSH=on;}return furnArts[k]=crisp(c,true,4);}
function drawFurnR(t,x,y,w,h,rot,mf){const note=()=>{if(t==='radio'&&Math.floor(time*2)%2)label('♪',x+6,y+10+Math.sin(time*3)*3,12,'#ffd166');};
  /* seen from above, so it may simply be turned by quarters */
  if(rot&&FURN[t].rug){cx.save();cx.translate(x+w/2,y+h/2);cx.rotate(Math.PI/2*rot);const p=rot&1?h:w,q=rot&1?w:h,i=furnArt(t,p,q);if(!FURN[t].rug)shadow(0,0,p*0.44,q*0.44);cx.drawImage(i,Math.round((-p/2-12)/PS)*PS-PS,Math.round((-q/2-30)/PS)*PS-PS,i.width*PS,i.height*PS);cx.restore();return;}
  if(!FURN[t].rug)shadow(x+w/2+2,y+h-3,w*0.44,6);if(rot&&!(rot===2&&mf)){drawArt(furnFace(t,rot),x+w/2,y+h);note();return;}
  if(rot){const m=x+w/2;cx.save();cx.translate(m,0);cx.scale(-1,1);cx.translate(-m,0);}const i=furnArt(t,w,h);cx.drawImage(i,Math.round((x-12)/PS)*PS-PS,Math.round((y-30)/PS)*PS-PS,i.width*PS,i.height*PS);if(rot)cx.restore();note();}
function houseEntities(ents){
  for(const p of S.placed){const f=FURN[p.t],r=furnRect(p);if(f.rug)drawFurnR(p.t,r.x,r.y,r.w,r.h,p.r||0);}
  for(const p of S.placed){const f=FURN[p.t];if(f.rug)continue;const r=furnRect(p);ents.push({y:r.y+r.h-6,d:()=>drawPlaced(p,r.x,r.y,r.w,r.h)});}
}
function drawBuildGhost(){if(!buildMode)return;{const R=room();gridLines(0,0,Math.floor(R.w/T),Math.floor(R.h/T)-2,[0,0,Math.floor(R.w/T),Math.floor(R.h/T)-2],T*2);}if(!buildHover||!buildSel)return;const d=fdim(buildSel,buildRot),ok=placeOK(buildSel,buildHover.x,buildHover.y,null,buildRot)&&(fStock(buildSel,buildV)>0||(!!FURN[buildSel].price&&!needWhy(fNeed(buildSel,buildV))));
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
function drawPlayer(){if(!started&&!plNow())return;
  const blink=P.inv>0&&P.dashT<=0&&Math.floor(time*20)%2===0;shadow(P.x,P.y+5,15,5);drawSelfCo();if(blink)return;if(P.down>0){drawLying(PSPR[4],P.x,P.y,1);return;}
  const f=P.fx<0?-1:1,sw=P.swing>0?P.swing/0.16:0,fr=sw>0?(sw>0.75?5:6):heroFrameNo(P,P.moving),img=sprOf(PSET,P,fr),away=P.view==='u',/* a long weapon at rest stands behind the shoulder, so it never covers the face */rest=!away&&!sw&&WEAPONS[S.weapon].hands===2;
  const held=scene==='dungeon'||WEAPONS[S.weapon].rank,wp=WEAPONS[S.weapon];const arm=()=>drawClassWeapon(wp.look?wp:{look:'blade',col:wp.col},P.x+f*(rest?18:14),P.y-17,f,sw);if(held){if(away||rest)arm();if(!away)drawOffhand(f);}
  if(FISHING&&FISHING.phase!=='done'&&away)drawRod();putSpr(img,P.x,P.y+9);if(FISHING&&FISHING.phase!=='done'&&!away)drawRod();if(held&&away)drawOffhand(f);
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
function drawMob(m){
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
  if(p){if(flash)cx.filter='brightness(2)';if(m.t==='angler'&&!m.aggro)cx.globalAlpha=0.25;putPose(p,m.x+j,o);cx.globalAlpha=1;cx.filter='none';}
  if(m.hp<m.max)hpBar(m.x,m.y-m.r-(m.t==='golem'?38:22),28,m.hp/m.max,'#9be564');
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
function wardenPic(b,a,R,f){const time=f*0.5236;
  cx.lineCap='round';for(let i=0;i<6;i++){const ang=Math.PI*0.12+i/5*Math.PI*0.76,sw=Math.sin(time*3+i*1.3)*0.25,x1=b.x+Math.cos(ang)*R*0.8,y1=b.y+Math.sin(ang)*R*0.8;let px=x1,py=y1;
    for(let k=1;k<=6;k++){const t=k/6,aa=ang+sw*t*2,nx=x1+Math.cos(aa)*R*t,ny=y1+Math.sin(aa)*R*0.7*t;cx.strokeStyle=b.enraged?'#7b2cbf':'#3c096c';cx.lineWidth=11*(1-t)+3;cx.beginPath();cx.moveTo(px,py);cx.lineTo(nx,ny);cx.stroke();px=nx;py=ny;}}
  const g=cx.createRadialGradient(b.x-12,b.y-16,4,b.x-4,b.y-6,R*1.15);g.addColorStop(0,b.enraged?'#e0aaff':'#9d4edd');g.addColorStop(1,b.enraged?'#5a189a':'#3c096c');cx.fillStyle=g;cx.beginPath();cx.arc(b.x,b.y,R,0,7);cx.fill();
  cx.strokeStyle='rgba(255,255,255,0.12)';cx.lineWidth=3;for(let k=0;k<3;k++){cx.beginPath();cx.arc(b.x,b.y-4,R*0.55+k*7,Math.PI*1.15,Math.PI*1.85);cx.stroke();}
  cx.fillStyle='#d4b8e8';for(const sd of [-1,1]){cx.beginPath();cx.moveTo(b.x+sd*R*0.55,b.y-R*0.6);cx.quadraticCurveTo(b.x+sd*R*1.05,b.y-R*1.2,b.x+sd*R*0.75,b.y-R*1.55);cx.quadraticCurveTo(b.x+sd*R*0.7,b.y-R,b.x+sd*R*0.2,b.y-R*0.8);cx.fill();}
  const angry=a&&(a.phase==='tele'||a.type==='slam'||a.type==='ring'),eye=angry?'#ff5d73':'#ffd60a';
  for(const sd of [-1,1]){cx.fillStyle=eye;cx.beginPath();cx.ellipse(b.x+sd*12,b.y-6,7,angry?4:6,sd*0.3,0,7);cx.fill();cx.fillStyle='#10002b';cx.fillRect(b.x+sd*12-1.5,b.y-11,3,10);}
  if(a){cx.fillStyle='#10002b';cx.beginPath();cx.moveTo(b.x-14,b.y+10);for(let k=0;k<=6;k++)cx.lineTo(b.x-14+k*4.66,b.y+10+(k%2?8:3));cx.lineTo(b.x+14,b.y+10);cx.fill();}
}
function drawWarden(b){
  const a=b.atk,f=beat(4,5),R=b.r+[0,1.5,0,-1.5][f];shadow(b.x,b.y+R*0.85,R*1.2,R*0.35);
  if(a&&a.type==='charge'&&a.phase==='tele'){cx.save();cx.translate(b.x,b.y);cx.rotate(Math.atan2(a.dy,a.dx));cx.fillStyle='rgba(255,93,115,0.18)';cx.fillRect(0,-b.r,340,b.r*2);cx.strokeStyle='rgba(255,93,115,0.8)';cx.lineWidth=4;for(let k=0;k<5;k++){const ox=((time*260)+k*70)%340;cx.beginPath();cx.moveTo(ox,-14);cx.lineTo(ox+14,0);cx.lineTo(ox,14);cx.stroke();}cx.restore();}
  if(a&&a.type==='slam'){const k=1-a.t/a.T;cx.beginPath();cx.arc(a.x,a.y,a.r,0,7);cx.fillStyle='rgba(255,93,115,0.12)';cx.fill();cx.beginPath();cx.arc(a.x,a.y,a.r*k,0,7);cx.fillStyle='rgba(255,93,115,0.28)';cx.fill();cx.strokeStyle='#ff5d73';cx.lineWidth=3;cx.beginPath();cx.arc(a.x,a.y,a.r,0,7);cx.stroke();}
  if(a&&a.type==='ring')circle(b.x,b.y,b.r+10+Math.sin(time*30)*4,'rgba(76,201,240,0.3)');
  const angry0=!!a&&(a.phase==='tele'||a.type==='slam'||a.type==='ring');if(b.hurtT>0)cx.filter='brightness(2)';putPose(posed(['wd',f,!!b.enraged,!!a,angry0,b.r].join(),b.r*5,b.r*5,b.r*2.5,b.r*2.6,()=>wardenPic({x:0,y:0,r:b.r,enraged:b.enraged},a,R,f)),b.x,b.y);
  cx.filter='none';drawStance(b,R);olabel(BOSSLINES.warden.name,b.x,b.y-R*1.6-8,12,'#e0aaff');
}
function drawMotherTele(b){const a=b.atk;if(!a)return;
  if(a.type==='bite'&&a.phase==='tele'){cx.save();cx.translate(b.x,b.y);cx.rotate(Math.atan2(a.dy,a.dx));cx.fillStyle='rgba(255,93,115,0.22)';cx.fillRect(0,-b.r,350,b.r*2);cx.strokeStyle='rgba(255,93,115,0.9)';cx.lineWidth=4;for(let k=0;k<5;k++){const o=((time*300)+k*70)%350;cx.beginPath();cx.moveTo(o,-14);cx.lineTo(o+14,0);cx.lineTo(o,14);cx.stroke();}cx.restore();}
  if(a.type==='beam'){const l=a.lock?a:lureOf(b),go=a.phase==='go';cx.save();cx.lineCap='butt';for(const g of beamAngles(a)){const x=l.x+Math.cos(g)*1300,y=l.y+Math.sin(g)*1300;cx.strokeStyle=go?`rgba(255,224,102,${a.t/0.35})`:a.lock?'rgba(255,93,115,0.5)':'rgba(255,224,102,0.25)';cx.lineWidth=go?26:a.lock?14:6;cx.beginPath();cx.moveTo(l.x,l.y);cx.lineTo(x,y);cx.stroke();if(go){cx.strokeStyle=`rgba(255,255,255,${a.t/0.35})`;cx.lineWidth=10;cx.stroke();}}cx.restore();}}
function motherPic(b,R,f,angry,open,l,n){const x=0,y=0,c1=b.enraged?'#8a3048':'#33687e',c2=b.enraged?'#4d1830':'#1d3f58',sw=[0,6,0,-6][n];
  cx.fillStyle=c2;cx.beginPath();cx.moveTo(x-f*R*0.8,y);cx.lineTo(x-f*R*1.75,y-24+sw);cx.lineTo(x-f*R*1.45,y+sw*0.5);cx.lineTo(x-f*R*1.75,y+24+sw);cx.fill();
  cx.beginPath();cx.moveTo(x-f*R*0.6,y-R*0.7);cx.lineTo(x-f*R*0.3,y-R*1.4);cx.lineTo(x+f*R*0.1,y-R*0.85);cx.fill();
  const g=cx.createRadialGradient(x-10,y-18,4,x-6,y-8,R*1.3);g.addColorStop(0,shadeHex(c1,0.35));g.addColorStop(0.45,c1);g.addColorStop(1,c2);cx.fillStyle=g;cx.beginPath();cx.ellipse(x,y,R*1.15,R*0.95,0,0,7);cx.fill();
  cx.fillStyle='#05090f';cx.beginPath();cx.moveTo(x+f*R*1.18,y-4-open*8);cx.quadraticCurveTo(x+f*R*0.3,y+4,x+f*R*0.1,y+6);cx.quadraticCurveTo(x+f*R*0.5,y+12+open*20,x+f*R*1.0,y+8+open*18);cx.fill();
  cx.fillStyle='#f1faee';for(let k=0;k<5;k++){const tx=x+f*(R*0.3+k*7);cx.beginPath();cx.moveTo(tx-3,y+2-k*open*1.6);cx.lineTo(tx+3,y+1-k*open*1.6);cx.lineTo(tx,y+10);cx.fill();cx.beginPath();cx.moveTo(tx-3,y+11+open*14);cx.lineTo(tx+3,y+11+open*14);cx.lineTo(tx,y+4+open*10);cx.fill();}
  cx.strokeStyle=c1;cx.lineWidth=4;cx.beginPath();cx.moveTo(x+f*4,y-R*0.85);cx.quadraticCurveTo(x+f*14,y-R*2,l.x,l.y);cx.stroke();
  circle(x+f*R*0.45,y-R*0.4,6,angry?'#ff5d73':'#ffd60a');circle(x+f*R*0.5,y-R*0.4,2.5,'#05090f');
  circle(l.x,l.y,9,angry?'#ff5d73':'#ffe066');circle(l.x,l.y-2,4,'#ffffff');}
function drawMother(b){
  const a=b.atk,f=b.face,n=beat(4,6),R=b.r+[0,1.5,0,-1.5][n],x=b.x,y=b.y,l=lureOf(b),angry=!!a&&(a.phase==='tele'||a.phase==='go'),open=a&&(a.type==='bite'||a.type==='ink')?1:0.45,lx1=Math.round((l.x-x)/PS)*PS,ly1=Math.round((l.y-y)/PS)*PS;
  shadow(x,y+R*0.95,R*1.3,R*0.35);if(b.hurtT>0)cx.filter='brightness(2)';cx.globalAlpha=1-b.dark*0.75;putPose(posed(['mo',n,f,!!b.enraged,angry,open,lx1,ly1].join(),b.r*5.2,b.r*5.2,b.r*2.6,b.r*3.2,()=>motherPic(b,R,f,angry,open,{x:lx1,y:ly1},n)),x,y);cx.globalAlpha=1;
  cx.filter='none';drawStance(b,R);if(b.dark<0.5)olabel(BOSSLINES.mother.name,x,y-R*2,12,'#ffe066');
}
function drawStance(b,R){if(!b.stance)return;const col=SK[b.stance.skill].col;cx.save();cx.strokeStyle=col;cx.lineWidth=4;cx.beginPath();cx.arc(b.x,b.y,R+12+Math.sin(time*10)*3,0,7);cx.stroke();cx.restore();olabel('COUNTERING '+SK[b.stance.skill].name.toUpperCase(),b.x,b.y+R+34,12,col);}
function drawSerpentTele(b){const a=b.atk;if(!a)return;
  if(a.type==='wave'){const x0=a.left?2.4*T:D.w-1.2*T,k=1-a.t/a.T;cx.fillStyle=`rgba(76,201,240,${0.15+0.25*k})`;cx.fillRect(x0-14,1.2*T,28,D.h-2.4*T);cx.fillStyle='rgba(6,214,160,0.25)';cx.fillRect(a.left?2.4*T:0,a.gap-70,D.w,140);
    olabel('SAFE GAP',D.w/2,a.gap+5,12,'#06d6a0');}
  if(a.type==='spout')for(const s of a.spots){if(!s.on||s.done)continue;const k=1-s.t/s.T;cx.beginPath();cx.arc(s.x,s.y,s.r,0,7);cx.fillStyle='rgba(76,201,240,0.12)';cx.fill();cx.beginPath();cx.arc(s.x,s.y,s.r*k,0,7);cx.fillStyle='rgba(76,201,240,0.3)';cx.fill();cx.strokeStyle='#4cc9f0';cx.lineWidth=3;cx.beginPath();cx.arc(s.x,s.y,s.r,0,7);cx.stroke();}
  if(a.type==='lunge'&&a.phase==='tele'){cx.save();cx.translate(b.x,b.y);cx.rotate(b.ang);cx.fillStyle='rgba(255,93,115,0.18)';cx.fillRect(0,-b.r,360,b.r*2);cx.strokeStyle='rgba(255,93,115,0.8)';cx.lineWidth=4;for(let k=0;k<5;k++){const ox=((time*300)+k*72)%360;cx.beginPath();cx.moveTo(ox,-14);cx.lineTo(ox+14,0);cx.lineTo(ox,14);cx.stroke();}cx.restore();}}
/* sixteen drawn directions. The light stays in the upper left, whichever way it looks */
function serpentHead(ang,open,tele,mad){const un=(x,y)=>[x*Math.cos(ang)+y*Math.sin(ang),y*Math.cos(ang)-x*Math.sin(ang)],C=mad?SERC[1]:SERC[0];cx.rotate(ang);
  /* cheek fins and horns lie behind the skull */
  for(const s of [-1,1]){poly(cx,'#8a4f16',-6,s*16,-40,s*40,-30,s*24,-42,s*20,-24,s*12);poly(cx,'#ffd166',-8,s*17,-35,s*35,-27,s*23,-36,s*20,-22,s*13);poly(cx,'#d9efe6',-10,s*9,-34,s*8,-14,s*2);}
  /* skull, brow and a long snout that gets narrow */
  poly(cx,C[0],-26,-20,-6,-26,14,-20,34,-12,46,-7,46,7,34,12,14,20,-6,26,-26,20);poly(cx,C[1],-24,-17,-6,-22,12,-17,33,-9,43,-5,43,5,33,9,12,17,-6,22,-24,17);
  const [lx,ly]=un(-5,-6);ell(cx,-4+lx,ly,15,11,C[2]);
  if(open){poly(cx,'#5c1026',18,-11,45,-8,45,8,18,11);poly(cx,'#d2433f',22,-6,42,-4,42,4,22,6);for(const s of [-1,1])for(let k=0;k<3;k++)poly(cx,'#fff6dc',24+k*8,s*11,30+k*8,s*11,27+k*8,s*4);}
  else{for(const s of [-1,1]){box(cx,C[0],38,s*4-1.5,4,3);poly(cx,C[3],14,s*17,34,s*9,43,s*6,34,s*6,16,s*12);}}
  for(const s of [-1,1]){poly(cx,C[0],2,s*7,22,s*8,14,s*17,2,s*15);poly(cx,tele?'#ff5d73':'#ffe066',5,s*9,18,s*9.5,12,s*14.5,5,s*13.5);box(cx,'#1a1030',10,s*11.5-3,3.4,6);}
}
/* dark line, scales, light on the back, belly. The second set is for when it rages */
const SERC=[['#0d2350','#2468b4','#5fb4e8','#cdeee6'],['#2a1246','#4a55b8','#9aa6f2','#f3d9ec']];
/* a long body: one dark edge all around, scales in rows, a light belly below, a fin along the back, thin at the tail */
function drawSerpent(b){
  const tr=b.trail,n=Math.min(tr.length,196),C=b.enraged?SERC[1]:SERC[0],e=b.enraged?1:0,L=[];
  for(let i=n-1;i>=6;i-=4){const s=tr[i],q=tr[Math.max(0,i-5)],t=i/n,r=Math.max(4,Math.round((25*Math.pow(1-t,0.7)+3+(t<0.2?0:Math.sin(time*5-i*0.12)*0.6))/2)*2);L.push({x:s.x,y:s.y,r,a:Math.atan2(q.y-s.y,q.x-s.x),i,t});}
  const D8=a=>((Math.round(a/(Math.PI/8))%16)+16)%16,disc=(k,r,col,f)=>raw('sv'+k+r+e,r*2+8,r*2+8,()=>{ell(cx,0,0,r,r,col);if(f)f();});
  for(const s of L)if(s.i%8<4)shadow(s.x,s.y+s.r*0.8,s.r,s.r*0.35);
  /* the fan at the end of the tail */
  if(L.length){const q=L[0],d=D8(q.a);putRaw(raw('st'+d+e,70,70,()=>{cx.rotate(d*Math.PI/8);poly(cx,C[0],6,-4,-12,-20,-30,-22,-20,0,-30,22,-12,20,6,4);poly(cx,'#ffd166',2,-2,-12,-15,-23,-17,-15,0,-23,17,-12,15,2,2);poly(cx,'#d98a2c',0,-1,-16,-1,-16,1,0,1);}),q.x,q.y);}
  /* fin: spikes that stand up from the back, behind the body */
  for(const s of L)if((s.i/4|0)%3===0&&s.t<0.86){const h=Math.round(s.r*0.62/2)*2+4;putRaw(raw('sf'+h+e,30,h+14,()=>{poly(cx,C[0],-9,h/2,0,-h/2-3,9,h/2);poly(cx,'#ffd166',-5,h/2,0,-h/2+1,5,h/2);poly(cx,'#d98a2c',1,h/2,0,-h/2+1,5,h/2);}),s.x,s.y-s.r-h/2+5);}
  for(const s of L)putRaw(disc('o',s.r+3,C[0]),s.x,s.y);
  for(const s of L)putRaw(disc('b',s.r,C[1],()=>{const r=s.r;cx.save();ell(cx,-r*0.12,-r*0.42,r*0.74,r*0.44,C[2]);cx.restore();poly(cx,C[3],-r*0.78,r*0.5,r*0.78,r*0.5,r*0.5,r*0.86,0,r,-r*0.5,r*0.86);}),s.x,s.y);
  /* scales and belly lines */
  for(const s of L){const k=(s.i/4|0)%4;if(s.r<7||k%2)continue;const d=D8(s.a);putRaw(raw('sc'+s.r+'|'+d+k+e,s.r*2+6,s.r*2+6,()=>{const r=s.r;cx.rotate(d*Math.PI/8);const v=(y)=>{poly(cx,C[0],-3,y-4,2,y,-3,y+4,-1,y);};if(k)v(-r*0.1);else{v(-r*0.5);v(r*0.3);}}),s.x,s.y);if(!k)putRaw(raw('sl'+s.r+e,s.r*2+6,s.r*2+6,()=>{box(cx,'#7fb8c4',-1.5,s.r*0.56,3,s.r*0.34);}),s.x,s.y);}
  if(b.hurtT>0)cx.filter='brightness(2)';const a=b.atk,open=!!a&&(a.type==='lunge'||a.type==='summon'),tele=!!a&&((a.type==='lunge'&&a.phase==='tele')||a.type==='wave'),d=D8(b.ang);
  putPose(posed(['sh',d,open,tele,e].join(),130,130,65,65,()=>serpentHead(d*Math.PI/8,open,tele,e)),b.x,b.y);
  cx.filter='none';drawStance(b,b.r+4);olabel(BOSSLINES.serpent.name,b.x,b.y-50,12,'#90e0ef');
}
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
    const exitOn=!D.boss||!D.boss.alive;if(exitOn)glow(D.exit.x,D.exit.y,80,'76,201,240',0.35);if(D.cleared)glow(D.down.x,D.down.y,80,'199,125,255',0.4);
    for(const n of D.nodes)if(n.hp>0&&n.kind==='pearl')glow(n.x,n.y,40,'157,78,221',0.4);else if(n.hp>0&&n.ore&&['gem','auore','cuore'].includes(n.kind))glow(n.x,n.y-6,n.kind==='gem'?44:30,n.kind==='gem'?'92,225,255':n.kind==='auore'?'255,216,74':'255,154,74',0.3);
    if(D.boss&&D.boss.alive&&D.boss.kind==='mother'){const b=D.boss,l=lureOf(b),red=b.atk&&b.atk.phase==='tele';glow(l.x,l.y,60+Math.sin(time*5)*6,red?'255,93,115':'255,224,102',0.75);}
    else if(D.boss&&D.boss.alive){const b=D.boss;glow(b.x,b.y-6,50,b.kind==='serpent'?'72,202,228':'255,214,10',0.28);if(b.stance)glow(b.x,b.y,90,'255,255,255',0.12);}
    for(const m of D.mobs)if(m.hp>0&&m.t==='angler')glow(m.x+(m.face||1)*24,m.y-26,26,'255,224,102',0.5);
    for(const p of proj)if(p.from==='p'&&p.look!=='arrow')glow(p.x,p.y,24,'144,224,239',0.45);else if(p.from==='b'&&!p.rock)glow(p.x,p.y,26,p.src==='counter'?'255,93,115':'144,224,239',0.5);}
  else if(VIN){if(dn.night>0.05)gardenGlow(dn.night);}
  else if(scene==='island'&&dn.night>0.05){const n=dn.night,h=island.house;if(island.stove)glow(island.stove.x,island.stove.y,60,'255,150,60',0.16*n);if(h)for(const wx of [h.x+h.w*0.15+13,h.x+h.w*0.68+13])glow(wx,h.y+h.h*0.48+12,50,'255,200,120',0.5*n);const fg=island.forge;glow(fg.x+fg.w/2,fg.y+fg.h-12,60,'247,127,0',0.35*n);{const m=ISLES[island.type].mount;if(m)glow(m.x*T,(m.y-5.4)*T,120,'255,110,40',0.55*n);}gardenGlow(n);
    for(const f of flies){const tw=Math.sin(time*3+f.ph*2)*0.5+0.5;glow(f.x,f.y,14,'200,255,120',0.7*n*tw);}}
  else if(scene==='house'&&dn.night>0.05){for(const p of S.placed){const f=FURN[p.t];if(!f.glow)continue;const r=furnRect(p);glow(r.x+r.w/2,r.y+10,70,f.glow,0.45*dn.night);}}
  cx.restore();
}
function drawRain(){if(!S.rain||VIN||scene==='dungeon'||scene==='house')return;cx.strokeStyle='rgba(200,220,255,0.5)';cx.lineWidth=1.5;for(let i=0;i<90;i++){const x=((i*97+time*60)%(W+60))-30,y=((i*53+time*620)%(H+40))-20;cx.beginPath();cx.moveTo(x,y);cx.lineTo(x-5,y+14);cx.stroke();}cx.fillStyle='rgba(30,40,70,0.18)';cx.fillRect(0,0,W,H);}

/* ---------- world render ---------- */
function setCamera(){
  if(scene==='house')houseCam();
  else if(VIN&&!buildMode)insideCam(VIN);
  else if(EYE===2&&scene==='island'&&lookCam()){}
  else if(!started){/* the welcome screen drifts slowly over the island */setZoom(homeSize());const vw=W/zoom,vh=H/zoom,q=time*0.05,b=island.pier,c=Math.sin(q);camX=Math.round(clamp(b.x-vw/2+c*9*T,0,Math.max(0,island.w-vw))/PS)*PS;camY=Math.round(clamp(b.y-vh*0.62-(1-Math.cos(q))*3*T,0,Math.max(0,island.h-vh))/PS)*PS;}
  else if(scene==='island'&&buildMode&&gCam){setZoom(sizeFor(gZoom,1));const L=land(),vh=L?H:H-(renderGarden.h||210),vw=L&&!gMini()?W-292:W;camX=Math.round((gCam.x-vw/2/zoom)/PS)*PS;camY=Math.round((gCam.y-vh/2/zoom)/PS)*PS;}
  else if(scene==='island'&&EYE){setZoom([8,4,2,1].find(n=>island.w/PS*n<=cv.width*1.25&&island.h/PS*n<=cv.height*1.25)||1);camX=Math.round((island.w-W/zoom)/2/PS)*PS;camY=Math.round((island.h-H/zoom)/2/PS)*PS;}
  else{setZoom(playSize());const B=scene==='island'?island:D,vw=W/zoom,vh=H/zoom,effH=B.h;camX=B.w<vw&&!(scene==='dungeon'&&land())?(B.w-vw)/2:scene==='dungeon'&&land()?clamp(P.x-vw*.44,-60,B.w-vw+Math.min(260,vw*.3)):clamp(P.x-vw/2,-60,B.w-vw+60);camY=effH<vh?(effH-vh)/2-30:clamp(P.y-20-vh/2,-60,effH-vh+60);camX=Math.round(camX/PS)*PS;camY=Math.round(camY/PS)*PS;}
}
function worldT(){cx.translate(shX,shY);cx.scale(zoom,zoom);cx.translate(-camX,-camY);}
function drawWorld(){
  insideSet();const dn=dayInfo();setCamera();shX=Math.round((Math.random()-0.5)*shake/PX)*PX;shY=Math.round((Math.random()-0.5)*shake/PX)*PX;
  cx=pcx;pcx.setTransform(1/PX,0,0,1/PX,0,0);pcx.imageSmoothingEnabled=false;deferText=true;textQ.length=0;
  cx.fillStyle=scene==='island'?'#13618f':scene==='house'?'#1c110c':'#0b0812';cx.fillRect(0,0,W+PX*4,H+PX*4);
  cx.save();worldT();const ents=[];
  if(scene==='island'){if(VIN)drawInside(VIN);else{drawWater();drawBG(islandBG);drawFoam();drawGround();drawPier();drawDigs();drawFarm();}cropEnts(ents);barnEnts(ents);{const I=island,E=(y,d)=>ents.push({y,d});const X=(k,y,d)=>!stSeen(k)?0:turnedNow(k)?E((HM.st[k][1]+sd(k).h)*T-8,()=>drawTurned(k)):E(y,d);if(I.house)X('house',I.house.y+I.house.h-4,drawHouseOut);if(!VIN&&ISLES[I.type].mount)E((ISLES[I.type].mount.y+ISLES[I.type].mount.ry)*T-6,drawMount);X('forge',I.forge.y+I.forge.h-2,drawForge);if(!turnedNow('forge')&&stSeen('forge'))E(I.forge.y+I.forge.h+4,drawAnvil);if(I.nbench)X('nbench',I.nbench.y+2,drawNanaBench);X('cave',I.cave.y+40,drawCave);if(I.stove)X('stove',I.stove.y+16,drawStove);X('bin',I.bin.y+14,drawBin);if(HM===S&&washN()&&inSpot(washAt().x,washAt().y))E(washAt().y,drawWash);X('stall',I.stall.y,drawStall);}gardenEnts(ents);houseEnts(ents);kidEnts(ents);for(const id in NPCS)if(npcState[id].vis&&inSpot(npcState[id].x,npcState[id].y))ents.push({y:npcState[id].y,d:()=>drawNPC(id)});}
  else if(scene==='house'){drawBack();drawHouseInterior();houseEntities(ents);}
  else if(D){drawBG(D.bg);const exitOn=!D.boss||!D.boss.alive;drawPortal(D.exit,'76,201,240','HOME',exitOn);drawPortal(D.down,'199,125,255',`B${D.floor+1}`,D.cleared);
    drawZones();if(D.chest)drawChest(D.chest);for(const o of D.rocks)if(o.x>camX-90&&o.x<camX+W/zoom+90&&o.y>camY-60&&o.y<camY+H/zoom+130)ents.push({y:o.y,d:()=>drawProp(o)});for(const n of D.nodes)if(n.hp>0)ents.push({y:n.y,d:()=>drawNode(n)});for(const m of D.mobs)if(m.hp>0)ents.push({y:m.y,d:()=>{drawMob(m);drawStatus(m);}});
    if(D.braz)for(const z of D.braz)ents.push({y:z.y,d:()=>drawBraz(z)});if(D.boss&&D.boss.alive){if(D.boss.kind==='serpent'){drawSerpentTele(D.boss);ents.push({y:D.boss.y,d:()=>drawSerpent(D.boss)});}else if(D.boss.kind==='mother'){drawMotherTele(D.boss);ents.push({y:D.boss.y,d:()=>drawMother(D.boss)});}else ents.push({y:D.boss.y,d:()=>drawWarden(D.boss)});}}
  if((!buildMode||scene==='island')&&EYE!==2)ents.push({y:P.y,d:()=>{drawPlayer();drawTool();}});if(!buildMode)coEnts(ents);if(flatOn()){ents.length=0;drawFlat();}ents.sort((a,b)=>a.y-b.y);for(const e of ents)e.d();if(VIN)insideDoors(VIN);else if(scene==='island'&&!flatOn())drawFalls();
  if(scene==='house')drawBuildGhost();else{drawGardenGrid();planDraw();selDraw();footDraw();}
  drawFx();if(started)drawGuide();if(scene==='island'&&!VIN){drawFlies(dn.night);drawClouds();if(FISHING&&FISHING.phase!=='done')drawBobber();}
  cx.restore();
  if(INS.f>0){cx.globalAlpha=Math.min(1,Math.ceil(INS.f*5)/5);cx.fillStyle='#1c3233';cx.fillRect(0,0,W+PX*4,H+PX*4);cx.globalAlpha=1;}
  if(vivid()){cx.globalCompositeOperation='soft-light';cx.globalAlpha=0.38;cx.drawImage(pix,0,0,pix.width*PX,pix.height*PX);cx.globalAlpha=1;cx.globalCompositeOperation='source-over';}
  if(scene==='dungeon'&&D){const mb=D.boss&&D.boss.alive&&D.boss.kind==='mother'?D.boss:null,dk=mb?mb.dark:0;const L=[{x:P.x,y:P.y-10,r:190-dk*85+Math.sin(time*7)*6},...(CO.run?mates():[]).map(o=>({x:o.x,y:o.y-10,r:150-dk*70})),...D.lights.map(k=>({x:k.x,y:k.y,r:k.r*(1+Math.sin(time*3+k.x)*0.04),a:0.85*(1-dk)+0.01})),...proj.filter(p=>p.from==='b').map(p=>({x:p.x,y:p.y,r:50,a:0.6})),...D.mobs.filter(m=>m.hp>0&&(m.t==='angler'||m.t==='jelly')).map(m=>({x:m.x+(m.t==='angler'?(m.face||1)*24:0),y:m.y-14,r:m.t==='angler'?62:54,a:0.65}))];
    if(D.braz)for(const z of D.braz)if(z.t>0)L.push({x:z.x,y:z.y-20,r:330+Math.sin(time*8+z.x)*8});
    if(!D.boss||!D.boss.alive)L.push({x:D.exit.x,y:D.exit.y,r:150});if(D.cleared)L.push({x:D.down.x,y:D.down.y,r:150});if(mb){const l=lureOf(mb);L.push({x:l.x,y:l.y,r:90,a:0.9},{x:mb.x,y:mb.y,r:170,a:0.75*(1-dk)+0.01});}else if(D.boss&&D.boss.alive)L.push({x:D.boss.x,y:D.boss.y,r:170,a:0.6});
    {const dk2=darkOf(D.th.dark)*(1-dk)+dk*Math.max(0.5,LT().max);if(LT().lift){cx.globalCompositeOperation='screen';cx.fillStyle=`rgba(190,205,235,${LT().lift*(1-dk)})`;cx.fillRect(0,0,W,H);cx.globalCompositeOperation='source-over';}lightPass(`rgba(6,2,16,${dk2})`,L);}}
  else{if(dn.dusk>0.02&&scene==='island'&&!VIN){cx.fillStyle=`rgba(255,120,60,${0.16*dn.dusk})`;cx.fillRect(0,0,W,H);}
    if(dn.night>0.02){const L=[{x:P.x,y:P.y-10,r:130}];if(VIN)gardenLights((x,y,g)=>L.push({x,y,r:g[1],a:0.75}));else if(scene==='island'){const h=island.house,f=island.forge;{const m=ISLES[island.type].mount;if(m)L.push({x:m.x*T,y:(m.y-5.4)*T,r:190,a:0.9});}if(island.stove)L.push({x:island.stove.x,y:island.stove.y,r:90,a:0.7});if(h)L.push({x:h.x+h.w/2,y:h.y+h.h*0.6,r:120,a:0.8});L.push({x:island.cave.x,y:island.cave.y,r:120,a:0.6},{x:island.stall.x,y:island.stall.y-20,r:90,a:0.6},{x:f.x+f.w/2,y:f.y+f.h,r:110,a:0.8});gardenLights((x,y,g)=>L.push({x,y,r:g[1],a:0.75}));if(HUNT)for(const o of HUNT.l){const p=huntPos(o);L.push({x:p.x,y:p.y-22,r:o.on?150:46,a:o.on?0.9:0.45});}}
      else for(const p of S.placed){if(FURN[p.t].glow){const r2=furnRect(p);L.push({x:r2.x+r2.w/2,y:r2.y+10,r:150});}}
      lightPass(`rgba(10,18,50,${(scene==='house'||VIN?0.45:0.58)*[1,0.8,0.4][UIP.light]*dn.night})`,L);}
    drawRain();drawAir();}
  cx.save();worldT();drawAdditive(dn);cx.restore();
  /* the finished picture, enlarged in whole steps */
  deferText=false;cx=MAINCX;cx.setTransform(1,0,0,1,0,0);cx.imageSmoothingEnabled=false;cx.drawImage(pix,0,0,pix.width*PN,pix.height*PN);cx.setTransform(DPR,0,0,DPR,0,0);cx.imageSmoothingEnabled=true;
  flushText();
  cx.save();worldT();if(!dead&&!paused&&!FISHING&&!EYE){const a=getAct();if(!a||!a.hand)drawActTag(a);}cx.restore();
  return dn;
}
