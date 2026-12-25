import http from 'http';import fs from 'fs';import path from 'path';
const d=process.argv[2],T={html:"text/html",js:"text/javascript",png:"image/png",webmanifest:"application/manifest+json"};let h={};
const H=Object.fromEntries(fs.readFileSync(d+'/_headers','utf8').split('\n\n')[0].split('\n').slice(1).filter(Boolean).map(l=>{const i=l.indexOf(':');return[l.slice(0,i).trim(),l.slice(i+1).trim()];}));
http.createServer((q,r)=>{let f=q.url.split(/[?#]/)[0];if(f==='/')f='/index.html';const p=path.join(d,path.normalize(f));if(!fs.existsSync(p)){r.writeHead(404);r.end();return;}r.writeHead(200,{...H,'Content-Type':T[p.split('.').pop()]||'text/plain'});r.end(fs.readFileSync(p));}).listen(8080);
