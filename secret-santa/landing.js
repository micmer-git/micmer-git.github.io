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

// Original mixed-case marker lettering. Keep the real name in the heading for accessibility.
export function brand(){return `<svg aria-hidden="true" viewBox="0 0 386 83" fill="none" stroke-width="8.2" stroke-linecap="round" stroke-linejoin="round">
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
 </svg>`;}
const title=`<h1 class="mast"><a href="#albero"><span class="sr">Gabibbo Natale</span>${brand()}</a></h1>`;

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
// The illustrations share a 400 × 320 artboard with the printed cover.
const kitchen=`<svg class="postcard" viewBox="0 0 400 320" role="img" aria-label="Una forchettata di tagliatelle esce dalla pentola a pois">
  <!-- Tablecloth -->
  <path d="M12 229Q172 217 386 223L396 288Q236 303 5 296Z" fill="#fffae8" stroke="none"/>
  <g stroke="#4089f2" stroke-width="14" opacity=".35">
    <path d="M44 229L37 291M86 227L82 289M128 226L125 294M171 225L169 295M211 223L214 294M254 222L261 293M296 224L303 290M337 222L353 289M373 222L389 285"/>
    <path d="M14 240Q208 229 384 232M8 269L388 258M10 294Q148 291 391 284"/>
  </g>
  <!-- Bottle of olive oil -->
  <g transform="translate(-12 36) scale(.86) rotate(-7 66 242)">
    <path fill="#f3bc61" d="M58 90L58 76 77 78 75 94Z"/>
    <path fill="#a2c91a" d="M58 85L76 86Q79 110 77 128C81 149 108 136 100 195L97 245Q71 254 37 248L38 168C41 136 54 148 56 128Z"/>
    <path d="M43 235L46 171 51 228 52 157M89 238L93 171M67 100L66 130" stroke="#22904b" stroke-width="7"/>
    <path d="M39 171L101 173L97 224Q64 229 37 223Z" fill="#ffdf36"/>
    <path d="M54 95L78 96M48 154L51 150" stroke="#fffae8" stroke-width="4"/>
    <path d="M50 213L84 182M64 199Q46 203 49 184Q62 184 64 199Z" fill="#309650"/>
    <path d="M66 206C68 193 86 195 84 207C81 220 65 219 66 206Z" fill="#182233"/>
  </g>
  <!-- Steam and enamel pot -->
  <g stroke="#5aaff7" stroke-width="5">
    <path class="steam" d="M148 130C181 106 124 102 161 70M122 130Q133 123 119 110"/>
    <path class="steam" d="M269 121C254 102 294 101 281 78M292 124L302 114"/>
  </g>
  <path fill="#ff331c" d="M111 161Q170 171 302 154Q301 210 284 254Q214 278 128 257Q111 214 111 161Z"/>
  <path d="M122 179L139 247 133 187 155 252 144 192M274 241L292 175 286 225" stroke="#ec1805" stroke-width="8"/>
  <path d="M128 191L135 230M141 249L158 253" stroke="white" stroke-width="4"/>
  <path d="M159 205L160 205M194 198h1M231 203h1M267 194h1M176 235h1M215 240h1M254 235h1" stroke="#fffbeb" stroke-width="15"/>
  <path d="M110 176C66 157 74 202 115 189M301 173C352 150 337 204 297 189" stroke-width="10"/>
  <path fill="#fffdf5" d="M106 162C97 142 288 125 306 153C326 182 117 190 106 162Z"/>
  <path fill="#ffbf13" d="M121 167Q132 146 159 154Q177 136 204 152Q219 140 244 148Q281 139 293 164Q206 185 121 167Z"/>
  <path d="M146 164L157 159M257 163L271 155M234 159L217 168" stroke="#fff183" stroke-width="6"/>
  <!-- Long ribbons on a fork -->
  <g class="fork">
    <path d="M194 49L232 50Q248 51 250 42L354 11C373 9 379 26 359 31L254 51Q252 64 234 68L195 70Z" fill="#94d3ff"/>
    <path d="M193 56L231 57M195 63L209 63M277 39L355 18" stroke-width="2.6"/>
    <path fill="#ffdf17" d="M184 164C233 107 149 71 206 39C218 33 230 46 218 51C174 71 250 135 194 166Z"/>
    <path fill="#ffcc0e" d="M233 164C246 120 184 117 216 55C223 39 243 45 235 58C205 105 273 120 246 163Z"/>
    <path fill="#ffdf17" d="M208 47C194 45 188 85 213 86Q227 84 217 75C204 72 220 48 208 47Z"/>
    <path d="M191 72L195 61M221 101L239 127M204 111L204 125" stroke="#fffbb3" stroke-width="3"/>
  </g>
  <!-- Two tomatoes -->
  <path d="M328 263C305 247 320 206 351 220C385 217 379 281 328 263Z" fill="#ff3921"/>
  <path d="M303 286C281 279 287 239 312 242C352 228 353 301 303 286Z" fill="#f22c0a"/>
  <path d="M351 224L347 209M347 220L334 217M348 221L361 211M308 248L300 236M309 246L327 238M310 245L303 254" stroke="#18883b" stroke-width="6"/>
  <path d="M329 236L326 240M302 264L306 272" stroke="white"/>
  <path d="M43 46L61 43M52 34L55 52M334 97L343 113M329 109L347 103" stroke="#1942d1" stroke-width="5"/>
  <path d="M112 64L98 48M134 45L137 32M319 139L341 130" stroke="#ff9e14" stroke-width="6"/>
</svg>`;

const railway=`<svg class="postcard" viewBox="0 0 400 320" role="img" aria-label="Un trenino postale attraversa un paese innevato">
  <!-- Snow peaks and village -->
  <path d="M7 138L73 50 88 60 136 12 239 138 311 81 396 158" fill="#bddfff" stroke="#2469cb"/>
  <path d="M45 87L73 50 88 60 136 12 198 88 157 65 159 88 130 58 111 86 110 63 77 91 80 74Z" fill="#fffdf5" stroke="#2469cb"/>
  <path d="M36 115L63 88M82 124L126 73 113 103M144 99L151 114M176 93L203 131M297 108L311 97 334 119" stroke="#4698f7" stroke-width="6"/>
  <path d="M6 138Q39 130 90 151L140 167Q216 121 248 145Q336 107 394 148L394 201 10 203Z" fill="#fffefa" stroke="#75b9ff"/>
  <g transform="translate(104 14) scale(.94) rotate(-3 49 146)">
    <path d="M17 161L18 109 57 112 56 164" fill="#ffc515"/>
    <path d="M11 115L37 92 64 114Z" fill="#ff3420"/>
    <path d="M71 160L69 70 98 68 99 161Z" fill="#fff5cf"/>
    <path d="M61 75L85 28 103 74Z" fill="#28a057"/>
    <path d="M85 28L85 19M80 22L89 21M80 96Q79 80 89 86L90 96Z"/>
    <path d="M29 130L29 136M45 130L45 136M82 109L83 116" stroke-width="7" stroke="#1b42b6"/>
  </g>
  <!-- Viaduct -->
  <path d="M5 219Q165 229 393 217L392 294 349 294C346 209 262 212 264 299L221 300C219 209 123 217 127 302L90 300C86 218 25 218 29 301L6 300Z" fill="#ffc583"/>
  <path d="M13 234L382 228M112 275L111 294M236 276L237 289M369 256L374 283M99 256L115 255M226 256L251 255M358 243L382 242" stroke="#ea7536" stroke-width="7"/>
  <path d="M4 215Q174 220 395 211L393 221Q187 231 7 224Z" fill="#75cbfa"/>
  <path d="M17 308L93 303 79 310M132 284L177 277 211 287M245 309L230 305 269 306M291 291L333 285M314 297L340 294M370 303L392 301" stroke="#67acff" stroke-width="5"/>
  <!-- Puffs of steam -->
  <g stroke="#397ddb" fill="#fff" class="puffs">
    <path d="M343 69C319 86 279 69 297 48C277 55 274 30 292 30C292 3 324 17 323 34C353 15 366 57 343 69Z"/>
    <path d="M266 27C273 10 245 4 238 20C223 3 206 30 226 37C222 61 251 55 250 42Q281 51 266 27Z"/>
    <path d="M321 57L328 54M233 28L239 29M334 80L342 81"/>
  </g>
  <!-- Mail car and its engine -->
  <g class="railcar">
    <path d="M31 178L212 176 211 192 32 195Z" fill="#1c41ce"/>
    <path d="M204 181L237 181M158 128L164 164" stroke-width="8"/>
    <g transform="rotate(-12 158 151)">
      <path d="M126 128L199 124 201 172 125 174Z" fill="#fffdf4"/>
      <path d="M126 129L165 155 198 125M145 145L127 171M183 144L200 171" stroke="#1843cb"/>
      <path d="M156 150C145 136 156 131 163 139C170 127 185 139 163 156Z" fill="#ff321d" stroke="#ff321d"/>
    </g>
    <path d="M232 183L233 105 282 102 284 140 350 138 357 182Z" fill="#12a265"/>
    <path d="M230 103L235 93 284 91 294 106 223 108Z" fill="#ff4223"/>
    <path d="M245 116L271 114 272 145 243 145Z" fill="#fff788"/>
    <path d="M323 141L318 95 351 94 344 139Z" fill="#1942d1"/>
    <path d="M313 96L312 87 354 88 353 99Z" fill="#ffdf15"/>
    <path d="M282 136L350 135Q364 150 351 181L283 182Z" fill="#ff3817"/>
    <path d="M292 154L344 151M291 165L335 164" stroke="#ffa015" stroke-width="7"/>
    <path d="M228 176L360 174 378 193 225 191Z" fill="#ffce1d"/>
    <path d="M45 194C41 172 79 170 77 196C77 218 44 221 45 194ZM167 196C164 173 201 171 201 195C201 218 166 221 167 196ZM236 192C235 158 283 159 282 192C281 222 237 222 236 192ZM314 194C310 166 347 166 350 192C351 219 313 220 314 194Z" fill="#193fbf"/>
    <path d="M57 194L62 196M184 194L185 194" stroke="white" stroke-width="8"/>
    <path class="piston" d="M258 188L332 192" stroke="white" stroke-width="9"/>
  </g>
  <path d="M371 122L387 114M375 147L392 145M379 165L392 170" stroke="#ffbc0a" stroke-width="5"/>
</svg>
<div class="example"><img src="./assets/pacco-0.svg" alt="Un pacchetto giallo di esempio"><small>Esempio</small></div>`;

const ornaments=['chicca-1','oggetto-381','chicca-2'].map(id=>
  `<span class="float" aria-hidden="true">${print(findPrint(id))}</span>`).join('');
const beats=[
  ['Un regalo al buio','Scegli uno dei dieci disegni. La sorte decide chi lo riceverà.',woods+`<div class="objects">${ornaments}</div>`],
  ['Una ricetta di casa','Qual è il sapore delle tue feste? Se vuoi, aggiungi una ricetta dei dintorni.',kitchen],
  ['Si parte!','Segui il viaggio sulla mappa. Il 25 dicembre dalle 8 si scartano i regali.',railway]
];
const links=`<nav class="footnotes" aria-label="Altre pagine"><a href="#mappa">Italia</a>
  <button data-action="library">Biblioteca</button><button data-action="invite">Invita</button>
  <button data-action="info">Info</button></nav>`;
const start='<button class="primary compose" data-action="craft">Confeziona il tuo regalo</button>';

export function home(person,loading,error){
  const incoming=person?.received, sent=person?.sent;
  const parcel=incoming?`<button class="under-tree" data-action="gift" aria-label="${incoming.opened?'Rileggi il regalo':'Guarda il pacco per te'}"><img src="${wrapFor(incoming)}" alt=""></button>`:'';
  const status=incoming?`<button class="arrival" data-action="gift">${incoming.opened?'Rileggi il tuo regalo':'C’è un pacco per te'}</button>`:
    `<p class="empty">${error?'Non riesco a controllare i regali.':loading?'Controllo sotto l’albero…':'Non ci sono ancora pacchi per te.'}</p>`;
  const dispatch=sent?`<button class="primary sent-home" data-action="sent">Rileggi il pacco inviato</button>
    <a class="outbound" href="#mappa"><img src="./assets/trenino.svg" alt=""><span>${sent.status==='picked-up'?'Pacco aperto':'Pacco ancora chiuso'}<small>Vedi sulla mappa</small></span></a>`:
    loading?'':start;
  return `<section class="cover tree-home">${title}
    <div class="page-art"><div class="winter">${woods}${parcel}</div></div>
    <div class="cover-copy">${status}${error?'<button class="retry" data-action="refresh">Riprova il collegamento</button>':''}${dispatch}${links}</div>
  </section>`;
}

export function startStory(main,done,alreadySent){
  main.innerHTML=`<section class="cover story">${title}
    <div class="page-art"><div class="winter"></div></div>
    <div class="cover-copy">
      <div class="story-text" aria-live="polite" aria-atomic="true"></div>
      <div class="playback"><button class="play"></button><span class="segments" aria-hidden="true">${'<i></i>'.repeat(beats.length)}</span><button class="skip-story">Salta</button></div>
      ${alreadySent?'<button class="primary end-story">Torna all’albero</button>':start}${links}
    </div></section>`;
  const root=main.querySelector('.story');
  const play=root.querySelector('.play');
  const skip=root.querySelector('.skip-story');
  const duration=5100;
  let index=0, paused=motion.matches, timer, remaining=duration, started;
  function show(){
    const [head,text,art]=beats[index];
    root.dataset.beat=String(index+1);
    root.querySelector('.story-text').innerHTML=`<h2><span class="sr">${index+1} di ${beats.length}. </span>${head}</h2><p>${text}</p>`;
    root.querySelector('.winter').innerHTML=art;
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
    play.textContent=motion.matches?(index===beats.length-1?'Fine':'Avanti'):paused?'Riprendi':'Pausa';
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
  root.querySelector('.mast a').onclick=done;
  show();
  return {sync,destroy(){
    stop();
    document.removeEventListener('visibilitychange',sync);
    motion.removeEventListener('change',reduced);
  }};
}
