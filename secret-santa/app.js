import {installInfo} from './pwa.js';
import {findPrint,print,cooking,credit} from './album.js';
import {sampleObjects,nearbyFoods,distance,regionFor} from './picks.js';
import {firstVisit,startStory,finishStory,brand,home,wrapFor} from './landing.js';
import {cities, nearestCity} from './cities.js';
import {cityFor, italyMap, loadOutline, journeyFor} from './map-view.js';
import {mountMap} from './traffic.js';
import {libraryPage,mountLibrary,restoreLibrary} from './library.js';
import {conversation,mountChat,invitePage,shareInvite} from './correspondence.js';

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
const route = () => location.hash === '#viaggio' ? 'viaggio' : location.hash === '#mappa' ? 'mappa' : 'albero';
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
let pan, showTrip, homeKey, forgetChat;
document.querySelector('.top .brand').innerHTML=brand();
const homeLink=`<a href="#albero" data-action="home" class="brand" aria-label="Gabibbo Natale, torna alla copertina">${brand()}</a>`;
let story, replay=false;
function leaveStory(){
  if(!story)return;
  finishStory();
  story.destroy();
  story=null;
  replay=false;
  homeKey=null;
}
function mountHome(){
  if(replay || firstVisit(token || joined || me)){
    if(!story)story=startStory(main,()=>{
      const focus=main.contains(document.activeElement);
      leaveStory();render();
      if(focus)(main.querySelector('.compose,.outbound')||main).focus({preventScroll:true});
    },Boolean(me?.sent));
    return;
  }
  leaveStory();
  const waiting=!!token && !me && (checking || joined);
  const key=JSON.stringify([me?.sent,me?.received?.opened,me?.received?.wrapStyle,homeError,waiting]);
  if(main.querySelector('.tree-home') && key===homeKey)return;
  homeKey=key;
  main.innerHTML=home(me,waiting,homeError);
}
function info(){
  paperPage(`${pageTitle('Gabibbo Natale','Un regalo a sorpresa')}
    <p>Scegli uno dei dieci disegni e scrivi un augurio. Puoi aggiungere una ricetta dei dintorni. Il sorteggio decide chi riceve il tuo regalo.</p>
    <p>Un invio per dispositivo. Torna nella stessa app o nello stesso browser. Il pacco che ricevi si apre il 25 dicembre dalle 8, ora italiana.</p>
    <p>Il GPS resta sul telefono. La mappa collega le regioni dei pacchi in viaggio e i comuni dopo l’apertura. Solo chi apre vede chi ha scritto.</p>
    <p>Puoi rileggere il tuo invio. Quando un pacco viene aperto, chi lo spedisce e chi lo riceve possono scriversi nella sua chat.</p>
    <button class="quiet" data-action="replay">Rivedi la storia</button>
    <a class="quiet" href="./fonti.html">Fonti e ricette</a>
    <button class="quiet" data-action="library">Biblioteca</button>
    <button class="quiet" data-action="invite">Invita su WhatsApp</button>
    <p class="affiliation">Un progetto indipendente, senza affiliazione con il programma televisivo o con i titolari del personaggio.</p>`);
  installInfo();
}
let journeyKey;
function mountJourney(){
  const journey=journeyFor(me);
  const key=JSON.stringify([journey,mapVersion,geoError,homeError,checking]);
  if(main.querySelector('.journey') && key===journeyKey)return;
  journeyKey=key;
  const [from,to]=journey?.cities || [];
  const back=journey ? '<a href="#albero" data-action="gift-back">Torna al regalo</a>' : '<a href="#albero">Torna all’albero</a>';
  const description=!journey ? checking?'Cerco il tuo pacco…':homeError?'Collegamento non disponibile. Riprova quando sei online.':'Il viaggio si legge da questo dispositivo dopo aver aperto un pacco.' :
    !from?'Per questo pacco non abbiamo entrambi i comuni.':
    !to?'Il pacco è rimasto nello stesso comune.':
    (journey.km || 'Meno di 1')+' km in linea d’aria';
  main.innerHTML=`<article class="journey">
    <div class="log"><nav>${back}</nav>
      <img src="./assets/trenino.svg" alt="" width="134" height="60">
      <h1 tabindex="-1">Il viaggio del pacco</h1>
      <p class="distance">${description}</p>
      ${from?`<ol aria-label="Comuni del viaggio">${journey.cities.map((city,i)=>`<li>
        <span>${!to?'Partenza e arrivo':i?'Arrivo':'Partenza'}</span>
        ${escapeText(city.name)} (${escapeText(city.province)})</li>`).join('')}</ol>`:''}
    </div>
    ${from?`<div class="private-map">${geoError?'<button data-action="refresh">Ricarica la carta</button>':
      italyMap([{fromCity:from.id,toCity:(to||from).id}],true)}</div>`:''}
  </article>`;
}
function render(){
  const map=route()==='mappa',travel=route()==='viaggio';
  if(map || travel)leaveStory();
  document.querySelector('.top').hidden=!map || !sheet.hidden;
  document.body.classList.toggle('on-journey',travel);
  document.body.classList.toggle('on-map',map);
  if(travel)mountJourney();else if(map)({pan,showTrip}=mountMap(main,{mapStats,mapError,geoError,mapVersion,me}));else mountHome();
  main.setAttribute('aria-busy','false');
}
function restoreScene(){
  if(sheet.hidden)return;
  forgetChat?.();forgetChat=null;
  sheet.hidden=true;sheetBody.replaceChildren();main.hidden=false;
  document.querySelector('.top').hidden=route()!=='mappa';
  story?.sync();
  (returnFocus?.isConnected ? returnFocus : main).focus({preventScroll:true});
}
function paperPage(content,page='sheet'){
  if(sheet.hidden){
    returnFocus=document.activeElement;
    if(!history.state?.paper)history.pushState({paper:page},'');
  }
  forgetChat?.();forgetChat=null;
  sheetBody.innerHTML='<div class="sheet-inner">'+homeLink+'<button type="button" class="close" aria-label="Chiudi" data-action="close">×</button>'+content+'</div>';
  main.hidden=true;document.querySelector('.top').hidden=true;sheet.hidden=false;
  story?.sync();
  sheet.scrollTop=0;sheet.querySelector('#dialog-title').focus({preventScroll:true});
}
function closeSheet(){
  if(pending)return;
  if(history.state?.paper==='editor' || history.state?.libraryId)history.go(-2);
  else if(history.state?.paper)history.back();else restoreScene();
}
window.addEventListener('popstate',()=>{
  if(restoreLibrary(sheetBody,history.state))return;
  const page=history.state?.paper;
  if(page==='gift' && me?.received?.opened && route()==='albero'){
    restoreScene();render();giftSheet();return;
  }
  if(!me?.sent && !pending && route()==='albero'){
    if(page==='picks'){picker();return;}
    if(page==='editor' && draft.objectId){editor();return;}
  }
  restoreScene();render();
  if(page)history.replaceState(null,'');
});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'){
    if(!sheet.hidden)closeSheet();
    else if(main.querySelector('.detail'))main.querySelector('.detail').hidden=true;
  }
  if(['Enter',' '].includes(e.key) && e.target.matches('svg [role=button]')){
    e.preventDefault();showTrip(e.target);
  }
});
async function pullMe() {
  if (!token || checking || pending || (me?.received?.opened && me.sent?.status === 'picked-up')) return;
  const requestedToken=token;
  checking=true;
  try {
    const latest=await api('me');
    if (requestedToken===token && !pending) {
      const pickedUp=latest.sent?.status==='picked-up' && me?.sent?.status!=='picked-up';
      me=latest;joined=true;homeError='';
      try {localStorage.setItem(joinedKey,'yes');} catch {}
      if(pickedUp && !sheet.hidden && history.state?.paper==='sent')sentSheet();
      if(me.sent && !sheet.hidden && ['editor','picks'].includes(history.state?.paper))closeSheet();
    }
  } catch(e) {
    if(requestedToken!==token) return;
    if(e.status===401){me=null;if(['sent','gift'].includes(history.state?.paper))restoreScene();}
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
const pageTitle = (eyebrow,title) => `${eyebrow==='Gabibbo Natale'?'':`<p class="kicker">${eyebrow}</p>`}<h2 id="dialog-title" tabindex="-1">${title}</h2>`;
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
const messages = [
  'Ho messo un po’ di neve nel pacco. Aprilo prima che si sciolga!',
  'Un regalo piccolo piccolo, per una giornata grandissima.',
  'Non so dove arriverà questo pacco. Spero ti trovi col sorriso!',
  'Che a tavola ci sia sempre posto per una persona in più.',
  'Dal mio angolo d’Italia al tuo, con un abbraccio di Natale.'
];
function mounted(item, edit=false) {
  const kind=item.portions?'food':'objects';
  return `<figure class="mounted" data-kind="${kind}">
    <div class="perforation">${print(item)}</div>
    <figcaption><small>${item.town || item.family}${item.region?' · '+item.region:''}</small>
    <h3>${item.title || item.name}</h3>${item.caption?`<p>${item.caption}</p>`:''}${credit(item)}
    ${edit?kind==='food'?'<button type="button" class="quiet" id="remove-food">Rimuovi ricetta</button>':'<button type="button" class="quiet" id="change">Cambia oggetto</button>':''}</figcaption>
    ${cooking(item)}
  </figure>`;
}

let suggestion=0;
const picksKey=draftKey+'-ten';
function persist(){
  try {sessionStorage.setItem(draftKey,JSON.stringify(draft));} catch {}
}
function choices(){
  let stored;
  try {stored=JSON.parse(localStorage.getItem(picksKey));} catch {}
  const picks=sampleObjects(draft.picks || stored);
  draft.picks=picks.map(d=>d.id);
  if(JSON.stringify(stored)!==JSON.stringify(draft.picks)){
    try {localStorage.setItem(picksKey,JSON.stringify(draft.picks));} catch {}
  }
  persist();
  return picks;
}
function picker(){
  const picks=choices();
  paperPage(`${pageTitle('Gabibbo Natale','Quale regali?')}
    <div class="ten">${picks.map(d=>`<button class="pick" data-object="${d.id}">${print(d)}<span>${d.name}</span></button>`).join('')}</div>`,'picks');
  sheetBody.querySelector('.ten').onclick=e=>{
    const item=e.target.closest('button');
    if(!item || pending)return;
    draft.objectId=item.dataset.object;
    persist();
    history.pushState({paper:'editor'},'');
    editor();
  };
}
function compose(){
  if(joined && !me){pullMe();toast('Recupero il tuo pacco. Riprova tra poco.');return;}
  if(me?.sent)return;
  leaveStory();render();
  if(draft.objectId && choices().some(d=>d.id===draft.objectId)){
    history.pushState({paper:'picks'},'');
    history.pushState({paper:'editor'},'');
    editor();
  } else picker();
}
function locality(form,update){
  const input=form.elements.namedItem('city');
  if(!input){
    update(cityFor(me?.city));
    return ()=>cityFor(me?.city);
  }
  const list=form.querySelector('#city-options'), geo=form.querySelector('#geo-note');
  let selected=null, matches=[], focused=-1, revision=0;
  function display(listOpen) {
    list.innerHTML=listOpen ? matches.map((c,i)=>`<li id="opt-${i}" role="option" aria-selected="${i===focused}" data-n="${i}">${escapeText(c.name)} <span class="subtle">· ${escapeText(c.province)}</span></li>`).join('') : '';
    input.setAttribute('aria-expanded',String(listOpen && matches.length>0));
    if (listOpen && focused>=0) {input.setAttribute('aria-activedescendant','opt-'+focused);list.children[focused]?.scrollIntoView({block:'nearest'});} else input.removeAttribute('aria-activedescendant');
  }
  function choose(city) {if(!city)return;revision++;selected=city;draft.city=city.id;persist();update(city);input.value=city.name+' ('+city.province+')';matches=[];focused=-1;input.setCustomValidity('');display(false);}
  function search() {
    revision++;selected=null;delete draft.city;delete draft.specialty;persist();update(null);focused=-1;input.setCustomValidity('');const q=fold(input.value);matches=[];
    if (q) {
      const start=cityIndex.filter(item=>item.text.startsWith(q));
      const found=start.length >= 8 ? start : [...start,...cityIndex.filter(item=>!item.text.startsWith(q) && item.text.includes(q))];
      matches=found.slice(0,8).map(hit=>hit.city);
    }
    if(matches[0] && fold(matches[0].name)===q && !matches.slice(1).some(c=>fold(c.name)===q)){
      selected=matches[0];draft.city=selected.id;persist();update(selected);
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
    const btn=e.currentTarget, request=++revision;
    if (!navigator.geolocation){geo.textContent='La posizione non è disponibile. Scrivi il nome del comune.';input.focus();return;}
    btn.disabled=true;geo.textContent='Sto cercando il comune più vicino…';
    navigator.geolocation.getCurrentPosition(pos=>{
      btn.disabled=false;if(request!==revision || !form.isConnected)return;const city=nearestCity(pos.coords.latitude,pos.coords.longitude);
      if (city){choose(city);geo.textContent='Comune suggerito. Puoi cambiarlo prima di continuare.';}
      else geo.textContent='Nessun comune italiano nelle vicinanze. Puoi sceglierlo a mano.';
    },()=>{btn.disabled=false;if(request!==revision || !form.isConnected)return;geo.textContent='Posizione non disponibile. Cerca il tuo comune per nome.';},{timeout:10000,maximumAge:60000});
  });

  choose(cityFor(draft.city));
  return ()=>selected;
}
function editor(){
  const object=choices().find(d=>d.id===draft.objectId);
  if(!object)return picker();
  const identity=me?`<p class="origin">Da ${escapeText(me.name)} · ${escapeText(cityName(me.city))}</p>`:`
    <div class="field"><label for="sender-name">Il tuo nome</label><input id="sender-name" name="name" value="${escapeText(draft.name)}" autocomplete="given-name" maxlength="40" placeholder="Anche un soprannome" required></div>
    <div class="field"><label for="city">Comune di partenza</label><input id="city" name="city" role="combobox" aria-autocomplete="list" aria-expanded="false" aria-controls="city-options" autocomplete="off" placeholder="Cerca il tuo comune" required>
    <ul class="suggestions" id="city-options" role="listbox" aria-label="Comuni trovati"></ul>
    <button class="gps" type="button" id="gps">Usa la posizione</button><p class="field-info" id="geo-note" aria-live="polite">Le coordinate restano sul telefono.</p></div>`;
  paperPage(`${pageTitle('Gabibbo Natale','Il tuo pacco')}
    <form class="form" id="craft-form">
      <div class="collection">${mounted(object,true)}
        <div class="field"><label for="message">Il biglietto</label>
        <textarea id="message" name="message" maxlength="1200" required placeholder="Che cosa vuoi augurare?">${escapeText(draft.message)}</textarea>
        <button type="button" id="suggest" class="quiet">Suggeriscimi un augurio</button></div>
      </div>
      <div class="writing">${identity}
        <section id="near" aria-label="Ricette facoltative"></section>
        <div class="form-foot"><p class="field-info">Un invio a persona. Solo chi apre vedrà il tuo nome. Sulla mappa appariranno prima le regioni e poi i comuni.</p>
        <button class="primary" type="submit">Spedisci il regalo</button>
        <p class="field-info" id="send-info" role="status"></p></div>${errorSlot}
      </div>
    </form>`,'editor');
  const form=sheet.querySelector('form'),near=form.querySelector('#near');
  form.querySelector('#change').onclick=()=>{if(!pending)history.back();};
  function foods(city){
    near.replaceChildren();
    if(!city){
      near.onclick=null;
      near.innerHTML='<p class="local-note">Scegli il comune per aggiungere una ricetta dei dintorni, se vuoi.</p>';
      return;
    }
    const options=nearbyFoods(city.id);
    const chosen=options.find(item=>item.id===draft.specialty);
    if(!chosen){delete draft.specialty;persist();}
    if(!options.length){
      near.innerHTML='<p class="local-note">Nessuna ricetta vicina in questa raccolta. Puoi spedire il solo regalo.</p>';
      return;
    }
    const regional=distance(city,options[0])>60;
    const hint=regional?'Nessun piatto entro 60 km. Alternative in '+regionFor(city.province)+' entro 120 km.':
      'Entro 60 km da '+escapeText(city.name)+'.';
    near.innerHTML=`<h3>Una ricetta? <small>Facoltativa</small></h3>
      <p class="local-note">${hint} Distanze in linea d’aria.</p>
      ${chosen?mounted(chosen,true):`<div class="flavours">${options.map(item=>`<button type="button" data-food="${item.id}">
        ${print(item)}<span>${item.title}<small>${item.town} · ${Math.round(distance(city,item))} km</small></span></button>`).join('')}</div>`}`;
    near.onclick=e=>{
      const btn=e.target.closest('button');
      if(!btn || pending)return;
      if(btn.id==='remove-food')delete draft.specialty;
      else draft.specialty=btn.dataset.food;
      persist();foods(city);
      near.querySelector('summary,button[data-food]')?.focus({preventScroll:true});
    };
  }
  foods(null);
  const selected=locality(form,foods);
  const note=form.elements.namedItem('message'), suggest=form.querySelector('#suggest');
  const save=()=>{
    draft.message=note.value;
    if(!me)draft.name=form.elements.namedItem('name')?.value || '';
    persist();
    suggest.hidden=!!note.value && !messages.includes(note.value);
    suggest.textContent=note.value?'Prova un altro augurio':'Suggeriscimi un augurio';
  };
  form.addEventListener('input',save);
  suggest.onclick=()=>{
    const previous=note.value;
    do {note.value=messages[suggestion++%messages.length];} while(note.value===previous);
    save();
  };
  save();
  form.addEventListener('submit',async e=>{
    e.preventDefault();if(pending)return;
    save();
    const city=selected();
    if(!city){
      const input=form.elements.namedItem('city');
      input.setCustomValidity('Scegli un comune dall’elenco.');input.reportValidity();return;
    }
    const stop=working(form,'Preparo il pacco…');
    form.inert=true;fail('');
    try{
      if(!me){
        if(joined)throw Error('Recupera il tuo profilo prima di spedire.');
        const deviceToken=await ensureDevice();
        const {message,objectId,specialty}=draft;
        const result=await api('participate',{name:draft.name.trim(),city:city.id,message,objectId,specialty});
        if(deviceToken!==token){stop();pullMe();return;}
        joined=true;
        try {localStorage.setItem(joinedKey,'yes');} catch {}
        me=result.name?result:await api('me');
        homeError='';
      }
      const sender=token;
      if(!me.sent){
        const {message,objectId,specialty}=draft;
        const result=await api('send',{message,objectId,specialty});
        const latest=result.name?result:await api('me');
        if(sender!==token){stop();pullMe();return;}
        me=latest;
      }
      draft={};
      try {sessionStorage.removeItem(draftKey);localStorage.removeItem(picksKey);} catch {}
      stop();
      restoreScene();
      history.replaceState(null,'','#mappa');
      render();main.focus({preventScroll:true});pullMap();
    } catch(err){
      form.inert=false;stop();render();
      if(err.status===409 && !me)await pullMe();
      if(sheet.hidden){toast(err.message);return;}
      if(me && form.querySelector('#city'))editor();
      fail(err.message);sheet.querySelector('.error')?.scrollIntoView({block:'nearest'});
    }
  });
}
function parcelContents(gift,own=false){
  const card=`<div class="enclosure"><h3>${own?'Il tuo biglietto':'Il biglietto'}</h3><p>${escapeText(gift.message)}</p></div>`;
  const object=findPrint(gift.objectId), food=findPrint(gift.specialty);
  const src=/^data:image\/(?:jpeg|png|webp);base64,[a-z0-9+/=]+$/i.test(gift.artwork || '') ? gift.artwork : '';
  return `
    ${own?card:''}
    ${src ? `<img class="gift-img" alt="Illustrazione del regalo: ${escapeText(gift.craft)}" src="${src}">` : ''}
    ${object ? mounted(object) : (src || !food) ? `<div class="enclosure"><h3>L’oggetto</h3><p>${escapeText(gift.craft)}</p></div>` : ''}
    ${food ? mounted(food) : ''}
    ${own?'':card}
    ${gift.recipe ? `<div class="enclosure"><h3>${food?'La variante di chi ti scrive':'La ricetta'}</h3><p>${escapeText(gift.recipe)}</p></div>` : ''}`;
}

async function sentSheet(){
  if(!me?.sent)return;
  const heading=pageTitle('Gabibbo Natale','Il pacco che hai spedito');
  paperPage(heading+'<div class="sent-copy" role="status">Cerco la tua copia…</div>','sent');
  const slot=sheetBody.querySelector('.sent-copy'), device=token;
  try{
    const gift=await api('sent');
    if(!slot.isConnected || device!==token)return;
    const destination=cityFor(gift.toCity);
    const place=destination ? (/^a/i.test(destination.name)?' ad ':' a ')+escapeText(destination.name) : '';
    const status=gift.opened?'Aperto'+place:'Ancora chiuso';
    slot.removeAttribute('role');
    slot.innerHTML=`<p class="postmark"><img src="./assets/trenino.svg" alt="" width="68" height="32">${status}</p>
      <p class="signature">Da ${escapeText(me.name)} · ${escapeText(cityName(me.city))}</p>
      ${gift.opened?conversation('sent'):'<p class="until-open">Quando il pacco sarà aperto, qui potrai scrivere a chi lo ha ricevuto.</p>'}
      ${parcelContents(gift,true)}
      <button class="quiet" data-action="invite">Invita su WhatsApp</button>`;
    if(gift.opened){
      me.sent={status:'picked-up',toCity:gift.toCity};
      forgetChat=mountChat(slot,'sent',api);
      render();
    }
  } catch(e) {
    if(!slot.isConnected || device!==token)return;
    slot.textContent=e.message;
    slot.insertAdjacentHTML('beforeend',' <button class="quiet" data-action="sent">Riprova</button>');
  }
}

function giftSheet() {
  const gift=me?.received;if(!gift){toast('Il tuo pacchetto deve ancora arrivare.');return;}
  if(gift.opened){
    const sender=`Da ${escapeText(gift.fromName || 'un amico')}${cityFor(gift.fromCity)?' · '+escapeText(cityName(gift.fromCity)):''}`;
    paperPage(`${pageTitle('Il pacco è aperto','Il tuo regalo.')}<p class="form-note">${sender}</p>
    <a class="journey-link" href="#viaggio" data-action="journey"><img src="./assets/trenino.svg" width="75" height="34" alt="">Il viaggio del pacco</a>
    ${conversation('received')}
    ${parcelContents(gift)} <button class="quiet" data-action="close">Torna all’albero</button>`);
    history.replaceState({paper:'gift'},'');
    forgetChat=mountChat(sheetBody,'received',api);
    return;
  }
  const date=new Date(me.revealAt), due=Date.now()>=date.getTime();
  const formatted=new Intl.DateTimeFormat('it-IT',{timeZone:'Europe/Rome',day:'numeric',month:'long',hour:'2-digit',minute:'2-digit'}).format(date);
  const opener=`<form class="form" id="open-form">${due ? '' : '<div class="field"><label for="test-code">Codice di prova</label><input id="test-code" name="code" type="password" maxlength="100" required autocomplete="off"></div>'}<button type="submit" class="primary"> Scarta il regalo</button>${errorSlot}</form>`;
  paperPage(`${pageTitle('Gabibbo Natale','Un pacco per te.')}<div class="seal-art" aria-hidden="true"><img src="${wrapFor(gift)}" alt="Un pacco incartato a mano"></div><p class="form-note">Apertura il ${escapeText(formatted)} (ora italiana).</p>
    ${due ? opener : `<details class="test-code"><summary>Hai un codice di prova?</summary>${opener}</details>`}`);
  const form=sheet.querySelector('form');form.addEventListener('submit',async e=>{
    e.preventDefault();if(pending)return;const stop=working(form,'Apro il pacco…');fail('');
    const recipient=token;
    try{
      const result=await api('open',{code:form.elements.namedItem('code')?.value || ''});
      const latest=result.name?result:await api('me');
      stop();
      if(recipient!==token){pullMe();return;}
      me=latest;render();pullMap();
      if(!sheet.hidden)giftSheet();
    }
    catch(e){stop();fail(e.message);}
  });
}
document.addEventListener('click',event=>{
  if(event.target.closest('.skip')){
    event.preventDefault();
    (sheet.hidden?main:sheet.querySelector('#dialog-title')).focus();
    return;
  }
  const action=event.target.closest('[data-action]')?.dataset.action;
  const trip=event.target.closest('button[data-trip]');
  if(trip)return showTrip(trip);
  if(action==='home'){
    event.preventDefault();
    if(pending)return;
    finishStory();leaveStory();
    history.replaceState(null,'','#albero');
    restoreScene();render();main.focus({preventScroll:true});return;
  }
  if(pending)return;
  if(action==='info')info();
  else if(action==='replay'){
    const again=()=>{
      leaveStory();
      if(route()!=='albero')history.replaceState(null,'','#albero');
      replay=true;render();main.focus({preventScroll:true});
    };
    window.addEventListener('popstate',again,{once:true});
    closeSheet();
  }
  else if(action==='craft')compose();
  else if(action==='sent')sentSheet();
  else if(action==='invite'){
    paperPage(invitePage(),'invite');
    history.replaceState({paper:'invite'},'');
  }
  else if(action==='library'){
    paperPage(libraryPage(),'library');
    history.replaceState({paper:'library'},'');
    mountLibrary(sheetBody);
  }
  else if(action==='dismiss'){main.querySelector('.detail').hidden=true;main.focus();}
  else if(action==='plus')pan.zoom(1.4);
  else if(action==='minus')pan.zoom(1/1.4);
  else if(action==='reset')pan.reset();
  else if(action==='journey' && me?.received?.opened){
    event.preventDefault();
    history.pushState({journey:true},'', '#viaggio');
    restoreScene();render();
    main.querySelector('h1').focus({preventScroll:true});
  }
  else if(action==='gift-back'){
    event.preventDefault();
    if(history.state?.journey)history.back();
    else {history.replaceState(null,'','#albero');render();giftSheet();}
  }
  else if(action==='gift') giftSheet();
  else if(action==='close')closeSheet();
  else if(action==='copy' || action==='share')shareInvite(action==='share',toast);
  else if(action==='refresh'){pullOutline();pullMe();pullMap();}
});
window.addEventListener('hashchange',()=>{if(history.state?.paper==='gift' && !sheet.hidden)return; restoreScene();render();window.scrollTo(0,0);if(route()==='mappa'){pullMap();pullOutline();}});
window.addEventListener('storage',event=>{
  if (event.storageArea!==localStorage || (event.key!==deviceKey && event.key!==joinedKey && event.key!==null)) return;
  readIdentity();if(!me && !sheet.hidden)restoreScene();render();
  if (joined) pullMe();
});
document.addEventListener('visibilitychange',()=>{if(!document.hidden){pullMe();pullMap();}});
window.addEventListener('online',()=>{pullMe();pullMap();});

const resumePage=history.state?.paper;
if(resumePage && (!['editor','picks'].includes(resumePage) || !draft.picks))history.replaceState(null,'');
pullMe().then(()=>{
  if(route()!=='albero' || !sheet.hidden || me?.sent || (joined && !me))return;
  if(history.state?.paper==='editor')editor();
  if(history.state?.paper==='picks')picker();
});
render();pullOutline();pullMap();
setInterval(()=>{if(!document.hidden){pullMe();pullMap();}},20000);
