"""Alle Texte der Seiten auf Deutsch. Kartentexte stehen in data/cards/de.tsv, Rechtstexte in data/legal/de/."""

# Sprache: Kürzel, Name, Ordner der Startseite und der Rechtstexte
LANGUAGE=dict(
 tag='de',
 locale='de_DE',
 name='Deutsch',
 home='',
 legal=('impressum','datenschutz'),
 country='Deutschland',
)

# Gemeinsames und Kartenübersicht
T=dict(
 dir='karten',
 site='Katzentarot',
 imprint='Impressum',
 privacy='Datenschutz',
 language='Sprache',
 title='Tarotkarten und ihre Bedeutung: alle 78 Karten | Katzentarot',
 about='Alle 78 Tarotkarten im Überblick: große Arkana, Stäbe, Kelche, Schwerter und Münzen. Jede mit Bild, Bedeutung und einem Spruch der Katze.',
 h='Alle Karten',
 lead='78 Katzen, jede mit eigener Meinung. Tippe eine an, um zu hören, was sie sagt.',
 draw='Karte ziehen',
 menu='Hauptmenü',
 foot='Nur zur Unterhaltung. Die Katze übernimmt keine Verantwortung.',
 treat='Spendiere der Katze ein Leckerli auf Ko-fi',
 groups=(
  ('Große Arkana','Die großen Themen des Lebens.'),
  ('Stäbe','Tatendrang, Ideen und nächtliches Rennen. Der Stab ist eine Federangel.'),
  ('Kelche','Gefühle, Nähe und volle Milchschalen.'),
  ('Schwerter','Gedanken, Streit und klare Worte.'),
  ('Münzen','Alltag, Arbeit und Besitz. Vor allem Besitz.'),
 ),
)

# Startseite
HOME=dict(
 title='Katzentarot: Tarotkarte des Tages kostenlos ziehen',
 about='Zieh kostenlos deine Tarotkarte des Tages und erfahre, was die Katze davon hält. 78 Karten mit Bild und Bedeutung, ohne Anmeldung.',
 h='Katzentarot',
 lead='Jeden Tag wartet eine neue Botschaft. Die Katze hat dazu eine Meinung.',
 intro=(
  'Was ist Katzentarot?',
  (
   'Katzentarot ist ein kostenloses Tarot mit Katzen. Auf allen 78 Karten der großen und kleinen Arkana spielt eine Katze die Hauptrolle. Zu jeder gehören eine Deutung, eine Frage an dich und ein Spruch der Katze.',
   'Deine Karte des Tages ziehst du ohne Anmeldung. Die <a href="{cards}">Bedeutung aller Tarotkarten</a> kannst du jederzeit nachlesen. Für größere Fragen gibt es <a href="{three}">drei Karten für Vergangenheit, Gegenwart und Zukunft</a>.',
  ),
 ),
 noscript='Zum Kartenziehen braucht diese Seite JavaScript.',
 deck='Vier verdeckte Karten',
 turn='Karte {} umdrehen',
 today='Zur Karte des Tages',
 share='Karte teilen',
 again='Neu mischen',
 asleep='Die Katze schläft jetzt. Morgen hat sie eine neue Meinung.',
 album='Album ansehen',
 detail='Bedeutung',
 question='Frage an dich',
 note='Deine Notiz',
 reward='Ansehen',
)

# Seite einer einzelnen Karte
CARD=dict(
 title='{} im Tarot: Bedeutung der Karte',
 about='{} im Tarot: {} Mit Bild, Deutung und Katzenspruch.',
 detail='Bedeutung',
 topics=('In der Liebe','Im Beruf','Ja oder Nein?'),
 question='Frage an dich',
 major='Große Arkana, Karte {}',
 minor='Kleine Arkana, Farbe {}',
 share='Karte teilen',
 own=('Deine Katze auf den Karten','Wähle Fell, Muster, Alter, Augen und Namen. Danach spielt sie die Hauptrolle.','Katze gestalten'),
 second=('Und die zweite Katze?','Stell auch sie zusammen, dann nimmt sie hier ihren Platz ein.','Zweite Katze gestalten'),
 all='Alle Karten',
 nav='Weitere Karten',
 alt='Tarotkarte {}',
)

# Hauptmenü. Die Namen von Tagebuch und Album stehen bei DIARY und ALBUM.
MENU=dict(
 draw='Ziehen',
 cards='Karten',
 cat='Meine Katze',
)

# Auswahl auf allen Seiten zum Ziehen: Gruppen mit Ordner, Name und einem Satz dazu. Eine neue Seite braucht hier nur eine Zeile.
CHOICE=dict(
 label='Legung:',
 change='ändern',
 h='Was möchtest du ziehen?',
 groups=(
  ('Für dich',(
   ('','Karte des Tages','Eine Karte, jeden Tag neu.'),
   ('drei-karten/','Drei Karten','Vergangenheit, Gegenwart, Zukunft.'),
   ('keltisches-kreuz/','Keltisches Kreuz','Zehn Karten für eine große Frage.'),
   ('jahreskarte/','Jahreskarte','Eine Karte für das ganze Jahr.'),
  )),
  ('Mit deiner Katze',(
   ('du-und-deine-katze/','Du & deine Katze','Was verbindet euch?'),
   ('zwei-katzen/','Zwei Katzen','Wie kommen die beiden miteinander aus?'),
   ('quiz/','Quiz','Welche Karte ist deine Katze?'),
  )),
 ),
)

# Legungen. Platz „own“: Karte mit der eigenen Katze. „you“: ohne sie. „cat“ und „second“: Der Platz trägt den Namen der ersten oder zweiten Katze und einen Text über Katzen. „both“: Text über zwei Katzen.
# together: Text unter den Karten nach der Gruppe, die überwiegt (mixed: keine), oder nach der Gruppe der letzten Karte.
SPREAD=dict(
 noscript='Zum Kartenziehen braucht diese Seite JavaScript.',
 turn='{}: Karte umdrehen',
 more='Mehr zu dieser Karte',
 share='Karten teilen',
 again='Neu mischen',
 layouts=(
  dict(
   dir='drei-karten',
   title='Drei Karten ziehen: Tarot-Legung mit Katzen',
   about='Zieh drei Tarotkarten für Vergangenheit, Gegenwart und Zukunft. Kostenlos, ohne Anmeldung und mit Katzen.',
   h='Drei Karten ziehen',
   lead='Dreh die Karten um. In welcher Reihenfolge, entscheidest du.',
   spots=(
    ('own','Vergangenheit','Was hinter dir liegt'),
    ('own','Gegenwart','Was gerade wichtig ist'),
    ('own','Zukunft','Wohin es gehen kann'),
   ),
   sum='Alle drei zusammen',
   together=dict(
    major='Die großen Arkana überwiegen. Es geht um ein größeres Thema in deinem Leben, nicht nur um den heutigen Tag.',
    staebe='Die Stäbe überwiegen. Energie und Ideen sind genug da. Such dir eine aus und fang damit an.',
    kelche='Die Kelche überwiegen. Im Mittelpunkt stehen Gefühle und die Menschen, die dir nah sind.',
    schwerter='Die Schwerter überwiegen. Vieles spielt sich gerade im Kopf ab. Ein offenes Gespräch bringt mehr als weiteres Grübeln.',
    muenzen='Die Münzen überwiegen. Es geht um Alltag, Arbeit und Besitz. Kleine, praktische Schritte helfen am meisten.',
    mixed='Drei verschiedene Bereiche, und keiner überwiegt. Fang mit der Karte an, die dich am meisten anspricht.',
   ),
  ),
  dict(
   dir='du-und-deine-katze',
   title='Du und deine Katze: Tarot-Legung für zwei',
   about='Drei Tarotkarten für dich, deine Katze und das, was euch verbindet. Kostenlos, ohne Anmeldung, auch mit deiner eigenen Katze.',
   h='Du und deine Katze',
   lead='Eine Karte für dich, eine für deine Katze und eine für euch beide.',
   spots=(
    ('you','Du','Was du mitbringst. Ja, hier bist du auch eine Katze.'),
    ('cat','Deine Katze','Was hinter den Ohren vorgeht'),
    ('own','Ihr beide','Was euch verbindet'),
   ),
   sum='Ein Tipp für euch',
   together=dict(
    major='Nehmt euch einen Moment ohne Handy und ohne Plan. Setz dich auf den Boden und warte ab, wer zuerst zu wem kommt.',
    staebe='Spielt heute zusammen. Lass deine Katze die Beute am Ende fangen, sonst war die ganze Jagd umsonst.',
    kelche='Blinzle deiner Katze langsam zu. Kommt ein Blinzeln zurück, ist alles gesagt.',
    schwerter='Achte auf die kleinen Zeichen: Ohren, Schwanz, Blick. Deine Katze sagt viel, nur eben selten laut.',
    muenzen='Gleiche Zeit, gleicher Platz, gleicher Napf: Kleine Gewohnheiten tun deiner Katze gut. Dir vielleicht auch.',
   ),
   vet='Wirkt deine Katze krank oder ganz anders als sonst? Dann hilft keine Karte, sondern die Tierarztpraxis.',
  ),
  dict(
   dir='keltisches-kreuz',
   shape='cross',
   title='Keltisches Kreuz legen: zehn Tarotkarten mit Katzen',
   about='Leg das Keltische Kreuz online mit zehn Tarotkarten. Kostenlos, ohne Anmeldung und mit einer kurzen Erklärung zu jedem Platz.',
   h='Keltisches Kreuz',
   lead='Zehn Karten für eine Frage, die mehr Zeit verdient. Denk an sie, während du umdrehst.',
   spots=(
    ('own','Jetzt','Worum es gerade geht'),
    ('own','Hürde','Was dir im Weg liegt oder dich antreibt'),
    ('own','Ziel','Was du dir wünschst'),
    ('own','Wurzel','Was dahintersteckt'),
    ('own','Gestern','Was gerade zu Ende geht'),
    ('own','Morgen','Was als Nächstes kommt'),
    ('own','Du','Wie du selbst dazu stehst'),
    ('own','Umfeld','Was andere beitragen'),
    ('own','Hoffnung','Was du hoffst oder fürchtest'),
    ('own','Ausgang','Wohin es führen kann'),
   ),
   sum='Alle zehn zusammen',
   together=dict(
    major='Die großen Arkana überwiegen. Deine Frage berührt etwas Größeres. Nimm dir Zeit dafür.',
    staebe='Die Stäbe überwiegen. Deine Frage wartet nicht auf mehr Nachdenken, sondern auf einen Anfang.',
    kelche='Die Kelche überwiegen. Bei deiner Frage zählt das Gefühl mehr als die Liste mit Für und Wider.',
    schwerter='Die Schwerter überwiegen. Sprich deine Frage laut aus, am besten vor jemandem, der dir widersprechen darf.',
    muenzen='Die Münzen überwiegen. Die Antwort liegt im Alltag. Such den kleinsten Schritt, den du diese Woche gehen kannst.',
    mixed='Keine Gruppe überwiegt. Fang beim Platz „Jetzt“ an und lies dann den „Ausgang“. Die Karten dazwischen erklären den Weg.',
   ),
  ),
  dict(
   dir='zwei-katzen',
   title='Zwei Katzen, eine Legung: Tarot für den Mehrkatzenhaushalt',
   about='Drei Tarotkarten für zwei Katzen: eine für jede und eine für beide zusammen. Kostenlos, ohne Anmeldung, auch mit deinen eigenen Katzen.',
   h='Zwei Katzen',
   lead='Eine Karte für jede und eine dafür, wie die beiden miteinander auskommen.',
   spots=(
    ('cat','Erste Katze','Was in ihr vorgeht'),
    ('second','Zweite Katze','Was sie dazu meint'),
    ('both','Zusammen','Wie die beiden auskommen'),
   ),
   sum='Ein Tipp für euer Zuhause',
   together=dict(
    major='Gib jeder heute zehn Minuten nur für sich, ohne dass die andere dabei zusieht.',
    staebe='Spiel mit beiden, aber mit zwei Angeln. So muss keine warten, bis sie dran ist.',
    kelche='Leg eine Decke, auf der die eine geschlafen hat, zur anderen. Gemeinsamer Geruch macht Katzen vertrauter.',
    schwerter='Gestritten wird oft um Wege. Ein zweiter Ausweg hilft, etwa ein Regal oder ein Karton mit zwei Öffnungen.',
    muenzen='Zähl einmal nach: jeder Katze ihren eigenen Napf und ihr eigenes Klo, und ein Klo extra.',
   ),
   vet='Fauchen und jagen sich die beiden tagelang, oder zieht sich eine ganz zurück? Dann hilft keine Karte, sondern die Tierarztpraxis.',
  ),
 ),
)

# Feld zum Teilen auf der Startseite, bei drei Karten und auf jeder Kartenseite
SHARE=dict(
 h='Teilen',
 format='Format',
 story='Story',
 post='Beitrag',
 name='„{name}“ auf dem Bild und im Link nennen',
 image='Bild teilen',
 save='Bild speichern',
 link='Link teilen',
 on='Teilen über',
)

# Jahreskarte
YEAR=dict(
 dir='jahreskarte',
 title='Jahreskarte ziehen: Tarot fürs ganze Jahr mit Katzen',
 about='Zieh deine Tarotkarte für das ganze Jahr. Kostenlos, ohne Anmeldung und mit einer Katze, die dazu etwas zu sagen hat.',
 h='Deine Jahreskarte',
 lead='Eine Karte begleitet dich durch das ganze Jahr. Ab Weihnachten ziehst du schon die für das nächste.',
 prompt='Du ziehst nur einmal. Such dir eine aus.',
 question='Deine Frage für das Jahr',
 hint='Was bringt {year}?',
 link='Jahreskarte ziehen',
 album='Jahreskarte {year} ziehen',
 all='Deine Jahreskarten',
 all_about='Sie zählen nicht zu den 78 Karten in deinem Album.',
 unsaved='Dein Browser erlaubt das Speichern nicht. Merk dir deine Karte also gut.',
 to_album='Album ansehen',
)

# Sammelalbum. Das Programm blendet es ein und trägt den Stand ein.
ALBUM=dict(
 dir='album',
 nav='Album',
 h='Dein Album',
 title='Dein Sammelalbum: Katzentarot',
 lead='Hier wohnen die Katzen, die du schon gezogen hast. Welche noch fehlen, verrät das Album nicht.',
 blocked='Dein Browser erlaubt das Speichern nicht, deshalb gibt es hier kein Album. Häufig liegt das am privaten Modus.',
 noscript='Für das Album muss JavaScript eingeschaltet sein.',
 empty='Noch ist es leer. Jeden Tag kommt deine Karte des Tages dazu, und keine wiederholt sich. Nach 78 Karten ist es voll.',
 progress='Gesammelte Karten',
 start='Karte des Tages ziehen',
 praise='Erfolg teilen',
 close='Schließen',
 summary='Album und Tagebuch sichern',
 about='Album und Tagebuch liegen nur in diesem Browser. Manche Browser löschen sie, wenn du länger nicht hier warst. Mit einer Sicherung holst du alles zurück oder nimmst es auf ein anderes Gerät mit: Karten, Notizen, Jahreskarten und deine eigenen Katzen.',
 private='Auch deine Notizen stehen darin. Schick die Sicherung deshalb am besten nur dir selbst.',
 too_long='Für einen Link ist es zu viel geworden. Deine Sicherung gibt es deshalb als Datei.',
 save='Sicherungslink teilen',
 save_file='Als Datei speichern',
 load='Sicherung laden',
 paste='Sicherungslink einfügen',
 open='Link laden',
 open_file='Datei auswählen',
 yes='Übernehmen',
 no='Nicht übernehmen',
 erase='Alles löschen',
 diary='Tagebuch',
 to_diary='Zum Tagebuch',
 sure='Album, Jahreskarten und Notizen wirklich löschen? Ohne Sicherung lässt sich nichts davon zurückholen.',
 erase_yes='Endgültig löschen',
 erase_no='Behalten',
)

# Editor für die eigene Katze
EDITOR={
 'dir': 'meine-katze',
 'title': 'Deine Katze als Tarotkarte: Katzentarot',
 'h': 'Deine Katze im Tarot',
 'lead': 'Stell deine Katze zusammen. Danach spielt sie auf den Karten die Hauptrolle.',
 'which': 'Welche Katze?',
 'first': 'Erste Katze',
 'second': 'Zweite Katze',
 'draw-both': 'Für beide Katzen ziehen',
 'noscript': 'Für die eigene Katze braucht diese Seite JavaScript.',
 'preview': 'Vorschau deiner Katze',
 'coat': 'Fell',
 'coats': dict(
  ginger='Rot',
  cream='Creme',
  brown='Braun',
  grey='Grau',
  black='Schwarz',
  white='Weiß',
 ),
 'pattern': 'Muster',
 'patterns': dict(
  plain='Einfarbig',
  bib='Weiße Brust',
  tabby='Getigert',
  tabbybib='Getigert mit Weiß',
  spotted='Getupft',
  marbled='Gestromt',
  patches='Gescheckt',
  calico='Dreifarbig',
  tortie='Schildpatt',
  mask='Dunkles Gesicht',
 ),
 'hair': 'Felllänge',
 'hairs': dict(
  short='Kurzhaar',
  long='Langhaar',
 ),
 'age': 'Alter',
 'ages': dict(
  adult='Erwachsen',
  kitten='Kätzchen',
 ),
 'eyes': 'Augen',
 'eye': dict(
  green='Grün',
  yellow='Gelb',
  copper='Kupfer',
  blue='Blau',
  odd='Zwei Farben',
 ),
 'extras': 'Belohnungen',
 'extras_about': 'Mit jeder neuen Karte des Tages kommst du der nächsten näher.',
 'from': 'ab {} Karten',
 'extra': dict(
  scarf=('Halstuch',7),
  hat=('Zauberhut',30),
  gold=('Goldene Rückseite',78),
 ),
 'name': 'Name',
 'draw': 'Karte ziehen',
 'draw-named': 'Mit {name} ziehen',
 'clear': 'Katze löschen',
 'cleared': 'Deine Katze ist gelöscht.',
 'blocked': 'Dein Browser erlaubt das Speichern nicht. Deine Katze kann deshalb nicht auf die Karten.',
 'failed': 'Die Vorschau lädt gerade nicht. Prüf deine Internetverbindung und wähle noch einmal.',
 'hint': 'Deine Katze wird nur in diesem Browser gespeichert. Wenn du eine Karte teilst, stehen Aussehen und Name im Link.',
 'remember': ('Deine Katze lebt nicht mehr?','Erinnerungskarte gestalten'),
}

# App auf dem Startbildschirm und tägliche Erinnerung
APP=dict(
 dir='app',
 reminders='erinnerung',
 short='Katzentarot',
 title='Katzentarot als App mit täglicher Erinnerung',
 about='So kommt das Katzentarot auf den Startbildschirm von iPhone, iPad und Android, mit einer täglichen Erinnerung im Kalender. Kostenlos und ohne App-Store.',
 h='App und Erinnerung',
 lead='So ist deine Karte des Tages morgens nur einen Tipp entfernt. Kostenlos, ohne App-Store und ohne Anmeldung.',
 invite='Als App nutzen und täglich erinnern lassen',
 setup='Auf den Startbildschirm',
 install='App installieren',
 apple='iPhone und iPad',
 take='Kopiere zuerst den Link mit deinem Album und deinen Notizen. Die App hat einen eigenen Speicher und beginnt sonst leer.',
 take_file='Speichere zuerst dein Album und deine Notizen als Datei. Die App hat einen eigenen Speicher und beginnt sonst leer.',
 take_button='Album-Link kopieren',
 add='Öffne diese Seite in Safari und tippe auf „Teilen“, je nach Ansicht liegt das hinter den drei Punkten. Wähle „Zum Home-Bildschirm“. „Als Web-App öffnen“ bleibt eingeschaltet.',
 missing='„Zum Home-Bildschirm“ fehlt?',
 elsewhere='Hast du den Link aus einer anderen App geöffnet, etwa aus WhatsApp oder Instagram, bist du oft noch in deren eigenem Browser. Dann musst du die Seite erst in Safari öffnen: Tippe dort auf das Kompass-Symbol oder gib die Adresse in Safari ein.',
 hidden='In Safari steht der Eintrag weiter unten im Teilen-Menü, manchmal erst nach einem Tipp auf „Mehr anzeigen“. Fehlt er auch dort, tippe ganz unten auf „Aktionen bearbeiten“ und füge ihn hinzu.',
 paste='Öffne das neue Symbol. Unter „Album“ öffnest du „Album und Tagebuch sichern“ und lädst dort den Link oder die Datei.',
 cat='Auch deine eigene Katze zieht so mit um.',
 android='Android',
 menu='Öffne diese Seite in Chrome und tippe auf die drei Punkte oben rechts.',
 choose='Wähle „Zum Startbildschirm hinzufügen“ und dann „Installieren“. Auf Samsung-Geräten stehen „Installieren“ und „Verknüpfung erzeugen“ zur Wahl. Nimm „Installieren“, dann öffnet sich das Katzentarot wie eine eigene App.',
 kept='Dein Album und deine Katze sind in der App schon da.',
 inside='Du bist schon in der App. Hier kannst du dir noch eine Erinnerung einrichten.',
 remind='Tägliche Erinnerung',
 why='Ein täglicher Eintrag in deinem Kalender erinnert dich an deine Karte. Du brauchst dafür kein Konto und bekommst keine E-Mails.',
 time='Uhrzeit',
 clock='{} Uhr',
 remind_button='In den Kalender eintragen',
 how='Dein Gerät fragt dich, ob es den Eintrag übernehmen soll. Lädt es stattdessen eine Datei herunter, öffne sie. Tut sich in der App auf dem iPhone nichts, ruf diese Seite in Safari auf. Zum Abbestellen löschst du die Terminserie im Kalender.',
 event='Katzentarot: Karte des Tages',
 note='Deine Karte des Tages wartet. Öffne das Katzentarot auf deinem Startbildschirm oder im Browser: {}',
)

# Quiz „Welche Karte ist deine Katze?“, die Wertung steht in tools/quiz.py
QUIZ=dict(
 dir='quiz',
 title='Welche Tarotkarte ist deine Katze? Das Quiz',
 about='Sechs kurze Fragen, dann weißt du, welche Tarotkarte zu deiner Katze passt. Kostenlos, ohne Anmeldung.',
 h='Welche Karte ist deine Katze?',
 lead='Sechs Fragen über deine Katze. Sie würde vermutlich anders antworten.',
 noscript='Für das Quiz braucht diese Seite JavaScript.',
 step='Frage {} von {}',
 back='Zurück',
 day='Das Ergebnis',
 again='Noch einmal',
 yours='Und deine Katze?',
 more='Mehr zu dieser Karte',
 mine='Meine Katze ist diese Karte. Welche ist deine?',
 questions=(
  (
   'Es klingelt an der Tür. Was macht deine Katze?',
   ('Sie ist vor dir da','Sie ist weg, vermutlich unter dem Bett','Sie schaut aus sicherer Entfernung zu','Sie bleibt liegen'),
  ),
  (
   'Wo findest du sie am ehesten?',
   (
    'Ganz oben, zum Beispiel auf dem Schrank',
    'Auf dir oder direkt neben dir',
    'In einem Karton oder einer Höhle',
    'Da, wo die Sonne hinscheint',
   ),
  ),
  (
   'Der Napf ist leer. Und jetzt?',
   (
    'Sie ruft, bis du kommst',
    'Sie setzt sich davor und starrt dich an',
    'Sie kümmert sich selbst darum',
    'Sie wartet, du wirst es schon merken',
   ),
  ),
  (
   'Es ist drei Uhr nachts. Was macht sie?',
   ('Sie galoppiert durch die Wohnung','Sie schläft bei dir im Bett','Sie sitzt am Fenster und schaut hinaus','Sie macht ihre Runde durch alle Zimmer'),
  ),
  (
   'Du bringst ein neues Spielzeug mit.',
   ('Sie stürzt sich sofort darauf','Sie nimmt die Verpackung','Sie beobachtet es erst einmal','Sie sieht es an und dann dich'),
  ),
  (
   'Was sagt ihr Blick meistens?',
   ('„Was passiert, wenn ich das hier umwerfe?“','„Schön, dass du da bist.“','„Ich weiß etwas, das du nicht weißt.“','„Das hier gehört alles mir.“'),
  ),
 ),
 results={
  '00-narr': 'Deine Katze springt erst und schaut dann, wo sie landet. Meistens geht es gut, und wenn nicht, war es Absicht.',
  '01-magier': 'Geschlossene Türen sind für deine Katze nur ein Vorschlag. Wie sie an die Leckerlis gekommen ist, wirst du nie erfahren.',
  '02-hohepriesterin': 'Deine Katze sieht alles und verrät nichts. Manchmal schaut sie an dir vorbei, und du drehst dich lieber um.',
  '03-herrscherin': 'Deine Katze liebt es warm, weich und reichlich. Das beste Kissen ist ihres, und es war nie deines.',
  '04-herrscher': 'Deine Katze hat Regeln, und du hältst dich daran. Von oben hat sie alles im Blick, auch dich.',
  '05-hierophant': 'Bei deiner Katze hat alles seine Ordnung. Fünf Minuten zu spätes Futter gilt als Bruch mit der Tradition.',
  '06-liebende': 'Deine Katze hat sich für dich entschieden. Du gehst nie wieder allein ins Bad.',
  '07-wagen': 'Deine Katze hat immer ein Ziel und selten Bremsen. Was im Weg steht, wird überholt oder umgeworfen.',
  '08-kraft': 'Deine Katze ist sanft und bekommt trotzdem alles, was sie will. Ein langsames Blinzeln reicht ihr dafür.',
  '09-eremit': 'Deine Katze ist gern allein, am liebsten in deiner Nähe. Besuch darf sie ansehen, aber nicht ansprechen.',
  '10-rad': 'Bei deiner Katze weiß man nie, was als Nächstes kommt. Das Lieblingsfutter von gestern ist heute eine Zumutung.',
  '11-gerechtigkeit': 'Deine Katze merkt sich, wer ihr noch etwas schuldet. Ein Leckerli zu wenig, und du hörst davon.',
  '12-gehaengter': 'Deine Katze liegt so da, dass man sich Sorgen machen könnte. Ihr geht es gut, sie sieht die Welt nur gern anders herum.',
  '14-maessigkeit': 'Deine Katze ist die Ruhe selbst. Wenn sie sich zu dir legt, wird auch dein Tag langsamer.',
  '15-teufel': 'Deine Katze weiß genau, dass sie das nicht darf. Sie sieht dich dabei sogar an.',
  '16-turm': 'Wo deine Katze war, steht nichts mehr so wie vorher. Du kaufst inzwischen nur noch Gläser aus Kunststoff.',
  '17-stern': 'Deine Katze macht aus einem schlechten Tag einen besseren. Dafür muss sie nur daliegen und schnurren.',
  '18-mond': 'Nachts wird deine Katze zu einer anderen. Was sie in der dunklen Ecke sieht, willst du gar nicht wissen.',
  '19-sonne': 'Deine Katze hat gute Laune und teilt sie mit allen. Kein Mensch bleibt ihr lange fremd.',
  '20-gericht': 'Deine Katze ruft, und du stehst auf. Über Ausschlafen am Wochenende wurde längst entschieden.',
  '21-welt': 'Deine Katze hat alles, was sie braucht, und das weiß sie. Du darfst mit in ihrer Wohnung leben.',
 },
)

# Erinnerungskarte
MEMORIAL=dict(
 dir='erinnerung',
 title='Erinnerungskarte für deine Katze gestalten',
 about='Gestalte eine Karte zur Erinnerung an deine verstorbene Katze, mit ihrem Fell, ihrem Namen und ein paar Worten. Kostenlos, ohne Anmeldung.',
 h='Erinnerungskarte',
 lead='Für eine Katze, die nicht mehr da ist.',
 noscript='Um die Karte zu gestalten, braucht diese Seite JavaScript.',
 name='Name',
 years='Jahre',
 years_hint='wenn du magst, zum Beispiel 2011 – 2026',
 words='Ein Satz für sie',
 own='Eigene Worte',
 own_label='Deine eigenen Worte',
 lines=('Danke für jeden Tag mit dir.','Dein Platz am Fenster bleibt deiner.','Du fehlst.','Schlaf gut.'),
 heading='In Erinnerung',
 alt='Erinnerungskarte',
 share='Bild teilen',
 save='Bild speichern',
 file='erinnerungskarte',
 failed='Das Bild ließ sich nicht erstellen. Prüf deine Internetverbindung und wähle noch einmal.',
 unshared='Das Teilen hat nicht geklappt. Speichere das Bild und teile es von dort.',
 hint='Nichts davon wird gespeichert oder übertragen. Sichere das Bild, bevor du die Seite verlässt.',
 help='Wenn die Trauer gerade zu schwer ist: Die Telefonseelsorge ist rund um die Uhr da, anonym und kostenlos, in Deutschland unter <a href="tel:08001110111">0800 1110111</a>.',
)

# Fehlerseite für Adressen, die es nicht gibt
MISSING=dict(
 h='Diese Karte fehlt im Deck',
 text='Die Seite gibt es nicht, oder sie ist umgezogen. Zieh einfach eine andere Karte.',
)

# Hinweis unter der alten Adresse (tools/old_address.py)
MOVE=dict(
 h='Das Katzentarot ist umgezogen',
 text='Du findest es jetzt unter felinopia.com.',
 open='Weiter zu felinopia.com',
)

# Texte, die erst im Browser erscheinen, nach Skript geordnet
LABELS=dict(
 album=dict(
  collected='{n} von {total} gesammelt',
  since='Angefangen am {date}.',
  full='Geschafft! Alle {total} Katzen haben zu dir gefunden. Mit der nächsten Karte des Tages beginnt ein neues Album, dieses bleibt gespeichert.',
  finished='Volle Alben: {n}',
  on='gesammelt am {date}',
  praise='Geschafft: In meinem Katzentarot-Album sind alle {total} Katzen!',
  title='Mein Katzentarot-Album',
 ),
 backup={
  'heading': 'Mein Katzentarot-Tagebuch',
  'yearCard': 'Jahreskarte {year}: {name}',
 },
 diary={
  'cards': ('Eine Karte','{n} Karten'),
  'most': '{cards}, am häufigsten {group}: {times}-mal.',
  'mixed': '{cards}.',
  'add': 'Notiz schreiben',
  'change': 'Notiz ändern',
  'done': 'Fertig',
  'noteFor': 'Notiz vom {date}',
 },
 draw=dict(
  open='„',
  close='“',
  mute='Miauen ausschalten',
  unmute='Miauen einschalten',
  quiet='Nichts zu hören? Mach dein Gerät lauter.',
 ),
 home={
  'day': 'Karte des Tages, {date}',
  'noted': 'Gespeichert, nur auf diesem Gerät.',
  'unnoted': 'Dein Browser konnte die Notiz nicht speichern.',
  'free': 'Frei ziehen',
  'shuffle': 'Neu mischen',
  'mine': 'Eigene Karte des Tages ziehen',
  'pickDay': 'Such dir deine Karte des Tages aus.',
  'pickFree': 'Zieh, so oft du magst.',
  'newCard': 'Neu in deinem Album: {n} von {total}.',
  'oldCard': 'In deinem Album: {n} von {total}.',
  'allCards': 'Geschafft! Alle {total} Katzen sind in deinem Album.',
 },
 occasions=dict(
  newyear='Frohes neues Jahr! Die Katze hat sich nichts vorgenommen. Es läuft ja.',
  catday='Heute ist Weltkatzentag. Die Katze fragt, was an den anderen Tagen war.',
  halloween='Heute ist Halloween. Die Katze kommt ausdrücklich von links.',
  fullmoon=(
   'Heute ist Vollmond. Die Katze hat nachts um drei noch etwas vor.',
   'Heute ist Vollmond. Die Katze sagt, sie habe ihn aufgehängt.',
   'Heute ist Vollmond. Die Katze schläft erst, wenn du aufstehst.',
  ),
 ),
 page={
  'toDark': 'Dunkler Modus',
  'toLight': 'Heller Modus',
  'named': '{name} als „{card}“',
  'copied': 'Link kopiert',
  'link': 'Link zur Karte',
 },
 own={
  'starring': '{name} spielt die Hauptrolle',
  'unnamed': 'Deine Katze',
  'joining': '{name} ist auch dabei',
  'second': 'Deine zweite Katze',
  'place': 'Du siehst sie in dieser Legung auf ihrem Platz.',
  'note': 'Du siehst sie auf jeder Karte, die du ziehst.',
  'change': 'Katze ändern',
 },
 rewards=dict(
  names=dict(
   scarf=('ein Halstuch für deine Katze','zum Halstuch für deine Katze'),
   hat=('ein Zauberhut für deine Katze','zum Zauberhut für deine Katze'),
   gold=('die goldene Kartenrückseite','zur goldenen Kartenrückseite'),
  ),
  unlocked='Freigeschaltet: {what}.',
  left=('Noch eine Karte bis {what}.','Noch {n} Karten bis {what}.'),
 ),
 safe={
  'cards': ('eine Karte','{n} Karten'),
  'notes': ('eine Notiz','{n} Notizen'),
  'years': ('eine Jahreskarte','{n} Jahreskarten'),
  'cats': ('eine eigene Katze','{n} eigene Katzen'),
  'ask': 'Diese Sicherung bringt dir {what}. Möchtest du sie auf dieses Gerät übernehmen? Was du hier schon hast, bleibt erhalten.',
  'brokenLink': 'Der Link ist unvollständig. Kopiere ihn noch einmal ganz und versuch es erneut.',
  'brokenFile': 'Diese Datei lässt sich nicht lesen. Nimm die ganze Datei, so wie du sie gespeichert hast.',
  'nothing': 'Alles aus dieser Sicherung ist hier schon vorhanden.',
  'added': 'Übernommen: {what}.',
  'blocked': 'Dein Browser erlaubt das Speichern nicht.',
  'erased': 'Album, Jahreskarten und Notizen sind gelöscht.',
  'title': 'Mein Katzentarot-Album',
  'link': 'Sicherungslink',
 },
 share=dict(
  failed='Das Teilen hat nicht geklappt. Speichere das Bild und teile es von dort.',
  unmade='Das Bild ließ sich nicht erstellen. Der Link funktioniert trotzdem.',
  holding='Auf dem Handy kannst du das Bild auch gedrückt halten, um es zu sichern.',
 ),
 year=dict(
  title='Deine Jahreskarte {year}',
  mine='Meine Karte für {year}: {quote}',
 ),
 picture=dict(
  site='Katzentarot',
 ),
)

# Taros Tagebuch
DIARY=dict(
 dir='taros-tagebuch',
 h='Taros Tagebuch',
 title='Taros Tagebuch: Alltag eines Katers mit Comic',
 about='Kater Taro schreibt jeden Tag auf, was er erlebt hat. Kurze, lustige Geschichten mit Comic und einer Tarotkarte.',
 lead='Ich bin Taro. Ich schreibe jeden Tag auf, was hier los ist. Einer muss es ja machen.',
 read='Eintrag lesen',
 card='Omas Karte heute:',
 nav='Weitere Einträge',
 all='Alle Einträge',
 months='Januar Februar März April Mai Juni Juli August September Oktober November Dezember'.split(),
 weekdays='Montag Dienstag Mittwoch Donnerstag Freitag Samstag Sonntag'.split(),
 date='{day}. {month} {year}',
 full='{weekday}, {date}',
 first='1',
)
