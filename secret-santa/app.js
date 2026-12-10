import {STYLES, treeSvg, parcelSvg} from './styles.js';
import {cities, nearestCity} from './cities.js';
import {cityFor, italyMap, loadOutline} from './map-view.js';

export const apiBase = document.querySelector('meta[name="api-base"]')?.content || '';

const icons = {
  gift:'<rect x="3" y="8" width="18" height="4" rx="1"/><path d="M5 12v8h14v-8M12 8v12"/><path d="M12 8S10 2 6.8 3.8 7.5 8 12 8Zm0 0s2-6 5.2-4.2S16.5 8 12 8Z"/>',
  send:'<path d="m3 10 18-7-7 18-3-8-8-3Zm8 3L21 3"/>',
  share:'<path d="M12 15V3m-4 4 4-4 4 4M6 11H4v9h16v-9h-2"/>',
  arrow:'<path d="M4 12h15m-6-6 6 6-6 6"/>', close:'<path d="m6 6 12 12M18 6 6 18"/>',
  mail:'<rect x="3" y="5" width="18" height="14" rx="1.5"/><path d="m4 7 8 6 8-6"/>',
  pin:'<path d="M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 1 1 14 0Z"/><circle cx="12" cy="10" r="2"/>',
  lock:'<rect x="4" y="10" width="16" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3M12 14v3"/>',
  box:'<path d="m3 8 9-5 9 5-9 5-9-5Zm0 0v9l9 5 9-5V8M12 13v9m-4-16 9 5"/>',
  stamp:'<path d="M3 4h3q1.5 2 3 0h3q1.5 2 3 0h3q1.5 2 3 0v3q-2 1.5 0 3v3q-2 1.5 0 3v3H3v-3q2-1.5 0-3v-3q2-1.5 0-3V4Z"/><path d="m8 14 4-7 4 7Zm4 0v2"/>',
};
const icon = (id,extra='') => `<svg class="i ${extra}" aria-hidden="true" viewBox="0 0 24 24">${icons[id] || ''}</svg>`;
const escapeText = value => String(value ?? '').replace(/[&<>"']/g,char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const styleName = n => STYLES[n]?.name || STYLES[0].name;
const cityName = id => cityFor(id)?.name || 'una città italiana';
const main = document.querySelector('#main'), sheet = document.querySelector('#sheet'), sheetBody = document.querySelector('#sheet-body');
const deviceKey = 'posta-natale-2026-device', joinedKey = 'posta-natale-2026-joined', draftKey = 'posta-natale-2026-draft';
let me = null, mapStats = null, homeError = '', mapError = '', geoError = false, pending = false, checking = false, checkingMap = false, mapVersion = 0;
let draft = {}, toastTimer, returnFocus, selectedRoute='';
try { draft = JSON.parse(sessionStorage.getItem(draftKey) || '{}') || {}; } catch {}
let token='', joined=false;
function readIdentity() {
  const saved = localStorage.getItem(deviceKey) || '';
  if (saved !== token) {token=saved;me=null;homeError='';}
  joined = Boolean(token) && localStorage.getItem(joinedKey)==='yes';
}
try { readIdentity(); } catch {}
function claimDevice() {
  readIdentity();
  if (!token) {
    token=[...crypto.getRandomValues(new Uint8Array(32))].map(x=>x.toString(16).padStart(2,'0')).join('');
    localStorage.setItem(deviceKey,token);
  }
  return token;
}
// Older browsers serialize read/write transactions across tabs, even without Web Locks.
function claimWithIndexedDB() {
  return new Promise((resolve,reject)=>{
    const request=indexedDB.open(deviceKey,1);
    request.onupgradeneeded=()=>request.result.createObjectStore('lock');
    request.onerror=()=>reject(request.error);
    request.onsuccess=()=>{
      const db=request.result, tx=db.transaction('lock','readwrite');
      let claimed;
      tx.objectStore('lock').get('claim').onsuccess=()=>{
        try {claimed=claimDevice();} catch {tx.abort();}
      };
      tx.oncomplete=()=>{db.close();resolve(claimed);};
      tx.onabort=()=>{db.close();reject(tx.error);};
    };
  });
}
async function ensureDevice() {
  try {
    readIdentity();
    if (token) return token;
    return await (navigator.locks ? navigator.locks.request(deviceKey,claimDevice) : claimWithIndexedDB());
  } catch { throw Error('Per ritrovare il tuo albero su questo telefono, abilita lo spazio di archiviazione del browser.'); }
}
const fold = value => value.normalize('NFD').replace(/\p{Diacritic}/gu,'').toLocaleLowerCase('it').trim();
const cityIndex = cities.map(city => ({city,text:fold(city.name)}));
const route = () => location.hash === '#mappa' ? 'mappa' : 'albero';
const toast = msg => {
  const notice = document.querySelector('#notice'); notice.textContent = msg;
  clearTimeout(toastTimer); toastTimer = setTimeout(() => {notice.textContent='';},4400);
};

async function api(path, body) {
  let response;
  try {
    response = await fetch(apiBase + '/api/' + path,{
      method:body === undefined ? 'GET' : 'POST',
      headers:{...(body !== undefined ? {'Content-Type':'application/json'} : {}),...(token && path !== 'map' ? {Authorization:'Bearer ' + token} : {})},
      ...(body === undefined ? {} : {body:JSON.stringify(body)}), cache:'no-store'
    });
  } catch { throw Error('Connessione assente. Controlla la rete e riprova.'); }
  let data;
  try { data = await response.json(); } catch { throw Error('La posta è momentaneamente irraggiungibile. Riprova tra poco.'); }
  if (!response.ok) {
    const error = Error(typeof data.error === 'string' ? data.error : 'La richiesta non è riuscita. Riprova.');
    error.status = response.status;
    throw error;
  }
  return data;
}
function button(text,action,glyph='gift') {
  return `<button type="button" class="primary" data-action="${action}">${icon(glyph)}${escapeText(text)}${icon('arrow','arrow')}</button>`;
}
function postcard() {
  const tree = me?.treeStyle ?? 0;
  const wrap = me ? me.received?.wrapStyle : 1;
  const parcel = me?.received
    ? `<button type="button" class="parcel-art parcel-button" data-action="gift" aria-label="Guarda il tuo pacco in stile ${escapeText(styleName(wrap))}">${parcelSvg(wrap)}</button>`
    : wrap != null ? `<div class="parcel-art" aria-hidden="true">${parcelSvg(wrap)}</div>` : '';
  return `<figure class="folio"><div class="postcard"><div class="scene" role="${me?.received ? 'group' : 'img'}" aria-label="Abete di Natale in stile ${escapeText(styleName(tree))} in un villaggio alpino innevato${wrap != null ? ', con un pacchetto in stile '+escapeText(styleName(wrap)) : ''}.">
    <div class="tree-art" aria-hidden="true">${treeSvg(tree)}</div>${parcel}</div>
    <figcaption class="caption"><span>Abete in stile ${escapeText(styleName(tree))}</span><span class="plate">${me ? 'Tavola' : 'Anteprima'} ${String(tree+1).padStart(2,'0')} / 25</span></figcaption></div></figure>`;
}
function statusRow(glyph,label,detail,action='',link='') {
  return `<div class="row"><span class="status-icon">${icon(glyph)}</span><div><div class="status-label">${label}</div><div class="status-desc">${escapeText(detail)}</div></div>
    ${action ? `<button class="row-action" data-action="${action}">${link}</button>` : ''}</div>`;
}
function home() {
  const received = me?.received, sent = me?.sent;
  const action = !sent ? button('Prepara un regalo','craft') : received ? button(received.opened ? 'Rivedi il regalo' : 'Guarda il pacco','gift','box') : button('Invita un amico','share','share');
  const lead = !sent
    ? 'Inventa un regalo per qualcuno in Italia. La mattina di Natale, una sorpresa aspetta anche te.'
    : received ? `Il tuo pacco è arrivato da ${cityName(received.fromCity)}. ${received.opened ? 'Puoi riaprirlo quando vuoi.' : 'Ti aspetta ai piedi dell’albero.'}`
    : 'Il tuo regalo è partito. Qui troverai il pacco che qualcuno in Italia ha preparato per te.';
  const out = sent ? (sent.status === 'delivered' ? 'Consegnato sotto un altro albero' : 'In attesa di un destinatario') : 'Il tuo regalo è ancora da preparare';
  const incoming = received ? `Da ${received.fromName} · ${cityName(received.fromCity)}` : (me ? 'In attesa di un pacchetto per te' : 'Una sorpresa da un’altra persona');
  return `${homeError ? `<div class="notice-line" role="alert">${escapeText(homeError)} <button data-action="refresh">Riprova</button></div>` : ''}
    <section class="intro"><div class="intro-copy"><p class="kicker"><span class="star" aria-hidden="true">✷</span> Secret Santa · Italia 2026</p>
    <h1>Sotto il tuo<br class="desktop-break"> <em>albero.</em></h1><p class="lead">${escapeText(lead)}</p>${action}</div>${postcard()}</section>
    <section class="dispatch" aria-label="L’ufficio postale"><div><div class="section-heading">${icon('mail')}<h2>Il tuo scambio</h2></div>
    ${statusRow('send','In partenza',out)}
    ${statusRow(received ? 'gift' : 'box','In arrivo',incoming,received ? 'gift' : '',received?.opened ? 'Rivedi' : 'Guarda')}</div>
    <a class="map-tease" href="#mappa"><div class="map-tease-copy"><h2>L’atlante dei regali</h2><p>I viaggi dei pacchetti in Italia.</p><span class="text-link">Esplora la mappa ${icon('arrow')}</span></div>
    <div class="map-thumb" aria-hidden="true">${geoError ? '<div class="map-placeholder">Carta non disponibile</div>' : italyMap(mapStats?.routes || [],true)}</div></a></section>`;
}
function atlas() {
  const routes = mapStats?.routes || [];
  const items = routes.map(r => {
    const key=r.fromCity+':'+r.toCity;
    return `<li><button type="button" class="route-action" data-route="${escapeText(key)}" aria-pressed="${selectedRoute===key}" aria-label="Da ${escapeText(cityName(r.fromCity))} a ${escapeText(cityName(r.toCity))}, ${Number(r.count)||1} pacchi">${escapeText(cityName(r.fromCity))} ${icon('arrow')} ${escapeText(cityName(r.toCity))}<span>×${Number(r.count) || 1}</span></button></li>`;
  }).join('');
  return `<section class="map-heading"><p class="kicker"><span class="star" aria-hidden="true">✷</span> Posta in viaggio</p><h1>L’atlante <em>dei regali.</em></h1>
    <p class="lead">Segui i pacchi da un comune all’altro, fino all’albero che li aspetta.</p></section>
    <section class="atlas"><figure><div class="map-canvas">${geoError ? '<div class="map-placeholder">La carta non è disponibile. <button class="quiet" data-action="refresh">Riprova</button></div>' : italyMap(routes,false,selectedRoute)}</div><figcaption class="chart-key"><span><i class="dash"></i> Percorso di un regalo</span><a href="./fonti.html">Dati geografici</a></figcaption></figure>
    <div><h2>Il bollettino</h2><p class="map-state">${mapError ? escapeText(mapError) : mapStats ? 'Aggiornamento automatico ogni 20 secondi.' : 'Collegamento all’ufficio postale…'}</p>
    ${mapError ? '<button class="quiet" data-action="refresh">Riprova</button>' : ''}
    <div class="numbers"><div><b>${mapStats?.totalSent ?? '—'}</b><span>Pacchi spediti</span></div><div><b>${mapStats?.totalDelivered ?? '—'}</b><span>Pacchi consegnati</span></div></div>
    <h3>Rotte dei pacchi</h3>${items ? `<ul class="route-list">${items}</ul>` : mapStats ? '<p class="empty">Nessun pacco è ancora atterrato. Il primo viaggio comparirà qui appena troverà il suo destinatario.</p>' : ''}
    ${!me?.sent ? button('Prepara un regalo','craft') : ''}</div></section>`;
}
let lastMarkupKey = '';
function render(force=false) {
  const current = route();
  const key = JSON.stringify([current,me?.name,me?.city,me?.treeStyle,me?.sent,me?.received?.fromName,me?.received?.fromCity,me?.received?.wrapStyle,me?.received?.opened,mapStats,mapError,homeError,geoError,mapVersion,selectedRoute]);
  if (!force && key===lastMarkupKey) return;
  lastMarkupKey=key;
  const active = main.contains(document.activeElement) ? document.activeElement?.dataset.action : '';
  main.innerHTML = current === 'mappa' ? atlas() : home();
  if (active && !sheet.open) main.querySelector('[data-action="'+active+'"]')?.focus({preventScroll:true});
  main.setAttribute('aria-busy','false');
  for (const link of document.querySelectorAll('[data-nav]')) {
    if (link.dataset.nav===current) link.setAttribute('aria-current','page'); else link.removeAttribute('aria-current');
  }
}
async function pullMe() {
  if (!token || checking || pending || (me?.received?.opened && me.sent?.status === 'delivered')) return;
  const requestedToken=token;
  checking=true;
  try {
    const latest=await api('me');
    if (requestedToken===token && !pending) {
      me=latest;joined=true;homeError='';
      try {localStorage.setItem(joinedKey,'yes');} catch {}
      if (sheet.open && sheet.querySelector('#join-form')) {
        if (me.sent) closeSheet(); else craftSheet();
      }
    }
  } catch(e) {
    if(requestedToken!==token) return;
    if(e.status===401 && !joined) homeError='';
    else homeError=e.message;
  } finally {checking=false; render();}
}
async function pullMap() {
  if(checkingMap) return; checkingMap=true;
  try {mapStats=await api('map'); mapError='';}
  catch(e) {mapError=e.message;}
  finally {checkingMap=false; render();}
}
async function pullOutline() {
  try {await loadOutline(); geoError=false; mapVersion++;}
  catch {geoError=true;}
  render();
}
function modal(content,focusSelector='#dialog-title') {
  if (!sheet.open) returnFocus=document.activeElement;
  sheetBody.innerHTML=`<div class="sheet-inner"><button type="button" class="close" aria-label="Chiudi" data-action="close">${icon('close')}</button>${content}</div>`;
  if (!sheet.open) sheet.showModal();
  sheet.scrollTop=0; sheet.querySelector(focusSelector)?.focus({preventScroll:true});
}
const modalTitle = (eyebrow,title) => `<p class="kicker">${eyebrow}</p><h2 id="dialog-title" tabindex="-1">${title}</h2>`;
const errorSlot='<p class="error" role="alert"></p>';
function fail(message) {const el=sheet.querySelector('.error'); if(el) el.textContent=message;}
function working(form,label) {
  pending=true;
  const submit=form.querySelector('button[type="submit"]'), previous=submit.textContent;
  submit.disabled=true;submit.textContent=label;
  sheet.querySelector('.close').disabled=true;
  return () => {pending=false;submit.disabled=false;submit.textContent=previous;const x=sheet.querySelector('.close');if(x)x.disabled=false;};
}
function closeSheet() { if (!pending) sheet.close(); }
sheet.addEventListener('cancel',e=>{if(pending)e.preventDefault();});
sheet.addEventListener('click',e=>{if(e.target===sheet){const r=sheet.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closeSheet();}});
sheet.addEventListener('close',()=>{(returnFocus?.isConnected ? returnFocus : main).focus({preventScroll:true});});

function joinSheet() {
  modal(`${modalTitle('Il mittente','La tua cartolina')}<p class="form-note">Per cominciare bastano un nome e una città. La persona che riceverà il regalo vedrà entrambi.</p>
    <form class="form" id="join-form"><div class="field"><label for="sender-name">Il tuo nome</label><input id="sender-name" name="name" autocomplete="given-name" maxlength="40" placeholder="Anche un soprannome" required></div>
    <div class="field"><label for="city">Comune di partenza</label><input id="city" name="city" role="combobox" aria-autocomplete="list" aria-expanded="false" aria-controls="city-options" autocomplete="off" placeholder="Cerca il tuo comune" required>
    <ul class="suggestions" id="city-options" role="listbox" aria-label="Comuni trovati"></ul>
    <button class="gps" type="button" id="gps">${icon('pin')} Usa la posizione</button><p class="field-info" id="geo-note" aria-live="polite">Il GPS serve solo a suggerirti il comune. Le coordinate restano sul telefono.</p></div>
    <div class="form-foot"><p class="field-info">Questo browser custodisce il tuo albero. Torna qui per ritrovare il pacchetto.</p>
    <button class="primary" type="submit">Continua ${icon('arrow')}</button></div>${errorSlot}</form>`);
  const form=sheet.querySelector('form'), input=form.city, list=sheet.querySelector('#city-options'), geo=form.querySelector('#geo-note');
  let selected=null, matches=[], focused=-1;
  function display(listOpen) {
    list.innerHTML=listOpen ? matches.map((c,i)=>`<li id="opt-${i}" role="option" aria-selected="${i===focused}" data-n="${i}">${escapeText(c.name)} <span class="subtle">· ${escapeText(c.province)}</span></li>`).join('') : '';
    input.setAttribute('aria-expanded',String(listOpen && matches.length>0));
    if (listOpen && focused>=0) {input.setAttribute('aria-activedescendant','opt-'+focused);list.children[focused]?.scrollIntoView({block:'nearest'});} else input.removeAttribute('aria-activedescendant');
  }
  function choose(city) {if(!city)return;selected=city;input.value=city.name+' ('+city.province+')';matches=[];focused=-1;input.setCustomValidity('');display(false);}
  function search() {
    selected=null;focused=-1;input.setCustomValidity('');const q=fold(input.value);matches=[];
    if (q) {
      const start=cityIndex.filter(item=>item.text.startsWith(q));
      const found=start.length >= 8 ? start : [...start,...cityIndex.filter(item=>!item.text.startsWith(q) && item.text.includes(q))];
      matches=found.slice(0,8).map(hit=>hit.city);
    }
    display(true);
  }
  input.addEventListener('input',search);
  input.addEventListener('keydown',e=>{
    if (e.key==='Escape' && list.children.length){e.preventDefault();e.stopPropagation();display(false);return;}
    if (!matches.length)return;
    if (e.key==='ArrowDown' || e.key==='ArrowUp'){e.preventDefault();focused=e.key==='ArrowDown'?(focused+1)%matches.length:(focused<=0?matches.length-1:focused-1);display(true);}
    else if(e.key==='Enter'&&list.children.length){e.preventDefault();choose(matches[focused<0?0:focused]);}
  });
  list.addEventListener('click',e=>{const el=e.target.closest('[data-n]');if(el)choose(matches[Number(el.dataset.n)]);});
  form.querySelector('#gps').addEventListener('click',e=>{
    const btn=e.currentTarget;
    if (!navigator.geolocation){geo.textContent='La posizione non è disponibile. Scrivi il nome del comune.';input.focus();return;}
    btn.disabled=true;geo.textContent='Sto cercando il comune più vicino…';
    navigator.geolocation.getCurrentPosition(pos=>{
      btn.disabled=false;const city=nearestCity(pos.coords.latitude,pos.coords.longitude);
      if (city){choose(city);geo.textContent='Comune suggerito. Puoi cambiarlo prima di continuare.';}
      else geo.textContent='Nessun comune italiano nelle vicinanze. Puoi sceglierlo a mano.';
    },()=>{btn.disabled=false;geo.textContent='Posizione non disponibile. Cerca il tuo comune per nome.';},{timeout:10000,maximumAge:60000});
  });
  form.addEventListener('submit',async e=>{
    e.preventDefault();if(pending)return;
    if (!selected) {
      const exact=cityIndex.filter(x=>x.text===fold(input.value));
      if(exact.length===1)choose(exact[0].city);
      else {input.setCustomValidity('Scegli un comune dall’elenco.');input.reportValidity();return;}
    }
    const stop=working(form,'Preparo la cartolina…');fail('');
    try {
      const deviceToken=await ensureDevice();
      const result=await api('join',{name:form.elements.namedItem('name').value.trim(),city:selected.id,token:deviceToken});
      joined=true;localStorage.setItem(joinedKey,'yes');
      me=result.name ? result : await api('me');homeError='';stop();render();if(me.sent) {closeSheet();toast('Ecco il tuo albero.');} else craftSheet();
    } catch(e) {stop();fail(e.message);}
  });
}
function saveDraft(form) {
  draft=Object.fromEntries(new FormData(form));try {sessionStorage.setItem(draftKey,JSON.stringify(draft));} catch {}
}
function craftSheet() {
  if(!me){joinSheet();return;}
  if(me.sent){toast('Il tuo regalo è già partito.');return;}
  modal(`${modalTitle('La bottega','Inventa un regalo.')}<p class="form-note">Descrivi un oggetto. L’IA lo illustrerà in uno dei 25 stili e la posta sceglierà per chi sarà.</p>
    <form class="form" id="craft-form"><div class="field"><label for="craft">Che cosa vuoi creare?</label>
    <textarea id="craft" name="craft" maxlength="600" required placeholder="Una tazza a forma di volpe con il manico di cannella…">${escapeText(draft.craft)}</textarea></div>
    <div class="field"><label for="message">Il tuo biglietto</label><textarea id="message" name="message" maxlength="1200" required placeholder="Un pensiero per chi scarterà il regalo">${escapeText(draft.message)}</textarea></div>
    <div class="field"><label for="recipe">Una ricetta <span class="subtle">(facoltativa)</span></label><textarea id="recipe" name="recipe" maxlength="2400" rows="2" placeholder="Ingredienti e passaggi della tua specialità">${escapeText(draft.recipe)}</textarea></div>
    <div class="form-foot"><button class="primary" type="submit">${icon('send')} Crea e spedisci</button><p class="field-info" aria-live="polite" id="send-info">Un solo regalo per persona. Quando lo spedisci, il pacco viene sigillato.</p></div>${errorSlot}</form>`);
  const form=sheet.querySelector('form');form.addEventListener('input',()=>saveDraft(form));
  form.addEventListener('submit',async e=>{
    e.preventDefault();if(pending)return;saveDraft(form);
    const stop=working(form,'L’illustratore sta lavorando…');fail('');
    const info=form.querySelector('#send-info');info.textContent='Sto illustrando il tuo oggetto e preparando il pacco. Potrebbe volerci un minuto.';
    try {
      const result=await api('send',draft);me=result.name ? result : await api('me');draft={};try {sessionStorage.removeItem(draftKey);} catch {}
      stop();closeSheet();render();pullMap();toast(me.sent?.status==='delivered' ? 'Il tuo regalo è stato consegnato!' : 'Regalo spedito! È in attesa di un destinatario.');
    } catch(err){stop();info.textContent='Il testo è salvato in questa scheda.';fail(err.message);}
  });
}
function giftSheet() {
  const gift=me?.received;if(!gift){toast('Il tuo pacchetto deve ancora arrivare.');return;}
  const sender=`Da ${escapeText(gift.fromName)} · ${escapeText(cityName(gift.fromCity))}`;
  if(gift.opened){
    const src=/^data:image\/(?:jpeg|png|webp);base64,[a-z0-9+/=]+$/i.test(gift.artwork || '') ? gift.artwork : '';
    modal(`${modalTitle('Il pacco è aperto','Il tuo regalo.')}<p class="form-note">${sender}</p>
    ${src ? `<img class="gift-img" alt="Illustrazione del regalo: ${escapeText(gift.craft)}" src="${src}"><p class="art-credit">${escapeText(styleName(gift.artStyle))}</p>` : ''}
    <div class="enclosure"><h3>L’oggetto</h3><p>${escapeText(gift.craft)}</p></div>
    <div class="enclosure"><h3>Il biglietto</h3><p>${escapeText(gift.message)}</p></div>
    ${gift.recipe ? `<div class="enclosure"><h3>La ricetta</h3><p>${escapeText(gift.recipe)}</p></div>` : ''}<button class="quiet" data-action="close">Torna all’albero</button>`);return;
  }
  const date=new Date(me.revealAt), due=Date.now()>=date.getTime();
  const formatted=new Intl.DateTimeFormat('it-IT',{timeZone:'Europe/Rome',day:'numeric',month:'long',hour:'2-digit',minute:'2-digit'}).format(date);
  const opener=`<form class="form" id="open-form">${due ? '' : '<div class="field"><label for="test-code">Codice di prova</label><input id="test-code" name="code" type="password" maxlength="100" required autocomplete="off"></div>'}<button type="submit" class="primary">${icon('gift')} Scarta il regalo</button>${errorSlot}</form>`;
  modal(`${modalTitle('Sotto l’albero','Un pacco per te.')}<div class="seal-art" aria-hidden="true">${parcelSvg(gift.wrapStyle)}</div><p><strong>${sender}</strong></p><p class="form-note">Carta in stile ${escapeText(styleName(gift.wrapStyle))}. Apertura il ${escapeText(formatted)} (ora italiana).</p>
    ${due ? opener : `<details class="test-code"><summary>Hai un codice di prova?</summary>${opener}</details>`}`);
  const form=sheet.querySelector('form');form.addEventListener('submit',async e=>{
    e.preventDefault();if(pending)return;const stop=working(form,'Apro il pacco…');fail('');
    try{const result=await api('open',{code:form.elements.namedItem('code')?.value || ''});me=result.name?result:await api('me');stop();render();giftSheet();}
    catch(e){stop();fail(e.message);}
  });
}
async function shareInvite() {
  const url='https://micmer-git.github.io/secret-santa/';
  if(navigator.share) {
    try {await navigator.share({title:'Posta di Natale',text:'Ci scambiamo un regalo inventato da noi? Apri la tua cartolina di Natale.',url});return;}
    catch(e){if(e.name==='AbortError')return;}
  }
  try {await navigator.clipboard.writeText(url);toast('Link d’invito copiato. Mandalo a un amico!');}
  catch {
    modal(`${modalTitle('Un invito','Passa la posta.')}<p class="form-note">Copia questo link e mandalo a chi vuoi invitare.</p><input class="share-url" aria-label="Link d’invito" value="${escapeText(url)}" readonly><button class="primary" type="button" data-action="select-link">Seleziona il link</button>`);
  }
}
document.addEventListener('click',event=>{
  const routeButton=event.target.closest('[data-route]');
  if(routeButton){
    const key=routeButton.dataset.route;selectedRoute=selectedRoute===key?'':key;
    render();main.querySelector('[data-route="'+CSS.escape(key)+'"]')?.focus({preventScroll:true});return;
  }
  const action=event.target.closest('[data-action]')?.dataset.action;
  if(action==='craft'){if(joined&&!me) {pullMe();toast('Sto recuperando il tuo albero. Riprova tra poco.');} else craftSheet();}
  else if(action==='gift') giftSheet();
  else if(action==='close')closeSheet();
  else if(action==='share')shareInvite();
  else if(action==='select-link'){const field=sheet.querySelector('.share-url');field.focus();field.select();}
  else if(action==='refresh'){pullOutline();pullMe();pullMap();}
});
window.addEventListener('hashchange',()=>{if(sheet.open)closeSheet();render();window.scrollTo(0,0);if(route()==='mappa')pullMap();});
window.addEventListener('storage',event=>{
  if (event.storageArea!==localStorage || (event.key!==deviceKey && event.key!==joinedKey && event.key!==null)) return;
  readIdentity();render();
  if (joined) pullMe();
});
document.addEventListener('visibilitychange',()=>{if(!document.hidden){pullMe();pullMap();}});
window.addEventListener('online',()=>{pullMe();pullMap();});
for(const el of document.querySelectorAll('[data-icon]'))el.innerHTML=icon(el.dataset.icon);
render();pullOutline();pullMe();pullMap();
setInterval(()=>{if(!document.hidden){pullMe();pullMap();}},20000);
