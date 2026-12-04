(() => {
  'use strict';
  const root = '/neural/';
  const form = document.querySelector('.form');
  const status = document.getElementById('status');
  const input = document.getElementById('password');
  const from64 = value => Uint8Array.from(atob(value), ch => ch.charCodeAt(0));
  const to64 = buffer => btoa(String.fromCharCode(...new Uint8Array(buffer)));
  if (!window.isSecureContext || !navigator.serviceWorker || !crypto.subtle) {
    status.textContent = 'Open this link in a current browser over HTTPS.';
    form.querySelector('button').disabled = true;
    return;
  }
  async function connect() {
    const registration = await navigator.serviceWorker.register(root + 'access-worker.js', {scope: root, updateViaCache:'none'});
    await navigator.serviceWorker.ready;
    if (!navigator.serviceWorker.controller) await new Promise((resolve,reject) => {
      const timer=setTimeout(()=>reject(new Error('worker')),10000);
      navigator.serviceWorker.addEventListener('controllerchange',()=>{clearTimeout(timer);resolve();},{once:true});
    });
    if (location.pathname.startsWith(root + 'interview/')) {
      const currentWorkerUnderstandsInterview = () => new Promise(resolve => {
        const channel = new MessageChannel();
        const finish = ready => {clearTimeout(timer);channel.port1.close();resolve(ready);};
        const timer = setTimeout(() => finish(false), 200);
        channel.port1.onmessage = event => finish(event.data === true);
        navigator.serviceWorker.controller?.postMessage({type:'interview-version'}, [channel.port2]);
      });
      if (!await currentWorkerUnderstandsInterview()) {
        await registration.update();
        const until = Date.now() + 8000;
        while (!await currentWorkerUnderstandsInterview()) {
          if (Date.now() > until) throw new Error('worker');
        }
      }
    }
    const r=await fetch(root+'access-config.json',{cache:'no-store'});
    if(!r.ok) throw new Error('network');
    return r.json();
  }
  const setup=connect();
  const busy=value=>{input.disabled=value;form.querySelector('button').disabled=value;};
  async function open(cfg, raw) {
    const aes=await crypto.subtle.importKey('raw',raw,'AES-GCM',false,['decrypt']);
    const cipher=await fetch(root+'vault/'+cfg.index,{cache:'no-store'});
    if(!cipher.ok) throw new Error('network');
    const bytes=new Uint8Array(await cipher.arrayBuffer());
    const decoded=await crypto.subtle.decrypt({name:'AES-GCM',iv:bytes.slice(0,12),additionalData:new TextEncoder().encode('index')},aes,bytes.slice(12));
    const paths=JSON.parse(new TextDecoder().decode(decoded));
    await new Promise((resolve,reject)=>{
      const channel=new MessageChannel(),timer=setTimeout(()=>reject(new Error('worker')),7000);
      channel.port1.onmessage=e=>{clearTimeout(timer);channel.port1.close();e.data===true?resolve():reject(new Error('worker'));};
      navigator.serviceWorker.controller.postMessage({type:'unlock',aes,paths},[channel.port2]);
    });
    const page=new URL(location.href);
    page.searchParams.set('__view','1');
    const r=await fetch(page,{cache:'no-store'});
    if(!r.ok || r.headers.get('X-Private-View')!=='1')throw new Error('worker');
    const html=await r.text();
    try {sessionStorage.setItem('nc-view-key',to64(raw));} catch {}
    document.open();document.write(html);document.close();
  }
  form.addEventListener('submit',async e=>{
    e.preventDefault();busy(true);status.textContent='Unlocking…';
    try {
      const cfg=await setup;
      const password=await crypto.subtle.importKey('raw',new TextEncoder().encode(input.value),'PBKDF2',false,['deriveBits']);
      const raw=await crypto.subtle.deriveBits({name:'PBKDF2',salt:from64(cfg.salt),iterations:cfg.iterations,hash:'SHA-256'},password,256);
      await open(cfg,raw);
    }catch(error){
      status.textContent=error.name==='OperationError'?'That password did not unlock the page. Try again.':'The studio could not load. Refresh the page and try again.';
      busy(false);input.focus();input.select();
    }
  });
  setup.then(async cfg=>{
    let saved;try{saved=sessionStorage.getItem('nc-view-key');}catch{}
    if(!saved)return;
    busy(true);status.textContent='Opening your session…';
    try{await open(cfg,from64(saved));}catch{try{sessionStorage.removeItem('nc-view-key');}catch{}busy(false);status.textContent='';}
  }).catch(()=>{status.textContent='The studio could not load. Refresh to try again.';});
})();
