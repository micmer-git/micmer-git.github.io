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
export const demos = stops.map((fromCity,i) => ({
  fromCity, toCity:stops[(i+1)%stops.length], demo:true
}));
export function routeName(route) {
  return cityFor(route.fromCity).name+' → '+cityFor(route.toCity).name;
}

export function italyMap(routes) {
  if(!outline) return '<p class="map-placeholder">Carta in caricamento…</p>';
  const towns=new Map();
  const arcs=routes.map((r,i)=>{
    const from=cityFor(r.fromCity),to=cityFor(r.toCity);
    if(!from || !to)return '';
    towns.set(from.id,from);towns.set(to.id,to);
    const [x,y]=project(from.lon,from.lat),[u,v]=project(to.lon,to.lat);
    const d=from===to ? 'M'+x+' '+y+'c-23 -33 23 -33 0 0' :
      'M'+x+' '+y+' Q'+((x+u)/2-(v-y)*.19)+' '+((y+v)/2+(u-x)*.19)+' '+u+' '+v;
    return '<g data-trip="'+i+'" class="'+(r.demo?'fiction':'live')+'"><path class="road" d="'+d+'"/><path class="hit" d="'+d+'"/></g>';
  }).join('');
  const dots=[...towns.values()].map(c=>{
    const [x,y]=project(c.lon,c.lat);
    const label=['Milano','Roma','Palermo','Cagliari','Bari','Firenze','Trieste','Napoli'].includes(c.name);
    return '<g data-town="'+c.id+'" transform="translate('+x+' '+y+')"><circle r="8" fill="transparent"/><circle r="3.1" fill="#ffefc2" stroke="#644033"/>'+(label?'<text x="6" y="2">'+c.name+'</text>':'')+'</g>';
  }).join('');
  return '<svg viewBox="0 0 322 390" class="country" aria-label="Italia, percorsi e comuni" role="img"><path fill="#f3e7c7" stroke="#c3a77a" stroke-width=".8" fill-rule="evenodd" d="'+outline+'"/>'+arcs+dots+'</svg>';
}

export function enablePan(area,show) {
  const pointers=new Map();
  let x=0,y=0,z=1,dragged=false,origin;
  function apply(){
    x=Math.max(-area.clientWidth*z*.47,Math.min(area.clientWidth*z*.47,x));
    y=Math.max(-area.clientHeight*z*.47,Math.min(area.clientHeight*z*.47,y));
    area.firstElementChild.style.transform='translate('+x+'px,'+y+'px) scale('+z+')';
  }
  function zoom(factor,cx=innerWidth/2,cy=innerHeight/2){
    const next=Math.max(1,Math.min(8,z*factor));
    x+=(cx-innerWidth/2-x)*(1-next/z);
    y+=(cy-innerHeight/2-y)*(1-next/z);
    z=next;apply();
  }
  area.onpointerdown=e=>{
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
    if(!dragged && pointers.has(e.pointerId))show(origin.target);
    pointers.delete(e.pointerId);
  };
  area.onpointercancel=e=>pointers.delete(e.pointerId);
  area.onwheel=e=>{e.preventDefault();zoom(Math.exp(-e.deltaY*.002),e.clientX,e.clientY);};
  return {zoom,apply,reset(){x=y=0;z=1;apply();}};
}
