// A little felt-tip alphabet. Two strokes rarely meet exactly.
const letters = {
  A:[32,'M0 45L9 16 15 0 29 44 M4 28L27 25'],
  B:[30,'M3 42L1 3Q36-4 22 15L5 22C40 13 34 48 3 42'],
  C:[32,'M28 8Q16-9 5 11C-6 34 7 55 31 35'],
  D:[30,'M1 42L3 1C34-2 39 40 1 43'],
  E:[27,'M25 1L0 3 3 42 27 40M2 23L20 21'],
  F:[27,'M3 45L0 4 28 1M-1 25L19 20'],
  G:[34,'M29 9Q22-5 9 5C-3 15-3 44 14 44Q31 44 30 24L16 25'],
  H:[30,'M0 2L4 43M26 0L28 42M0 25L26 21'],
  I:[11,'M6 1L4 44'],
  L:[23,'M0 0L2 44 25 40'],
  M:[41,'M0 41L2 1 19 29 34 2 39 44'],
  N:[34,'M2 45L1 2 32 41 29 0'],
  O:[33,'M17 1C-5 2-6 45 16 44C38 45 36 4 17 2'],
  P:[29,'M4 45L0 4C36-10 37 26 5 25'],
  R:[33,'M4 45L2 3C35-6 35 25 5 23L32 44'],
  S:[28,'M24 7C14-8-15 12 13 21C46 33 15 54 0 37'],
  T:[32,'M0 4L32 1 M16 3L19 44'],
  U:[32,'M2 2C0 24 0 45 17 44Q34 42 29 0'],
  V:[32,'M1 2L15 43 31-1'],
  Z:[32,'M1 2L30 1 1 42 32 41M9 22L24 22'],
  '?':[26,'M0 10C7-10 40 5 17 21L11 29M12 41L13 43']
};
export function marker(text, accent='') {
  let x=7, strokes='';
  for(const [i,letter] of [...text].entries()) {
    if(letter===' '){x+=14;continue;}
    const [advance,path]=letters[letter];
    const y=[10,7,12,8,7,10][i%6];
    const angle=[-5,4,-2,6,-3,1][i%6];
    const color=i>=text.length-accent.length?'#1643de':'currentColor';
    strokes+=`<g transform="translate(${x} ${y}) rotate(${angle} 15 22)" stroke="${color}">
      <path d="${path}" stroke-width="${[6.1,5,6.8,5.4][i%4]}"/>
      <path d="${path}" transform="translate(-2 1) skewX(5)" opacity=".83" stroke-width="2.1"/>
    </g>`;
    x+=advance+7;
  }
  return `<svg class="marker" aria-hidden="true" viewBox="0 0 ${x+3} 65" fill="none" stroke-linecap="round" stroke-linejoin="round">${strokes}</svg>`;
}
export function handwriting(text,accent) {
  return `<span class="sr">${text}</span>${marker(text,accent)}`;
}
