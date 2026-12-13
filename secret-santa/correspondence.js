const invitation='https://micmer-git.github.io/secret-santa/';
const greeting='A Natale ci scambiamo regali illustrati in tutta Italia. Entri anche tu?';
const envelope=`<svg viewBox="0 0 90 60" aria-hidden="true" fill="none" stroke="#193bbd" stroke-linecap="round" stroke-linejoin="round" stroke-width="3">
  <path d="M25 14 82 6 86 43 29 53Z" fill="#ffdb57"/>
  <path d="M27 15 57 34 81 7M30 50 46 29M85 42 65 27"/>
  <path d="M59 37C34 28 51 18 55 26 60 14 75 20 59 37Z" stroke="#e52b23" fill="#e52b23"/>
  <path d="m18 25-12 2m12 7-7 2m11 7L4 46"/>
</svg>`;

export function invitePage(){
  const url='https://wa.me/?text='+encodeURIComponent(greeting+' '+invitation);
  return `<div class="invitation">
    ${envelope}
    <h2 tabindex="-1" id="dialog-title">Invita chi vuoi</h2>
    <p>Un disegno e un biglietto da far viaggiare per l’Italia. Chi inviti entra nel sorteggio nazionale quando spedisce il suo regalo.</p>
    <p>Il link non contiene il tuo profilo e non riserva il tuo pacco a chi lo apre.</p>
    <a class="primary whatsapp" target="_blank" rel="noopener noreferrer" href="${url}">Invita su WhatsApp</a>
    <div><button class="quiet" data-action="copy">Copia il link</button>
    ${navigator.share?'<button class="quiet" data-action="share">Altre app</button>':''}</div>
    <input class="share-url" aria-label="Link d’invito" value="${invitation}" readonly hidden>
  </div>`;
}

export async function shareInvite(native,toast){
  const field=document.querySelector('.share-url');
  if(native && navigator.share){
    try {await navigator.share({title:'Gabibbo Natale',text:greeting,url:invitation});return;}
    catch(e){if(e.name==='AbortError')return;}
  }
  try {await navigator.clipboard.writeText(invitation);toast('Link d’invito copiato.');}
  catch {
    if(!field?.isConnected)return;
    field.hidden=false;field.focus();field.select();
  }
}

export function conversation(side){
  return `<details class="correspondence">
    <summary>${envelope}<span>Chat con chi ${side==='sent'?'ha ricevuto il pacco':'ti ha scritto'}</span></summary>
    <p>La conversazione è solo tra voi due. Non condividere numeri, indirizzi o altri dati personali.</p>
    <div role="log" tabindex="0" aria-label="Messaggi" class="letters" aria-relevant="additions"></div>
    <p role="status" class="reading"></p>
    <form>
      <label for="reply">Il tuo messaggio</label>
      <textarea id="reply" rows="2" maxlength="600" required placeholder="Scrivi qui…" autocomplete="off"></textarea>
      <button type="submit" class="primary">Invia</button>
      <p class="error" role="alert"></p>
    </form>
  </details>`;
}

// No message bodies or identifiers in the URL, history, storage or public map.
// Reopening the sheet reconstructs this view from the authorized device.
export function mountChat(root,side,api){
  const box=root.querySelector('.correspondence');
  const log=box.querySelector('.letters'), reading=box.querySelector('.reading');
  const form=box.querySelector('form'), field=form.querySelector('textarea');
  const send=form.querySelector('button'), error=form.querySelector('.error');
  const path='chat/'+side;
  let delay, offset=0, fetching=false, repeat=false, draft;
  const active=()=>box.isConnected && box.open && !document.hidden;
  async function refresh(){
    clearTimeout(delay);
    if(!active())return;
    if(fetching){repeat=true;return;}
    fetching=true;
    if(!offset)reading.textContent='Cerco i messaggi…';
    try{
      const data=await api(path+'?after='+offset);
      if(!active())return;
      const atEnd=log.scrollHeight-log.scrollTop-log.clientHeight<30;
      for(const row of data.messages){
        const p=document.createElement('p'), label=document.createElement('b');
        label.textContent=row.mine?'Tu':side==='sent'?'Chi ha ricevuto':'Chi ha spedito';
        if(row.mine)p.className='mine';
        p.append(label,document.createTextNode(row.message));
        log.append(p);
        offset++;
      }
      if(atEnd && data.messages.length)log.scrollTop=log.scrollHeight;
      reading.textContent=offset?'':'Qui arriverà il primo messaggio.';
      if(data.more)repeat=true;
    } catch(e){if(active())reading.textContent=e.message;}
    finally {
      fetching=false;
      if(active())delay=setTimeout(refresh,repeat?0:6500);
      repeat=false;
    }
  }
  form.onsubmit=async e=>{
    e.preventDefault();
    if(send.disabled || !active())return;
    const message=field.value.trim();
    if(!message){field.focus();return;}
    if(draft?.message!==message)draft={message,nonce:crypto.randomUUID()};
    send.disabled=true;field.readOnly=true;send.textContent='Invio…';error.textContent='';
    try{
      await api(path,draft);
      if(!box.isConnected)return;
      field.value='';draft=null;
      log.scrollTop=log.scrollHeight;
      refresh();
    }catch(e){if(box.isConnected)error.textContent=e.message;}
    finally {send.disabled=false;field.readOnly=false;send.textContent='Invia';}
  };
  box.ontoggle=()=>{
    if(box.open)box.scrollIntoView({block:'nearest'});
    refresh();
  };
  document.addEventListener('visibilitychange',refresh);
  return ()=>{
    clearTimeout(delay);
    document.removeEventListener('visibilitychange',refresh);
  };
}
