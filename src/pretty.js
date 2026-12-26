/* ================= PRETTY BEDS: a path or something nice beside a bed is good for the plant, so a beautiful garden never costs harvest ================= */
const PRETTYG=0.1,PRETTYN=0.2;/* beside a path: this much faster. Beside something nice: this chance of one more */
let PRE={t:-9,n:-1,l:null,m:new Map()};
const isNice=d=>!d.g&&!d.box&&d.b>=1&&!['farm','mach','edge','kit','wallit','base'].includes(d.cat)&&!FRUIT[d.id];
function prettyMap(){const l=S.deco;if(PRE.l===l&&PRE.n===l.length&&time>=PRE.t&&time-PRE.t<3)return PRE.m;const path=new Set(),nice=new Set(),m=new Map();for(const o of l){const d=dd(o);if(d.g){if(d.cat==='path'||d.cat==='level')path.add(gk(o.x,o.y));continue;}if(o.t==='soil'||!isNice({...d,id:o.t}))continue;for(let j=0;j<d.h;j++)for(let i=0;i<d.w;i++)nice.add(gk(o.x+i,o.y+j));}
  for(const o of l)if(o.t==='soil'){let p=0,n=0;for(const [i,j] of [[1,0],[-1,0],[0,1],[0,-1]]){const k=gk(o.x+i,o.y+j);if(path.has(k))p=1;if(nice.has(k))n=1;}if(p||n)m.set(o,[p,n]);}
  return(PRE={t:time,n:l.length,l,m}).m;}
const prettyOf=o=>prettyMap().get(o)||[0,0];
const prettyGrow=o=>prettyOf(o)[0]?1+PRETTYG:1,prettyMore=o=>prettyOf(o)[1]&&Math.random()<PRETTYN?1:0;
function prettyCard(list){const n=S.plots.length;if(!n||HM!==S)return;const v=[...prettyMap().values()],p=v.filter(q=>q[0]).length,c=v.filter(q=>q[1]).length;const e=el('div','fcard gset'+(p||c?' on':''),`<b>🌼 Pretty beds</b><small>${p}/${n} beside a path: ${PRETTYG*100}% faster</small><small>${c}/${n} beside something nice, such as flowers, a lamp or a bench: ${PRETTYN*100}% chance of one more</small>`);e.dataset.pretty='1';list.appendChild(e);}
