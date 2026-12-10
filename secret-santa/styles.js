import { STYLES } from './art-catalogue.js';
export { STYLES };

// Each illustration has its own paint servers, including when two cards use the same style.
let serial = 0;
const path = (d, fill, extra = '') => `<path d="${d}" fill="${fill}" ${extra}/>`;
const line = (d, color, width = 1, extra = '') =>
  path(d, 'none', `stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round" ${extra}`);
const dot = (x, y, r, color) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${color}"/>`;
const rectangle = (x, y, width, height, color) => `<rect x="${x}" y="${y}" width="${width}" height="${height}" fill="${color}"/>`;
const paint = (id, name) => `url(#${id}-${name})`;

function motif(s) {
  const { gold, light, red, ink } = s;
  switch (s.motif) {
    case 'fan': return line('M-3 17Q4 4 11 17Q18 4 25 17 M-3 17L4 10V4L11 17M11 17L18 10V4L25 17', gold, .8);
    case 'wave': return line('M-7 12Q0 -1 7 12T21 12T35 12M-7 15Q0 2 7 15T21 15T35 15M-7 18Q0 5 7 18T21 18T35 18', gold, 1);
    case 'grid': return rectangle(1, 2, 10, 5, ink) + dot(15, 13, 4.5, red) + rectangle(4, 10, 3, 10, gold);
    case 'facet': return path('M0 0L17 4 4 17ZM4 17L21 8 21 21Z', light) + line('M0 0L4 17 21 8', gold, .6);
    case 'vine': return line('M2 23C19 12 1 4 16 -2M9 10Q19 11 19 3Q9 3 9 10', gold, 1.15);
    case 'dab': return line('M1 7l6 -3M11 15l7 -4', light, 2.8) + line('M2 19l4 -2M16 5l4 -2', gold, 1.7);
    case 'dots': return dot(2.5, 6, 1.6, gold) + dot(8, 3, 1.3, red) + dot(13, 11, 2, light) + dot(4, 16, 1.2, ink) + dot(19, 19, 1.8, gold) + dot(18, 3, 1.2, light);
    case 'slash': return path('M0 18Q6 10 11 8L6 16ZM11 5Q17 -1 20 1L15 6Z', gold) + line('M13 18l7 -3', red, 2.4);
    case 'chisel': return path('M1 20L11 4 7 7 4 10ZM12 19L22 6 19 14Z', gold);
    case 'hatch': return line('M0 6L9 0M0 10L15 0M4 13L20 2M8 16L21 7M14 18L21 13', light, .8);
    case 'curl': return line('M-1 18C18 23 22 1 10 2C1 2 3 13 10 11Q16 8 10 7', gold, 1.2);
    case 'shell': return line('M2 6Q10 -2 18 6Q19 12 10 17Q2 12 2 6ZM10 17L5 6M10 17V4M10 17L15 6', gold, 1);
    case 'folia': return path('M10 12Q8 4 2 3Q1 10 10 12ZM10 16Q17 16 19 8Q12 8 10 16Z', light) + line('M9 21L11 1', gold, 1);
    case 'diagonal': return path('M-4 18L14 -2H19L1 20ZM12 23L24 9V14L17 23Z', red) + line('M1 23L23 -1', gold, .9);
    case 'mondrian': return line('M0 6H21M6 0V21M15 6V21M6 16H21', ink, 2) + rectangle(7, 7, 7, 8, gold);
    case 'speed': return line('M-2 17Q10 10 22 9M-2 20Q11 12 22 12M4 7L17 2', gold, 1.3);
    case 'heart': return path('M10 15C8 13 3 10 3 7S8 3 10 7C12 3 17 4 17 7S12 14 10 15Z', red) + dot(10, 18, 1.1, gold);
    case 'lead': return path('M0 0L10 3 4 17 0 11Z', red) + line('M0 0L10 3 19 0M10 3L4 17 11 22M4 17L0 11M4 17L20 10 18 0', ink, 2);
    case 'tile': return rectangle(2, 1, 6, 7, gold) + rectangle(11, 3, 7, 7, light) + rectangle(1, 11, 8, 6, light) + rectangle(12, 12, 6, 7, gold);
    case 'wash': return path('M0 13Q7 6 14 9T22 4V10Q17 17 10 13T0 19Z', light);
    case 'cut': return line('M1 19Q3 11 10 6M6 18Q8 13 13 9M13 4l5 -3', gold, 1.4);
    case 'needle': return line('M1 14l14 -9M6 11l1 -7M9 9l2 -6M12 7l7 1M4 13l6 1', light, .75);
    case 'orbit': return line('M0 11C8 2 22 1 20 7S2 20 2 14', gold, .9) + dot(16, 6, 2.3, light);
    case 'screen': return dot(5, 5, 2.8, ink) + dot(15, 15, 3.2, ink);
    case 'float': return `<g transform="rotate(-20 10 10)">${rectangle(2, 3, 8, 8, red)}${rectangle(12, 7, 2, 12, gold)}</g>`;
  }
}

function paints(s, id) {
  return `<defs>
    <linearGradient id="${id}-tree" x1="0" x2="1" y1="0" y2=".55" gradientUnits="objectBoundingBox"><stop stop-color="${s.light}"/><stop offset=".27" stop-color="${s.green}"/><stop offset="1" stop-color="${s.ink}"/></linearGradient>
    <linearGradient id="${id}-gold" x2="1" y2=".18" gradientUnits="objectBoundingBox"><stop stop-color="${s.gold}"/><stop offset=".36" stop-color="#fff0bd"/><stop offset=".78" stop-color="${s.gold}"/><stop offset="1" stop-color="${s.light}"/></linearGradient>
    <linearGradient id="${id}-paper" x2=".95" y2=".45" gradientUnits="objectBoundingBox"><stop stop-color="${s.red}"/><stop offset=".78" stop-color="${s.red}"/><stop offset="1" stop-color="${s.ink}"/></linearGradient>
    <pattern id="${id}-motif" width="21" height="21" patternUnits="userSpaceOnUse">${motif(s)}</pattern>
  </defs>`;
}

// Each crown band is a silhouette, an inset shadow and a hand-cut bottom edge in a 200 × 100 grid.
const shapes = {
  spire: [
    'M100 0L189 79L175 81L195 92L157 96L144 94L104 100L61 96L47 98L5 90L24 79L13 80Z',
    'M100 0L106 89L156 94L195 92L175 81L189 79Z',
    'M17 86L60 92L102 96L145 90L176 87M43 69L102 89L164 69'
  ],
  wind: [
    'M120 0C129 35 159 56 189 54Q190 64 169 66Q187 72 199 68C185 91 146 99 107 93Q73 104 44 91Q26 91 9 81Q24 78 39 66Q16 68 2 61Q65 62 120 0Z',
    'M120 0Q121 69 47 87Q104 99 146 88Q174 87 198 69Q161 79 141 56Z',
    'M7 62Q51 72 103 29M12 81Q63 91 108 56M109 93Q149 95 181 77'
  ],
  classic: [
    'M100 0Q114 25 139 40L131 41L161 60L151 60Q171 77 191 80L177 83L199 90L176 91L180 95L151 91L142 97L123 94L102 100L84 94L65 98L53 92L28 95L33 89L2 89Q18 83 26 75L13 77Q35 62 49 47L41 49Q77 28 100 0Z',
    'M100 0Q108 63 63 94L84 91L103 98L126 92L143 95L151 89L177 93L197 89Q135 70 100 0Z',
    'M7 88L34 85L47 77M68 92L84 87M149 88L161 87M109 94L125 87'
  ],
  willow: [
    'M106 0C94 34 66 44 39 62C22 73 13 84 1 80C11 99 35 93 47 84C42 102 73 100 86 90C89 106 120 99 130 90Q147 102 161 89Q181 98 199 80C175 86 168 65 146 53Q115 33 106 0Z',
    'M106 0Q120 54 86 89Q92 104 115 94Q128 94 130 88Q147 101 162 89Q181 95 197 82Q178 87 166 75C144 52 117 37 106 0Z',
    'M4 83Q25 96 53 73M54 91Q67 96 88 78M96 93Q111 96 131 80M146 91Q159 92 169 81'
  ],
  crystal: [
    'M99 0L128 23L152 48L169 53L197 86L167 90L145 98L120 92L95 99L65 94L47 97L5 85L35 59L47 42L67 29Z',
    'M99 0L88 53L145 98L120 92L95 99L60 70L5 85L35 59L69 51ZM113 22L169 53L145 98L138 62L195 86Z',
    'M99 1L138 62L88 53L47 97M138 62L145 96M88 53L67 29'
  ],
  brush: [
    'M99 0Q117 25 131 34L127 35Q142 46 154 48L151 52Q169 66 181 64L176 69Q193 81 198 79Q190 91 177 89L183 94Q164 96 151 89Q145 99 133 92Q122 101 110 96Q96 105 85 94Q73 101 62 92Q50 98 41 90Q23 96 14 88L4 88L15 80L0 81Q23 75 37 61L28 64Q47 42 57 43L53 40Q83 25 99 0Z',
    'M99 0C115 43 112 77 80 93Q94 105 110 96Q124 101 134 92Q146 100 151 89Q164 96 181 93L177 89Q193 90 198 80Q163 79 132 44Z',
    'M15 84Q53 87 77 53M53 88Q76 83 90 61M112 92Q135 91 142 84M154 86Q168 90 181 84'
  ],
  soft: [
    'M102 0Q104 18 130 32Q147 39 147 47Q169 52 170 63Q189 66 190 77Q205 83 197 90Q190 98 174 92Q161 103 144 94Q129 105 111 97Q92 106 76 96Q60 102 48 94Q31 102 22 91Q9 93 4 87Q-2 79 13 73Q12 61 34 56Q33 45 53 39Q68 35 74 25Q91 19 102 0Z',
    'M102 0Q110 70 77 96Q93 105 110 97Q129 105 144 94Q163 101 174 92Q189 98 197 90Q205 82 190 77Q171 75 154 57Q124 34 102 0Z',
    'M7 84Q14 91 23 85Q36 96 47 89M50 89Q65 97 76 90M113 92Q129 100 144 89M147 89Q161 97 173 87'
  ],
  shard: [
    'M107 0L125 43L140 36L159 61L154 51L194 76L174 77L199 90L158 89L159 96L123 90L107 99L82 91L54 97L62 88L12 95L24 85L1 85L51 48L41 48L81 20L78 29Z',
    'M107 0L100 56L52 95L82 91L106 99L146 77L198 90L174 77L194 76L155 65L137 72Z',
    'M106 7L89 48L31 85M107 95L145 74L180 84M54 93L79 74'
  ],
  folk: [
    'M100 0Q80 39 58 45L65 48Q40 69 24 68Q30 75 40 72Q23 89 4 87Q20 101 45 89Q55 102 73 92Q90 104 102 95Q118 104 135 92Q153 101 163 89Q182 98 197 88Q178 89 163 74Q175 77 181 70Q153 67 138 48L144 45Q121 35 100 0Z',
    'M100 0Q103 59 72 91Q90 104 102 95Q119 104 135 92Q153 101 163 89Q181 98 196 89Q167 86 142 60Z',
    'M11 90Q30 95 45 83Q55 97 71 87M107 90Q119 97 135 86Q150 96 162 83'
  ]
};

function star(x, y, radius, s) {
  const points = Array.from({length: 10}, (_, i) => {
    const angle = -Math.PI / 2 + i * Math.PI / 5;
    const r = i % 2 ? radius * .44 : radius;
    return [x + Math.cos(angle) * r, y + Math.sin(angle) * r];
  });
  const d = 'M' + points.map(p => p.join(' ')).join('L') + 'Z';
  return path(d, s.gold, `stroke="${s.ink}" stroke-width=".7"`) +
    points.filter((_, i) => !(i % 2)).map(p => line(`M${x} ${y}L${p.join(' ')}`, '#fff3cb', .9)).join('');
}

function band(x, y, width, height, s, id) {
  const [outline, shadow, fringe] = shapes[s.crown];
  return `<g transform="translate(${x - width / 2} ${y}) scale(${width / 200} ${height / 100})">
    ${path(outline, paint(id, 'tree'), `stroke="${s.ink}" stroke-width="1.5" stroke-linejoin="round"`)}
    ${path(shadow, s.ink, 'opacity=".47"')}
    ${path(outline, paint(id, 'motif'), 'opacity=".47"')}
    ${line(fringe, s.gold, 1.6, 'opacity=".9"')}
  </g>`;
}

function blocks(s, id) {
  const parts = [
    ['M125 46L163 111L95 111Z', s.green], ['M95 112H158V134H95Z', s.red],
    ['M131 103L188 180H69Z', s.light], ['M129 115L187 180H129Z', s.ink],
    ['M84 160H139V183H84Z', s.green], ['M127 163L224 239H39Z', s.green],
    ['M128 165L224 239H128Z', s.ink], ['M65 225H142V243H65Z', s.gold]
  ];
  return parts.map(([d,c]) => path(d,c,`stroke="${s.ink}" stroke-width="1.2" stroke-linejoin="round"`)).join('') +
    path('M127 164L222 238H131Z', paint(id,'motif'), 'opacity=".8"') +
    path('M95 110A31 31 0 0 0 126 80V110Z', s.gold) + dot(103, 179, 11, s.red) +
    rectangle(159, 207, 11, 32, s.red);
}

function ornament(x, y, r, s, elongated) {
  const body = elongated
    ? path(`M${x} ${y-r}Q${x+r*1.6} ${y} ${x} ${y+r*1.65}Q${x-r*1.6} ${y} ${x} ${y-r}Z`, s.red)
    : dot(x, y, r, s.red);
  return line(`M${x} ${y-r-5}v6`, s.gold, .8) + body +
    rectangle(x-1.6, y-r-1.5, 3.2, 2.5, s.gold) + dot(x-r*.28, y-r*.25, Math.max(.85,r*.26), '#ffe9bb');
}

function decorations(s) {
  const strings = [
    'M107 90Q127 105 145 100', 'M98 122Q136 148 161 129',
    'M76 155Q125 185 178 165', 'M58 199Q116 231 191 202'
  ];
  const beads = strings.map(d => line(d, s.ink, 2.1, 'opacity=".55"') + line(d, s.gold, 2.2, 'stroke-dasharray=".1 4.6"')).join('');
  const baubles = [[117,81,3.8],[137,100,3.6],[105,119,4.6],[146,135,4.6],[88,155,4.5],
    [125,163,3.6],[165,167,4.5],[101,188,4.5],[148,195,5.3],[70,208,3.8],[111,218,5.4],[177,213,3.9]];
  return beads + baubles.map(([x,y,r], i) => ornament(x,y,r,s,i%3===0)).join('') +
    [[125,110],[124,140],[99,169],[143,179],[89,201],[165,198],[130,220]].map(([x,y]) =>
      path(`M${x} ${y-3.5}q0 3-3.5 3.5q3.5 0 3.5 3.5q0-3.5 3.5-3.5q-3.5 0-3.5-3.5Z`, s.gold)
    ).join('');
}

export function treeSvg(styleIndex = 0) {
  const s = STYLES[styleIndex] || STYLES[0];
  const id = 'fir' + ++serial;
  const crown = s.crown === 'blocks' ? blocks(s,id) : [
    band(130,131,207,110,s,id), band(130,103,166,96,s,id),
    band(130,77,128,85,s,id), band(130,53,88,74,s,id), band(130,39,55,60,s,id), decorations(s)
  ].join('');
  const pot = path('M107 249H153L147 273Q131 282 113 273Z', s.ink, `stroke="${s.gold}" stroke-width="1.3"`) +
    path('M111 253H147L143 270Q129 277 116 270Z', s.green) +
    path('M111 253H147L143 270Q129 277 116 270Z', paint(id, 'motif'), 'opacity=".72"') +
    line('M107 251Q128 258 153 251M114 272Q129 281 146 272', s.gold, 1.3);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 260 290" width="100%" height="100%" role="img" aria-label="Albero di Natale in stile ${s.name}">
    ${paints(s,id)}
    <ellipse cx="130" cy="279" rx="38" ry="3.6" fill="${s.ink}" opacity=".28"/>
    ${path('M125 211L123 261H136L134 211Z', s.ink)}
    ${line('M128 216L127 254', s.gold, 1)}
    ${pot}${crown}
    ${star(130,30,16,s)}
    ${line('M131 6l1-4M108 18l-3-2M151 15l3-3M110 33l-4 1M152 32l4 1', s.gold, 1.2)}
  </svg>`;
}

export function parcelSvg(styleIndex = 0) {
  const s = STYLES[styleIndex] || STYLES[0];
  const id = 'box' + ++serial;
  const lid = 'M12 49L72 30L126 46L69 69Z';
  const front = 'M14 51L69 69V99L15 82Z';
  const side = 'M69 69L125 47L123 78L69 99Z';
  const gold = paint(id,'gold');
  const stroke = `stroke="${s.ink}" stroke-width="1.6" stroke-linejoin="round"`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 140 108" width="100%" height="100%" role="img" aria-label="Pacco incartato in stile ${s.name}">
    ${paints(s,id)}
    <ellipse cx="71" cy="96" rx="55" ry="4" fill="${s.ink}" opacity=".2"/>
    ${path(front,paint(id,'paper'),stroke)}${path(side,s.ink,stroke)}
    ${path(front,paint(id,'motif'),'opacity=".8"')}${path(side,paint(id,'motif'),'opacity=".52"')}
    ${path(lid,s.red,stroke)}${path(lid,paint(id,'motif'),'opacity=".75"')}
    ${line('M14 56L69 74L124 52',s.ink,2)}
    ${line('M16 80L68 95L122 76',s.gold,1,'opacity=".8"')}
    ${path('M35 42L47 38L99 55L89 60Z',gold)}
    ${path('M90 35L101 38L48 60L37 57Z',gold)}
    ${path('M37 57L48 60V92L37 89Z',gold)}${path('M89 60L99 56L98 87L89 91Z',s.light)}
    ${line('M40 60v27M94 61l-.6 24',s.ink,.75)}
    ${path('M72 41C47 40 32 30 35 19C38 11 54 15 62 24Q69 33 72 41Z',gold,stroke)}
    ${path('M67 37Q39 30 40 20Q51 18 67 37Z',s.red)}
    ${path('M70 39C77 21 86 9 99 13C116 19 94 39 70 41Z',gold,stroke)}
    ${path('M76 36Q88 16 98 17Q105 25 76 36Z',s.green)}
    ${path('M69 37Q65 49 49 53L52 48L45 47Q59 45 69 37ZM74 37Q88 39 91 55L85 52L81 57Q82 47 74 37Z',gold,stroke)}
    ${path('M65 35Q71 30 76 35L78 41Q72 47 66 43Z',s.gold,stroke)}
  </svg>`;
}
