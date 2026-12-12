# Efrem Garage

Una collezione di famiglia, non un catalogo tecnico. Gira le auto trascinandole oppure usa le tre viste. La scena è stata modellata in Blender 4.3; i modelli web derivano da quella scena. Il viewport usa glTF compresso e rendering in tempo reale con Three.js: non richiede Blender. Il garage e la prima auto si caricano in parallelo; le altre auto soltanto quando selezionate. Le ricostruzioni sono volutamente stilizzate. Le foto di riferimento non sono ripubblicate.

- **Escort RS Cosworth, anni ’90:** interpretazione della Cosworth bianca; la versione esatta non è documentata.
- **Seconda Cosworth:** sagoma di studio provvisoria, senza attribuzione di modello, colore reale o anno.
- **Porsche 911 Carrera 4 (996), 1999–2003; Subaru Impreza WRX STI, 2003–2005; Mitsubishi Lancer Evolution X, 2007–2010:** periodi in garage indicati dalla famiglia e modelli interpretati dalle immagini di riferimento, non numeri di telaio o anni modello certificati.

Il file `efrem-garage.blend` contiene le cinque collezioni delle auto, il garage, le luci e una camera. I nuovi volanti, cruscotti, sedili e finiture sono ricostruzioni originali, dettagliate ma non ricavate da scansione. Nell’Outliner è visibile inizialmente la prima Ford: attiva una sola collezione auto alla volta per vedere le altre sul ponte.

Scena e modelli originali. Visualizzatore basato su Three.js, licenza inclusa.

## Regia e prossimo passaggio

- Il garage apre a schermo intero: swipe, trackpad orizzontale o frecce cambiano auto. Il mouse ruota il modello e il volante apre l’abitacolo. Le schede si leggono solo da Info.
- Superfici di officina: [Dark Planks](https://polyhaven.com/a/dark_planks) e [Concrete Floor 02](https://polyhaven.com/a/concrete_floor_02) di Poly Haven, CC0. Mappe di colore e normali ridimensionate e compresse in WebP; i riflessi si calcolano dalla scena. Il panorama in finestra è un ritaglio di [Lago d’Isola](https://polyhaven.com/a/lago_disola), Andreas Mischok / Poly Haven, CC0.
- Per una resa di livello videogioco, rimpiazzare le carrozzerie procedurali con mesh fedeli (o una ricostruzione da viste ortogonali, foto di dettaglio e misure) prima di intervenire sullo shader. Pilotare sulla 996: carrozzeria, fari e interni separati, verniciare con uno strato clear coat, usare luci estese leggibili nella vernice. Fare il bake in Blender di ombre di contatto, normali e dettagli statici; poi esportare una mesh alleggerita e confrontare con il riferimento, anche in abitacolo, su telefono reale. Fonti tecniche: [Epic, studio lighting](https://www.unrealengine.com/tech-blog/how-to-set-up-automotive-studio-lighting-in-unreal-engine) e [Khronos, Blender glTF](https://github.com/KhronosGroup/glTF-Blender-IO/blob/main/docs/blender_docs/scene_gltf2.rst).

## Revisione dei quattro modelli
Escort RS Cosworth bianca, Porsche 996 Carrera 4, Subaru Impreza WRX STI e Mitsubishi Lancer Evolution X hanno nuove mesh e interni originali ricostruiti utilizzando riferimenti del periodo. Le versioni e gli allestimenti personali non documentati sono interpretazioni, non scansioni delle auto di famiglia. La seconda Cosworth resta una sagoma indicativa, non identificata e senza voto.

Nelle schede **Info → Revisioni del modello** trovi i punteggi e le note dei due passaggi: revisione visiva Blender e revisione indipendente del modello per il browser. Sono revisioni assistite da AI; è stato collaudato il sito WebGL, non Unity Editor.

Riferimenti di periodo (solo consultazione; fotografie non ridistribuite): [FIA Escort RS Cosworth](https://historicdb.fia.com/sites/default/files/car_attachment/1601050201/homologation_form_number_5466_group_n.pdf), [Porsche Classic 996 Carrera 4](https://www.porsche.com/international/accessoriesandservice/classic/models/996/996-4/), [Subaru MY05](https://www.subaru.ca/content/7907/media/en-ca/download/2005imprezawrxsti.pdf), [Mitsubishi Evolution MY08](https://dgv4.xr793.org/wp-content/uploads/2017/02/2008-Mitsubishi-Lancer-Evolution.pdf).
