(() => {
  'use strict';
  const saved='nc-view-key';
  const savedKey=()=>{try{return sessionStorage.getItem(saved);}catch{return null;}};
  navigator.serviceWorker.addEventListener('message',e=>{
    if(e.data?.type==='resume-view' && e.source===navigator.serviceWorker.controller) e.ports[0]?.postMessage(savedKey());
  });
  window.addEventListener('pageshow',e=>{if(e.persisted && !savedKey())location.reload();});
  document.addEventListener('click',async e=>{
    const a=e.target.closest('a[download]');
    if(!a || new URL(a.href).origin!==location.origin || !new URL(a.href).pathname.startsWith('/neural/'))return;
    e.preventDefault();
    try{
      const r=await fetch(a.href);
      if(!r.ok)throw Error('download');
      const url=URL.createObjectURL(await r.blob()),link=document.createElement('a');
      link.href=url;link.download=a.getAttribute('download')||new URL(a.href).pathname.split('/').pop();link.click();
      setTimeout(()=>URL.revokeObjectURL(url),120000);
    }catch{window.alert('The download could not be opened. Refresh and retry.');}
  });
  document.addEventListener('DOMContentLoaded',()=>{
    const footer=document.querySelector('footer') || document.querySelector('.mast nav');
    if(!footer)return;
    const b=document.createElement('button');b.type='button';b.textContent='Lock this tab';
    b.style.cssText='font:12px monospace;border:1px solid currentColor;background:transparent;color:inherit;padding:7px 12px;cursor:pointer;margin:8px 0';
    b.addEventListener('click',()=>{
      try{sessionStorage.removeItem(saved);}catch{}
      navigator.serviceWorker.controller?.postMessage({type:'lock'});
      location.reload();
    });
    (footer.querySelector('.footer-top, .shell, .wrap')||footer).append(b);
  });
})();
