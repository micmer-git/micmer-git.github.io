import {findPrint,print} from './album.js';
import {tribute} from './finds.js';

const seenKey='posta-natale-2026-storia';
const motion=matchMedia('(prefers-reduced-motion: reduce)');
let seen=false;
try {seen=localStorage.getItem(seenKey)==='1';} catch {}
export function firstVisit(known){return !seen && !known;}
export function finishStory(){
  seen=true;
  // A local viewing preference only. No account or participant is created on arrival.
  try {localStorage.setItem(seenKey,'1');} catch {}
}

const beats=[
  ['Un regalo al buio','Scegli uno dei dieci disegni. La sorte decide chi lo riceverà.',
    ['chicca-1','oggetto-381','chicca-2']],
  ['Una ricetta di casa','Se vuoi, metti nel pacco anche un sapore dei tuoi dintorni.',
    ['lombardia-16','liguria-15','sardegna-16']],
  ['Sotto l’albero','Il 25 dicembre dalle 8 si scartano i regali. Ognuno dal proprio telefono.',
    []]
];

// Original mixed-case marker lettering. Keep the real name in the heading for accessibility.
const title=`<h1 class="mast"><span class="sr">Gabibbo Natale</span>
 <svg aria-hidden="true" viewBox="0 0 386 83" fill="none" stroke-width="8.2" stroke-linecap="round" stroke-linejoin="round">
 <g stroke="#eb301d" transform="rotate(-3 98 42)">
  <path d="M37 24C31 6 8 15 9 44S39 69 38 40L27 41M64 35C56 21 41 39 48 53Q55 67 65 43M66 31L66 59"/>
  <path d="M78 14L79 59M80 43C90 13 111 53 89 58Q83 60 79 55M108 32L109 60M108 17L108.5 18"/>
  <path d="M120 11L121 60M122 44C137 11 151 56 129 59L122 57M151 14L152 58M151 42C164 14 182 54 160 58L154 56"/>
  <path d="M189 30C172 30 173 63 189 59C202 58 202 30 188 30"/>
 </g>
 <g stroke="#173ac7" transform="rotate(2 299 42)">
  <path d="M222 61L221 15L248 58L250 13M278 35C270 21 251 41 260 55Q268 65 277 42M278 31L278 59"/>
  <path d="M297 16L295 52Q295 63 305 58M287 33L307 31M332 33C316 19 305 58 320 58Q330 58 333 39M333 30L333 58"/>
  <path d="M345 12L346 57M360 47C383 43 377 22 365 30C351 38 353 68 379 54"/>
 </g>
 <path d="M111 73Q158 67 229 68L199 73 254 70" stroke="#ffba11" stroke-width="4.3"/>
 </svg></h1>`;

// A still printed cover. Only the small ornaments around it float.
const scenery=`<svg class="snowfield" viewBox="0 0 400 320" aria-hidden="true">
 <g fill="none" stroke-linecap="round" stroke-linejoin="round">
  <path d="M20 277Q112 251 223 275T384 272M66 295Q149 271 322 295L235 298M105 306L146 302" stroke="#bce3ff" stroke-width="7"/>
  <path d="M40 279L84 271M232 286L286 287M322 275L365 273" stroke="#397ddb" stroke-width="3"/>
  <path d="M72 76L69 96M61 86L80 85M325 180L329 198M319 192L337 186M35 221L43 232M33 230L44 222" stroke="#176be4" stroke-width="4"/>
  <path d="M157 39L160 55M150 49L166 44M371 121L374 135M366 130L380 125" stroke="#ff4822" stroke-width="4"/>
  <path d="M99 118l6 9 12-2-8 9 6 10-12-5-9 7 3-12-9-6 10-1Z M340 42l5 8 10-2-7 8 3 10-9-5-8 6 2-10-7-6 10-1Z" stroke="#ed9414" stroke-width="2.6" fill="#ffdd18"/>
  <path d="M42 169l1 1M201 28h1M133 79h1M310 85h1M361 236h1M72 255h1" stroke="#2389ec" stroke-width="6"/>
 </g></svg>`;
const figure=`<div class="portrait" aria-hidden="true">${print(findPrint(tribute.id))}</div>`;
export const wrapFor=gift=>'./assets/pacco-'+(Number.isInteger(gift?.wrapStyle)?gift.wrapStyle%4:0)+'.svg';
const woods=`${scenery}<img class="little-tree" src="./assets/albero.svg" alt="Un abete disegnato a pennarello">${figure}`;
const links=`<nav class="footnotes" aria-label="Altre pagine"><a href="#mappa">Italia</a><button data-action="info">Info</button></nav>`;
const start='<button class="primary compose" data-action="craft">Confeziona il tuo regalo</button>';

export function home(person,loading,error){
  const incoming=person?.received, sent=person?.sent;
  const parcel=incoming?`<button class="under-tree" data-action="gift" aria-label="${incoming.opened?'Rileggi il regalo':'Guarda il pacco per te'}"><img src="${wrapFor(incoming)}" alt=""></button>`:'';
  const status=incoming?`<button class="arrival" data-action="gift">${incoming.opened?'Rileggi il tuo regalo':'C’è un pacco per te'}</button>`:
    `<p class="empty">${error?'Non riesco a controllare i regali.':loading?'Controllo sotto l’albero…':'Non ci sono ancora pacchi per te.'}</p>`;
  const dispatch=sent?`<a class="outbound" href="#mappa"><img src="./assets/trenino.svg" alt=""><span>${sent.status==='picked-up'?'Regalo ritirato':'In attesa di essere ritirato'}<small>Vedi sulla mappa</small></span></a>`:
    loading?'':start;
  return `<section class="cover tree-home">${title}
    <div class="page-art"><div class="winter">${woods}${parcel}</div></div>
    <div class="cover-copy">${status}${error?'<button class="retry" data-action="refresh">Riprova il collegamento</button>':''}${dispatch}${links}</div>
  </section>`;
}

export function startStory(main,done,alreadySent){
  main.innerHTML=`<section class="cover story">${title}
    <div class="page-art"><div class="winter">${woods}<div class="objects"></div></div></div>
    <div class="cover-copy">
      <div class="story-text" aria-live="polite" aria-atomic="true"></div>
      <div class="playback"><button class="play"></button><span class="segments" aria-hidden="true"><i></i><i></i><i></i></span><button class="skip-story">Salta</button></div>
      ${alreadySent?'<button class="primary end-story">Torna all’albero</button>':start}${links}
    </div></section>`;
  const root=main.querySelector('.story');
  const play=root.querySelector('.play');
  const skip=root.querySelector('.skip-story');
  const duration=5100;
  let index=0, paused=motion.matches, timer, remaining=duration, started;
  function show(){
    const [head,text,items]=beats[index];
    root.dataset.beat=String(index+1);
    root.querySelector('.story-text').innerHTML=`<h2><span class="sr">${index+1} di 3. </span>${head}</h2><p>${text}</p>`;
    root.querySelector('.objects').innerHTML=items.length?items.map(id=>`<span class="float" aria-hidden="true">${print(findPrint(id))}</span>`).join(''):
      '<div class="example"><img src="./assets/pacco-0.svg" alt="Un pacchetto giallo di esempio"><small>Esempio</small></div>';
    root.querySelectorAll('.segments i').forEach((el,i)=>el.classList.toggle('read',i<=index));
    remaining=duration;
    sync();
  }
  function stop(){
    if(timer!==undefined)remaining=Math.max(0,remaining-(performance.now()-started));
    clearTimeout(timer);
    timer=undefined;
  }
  function advance(){
    stop();
    if(++index===beats.length){done();return;}
    show();
  }
  function sync(){
    stop();
    const resting=paused || document.hidden || main.hidden || !root.isConnected;
    root.classList.toggle('still',resting);
    play.textContent=motion.matches?(index===2?'Fine':'Avanti'):paused?'Riprendi':'Pausa';
    if(resting || motion.matches)return;
    started=performance.now();
    timer=setTimeout(()=>{if(!document.hidden && !main.hidden && root.isConnected)advance();},remaining);
  }
  function reduced(){paused=motion.matches;sync();}
  document.addEventListener('visibilitychange',sync);
  motion.addEventListener('change',reduced);
  play.onclick=()=>{if(motion.matches)advance();else {paused=!paused;sync();}};
  if(alreadySent)root.querySelector('.end-story').onclick=done;
  skip.onclick=done;
  show();
  return {sync,destroy(){
    stop();
    document.removeEventListener('visibilitychange',sync);
    motion.removeEventListener('change',reduced);
  }};
}
