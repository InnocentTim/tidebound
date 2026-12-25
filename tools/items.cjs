/* Writes worker/items.js: what may be traded and what it is worth, asked from the running game itself, so it does not matter
   how an item is written in the source. An item with nt:1 stays out. Needs Playwright, so it is run before a commit
   (sh src/build.sh && node tools/items.cjs) and not by Cloudflare. tests/market.mjs compares the result with the game. */
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),root=path.join(__dirname,'..');
(async()=>{const b=await chromium.launch(),p=await b.newPage(),errs=[];p.on('pageerror',e=>errs.push(e.message));await p.goto('file://'+path.join(root,'tidebound.html'));
  const l=await p.evaluate('Object.entries(ITEMS).filter(([k,i])=>!i.nt).map(([k,i])=>[k,i.sell])');await b.close();
  const bad=l.filter(([k,v])=>!/^\w+$/.test(k)||!Number.isInteger(v)||v<1);if(errs.length||bad.length||l.length<50){console.error('the item list is not right',errs,bad,l.length);process.exit(1);}
  fs.writeFileSync(path.join(root,'worker/items.js'),'/* made by tools/items.cjs from the running game: id and value */\nexport const ITEMS={'+l.map(q=>q.join(':')).join(',')+'};\n');console.log(l.length+' items can be traded');})();
