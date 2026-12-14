import http from 'node:http';
import { randomBytes, timingSafeEqual } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { listRecords, readRecord, mutateRecord, recordHistory } from '../lib/services/ledger-authoring.ts';
const port=Number(process.env.LEDGER_PUBLISHER_PORT||3091);
if(!Number.isInteger(port)||port<1024||port>65535)throw new Error('Invalid publisher port.');
const origin=`http://127.0.0.1:${port}`;
const key=randomBytes(32).toString('hex');
function equals(a:string,b:string){const aa=Buffer.from(a),bb=Buffer.from(b);return aa.length===bb.length&&timingSafeEqual(aa,bb);}
const preview=new URL(process.env.LEDGER_PREVIEW_URL||'http://127.0.0.1:3088');
if(preview.protocol!=='http:'||preview.hostname!=='127.0.0.1'||preview.username||preview.password)throw new Error('Preview must be a local loopback HTTP URL.');
const html=(await readFile(new URL('./publisher.html',import.meta.url),'utf8')).replaceAll('http://127.0.0.1:3088',preview.origin);
const server=http.createServer(async(req,res)=>{
 res.setHeader('Cache-Control','no-store');res.setHeader('X-Content-Type-Options','nosniff');
 res.setHeader('Referrer-Policy','no-referrer');res.setHeader('X-Frame-Options','DENY');
 res.setHeader('Content-Security-Policy',"default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; connect-src 'self'; img-src 'self' data:; form-action 'self'; frame-ancestors 'none'; base-uri 'none'");
 function json(status:number,data:unknown){res.writeHead(status,{'Content-Type':'application/json'});res.end(JSON.stringify(data));}
 try {
  if(req.headers.host!==`127.0.0.1:${port}`){json(403,{error:'Publisher is restricted to its local address.'});return;}
  const url=new URL(req.url||'/',origin);
  if(req.method==='GET'&&url.pathname==='/'&&equals(url.searchParams.get('key')||'',key)){
   res.writeHead(303,{'Set-Cookie':`ledger_publisher=${key}; HttpOnly; SameSite=Strict; Path=/`,'Location':'/'});res.end();return;
  }
  const cookie=req.headers.cookie?.split(';').map(c=>c.trim()).find(c=>c.startsWith('ledger_publisher='))?.slice('ledger_publisher='.length)||'';
  if(!equals(cookie,key)){res.writeHead(401,{'Content-Type':'text/plain'});res.end('Open the private sign-in link printed by npm run publisher on this Mac.');return;}
  if(req.method==='GET'&&url.pathname==='/'){res.writeHead(200,{'Content-Type':'text/html; charset=utf-8'});res.end(html);return;}
  if(req.method==='GET'&&url.pathname==='/api/records'){json(200,await listRecords());return;}
  const match=url.pathname.match(/^\/api\/records\/([a-z0-9]+(?:-[a-z0-9]+)*)(?:\/(publish|unpublish|history))?$/);
  if(req.method==='GET'&&match?.[2]==='history'){json(200,await recordHistory(match[1]));return;}
  if(req.method==='GET'&&match&&!match[2]){json(200,await readRecord(match[1]));return;}
  if(!['POST','PUT'].includes(req.method||'')){json(404,{error:'Not found.'});return;}
  if(req.headers.origin!==origin||!req.headers['content-type']?.startsWith('application/json')){json(403,{error:'A same-origin JSON request is required.'});return;}
  let body='';for await(const chunk of req){body+=chunk.toString();if(Buffer.byteLength(body)>450000){json(413,{error:'Record is too large.'});return;}}
  const data=JSON.parse(body);
  if(req.method==='POST'&&url.pathname==='/api/records'){json(201,await mutateRecord('create',data.record));return;}
  if(match&&req.method==='PUT'&&!match[2]){
   if(data.record?.slug!==match[1])throw new Error('The record slug cannot change.');
   json(200,await mutateRecord('edit',data.record,data.expectedVersion));return;
  }
  if(match&&req.method==='POST'&&['publish','unpublish'].includes(match[2])){
   if(match[2]==='publish'&&data.approvePublication!==true)throw new Error('Confirm public-content approval before publishing.');
   json(200,await mutateRecord(match[2] as 'publish'|'unpublish',match[1],data.expectedVersion));return;
  }
  json(404,{error:'Not found.'});
 }catch(e){json(400,{error:(e as Error).message});}
});
server.listen(port,'127.0.0.1',()=>{
 console.log('Fullheart local publishing workspace. Private local authoring only; no Revenna connection.');
 console.log(`Open on this Mac: ${origin}/?key=${key}`);
 console.log('Keep this private sign-in link local. Closing the process invalidates its session.');
});
