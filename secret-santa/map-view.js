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
const xml = value => String(value).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const ornaments = '<g aria-hidden="true" fill="none" stroke="#688679" stroke-width="1"><circle cx="278" cy="48" r="13"/><path d="m278 30 3.1 16 15 2-15 2-3.1 16-3-16-15-2 15-2Z"/><path d="m278 31 0 17 2.8-2Z" fill="#688679"/></g>';

export function italyMap(routes = [], mini = false, selected = '') {
  if (!outline) return '<div class="map-placeholder">Carta geografica in caricamento…</div>';
  const land = '<path fill-rule="evenodd" d="' + outline + '"/>';
  const unique = new Map();
  let labels = '';
  const arcs = routes.map(route => {
    const from = cityFor(route.fromCity), to = cityFor(route.toCity);
    if (!from || !to) return '';
    unique.set(from.id,from); unique.set(to.id,to);
    const [x,y] = project(from.lon,from.lat), [a,b] = project(to.lon,to.lat);
    const mx = (x+a)/2 - (b-y)*.17, my = (y+b)/2 + (a-x)*.17;
    const d = from.id === to.id ? `M${x},${y}c-19,-26 19,-26 0,0` : `M${x},${y}Q${mx},${my} ${a},${b}`;
    const active = selected === from.id + ':' + to.id;
    if (active) {
      labels = [from,...(from.id!==to.id?[to]:[])].map((city,i)=>{
        const [cx,cy] = project(city.lon,city.lat);
        const right = cx < 155;
        const dy = i === 0 && Math.abs(y-b)<22 ? -8 : 13;
        return `<text x="${cx+(right?4:-4)}" y="${cy+dy}" text-anchor="${right?'start':'end'}">${xml(city.name)}</text>`;
      }).join('');
    }
    return `<path d="${d}" opacity="${!selected||active ? 1 : .22}" stroke-width="${active?2.8:1.75}"/>`;
  }).join('');
  const points = [...unique.values()].map(({lon,lat}) => {
    const [x,y] = project(lon,lat);
    return `<circle cx="${x}" cy="${y}" r="3.1"/>`;
  }).join('');
  return `<svg class="italy-map" viewBox="0 0 322 390" role="img" aria-label="Carta d’Italia con i percorsi dei pacchi consegnati">
    <defs><pattern id="map-grid" width="21" height="21" patternUnits="userSpaceOnUse"><path d="M21 0H0V21" fill="none" stroke="#f8f6df" stroke-width=".7"/></pattern></defs>
    <rect width="322" height="390" fill="url(#map-grid)"/>
    <g fill="#608676" stroke="#466f61" stroke-width=".8">${land}</g>
    <g fill="#e2ead7" stroke="#527c6b" stroke-width="1" transform="translate(-1.3,-1.7)">${land}</g>
    ${mini ? '' : ornaments}<g fill="none" stroke="#a34333" stroke-width="2">${arcs}</g>
    <g fill="#b64632" stroke="#fffae9" stroke-width="1.2">${points}</g>
    <g fill="#203d32" font-size="8.5" font-weight="650" stroke="#f6f7e9" stroke-width="2.4" paint-order="stroke">${labels}</g></svg>`;
}
