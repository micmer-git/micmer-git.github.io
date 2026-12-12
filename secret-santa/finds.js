import {finds as first} from './finds1.js';
import {finds as middle} from './finds2.js';
import {finds as last} from './finds3.js';

// The town for this tribute refers to the accent, not a place of manufacture.
export const tribute={
  id:'tappa-gabibbo-natale',kind:'object',name:'Gabibbo di Natale',tag:'Omaggio non ufficiale',
  region:'Liguria',town:'Genova',province:'GE',
  caption:'Genova, per quella voce. Il pupazzo rosso ideato da Antonio Ricci è in TV dal 1° ottobre 1990. Qui ha messo il berretto e fa il postino per una sera. Omaggio non ufficiale.',
  art:'Occhi spaiati, papillon e un pacchetto giallo sotto il braccio.',
  source:'https://www.striscialanotizia.mediaset.it/news/tanti-auguri-al-gabibbo-che-compie-oggi-35-anni_885225'
};
// Append only. The order here is also the print order in scripts/catalogue.mjs.
export const finds=[...first,...middle,...last,tribute];
export const localObjects=finds.filter(item=>item.kind==='object');
export const localRecipes=finds.filter(item=>item.kind==='food');
