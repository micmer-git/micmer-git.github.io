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
const stops=['001272','015146','027042','037006','048017','058091','063049','072006','092009','082053'];
// Fixed regional anchors, independent of senders, recipients and the device pin.
// The pre-opening layer must never resolve to a participant's municipality.
const anchors=new Map([
  ['Abruzzo',[13.85,42.23]], ['Basilicata',[16.12,40.48]],
  ['Calabria',[16.35,39.04]], ['Campania',[14.93,40.98]],
  ['Emilia-Romagna',[11.1,44.55]], ['Friuli-Venezia Giulia',[13.05,46.17]],
  ['Lazio',[12.88,41.99]], ['Liguria',[8.37,44.34]],
  ['Lombardia',[9.85,45.68]], ['Marche',[13.1,43.32]],
  ['Molise',[14.63,41.63]], ['Piemonte',[7.94,45.04]],
  ['Puglia',[16.94,40.98]], ['Sardegna',[9.04,40.12]],
  ['Sicilia',[14.08,37.54]], ['Toscana',[11.12,43.47]],
  ['Trentino-Alto Adige',[11.29,46.43]], ['Umbria',[12.5,42.99]],
  ['Valle d’Aosta',[7.35,45.73]], ['Veneto',[11.89,45.67]]
]);
function regional(r) {
  return r && anchors.has(r.fromRegion) && anchors.has(r.toRegion) &&
    Number.isSafeInteger(r.count) && r.count>0 && Object.keys(r).length===3;
}
export function inTransit(data) {
  return Array.isArray(data?.inTransit) ? data.inTransit.filter(regional) : [];
}
export function deliveries(data) {
  if(!Array.isArray(data?.routes) || !(data.totalDelivered>0))return [];
  return data.routes.filter(r=>r && r.fromRegion===undefined && r.toRegion===undefined && cityFor(r.fromCity) && cityFor(r.toCity) &&
    Number.isSafeInteger(r.count) && r.count>0 && !r.illustrated);
}
export function journeyFor(person) {
  if(person?.received?.opened!==true)return null;
  const from=cityFor(person.received.fromCity), to=cityFor(person.city);
  if(!from || !to)return {cities:[],km:null};
  if(from===to)return {cities:[from],km:0};
  return {cities:[from,to],km:Math.round(kmBetween(from,to))};
}
export function kmBetween(a,b) {
  const rad=Math.PI/180;
  const half=delta=>Math.sin(delta*rad/2)**2;
  const h=half(a.lat-b.lat)+Math.cos(a.lat*rad)*Math.cos(b.lat*rad)*half(a.lon-b.lon);
  return 12742*Math.asin(Math.sqrt(Math.min(1,h)));
}
export function routeName(route) {
  if(regional(route))return route.fromRegion+' – '+route.toRegion;
  return cityFor(route.fromCity).name+' – '+cityFor(route.toCity).name;
}

// Labels follow the coastline, with abbreviated density at the national scale.
const labels = {
  Torino:[-5,0], Genova:[-5,3], Milano:[5,3], Venezia:[6,13], Trieste:[5,-4],
  Firenze:[-2,15], Roma:[-5,3], Napoli:[-6,5], Bari:[6,-3], Cagliari:[-5,4],
  Palermo:[-6,8], Catania:[5,5], Bologna:[6,5], Ancona:[6,0], Trento:[-5,0]
};
export const escapeText = text => String(text).replace(/[&<>"]/g, c => ({
  '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;'
})[c]);

// The coastline and each station share the same projection. Keep artwork separate from route geometry.
function baseMap() {
  const repeat=(id,spots)=>spots.map(([x,y,r=0,k=1])=>
    `<use href="#${id}" transform="translate(${x} ${y}) rotate(${r}) scale(${k})"/>`).join('');
  return `<defs>
    <path id="land" d="${outline}" fill-rule="evenodd"/>
    <clipPath id="coast"><use href="#land"/></clipPath>
    <g id="peaks" stroke="#1b337e" stroke-width="1.25">
      <path d="M-15 6 -5 -10 -1 -4 5 -15 14 5Z" fill="#ffffec"/>
      <path d="M-13 6 -9 -3 -5 -1 -3 -3 -1 -1 3 -6 6 -4 9 -7 14 5 -1 7Z" fill="#4a8bff"/>
      <path d="M-9 5 -6 1M-4 5 -3 2M0 5 4 -2M5 4 7 0"/>
    </g>
    <g id="grove" stroke="#164e46" stroke-width="1">
      <path d="M-6 4 -2 -5 1 4M-2 5 4 -8 9 4Z" fill="#18c17f"/>
      <path d="M-3 6 -2 1M3 6 4 0M5 3 6 2"/>
    </g>
    <path id="wave" d="M0 0q3 2 5 -1q3 3 6 0q3 2 5 -1m-12 5 7 -1" stroke="#5498da" stroke-width="1.25" fill="none"/>
    <g id="packet" stroke="#151634" stroke-width="1.1">
      <path d="M-7 -4L0 -7L7 -4V4L0 6L-7 4Z" fill="#ffe321"/>
      <path d="M-7 -4L0 -1L7 -4V4L0 6V-1" fill="#ffa61c"/>
      <path d="M-3 4V-2.5L3 -5.5M3 4V-2.5L-3 -5.5" stroke="#fc301e" fill="none" stroke-width="2"/>
    </g>
  </defs>
  <g aria-hidden="true" pointer-events="none" stroke-linejoin="round" stroke-linecap="round">
    ${repeat('wave',[[18,123],[147,235],[96,184],[30,294],[115,332],[209,82],[277,122],[297,178],[219,348],[267,53],[279,279]])}
    <g transform="translate(47 166) rotate(-5)" stroke="#192251" stroke-width="1.65" fill="none">
      <path d="M-12 -1L-10 -10 -5 -9 -4 -16 2 -16 2 -9 10 -8 12 0" fill="#fffdf3"/>
      <path d="M-19 -3Q-4 0 19 -4L13 6 -12 7Z" fill="#ff4525"/>
      <path d="M-8 -5h2m4 0h2m5 -1h2M13 -3L13 -18 21 -15 13 -12" fill="#ffe121"/>
      <path d="M-20 6q6 4 11 1t9 0t9 -1t11 0M-16 12l18 -1m5 0 8 -1" stroke="#2864c7"/>
      <path d="M0 -21q-4 -5 -9 -3t-10 -2" stroke="#fffdf6" stroke-width="4"/>
    </g>
    <g class="seas">
      <text transform="translate(235 135) rotate(39)">Adriatico</text>
      <text transform="translate(136 259) rotate(-17)">Tirreno</text>
      <text transform="translate(100 361) rotate(6)">Mediterraneo</text>
      <text transform="translate(281 256) rotate(-40)">Ionio</text>
    </g>
    <use href="#land" stroke="#80c7fa" stroke-width="7" fill="none" transform="translate(0 1.8)"/>
    <use href="#land" stroke="#fffdf6" stroke-width="5" fill="none"/>
    <use href="#land" fill="#ffe677" stroke="#182563" stroke-width="1.55"/>
    <g clip-path="url(#coast)">
      <use href="#land" stroke="#ffb528" stroke-width="4" fill="none" transform="translate(1 1)"/>
      ${repeat('peaks',[[34,67,-6,.62],[55,60,1,.67],[94,51,-4,.79],[113,38,3,.87],[135,43,4,.72],[157,48,-3,.64]])}
      ${repeat('grove',[[43,92],[108,120,3,.72],[143,135],[166,162,9],[191,185],[218,205,-4],[243,229],[247,253],[73,224],[84,249,5,.88],[193,312],[201,323,7,.6]])}
    </g>
    <use href="#land" fill="none" stroke="#192760" stroke-width="1.1" transform="translate(-.6 .25)"/>
    <g transform="translate(212 311) scale(.8)" stroke-width="1.25" stroke="#271550" fill="none">
      <path d="M-9 4 -3 -6 3 -5 9 4Z" fill="#ff6922"/><path d="M0 -9q-5 -3 2 -6t1 -5"/>
      <path d="M-5 5 -3 1M0 4 1 2"/>
    </g>
  </g>`;
}

// The SVG is composed locally. The personal marker never enters the public route list.
function parcelPin(id){
  const city=cityFor(id);
  if(!city)return '';
  const [x,y]=project(city.lon,city.lat);
  return `<g class="my-pin" aria-hidden="true" pointer-events="none" transform="translate(${x} ${y})">
    <circle r="4" fill="#162ab9" stroke="#fffdf6" stroke-width="1.5"/>
    <path d="M-5 -9 L0 -1 5 -9" fill="#fffdf6" stroke="#12143a" stroke-width="1.5"/>
    <circle cy="-20" r="13" fill="#fffdf6" stroke="#12143a" stroke-width="1.5"/>
    <use href="#packet" transform="translate(0 -20) rotate(-7) scale(1.3)"/>
  </g>`;
}
// Keep the parcel clear of town names printed on the base map.
function clearOfLabels([px,py]) {
  return stops.every(id=>{
    const city=cityFor(id);
    const [x,y]=project(city.lon,city.lat);
    const [dx,dy]=labels[city.name];
    const end=x+dx+Math.sign(dx)*city.name.length*4.6;
    return Math.hypot(x-px,y-py)>11 &&
      (Math.abs(py-(y+dy-3))>11 || px<Math.min(x,end)-8 || px>Math.max(x,end)+8);
  });
}
// The direction of the bend keeps opposite traffic apart. Short hops need
// extra clearance for the parcel. Same-area exchanges get their own loop.
function thread([x,y],[u,v],wrapped,showParcel) {
  const dx=u-x,dy=v-y,length=Math.hypot(dx,dy);
  let d,parcel,arrow;
  if(length<.1) {
    d=`M${x} ${y}c-24 -26 24 -26 0 0`;
    parcel=[x,y-19.5];
    arrow=[x+6.6,y-9.5,105];
  } else {
    const bend=Math.max(24,length*(wrapped ? .27 : .18))/length;
    const a=Math.max(12,Math.min(310,(x+u)/2-dy*bend));
    const b=Math.max(12,Math.min(378,(y+v)/2+dx*bend));
    d=`M${x} ${y}Q${a} ${b} ${u} ${v}`;
    const position=(t,p,q,r)=>(1-t)**2*p+2*t*(1-t)*q+t*t*r;
    const tangent=(t,p,q,r)=>(1-t)*(q-p)+t*(r-q);
    const t=.69;
    if(wrapped && showParcel && length>44) {
      parcel=[.4,.51,.31,.23].map(f=>[position(f,x,a,u),position(f,y,b,v)]).find(clearOfLabels);
    }
    arrow=[position(t,x,a,u),position(t,y,b,v),Math.atan2(tangent(t,y,b,v),tangent(t,x,a,u))*180/Math.PI];
  }
  const anchor=(x,y)=>`<path class="anchor" d="M${x} ${y-3.5}l3.5 3.5 -3.5 3.5 -3.5 -3.5Z"/>`;
  return `<path class="casing" d="${d}"/><path class="road" d="${d}"/>
    ${wrapped?anchor(x,y)+anchor(u,v):''}
    <path class="arrow" transform="translate(${arrow[0]} ${arrow[1]}) rotate(${arrow[2]})" d="M-4 -3.8 4 0 -4 3.8 -2.4 0Z"/>
    ${wrapped && showParcel && parcel ? `<use href="#packet" class="post" transform="translate(${parcel[0]} ${parcel[1]}) rotate(-9) scale(.93)"/>`:''}
    <path class="hit" d="${d}"/>`;
}

export function italyMap(routes,privateView=false,ownCity) {
  if(!outline) return '<p role="status" class="map-placeholder">Carta in caricamento…</p>';
  const towns=new Map((privateView?[]:stops).map(id=>[id,cityFor(id)]));
  const showParcels=routes.filter(regional).length<=12;
  const arcs=routes.map((r,i)=>{
    const wrapped=regional(r);
    let start,end,stations='';
    if(wrapped) {
      if(privateView)return '';
      start=project(...anchors.get(r.fromRegion));
      end=project(...anchors.get(r.toRegion));
    } else {
      if(!r || r.fromRegion!==undefined || r.toRegion!==undefined || r.illustrated)return '';
      const from=cityFor(r.fromCity),to=cityFor(r.toCity);
      if(!from || !to || (!privateView && (!Number.isSafeInteger(r.count)||r.count<1)))return '';
      towns.set(from.id,from);
      towns.set(to.id,to);
      start=project(from.lon,from.lat);
      end=project(to.lon,to.lat);
      if(privateView)return from===to?'':`<path class="flight" d="M${start}L${end}"/>`;
      stations=` data-from="${from.id}" data-to="${to.id}"`;
    }
    const label=wrapped?'in viaggio':'ritiri';
    return `<g role="button" tabindex="0" aria-label="${escapeText(routeName(r))}, ${label} ${r.count}"
      data-trip="${i}"${stations} class="live ${wrapped?'transit':'delivered'}">
      ${thread(start,end,wrapped,showParcels)}</g>`;
  }).join('');
  const dots=[...towns.values()].map((c,i)=>{
    const [x,y]=project(c.lon,c.lat);
    const [dx,dy]=labels[c.name] || [x>235?-5:5,3];
    if(privateView)return `<g transform="translate(${x} ${y})"><circle r="6" stroke="#191332" stroke-width="1.2" fill="${i?'#fb4120':'#163dbd'}"/><circle r="2" fill="white"/></g>`;
    return `<g role="button" tabindex="0" aria-label="${escapeText(c.name)}" data-town="${c.id}" transform="translate(${x} ${y})">
      <circle r="12" fill="transparent"/><circle class="station" r="3.1"/>
      <text class="${labels[c.name]?'hub':'minor'}" x="${dx}" y="${dy}" text-anchor="${dx<0?'end':'start'}">${escapeText(c.name)}</text>
    </g>`;
  }).join('');
  return `<svg viewBox="0 0 322 390" class="country" ${privateView?'aria-hidden="true"':'aria-label="Italia, pacchi in viaggio, ritiri e comuni" role="group"'}>
    ${baseMap()}${arcs}${dots}${parcelPin(ownCity)}</svg>`;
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
  function clearSelection(returnTo) {
    if(returnTo)lastFocus=returnTo;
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
      if(from && to)area.querySelectorAll('[data-town="'+from+'"],[data-town="'+to+'"]').forEach(stop=>stop.classList.add('chosen'));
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
      // A neighbouring route's invisible finger target must not intercept
      // taps directly on the ink, especially where routes run side by side.
      const ink=document.elementsFromPoint(origin.clientX,origin.clientY).find(el=>
        area.contains(el) && el.matches('.station,[data-town] text,.live :is(.post,.arrow,.anchor,.road,.casing)'));
      const target=ink || origin.target;
      if(target.closest('[data-town],[data-trip]'))show(target);
      else if(!detail.hidden)detail.hidden=true;
    }
    pointers.delete(e.pointerId);
  };
  area.onpointercancel=e=>pointers.delete(e.pointerId);
  area.onwheel=e=>{e.preventDefault();zoom(Math.exp(-e.deltaY*.002),e.clientX,e.clientY);};
  return {zoom,apply,select,clearSelection,reset(){x=y=0;z=1;apply();}};
}
