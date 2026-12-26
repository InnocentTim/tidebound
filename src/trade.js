/* ================= TRADE: the market between players, only on the website =================
   Mira runs it: a tab at her stall, and the same page behind the menu tile when you are somewhere else.
   Goods and gold on the market are kept by the server, not in the save. What leaves the island is written down in S.gx first
   and sent then. The server answers the same request always in the same way, so when the connection drops the game just asks
   again, and nothing is lost or doubled. RULE in worker/market.js holds the limits. */
const MKT=GRP&&(()=>{const M={v:null,err:'',busy:false,news:0},key=()=>[...crypto.getRandomValues(new Uint8Array(16))].map(v=>(v%36).toString(36)).join('');let asked=0,working=false;
  const post=async m=>{const{data}=await ON.sb.auth.getSession();if(!data.session)throw{why:'login'};let r;try{r=await fetch(location.origin+'/market',{method:'POST',headers:{Authorization:'Bearer '+data.session.access_token,'Content-Type':'application/json'},body:JSON.stringify(m)});}catch(e){throw{why:'net'};}
    const j=await r.json().catch(()=>null);if(!j||typeof j.why!=='string')throw{why:'rest'};if(!r.ok)throw j;return j;};
  M.item=id=>post({op:'item',item:id});M.forget=()=>post({op:'forget'});
  M.load=async()=>{asked=Date.now();try{const v=await post({op:'view'});if(v.why)throw v;M.v=v;M.err='';}catch(e){M.err=e.why||'net';}const n=M.v&&(M.v.box.gold||Object.keys(M.v.box.goods).length)?1:0;if(n&&!M.news&&started&&scene!=='dungeon')toast(M.v.box.gold?'🤝 Mira sold something of yours. Your gold is waiting.':'🤝 Mira has things of yours that did not sell.');M.news=n;updateTopbar();return M.v;};
  /* what an answer does to the island. x is what was written down when the request left */
  const done={sell(x){logIt('🤝',`${x.q} ${ITEMS[x.id].n} for sale at Mira's, ${x.p}g each.`);return'Mira puts it on the shelf.';},
    buy(x,r){S.gold+=r.back;add(x.id,r.got);logIt('🤝',`Bought ${r.got} ${ITEMS[x.id].n} from other players for ${r.paid}g.`);return r.got<x.q?`Only ${r.got} were left at that price.`:`Bought ${r.got} ${ITEMS[x.id].n}.`;},
    back(x,r){add(r.item,r.q);return'It is in your bag again.';},
    take(x,r){if(r.gold)earn(r.gold);for(const id in r.goods)if(ITEMS[id])add(id,r.goods[id]);if(r.gold)logIt('💰',`Your orders brought in ${r.gold}g.`);return r.gold?`+${r.gold}g from other players!`:'It is in your bag again.';}};
  const undo={sell(x){add(x.id,x.q);},buy(x){S.gold+=x.g;},back(){},take(){}};
  /* everything still open, one after the other. Answers with what the last one said */
  M.work=async()=>{if(working)return'';working=true;let say='';try{for(;;){const me=S,x=ON.user&&(S.gx||[]).find(q=>q.u===ON.user.id);if(!x)break;const r=await post({op:x.op,k:x.k,item:x.id,q:x.q,p:x.p,gold:x.g,n:x.n});
        if(S!==me)break;S.gx=S.gx.filter(q=>q!==x);if(!S.gx.length)delete S.gx;if(r.why){undo[x.op](x);save();throw{...r,no:true};}say=done[x.op](x,r);save();}}
    finally{working=false;}return say;};
  /* the only way anything gets to the market. take() takes it off the island in the same moment as it is written down */
  M.send=async take=>{if(M.wait())await M.work();const x=take();if(!x)return'';S.gx=[...(S.gx||[]),{...x,k:key(),u:ON.user.id}];save();const t=await M.work();await M.load();return t;};
  M.wait=()=>!!(S.gx&&S.gx.length);
  M.min=id=>ITEMS[id].sell;M.top=id=>ITEMS[id].sell*50;M.fee=0.05;
  /* what is free to sell: the bag and the chests that stand somewhere. What is in a chest that is put away stays in it */
  const out=()=>{const B=boxes(),off=new Set(packs());return Object.keys(B).filter(k=>!off.has(k)).map(k=>B[k].inv);};
  M.free=(id,l=out())=>S.lock[id]?0:l.reduce((n,v)=>n+(v[id]||0),cnt(id));
  M.stock=()=>{const l=out(),o={};for(const id in ITEMS){const n=ITEMS[id].nt?0:M.free(id,l);if(n>0)o[id]=n;}return o;};
  M.pull=(id,n)=>{const k=Math.min(cnt(id),n);if(k>0)add(id,-k);n-=k;for(const v of out()){const q=Math.min(v[id]||0,n);if(!(q>0))continue;v[id]-=q;if(!v[id])delete v[id];n-=q;}};
  setInterval(()=>{if(!started||!ON.user||document.hidden||!navigator.onLine)return;if(M.wait()&&!working)M.work().then(t=>{if(t)toast('🤝 '+t);if(trOpen())refresh();},()=>{});
    /* a look now and then for those who have something for sale, and once at the start */
    if(!asked||(M.v&&M.v.mine.length&&Date.now()-asked>300000))M.load();},15000);
  return M;})();
const MKT_ERR={price:'The price must be between the value of the item and 50 times that.',open:'You have 8 orders open, and that is the most. Take one back first.',limit:'That is more than you can trade today. Your limit grows every day you use the market.',sold:'Too late, somebody else was faster.',item:'This cannot be traded.',net:'No connection right now. It goes on by itself when you are online again.',rest:'Mira closed her book for a moment. Try again in a while.',login:'Log in again first.',slow:'Too many requests. Wait a minute.'};
const mktErr=e=>MKT_ERR[e&&e.why]||'That did not work. Try again in a moment.';
const goldT=n=>Math.round(n).toLocaleString('en-US')+'g';
/* one button that sends something, and says what came of it */
function mktGo(k,msg,take,then){k.onclick=async()=>{if(k.disabled)return;SFX.click();k.disabled=true;msg.textContent='';try{const t=await MKT.send(take);SFX.coin();then();if(t)toast('🤝 '+t);}
  catch(e){/* still on its way: not to be sent twice */if(MKT.wait()){toast(mktErr(e));trHome();return;}k.disabled=false;msg.textContent=mktErr(e);if(e&&e.why==='sold')MKT.load();}};}
let trN=0,trFresh=false;
const trOpen=()=>vis('#modal')&&!!$('#modal .mbook');
/* what she says about your trade. It follows from how things stand, so it stays the same while you shop */
function mktLine(){const v=MKT.v;if(!ON.user)return'Other islanders sell their things at my stall too. With a free account you can buy them, and I sell yours at your own price.';if(!v)return MKT.err?'My book is wet. Give me a moment.':'One moment, I am looking in my book...';
  if(v.box.gold)return'I sold something of yours! The gold is right here.';if(Object.keys(v.box.goods).length)return'Nobody wanted these this week, dushi. Here, take them back. Maybe a lower price?';
  return v.mine.length?'Your things are on my shelf. You hear from me when somebody buys.':'Give me what you want to sell and name your price. I find the buyer, and I keep 5% for my trouble.';}
/* at the stall, when she has something for you */
const mktSay=()=>MKT&&MKT.news?'There you are! I have something for you. Look under 🤝 Players.':'';
/* her book: a tab at the stall, or a window of its own */
function tradeBook(p){const b=el('div','mbook');p.appendChild(b);
  if(!ON.user){onLink(b,['🔑 Log in or sign up',openLogin]);return;}
  const v=MKT.v,m=++trN,again=()=>{if(trN===m&&b.isConnected&&trOpen())refresh();};if(!trFresh){trFresh=true;MKT.load().then(again);if(!v)return;}
  if(!v){note(b,mktErr({why:MKT.err}));onLink(b,['Try again',openMarket]);return;}if(MKT.err)note(b,mktErr({why:MKT.err}));if(MKT.wait())note(b,'⏳ One trade is still on its way. It finishes by itself when the connection is back.');
  const msg=el('div','onmsg top');msg.setAttribute('role','alert');b.appendChild(msg);const ids=Object.keys(v.box.goods);
  if(v.box.gold||ids.length){const r=row(b,{icon:v.box.gold?'💰':'📦',title:v.box.gold?`${goldT(v.box.gold)} earned`:'Not sold',sub:(ids.length?ids.map(i=>`${v.box.goods[i]} ${ITEMS[i]?ITEMS[i].n:i}`).join(', ')+' came back after a week. ':'')+'Waiting for you.',btns:[{l:'Collect',f:()=>{}}]});r.classList.add('hot');mktGo(r.querySelector('button'),msg,()=>({op:'take'}),again);}
  b.appendChild(el('div','sh',`On Mira's shelf for you: ${v.mine.length} of 8`));
  for(const o of v.mine){const it=ITEMS[o.item];if(!it)continue;const r=row(b,{icon:it.e,title:`${it.n} ×${o.q}`,sub:`${goldT(o.p)} each · ${o.was-o.q} of ${o.was} sold · ${Math.max(1,Math.ceil(o.left/864e5))} days left`,btns:[{l:'Take back',cls:'alt',f:()=>{}}]});mktGo(r.querySelector('button'),msg,()=>({op:'back',n:o.n}),again);}
  const a=el('div','actions'),s=el('button','btn big','Sell something');s.style.flex='1';s.disabled=v.mine.length>=8;s.onclick=()=>{SFX.click();openSellPick();};a.appendChild(s);b.appendChild(a);
  b.appendChild(el('div','sh','For sale by other players'));const l=v.l.filter(q=>ITEMS[q[0]]).sort((p,q)=>kindRank(p[0])-kindRank(q[0])||ITEMS[p[0]].sell-ITEMS[q[0]].sell);
  if(!l.length)note(b,'Nothing yet. Be the first to bring something!');
  for(const[id,p,q]of l)row(b,{icon:ITEMS[id].e,title:ITEMS[id].n,sub:`from ${goldT(p)} · ${q} for sale${v.avg[id]?` · usually ${goldT(v.avg[id])}`:''} · you have ${have(id)}`,btns:[{l:'Buy',f:()=>openBuy(id)}]});
  note(b,'Your price is at least the value of the item, so other players always pay more than Mira does herself. She keeps 5% of every sale. What nobody buys in a week comes back to you.');}
function openTrade(){openPanel("Mira's market",b=>{note(b,sayBox('mira',`<b>Mira</b><br>${mktLine()}`));goldLine(b);tradeBook(b);},openTrade);}
/* back to the page you came from: her stall, or the window of its own */
function trHome(){if(NOWP&&NOWP.key==='Market Stall'||NAV.some(n=>n.key==='Market Stall'))openShop('players');else openTrade();}
function openMarket(){trFresh=false;trHome();}
function openSellPick(){openPanel('Sell to players',b=>{const inv=MKT.stock();note(b,'What shall Mira sell for you? Bag and chests count. Locked things and chests you put away are left out.');b.appendChild(itemGrid(inv,id=>{SFX.click();openSellAt(id);},'You have nothing to sell right now. Grow, fish or dive for something first.'));const r=el('div','actions'),k=el('button','btn ghost','Back');k.onclick=()=>{SFX.click();goBack();};r.appendChild(k);b.appendChild(r);},openSellPick);}
/* a number with buttons beside it, easy with a thumb */
function numRow(b,label,get,set,steps){const l=el('div','numrow'),i=el('input','name'),B=(t,f)=>{const k=el('button','chip',t);k.onclick=()=>{SFX.click();set(f(get()));i.value=get();};l.appendChild(k);};b.appendChild(el('div','sh',label));i.type='text';i.inputMode='numeric';i.value=get();i.setAttribute('aria-label',label);i.onkeydown=e=>e.stopPropagation();i.oninput=()=>{const n=parseInt(i.value.replace(/\D/g,''),10);if(n>0)set(n,true);};i.onchange=()=>{set(get());i.value=get();};
  B(steps[0][0],steps[0][1]);l.appendChild(i);for(const s of steps.slice(1))B(s[0],s[1]);b.appendChild(l);return i;}
function openSellAt(id){const it=ITEMS[id],v=MKT.v,o=v&&v.l.find(q=>q[0]===id),lo=MKT.min(id),hi=MKT.top(id),most=()=>Math.min(200,MKT.free(id));let q=Math.min(most(),STACK),p=clamp(o?o[1]:v&&v.avg[id]||Math.ceil(lo*1.5),lo,hi);
  const step=p=>Math.max(1,Math.round(p*0.05));
  openPanel(`Sell ${it.n}`,b=>{const sum=el('div','note'),msg=el('div','onmsg');msg.setAttribute('role','alert');
    note(b,`${it.e} Worth ${goldT(lo)}. Mira herself pays ${goldT(sellOf(id))} for the next one.${o?` Other players ask from <b>${goldT(o[1])}</b>.`:' Nobody else sells it right now.'}${v&&v.avg[id]?` It usually goes for ${goldT(v.avg[id])}.`:''}`);
    const r=el('div','actions'),k=el('button','btn big','Put up for sale'),tell=()=>{const g=q*p,bad=p<lo||p>hi;sum.innerHTML=bad?`The price must be between ${goldT(lo)} and ${goldT(hi)}.`:`All sold you get <b>${goldT(g-Math.round(g*MKT.fee))}</b>. Mira keeps ${goldT(g*MKT.fee)}.`;k.disabled=bad;};
    numRow(b,`How many? You have ${MKT.free(id)}`,()=>q,n=>{q=clamp(n,1,most());tell();},[['−',n=>n-1],['+',n=>n+1],['All',()=>most()]]);
    numRow(b,'Price for one',()=>p,(n,typing)=>{p=typing?n:clamp(n,lo,hi);tell();},[['−',n=>n-step(n)],['+',n=>n+step(n)]]);
    b.appendChild(sum);b.appendChild(msg);const c=el('button','btn ghost','Back');c.onclick=()=>{SFX.click();goBack();};k.style.flex='1';r.appendChild(c);r.appendChild(k);b.appendChild(r);tell();
    mktGo(k,msg,()=>{q=Math.min(q,most());if(q<1)return null;MKT.pull(id,q);return{op:'sell',id,q,p};},trHome);},()=>openSellAt(id));}
async function openBuy(id){const it=ITEMS[id];let l=null,err='',q=1;const draw=()=>openPanel(`Buy ${it.n}`,b=>{if(!l){note(b,err||'Asking for prices…');return;}if(!l.length){note(b,'Too late, somebody else was faster.');onLink(b,['Back',openMarket]);return;}
    const all=Math.min(200,l.reduce((a,o)=>a+o[1],0)),cost=n=>{let g=0,top=0;for(const[p,m]of l){const k=Math.min(m,n);if(k<=0)break;g+=k*p;n-=k;top=p;}return{g,top};},most=()=>{let n=all;while(n>1&&cost(n).g>S.gold)n--;return n;};
    const sum=el('div','note'),msg=el('div','onmsg'),r=el('div','actions'),k=el('button','btn big','Buy'),c=el('button','btn ghost','Back');msg.setAttribute('role','alert');
    const tell=()=>{const{g,top}=cost(q);sum.innerHTML=`${q>1?`Together <b>${goldT(g)}</b>, at most ${goldT(top)} each.`:`<b>${goldT(g)}</b>`}${S.gold<g?` You have ${goldT(S.gold)}.`:''}`;k.disabled=S.gold<g;k.textContent=`Buy for ${goldT(g)}`;};
    note(b,`${it.e} ${l.slice(0,4).map(([p,n])=>`${n} for ${goldT(p)} each`).join(' · ')}${MKT.v&&MKT.v.avg[id]?`<br>Usually ${goldT(MKT.v.avg[id])}.`:''} You have ${have(id)}.`);
    numRow(b,'How many?',()=>q,n=>{q=clamp(n,1,all);tell();},[['−',n=>n-1],['+',n=>n+1],['+10',n=>n+10],['Most',most]]);
    b.appendChild(sum);b.appendChild(msg);c.onclick=()=>{SFX.click();goBack();};k.style.flex='1';r.appendChild(c);r.appendChild(k);b.appendChild(r);tell();
    mktGo(k,msg,()=>{const{g,top}=cost(q);if(S.gold<g)return null;S.gold-=g;return{op:'buy',id,q,p:top,g};},trHome);},draw);draw();
  try{const r=await MKT.item(id);l=r.l||[];}catch(e){err=mktErr(e);}if(panelFn===draw)refresh();}
/* where Mira buys for herself: a word about the other way */
function mktHint(b){if(MKT)row(b,{face:'mira',title:'Other players pay more',sub:'Mira sells it to them at your own price.',btns:[{l:'🤝 Players',cls:'alt',f:openMarket}]});}
/* the same, beside one thing in her Sell tab */
const mktB=id=>MKT&&ON.user&&!ITEMS[id].nt&&MKT.free(id)>0?[{l:'Your price',cls:'alt yp',f:()=>openSellAt(id)}]:[];
