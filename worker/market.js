import {DurableObject} from 'cloudflare:workers';
import {ITEMS} from './items.js';
/* The market between players. There is one for everybody, and it does one thing at a time, so nothing is ever sold twice.
   What it holds, it holds itself: goods leave the player's bag before they get here, and gold waits here until it is collected.
   Nothing is made here. Every piece and every coin that goes out was brought in by somebody, minus the fee.
   The saves of players sit on their own devices and can be changed there. So the market cannot know where goods and gold
   come from. It limits how much one account can bring in on one day instead. */
export const RULE={fee:0.05,max:50,open:8,most:200,days:7,sell:50000,buy:100000,grow:10,rare:60000};
/* max: a price is at most 50 times the value. sell, buy: value brought in, and gold spent, on the first day; every day on the
   market adds the same again, up to 10 times. rare: of one item no more than this value on one day (but always 20 pieces) */
const DAY=864e5,today=()=>Math.floor(Date.now()/DAY),int=(v,a,b)=>Number.isInteger(v)&&v>=a&&v<=b;
export class Market extends DurableObject{
  constructor(ctx,env){super(ctx,env);this.sql=ctx.storage.sql;ctx.blockConcurrencyWhile(async()=>{this.sql.exec(`
    create table if not exists orders(n integer primary key autoincrement,u text not null,item text not null,price integer not null,q integer not null check(q>0),was integer not null,at integer not null);
    create index if not exists by_item on orders(item,price,n);create index if not exists by_u on orders(u);
    create table if not exists box(u text primary key,gold integer not null default 0,goods text not null default '{}') without rowid;
    create table if not exists done(u text not null,k text not null,res text not null,at integer not null,primary key(u,k)) without rowid;
    create table if not exists acct(u text primary key,since integer not null) without rowid;
    create table if not exists day(u text not null,d integer not null,what text not null,n integer not null,primary key(u,d,what)) without rowid;
    create table if not exists trades(item text not null,d integer not null,q integer not null,gold integer not null,primary key(item,d)) without rowid;`);
    if(!await ctx.storage.getAlarm())await ctx.storage.setAlarm(Date.now()+36e5);});}
  all(q,...a){return this.sql.exec(q,...a).toArray();}
  /* once an hour: orders that stood for a week go back to their owner, and old notes are cleared away */
  async alarm(){this.ctx.storage.transactionSync(()=>{for(const o of this.all('select * from orders where at<? limit 500',Date.now()-RULE.days*DAY)){this.sql.exec('delete from orders where n=?',o.n);this.put(o.u,0,{[o.item]:o.q});}
      this.sql.exec('delete from done where at<?',Date.now()-60*DAY);this.sql.exec('delete from day where d<?',today()-2);this.sql.exec('delete from trades where d<?',today()-30);});await this.ctx.storage.setAlarm(Date.now()+36e5);}
  put(u,gold,goods){const b=this.all('select gold,goods from box where u=?',u)[0]||{gold:0,goods:'{}'},g=JSON.parse(b.goods);for(const i in goods)g[i]=(g[i]||0)+goods[i];this.sql.exec('insert or replace into box values(?,?,?)',u,b.gold+gold,JSON.stringify(g));}
  used(u,what){return this.all('select n from day where u=? and d=? and what=?',u,today(),what)[0]?.n||0;}
  use(u,what,n){this.sql.exec('insert into day values(?,?,?,?) on conflict do update set n=n+excluded.n',u,today(),what,n);}
  /* how many times the first day's limit this account has */
  age(u){const now=Date.now();this.sql.exec('insert or ignore into acct values(?,?)',u,now);return Math.min(RULE.grow,1+Math.floor((now-this.all('select since from acct where u=?',u)[0].since)/DAY));}
  /* everything goes through here. u comes from the login, all the rest from the player's game */
  do(u,m){if(!m||typeof m!=='object')return{why:'bad'};
    if(m.op==='view')return this.view(u);if(m.op==='item')return this.item(u,m.item);
    if(!['sell','buy','back','take'].includes(m.op)||typeof m.k!=='string'||!/^[a-z0-9]{12,24}$/.test(m.k))return{why:'bad'};
    return this.ctx.storage.transactionSync(()=>{
      /* the same request again, because the answer got lost: the same answer, and nothing happens twice */
      const was=this.all('select res from done where u=? and k=?',u,m.k)[0];if(was)return JSON.parse(was.res);
      const r=this[m.op](u,m);if(!r.why)this.sql.exec('insert into done values(?,?,?,?)',u,m.k,JSON.stringify(r),Date.now());return r;});}
  view(u){const b=this.all('select gold,goods from box where u=?',u)[0]||{gold:0,goods:'{}'},a=this.age(u);
    return{why:'',l:this.all('select item,min(price) p,sum(q) q from orders where u<>? group by item',u).map(o=>[o.item,o.p,o.q]),avg:Object.fromEntries(this.all('select item,sum(gold)*1.0/sum(q) a from trades where d>? group by item',today()-7).map(o=>[o.item,Math.round(o.a)])),
      mine:this.all('select n,item,price,q,was,at from orders where u=? order by n',u).map(o=>({n:o.n,item:o.item,p:o.price,q:o.q,was:o.was,left:Math.max(0,RULE.days*DAY-(Date.now()-o.at))})),
      box:{gold:b.gold,goods:JSON.parse(b.goods)},sell:RULE.sell*a-this.used(u,'sell'),buy:RULE.buy*a-this.used(u,'buy')};}
  item(u,item){if(!Object.hasOwn(ITEMS,item))return{why:'item'};return{why:'',l:this.all('select price,sum(q) q from orders where item=? and u<>? group by price order by price limit 12',item,u).map(o=>[o.price,o.q])};}
  sell(u,{item,q,p}){if(!Object.hasOwn(ITEMS,item))return{why:'item'};const v=ITEMS[item];if(!int(q,1,RULE.most))return{why:'bad'};if(!int(p,v,v*RULE.max))return{why:'price'};
    if(this.all('select count(*) c from orders where u=?',u)[0].c>=RULE.open)return{why:'open'};
    if(this.used(u,'sell')+q*v>RULE.sell*this.age(u)||this.used(u,item)+q>Math.max(20,Math.floor(RULE.rare/v)))return{why:'limit'};
    this.use(u,'sell',q*v);this.use(u,item,q);this.sql.exec('insert into orders(u,item,price,q,was,at) values(?,?,?,?,?,?)',u,item,p,q,q,Date.now());return{why:'',ok:1};}
  /* takes the cheapest first, each at its own price, as long as the price is right and the gold lasts */
  buy(u,{item,q,p,gold}){if(!Object.hasOwn(ITEMS,item))return{why:'item'};if(!int(q,1,RULE.most)||!int(p,1,1e9)||!int(gold,1,1e9))return{why:'bad'};
    const room=RULE.buy*this.age(u)-this.used(u,'buy');if(gold>room)return{why:'limit'};let got=0,paid=0;
    for(const o of this.all('select * from orders where item=? and u<>? and price<=? order by price,n limit 200',item,u,p)){const n=Math.min(o.q,q-got,Math.floor((gold-paid)/o.price));if(n<1)break;const sum=n*o.price;got+=n;paid+=sum;
      if(n===o.q)this.sql.exec('delete from orders where n=?',o.n);else this.sql.exec('update orders set q=q-? where n=?',n,o.n);this.put(o.u,sum-Math.round(sum*RULE.fee),{});if(got===q)break;}
    if(!got)return{why:'sold'};this.use(u,'buy',paid);this.sql.exec('insert into trades values(?,?,?,?) on conflict do update set q=q+excluded.q,gold=gold+excluded.gold',item,today(),got,paid);return{why:'',got,paid,back:gold-paid};}
  back(u,{n}){const o=int(n,1,1e12)&&this.all('select * from orders where n=? and u=?',n,u)[0];if(!o)return{why:'sold'};this.sql.exec('delete from orders where n=?',n);return{why:'',item:o.item,q:o.q};}
  take(u){const b=this.all('select gold,goods from box where u=?',u)[0];if(!b)return{why:'',gold:0,goods:{}};this.sql.exec('delete from box where u=?',u);return{why:'',gold:b.gold,goods:JSON.parse(b.goods)};}
  /* a deleted account leaves nothing behind. The day's use stays until it is cleared, without anything else about the player */
  forget(u){this.ctx.storage.transactionSync(()=>{for(const t of['orders','box','done','acct'])this.sql.exec(`delete from ${t} where u=?`,u);});return{why:''};}
}
