import {localRecipes} from './finds.js';
import {recipes as first} from './recipes1.js';
import {recipes as middle} from './recipes2.js';
import {recipes as last} from './recipes3.js';
import {paesi} from './paesi.js';

// Regional associations, including local variations on traditions shared across borders.
// The numeric suffixes are permanent catalogue numbers, independent of display order.
export const specialties = [];
export const regions = [];

function region(slug, region, entries) {
  regions.push(region);
  for (const [number, name, caption, art] of entries) {
    specialties.push({ id: slug + '-' + String(number).padStart(2, '0'), region, name, caption, art });
  }
}

region('abruzzo', 'Abruzzo', [
  [1, 'Arrosticini', 'Piccoli spiedini di carne ovina cotti sulla brace.', 'Three long wooden skewers of tiny grilled lamb cubes, charred edges'],
  [2, 'Confetti di Sulmona', 'Mandorle rivestite di zucchero, raccolte anche in fiori.', 'Flower of five oval sugared white almonds around a yellow candy on a green stem'],
  [3, 'Spaghetti alla chitarra', 'Pasta all’uovo a sezione quadrata, tagliata sui fili.', 'Coil of square-cut golden spaghetti with a dollop of red sauce'],
  [4, 'Ferratelle', 'Cialde sottili con il disegno del ferro di cottura.', 'Pair of round honey-gold wafer cookies with crisp diamond grid relief'],
  [5, 'Parrozzo', 'Una cupola di mandorle e semolino coperta di cioccolato.', 'Chocolate-coated dome cake with a wedge cut out revealing golden almond crumb'],
  [6, 'Pallotte cacio e ova', 'Polpette di formaggio, uova e pane immerse nel sugo.', 'Four round cheese fritters in a shallow bowl of red tomato sauce'],
  [7, 'Zafferano dell’Aquila', 'Fili rossi dai fiori viola della piana di Navelli.', 'One lilac saffron crocus and a small heap of curling crimson threads'],
  [8, 'Scrippelle ’mbusse', 'Crespelle teramane arrotolate e servite in brodo.', 'Three thin rolled crêpes in clear golden broth with grated cheese'],
  [9, 'Pecorino di Farindola', 'Formaggio di pecora lavorato con caglio di maiale.', 'Wedge of ivory sheep cheese with ochre rind and small holes'],
  [10, 'Brodetto alla vastese', 'Pesci dell’Adriatico con pomodoro e peperone.', 'Terracotta fish stew pot with a fish tail, mussels and red pepper strips'],
  [11, 'Bocconotti di Castel Frentano', 'Piccoli scrigni di frolla con mandorle e cioccolato.', 'Two fluted pastry cups dusted with sugar, one open with dark chocolate filling'],
  [12, 'Mortadella di Campotosto', 'Salume compatto con un lardello bianco al centro.', 'Short tied oval salami and one deep red slice with a white rectangular center'],
  [13, 'Aglio rosso di Sulmona', 'Spicchi dalla tunica color porpora sotto la buccia chiara.', 'White garlic bulb with two loose purple-red garlic cloves'],
  [14, 'Fiadoni', 'Mezzelune di pasta dorata ripiene di formaggio.', 'Two plump golden half-moon pastries with crimped edges and cheese peeking out'],
  [15, 'Pizza di Pasqua', 'Un lievitato alto e profumato, da affettare a colazione.', 'Tall cylindrical Easter bread with dark brown crown and one pale yellow slice']
]);

region('basilicata', 'Basilicata', [
  [1, 'Peperoni cruschi', 'Peperoni essiccati e fritti fino a diventare croccanti.', 'Three long curled wrinkled red peppers'],
  [2, 'Pane di Matera', 'Semola di grano duro, crosta spessa e mollica dorata.', 'Humped rustic bread with three deep slashes'],
  [3, 'Caciocavallo podolico', 'Latte di vacche podoliche in una forma appesa a stagionare.', 'Pear-shaped cheese hanging from twine'],
  [4, 'Fagioli di Sarconi', 'Fagioli della Val d’Agri, teneri dopo la cottura.', 'Split pod and cream beans with burgundy spots'],
  [5, 'Lagane e ceci', 'Larghe strisce di pasta mescolate ai ceci.', 'Broad pasta ribbons and chickpeas in a bowl'],
  [6, 'Lucanica', 'Salsiccia di maiale profumata con spezie.', 'Coiled brick-red pork sausage'],
  [7, 'Melanzana rossa di Rotonda', 'Una melanzana tonda che ricorda un pomodoro.', 'Orange red round eggplant with green striped skin'],
  [8, 'Strazzata', 'Focaccia al pepe da strappare con le mani.', 'Torn ring of flatbread dotted with black pepper'],
  [9, 'Pistacchio di Stigliano', 'Chicchi verdi racchiusi in piccoli gusci chiari.', 'Three split pistachios and a green kernel'],
  [10, 'Canestrato di Moliterno', 'Formaggio stagionato nelle cantine dette fondaci.', 'Cheese wheel with crosshatched basket rind'],
  [11, 'Pastizz di Rotondella', 'Mezzaluna di pasta con carne di maiale e formaggio.', 'Large half moon pastry with twisted seam'],
  [12, 'Rafanata', 'Frittata con rafano grattugiato e pecorino.', 'Thick golden omelette wedge with horseradish root'],
  [13, 'Fragola della Basilicata', 'Fragole rosse dalle coltivazioni del Metapontino.', 'Two elongated red strawberries'],
  [14, 'Baccalà alla lucana', 'Baccalà a scaglie con peperoni cruschi.', 'White cod flakes and crunchy red pepper shards'],
  [15, 'Fichi secchi di Miglionico', 'Fichi essiccati al sole, aperti a metà.', 'Split dried figs with russet seeded centers']
]);

region('calabria', 'Calabria', [
  [1, 'Cipolla rossa di Tropea', 'Cipolla dolce dalle tuniche violacee.', 'Elongated purple onion and a striped slice'],
  [2, '’Nduja di Spilinga', 'Salume morbido con abbondante peperoncino.', 'Slice of bread spread thickly with scarlet sausage'],
  [3, 'Tartufo di Pizzo', 'Gelato a cupola con un cuore di cioccolato.', 'Split cocoa-dusted gelato ball with molten center'],
  [4, 'Bergamotto di Reggio Calabria', 'Agrume profumato dalla buccia giallo verde.', 'Yellow green citrus with leaf and cut half'],
  [5, 'Fileja', 'Pasta avvolta a spirale intorno a un bastoncino.', 'Three long twisted yellow pasta curls'],
  [6, 'Patate della Sila', 'Tuberi coltivati sull’altopiano silano.', 'Golden potatoes and a cut half'],
  [7, 'Pitta ’mpigliata', 'Rose di pasta dolce con noci e uvetta.', 'Round honey pastry made of walnut rosettes'],
  [8, 'Soppressata di Calabria', 'Salume di maiale dalla forma schiacciata.', 'Flattened salami with marbled oval slices'],
  [9, 'Clementine di Calabria', 'Spicchi dolci sotto una buccia sottile.', 'Half peeled clementine with green leaves'],
  [10, 'Fichi di Cosenza', 'Fichi della varietà Dottato lasciati essiccare.', 'Three golden dried figs on a fig leaf'],
  [11, 'Mostaccioli di Soriano', 'Biscotti al miele modellati in figure.', 'Horse-shaped brown honey biscuit with incised patterns'],
  [12, 'Lagane e fagioli', 'Pasta larga in una minestra di fagioli.', 'Bowl of broad noodles with red beans'],
  [13, 'Liquirizia di Calabria', 'Radici aromatiche da cui si ricava la liquirizia.', 'Bundle of slender brown licorice roots'],
  [14, 'Pecorino crotonese', 'Formaggio di pecora con l’impronta del canestro.', 'Pale cheese wedge with basket-weave rind'],
  [15, 'Peperoncino calabrese', 'Piccoli frutti piccanti, spesso raccolti in trecce.', 'Braid of pointed scarlet chilies']
]);

region('campania', 'Campania', [
  [1, 'Pizza Margherita', 'Pomodoro, mozzarella e basilico su un disco dal bordo alto.', 'Neapolitan pizza with red sauce, mozzarella islands and basil'],
  [2, 'Sfogliatella riccia', 'Strati croccanti intorno a ricotta e semolino.', 'Shell-shaped pastry with many delicate overlapping layers'],
  [3, 'Mozzarella di bufala', 'Pasta filata dal cuore lattiginoso.', 'Two round white mozzarella balls with basil'],
  [4, 'Pastiera napoletana', 'Grano cotto, ricotta e profumo di fiori d’arancio.', 'Lattice-topped golden ricotta pie wedge'],
  [5, 'Limone di Sorrento', 'Limone ovale dalla scorza ricca di oli aromatici.', 'Large bright yellow lemon with green sprig'],
  [6, 'Babà', 'Soffice lievitato a fungo immerso nella bagna.', 'Glossy amber mushroom-shaped baba cake'],
  [7, 'Frittatina di pasta', 'Bucatini e besciamella sotto una crosta fritta.', 'Split round pasta fritter showing tangled noodles'],
  [8, 'Pomodorino del piennolo', 'Pomodorini a punta appesi in grappoli sul Vesuvio.', 'Hanging cluster of pointed red tomatoes'],
  [9, 'Struffoli', 'Palline fritte legate dal miele e decorate con confettini.', 'Ring of tiny honey dough balls with sprinkles'],
  [10, 'Casatiello', 'Ciambella salata con salumi, formaggio e uova intere.', 'Savory bread ring with eggs secured by dough crosses'],
  [11, 'Spaghetti alle vongole', 'Vongole e prezzemolo fra i fili di pasta.', 'Nest of spaghetti with striped clam shells and parsley'],
  [12, 'Delizia al limone', 'Cupoletta di pan di Spagna con crema al limone.', 'Ivory dome cake with yellow lemon curl'],
  [13, 'Alici di Cetara', 'Pesci azzurri della Costiera, conservati anche sotto sale.', 'Three silvery anchovies fanned out'],
  [14, 'Gnocchi alla sorrentina', 'Gnocchi al pomodoro con mozzarella filante.', 'Small terracotta pot of red gnocchi with white melted cheese'],
  [15, 'Torta caprese', 'Mandorle e cioccolato sotto un velo di zucchero.', 'Slice of dark chocolate almond cake with powdered sugar']
]);

region('emilia-romagna', 'Emilia-Romagna', [
  [1, 'Tortellini in brodo', 'Piccoli anelli di sfoglia ripiena nel brodo caldo.', 'Bowl of golden ring-shaped tortellini in clear broth'],
  [2, 'Piadina romagnola', 'Disco di pane cotto sul testo e piegato sul ripieno.', 'Folded spotted flatbread with rocket and pink ham'],
  [3, 'Parmigiano Reggiano', 'Pasta granulosa che si spezza in scaglie.', 'Tall hard cheese wedge with crumbling flakes'],
  [4, 'Aceto balsamico di Modena', 'Mosto d’uva e aceto per un condimento agrodolce.', 'Small unlabelled dark glass cruet of balsamic vinegar'],
  [5, 'Tagliatelle al ragù', 'Nastri di pasta all’uovo con ragù di carne.', 'Broad golden noodles topped with chunky brown-red ragu'],
  [6, 'Mortadella Bologna', 'Salume rosa punteggiato di cubetti di lardo.', 'Rosy mortadella slices studded with white squares'],
  [7, 'Erbazzone', 'Torta salata reggiana con bietole fra due sfoglie.', 'Square pastry with a dark green chard layer'],
  [8, 'Prosciutto di Parma', 'Fette sottili di coscia di maiale stagionata.', 'Pink folded ham ribbons edged in ivory fat'],
  [9, 'Cappellacci di zucca', 'Pasta ferrarese con un cuore dolce di zucca.', 'Large folded pasta hats beside a pumpkin wedge'],
  [10, 'Lasagne verdi', 'Sfoglie agli spinaci alternate a ragù e besciamella.', 'Stacked green lasagna square with red and white layers'],
  [11, 'Gnocco fritto', 'Rombi di pasta gonfi e dorati, serviti con salumi.', 'Two puffed golden diamond fritters'],
  [12, 'Coppia ferrarese', 'Pane con quattro cornetti croccanti uniti al centro.', 'X-shaped bread with four twisted tapered horns'],
  [13, 'Ciliegia di Vignola', 'Ciliegie rosse dalle colline modenesi.', 'Two deep red cherries joined by stems'],
  [14, 'Torta Barozzi', 'Dolce scuro di Vignola al cioccolato e caffè.', 'Square of dense dark chocolate cake with cracked top'],
  [15, 'Passatelli', 'Pangrattato, uova e formaggio passati al ferro.', 'Bowl of short thick golden crumb noodles in broth']
]);

region('friuli-venezia-giulia', 'Friuli-Venezia Giulia', [
  [1, 'Frico', 'Patate e formaggio in una crosta dorata.', 'Round crisp cheese and potato pancake'],
  [2, 'Gubana', 'Dolce arrotolato con noci, uvetta e pinoli.', 'Spiral bread cake with nut filling visible in slice'],
  [3, 'Prosciutto di San Daniele', 'Prosciutto stagionato sulle colline friulane.', 'Rosy cured ham slices on a wooden board'],
  [4, 'Jota triestina', 'Zuppa di crauti, patate e fagioli.', 'Rustic soup of sauerkraut and beans'],
  [5, 'Montasio', 'Formaggio vaccino che cambia consistenza con la stagionatura.', 'Low cheese wheel with straw colored wedge'],
  [6, 'Cjarsons', 'Ravioli della Carnia con ripieni anche dolci.', 'Three crescent ravioli dusted with grated smoked cheese'],
  [7, 'Brovada', 'Rape macerate nelle vinacce e tagliate a strisce.', 'Pink turnip and mound of fine pale pink shreds'],
  [8, 'Pinza triestina', 'Pane dolce pasquale con tre incisioni sulla cupola.', 'Golden domed bun scored in a Y shape'],
  [9, 'Strucchi', 'Bocconcini di pasta dolce con frutta secca.', 'Small square fried pastry pillows rolled in sugar'],
  [10, 'Rosa di Gorizia', 'Radicchio rosso con le foglie disposte a rosa.', 'Deep burgundy radicchio shaped like a rose'],
  [11, 'Muset', 'Insaccato di maiale da cuocere, spesso servito con brovada.', 'Plump cooked sausage with two coarse pink slices'],
  [12, 'Boreto alla graisana', 'Pesce di Grado con aceto, aglio e pepe.', 'White fish steaks with pepper and white polenta'],
  [13, 'Presnitz', 'Sfoglia a spirale con frutta secca e spezie.', 'Long golden puff pastry rolled into a spiral'],
  [14, 'Pitina', 'Carne tritata affumicata e rivestita di farina di mais.', 'Split ball of dark cured meat with yellow cornmeal crust'],
  [15, 'Asparago bianco di Tavagnacco', 'Germogli chiari raccolti prima che prendano luce.', 'Bunch of ivory asparagus tied with red twine']
]);

region('lazio', 'Lazio', [
  [1, 'Carbonara', 'Pasta con uova, guanciale, pecorino e pepe.', 'Yellow spaghetti with crisp bacon cubes and black pepper'],
  [2, 'Supplì', 'Riso fritto con un filo di mozzarella al centro.', 'Split oblong fried rice ball with stretching cheese'],
  [3, 'Carciofo alla giudia', 'Carciofo fritto con le foglie aperte a fiore.', 'Crisp bronze fried artichoke bloom'],
  [4, 'Maritozzo', 'Panino dolce aperto e farcito di panna.', 'Long sweet bun split with a thick cream stripe'],
  [5, 'Amatriciana', 'Sugo di pomodoro, guanciale e pecorino da Amatrice.', 'Red pasta with browned pork strips and grated cheese'],
  [6, 'Porchetta di Ariccia', 'Maiale arrosto con erbe e cotenna croccante.', 'Rolled roast pork with a spiral slice'],
  [7, 'Cacio e pepe', 'Pecorino e pepe nero avvolgono i tonnarelli.', 'Creamy ivory noodle nest speckled with pepper'],
  [8, 'Fragoline di Nemi', 'Piccole fragole profumate dei Castelli Romani.', 'Basket of tiny red wild strawberries'],
  [9, 'Puntarelle', 'Germogli di cicoria arricciati e conditi con alici.', 'Curled pale green chicory strips with anchovies'],
  [10, 'Abbacchio alla scottadito', 'Costolette di agnello da mangiare caldissime.', 'Two grilled lamb chops with rosemary'],
  [11, 'Gnocchi alla romana', 'Dischi di semolino gratinati con burro e formaggio.', 'Overlapping golden semolina discs in baking dish'],
  [12, 'Pizza bianca romana', 'Pasta da forno con olio e granelli di sale.', 'Rectangular bubbly olive oil flatbread'],
  [13, 'Pecorino romano', 'Formaggio di pecora sapido, da grattugiare.', 'Ivory hard cheese wedge and silver grater'],
  [14, 'Kiwi di Latina', 'Polpa verde con una corona di piccoli semi neri.', 'Brown kiwi and vivid green half'],
  [15, 'Crostata di ricotta e visciole', 'Ricotta e amarene sotto la frolla della tradizione romana.', 'Pie slice with thick white and sour cherry layers']
]);

region('liguria', 'Liguria', [
  [1, 'Pesto genovese', 'Basilico pestato con pinoli, aglio, formaggi e olio.', 'Marble mortar with green pesto and basil sprig'],
  [2, 'Focaccia genovese', 'Fossette piene di olio e sale su una mollica soffice.', 'Golden dimpled focaccia rectangle'],
  [3, 'Farinata', 'Teglia sottile di farina di ceci, acqua e olio.', 'Two thin golden chickpea pancake wedges'],
  [4, 'Trofie al pesto', 'Pasta corta e ritorta con la salsa di basilico.', 'Green twisted pasta with pine nuts'],
  [5, 'Canestrelli', 'Biscotti a fiore spolverati di zucchero.', 'Flower cookies with central holes and powdered sugar'],
  [6, 'Torta pasqualina', 'Bietole, formaggio e uova intere dentro la sfoglia.', 'Green pie slice with a whole egg cross-section'],
  [7, 'Focaccia di Recco', 'Due veli di pasta con formaggio fresco al centro.', 'Thin blistered flatbread with oozing white cheese'],
  [8, 'Olive taggiasche', 'Piccole olive dal colore che varia dal verde al viola.', 'Olive twig with small purple and green olives'],
  [9, 'Pandolce genovese', 'Pane delle feste con uvetta, pinoli e canditi.', 'Low round fruit bread with raisins'],
  [10, 'Pansoti', 'Pasta ripiena di erbe, spesso con salsa di noci.', 'Triangular pasta parcels with walnuts'],
  [11, 'Acciughe di Monterosso', 'Alici delle Cinque Terre conservate anche sotto sale.', 'Three silver anchovies on coarse salt'],
  [12, 'Chinotto di Savona', 'Piccolo agrume amaro, anche candito.', 'Tiny round orange citrus with glossy leaves'],
  [13, 'Corzetti', 'Dischi di pasta decorati con stampi di legno.', 'Three pale pasta coins embossed with floral designs'],
  [14, 'Panissa ligure', 'Farina di ceci cotta e tagliata a pezzetti.', 'Pile of yellow chickpea cubes with sliced onion'],
  [15, 'Baci di Alassio', 'Due gusci di nocciole e cacao uniti dal cioccolato.', 'Two ridged chocolate sandwich cookies']
]);

region('lombardia', 'Lombardia', [
  [1, 'Panettone', 'Lievitato milanese con uvetta e scorze candite.', 'Tall domed panettone with raisin-studded slice'],
  [2, 'Risotto alla milanese', 'Riso mantecato colorato d’oro dallo zafferano.', 'Shallow plate of yellow saffron risotto'],
  [3, 'Pizzoccheri', 'Tagliatelle di grano saraceno con verza, patate e formaggio.', 'Brown broad noodles with green cabbage and potatoes'],
  [4, 'Sbrisolona', 'Torta mantovana alle mandorle da spezzare con le mani.', 'Crumbly almond cake broken into chunks'],
  [5, 'Ossobuco', 'Fetta di stinco con il midollo al centro.', 'Braised veal shank with round bone center'],
  [6, 'Torrone di Cremona', 'Mandorle in un impasto di miele e albume.', 'White nougat bar studded with almonds'],
  [7, 'Cotoletta alla milanese', 'Costoletta di vitello impanata e fritta nel burro.', 'Breaded golden veal chop with bone'],
  [8, 'Bresaola della Valtellina', 'Carne bovina stagionata, affettata sottile.', 'Fanned translucent crimson beef slices'],
  [9, 'Polenta taragna', 'Farina di grano saraceno e mais con burro e formaggio.', 'Mound of speckled brown polenta with melting cheese'],
  [10, 'Gorgonzola', 'Formaggio vaccino attraversato da venature blu.', 'Creamy blue-veined cheese wedge'],
  [11, 'Casoncelli bergamaschi', 'Pasta ripiena con burro, salvia e pancetta.', 'Pinched pasta pockets with sage and bacon'],
  [12, 'Mostarda di Cremona', 'Frutta candita in sciroppo alla senape.', 'Glass jar of colorful whole candied fruit'],
  [13, 'Sciatt', 'Frittelle di grano saraceno con cuore di formaggio.', 'Rough brown fritters with melted cheese filling'],
  [14, 'Tortelli di zucca', 'Zucca, amaretti e mostarda nella sfoglia mantovana.', 'Square ravioli beside orange pumpkin slice'],
  [15, 'Polenta e osei dolce', 'Dolce bergamasco con pasta di mandorle e uccellini di cioccolato.', 'Bright yellow dome cake topped with small chocolate birds']
]);

region('marche', 'Marche', [
  [1, 'Olive all’ascolana', 'Olive farcite di carne, impanate e fritte.', 'Fried olive balls, one cut open showing green ring and meat'],
  [2, 'Vincisgrassi', 'Sfoglie di pasta al forno con un ricco ragù.', 'Thick baked lasagna slice with dark meat layers'],
  [3, 'Ciauscolo', 'Salume morbido da spalmare sul pane.', 'Rustic bread with pink salami spread'],
  [4, 'Crescia sfogliata di Urbino', 'Sfoglia con strutto e pepe cotta sulla piastra.', 'Layered round flatbread with toasted spots'],
  [5, 'Brodetto di San Benedetto', 'Zuppa di pesce con peperoni, pomodori verdi e aceto.', 'Fish stew with green tomatoes and red pepper'],
  [6, 'Maccheroncini di Campofilone', 'Fili sottilissimi di pasta all’uovo.', 'Nest of thread-thin yellow pasta'],
  [7, 'Casciotta d’Urbino', 'Formaggio morbido di latte ovino e vaccino.', 'Low ivory cheese wheel with a soft wedge'],
  [8, 'Coniglio in porchetta', 'Coniglio arrosto al profumo di finocchio selvatico.', 'Roast rabbit slices with fennel fronds'],
  [9, 'Lonza di fico', 'Fichi secchi e frutta a guscio in un dolce da affettare.', 'Brown fig log with nut-studded slices'],
  [10, 'Cicerchia di Serra de’ Conti', 'Legume piccolo e spigoloso, da gustare in zuppa.', 'Handful of angular cream grass peas'],
  [11, 'Moscioli di Portonovo', 'Cozze selvatiche delle scogliere del Conero.', 'Open blue-black mussel shells with orange flesh'],
  [12, 'Pizza di formaggio', 'Pane alto e saporito della colazione di Pasqua.', 'Tall cylindrical cheese bread with yellow chunks'],
  [13, 'Paccasassi', 'Finocchio marino della Riviera del Conero, anche sott’olio.', 'Jar of fleshy sea fennel leaves'],
  [14, 'Ciambellone marchigiano', 'Dolce da forno allungato con granella di zucchero.', 'Long sweet loaf with white sugar pearls'],
  [15, 'Tartufo bianco di Acqualagna', 'Tartufo profumato da tagliare in lamelle sottili.', 'Knobbly ivory truffle with marbled shavings']
]);

region('molise', 'Molise', [
  [1, 'Cavatelli molisani', 'Pasta di semola incavata con le dita.', 'Short curled yellow pasta shells'],
  [2, 'Pampanella', 'Maiale al forno con aglio, aceto e peperone macinato.', 'Scarlet spiced roast pork slices'],
  [3, 'Caciocavallo di Agnone', 'Formaggio a pasta filata dalla crosta dura.', 'Hanging teardrop cheese with knotted neck'],
  [4, 'Ostie ripiene di Agnone', 'Due cialde sottili strette intorno a miele e noci.', 'Flat white wafer sandwich with nut filling'],
  [5, 'Brodetto alla termolese', 'Pesce dell’Adriatico in tegame con pomodoro.', 'Red fish soup in clay pan with toast'],
  [6, 'Stracciata molisana', 'Lunghe strisce di pasta filata fresca ripiegate.', 'Folded glossy white cheese ribbons'],
  [7, 'Minestra di cardone', 'Cardi e polpettine nel brodo di Natale.', 'Clear soup with tiny meatballs and green cardoon pieces'],
  [8, 'Caragnoli', 'Nastri di pasta fritti e avvolti nel miele.', 'Helical fried pastry ribbons glazed with honey'],
  [9, 'Manteca', 'Un cuore di burro avvolto da pasta filata.', 'Split round white cheese with yellow butter core'],
  [10, 'Agnello cacio e uova', 'Bocconi di agnello legati con pecorino e uova.', 'Braised lamb cubes in yellow egg cream'],
  [11, 'Confetti ricci di Agnone', 'Mandorle con una copertura di zucchero increspata.', 'White almonds with bumpy sugar shells'],
  [12, 'Pizza e minestra', 'Pizza di mais sbriciolata fra le verdure cotte.', 'Dark leafy greens topped with yellow cornbread crumbs'],
  [13, 'Piccillati', 'Frolla all’olio e vino ripiena di confettura d’uva.', 'Crescent pastry with dark grape jam'],
  [14, 'Baccalà arracanato', 'Baccalà gratinato con mollica, noci e uvetta.', 'White cod under nutty crumb crust'],
  [15, 'Pecorino di Capracotta', 'Formaggio di pecora dell’Alto Molise.', 'Sheep cheese wedge with dark ridged rind']
]);

region('piemonte', 'Piemonte', [
  [1, 'Gianduiotti', 'Cioccolatini torinesi alle nocciole, a barca rovesciata.', 'Two smooth chocolate trapezoid pralines and a hazelnut'],
  [2, 'Agnolotti del plin', 'Piccoli ravioli chiusi con un pizzico di dita.', 'Tiny pinched pasta pockets in a row'],
  [3, 'Bagna cauda', 'Aglio, acciughe e olio caldi per intingere le verdure.', 'Clay dipping pot with carrots and celery'],
  [4, 'Vitello tonnato', 'Fettine di vitello con salsa al tonno e capperi.', 'Pale veal slices coated in cream with green capers'],
  [5, 'Bonet', 'Budino al cacao e amaretti coperto di caramello.', 'Dark fluted chocolate pudding with caramel'],
  [6, 'Nocciola del Piemonte', 'Nocciole tonde da tostare per dolci e creme.', 'Two brown hazelnuts with a green husk'],
  [7, 'Grissini torinesi', 'Bastoncini di pane sottili e croccanti.', 'Bundle of slender golden breadsticks'],
  [8, 'Baci di dama', 'Due biscotti uniti da uno strato di cioccolato.', 'Pairs of hemispherical cookies sandwiching dark chocolate'],
  [9, 'Tajarin', 'Nastri sottili di pasta ricca di tuorli.', 'Coil of deep yellow fine egg noodles'],
  [10, 'Castelmagno', 'Formaggio della Valle Grana dalla pasta friabile.', 'Chunk of crumbly cheese with wrinkled ochre rind'],
  [11, 'Pesche ripiene', 'Pesche al forno con cacao e amaretti.', 'Two peach halves with dark chocolate centers'],
  [12, 'Bicerin', 'Caffè, cioccolata e crema di latte nel bicchiere.', 'Small footed glass layered with coffee, cocoa and cream'],
  [13, 'Tartufo bianco d’Alba', 'Lamelle profumate da spargere su un piatto caldo.', 'Pale truffle with a silver truffle slicer'],
  [14, 'Krumiri', 'Biscotti curvi e rigati di Casale Monferrato.', 'Pair of curved ribbed butter biscuits'],
  [15, 'Panissa vercellese', 'Risotto con fagioli e salame sotto grasso.', 'Rustic rice with mottled beans and salami bits']
]);

region('puglia', 'Puglia', [
  [1, 'Orecchiette con le cime di rapa', 'Piccole conche di pasta fra foglie e infiorescenze.', 'Ear-shaped pasta with green broccoli rabe'],
  [2, 'Burrata di Andria', 'Un sacchetto di pasta filata con panna e sfilacci.', 'White cheese pouch with gathered neck and creamy filling'],
  [3, 'Focaccia barese', 'Pomodorini e olive su una base soffice dai bordi croccanti.', 'Round focaccia dotted with red tomatoes and black olives'],
  [4, 'Pasticciotto', 'Guscio ovale di frolla con crema pasticcera.', 'Oval pastry split to show yellow custard'],
  [5, 'Taralli', 'Anelli croccanti all’olio d’oliva.', 'Three small golden knotted bread rings'],
  [6, 'Panzerotto', 'Mezzaluna fritta con pomodoro e mozzarella.', 'Puffy fried half-moon with red and white filling'],
  [7, 'Pane di Altamura', 'Pane di semola con crosta spessa e mollica gialla.', 'Large folded bread loaf showing yellow crumb'],
  [8, 'Cartellate', 'Rose di pasta fritta condite con vincotto o miele.', 'Crinkled pastry rosettes drizzled with dark syrup'],
  [9, 'Frisella', 'Pane biscottato da bagnare e condire con pomodoro.', 'Ring-shaped toast topped with chopped tomato'],
  [10, 'Fave e cicorie', 'Purea di fave secche accanto a cicorie amare.', 'Creamy pale bean puree beside wilted dark greens'],
  [11, 'Tiella barese', 'Riso, patate e cozze a strati nel forno.', 'Baking dish of sliced potatoes, rice and black mussels'],
  [12, 'Capocollo di Martina Franca', 'Salume affumicato della Valle d’Itria.', 'Marbled red cured pork slices'],
  [13, 'Rustico leccese', 'Sfoglia rotonda con besciamella, mozzarella e pomodoro.', 'Round puff pastry with raised central dome'],
  [14, 'Oliva di Cerignola', 'Oliva da tavola di grandi dimensioni.', 'Large oval green olives with narrow leaves'],
  [15, 'Bombette pugliesi', 'Involtini di carne ripieni di formaggio, cotti alla brace.', 'Grilled rolled pork parcels with cheese center']
]);

region('sardegna', 'Sardegna', [
  [1, 'Seadas', 'Dischi di pasta fritta con formaggio e miele.', 'Golden crimped circular turnover with honey drizzle'],
  [2, 'Culurgionis', 'Pasta ripiena di patate chiusa a spiga.', 'Three plump oval pasta dumplings with wheat-ear seams'],
  [3, 'Pane carasau', 'Sfoglie di pane sottili e croccanti.', 'Stack of thin blistered flatbread shards'],
  [4, 'Bottarga di muggine', 'Uova di cefalo salate ed essiccate.', 'Paired amber roe lobes with translucent slices'],
  [5, 'Pardulas', 'Cestini di pasta con ricotta e zafferano.', 'Two star-shaped pastry cups with yellow ricotta domes'],
  [6, 'Malloreddus', 'Gnocchetti rigati di semola, spesso al ragù di salsiccia.', 'Short ridged pasta shells with sausage ragu'],
  [7, 'Fregula con arselle', 'Palline di semola tostata con vongole.', 'Dotted toasted pasta with three open clams'],
  [8, 'Pecorino sardo', 'Formaggio di pecora nelle versioni dolce e maturo.', 'Ivory cheese wedge with deep brown rind'],
  [9, 'Carciofo spinoso di Sardegna', 'Carciofo dalle brattee appuntite con sfumature viola.', 'Green pointed artichoke with purple tips'],
  [10, 'Papassini', 'Biscotti con uvetta e frutta secca, anche glassati.', 'Two diamond biscuits with white icing and sprinkles'],
  [11, 'Miele di corbezzolo', 'Miele amaro dai fiori autunnali del corbezzolo.', 'Honey jar with bumpy red strawberry tree fruits'],
  [12, 'Zuppa gallurese', 'Strati di pane, brodo e formaggio passati in forno.', 'Baked bread layers topped with browned cheese'],
  [13, 'Porceddu', 'Maialino arrostito lentamente, profumato con mirto.', 'Crisp roasted pork slices on myrtle branches'],
  [14, 'Lorighittas', 'Anelli di pasta intrecciata di Morgongiori.', 'Three delicate double twisted pasta rings'],
  [15, 'Aranzada', 'Scorza d’arancia con miele e mandorle.', 'Candied orange peel ribbons with almond slivers']
]);

region('sicilia', 'Sicilia', [
  [1, 'Cannolo siciliano', 'Scorza fritta con ricotta dolce e scorza d’arancia.', 'Crisp brown tube with white cream and orange peel'],
  [2, 'Arancino di Catania', 'Cono di riso fritto con un cuore di ragù.', 'Golden crumbed rice cone with red ragu inside'],
  [3, 'Cassata', 'Ricotta e pan di Spagna con pasta reale e canditi.', 'Green-sided white iced cake with candied fruit'],
  [4, 'Pasta alla Norma', 'Pomodoro, melanzane fritte, basilico e ricotta salata.', 'Red pasta with aubergine slices and white cheese'],
  [5, 'Granita con brioche', 'Granita da gustare con la brioche col tuppo.', 'Glass of lemon ice next to golden knobbed brioche'],
  [6, 'Pistacchio verde di Bronte', 'Gherigli verdi coltivati sulle pendici dell’Etna.', 'Green pistachio kernels with purple skins'],
  [7, 'Caponata', 'Melanzane, sedano e olive in agrodolce.', 'Dish of aubergine cubes, tomatoes and green olives'],
  [8, 'Cioccolato di Modica', 'Tavoletta con cristalli di zucchero percepibili al morso.', 'Broken dark chocolate tablet with granular edge'],
  [9, 'Pane e panelle', 'Panino palermitano con frittelle di ceci.', 'Sesame roll stuffed with thin golden chickpea fritters'],
  [10, 'Arancia rossa di Sicilia', 'Agrume con la polpa striata di rosso.', 'Blood orange with sliced ruby half'],
  [11, 'Buccellato', 'Ciambella di pasta frolla ripiena di fichi secchi.', 'Pierced fig pastry ring with candied cherries'],
  [12, 'Cous cous trapanese', 'Granelli di semola accompagnati dal brodo di pesce.', 'Mound of golden couscous topped with fish'],
  [13, 'Frutta martorana', 'Pasta di mandorle modellata e dipinta come frutta.', 'Miniature marzipan pear, peach and strawberry'],
  [14, 'Pomodoro di Pachino', 'Pomodori della punta sudorientale della Sicilia.', 'Cluster of red cherry tomatoes on a vine'],
  [15, 'Sfincione palermitano', 'Impasto alto con pomodoro, cipolle e pangrattato.', 'Square of thick tomato flatbread sprinkled with crumbs']
]);

region('toscana', 'Toscana', [
  [1, 'Cantucci', 'Biscotti secchi con mandorle intere a vista.', 'Three diagonal biscotti with whole almond sections'],
  [2, 'Ribollita', 'Pane, fagioli e cavolo nero in una zuppa riscaldata.', 'Bowl of chunky bean and dark kale soup'],
  [3, 'Bistecca alla fiorentina', 'Taglio alto con osso a T cotto sulla brace.', 'Grilled T-bone steak with rosemary'],
  [4, 'Panforte di Siena', 'Frutta candita, mandorle e spezie in un dolce compatto.', 'Dense fruitcake wedge dusted with powdered sugar'],
  [5, 'Pici all’aglione', 'Spaghetti tirati a mano con aglione e pomodoro.', 'Thick red noodles with large garlic clove'],
  [6, 'Castagnaccio', 'Torta bassa di farina di castagne con pinoli e rosmarino.', 'Low brown chestnut cake with pine nuts and rosemary'],
  [7, 'Pappa al pomodoro', 'Pane toscano cotto con pomodoro e basilico.', 'Bowl of thick red tomato bread soup with basil'],
  [8, 'Finocchiona', 'Salume profumato con semi o fiori di finocchio.', 'Fennel-flecked salami and two slices'],
  [9, 'Ricciarelli di Siena', 'Dolcetti morbidi di mandorle con zucchero a velo.', 'Three pointed oval almond cookies with cracked white tops'],
  [10, 'Cacciucco', 'Zuppa di pesce livornese con pane agliato.', 'Red seafood stew with octopus tentacle and toast'],
  [11, 'Panzanella', 'Pane ammollato con pomodoro, cipolla e basilico.', 'Bread salad with tomato cubes and onion rings'],
  [12, 'Pecorino toscano', 'Formaggio ovino a pasta tenera o semidura.', 'Straw-hued cheese wheel with wedge cut out'],
  [13, 'Lampredotto', 'Panino fiorentino con abomaso bovino cotto nel brodo.', 'Crusty round roll with ruffled meat and green sauce'],
  [14, 'Torta della nonna', 'Frolla ripiena di crema pasticcera e coperta di pinoli.', 'Custard pie slice topped with pine nuts'],
  [15, 'Schiacciata con l’uva', 'Focaccia dolce con chicchi d’uva della vendemmia.', 'Square flatbread dotted with purple grapes']
]);

region('trentino-alto-adige', 'Trentino-Alto Adige', [
  [1, 'Canederli', 'Gnocchi di pane con speck o formaggio, anche in brodo.', 'Three large speckled bread dumplings in clear broth'],
  [2, 'Strudel di mele', 'Sfoglia arrotolata con mele, uvetta e cannella.', 'Rolled apple pastry slice with chunky spiral filling'],
  [3, 'Speck Alto Adige', 'Coscia di maiale speziata, affumicata e stagionata.', 'Dark crusted smoked ham block with striped slices'],
  [4, 'Mela della Val di Non', 'Mele coltivate nei frutteti trentini.', 'Red apple with green leaf and cut wedge'],
  [5, 'Spätzle agli spinaci', 'Gnocchetti verdi dalla forma irregolare.', 'Green spaetzle with thin pink speck strips'],
  [6, 'Zelten', 'Pane dolce di Natale con frutta secca e candita.', 'Christmas fruit loaf with decorative almond flower'],
  [7, 'Brezel', 'Pane intrecciato con cristalli di sale sulla crosta.', 'Brown twisted pretzel sprinkled with coarse salt'],
  [8, 'Schlutzkrapfen', 'Mezzelune di pasta con ricotta e spinaci.', 'Half moon dumplings with chives and melted butter'],
  [9, 'Tortel di patate', 'Patate grattugiate e fritte in dischi croccanti.', 'Three round ragged edged potato fritters'],
  [10, 'Puzzone di Moena', 'Formaggio di montagna dalla crosta lavata.', 'Alpine cheese wedge with orange rind and small holes'],
  [11, 'Krapfen', 'Lievitati fritti con un cuore di confettura.', 'Jam filled sugar doughnut with pale middle stripe'],
  [12, 'Torta di grano saraceno', 'Torta scura farcita con confettura di mirtilli rossi.', 'Brown cake wedge with crimson jam stripe'],
  [13, 'Asparago bianco di Zambana', 'Asparago chiaro della valle dell’Adige.', 'Bundle of pointed white asparagus'],
  [14, 'Carne salada', 'Carne bovina aromatizzata e conservata sotto sale.', 'Thin red beef slices with juniper berries'],
  [15, 'Strauben', 'Nastri di pastella fritta con confettura di mirtilli rossi.', 'Lacy spiral fritter topped with red jam']
]);

region('umbria', 'Umbria', [
  [1, 'Torta al testo', 'Pane basso cotto su un disco chiamato testo.', 'Flatbread wedge stuffed with greens and sausage'],
  [2, 'Lenticchie di Castelluccio', 'Lenticchie minute dell’altopiano di Norcia.', 'Wooden scoop of small brown and green lentils'],
  [3, 'Strangozzi al tartufo', 'Pasta lunga con scaglie di tartufo nero.', 'Ivory noodles topped with black truffle shavings'],
  [4, 'Rocciata', 'Pasta arrotolata con mele, noci e uvetta.', 'Long fruit-filled pastry coiled in a spiral'],
  [5, 'Prosciutto di Norcia', 'Prosciutto stagionato della Valnerina.', 'Whole cured ham leg with two folded slices'],
  [6, 'Torcolo di San Costanzo', 'Ciambella perugina con cedro, uvetta, anice e pinoli.', 'Golden ring cake with five slashes and raisins'],
  [7, 'Fagiolina del Trasimeno', 'Piccoli legumi di vari colori delle sponde del lago.', 'Open pod with multicolored tiny beans'],
  [8, 'Brustengo', 'Frittella di acqua e farina della tradizione di Gubbio.', 'Flat round fried dough with rosemary'],
  [9, 'Crescionda', 'Dolce di Spoleto a strati con amaretti e cioccolato.', 'Three-layer dessert slice with cocoa and cream layers'],
  [10, 'Sedano nero di Trevi', 'Coste croccanti da gustare anche ripiene.', 'Bunch of long green celery stalks with dark leaves'],
  [11, 'Pasta alla norcina', 'Pasta con salsiccia sbriciolata e crema di latte.', 'Short pasta tubes with creamy sausage sauce'],
  [12, 'Ciaramicola', 'Ciambella pasquale rosa con meringa e confettini.', 'Pink ring cake with white meringue and sprinkles'],
  [13, 'Tartufo nero di Norcia', 'Tartufo invernale dalla scorza scura e rugosa.', 'Black knobbly truffle with white marbled cut face'],
  [14, 'Farro di Monteleone di Spoleto', 'Cereale dei monti della Valnerina, ideale nelle zuppe.', 'Golden spelt ears and grains'],
  [15, 'Tozzetti umbri', 'Biscotti croccanti con frutta secca, anche alle nocciole.', 'Chunky hazelnut biscotti with toasted edges']
]);

region('valle-d-aosta', 'Valle d’Aosta', [
  [1, 'Fontina', 'Formaggio di latte crudo delle montagne valdostane.', 'Creamy cheese wedge with russet rind'],
  [2, 'Fonduta valdostana', 'Fontina fusa con latte, burro e tuorli.', 'Ceramic pot of melted cheese with dipped bread cube'],
  [3, 'Tegole di Aosta', 'Cialde sottili con nocciole e mandorle.', 'Three overlapping thin round nut wafers'],
  [4, 'Lardo di Arnad', 'Lardo aromatizzato con erbe e maturato nel legno.', 'White cured fat slices with herbs on dark toast'],
  [5, 'Jambon de Bosses', 'Prosciutto crudo stagionato ai piedi del Gran San Bernardo.', 'Rosy alpine ham folds with sprig of thyme'],
  [6, 'Seupa à la vapelenentse', 'Pane, verza e fontina bagnati di brodo e gratinati.', 'Cheese-crusted cabbage soup in two-handled bowl'],
  [7, 'Torcetti di Saint-Vincent', 'Biscotti al burro attorcigliati e passati nello zucchero.', 'Two teardrop shaped twisted sugar biscuits'],
  [8, 'Carbonada', 'Bocconi di manzo stufati nel vino con cipolle.', 'Dark red beef stew with onion curls'],
  [9, 'Polenta concia', 'Polenta di mais arricchita con burro e fontina.', 'Yellow polenta topped with melting cheese'],
  [10, 'Motzetta', 'Carne magra essiccata e tagliata a fette sottili.', 'Fan of lean burgundy cured meat slices'],
  [11, 'Pane nero di segale', 'Pagnotta scura della tradizione alpina.', 'Low dark rye loaf with cross scoring'],
  [12, 'Miele di rododendro', 'Miele chiaro dalle fioriture d’alta quota.', 'Light honey jar beside pink alpine blossoms'],
  [13, 'Chnéffléne', 'Gnocchetti di pastella della valle di Gressoney.', 'Pale egg dumplings with browned onions'],
  [14, 'Salignön', 'Ricotta con erbe e peperoncino.', 'White ricotta mound speckled red and green'],
  [15, 'Mele renette', 'Mele dalla buccia rugginosa e dal gusto acidulo.', 'Two squat russet apples with speckled skin']
]);

region('veneto', 'Veneto', [
  [1, 'Tiramisù', 'Savoiardi al caffè, crema al mascarpone e cacao.', 'Layered tiramisu square dusted with cocoa'],
  [2, 'Pandoro', 'Lievitato veronese a stella con zucchero a velo.', 'Tall fluted star bread with white powdered crown'],
  [3, 'Sarde in saor', 'Sarde fritte con cipolle e aceto.', 'Fried sardines under pale onion curls'],
  [4, 'Baccalà alla vicentina', 'Stoccafisso cotto lentamente con latte e cipolle.', 'Creamy white cod flakes beside yellow polenta'],
  [5, 'Risi e bisi', 'Riso e piselli in una minestra primaverile.', 'White rice dotted with vivid green peas'],
  [6, 'Radicchio rosso di Treviso', 'Foglie rosse con coste bianche e croccanti.', 'Long curly red radicchio with white ribs'],
  [7, 'Bigoli in salsa', 'Pasta lunga e spessa con cipolla e pesce sotto sale.', 'Thick brown pasta with anchovies and onions'],
  [8, 'Fritole veneziane', 'Frittelle di Carnevale con pinoli e uvetta.', 'Round fried dough balls dotted with raisins'],
  [9, 'Asiago', 'Formaggio vaccino fresco o stagionato.', 'Pale cheese wedge with scattered round holes'],
  [10, 'Risotto al nero di seppia', 'Riso mantecato con il nero delle seppie.', 'Ink-black risotto with white cuttlefish rings'],
  [11, 'Polenta e schie', 'Piccoli gamberetti di laguna sulla polenta morbida.', 'Small lagoon shrimp atop pale polenta'],
  [12, 'Mandorlato di Cologna Veneta', 'Mandorle tostate con miele, zucchero e albume.', 'Ivory almond brittle pieces with whole nuts'],
  [13, 'Baicoli', 'Fettine di biscotto veneziano sottili e asciutte.', 'Stacked thin oval toasted biscuits'],
  [14, 'Asparago bianco di Bassano', 'Turioni bianchi da gustare con le uova.', 'White asparagus beside two yellow yolk egg halves'],
  [15, 'Casunziei ampezzani', 'Mezzelune di pasta con barbabietola e semi di papavero.', 'Pink crescent ravioli sprinkled with black poppy seeds']
]);

const recipes = [...first,...middle,...last];
if (recipes.length !== specialties.length || paesi.length !== regions.length)
  throw new Error('Album incompleto');

paesi.forEach(([name,town,province,caption,portions,ingredients,steps],i) => {
  const region = regions[i];
  const id = specialties.find(d=>d.region===region).id.replace(/01$/,'16');
  specialties.push({id,region,name,caption,local:true});
  recipes.push([town,province,portions,ingredients,steps]);
});

specialties.forEach((item,i)=>{
  const [town,province,portions,ingredients,steps,title] = recipes[i];
  Object.assign(item,{town,province,portions,ingredients,steps,title:title || item.name});
});
Object.assign(specialties.find(item=>item.id==='lombardia-16'),{
  caption:'A Parre si cucivano in casa le scarpe di panno. Anche la pasta ripiena ne ha preso la forma. Nel ripieno di magro il formaggio di montagna ha lasciato spesso il posto al grana.',
  tag:'Storia del piatto',source:'https://www.valseriana.eu/sapori/scarpinocc-di-parre/'
});
Object.assign(specialties.find(item=>item.id==='liguria-15'),{
  caption:'Due gusci di nocciole e cacao, uniti dal cioccolato. La pasticceria Balzola racconta che a crearli fu Rinaldo, nel 1919. Qui puoi provarne una versione di casa.',
  tag:'Storia del dolce',source:'https://www.bacidialassio.com/it/content/4-chi-siamo'
});
specialties.push(...localRecipes);
