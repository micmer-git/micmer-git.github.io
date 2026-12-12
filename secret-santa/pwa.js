// The browser decides eligibility. Keep its one-shot event only in memory.
let offer;
function installed() {
  return navigator.standalone || matchMedia('(display-mode: standalone)').matches;
}
function update() {
  const box=document.querySelector('#install');
  if(!box)return;
  box.replaceChildren();
  if(installed())return;
  const ios=/iP(hone|ad|od)/.test(navigator.userAgent) ||
    (navigator.platform==='MacIntel' && navigator.maxTouchPoints>1);
  if(offer && !ios) {
    const button=document.createElement('button');
    button.className='quiet';
    button.textContent='Installa';
    button.setAttribute('aria-label','Installa Gabibbo Natale');
    button.onclick=async()=>{
      const event=offer;
      offer=null;
      update();
      try { await event?.prompt(); } catch { /* The browser may have withdrawn the event. */ }
    };
    box.append(button);
  } else if(ios && isSecureContext && 'serviceWorker' in navigator) {
    box.innerHTML='<details><summary>Installa su iPhone o iPad</summary><p>Apri Gabibbo Natale in Safari e tocca Condividi, poi “Aggiungi alla schermata Home”. Se compare “Apri come app web”, attivalo e tocca Aggiungi.</p><p>Hai già partecipato? Ritrovi il regalo nello stesso browser. L’app sulla schermata Home può usare dati separati.</p></details>';
  }
}
export function installInfo() {
  const box=document.createElement('div');
  box.id='install';
  document.querySelector('.sheet-inner').append(box);
  update();
}
if (isSecureContext && 'serviceWorker' in navigator) {
  window.addEventListener('beforeinstallprompt',event=>{
    event.preventDefault();
    offer=event;
    update();
  });
  window.addEventListener('appinstalled',()=>{offer=null;update();});
  navigator.serviceWorker.register('./sw.js',{scope:'./',updateViaCache:'none'}).catch(()=>{});
}
