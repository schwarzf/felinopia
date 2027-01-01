"""Alle Texte der Seiten auf Italienisch. Kartentexte stehen in data/cards/it.tsv, Rechtstexte in data/legal/it/. Daten stehen immer hinter einem Doppelpunkt, denn der Artikel hängt vom Tag ab (il 7, aber l’8)."""

# Sprache: Kürzel, Name, Ordner der Startseite und der Rechtstexte
LANGUAGE=dict(
 tag='it',
 locale='it_IT',
 name='Italiano',
 home='it/',
 legal=('it/note-legali','it/privacy'),
 country='Germania',
)

# Gemeinsames und Kartenübersicht
T=dict(
 dir='it/carte',
 site='Tarocchi dei gatti',
 imprint='Note legali',
 privacy='Privacy',
 language='Lingua',
 title='Significato delle carte dei tarocchi: tutte le 78 carte | Tarocchi dei gatti',
 about='Tutte le 78 carte dei tarocchi in un colpo d’occhio: arcani maggiori, Bastoni, Coppe, Spade e Denari. Ognuna con immagine, significato e la frase del gatto.',
 h='Tutte le carte',
 lead='78 gatti, ognuno con la sua opinione. Tocca una carta per sentire che cosa dice.',
 draw='Pesca carta',
 menu='Menu principale',
 foot='Solo per divertimento. Il gatto declina ogni responsabilità.',
 treat='Offri un bocconcino al gatto su Ko-fi',
 groups=(
  ('Arcani maggiori','I grandi temi della vita.'),
  ('Bastoni','Slancio, idee e corse notturne. Il bastone è una canna con le piume.'),
  ('Coppe','Sentimenti, vicinanza e ciotole di latte ben piene.'),
  ('Spade','Pensieri, litigi e parole chiare.'),
  ('Denari','Vita quotidiana, lavoro e possesso. Soprattutto possesso.'),
 ),
)

# Startseite
HOME=dict(
 title='Tarocchi dei gatti: pesca gratis la tua carta del giorno',
 about='Pesca gratis la tua carta dei tarocchi del giorno e scopri che cosa ne pensa il gatto. 78 carte con immagine e significato, senza registrazione.',
 h='Tarocchi dei gatti',
 lead='Ogni giorno ti aspetta un nuovo messaggio. Il gatto ha un’opinione in merito.',
 intro=(
  'Che cosa sono i Tarocchi dei gatti?',
  (
   'I Tarocchi dei gatti sono tarocchi gratuiti con i gatti. Su tutte le 78 carte degli arcani maggiori e minori il protagonista è un gatto. Ognuna ha un significato, una domanda per te e una frase del gatto.',
   'Peschi la tua carta del giorno senza registrazione. Il <a href="{cards}">significato di tutte le carte dei tarocchi</a> è sempre a portata di mano. Per le grandi domande ci sono <a href="{three}">tre carte per passato, presente e futuro</a>.',
  ),
 ),
 noscript='Per pescare le carte questa pagina ha bisogno di JavaScript.',
 deck='Quattro carte coperte',
 turn='Gira la carta {}',
 today='Torna alla carta del giorno',
 share='Condividi carta',
 again='Mescola di nuovo',
 asleep='Adesso il gatto dorme. Domani avrà una nuova opinione.',
 album='Vedi l’album',
 detail='Significato',
 question='Una domanda per te',
 note='La tua nota',
 reward='Guarda',
)

# Seite einer einzelnen Karte
CARD=dict(
 title='{}: significato della carta dei tarocchi',
 about='{} nei tarocchi: {} Con immagine, significato e commento del gatto.',
 detail='Significato',
 topics=('In amore','Nel lavoro','Sì o no?'),
 question='Una domanda per te',
 major='Arcani maggiori, carta {}',
 minor='Arcani minori, {}',
 share='Condividi carta',
 own=('Il tuo gatto sulle carte','Scegli il pelo, il disegno, l’età, gli occhi e il nome. Poi sarà lui il protagonista.','Crea il tuo gatto'),
 second=('E il secondo gatto?','Crea anche il secondo, e prenderà il suo posto qui.','Crea il secondo gatto'),
 all='Tutte le carte',
 nav='Altre carte',
 alt='Carta dei tarocchi {}',
)

# Hauptmenü. Die Namen von Tagebuch und Album stehen bei DIARY und ALBUM.
MENU=dict(
 draw='Pesca',
 cards='Carte',
 cat='Il mio gatto',
)

# Auswahl auf allen Seiten zum Ziehen: Gruppen mit Ordner, Name und einem Satz dazu. Eine neue Seite braucht hier nur eine Zeile.
CHOICE=dict(
 label='Stesa:',
 change='cambia',
 h='Che cosa vuoi pescare?',
 groups=(
  ('Per te',(
   ('it/','Carta del giorno','Una carta nuova ogni giorno.'),
   ('it/tre-carte/','Tre carte','Passato, presente, futuro.'),
   ('it/croce-celtica/','Croce celtica','Dieci carte per una grande domanda.'),
   ('it/carta-dell-anno/','Carta dell’anno','Una carta per tutto l’anno.'),
  )),
  ('Con il tuo gatto',(
   ('it/tu-e-il-tuo-gatto/','Tu e il tuo gatto','Che cosa vi unisce?'),
   ('it/due-gatti/','Due gatti','Come vanno d’accordo?'),
   ('it/quiz/','Quiz','Quale carta è il tuo gatto?'),
  )),
 ),
)

# Legungen. Platz „own“: Karte mit der eigenen Katze. „you“: ohne sie. „cat“ und „second“: Der Platz trägt den Namen der ersten oder zweiten Katze und einen Text über Katzen. „both“: Text über zwei Katzen.
# together: Text unter den Karten nach der Gruppe, die überwiegt (mixed: keine), oder nach der Gruppe der letzten Karte.
SPREAD=dict(
 noscript='Per pescare le carte questa pagina ha bisogno di JavaScript.',
 turn='{}: gira la carta',
 more='Altro su questa carta',
 share='Condividi carte',
 again='Mescola di nuovo',
 layouts=(
  dict(
   dir='it/tre-carte',
   title='Pescare tre carte: stesa di tarocchi con i gatti',
   about='Pesca tre carte dei tarocchi per il passato, il presente e il futuro. Gratis, senza registrazione e con i gatti.',
   h='Pesca tre carte',
   lead='Gira le carte. L’ordine lo decidi tu.',
   spots=(
    ('own','Passato','Che cosa ti ha portato qui'),
    ('own','Presente','Che cosa conta adesso'),
    ('own','Futuro','Dove può portare'),
   ),
   sum='Tutte e tre insieme',
   together=dict(
    major='Prevalgono gli arcani maggiori. Si tratta di un grande tema della tua vita, non solo di oggi.',
    staebe='Prevalgono i Bastoni. L’energia c’è e le idee non mancano. Scegline una e comincia.',
    kelche='Prevalgono le Coppe. Al centro ci sono i sentimenti e le persone a te vicine.',
    schwerter='Prevalgono le Spade. Hai molti pensieri per la testa. Una conversazione aperta aiuterà più che continuare a rimuginare.',
    muenzen='Prevalgono i Denari. Si parla di vita quotidiana, lavoro e beni. Aiutano soprattutto i passi piccoli e pratici.',
    mixed='Tre ambiti diversi, e nessuno prevale. Comincia dalla carta che ti dice di più.',
   ),
  ),
  dict(
   dir='it/tu-e-il-tuo-gatto',
   title='Tu e il tuo gatto: una stesa di tarocchi per due',
   about='Tre carte dei tarocchi per te, per il tuo gatto e per ciò che vi unisce. Gratis, senza registrazione e, se vuoi, con il tuo gatto.',
   h='Tu e il tuo gatto',
   lead='Una carta per te, una per il tuo gatto e una per tutti e due.',
   spots=(
    ('you','Tu','Che cosa porti con te. Sì, qui anche tu sei un gatto.'),
    ('cat','Il tuo gatto','Che cosa succede tra le sue orecchie'),
    ('own','Voi due','Che cosa vi unisce'),
   ),
   sum='Un consiglio per voi',
   together=dict(
    major='Prendetevi un momento senza telefono e senza programmi. Siediti per terra e guarda chi si avvicina per primo.',
    staebe='Oggi giocate insieme. Lascia che alla fine il tuo gatto prenda la preda, altrimenti la caccia sarà stata inutile.',
    kelche='Strizza lentamente gli occhi al tuo gatto. Se ricambia, è già stato detto tutto.',
    schwerter='Osserva i piccoli segnali: orecchie, coda, sguardo. Il tuo gatto dice molte cose, solo che di rado le dice ad alta voce.',
    muenzen='Stessa ora, stesso posto, stessa ciotola: le piccole abitudini fanno bene al tuo gatto. Forse anche a te.',
   ),
   vet='Il tuo gatto sembra malato o si comporta in modo molto diverso dal solito? Allora non aiuta nessuna carta, ma un ambulatorio veterinario sì.',
  ),
  dict(
   dir='it/croce-celtica',
   shape='cross',
   title='Croce celtica: stesa di tarocchi a dieci carte con i gatti',
   about='Fai la croce celtica online con dieci carte dei tarocchi. Gratis, senza registrazione e con una breve spiegazione di ogni posizione.',
   h='Croce celtica',
   lead='Dieci carte per una domanda che merita più tempo. Tienila a mente mentre le giri.',
   spots=(
    ('own','Adesso','Di che cosa si tratta'),
    ('own','Ostacolo','Che cosa ti frena o ti spinge'),
    ('own','Meta','Che cosa desideri'),
    ('own','Radice','Che cosa c’è dietro'),
    ('own','Prima','Che cosa sta finendo'),
    ('own','Dopo','Che cosa sta arrivando'),
    ('own','Tu','A che punto sei'),
    ('own','Altri','Che cosa portano gli altri'),
    ('own','Speranza','Che cosa speri o temi'),
    ('own','Esito','Dove può portare'),
   ),
   sum='Tutte e dieci insieme',
   together=dict(
    major='Prevalgono gli arcani maggiori. La tua domanda tocca qualcosa di più grande. Prenditi il tuo tempo.',
    staebe='Prevalgono i Bastoni. La tua domanda non aspetta altre riflessioni, ma un inizio.',
    kelche='Prevalgono le Coppe. Per questa domanda, quello che senti conta più di un elenco di pro e contro.',
    schwerter='Prevalgono le Spade. Di’ la tua domanda ad alta voce, meglio se a qualcuno che può contraddirti.',
    muenzen='Prevalgono i Denari. La risposta sta nella vita di tutti i giorni. Cerca il passo più piccolo che puoi fare questa settimana.',
    mixed='Nessun gruppo prevale. Comincia da «Adesso» e poi leggi «Esito». Le carte in mezzo spiegano la strada.',
   ),
  ),
  dict(
   dir='it/due-gatti',
   title='Due gatti, una stesa: tarocchi per chi ha più gatti',
   about='Tre carte dei tarocchi per due gatti: una per ciascuno e una per la coppia. Gratis, senza registrazione e, se vuoi, con i tuoi gatti.',
   h='Due gatti',
   lead='Una carta per ciascuno e una per sapere come vanno d’accordo.',
   spots=(
    ('cat','Primo gatto','Che cosa gli passa per la testa'),
    ('second','Secondo gatto','Che cosa ne pensa lui'),
    ('both','Insieme','Come vanno d’accordo'),
   ),
   sum='Un consiglio per la casa',
   together=dict(
    major='Dedica oggi dieci minuti a ciascuno, da solo con te, senza che l’altro guardi.',
    staebe='Gioca con tutti e due, ma con due canne con le piume. Così nessuno deve aspettare il proprio turno.',
    kelche='Prendi una coperta su cui ha dormito uno e mettila vicino all’altro. Un odore in comune avvicina i gatti.',
    schwerter='I gatti litigano spesso per un passaggio. Aiuta una seconda via d’uscita, per esempio una mensola o una scatola con due aperture.',
    muenzen='Fai i conti: una ciotola e una lettiera per ogni gatto, più una lettiera di riserva.',
   ),
   vet='Si soffiano e si inseguono da giorni, oppure uno dei due si è isolato del tutto? Allora non aiuta nessuna carta, ma un ambulatorio veterinario sì.',
  ),
 ),
)

# Feld zum Teilen auf der Startseite, bei drei Karten und auf jeder Kartenseite
SHARE=dict(
 h='Condividi',
 format='Formato',
 story='Storia',
 post='Post',
 name='Mostra «{name}» nell’immagine e nel link',
 image='Condividi immagine',
 save='Salva immagine',
 link='Condividi link',
 on='Condividi su',
)

# Jahreskarte
YEAR=dict(
 dir='it/carta-dell-anno',
 title='Pesca la tua carta dell’anno: tarocchi con i gatti',
 about='Pesca la tua carta dei tarocchi per tutto l’anno. Gratis, senza registrazione e con un gatto che ha qualcosa da dire.',
 h='La tua carta dell’anno',
 lead='Una carta ti accompagna per tutto l’anno. Da Natale puoi pescare quella dell’anno successivo.',
 prompt='Si pesca una volta sola. Scegli la tua carta.',
 question='La tua domanda per l’anno',
 hint='Che cosa ti porterà il {year}?',
 link='Pesca la tua carta dell’anno',
 album='Pesca la tua carta per il {year}',
 all='Le tue carte dell’anno',
 all_about='Non contano tra le 78 carte del tuo album.',
 unsaved='Il tuo browser non permette di salvare, quindi tieni bene a mente la tua carta.',
 to_album='Vedi l’album',
)

# Sammelalbum. Das Programm blendet es ein und trägt den Stand ein.
ALBUM=dict(
 dir='it/album',
 nav='Album',
 h='Il tuo album',
 title='Il tuo album da collezione: Tarocchi dei gatti',
 lead='Qui vivono i gatti che hai pescato. L’album non rivela quali mancano ancora.',
 blocked='Il tuo browser non permette di salvare, perciò qui non c’è nessun album. Spesso dipende dalla navigazione privata.',
 noscript='L’album ha bisogno di JavaScript.',
 empty='È ancora vuoto. La tua carta del giorno si aggiunge ogni giorno, e nessuna si ripete. Dopo 78 carte sarà completo.',
 progress='Carte raccolte',
 start='Pesca la carta del giorno',
 praise='Condividi il tuo successo',
 close='Chiudi',
 summary='Fai un backup di album e diario',
 about='Il tuo album e il tuo diario sono conservati solo in questo browser. Alcuni browser li cancellano se non vieni per un po’. Con un backup puoi recuperare tutto o portarlo su un altro dispositivo: carte, note, carte dell’anno e i tuoi gatti.',
 private='Contiene anche le tue note, quindi è meglio inviarlo solo a te.',
 too_long='È diventato troppo per un link, perciò il tuo backup è in un file.',
 save='Condividi link di backup',
 save_file='Salva in un file',
 load='Carica un backup',
 paste='Incolla il link di backup',
 open='Carica link',
 open_file='Scegli file',
 yes='Aggiungi',
 no='Non aggiungere',
 erase='Cancella tutto',
 diary='Diario',
 to_diary='Vai al diario',
 sure='Vuoi davvero cancellare l’album, le carte dell’anno e le note? Senza un backup non si potrà recuperare nulla.',
 erase_yes='Cancella per sempre',
 erase_no='Conserva',
)

# Editor für die eigene Katze
EDITOR={
 'dir': 'it/il-mio-gatto',
 'title': 'Il tuo gatto come carta dei tarocchi: Tarocchi dei gatti',
 'h': 'Il tuo gatto nei tarocchi',
 'lead': 'Componi il tuo gatto. Poi sarà il protagonista delle carte.',
 'which': 'Quale gatto?',
 'first': 'Primo gatto',
 'second': 'Secondo gatto',
 'draw-both': 'Pesca per tutti e due',
 'noscript': 'Per creare il tuo gatto questa pagina ha bisogno di JavaScript.',
 'preview': 'Anteprima del tuo gatto',
 'coat': 'Pelo',
 'coats': dict(
  ginger='Rosso',
  cream='Crema',
  brown='Marrone',
  grey='Grigio',
  black='Nero',
  white='Bianco',
 ),
 'pattern': 'Disegno',
 'patterns': dict(
  plain='Tinta unita',
  bib='Petto bianco',
  tabby='Tigrato',
  tabbybib='Tigrato e bianco',
  spotted='Maculato',
  marbled='Marmorizzato',
  patches='Macchie',
  calico='Calico',
  tortie='Squama di tartaruga',
  mask='Muso scuro',
 ),
 'hair': 'Lunghezza del pelo',
 'hairs': dict(
  short='Corto',
  long='Lungo',
 ),
 'age': 'Età',
 'ages': dict(
  adult='Adulto',
  kitten='Gattino',
 ),
 'eyes': 'Occhi',
 'eye': dict(
  green='Verdi',
  yellow='Gialli',
  copper='Rame',
  blue='Azzurri',
  odd='Di due colori',
 ),
 'extras': 'Premi',
 'extras_about': 'Ogni nuova carta del giorno ti avvicina al prossimo.',
 'from': 'da {} carte',
 'extra': dict(
  scarf=('Foulard',7),
  hat=('Cappello da mago',30),
  gold=('Dorso dorato',78),
 ),
 'name': 'Nome',
 'draw': 'Pesca carta',
 'draw-named': 'Pesca con {name}',
 'clear': 'Cancella gatto',
 'cleared': 'Il tuo gatto è stato cancellato.',
 'blocked': 'Il tuo browser non permette di salvare, perciò il tuo gatto non può comparire sulle carte.',
 'failed': 'L’anteprima non si carica. Controlla la connessione e scegli di nuovo.',
 'hint': 'Il tuo gatto è salvato solo in questo browser. Se condividi una carta, il suo aspetto e il suo nome sono nel link.',
 'remember': ('Il tuo gatto non c’è più?','Crea una carta del ricordo'),
}

# App auf dem Startbildschirm und tägliche Erinnerung
APP=dict(
 dir='it/app',
 reminders='promemoria',
 short='Tarot Gatti',
 title='Tarocchi dei gatti come app, con promemoria quotidiano',
 about='Come mettere i Tarocchi dei gatti nella schermata Home del tuo iPhone, iPad o dispositivo Android, con un promemoria quotidiano nel calendario. Gratis e senza app store.',
 h='App e promemoria',
 lead='La tua carta del giorno a portata di tocco. Gratis, senza app store e senza registrazione.',
 invite='Usalo come app, con promemoria quotidiano',
 setup='Nella schermata Home',
 install='Installa app',
 apple='iPhone e iPad',
 take='Copia prima il link con il tuo album e le tue note. L’app ha una memoria propria e altrimenti partirebbe vuota.',
 take_file='Salva prima il tuo album e le tue note in un file. L’app ha una memoria propria e altrimenti partirebbe vuota.',
 take_button='Copia link dell’album',
 add='Apri questa pagina in Safari e tocca «Condividi», che a volte si trova dietro i tre puntini. Scegli «Aggiungi alla schermata Home». Lascia attiva l’opzione per aprirla come app web.',
 missing='«Aggiungi alla schermata Home» non compare?',
 elsewhere='Se hai aperto il link da un’altra app, come WhatsApp o Instagram, spesso ti trovi ancora nel browser di quell’app. Apri allora prima la pagina in Safari: tocca la bussola oppure scrivi l’indirizzo in Safari.',
 hidden='In Safari l’opzione si trova più in basso nel menu di condivisione, a volte solo dopo averlo espanso. Se non c’è nemmeno lì, tocca «Modifica azioni» in fondo e aggiungila.',
 paste='Apri la nuova icona. Vai su «Album», apri «Fai un backup di album e diario» e carica lì il link o il file.',
 cat='Così viene con te anche il tuo gatto.',
 android='Android',
 menu='Apri questa pagina in Chrome e tocca i tre puntini in alto a destra.',
 choose='Scegli l’opzione per aggiungerla alla schermata Home e poi «Installa». Sui dispositivi Samsung puoi scegliere tra installare e creare una scorciatoia. Scegli «Installa», e i Tarocchi dei gatti si apriranno come un’app vera e propria.',
 kept='Il tuo album e il tuo gatto saranno già lì.',
 inside='Sei già nell’app. Qui puoi comunque impostare un promemoria.',
 remind='Promemoria quotidiano',
 why='Un evento quotidiano nel calendario ti ricorda la tua carta. Non ti serve un account e non riceverai e-mail.',
 time='Ora',
 clock='{}',
 remind_button='Aggiungi al calendario',
 how='Il tuo dispositivo chiede se aggiungere l’evento. Se invece scarica un file, aprilo. Se nell’app su iPhone non succede nulla, apri questa pagina in Safari. Per annullare il promemoria, cancella la serie di eventi dal calendario.',
 event='Tarocchi dei gatti: carta del giorno',
 note='La tua carta del giorno ti aspetta. Apri i Tarocchi dei gatti dalla schermata Home o nel browser: {}',
)

# Quiz „Welche Karte ist deine Katze?“, die Wertung steht in tools/quiz.py
QUIZ=dict(
 dir='it/quiz',
 title='Quale carta dei tarocchi è il tuo gatto? Il quiz',
 about='Sei brevi domande e saprai quale carta dei tarocchi è adatta al tuo gatto. Gratis e senza registrazione.',
 h='Quale carta è il tuo gatto?',
 lead='Sei domande sul tuo gatto. Lui probabilmente risponderebbe in modo diverso.',
 noscript='Per il quiz questa pagina ha bisogno di JavaScript.',
 step='Domanda {} di {}',
 back='Indietro',
 day='Il risultato',
 again='Ricomincia',
 yours='E il tuo gatto?',
 more='Altro su questa carta',
 mine='Il mio gatto è questa carta. E il tuo?',
 questions=(
  (
   'Suonano alla porta. Che cosa fa il tuo gatto?',
   ('Arriva alla porta prima di te','È sparito, probabilmente sotto il letto','Osserva da una distanza di sicurezza','Resta dov’è'),
  ),
  (
   'Dove è più facile trovarlo?',
   (
    'In alto, per esempio su un armadio',
    'Addosso a te o proprio accanto',
    'In una scatola o in un nascondiglio',
    'Dove batte il sole',
   ),
  ),
  (
   'La ciotola è vuota. E adesso?',
   (
    'Chiama finché non arrivi',
    'Si siede lì davanti e ti fissa',
    'Ci pensa da solo',
    'Aspetta, prima o poi te ne accorgerai',
   ),
  ),
  (
   'Sono le tre di notte. Che cosa sta facendo?',
   ('Galoppa per la casa','Dorme nel tuo letto','Guarda fuori dalla finestra','Fa il giro di tutte le stanze'),
  ),
  (
   'Porti a casa un nuovo giocattolo.',
   ('Ci si butta subito sopra','Si prende la confezione','Prima lo osserva per un po’','Guarda il giocattolo e poi te'),
  ),
  (
   'Che cosa dice di solito il suo sguardo?',
   ('«Che cosa succede se lo butto giù?»','«Che bello che ci sei.»','«So una cosa che tu non sai.»','«Tutto questo è mio.»'),
  ),
 ),
 results={
  '00-narr': 'Il tuo gatto prima salta e poi guarda dove atterra. Di solito va bene, e se no era voluto.',
  '01-magier': 'Per il tuo gatto una porta chiusa è solo un suggerimento. Non saprai mai come è arrivato ai premi.',
  '02-hohepriesterin': 'Il tuo gatto vede tutto e non rivela nulla. A volte guarda proprio dietro di te, e tu ti giri per sicurezza.',
  '03-herrscherin': 'Al tuo gatto piace tutto caldo, morbido e abbondante. Il cuscino migliore è suo, e non è mai stato tuo.',
  '04-herrscher': 'Il tuo gatto ha delle regole, e tu le rispetti. Da lassù tiene d’occhio tutto, anche te.',
  '05-hierophant': 'Con il tuo gatto ogni cosa ha il suo ordine. Una cena con cinque minuti di ritardo è una rottura con la tradizione.',
  '06-liebende': 'Il tuo gatto ti ha scelto. In bagno non andrai mai più senza compagnia.',
  '07-wagen': 'Il tuo gatto ha sempre una meta e di rado i freni. Quello che trova sulla strada lo supera o lo butta giù.',
  '08-kraft': 'Il tuo gatto è dolce e ottiene comunque tutto quello che vuole. Gli basta una lenta strizzata d’occhi.',
  '09-eremit': 'Il tuo gatto ama stare da solo, preferibilmente vicino a te. Gli ospiti possono guardarlo, ma non rivolgergli la parola.',
  '10-rad': 'Con il tuo gatto non si sa mai che cosa viene dopo. Il cibo preferito di ieri oggi è un’offesa.',
  '11-gerechtigkeit': 'Il tuo gatto ricorda chi gli deve ancora qualcosa. Un premio in meno, e te ne accorgerai.',
  '12-gehaengter': 'Il tuo gatto si sdraia in modi che potrebbero preoccuparti. Sta bene, gli piace solo vedere il mondo al contrario.',
  '14-maessigkeit': 'Il tuo gatto è la calma in persona. Quando si sdraia accanto a te, anche la tua giornata rallenta.',
  '15-teufel': 'Il tuo gatto sa benissimo che è vietato. Mentre lo fa ti guarda perfino.',
  '16-turm': 'Dove è passato il tuo gatto, niente è più al suo posto. Ormai compri solo bicchieri di plastica.',
  '17-stern': 'Il tuo gatto rende migliore una brutta giornata. Gli basta stare lì a fare le fusa.',
  '18-mond': 'Di notte il tuo gatto diventa un altro. Che cosa vede in quell’angolo buio, meglio non saperlo.',
  '19-sonne': 'Il tuo gatto è di buonumore e lo condivide con tutti. Per lui nessuno resta un estraneo a lungo.',
  '20-gericht': 'Il tuo gatto chiama, e tu ti alzi. Dormire fino a tardi nel fine settimana è stato abolito da tempo.',
  '21-welt': 'Il tuo gatto ha tutto ciò che gli serve, e lo sa. Tu puoi abitare a casa sua.',
 },
)

# Erinnerungskarte
MEMORIAL=dict(
 dir='it/ricordo',
 title='Crea una carta del ricordo per il tuo gatto',
 about='Crea una carta in ricordo del tuo gatto, con il suo pelo, il suo nome e qualche parola. Gratis e senza registrazione.',
 h='Carta del ricordo',
 lead='Per un gatto che non c’è più.',
 noscript='Per creare la carta questa pagina ha bisogno di JavaScript.',
 name='Nome',
 years='Anni',
 years_hint='se vuoi, per esempio 2011 – 2026',
 words='Qualche parola',
 own='Parole tue',
 own_label='Parole tue',
 lines=('Grazie per ogni giorno con te.','Il tuo posto alla finestra resta tuo.','Ci manchi.','Dormi bene.'),
 heading='In ricordo',
 alt='Carta del ricordo',
 share='Condividi immagine',
 save='Salva immagine',
 file='carta-del-ricordo',
 failed='Non è stato possibile creare l’immagine. Controlla la connessione e scegli di nuovo.',
 unshared='La condivisione non è riuscita. Salva l’immagine e condividila da lì.',
 hint='Niente di tutto questo viene salvato o trasmesso. Salva l’immagine prima di lasciare la pagina.',
 help='Se in questo momento il dolore è troppo grande: Telefono Amico Italia ti ascolta in forma anonima, ogni giorno dalle 9 a mezzanotte, al numero <a href="tel:+390223272327">02 2327 2327</a> (Italia).',
)

# Fehlerseite für Adressen, die es nicht gibt
MISSING=dict(
 h='Questa carta manca nel mazzo',
 text='Questa pagina non esiste o ha cambiato indirizzo. Pesca semplicemente un’altra carta.',
)

# Hinweis unter der alten Adresse (tools/old_address.py)
MOVE=dict(
 h='I Tarocchi dei gatti hanno traslocato',
 text='Ora li trovi su felinopia.com.',
 open='Vai a felinopia.com',
)

# Texte, die erst im Browser erscheinen, nach Skript geordnet
LABELS=dict(
 album=dict(
  collected='{n} di {total} raccolte',
  since='Data di inizio: {date}.',
  full='Ce l’hai fatta! Tutti i {total} gatti sono arrivati da te. La tua prossima carta del giorno inizierà un nuovo album, e questo resterà salvato.',
  finished='Album completi: {n}',
  on='raccolta: {date}',
  praise='Ce l’ho fatta: tutti i {total} gatti sono nel mio album dei Tarocchi dei gatti!',
  title='Il mio album dei Tarocchi dei gatti',
 ),
 backup={
  'heading': 'Il mio diario dei Tarocchi dei gatti',
  'yearCard': 'Carta per il {year}: {name}',
 },
 diary={
  'cards': ('Una carta','{n} carte'),
  'most': '{cards}, più spesso {group}: {times} volte.',
  'mixed': '{cards}.',
  'add': 'Scrivi una nota',
  'change': 'Modifica nota',
  'done': 'Fatto',
  'noteFor': 'Nota: {date}',
 },
 draw=dict(
  open='«',
  close='»',
  mute='Disattiva il miagolio',
  unmute='Attiva il miagolio',
  quiet='Non senti niente? Alza il volume del dispositivo.',
 ),
 home={
  'day': 'Carta del giorno, {date}',
  'noted': 'Salvato, solo su questo dispositivo.',
  'unnoted': 'Il tuo browser non è riuscito a salvare la nota.',
  'free': 'Pesca liberamente',
  'shuffle': 'Mescola di nuovo',
  'mine': 'Pesca la tua carta del giorno',
  'pickDay': 'Scegli la tua carta del giorno.',
  'pickFree': 'Pesca quante carte vuoi.',
  'newCard': 'Nuova nel tuo album: {n} di {total}.',
  'oldCard': 'Nel tuo album: {n} di {total}.',
  'allCards': 'Ce l’hai fatta! Tutti i {total} gatti sono nel tuo album.',
 },
 occasions=dict(
  newyear='Buon anno! Il gatto non ha fatto nessun buon proposito. Va tutto bene così com’è.',
  catday='È la Giornata internazionale del gatto. Il gatto chiede che cosa fossero allora tutti gli altri giorni.',
  halloween='È Halloween. Oggi il gatto ti attraversa la strada apposta.',
  fullmoon=(
   'C’è la luna piena. Il gatto ha dei programmi per le tre di notte.',
   'C’è la luna piena. Il gatto sostiene di averla appesa lui.',
   'C’è la luna piena. Il gatto dormirà quando ti alzerai tu.',
  ),
 ),
 page={
  'toDark': 'Modalità scura',
  'toLight': 'Modalità chiara',
  'named': '{name}: {card}',
  'copied': 'Link copiato',
  'link': 'Link alla carta',
 },
 own={
  'starring': '{name} ha il ruolo principale',
  'unnamed': 'Il tuo gatto',
  'joining': 'C’è anche {name}',
  'second': 'Il tuo secondo gatto',
  'place': 'Lo vedrai al suo posto in questa stesa.',
  'note': 'Lo vedrai su ogni carta che peschi.',
  'change': 'Modifica gatto',
 },
 rewards=dict(
  names=dict(
   scarf=('un foulard per il tuo gatto','un foulard per il tuo gatto'),
   hat=('un cappello da mago per il tuo gatto','un cappello da mago per il tuo gatto'),
   gold=('il dorso dorato','il dorso dorato'),
  ),
  unlocked='Sbloccato: {what}.',
  left=('Manca una carta al premio: {what}.','Mancano {n} carte al premio: {what}.'),
 ),
 safe={
  'cards': ('una carta','{n} carte'),
  'notes': ('una nota','{n} note'),
  'years': ('una carta dell’anno','{n} carte dell’anno'),
  'cats': ('il tuo gatto','{n} gatti tuoi'),
  'ask': 'Questo backup ti porta {what}. Vuoi aggiungerlo a questo dispositivo? Tutto quello che hai già qui resterà.',
  'brokenLink': 'Il link è incompleto. Copia il link intero e riprova.',
  'brokenFile': 'Non è possibile leggere questo file. Usa il file intero, così come l’hai salvato.',
  'nothing': 'Tutto il contenuto di questo backup è già qui.',
  'added': 'Aggiunto: {what}.',
  'blocked': 'Il tuo browser non permette di salvare.',
  'erased': 'Il tuo album, le carte dell’anno e le note sono stati cancellati.',
  'title': 'Il mio album dei Tarocchi dei gatti',
  'link': 'Link di backup',
 },
 share=dict(
  failed='La condivisione non è riuscita. Salva l’immagine e condividila da lì.',
  unmade='Non è stato possibile creare l’immagine. Il link funziona lo stesso.',
  holding='Sul telefono puoi anche tenere premuta l’immagine per salvarla.',
 ),
 year=dict(
  title='La tua carta per il {year}',
  mine='La mia carta per il {year}: {quote}',
 ),
 picture=dict(
  site='Tarocchi dei gatti',
 ),
)

# Taros Tagebuch
DIARY=dict(
 dir='it/diario-di-taro',
 h='Il diario di Taro',
 title='Il diario di Taro: la vita di un gatto a fumetti',
 about='Ogni giorno il gatto Taro scrive che cosa gli è successo. Storie brevi e divertenti con un fumetto e una carta dei tarocchi.',
 lead='Sono Taro. Ogni giorno scrivo che cosa succede qui. Qualcuno deve pur farlo.',
 read='Leggi la pagina',
 card='La carta della nonna oggi:',
 nav='Altre pagine del diario',
 all='Tutte le pagine',
 months='gennaio febbraio marzo aprile maggio giugno luglio agosto settembre ottobre novembre dicembre'.split(),
 weekdays='lunedì martedì mercoledì giovedì venerdì sabato domenica'.split(),
 date='{day} {month} {year}',
 full='{weekday} {date}',
 first='1º',
)
