import {objects, treasures} from './objects.js';
import {specialties} from './specialties.js';
import {finds, tribute} from './finds.js';
export {regionalStop,distance} from './picks.js';

const additions=new Map(objects.slice(524).map(item=>[item.id,item]));
const all = [...objects.slice(0,500), ...specialties.slice(0,320), ...treasures,
  ...finds.map(item=>additions.get(item.id) || item)];
const pages = new Map(all.map((item, index) => [item.id, Math.floor(index / 100)]));
const index = new Map(all.map(item => [item.id, item]));
export const findPrint = id => index.get(id);
export function print(item) {
  return `<svg class="print" aria-hidden="true" viewBox="-80 -80 160 160"><use x="-80" y="-80" width="160" height="160" href="./assets/album/${pages.get(item.id)}.svg#${item.id}"/></svg>`;
}

export function credit(item) {
  if(!item.source)return '';
  const label=item.tag==='Leggenda'?'Folclore · Leggenda':item.tag;
  const prefix=item.id===tribute.id?'':label+' · ';
  return `<a class="source" href="${item.source.replaceAll('&','&amp;')}" target="_blank" rel="noopener noreferrer">${prefix}Fonte <span aria-hidden="true">↗</span></a>`;
}

export function cooking(item) {
  if(!item.portions)return '';
  return `<details class="cooking"><summary>Ricetta inclusa · ${item.portions}</summary>
    <div><h4>${item.title}</h4>
    <p class="home-version">${item.name===item.title?'':item.name+' · '}Adattamento casalingo, da provare · ${item.town} (${item.province})</p>
    <h5>Ti serve</h5><p>${item.ingredients}</p>
    <h5>Come si fa</h5><ol>${item.steps.split(/(?<=\.)\s+(?=[A-ZÀÈÉÌÒÙ])/).map(step=>`<li>${step}</li>`).join('')}</ol></div>
  </details>`;
}
