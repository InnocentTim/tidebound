/* ================= PICS: islanders and furniture as small pictures for the menus ================= */
const PICS={};
function picOf(key,draw){if(PICS[key])return PICS[key];const c=draw();return PICS[key]=c?c.toDataURL():'';}
/* the head and shoulders of somebody on the island, the same drawing as in the world */
function faceUrl(id){return picOf('face|'+id,()=>{const c=document.createElement('canvas');c.width=16;c.height=16;if(id==='elder')return elderFace();const s=npcSprites(id).d[4],w=s.width,d=s.getContext('2d',{willReadFrequently:true}).getImageData(0,0,w,s.height).data;let y=0;while(y<s.height-16&&!Array.from({length:w},(_,x)=>d[(y*w+x)*4+3]).some(a=>a>90))y++;c.getContext('2d').drawImage(s,0,-Math.max(0,y-1));return c;});}
const faceImg=(id,k)=>`<img class="fpic" alt="" width="${16*k}" height="${16*k}" src="${faceUrl(id)}">`;
const sayBox=(id,html)=>`<div class="npc"><span class="av">${faceImg(id,4)}</span><div>${html}</div></div>`;
/* a piece of furniture, cut to its edges and enlarged in whole steps */
function furnUrl(id){return picOf('furn|'+id,()=>{const f=FURN[id],a=f.deco?decoArt(f.deco,0,0).c:furnArt(id,f.w*T,f.h*T),g=a.getContext('2d',{willReadFrequently:true}),d=g.getImageData(0,0,a.width,a.height).data;let x0=a.width,y0=a.height,x1=-1,y1=-1;for(let y=0;y<a.height;y++)for(let x=0;x<a.width;x++)if(d[(y*a.width+x)*4+3]>90){x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y);}
  if(x1<0)return a;const c=document.createElement('canvas'),w=c.width=x1-x0+1,h=c.height=y1-y0+1;c.getContext('2d').drawImage(a,-x0,-y0);c.big=Math.max(w,h);PICS['size|'+id]=[w,h];return c;});}
function furnImg(id,box){const u=furnUrl(id),[w,h]=PICS['size|'+id]||[16,16],B=box||48,k=[3,2,1,0.5].find(n=>w*n<=B&&h*n<=B)||0.5;return`<img class="fpic" alt="" width="${w*k}" height="${h*k}" src="${u}">`;}
