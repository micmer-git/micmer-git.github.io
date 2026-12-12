import {cities, nearestCity} from './cities.js';
import {handwriting} from './lettering.js';
import {objects, families, treasures} from './objects.js';
import {specialties, regions} from './specialties.js';

const all = [...objects.slice(0,500), ...specialties, ...treasures];
const pages = new Map(all.map((item, index) => [item.id, Math.floor(index / 100)]));
const index = new Map(all.map(item => [item.id, item]));
export const findPrint = id => index.get(id);
export function print(item) {
  return `<svg class="print" aria-hidden="true" viewBox="-80 -80 160 160"><use x="-80" y="-80" width="160" height="160" href="./assets/album/${pages.get(item.id)}.svg#${item.id}"/></svg>`;
}

const fold = value => value.normalize('NFD').replace(/\p{Diacritic}/gu,'').toLowerCase().replace(/[^a-z0-9]/g,'');
const searches = new Map(all.map(item => [item, fold([item.name,item.region,item.family,item.caption,item.town,item.title,item.ingredients].join(' '))]));
const townByName = new Map(cities.map(c=>[c.name+c.province,c]));
const stops = new Map(specialties.map(item=>[item,townByName.get(item.town+item.province)]));
const names = cities.map(city=>[fold(city.name),city]);
// Only municipal centres enter the distance calculation, including after GPS.
export function distance(origin,item) {
  const town=stops.get(item);
  const radians=Math.PI/180;
  const half = delta=>Math.sin(delta*radians/2)**2;
  const a=half(origin.lat-town.lat)+Math.cos(origin.lat*radians)*Math.cos(town.lat*radians)*half(origin.lon-town.lon);
  return 12742*Math.asin(Math.sqrt(a));
}

export function cooking(item) {
  if(!item.region)return '';
  return `<details class="cooking"><summary>Ricetta inclusa · ${item.portions}</summary>
    <div><h4>${item.title}</h4>
    <p class="home-version">${item.name===item.title?'':item.name+' · '}Versione di casa · ${item.town} (${item.province})</p>
    <h5>Ti serve</h5><p>${item.ingredients}</p>
    <h5>Come si fa</h5><ol>${item.steps.split(/(?<=\.)\s+(?=[A-ZÀÈÉÌÒÙ])/).map(step=>`<li>${step}</li>`).join('')}</ol></div>
  </details>`;
}
// Walk the first spread across subjects and regions, so each turn of the page has a new cast.
function spread(list, stride) {
  return Array.from({length:list.length}, (_,i) => list[(stride*i) % list.length]);
}
const featured = ['lombardia-16','liguria-15','marche-16','lazio-16','sardegna-16','veneto-16',
  'friuli-venezia-giulia-16','puglia-16','molise-16','piemonte-16','abruzzo-16','sicilia-16'];
const firstTaste = [...new Set([...featured.map(findPrint), ...specialties.slice(300), ...spread(specialties.slice(0,300),47)])];
const volumes = {
  objects: { entries:[...treasures,...spread(objects.slice(0,500),113)], groups:families, field:'family', label:'Tutte le serie', hint:'Cerca qui' },
  food: { entries:firstTaste, groups:regions, field:'region', label:'Tutte le regioni', hint:'Cerca qui' }
};

export function albumHeader(volume, readOnly) {
  return `<div class="binding">
    <p class="kicker">Posta di Natale · Album 2026</p>
    <h2 tabindex="-1" id="dialog-title">${readOnly?handwriting('ALBUM'):handwriting('CHE REGALI?','REGALI?')}</h2>
    <div class="volumes">
      <button data-volume="objects" aria-pressed="${volume==='objects'}">Oggetti <sup>${objects.length}</sup></button>
      <button data-volume="food" aria-pressed="${volume==='food'}">Sapori <sup>${specialties.length}</sup></button>
      ${readOnly?'':'<button data-volume="custom">Inventa</button>'}
    </div></div>
    <div class="filter"><input type="search" aria-label="Cerca nell’album" autocomplete="off">
    <select aria-label="Filtra le illustrazioni"></select></div>
    <div class="nearby" hidden>
      <span role="status"></span><button class="gps" type="button">Vicino a me</button>
    </div>
    <section class="spread"></section>
    <p class="found" role="status"></p><button class="more quiet">Sfoglia ancora</button>`;
}

export function browse(root, volume, readOnly, select, saved, home) {
  const panel = root.querySelector('.spread');
  const search = root.querySelector('input');
  const filter = root.querySelector('select');
  const more = root.querySelector('.more');
  const found = root.querySelector('.found');
  const sheet = root.closest('#sheet');
  const close = root.querySelector('.close');
  sheet.onscroll = () => {
    if (!panel.isConnected) {sheet.onscroll=null;return;}
    close.classList.toggle('pinned',sheet.scrollTop>root.querySelector('.binding').offsetHeight);
  };
  const nearby=root.querySelector('.nearby'), locate=nearby.querySelector('button');
  const status=nearby.querySelector('span');
  let matches, limit, orderedFrom;
  let origin = saved && 'origin' in saved ? saved.origin : home;
  locate.onclick=()=>{
    if(orderedFrom) {origin=null;filter.value=search.value='';resetResults();return;}
    const fail=()=>{
      if(!panel.isConnected)return;
      locate.disabled=false;
      status.textContent='Prova a scrivere il tuo comune nella ricerca.';
    };
    if(!navigator.geolocation)return fail();
    locate.disabled=true;
    status.textContent='Cerco il comune sul telefono…';
    navigator.geolocation.getCurrentPosition(({coords})=>{
      if(!panel.isConnected)return;
      const city=nearestCity(coords.latitude,coords.longitude);
      if(!city)return fail();
      locate.disabled=false;
      origin=city;
      if(volume!=='food')return;
      filter.value=search.value='';
      resetResults();
    },fail,{timeout:8500,maximumAge:60000});
  };
  function show(append=false) {
    const source = volumes[volume];
    const query = fold(search.value);
    if (!append) {
      const food=volume==='food';
      nearby.hidden=!food;
      // Exact town queries also work for the thousands of towns without their own stamp.
      const typed=food && query ? names.filter(([name])=>name===query) : [];
      orderedFrom=food && (typed.length===1 ? typed[0][1] : origin);
      matches = source.entries.filter(item =>
        (!filter.value || item[source.field]===filter.value) && (typed.length===1 || searches.get(item).includes(query)));
      if(orderedFrom) matches.sort((a,b)=>distance(orderedFrom,a)-distance(orderedFrom,b));
      locate.textContent=orderedFrom?'Tutta Italia':'Vicino a me';
      status.textContent=orderedFrom ? 'Distanze da '+orderedFrom.name+' in linea d’aria' : 'Cerca un piatto o un comune.';
      limit = 0;
      panel.replaceChildren();
    }
    const next = matches.slice(limit, limit+30);
    const previous = limit;
    limit += next.length;
    more.hidden = limit >= matches.length;
    found.textContent = matches.length ? limit+' di '+matches.length : 'Nessun risultato. Prova un altro nome o cambia filtro.';
    panel.insertAdjacentHTML('beforeend',next.map(item=>`<button class="specimen" data-print="${item.id}">
      <span class="perforation">${print(item)}</span>
      <span>${item.title || item.name}</span>${item.town?`<small>${item.town}${orderedFrom?` · ${Math.round(distance(orderedFrom,item))} km`:''}</small>`:''}</button>`).join(''));
    if (append) panel.children[previous]?.focus();
  }
  function change(name) {
    volume = name;
    const source = volumes[name];
    for (const button of root.querySelectorAll('[data-volume]')) {
      button.setAttribute('aria-pressed',String(button.dataset.volume===name));
    }
    filter.replaceChildren(new Option(source.label,''),...source.groups.map(group=>new Option(group,group)));
    search.placeholder = source.hint;
    search.value = '';
    if (saved?.volume===name) {
      filter.value = saved.filter;
      search.value = saved.query;
    }
    show();
  }
  const state = () => ({volume,filter:filter.value,query:search.value,origin});
  root.querySelector('.volumes').onclick = event => {
    const name=event.target.closest('button')?.dataset.volume;
    if(name==='custom')select(null,state());
    else if(name && name!==volume)change(name);
  };
  function resetResults() {
    // At the end of a long spread a filter change must show the first match.
    sheet.scrollTop=Math.min(sheet.scrollTop,root.querySelector('.binding').offsetHeight);
    show();
  }
  filter.onchange = resetResults;
  search.oninput = resetResults;
  more.onclick = () => show(true);
  panel.onclick = event => {
    const button = event.target.closest('[data-print]');
    if (!button) return;
    const item = index.get(button.dataset.print);
    if (!readOnly) {
      if (!document.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches)
        return select(item,state());
      button.querySelector('.perforation').style.viewTransitionName='stamp';
      const moving = document.startViewTransition(()=>{
        if(!panel.isConnected)return;
        select(item,state());
        const stamp=root.querySelector('[data-kind="'+volume+'"] .perforation');
        if(stamp) stamp.style.viewTransitionName='stamp';
      });
      moving.finished.finally(()=>{
        const stamp=root.querySelector('[data-kind="'+volume+'"] .perforation');
        if(stamp)stamp.style.viewTransitionName='';
      });
      return;
    }
    const active = button.getAttribute('aria-pressed')==='true';
    panel.querySelector('[aria-pressed=true]')?.setAttribute('aria-pressed','false');
    panel.querySelector('.description')?.remove();
    button.setAttribute('aria-pressed',String(!active));
    if(!active && item.caption){
      button.insertAdjacentHTML('afterend',`<article class="description"><h3>${item.name}</h3><p>${item.caption}</p>${cooking(item)}</article>`);
      button.nextElementSibling.querySelector('details')?.setAttribute('open','');
      button.nextElementSibling.scrollIntoView({block:'nearest'});
    }
  };
  change(volume);
}


// Match a public station to an album section without looking up any device.
const provinces = [
  'AQ CH PE TE','MT PZ','CS CZ KR RC VV','AV BN CE NA SA','BO FC FE MO PC PR RA RE RN',
  'GO PN TS UD','FR LT RI RM VT','GE IM SP SV','BG BS CO CR LC LO MB MI MN PV SO VA',
  'AN AP FM MC PU','CB IS','AL AT BI CN NO TO VB VC','BA BR BT FG LE TA','CA NU OR SS SU',
  'AG CL CT EN ME PA RG SR TP','AR FI GR LI LU MS PI PO PT SI','BZ TN','PG TR','AO','BL PD RO TV VE VI VR'
];
export function regionalStop(province) {
  const region = regions[provinces.findIndex(list=>list.split(' ').includes(province))];
  return specialties.find(item=>item.region===region);
}
