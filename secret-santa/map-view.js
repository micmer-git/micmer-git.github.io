import { cities } from './cities.js';

const byId = new Map(cities.map(city => [city.id, city]));
export const cityFor = id => byId.get(id);
let outline;
let loading;
export async function loadOutline() {
  if (outline) return;
  if (!loading) loading = fetch('./italy.json').then(async response => {
    if (!response.ok) throw Error();
    const data = await response.json();
    const features = data.type === 'FeatureCollection' ? data.features : [data];
    outline = features.map(feature => {
      const {type, coordinates} = feature.geometry || feature;
      const polygons = type === 'MultiPolygon' ? coordinates : [coordinates];
      return polygons.map(polygon => polygon.map(ring => ring.map(([lon,lat],i) =>
        (i ? 'L' : 'M') + project(lon,lat).map(x => x.toFixed(1)).join(' ')
      ).join('') + 'Z').join('')).join('');
    }).join('');
  }).finally(() => { loading = null; });
  return loading;
}

function project(lon, lat) { return [12 + (lon - 6.3) * 23, 12 + (47.4 - lat) * 31]; }
const stops = [
  '001272','010025','050026','048017','037006','027042','032006','022205','023091','016024',
  '015146','092009','082053','087015','075035','072006','042002','054039','058091','063049'
];
export const itineraries = stops.map((fromCity,i) => ({
  fromCity, toCity:stops[(i+1)%stops.length], illustrated:true
}));
export function routeName(route) {
  return cityFor(route.fromCity).name+' – '+cityFor(route.toCity).name;
}

// Labels follow the coastline, with abbreviated density at the national scale.
const labels = {
  Torino:[-5,0], Genova:[-5,3], Milano:[-4,-9], Venezia:[6,13], Trieste:[5,-4],
  Firenze:[-2,15], Roma:[-5,3], Napoli:[-6,5], Bari:[6,-3], Cagliari:[-5,4],
  Palermo:[-6,8], Catania:[5,5], Bologna:[6,5], Ancona:[6,0], Trento:[-5,0]
};
const escape = text => String(text).replace(/[&<>"]/g, c => ({
  '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;'
})[c]);

// Intaglio coastline, relief, sea titles and the small mail ferry are decorative.
// All coordinates here are expressed in the projection used by the towns.
function baseMap() {
  const Alps = [[36,70],[45,62],[58,59],[82,51],[97,42],[114,37],[128,35],[143,42],[156,48]];
  const hills = [[49,96],[96,108],[109,111],[151,118],[165,148],[178,165],[186,180],
    [200,195],[222,210],[236,222],[240,249],[242,265],[72,225],[82,241],[192,314],[202,312]];
  const waves = [[17,147],[11,241],[93,177],[100,213],[31,293],[110,318],[192,96],
    [267,105],[289,158],[286,187],[297,228],[174,259],[98,273],[56,318],[222,361],[243,70]];
  const motif = (id,points) => points.map(([x,y]) =>
    '<use href="#'+id+'" transform="translate('+x+' '+y+')"/>').join('');
  return `<defs>
    <path id="land" d="${outline}" fill-rule="evenodd"/>
    <clipPath id="coast"><use href="#land"/></clipPath>
    <pattern id="grid" width="46" height="62" patternUnits="userSpaceOnUse">
      <path d="M0 62V0H46" fill="none" stroke="#718989" stroke-width=".55" opacity=".62"/>
    </pattern>
    <g id="peaks" stroke="#596f69" stroke-linejoin="round" stroke-width=".55">
      <path d="M-10 3L-2 -6L1 -3L4 -9L11 3L3 1Z" fill="#ffffec"/>
      <path d="M-10 3L-2 -6L-1 -2L-4 0M-3 3L4 -9L4 -4L2 -2L4 -2L3 1" fill="#12b653"/>
    </g>
    <path id="ridge" d="M-5 3L-1 -2L1 0L3 -4L7 2" fill="#d2caaa" stroke="#858865" stroke-width=".6"/>
    <path id="wave" d="M0 0q1 1 3 0q1 1 3 0q1 1 3 0m-5 3q1 1 3 0q1 1 3 0"
      stroke="#698a8b" stroke-width=".55" fill="none"/>
    <g id="packet" stroke="#452d30" stroke-width=".7" stroke-linejoin="round">
      <path d="M-6 -4L0 -7L6 -4V3L0 6L-6 3Z" fill="#ebb97e"/>
      <path d="M-6 -4L0 -1L6 -4V3L0 6V-1" fill="#d38d5c"/>
      <path d="M-3 4V-2.5L3 -5.5M3 4V-2.5L-3 -5.5" stroke="#79273b" fill="none" stroke-width="1.5"/>
    </g>
  </defs>
  <g aria-hidden="true" pointer-events="none">
    <rect x="-500" y="-500" width="1300" height="1400" fill="url(#grid)"/>
    ${motif('wave',waves)}
    <g transform="translate(270 42)" stroke="#486766" stroke-width=".65" fill="none">
      <circle r="13"/><circle r="15" stroke-dasharray=".65 2.295"/>
      <path d="M-19 0H19M0 -21V19M-9 -9L9 9M9 -9L-9 9"/>
      <path d="M0 -19L4 0L0 16L-4 0Z" fill="#fdf2d4"/>
      <path d="M0 -19V0H-4ZM0 16V0H4Z" fill="#722638"/>
      <text class="north" y="-24">N</text>
    </g>
    <g transform="translate(35 184)" stroke="#365456" stroke-width=".8" stroke-linejoin="round">
      <path d="M-10 0V-5H-5V-10H1V-7H6V0" fill="#fff5da"/>
      <path d="M-14 -1L14 -2L9 4H-10Z" fill="#ff3923"/>
      <path d="M-6 -10H2M-8 -3H-6M-3 -3H-1M2 -3H4M10 -2V-12M10 -12L5 -10L10 -9"/>
      <path d="M-19 4q4 -1 8 0t8 0t8 0t9 0M-24 7H-8M-5 7H2" fill="none"/>
      <path d="M-3 -13q-4 -5 -11 -3t-10 -1" stroke="#fff9e6" stroke-width="2.4" fill="none"/>
    </g>
    <g class="seas">
      <text transform="translate(235 138) rotate(39)">Mare Adriatico</text>
      <text transform="translate(139 251) rotate(-24)">Mar Tirreno</text>
      <text transform="translate(85 357) rotate(9)">Mediterraneo</text>
      <text transform="translate(289 258) rotate(-57)">Ionio</text>
    </g>
    <g stroke-linejoin="round">
      <use href="#land" fill="none" stroke="#47a8ef" stroke-width="7" opacity=".75"/>
      <use href="#land" fill="none" stroke="#8ad2ff" stroke-width="5.8"/>
      <use href="#land" fill="#fff49a" stroke="#425d59" stroke-width=".95"/>
    </g>
    <g clip-path="url(#coast)">
      ${motif('peaks',Alps)}
      ${motif('ridge',hills)}
    </g>
  </g>`;
}

export function italyMap(routes) {
  if(!outline) return '<p role="status" class="map-placeholder">Carta in caricamento…</p>';
  const towns = new Map();
  const arcs = routes.map((r,i)=>{
    const from = cityFor(r.fromCity), to = cityFor(r.toCity);
    if (!from || !to) return '';
    towns.set(from.id,from);
    towns.set(to.id,to);
    const [x,y] = project(from.lon,from.lat), [u,v] = project(to.lon,to.lat);
    const bend = r.illustrated && from.name==='Bergamo' ? 1.26 : .19;
    const d = from===to ? `M${x} ${y}c-23 -33 23 -33 0 0` :
      r.illustrated && from.name==='Napoli' ? `M${x} ${y} C167 262 36 178 ${u} ${v}` :
      `M${x} ${y} Q${(x+u)/2-(v-y)*bend} ${(y+v)/2+(u-x)*bend} ${u} ${v}`;
    return `<g role="button" tabindex="0" aria-label="${escape(routeName(r))}, ${r.illustrated?'itinerario illustrato':'consegna reale'}"
      data-trip="${i}" data-from="${from.id}" data-to="${to.id}" class="${r.illustrated?'fiction':'live'}">
      <path class="road" d="${d}"/><path class="hit" d="${d}"/></g>`;
  }).join('');
  const dots = [...towns.values()].map(c=>{
    const [x,y] = project(c.lon,c.lat);
    const [dx,dy] = labels[c.name] || [x>235?-5:5,3];
    return `<g role="button" tabindex="0" aria-label="${escape(c.name)}" data-town="${c.id}" transform="translate(${x} ${y})">
      <circle r="9" fill="transparent"/><circle class="station" r="3.2"/>
      <text class="${labels[c.name]?'hub':'minor'}" x="${dx}" y="${dy}" text-anchor="${dx<0?'end':'start'}">${escape(c.name)}</text>
    </g>`;
  }).join('');
  return `<svg viewBox="0 0 322 390" class="country" aria-label="Italia, percorsi e comuni" role="group">
    ${baseMap()}${arcs}${dots}</svg>`;
}

export function enablePan(area,show) {
  const pointers=new Map();
  let x=0,y=0,z=1,dragged=false,origin;
  function reveal(target) {
    const rect=target.getBoundingClientRect();
    const bounds=area.getBoundingClientRect();
    const bottom=detail.hidden ? bounds.bottom : detail.getBoundingClientRect().top;
    const inset=18;
    const shift=(low,high,start,end)=> end-start > high-low ? (low+high-start-end)/2 :
      Math.max(0,low-start)+Math.min(0,high-end);
    x+=shift(bounds.left+inset,bounds.right-inset,rect.left,rect.right);
    y+=shift(bounds.top+inset,bottom-inset,rect.top,rect.bottom);
    apply();
  }
  function clearSelection() {
    area.querySelectorAll('.chosen').forEach(item=>item.classList.remove('chosen'));
    area.querySelector('.traveller')?.remove();
  }
  function select(town,trip) {
    clearSelection();
    const chosen=town ? area.querySelector('[data-town="'+town+'"]') : area.querySelector('[data-trip="'+trip+'"]');
    if(!chosen)return;
    chosen.classList.add('chosen');
    if(town) {
      area.querySelectorAll('[data-from="'+town+'"],[data-to="'+town+'"]').forEach(line=>line.classList.add('chosen'));
    } else {
      const {from,to}=chosen.dataset;
      area.querySelectorAll('[data-town="'+from+'"],[data-town="'+to+'"]').forEach(stop=>stop.classList.add('chosen'));
      if(!matchMedia('(prefers-reduced-motion: reduce)').matches) {
        const d=chosen.querySelector('.road').getAttribute('d');
        const svg=chosen.ownerSVGElement;
        svg.insertAdjacentHTML('beforeend',`<use href="#packet" class="traveller" pointer-events="none" aria-hidden="true">
          <animateMotion begin="indefinite" dur="1.25s" path="${d}"/></use>`);
        const marker=svg.querySelector('.traveller');
        const motion=marker.firstElementChild;
        motion.addEventListener('endEvent',()=>marker.remove(),{once:true});
        if(motion.beginElement)motion.beginElement();else marker.remove();
      }
    }
    requestAnimationFrame(()=>{if(chosen.isConnected)reveal(chosen);});
  }
  const detail=area.parentElement.querySelector('.detail');
  new MutationObserver(()=>{
    if(detail.hidden) {
      const focus=area.ownerDocument.activeElement;
      clearSelection();
      if(lastFocus?.isConnected && (focus===document.body || focus.id==='main' || detail.contains(focus))) {
        lastFocus.focus({preventScroll:true});
      }
    }
  }).observe(detail,{attributes:true,attributeFilter:['hidden']});
  let lastFocus;
  area.addEventListener('focusin',event=>{
    if(event.target.matches('[role=button]')){
      lastFocus=event.target;
      if(event.target.matches(':focus-visible'))reveal(event.target);
    }
  });
  area.addEventListener('keydown',event=>{
    const distance=32;
    const delta={ArrowLeft:[distance,0],ArrowRight:[-distance,0],ArrowUp:[0,distance],ArrowDown:[0,-distance]}[event.key];
    if(delta) {event.preventDefault();x+=delta[0];y+=delta[1];apply();}
    else if(event.key==='+' || event.key==='-'){event.preventDefault();zoom(event.key==='+'?1.4:1/1.4);}
  });
  function apply(){
    area.dataset.zoomed=String(z>1.8);
    area.style.setProperty('--route-weight',Math.max(.4,1/Math.sqrt(z)));
    x=Math.max(-area.clientWidth*z*.47,Math.min(area.clientWidth*z*.47,x));
    y=Math.max(-area.clientHeight*z*.47,Math.min(area.clientHeight*z*.47,y));
    area.firstElementChild.style.transform='translate('+x+'px,'+y+'px) scale('+z+')';
  }
  function zoom(factor,cx,cy){
    const bounds=area.getBoundingClientRect();
    const centerX=bounds.left+bounds.width/2,centerY=bounds.top+bounds.height/2;
    cx ??= centerX;
    cy ??= centerY;
    const next=Math.max(1,Math.min(8,z*factor));
    x+=(cx-centerX-x)*(1-next/z);
    y+=(cy-centerY-y)*(1-next/z);
    z=next;apply();
  }
  area.onpointerdown=e=>{
    if(e.target.closest('button'))return;
    if(!pointers.size){dragged=false;origin=e;}
    else dragged=true;
    pointers.set(e.pointerId,e);area.setPointerCapture(e.pointerId);
  };
  area.onpointermove=e=>{
    const before=pointers.get(e.pointerId);
    if(!before)return;
    const other=[...pointers.values()].find(p=>p.pointerId!==e.pointerId);
    if(other){
      const dist=p=>Math.hypot(p.clientX-other.clientX,p.clientY-other.clientY);
      zoom(dist(e)/Math.max(1,dist(before)),(other.clientX+e.clientX)/2,(other.clientY+e.clientY)/2);
    } else {
      if(Math.hypot(e.clientX-origin.clientX,e.clientY-origin.clientY)>6)dragged=true;
      if(dragged){x+=e.clientX-before.clientX;y+=e.clientY-before.clientY;apply();}
    }
    pointers.set(e.pointerId,e);
  };
  area.onpointerup=e=>{
    if(!dragged && pointers.has(e.pointerId)){
      if(origin.target.closest('[data-town],[data-trip]'))show(origin.target);
      else if(!detail.hidden)detail.hidden=true;
    }
    pointers.delete(e.pointerId);
  };
  area.onpointercancel=e=>pointers.delete(e.pointerId);
  area.onwheel=e=>{e.preventDefault();zoom(Math.exp(-e.deltaY*.002),e.clientX,e.clientY);};
  return {zoom,apply,select,reset(){x=y=0;z=1;apply();}};
}
