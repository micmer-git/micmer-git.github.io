import {localObjects} from './finds.js';
// Position is a permanent catalogue number. Add subjects at the end, never reorder.
export const families = ['In cucina', 'Bottega', 'Bestiario', 'In viaggio', 'Sotto la neve'];
export const subjects = [
  'Moka','Pane in cassetta','Pera','Tazzina','Biscotto','Teiera','Uovo','Tegame','Formaggio','Budino',
  'Sveglia','Macchina fotografica','Radio','Libro','Lampadina','Telefono','Matita','Rocchetto','Vaso','Cassetta delle lettere',
  'Gatto','Orso','Coniglio','Volpe','Pinguino','Balena','Rana','Gufo','Riccio','Cane',
  'Valigia','Tram','Bicicletta','Mongolfiera','Vagone','Barchetta','Casetta','Faro','Taxi','Aeroplanino',
  'Panettone','Pupazzo di neve','Abete','Campana','Nuvola','Luna','Stella','Pacco','Fungo','Pianeta'
];
export const stories = [
  'sui pattini', 'in orbita', 'in incognito', 'in fuga coi palloncini', 'sul trono',
  'in tournée', 'in mongolfiera di carta', 'sotto la pioggia', 'in slitta', 'con le ali'
];
// Fictional travelling companions, each with a place and a line from its postcard.
const postcards = [
  ['Omegna','Sul lago d’Orta la nebbia sale dal beccuccio, giuro.'],
  ['Torino','Due fette e una diagonale. A Torino mi chiamano tramezzino.'],
  ['Ferrara','In fondo alla cassetta di pere ho trovato il campanello di una bici.'],
  ['Trieste','Al banco chiedo un nero in b. Il bicchiere mi ha preso il posto.'],
  ['Casale Monferrato','Ho provato a fare la curva di un krumiro. Ora cammino storto.'],
  ['Faenza','La ceramista mi ha dipinto un prato sulla pancia. Vuoi una camomilla?'],
  ['Bologna','Ho una sfoglia per coperta. Se mi cerchi, sono sotto il mattarello.'],
  ['Bari','Mi hanno messo in una tiella con riso, patate e cozze. Vista mare.'],
  ['Bra','Ho perso la crosta al mercato. Se la trovi, sa di cantina.'],
  ['Torino','Mi chiamano bonèt. Il cappello di caramello è rimasto nello stampo.'],
  ['Venezia','Ho chiesto l’ora ai due Mori di piazza San Marco. Mi fischiano ancora le orecchie.'],
  ['Rimini','Ho fotografato il mare d’inverno. Nella foto è venuta solo la nebbia.'],
  ['Sanremo','Ho registrato il ritornello su una cassetta. Per riavvolgerla ci serve una matita.'],
  ['Pontremoli','Una pagina per ogni banco dei librai. Il segnalibro è un biglietto del regionale.'],
  ['Salerno','Sono scappata da una luminaria. Torno appena qualcuno spegne la luna.'],
  ['Roma','Ho un gettone nella tasca e un prefisso scritto sul palmo della mano.'],
  ['Urbino','Ho disegnato tutti i torricini. Il temperino si è preso la collina.'],
  ['Prato','Ho tirato un filo dal maglione e ci ho fatto il giro delle mura.'],
  ['Caltagirone','Su per la scalinata mi hanno scambiato per una piastrella.'],
  ['Perugia','In una busta mi hanno lasciato un bacio con la carta argentata.'],
  ['Roma','A Torre Argentina ho preso il sole sopra una colonna. Il custode mi dà del lei.'],
  ['Pescasseroli','Sotto la neve d’Abruzzo conservo un posto per le tue impronte.'],
  ['Ischia','Ho bucato l’orto del vicino per vedere com’è il mare dall’altra parte.'],
  ['Avigliana','Una coda arancione fra i due laghi. Una sola, l’altra è il riflesso.'],
  ['Genova','Al Porto Antico mi hanno dato un biglietto per l’acquario. Io volevo il traghetto.'],
  ['Viareggio','Sono tutta di cartapesta. Per favore, niente tuffi fino a Carnevale.'],
  ['Vercelli','Ho imparato a cantare in una risaia. La prima fila è piena di zanzare.'],
  ['Volterra','Ho due occhi di alabastro e vedo meglio dopo il tramonto.'],
  ['Cuneo','Sono finito in un cesto di castagne. Mi hanno riconosciuto quando ho starnutito.'],
  ['Castel del Monte','Sull’altopiano seguo le pecore. O forse sono loro a seguire me.'],
  ['Milano','Al deposito bagagli di Centrale ho perso un calzino e trovato un binario.'],
  ['Milano','Sono il tram giallo con le panche di legno. In curva canto più forte.'],
  ['Ferrara','Mi hanno legata al palo davanti al forno. Torno con due coppie di pane.'],
  ['Mondovì','Ho messo il campanile di Piazza nel cestino. Il resto della città non ci stava.'],
  ['Tirano','Al finestrino del trenino rosso si appannano le montagne. Le ridisegno col dito.'],
  ['Burano','Ho preso in prestito il colore della casa rosa per verniciare la prua.'],
  ['Alberobello','Il mio tetto è un cono di pietra. Dalla punta esce odore di sugo.'],
  ['Genova','Alla Lanterna faccio l’occhiolino a ogni nave che entra in porto.'],
  ['Napoli','Sul tassametro c’è scritto lungomare. Il resto della corsa si paga in canzoni.'],
  ['Pisa','Ho provato a volare dritto ma dalla torre sembravo storto.'],
  ['Milano','Mi hanno messo a testa in giù a raffreddare. Vedo l’albero dal puntale.'],
  ['Roccaraso','Il naso è di carota, la sciarpa l’ho presa in prestito alla scuola di sci.'],
  ['Predazzo','In Val di Fiemme ho un cugino che suona. È diventato un violino.'],
  ['Rovereto','Ho conservato un rintocco nella fodera della giacca. Vibra ancora.'],
  ['Erice','Quando scendo sui vicoli sparisce perfino il campanile.'],
  ['Recanati','Dietro quella siepe ho trovato un posto per sedermi a guardare le finestre.'],
  ['Napoli','Da San Gregorio Armeno ti porto un pezzetto di cielo di sughero.'],
  ['Prato','Con lo spago del pacco ci ho fatto un gomitolo e poi una sciarpa.'],
  ['Borgo Val di Taro','Nell’Appennino mi nascondo sotto le foglie. Il profumo mi tradisce sempre.'],
  ['Asiago','All’osservatorio mi hanno guardato col telescopio. Ho salutato con tutti gli anelli.']
];
export const objects = subjects.flatMap((subject, i) => stories.map((story, j) => ({
  id: 'oggetto-' + String(10*i + j + 1).padStart(3, '0'),
  name: subject + ' ' + story,
  family: families[Math.floor(i/10)], town:postcards[i][0], caption:postcards[i][1],
  story
})));

// The curiosities are individual drawings. Preserve the earlier numbers on sent gifts.
export const treasures = [
  ['Il cucù di terracotta','Matera','Soffi nella coda e canta il gallo. Il mio fa anche da sveglia, ma solo dopo le undici.'],
  ['La vedovella','Milano','Piccola e verde, porta lo scudo di Milano. Dalla bocca del drago esce un filo d’acqua anche quando non beve nessuno. Secondo la tradizione è quel pianto continuo a darle il nome.'],
  ['Il cappello dei Balarì','Bagolino','Un prato di nastri e fili dorati da portare in testa a Carnevale.'],
  ['La lanterna dei pescatori','Camogli','Una lampara per leggere i fumetti alle acciughe.'],
  ['Il pumo sul balcone','Grottaglie','Un bocciolo di ceramica. Lo innaffio da tre anni e ancora niente.'],
  ['L’ocarina di Budrio','Budrio','Un po’ oca, un po’ flauto. Nella mia ci abita un fischio.'],
  ['Il carretto in miniatura','Caltagirone','Ho dipinto un sole su ogni ruota. Così c’è bel tempo anche in retromarcia.'],
  ['Il ferro da gondola','Venezia','Un pettine per il Canal Grande, che stamattina ha i capelli in disordine.'],
  ['La conca di rame','Guardiagrele','Due manici arricciati, così la nuvola la prende comoda quando viene a riempirla.'],
  ['La coppa dell’amicizia','Aosta','Tanti beccucci di legno intorno allo stesso giro di tavolo.'],
  ['La campana di Agnone','Agnone','Ho messo il batacchio in tasca. Altrimenti mi sentivi arrivare.'],
  ['Il tamburello della pizzica','Melpignano','I sonagli si sono svegliati prima di me e ballano già.'],
  ['Il Giglio di cartapesta','Nola','Una torre che balla a spalla. L’ho piegata in quattro per farla entrare nel pacco.'],
  ['Il fiasco impagliato','Impruneta','La bottiglia si è fatta una gonna di paglia per uscire la sera.'],
  ['La fisarmonica tascabile','Castelfidardo','Se apri il mantice piano piano, esce una domenica intera.'],
  ['Il campanaccio in festa','Mamoiada','Uno dei campanacci dei Mamuthones. Questo tiene il tempo col piede sinistro.'],
  ['La stellina di vetro','Murano','Ha una punta più corta. L’ha soffiata il vento al posto del vetraio.'],
  ['Il merletto a tombolo','Offida','I fuselli si rincorrono e ogni tanto si fermano a fare un fiore.'],
  ['Il cavallino di legno','Ortisei','Due pattini curvi e un posto in prima fila davanti alla stufa.'],
  ['La trombetta di Sanremo','Sanremo','Ho chiesto un bis all’orchestra. Mi hanno risposto i gabbiani.'],
  ['La moka del binario 3','Omegna','Un baffo di caffè sul coperchio. È pronta a partire.'],
  ['La sedia impagliata','Manzano','Quella che in cucina ha sempre una gamba corta e un pezzetto di cartone sotto.'],
  ['L’orcio coi riccioli','Deruta','È vestito di maiolica e si è messo in posa per il ritratto di famiglia.'],
  ['La ruota di bicicletta','Ferrara','Il cartoncino tra i raggi fa più rumore di un motorino.']
].map(([name,town,caption],i)=>({id:'chicca-'+(i+1),name,town,caption,family:'Cose d’Italia'}));
Object.assign(treasures.find(item=>item.id==='chicca-2'), {
  province:'MI',region:'Lombardia',tag:'Arredo urbano',
  source:'https://dati.comune.milano.it/web/portale-del-dato/w/fontanelle-di-milano'
});
families.push('Cose d’Italia');
objects.push(...treasures);
families.push('Storie dei comuni');
objects.push(...localObjects.map(item=>({...item,family:'Storie dei comuni'})));
