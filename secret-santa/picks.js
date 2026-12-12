import {objects} from './objects.js';
import {specialties, regions} from './specialties.js';
import {tribute} from './finds.js';
import {cities} from './cities.js';
import {cityFor, kmBetween} from './map-view.js';

export const approvedObjects=objects.filter(item=>item.id!==tribute.id);
const byId=new Map(approvedObjects.map(item=>[item.id,item]));
// Each of the original subjects has ten different scenes. Draw subjects without
// replacement, then draw one of its scenes so no subject occupies two spaces.
const subject=item=>item.story ? item.name.slice(0,-item.story.length-1) : item.id;
const pool=new Map();
for(const item of approvedObjects){
  const key=subject(item);
  if(!pool.has(key))pool.set(key,[]);
  pool.get(key).push(item);
}
function randomIndex(bound){
  const block=new Uint32Array(1);
  const ceiling=2**32-(2**32 % bound);
  do {crypto.getRandomValues(block);} while(block[0]>=ceiling);
  return block[0] % bound;
}
export function sampleObjects(saved){
  if(Array.isArray(saved) && saved.length===10 && saved.every(id=>byId.has(id))){
    const items=saved.map(id=>byId.get(id));
    if(new Set(items.map(subject)).size===10)return items;
  }
  const bags=[...pool.values()];
  return Array.from({length:10},()=>{
    const [bag]=bags.splice(randomIndex(bags.length),1);
    return bag[randomIndex(bag.length)];
  });
}

const provinces = [
  'AQ CH PE TE','MT PZ','CS CZ KR RC VV','AV BN CE NA SA','BO FC FE MO PC PR RA RE RN',
  'GO PN TS UD','FR LT RI RM VT','GE IM SP SV','BG BS CO CR LC LO MB MI MN PV SO VA',
  'AN AP FM MC PU','CB IS','AL AT BI CN NO TO VB VC','BA BR BT FG LE TA','CA NU OR SS SU',
  'AG CL CT EN ME PA RG SR TP','AR FI GR LI LU MS PI PO PT SI','BZ TN','PG TR','AO','BL PD RO TV VE VI VR'
];
export const regionFor=province=>regions[provinces.findIndex(list=>list.split(' ').includes(province))];
export function regionalStop(province) {
  const region=regionFor(province);
  return specialties.find(item=>item.region===region);
}

const townByName = new Map(cities.map(c=>[c.name+c.province,c]));
const stops = new Map(specialties.map(item=>[item,townByName.get(item.town+item.province)]));
// Only municipal centres enter the distance calculation, including after GPS.
export function distance(origin,item) {
  return kmBetween(origin,stops.get(item));
}

// Shared by the picker and the Worker. Only the confirmed municipality is required.
export function nearbyFoods(cityId){
  const city=cityFor(cityId);
  if(!city)return [];
  const region=regionFor(city.province);
  const options=specialties.filter(d=>stops.has(d) && stops.get(d)).map(item=>({
    item,km:distance(city,item),regional:item.region===region
  })).sort((a,b)=>a.km-b.km || Number(b.regional)-Number(a.regional));
  const local=options.filter(d=>d.km<=60);
  const results=local.length?local.slice(0,4):options.filter(d=>d.regional && d.km<=120).slice(0,3);
  return results.map(d=>d.item);
}
