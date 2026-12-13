import {print,credit,cooking} from './album.js';
import {cities} from './cities.js';
import {approvedObjects,regionFor} from './picks.js';
import {specialties,regions} from './specialties.js';

const perPage=24;
const fold=value=>value.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').replace(/[^\p{L}\d]+/gu,' ').trim();
let catalogue;

function indexLibrary(){
  // Burano and Murano are part of Venezia, not separate municipalities.
  const provinces=new Map(cities.map(city=>[city.name,city.province]));
  provinces.set('Burano','VE');
  provinces.set('Murano','VE');
  const lead=['chicca-2','lombardia-16','oggetto-001','liguria-15'];
  const labels=new Intl.Collator('it');
  const entries=[...approvedObjects,...specialties].map((item,i)=>{
    const region=item.region || regionFor(item.province || provinces.get(item.town));
    const kind=item.portions?'recipe':'object';
    const words=fold([item.name,item.title,item.town,region,item.family,item.tag].join(' '));
    // Keep the ten scenes of each illustrated subject on different pages.
    const rank=lead.includes(item.id)?lead.indexOf(item.id)-lead.length:(i+Math.floor(i/10))%10;
    return {item,kind,region,words,rank};
  });
  return entries.sort((a,b)=>a.rank-b.rank || labels.compare(a.item.name,b.item.name));
}

export function libraryMatches(query='',kind='',region=''){
  catalogue??=indexLibrary();
  const terms=fold(query).split(' ');
  return catalogue.filter(entry=>(!kind || kind===entry.kind) && (!region || region===entry.region) &&
    terms.every(term=>entry.words.includes(term)));
}

export function libraryPage(){
  return `<div class="library">
    <section class="library-index">
      <h2 tabindex="-1" id="dialog-title">
        <svg viewBox="0 0 58 45" aria-hidden="true" fill="none" stroke-linecap="round" stroke-linejoin="round" stroke-width="2.3">
          <path fill="#f74023" stroke="#ca2b0d" d="M4 13 Q15 8 28 17 Q38 10 54 11 L56 40 Q36 37 29 43 Q19 36 2 39Z"/>
          <path fill="#fffdf5" stroke="#153bd3" d="M6 9 Q17 7 28 15 Q39 6 51 7 L53 35 Q39 32 29 40 Q16 32 5 35Z M28 15 L29 40"/>
          <path stroke="#cd2913" d="M12 17 Q17 16 22 20 M12 24 L22 26"/>
          <path fill="#ffda00" stroke="#e9a600" d="M39 15 L42 19 47 19 43 23 44 28 40 25 35 28 36 23 33 20 38 19Z"/>
          <path stroke="#153bd3" d="M21 2 L23 6 M33 1 L31 6"/>
        </svg>Biblioteca
      </h2>
      <p class="library-count">${approvedObjects.length} oggetti e ${specialties.length} ricette da ricevere a sorpresa.</p>
      <div role="search" class="library-search">
        <input type="search" aria-label="Cerca nella biblioteca" placeholder="Cerca per nome o paese" autocomplete="off" spellcheck="false">
        <select aria-label="Tipo di regalo" name="kind">
          <option value="">Tutto</option><option value="object">Oggetti</option><option value="recipe">Ricette</option>
        </select>
        <select aria-label="Regione" name="region"><option value="">Tutta Italia</option>
          ${regions.map(name=>`<option>${name}</option>`).join('')}
        </select>
      </div>
      <div class="library-meta"><span role="status" tabindex="-1"></span>
        <button type="button" data-reset hidden>Azzera filtri</button></div>
      <div class="library-grid"></div>
      <nav class="library-pages" aria-label="Pagine della biblioteca"></nav>
    </section>
    <article class="library-detail" hidden></article>
  </div>`;
}

function thumbnail({item,kind}){
  return `<button type="button" data-print="${item.id}" class="${kind}">
    ${print(item)}<strong>${item.name}</strong>
    <small>${kind==='recipe'?'Ricetta':'Oggetto'} · ${item.town}</small>
  </button>`;
}

function detailPage({item,kind,region}){
  return `<button type="button" data-index>← Biblioteca</button>
    <div class="library-spread">
      ${print(item)}
      <div>
        <p class="library-origin">${item.town} · ${region}</p>
        <h2 id="dialog-title" tabindex="-1">${item.name}</h2>
        <p>${item.caption}</p>
        ${credit(item)}
      </div>
      ${kind==='recipe'?cooking(item):''}
    </div>`;
}

// Keep filters, focus and scroll in the mounted index. Only the public
// illustration id goes into browser history, never a search or a location.
const restorers=new WeakMap();
export function restoreLibrary(sheetBody,state){
  const root=sheetBody.querySelector('.library');
  if(state?.paper!=='library' || !restorers.has(root))return false;
  restorers.get(root)(state.libraryId);
  return true;
}

export function mountLibrary(sheetBody){
  const sheet=sheetBody.closest('#sheet');
  const root=sheetBody.querySelector('.library');
  const list=root.querySelector('.library-index');
  const detail=root.querySelector('.library-detail');
  const heading=list.querySelector('h2');
  const grid=list.querySelector('.library-grid');
  const status=list.querySelector('[role=status]');
  const reset=list.querySelector('[data-reset]');
  const pages=list.querySelector('nav');
  const query=list.querySelector('input');
  const kind=list.querySelector('[name=kind]');
  const region=list.querySelector('[name=region]');
  let matches,page,scrollTop=0,trigger;

  function display(next){
    const paginating=next!==undefined;
    page=next??0;
    const total=Math.ceil(matches.length/perPage);
    const start=page*perPage;
    const visible=matches.slice(start,start+perPage);
    status.textContent=!matches.length?'Nessun risultato':total>1?
      `${start+1}–${start+visible.length} di ${matches.length}`:
      `${matches.length} ${matches.length===1?'risultato':'risultati'}`;
    grid.innerHTML=visible.map(thumbnail).join('');
    pages.hidden=total<2;
    pages.innerHTML=total<2?'':`
      <button type="button" aria-label="Pagina precedente" data-step="-1" ${!page?'disabled':''}>←</button>
      <select aria-label="Pagina">
        ${Array.from({length:total},(_,i)=>`<option value="${i}" ${i===page?'selected':''}>Pagina ${i+1} di ${total}</option>`).join('')}
      </select>
      <button type="button" aria-label="Pagina successiva" data-step="1" ${page+1===total?'disabled':''}>→</button>`;
    if(paginating){
      status.focus({preventScroll:true});
      status.scrollIntoView({block:'start',behavior:'instant'});
    }
  }

  function search(){
    matches=libraryMatches(query.value,kind.value,region.value);
    reset.hidden=!(query.value || kind.value || region.value);
    display();
  }
  query.oninput=kind.onchange=region.onchange=search;
  reset.onclick=()=>{
    query.value=kind.value=region.value='';
    search();
    query.focus();
  };
  pages.onclick=event=>{
    const button=event.target.closest('button');
    if(button)display(page+Number(button.dataset.step));
  };
  pages.onchange=event=>display(Number(event.target.value));

  function show(id){
    const entry=id && matches.find(({item})=>item.id===id);
    if(entry){
      scrollTop=sheet.scrollTop;
      trigger=grid.querySelector(`[data-print="${entry.item.id}"]`);
      list.hidden=true;
      heading.removeAttribute('id');
      detail.innerHTML=detailPage(entry);
      detail.hidden=false;
      const recipe=detail.querySelector('.cooking');
      if(recipe)recipe.open=true;
      detail.querySelector('[data-index]').onclick=()=>history.back();
      sheet.scrollTop=0;
      detail.querySelector('h2').focus({preventScroll:true});
    }else{
      detail.hidden=true;
      detail.replaceChildren();
      list.hidden=false;
      heading.id='dialog-title';
      (trigger || heading).focus({preventScroll:true});
      sheet.scrollTop=scrollTop;
    }
  }
  restorers.set(root,show);
  grid.onclick=event=>{
    const button=event.target.closest('[data-print]');
    if(!button)return;
    const libraryId=button.dataset.print;
    history.pushState({paper:'library',libraryId},'');
    show(libraryId);
  };
  search();
}
