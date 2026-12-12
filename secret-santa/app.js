import {handwriting} from './lettering.js';
import {albumHeader,browse,findPrint,print,regionalStop,cooking} from './album.js';
import {cities, nearestCity} from './cities.js';
import {cityFor, italyMap, loadOutline, itineraries, routeName, enablePan} from './map-view.js';

document.querySelector('.top strong').innerHTML=handwriting('POSTA DI NATALE','NATALE');
export const apiBase = document.querySelector('meta[name="api-base"]')?.content || '';

const escapeText = value => String(value ?? '').replace(/[&<>"']/g,char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));

const cityName = id => cityFor(id)?.name || 'una città italiana';
const main = document.querySelector('#main'), sheet = document.querySelector('#sheet'), sheetBody = document.querySelector('#sheet-body');
const deviceKey = 'posta-natale-2026-device', joinedKey = 'posta-natale-2026-joined', draftKey = 'posta-natale-2026-draft';
let me = null, mapStats = null, homeError = '', mapError = '', geoError = false, pending = false, checking = false, checkingMap = false, mapVersion = 0;
let draft = {}, toastTimer, returnFocus;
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
  } catch { throw Error('Abilita i dati del sito per ritrovare il tuo pacco.'); }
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
let pan, mapKey, homeKey, illustrated=true, trips=[];
function mountHome() {
  if(main.querySelector('.letter'))return;
  const key=JSON.stringify([me?.sent,me?.received?.opened,homeError,joined]);
  if(main.querySelector('.carriage') && key===homeKey)return;
  homeKey=key;
  const dispatch=me?.sent
    ? '<p class="receipt">'+(me.sent.status==='delivered'?'Regalo consegnato':'In attesa di un destinatario')+'</p>'
    : '<button class="primary compose" data-action="craft">Confeziona il tuo regalo</button>';
  main.innerHTML=`<section class="carriage">
    <div class="picture">
      <img src="./assets/carriage.jpg" alt="Un pacco giallo sul sedile del treno. Dietro al vetro, due montagne disegnate col pennarello blu.">
      <div class="weather" aria-hidden="true">${Array.from({length:32},(_,i)=>`<i style="left:${(i*53)%99}%;top:${(i*47)%85}%;animation-delay:-${i*0.73}s"></i>`).join('')}</div>
      <button class="parcel" data-action="welcome" aria-label="Pacco di benvenuto"></button>
    </div>
    <div class="ticket">
      <div class="ticket-title">${handwriting('POSTA')} ${handwriting('DI NATALE','NATALE')}</div>
      <button class="label" data-action="welcome">Pacco di benvenuto</button>
      ${me?.received?'<button class="private" data-action="gift">'+(me.received.opened?'Rileggi il tuo regalo':'Il tuo pacco personale')+'</button>':''}
      ${homeError?'<button class="retry" data-action="refresh">Riprova il collegamento</button>':''}
      ${dispatch}
    </div>
  </section>`;
}
function welcome(){
  if(main.querySelector('.letter'))return;
  history.pushState({paper:'welcome'},'');
  const picture=main.querySelector('.picture');
  picture.hidden=true;
  const card=document.createElement('article');
  card.className='letter';
  card.innerHTML=`<img src="./assets/letter.jpg" alt="Un pettirosso regge una busta gigante nel becco">
    <div><button class="close" aria-label="Chiudi il biglietto" data-action="close">×</button>
    <p class="kicker">Pacco di benvenuto · Per tutti</p>
    <h2 tabindex="-1">Il posto è libero.</h2>
    <p>Ti ho tenuto quello vicino al finestrino. Tra poco il treno curva e si vede tutta la valle. Buon Natale!</p></div>`;
  picture.after(card);
  main.querySelector('.label').hidden=true;
  card.querySelector('h2').focus({preventScroll:true});
}
function info(){
  paperPage(`${pageTitle('Posta di Natale','Come si viaggia')}
    <p>Scegli un oggetto o una specialità dall’album. Puoi anche inventare un regalo e farlo disegnare dall’IA. Ogni specialità include una ricetta di casa. Aggiungi un augurio e la posta sceglie a sorte chi lo riceverà.</p>
    <p>In Sapori, cerca un paese o usa «Vicino a me». Le coordinate restano qui. Le distanze sono tra i centri dei comuni.</p>
    <p>Il pacco sul sedile è per tutti. Il tuo arriva a parte e si apre il 25 dicembre alle 8, ora italiana.</p>
    <p>Torna da questo browser. Sulla carta compaiono solo i comuni e il numero di pacchi. Gli itinerari illustrati sono di fantasia.</p>
    <a class="quiet" href="./fonti.html">Fonti e ricette</a> <button class="quiet" data-action="share">Invita un amico</button>`);
}
function showTrip(item){
  const town=item.closest('[data-town]')?.dataset.town;
  const route=trips[item.closest('[data-trip]')?.dataset.trip];
  if(!town && !route)return;
  pan.select(town, item.closest('[data-trip]')?.dataset.trip);
  const detail=main.querySelector('.detail');
  const caption=route ? (route.illustrated?'Itinerario illustrato':'Consegne reali · '+route.count) : 'Stazione';
  const lines=town ? trips.map((r,i)=>[r,i]).filter(([r])=>r.fromCity===town || r.toCity===town) : [];
  detail.innerHTML='<button data-action="dismiss" class="close" aria-label="Chiudi dettaglio">×</button><small>'+caption+'</small><h2 tabindex="-1">'+
    escapeText(town?cityName(town):routeName(route))+'</h2>'+lines.map(([r,i])=>'<button class="line" data-trip="'+i+'">'+escapeText(routeName(r))+' · '+(r.illustrated?'Illustrato':'Reale')+'</button>').join('');
  const regional=town && regionalStop(cityFor(town)?.province);
  if(regional){
    detail.querySelector('h2').insertAdjacentHTML('afterend',
      `<button class="taste" data-action="food" data-local="${regional.id}" data-station="${town}">${print(regional)} Sapori · ${regional.region}</button>`);
  }
  detail.hidden=false;
  detail.querySelector('h2').focus({preventScroll:true});
}
function mountMap(){
  const next=JSON.stringify([mapStats,mapError,geoError,mapVersion,illustrated]);
  if(!main.querySelector('.world')){
    mapKey='';
    main.innerHTML=`<section class="world"><div class="viaduct"><h1>${handwriting('ITALIA')}</h1></div>
      <div class="pan"><div></div></div>
      <div class="zoom"><button data-action="plus" aria-label="Ingrandisci">+</button><button data-action="minus" aria-label="Riduci">−</button><button data-action="reset" aria-label="Ricentra">◎</button></div>
      <section class="detail" hidden></section>
      <div class="legend"><button data-action="toggle"></button><span class="count"></span></div></section>`;
    pan=enablePan(main.querySelector('.pan'),showTrip);
  }
  if(mapKey===next)return;
  mapKey=next;
  main.querySelector('.detail').hidden=true;
  trips=[...(illustrated?itineraries:[]),...(mapStats?.routes||[])];
  main.querySelector('.pan div').innerHTML=geoError?'<button data-action="refresh">Ricarica la carta</button>':italyMap(trips);
  const count=main.querySelector('.count');
  count.textContent=mapError?'Dati non disponibili':mapStats?'Consegnati · '+mapStats.totalDelivered:'In collegamento…';
  count.title=mapStats?'Spediti: '+mapStats.totalSent:'';
  const toggle=main.querySelector('[data-action=toggle]');
  toggle.textContent='Itinerari illustrati · '+itineraries.length;
  toggle.setAttribute('aria-pressed',String(illustrated));
  pan.apply();
}
function render(){
  const map=route()==='mappa';
  if(map)mountMap();else mountHome();
  main.setAttribute('aria-busy','false');
  const nav=document.querySelector('#switch');
  nav.href=map?'#albero':'#mappa';
  nav.textContent=map?'Vagone':'Italia';
  document.body.classList.toggle('on-map',map);
}
function restoreScene(){
  if(!sheet.hidden){
    sheet.hidden=true;sheet.onscroll=null;sheetBody.replaceChildren();
    main.hidden=false;document.querySelector('.top').hidden=false;
    (returnFocus?.isConnected ? returnFocus : main).focus({preventScroll:true});
  }
  if(main.querySelector('.letter')){
    main.querySelector('.letter').remove();
    main.querySelector('.picture').hidden=false;
    main.querySelector('.label').hidden=false;
    main.querySelector('.parcel').focus({preventScroll:true});
  }
}
function paperPage(content){
  if(sheet.hidden){
    returnFocus=document.activeElement;
    if(!history.state?.paper)history.pushState({paper:'sheet'},'');
  }
  sheet.onscroll=null;
  sheetBody.innerHTML='<div class="sheet-inner"><button type="button" class="close" aria-label="Chiudi" data-action="close">×</button>'+content+'</div>';
  main.hidden=true;document.querySelector('.top').hidden=true;sheet.hidden=false;
  sheet.scrollTop=0;sheet.querySelector('#dialog-title').focus({preventScroll:true});
}
function closeSheet(){
  if(pending)return;
  if(history.state?.paper==='editor')history.go(-2);
  else if(history.state?.paper)history.back();else restoreScene();
}
window.addEventListener('popstate',()=>{
  if (!pending && !me?.sent && history.state?.paper==='sheet' && !sheet.hidden) {
    if(sheet.querySelector('#join-form'))craftSheet();
    else if(sheet.querySelector('#craft-form'))album(savedAlbum?.volume);
    else craftSheet();
    return;
  }
  restoreScene();render();
  if(history.state?.paper)history.replaceState(null,'');
});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'){
    if (sheet.querySelector('input[type="search"]:focus')?.value)return;
    if(!sheet.hidden || main.querySelector('.letter'))closeSheet();
    else if(main.querySelector('.detail'))main.querySelector('.detail').hidden=true;
  }
  if(['Enter',' '].includes(e.key) && e.target.matches('svg [role=button]')){
    e.preventDefault();showTrip(e.target);
  }
});
async function pullMe() {
  if (!token || checking || pending || (me?.received?.opened && me.sent?.status === 'delivered')) return;
  const requestedToken=token;
  checking=true;
  try {
    const latest=await api('me');
    if (requestedToken===token && !pending) {
      me=latest;joined=true;homeError='';
      try {localStorage.setItem(joinedKey,'yes');} catch {}
      if (!sheet.hidden && sheet.querySelector('#join-form')) {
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
const pageTitle = (eyebrow,title) => `<p class="kicker">${eyebrow}</p><h2 id="dialog-title" tabindex="-1">${title}</h2>`;
const errorSlot='<p class="error" role="alert"></p>';
function fail(message) {const el=sheet.querySelector('.error'); if(el) el.textContent=message;}
function working(form,label) {
  pending=true;
  const close=sheet.querySelector('.close');
  const submit=form.querySelector('button[type="submit"]'), previous=submit.textContent;
  submit.disabled=true;submit.textContent=label;
  close.disabled=true;
  return () => {pending=false;submit.disabled=false;submit.textContent=previous;close.disabled=false;};
}
function joinSheet() {
  paperPage(`${pageTitle('Il mittente',handwriting('DA CHI PARTE?','PARTE?'))}<p class="form-note">Chi riceve il pacco vedrà nome e comune.</p>
    <form class="form" id="join-form"><div class="field"><label for="sender-name">Il tuo nome</label><input id="sender-name" name="name" autocomplete="given-name" maxlength="40" placeholder="Anche un soprannome" required></div>
    <div class="field"><label for="city">Comune di partenza</label><input id="city" name="city" role="combobox" aria-autocomplete="list" aria-expanded="false" aria-controls="city-options" autocomplete="off" placeholder="Cerca il tuo comune" required>
    <ul class="suggestions" id="city-options" role="listbox" aria-label="Comuni trovati"></ul>
    <button class="gps" type="button" id="gps"> Usa la posizione</button><p class="field-info" id="geo-note" aria-live="polite">Le coordinate restano sul telefono.</p></div>
    <div class="form-foot"><p class="field-info">Un invio a persona. Torna da questo browser per ritrovare il tuo pacco.</p>
    <button class="primary" type="submit">Spedisci il regalo</button>
    <button class="quiet" type="button" id="edit-draft">Rivedi il biglietto</button><p class="field-info" id="send-info" role="status"></p></div>${errorSlot}</form>`);
  const form=sheet.querySelector('form'), input=form.city, list=sheet.querySelector('#city-options'), geo=form.querySelector('#geo-note');
  form.querySelector('#edit-draft').onclick=()=>{if(!pending)craftSheet();};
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
      me=result.name ? result : await api('me');homeError='';stop();render();if(sheet.hidden)return;if(me.sent) {closeSheet();toast('Pacco ritrovato.');} else await dispatch(form);
    } catch(e) {stop();fail(e.message);}
  });
}
const messages = [
  'Ti auguro che il prossimo treno sia quello che aspettavi. Buon Natale!',
  'Un regalo piccolo piccolo, per una giornata grandissima.',
  'Non so dove arriverà questo pacco. Spero ti trovi col sorriso!',
  'Che a tavola ci sia sempre posto per una persona in più.',
  'Dal mio angolo d’Italia al tuo, con un abbraccio di Natale.'
];
let suggestion=0, savedAlbum;
function persist() {
  try {sessionStorage.setItem(draftKey,JSON.stringify(draft));} catch {}
}
function album(volume='objects') {
  const readOnly=Boolean(me?.sent);
  paperPage(albumHeader(volume,readOnly));
  browse(sheetBody,volume,readOnly,(item,state)=>{
    if(pending)return;
    savedAlbum=state;
    if (me?.sent) return;
    if (!item) {
      delete draft.objectId;
      draft.custom=true;
    } else if (item.region) {
      draft.specialty=item.id;
    } else {
      draft.objectId=item.id;
      draft.custom=false;
    }
    persist();
    if(history.state?.paper==='sheet')history.pushState({paper:'editor',volume:state.volume},'');
    craftSheet();
  },savedAlbum,cityFor(me?.city));
}

function mounted(item, edit=false) {
  const kind=item.region?'food':'objects';
  return `<figure class="mounted" data-kind="${kind}">
    <div class="perforation">${print(item)}</div>
    <figcaption><small>${item.town || item.family}${item.region?' · '+item.region:''}</small>
    <h3>${item.title || item.name}</h3>${item.caption?`<p>${item.caption}</p>`:''}
    ${edit?`<button type="button" class="quiet" data-choose="${kind}">Cambia</button>
    <button type="button" class="quiet" data-remove="${kind}">Rimuovi</button>`:''}</figcaption>
    ${cooking(item)}
  </figure>`;
}

function craftSheet() {
  if(me?.sent){closeSheet();toast('Il tuo regalo è già partito.');return;}
  const object=findPrint(draft.objectId), food=findPrint(draft.specialty);
  const custom=!object && (draft.custom ?? !!draft.craft);
  if(!object && !food && !custom)return album();
  const customField=`<div class="field"><label for="craft">Cosa disegno?</label>
    <textarea id="craft" name="craft" maxlength="600" required placeholder="Una tazza a forma di volpe con il manico di cannella…">${escapeText(draft.craft)}</textarea>
    <p class="field-info">L’IA disegna l’oggetto. Evita nomi, indirizzi e recapiti.</p>
    <button type="button" class="quiet" data-choose="objects">Scegli dall’album</button>
    ${food?'<button type="button" class="quiet" data-remove="objects">Rimuovi</button>':''}</div>`;
  paperPage(`${pageTitle('Posta di Natale · In partenza',handwriting('IL TUO REGALO','REGALO'))}
    <form class="form" id="craft-form">
      <div class="collection">
      ${object?mounted(object,true):custom?customField:''}
      ${food?mounted(food,true):''}
      ${!food?'<button type="button" class="add" data-choose="food">+ Aggiungi una specialità</button>':''}
      ${!object && !custom?'<button type="button" class="add" data-choose="objects">+ Aggiungi un oggetto</button>':''}
      </div>
      <div class="writing">
      <div class="field"><label for="message">Il biglietto</label>
      <textarea id="message" name="message" maxlength="1200" required placeholder="Scrivi un augurio o scegline uno qui sotto.">${escapeText(draft.message)}</textarea>
      <button type="button" id="suggest" class="quiet">Suggeriscimi un augurio</button></div>
      <details ${draft.recipe?'open':''}><summary>${food?'Aggiungi la tua variante':'Allega la tua ricetta'}</summary>
      <div class="field"><label for="recipe">Ingredienti e passaggi</label><textarea id="recipe" name="recipe" maxlength="2400" rows="4">${escapeText(draft.recipe)}</textarea></div></details>
      <div class="form-foot"><button class="primary" type="submit">${me?'Spedisci il regalo':'Continua'}</button>
      <p class="field-info" aria-live="polite" id="send-info">Un invio a persona. Destinatario estratto a sorte.</p></div>${errorSlot}</div>
    </form>`);
  const form=sheet.querySelector('form');
  const save = () => {Object.assign(draft,Object.fromEntries(new FormData(form))); persist();};
  form.addEventListener('input',save);
  form.addEventListener('click',e=>{
    if(pending)return;
    const {choose,remove}=e.target.dataset;
    if(choose) {save();album(choose);}
    if(remove) {
      save();
      if(remove==='food')delete draft.specialty;
      else {delete draft.objectId;draft.custom=false;}
      persist();craftSheet();
    }
  });
  const button=form.querySelector('#suggest');
  const note=form.elements.message;
  let proposed=messages.includes(note.value)?note.value:'';
  function updateButton() {
    button.hidden=!!note.value && note.value!==proposed;
    button.textContent=note.value?'Prova un altro augurio':'Suggeriscimi un augurio';
  }
  note.addEventListener('input',updateButton);
  updateButton();
  button.onclick=()=>{
    if(pending)return;
    const previous=proposed;
    do {proposed=messages[suggestion++%messages.length];} while(previous===proposed);
    note.value=proposed;
    button.textContent='Prova un altro augurio';
    save();
  };
  form.addEventListener('submit',async e=>{
    e.preventDefault();if(pending)return;save();
    if (!me) {
      if (joined) {fail('Sto recuperando il tuo pacco. Riprova tra poco.');pullMe();return;}
      if(history.state?.paper==='sheet')history.pushState({paper:'editor'},'');
      joinSheet();
    } else await dispatch(form);
  });
}

async function dispatch(form) {
  const {message,recipe,objectId,specialty}=draft;
  const craft=!objectId && (draft.custom ?? !!draft.craft) ? draft.craft : undefined;
  const stop=working(form,'In partenza…');fail('');
  const info=form.querySelector('#send-info');
  if(info)info.textContent=craft?'Disegno e verifica richiedono circa un minuto.':'Verifico il biglietto…';
  form.inert=true;
  try {
    const result=await api('send',{message,recipe,objectId,specialty,craft});
    me=result.name ? result : await api('me');
    draft={};try {sessionStorage.removeItem(draftKey);} catch {}
    stop();if(!sheet.hidden)closeSheet();render();pullMap();
    if(route()==='mappa')toast('Il tuo regalo è partito!');
  } catch(err){
    form.inert=false;stop();
    if(!sheet.hidden){
      craftSheet();fail(err.message);sheet.querySelector('.error')?.scrollIntoView({block:'nearest'});
    }else toast(err.message);
  }
}
function giftSheet() {
  const gift=me?.received;if(!gift){toast('Il tuo pacchetto deve ancora arrivare.');return;}
  const sender=`Da ${escapeText(gift.fromName)} · ${escapeText(cityName(gift.fromCity))}`;
  if(gift.opened){
    const object=findPrint(gift.objectId), food=findPrint(gift.specialty);
    const src=/^data:image\/(?:jpeg|png|webp);base64,[a-z0-9+/=]+$/i.test(gift.artwork || '') ? gift.artwork : '';
    paperPage(`${pageTitle('Il pacco è aperto','Il tuo regalo.')}<p class="form-note">${sender}</p>
    ${src ? `<img class="gift-img" alt="Illustrazione del regalo: ${escapeText(gift.craft)}" src="${src}">` : ''}
    ${object ? mounted(object) : (src || !food) ? `<div class="enclosure"><h3>L’oggetto</h3><p>${escapeText(gift.craft)}</p></div>` : ''}
    ${food ? mounted(food) : ''}
    <div class="enclosure"><h3>Il biglietto</h3><p>${escapeText(gift.message)}</p></div>
    ${gift.recipe ? `<div class="enclosure"><h3>${food?'La variante di chi ti scrive':'La ricetta'}</h3><p>${escapeText(gift.recipe)}</p></div>` : ''}<button class="quiet" data-action="close">Torna al vagone</button>`);return;
  }
  const date=new Date(me.revealAt), due=Date.now()>=date.getTime();
  const formatted=new Intl.DateTimeFormat('it-IT',{timeZone:'Europe/Rome',day:'numeric',month:'long',hour:'2-digit',minute:'2-digit'}).format(date);
  const opener=`<form class="form" id="open-form">${due ? '' : '<div class="field"><label for="test-code">Codice di prova</label><input id="test-code" name="code" type="password" maxlength="100" required autocomplete="off"></div>'}<button type="submit" class="primary"> Scarta il regalo</button>${errorSlot}</form>`;
  paperPage(`${pageTitle('Posta personale','Un pacco per te.')}<div class="seal-art" aria-hidden="true"><img src="./assets/parcel.jpg" alt=""></div><p><strong>${sender}</strong></p><p class="form-note">Apertura il ${escapeText(formatted)} (ora italiana).</p>
    ${due ? opener : `<details class="test-code"><summary>Hai un codice di prova?</summary>${opener}</details>`}`);
  const form=sheet.querySelector('form');form.addEventListener('submit',async e=>{
    e.preventDefault();if(pending)return;const stop=working(form,'Apro il pacco…');fail('');
    try{const result=await api('open',{code:form.elements.namedItem('code')?.value || ''});me=result.name?result:await api('me');stop();render();if(!sheet.hidden)giftSheet();}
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
    paperPage(`${pageTitle('Un invito','Passa la posta.')}<p class="form-note">Copia questo link e mandalo a chi vuoi invitare.</p><input class="share-url" aria-label="Link d’invito" value="${escapeText(url)}" readonly><button class="primary" type="button" data-action="select-link">Seleziona il link</button>`);
  }
}
document.addEventListener('click',event=>{
  const action=event.target.closest('[data-action]')?.dataset.action;
  if(event.target.closest('button[data-trip]'))return showTrip(event.target);
  if(pending)return;
  if(action==='info')info();
  else if(action==='welcome')welcome();
  else if(action==='food'){
    const local=findPrint(event.target.closest('button').dataset.local);
    savedAlbum=local ? {volume:'food',filter:local.region,query:'',origin:cityFor(event.target.closest('button').dataset.station)} : undefined;
    album('food');
  }
  else if(action==='craft'){
    if(joined&&!me){pullMe();toast('Recupero il tuo pacco. Riprova tra poco.');}
    else craftSheet();
  }
  else if(action==='dismiss'){main.querySelector('.detail').hidden=true;main.focus();}
  else if(action==='plus')pan.zoom(1.4);
  else if(action==='minus')pan.zoom(1/1.4);
  else if(action==='reset')pan.reset();
  else if(action==='toggle'){illustrated=!illustrated;render();}
  else if(action==='gift') giftSheet();
  else if(action==='close')closeSheet();
  else if(action==='share')shareInvite();
  else if(action==='select-link'){const field=sheet.querySelector('.share-url');field.focus();field.select();}
  else if(action==='refresh'){pullOutline();pullMe();pullMap();}
});
window.addEventListener('hashchange',()=>{restoreScene();render();window.scrollTo(0,0);if(route()==='mappa')pullMap();});
window.addEventListener('storage',event=>{
  if (event.storageArea!==localStorage || (event.key!==deviceKey && event.key!==joinedKey && event.key!==null)) return;
  readIdentity();render();
  if (joined) pullMe();
});
document.addEventListener('visibilitychange',()=>{if(!document.hidden){pullMe();pullMap();}});
window.addEventListener('online',()=>{pullMe();pullMap();});

if(history.state?.paper)history.replaceState(null,'');
render();pullOutline();pullMe();pullMap();
setInterval(()=>{if(!document.hidden){pullMe();pullMap();}},20000);
