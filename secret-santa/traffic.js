import {cityFor, deliveries, inTransit, italyMap, enablePan, routeName, escapeText} from './map-view.js';

const maps=new WeakMap();
const cityName=id=>cityFor(id)?.name || 'una città italiana';
const routeLabel=r=>r.fromRegion===r.toRegion && r.fromRegion ? r.fromRegion :
  r.fromCity===r.toCity && r.fromCity ? cityName(r.fromCity) : routeName(r).replace(' – ',' → ');
const amount=(n,wrapped)=>n+(n===1?' pacco':' pacchi')+
  (wrapped?' in viaggio':n===1?' aperto':' aperti');

// Count only actual regional connections. totalSent may include gifts still
// waiting for a match, and must never be treated as a number of journeys.
export function traffic(data) {
  const moving=inTransit(data);
  const opened=deliveries(data);
  return {
    trips:[...moving,...opened],
    wrapped:moving.reduce((n,r)=>n+r.count,0),
    delivered:Number.isSafeInteger(data?.totalDelivered) && data.totalDelivered>0 ? data.totalDelivered : 0
  };
}

function createMap(main) {
  main.innerHTML=`<section class="world">
    <button class="dispatch-note" data-action="sent" hidden></button><h1 class="atlas-title">Italia</h1>
    <div class="pan"><div></div></div>
    <div class="zoom"><button data-action="plus" aria-label="Ingrandisci">+</button><button data-action="minus" aria-label="Riduci">−</button><button data-action="reset" aria-label="Ricentra">◎</button></div>
    <section class="detail" hidden></section>
    <div class="legend"><span class="count" role="status"></span></div>
  </section>`;
  const world=main.querySelector('.world');
  const detail=world.querySelector('.detail');
  const pan=enablePan(world.querySelector('.pan'),showTrip);
  const state={controls:{pan,showTrip},trips:[]};
  maps.set(world,state);

  function showTrip(item) {
    const town=item.closest('[data-town]')?.dataset.town;
    const id=item.closest('[data-trip]')?.dataset.trip;
    const route=state.trips[id];
    const index=item.closest('.all-trips');
    if(!index && !town && !route)return;
    if(index)pan.clearSelection(index);
    else pan.select(town,id);
    const caption=index?'Italia':town?'Comune':amount(route.count,route.fromRegion);
    const title=index?'Tutte le tratte':town?cityName(town):routeLabel(route);
    const name=route?.fromRegion?'wrapped':'opened';
    const rows=route?'':state.trips.map((r,i)=>{
      if(town && r.fromCity!==town && r.toCity!==town)return '';
      return `<button class="line" data-trip="${i}">${escapeText(routeLabel(r))}
        <span class="${r.fromRegion?'wrapped':'opened'}">${amount(r.count,r.fromRegion)}</span></button>`;
    }).join('');
    detail.innerHTML=`<button data-action="dismiss" class="close" aria-label="Chiudi dettaglio">×</button>
      <small class="${route?name:''}">${caption}</small><h2 tabindex="-1">${escapeText(title)}</h2>
      ${route?.fromRegion?'<p>Fino all’apertura mostriamo solo le regioni.</p>':''}${rows}`;
    detail.hidden=false;
    detail.scrollTop=0;
    detail.querySelector('h2').focus({preventScroll:true});
  }
  return state;
}

export function mountMap(main,{mapStats,mapError,geoError,mapVersion,me}) {
  const state=maps.get(main.querySelector('.world')) || createMap(main);
  const own=me?.sent;
  const picked=own?.status==='picked-up';
  const marker=own ? picked && cityFor(own.toCity) ? own.toCity : me.city : null;
  const {trips,wrapped,delivered}=traffic(mapStats);
  const next=JSON.stringify([trips,delivered,!!mapStats,!!mapError,geoError,mapVersion,own?.status,marker]);
  if(state.key===next)return state.controls;
  state.key=next;
  state.trips=trips;
  main.querySelector('.detail').hidden=true;
  const note=main.querySelector('.dispatch-note');
  note.hidden=!own;
  note.innerHTML=own?`<span>Il tuo regalo${cityFor(marker)?' · '+escapeText(cityName(marker)):''}</span>
    <strong>${picked?'Regalo ritirato':'In attesa di apertura'}</strong>`:'';
  main.querySelector('.pan div').innerHTML=geoError?'<button data-action="refresh">Ricarica la carta</button>':italyMap(trips,false,marker);

  const count=main.querySelector('.count');
  if(mapError)count.textContent='Dati non disponibili';
  else if(!mapStats)count.textContent='In collegamento…';
  else if(!trips.length)count.textContent=delivered?amount(delivered,false):'Qui apparirà il primo viaggio.';
  else {
    count.innerHTML=`<button class="all-trips">
      ${wrapped?`<span class="wrapped">${amount(wrapped,true)}</span>`:''}
      ${delivered?`<span class="opened">${amount(delivered,false)}</span>`:''}
      <span class="sr">Vedi tutte le tratte</span></button>`;
    const all=count.querySelector('button');
    all.onclick=()=>state.controls.showTrip(all);
  }
  state.controls.pan.apply();
  return state.controls;
}
