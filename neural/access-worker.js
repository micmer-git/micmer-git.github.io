'use strict';
importScripts('interview-client.js');
const root=new URL('./',self.location.href);
const sessions=new Map(),resumes=new Map();
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
function trusted(client) {
  if(!client)return false;
  const u=new URL(client.url);
  return u.origin===root.origin && u.pathname.startsWith(root.pathname);
}
self.addEventListener('message',e=>{
  if(!trusted(e.source))return;
  if(e.data?.type==='interview-version')e.ports[0]?.postMessage(true);
  else if(e.data?.type==='unlock'){
    sessions.set(e.source.id,{aes:e.data.aes,paths:e.data.paths});
    e.ports[0]?.postMessage(true);
  }else if(e.data?.type==='lock')sessions.delete(e.source.id);
});
async function decode(aes,blob,path){
  const r=await fetch(new URL('vault/'+blob,root));
  if(!r.ok)throw Error('unavailable');
  const bytes=new Uint8Array(await r.arrayBuffer());
  return crypto.subtle.decrypt({name:'AES-GCM',iv:bytes.subarray(0,12),additionalData:new TextEncoder().encode(path)},aes,bytes.subarray(12));
}
async function resume(id) {
  const client=await self.clients.get(id);
  if(!trusted(client))return null;
  const raw=await new Promise(resolve=>{
    const ch=new MessageChannel(),timer=setTimeout(()=>{ch.port1.close();resolve(null);},1800);
    ch.port1.onmessage=e=>{clearTimeout(timer);ch.port1.close();resolve(e.data);};
    client.postMessage({type:'resume-view'},[ch.port2]);
  });
  if(!raw)return null;
  const aes=await crypto.subtle.importKey('raw',Uint8Array.from(atob(raw),c=>c.charCodeAt(0)),'AES-GCM',false,['decrypt']);
  const cfg=await (await fetch(new URL('access-config.json',root),{cache:'no-store'})).json();
  const paths=JSON.parse(new TextDecoder().decode(await decode(aes,cfg.index,'index')));
  const session={aes,paths};sessions.set(id,session);return session;
}
async function sessionFor(id) {
  if(!id)return null;
  if(sessions.has(id))return sessions.get(id);
  if(!resumes.has(id))resumes.set(id,resume(id).catch(()=>null).finally(()=>resumes.delete(id)));
  return resumes.get(id);
}
async function serve(e,url,path) {
  const session=await sessionFor(e.clientId);
  if(!session)return new Response('Viewing password required.',{status:401,headers:{'Cache-Control':'no-store'}});
  if(path.startsWith('interview/'))return serveInterview(e.request,path.slice('interview/'.length),session);
  const row=Object.hasOwn(session.paths,path) && session.paths[path];
  if(!row)return new Response('File unavailable.',{status:404});
  const bytes=await decode(session.aes,row[0],path);
  const headers={'Content-Type':row[1],'Cache-Control':'private, no-store','X-Private-View':'1','Accept-Ranges':'bytes','X-Content-Type-Options':'nosniff'};
  if(e.resultingClientId && e.request.destination==='worker')sessions.set(e.resultingClientId,session);
  const range=e.request.headers.get('Range');
  if(range){
    const m=/^bytes=(\d*)-(\d*)$/.exec(range);
    const start=m && m[1]?Number(m[1]):m && m[2]?Math.max(0,bytes.byteLength-Number(m[2])):-1;
    const end=m && m[1] && m[2]?Math.min(bytes.byteLength-1,Number(m[2])):bytes.byteLength-1;
    if(start<0 || start>end || start>=bytes.byteLength)return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+bytes.byteLength}});
    headers['Content-Range']='bytes '+start+'-'+end+'/'+bytes.byteLength;
    headers['Content-Length']=String(end-start+1);
    return new Response(e.request.method==='HEAD'?null:bytes.slice(start,end+1),{status:206,headers});
  }
  headers['Content-Length']=String(bytes.byteLength);
  return new Response(e.request.method==='HEAD'?null:bytes,{headers});
}
self.addEventListener('fetch',e=>{
  const url=new URL(e.request.url);
  if(url.origin!==root.origin || !url.pathname.startsWith(root.pathname) || !['HEAD','GET'].includes(e.request.method))return;
  let path=decodeURIComponent(url.pathname.slice(root.pathname.length));
  if(path==='' || path.endsWith('/'))path+='index.html';
  if(path==='demo' || path==='interview')return;
  const publicNames=['access.js','bridge.js','access-worker.js','access-config.json','interview-client.js',
    'assets/geist-latin.woff2','assets/geist-mono-latin.woff2','assets/Geist-OFL.txt',
    'assets/Geist-Mono-OFL.txt','assets/enginsoft-notice.txt'];
  if(publicNames.includes(path) || path.startsWith('vault/') || path.startsWith('vendor/'))return;
  if(path.endsWith('.html') && url.searchParams.get('__view')!=='1')return;
  e.respondWith(serve(e,url,path).catch(()=>new Response('Could not open this file.',{status:503,headers:{'Cache-Control':'no-store'}})));
});
