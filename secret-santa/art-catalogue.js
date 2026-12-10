// The index travels with the gift. Keep published entries in their original order.
const rows = [
  // name, crown, print motif, ink, foliage, highlight, gilt, ornament, image direction
  ['Art déco', 'spire', 'fan', '#183a36', '#34755d', '#a8bb76', '#f8cc77', '#bb4c3a', '1930s Art Deco, architectural stepped forms, malachite-green lacquer, gilt fan engravings, champagne gold edges'],
  ['Ukiyo-e', 'wind', 'wave', '#233f49', '#57847b', '#a4b8a5', '#e4b979', '#af583f', 'Edo-period Japanese ukiyo-e woodblock print, indigo keyblock outlines, flat muted pigments, bokashi shading and fine paper grain'],
  ['Bauhaus', 'blocks', 'grid', '#203e4a', '#447b95', '#ebaf43', '#f0d7a4', '#b74739', 'Bauhaus study in painted paper, primary colours with black linework, circles and simple modular planes arranged rhythmically'],
  ['Cubismo', 'crystal', 'facet', '#34493e', '#739078', '#c4aa7f', '#e8d5a5', '#a25c3f', 'early twentieth-century analytical Cubism, overlapping facets, angular planes, ochre, sage and umber, several perspectives'],
  ['Art Nouveau', 'willow', 'vine', '#284a43', '#578767', '#b0b27a', '#f1d191', '#ae6374', 'Art Nouveau lithograph, long whiplash botanical lines, sinuous silhouettes, moss, faded rose and antique gold'],
  ['Impressionismo', 'brush', 'dab', '#435870', '#768c9e', '#cdcbb0', '#f6d29a', '#c18487', 'Impressionist winter oil painting, vibrating broken brushstrokes, cool lavender shadows, warm reflected light, intimate plein-air colour'],
  ['Puntinismo', 'soft', 'dots', '#324b67', '#5b8583', '#b9c68b', '#f5d477', '#e08268', 'Neo-Impressionist pointillism, hundreds of separate dots of complementary pigments, luminous optical colour'],
  ['Fauvismo', 'brush', 'slash', '#564869', '#347d82', '#edb35b', '#f9d880', '#dc5966', 'Fauvist gouache, expressive broad contours, brilliant vermilion and ultramarine, saturated non-naturalistic colour'],
  ['Espressionismo', 'shard', 'chisel', '#282c42', '#447566', '#a09e64', '#ebbd66', '#bb4e50', 'Expressionist woodcut, urgent angular forms, deep incised ink cuts, forest green, charcoal and carmine'],
  ['Rinascimento', 'classic', 'hatch', '#253e33', '#526d4c', '#9d9a64', '#ecca86', '#985241', 'Italian Renaissance tempera on panel, balanced proportions, delicate cross-hatching, lapidary detail, luminous earth pigments'],
  ['Barocco', 'willow', 'curl', '#252e2e', '#475d48', '#8e906b', '#edc77f', '#935247', 'Baroque still life, rich oil glazes, theatrical chiaroscuro, swept curves, glints of brass against dark umber'],
  ['Rococò', 'soft', 'shell', '#55696a', '#8ba997', '#d2c2a1', '#fff0bd', '#ce8d9c', 'Rococo porcelain painting, curved shells, powder-pink roses, celadon and ivory, touches of gilding'],
  ['Arts and Crafts', 'classic', 'folia', '#263e39', '#456e56', '#a2a46e', '#e9c384', '#b15c4c', 'Arts and Crafts woodblock design, rhythmic handmade foliage, honest materials, deep indigo, madder red and willow green'],
  ['Costruttivismo', 'shard', 'diagonal', '#323a3a', '#727d74', '#cac5ab', '#e9c8a4', '#c04b39', 'Constructivist paper montage, bold diagonal tension, red, black and buff paper, strong intersecting silhouettes'],
  ['De Stijl', 'blocks', 'mondrian', '#29383f', '#526d8b', '#e5b34a', '#f4e3bf', '#c4473e', 'De Stijl geometric reduction, black perpendicular lines separating red, blue, yellow and off-white rectangular planes'],
  ['Futurismo', 'shard', 'speed', '#2a4250', '#4b8284', '#b1b591', '#e9bc76', '#bf6952', 'Italian Futurist painting, overlapping rhythmic motion planes, dynamic arcs, radiating lines and metallic teal'],
  ['Folk art', 'folk', 'heart', '#31463c', '#577f69', '#abc6a2', '#f3d9a3', '#bc5253', 'European folk-art painted wooden keepsake, symmetrical sprigs, heart-shaped ornaments, small cream brush marks on red and forest green'],
  ['Vetrata gotica', 'crystal', 'lead', '#263a48', '#476c8d', '#8fb39a', '#eabb65', '#ad5772', 'medieval Gothic stained glass, thick dark lead lines, glowing ruby, sapphire and emerald panels, luminous transmitted light'],
  ['Mosaico bizantino', 'spire', 'tile', '#293f3e', '#597a68', '#9aa480', '#f3cf77', '#a2534e', 'Byzantine tessera mosaic, tiny irregular squares of emerald glass and gold leaf, textured hand-laid surface'],
  ['Acquerello', 'brush', 'wash', '#546e6e', '#81a798', '#c0cdb6', '#efd6a4', '#c5887e', 'transparent botanical watercolour on cold-pressed paper, loose washes, colour blooms, subtle graphite outlines and generous negative space'],
  ['Linoleografia', 'wind', 'cut', '#243c42', '#476d69', '#9ca48b', '#f2d9a4', '#a95348', 'two-colour linocut, bold block-printed contour, curved gouge marks, slightly imperfect registration on warm paper'],
  ['Realismo', 'classic', 'needle', '#243b35', '#40634e', '#8b986f', '#dbb77d', '#954d45', 'nineteenth-century Realist still-life painting, close material observation, soft northern daylight, restrained warm pigments'],
  ['Surrealismo', 'willow', 'orbit', '#34425b', '#6a819b', '#aab5a3', '#efc887', '#b97774', 'early Surrealist dreamscape, very precise edges, improbable elongated silhouettes, lonely long shadows and a strange still sky'],
  ['Pop art', 'soft', 'screen', '#354160', '#428e98', '#e9bd57', '#ffe28c', '#d5576d', 'mid-century Pop Art screen print, bold ink contour, halftone dots, clean cyan, yellow and cherry-red colour fields'],
  ['Suprematismo', 'blocks', 'float', '#343d42', '#727c7e', '#c6bca5', '#ead8a9', '#b75140', 'Suprematist abstraction, weightless tilted squares and thin rectangles, matte charcoal, deep red, ivory and ochre']
];

export const STYLES = rows.map(([name, crown, motif, ink, green, light, gold, red, direction]) =>
  Object.freeze({name, crown, motif, ink, green, light, gold, red, direction})
);
