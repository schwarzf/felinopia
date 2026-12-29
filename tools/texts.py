"""Alle Texte der Seiten auf Deutsch und Englisch. Kartentexte stehen in data/cards.tsv, Rechtstexte in legal.py."""

# Gemeinsames und Kartenübersicht
T={
 'de':dict(dir='karten',other_dir='en/cards',site='Katzentarot',imprint='Impressum',privacy='Datenschutz',other_lang='en',other_name='English',title='Alle 78 Karten: Katzentarot',h='Alle Karten',lead='78 Katzen, jede mit eigener Meinung. Tippe eine an, um zu hören, was sie sagt.',draw='Karte ziehen',foot='Nur zur Unterhaltung. Die Katze übernimmt keine Verantwortung.',
  groups=(('Große Arkana','Die großen Themen des Lebens.'),('Stäbe','Tatendrang, Ideen und nächtliches Rennen. Der Stab ist eine Federangel.'),('Kelche','Gefühle, Nähe und volle Milchschalen.'),('Schwerter','Gedanken, Streit und klare Worte.'),('Münzen','Alltag, Arbeit und Besitz. Vor allem Besitz.'))),
 'en':dict(dir='en/cards',other_dir='karten',site='Cat Tarot',imprint='Legal notice',privacy='Privacy',other_lang='de',other_name='Deutsch',title='All 78 cards: Cat Tarot',h='All cards',lead='78 cats, each with an opinion of its own. Tap one to hear what it says.',draw='Draw a card',foot='For entertainment only. The cat accepts no responsibility.',
  groups=(('Major Arcana','The big themes of life.'),('Wands','Drive, ideas and running about at night. The wand is a feather toy.'),('Cups','Feelings, closeness and full bowls of milk.'),('Swords','Thoughts, arguments and plain speaking.'),('Pentacles','Daily life, work and possessions. Mostly possessions.'))),
}

# Startseite
HOME={
 'de':dict(title='Katzentarot: Zieh deine Karte',about='Tarot mit Katzen: Zieh eine Karte und lass dir von der Katze sagen, was sie davon hält.',h='Katzentarot',lead='Jeden Tag wartet eine neue Karte. Die Katze hat dazu eine Meinung.',noscript='Zum Kartenziehen braucht diese Seite JavaScript.',
  deck='Vier verdeckte Karten',turn='Karte {} umdrehen',today='Zur Karte des Tages',share='Karte teilen',again='Neu mischen',asleep='Die Katze schläft jetzt. Morgen hat sie eine neue Meinung.',album='Album ansehen',detail='Bedeutung',question='Frage an dich',note='Deine Notiz',reward='Ansehen'),
 'en':dict(title='Cat Tarot: Draw your card',about='Tarot with cats: draw a card and hear what the cat makes of it.',h='Cat Tarot',lead='A new card is waiting every day. The cat has an opinion about it.',noscript='This page needs JavaScript to draw a card.',
  deck='Four face-down cards',turn='Turn over card {}',today='Back to the card of the day',share='Share card',again='Shuffle again',asleep='The cat is asleep now. Tomorrow it will have a new opinion.',album='View album',detail='Meaning',question='A question for you',note='Your note',reward='Take a look'),
}

# Seite einer einzelnen Karte
CARD={
 'de':dict(title='{} im Tarot: Bedeutung der Karte',about='{} im Tarot: {} Mit Bild, Deutung und Katzenspruch.',detail='Bedeutung',question='Frage an dich',major='Große Arkana, Karte {}',minor='Kleine Arkana, Farbe {}',share='Karte teilen',own=('Deine Katze auf den Karten','Wähle Fell, Muster, Alter, Augen und Namen. Danach spielt sie die Hauptrolle.','Katze gestalten'),all='Alle Karten',nav='Weitere Karten',alt='Tarotkarte {}'),
 'en':dict(title='{} tarot card meaning',about='{} in the tarot: {} With picture, meaning and a word from the cat.',detail='Meaning',question='A question for you',major='Major Arcana, card {}',minor='Minor Arcana, suit of {}',share='Share card',own=('Your cat on the cards','Choose its coat, pattern, age, eyes and name. It will then play the leading role.','Create your cat'),all='All cards',nav='More cards',alt='Tarot card {}'),
}

# Drei Karten ziehen. Die Zusammenfassung richtet sich danach, welche Gruppe überwiegt.
# Umschalter über den Karten: Name, dann Ordner und Beschriftung der drei Seiten
MODES={'de':('Legung',(('','Eine Karte'),('drei-karten/','Drei Karten'),('du-und-deine-katze/','Du & Katze'))),'en':('Spread',(('en/','One card'),('en/three-cards/','Three cards'),('en/you-and-your-cat/','You & cat')))}
# Legungen mit drei Karten. Platz „own“: Karte mit der eigenen Katze. „you“: ohne sie. „cat“: Der Platz trägt ihren Namen und einen Text über Katzen.
# together: Text unter den Karten nach der Gruppe, die überwiegt (mixed: keine), oder nach der Gruppe der letzten Karte.
SPREAD={
 'de':dict(noscript='Zum Kartenziehen braucht diese Seite JavaScript.',turn='{}: Karte umdrehen',more='Mehr zu dieser Karte',share='Karten teilen',again='Neu mischen',layouts=(
   dict(dir='drei-karten',title='Drei Karten ziehen: Tarot-Legung mit Katzen',about='Zieh drei Tarotkarten für Vergangenheit, Gegenwart und Zukunft. Kostenlos, ohne Anmeldung und mit Katzen.',h='Drei Karten ziehen',lead='Dreh die Karten um. In welcher Reihenfolge, entscheidest du.',
    spots=(('own', 'Vergangenheit', 'Was hinter dir liegt'), ('own', 'Gegenwart', 'Was gerade wichtig ist'), ('own', 'Zukunft', 'Wohin es gehen kann')),sum='Alle drei zusammen',
    together=dict(major='Die großen Arkana überwiegen. Es geht um ein größeres Thema in deinem Leben, nicht nur um den heutigen Tag.',staebe='Die Stäbe überwiegen. Energie und Ideen sind genug da. Such dir eine aus und fang damit an.',kelche='Die Kelche überwiegen. Im Mittelpunkt stehen Gefühle und die Menschen, die dir nah sind.',schwerter='Die Schwerter überwiegen. Vieles spielt sich gerade im Kopf ab. Ein offenes Gespräch bringt mehr als weiteres Grübeln.',muenzen='Die Münzen überwiegen. Es geht um Alltag, Arbeit und Besitz. Kleine, praktische Schritte helfen am meisten.',mixed='Drei verschiedene Bereiche, und keiner überwiegt. Fang mit der Karte an, die dich am meisten anspricht.')),
   dict(dir='du-und-deine-katze',title='Du und deine Katze: Tarot-Legung für zwei',about='Drei Tarotkarten für dich, deine Katze und das, was euch verbindet. Kostenlos, ohne Anmeldung, auch mit deiner eigenen Katze.',h='Du und deine Katze',lead='Eine Karte für dich, eine für deine Katze und eine für euch beide.',
    spots=(('you', 'Du', 'Was du mitbringst. Ja, hier bist du auch eine Katze.'), ('cat', 'Deine Katze', 'Was hinter den Ohren vorgeht'), ('own', 'Ihr beide', 'Was euch verbindet')),sum='Ein Tipp für euch',
    together=dict(major='Nehmt euch einen Moment ohne Handy und ohne Plan. Setz dich auf den Boden und warte ab, wer zuerst zu wem kommt.',staebe='Spielt heute zusammen. Lass deine Katze die Beute am Ende fangen, sonst war die ganze Jagd umsonst.',kelche='Blinzle deiner Katze langsam zu. Kommt ein Blinzeln zurück, ist alles gesagt.',schwerter='Achte auf die kleinen Zeichen: Ohren, Schwanz, Blick. Deine Katze sagt viel, nur eben selten laut.',muenzen='Gleiche Zeit, gleicher Platz, gleicher Napf: Kleine Gewohnheiten tun deiner Katze gut. Dir vielleicht auch.'),
    vet='Wirkt deine Katze krank oder ganz anders als sonst? Dann hilft keine Karte, sondern die Tierarztpraxis.'))),
 'en':dict(noscript='This page needs JavaScript to draw cards.',turn='{}: turn over the card',more='More about this card',share='Share cards',again='Shuffle again',layouts=(
   dict(dir='en/three-cards',title='Draw three cards: tarot spread with cats',about='Draw three tarot cards for past, present and future. Free, no sign-up, and with cats.',h='Draw three cards',lead='Turn the cards over. The order is up to you.',
    spots=(('own', 'Past', 'What brought you here'), ('own', 'Present', 'What matters right now'), ('own', 'Future', 'Where it may lead')),sum='All three together',
    together=dict(major='The Major Arcana dominate. This is about a bigger theme in your life, not just about today.',staebe='The Wands dominate. There is plenty of energy and no shortage of ideas. Pick one and start.',kelche='The Cups dominate. Feelings and the people close to you are at the centre.',schwerter='The Swords dominate. A lot is going on in your head. An open conversation will do more than further brooding.',muenzen='The Pentacles dominate. This is about daily life, work and possessions. Small, practical steps help most.',mixed='Three different areas, and none of them dominates. Start with the card that speaks to you most.')),
   dict(dir='en/you-and-your-cat',title='You and your cat: a tarot spread for two',about='Three tarot cards for you, your cat and what connects you. Free, no sign-up, and you can use your own cat.',h='You and your cat',lead='One card for you, one for your cat and one for the two of you.',
    spots=(('you', 'You', 'What you bring along. Yes, you are a cat here too.'), ('cat', 'Your cat', 'What goes on behind the ears'), ('own', 'You two', 'What connects you')),sum='A tip for you both',
    together=dict(major='Take a moment without a phone and without a plan. Sit on the floor and see who comes to whom first.',staebe='Play together today. Let your cat catch the prey at the end, or the whole hunt was for nothing.',kelche='Blink slowly at your cat. If you get a blink back, everything has been said.',schwerter='Watch for the small signs: ears, tail, gaze. Your cat says a lot, just rarely out loud.',muenzen='Same time, same spot, same bowl: small habits are good for your cat. Perhaps for you as well.'),
    vet='Does your cat seem ill or not at all like itself? Then no card will help, but a vet will.'))),
}

# Feld zum Teilen auf der Startseite, bei drei Karten und auf jeder Kartenseite
SHARE={
 'de':dict(h='Teilen',format='Format',story='Story',post='Beitrag',name='„{name}“ auf dem Bild und im Link nennen',image='Bild teilen',save='Bild speichern',link='Link teilen',on='Teilen über'),
 'en':dict(h='Share',format='Format',story='Story',post='Post',name='Mention “{name}” in the picture and the link',image='Share picture',save='Save picture',link='Share link',on='Share on'),
}

# Sammelalbum. Das Programm blendet es ein und trägt den Stand ein.
YEAR={
 'de':dict(dir='jahreskarte',title='Jahreskarte ziehen: Tarot fürs ganze Jahr mit Katzen',about='Zieh deine Tarotkarte für das ganze Jahr. Kostenlos, ohne Anmeldung und mit einer Katze, die dazu etwas zu sagen hat.',h='Deine Jahreskarte',lead='Eine Karte begleitet dich durch das ganze Jahr. Ab Weihnachten ziehst du schon die für das nächste.',prompt='Du ziehst nur einmal. Such dir eine aus.',question='Deine Frage für das Jahr',hint='Was bringt {year}?',link='Jahreskarte ziehen',album='Jahreskarte {year} ziehen',all='Deine Jahreskarten',all_about='Sie zählen nicht zu den 78 Karten in deinem Album.',unsaved='Dein Browser erlaubt das Speichern nicht. Merk dir deine Karte also gut.',to_album='Album ansehen'),
 'en':dict(dir='en/year-card',title='Draw your card of the year: tarot with cats',about='Draw your tarot card for the whole year. Free, no sign-up, and with a cat that has something to say about it.',h='Your card of the year',lead='One card stays with you all year. From Christmas onwards you draw the one for next year.',prompt='You only draw once. Choose your card.',question='Your question for the year',hint='What will {year} bring?',link='Draw your card of the year',album='Draw your card for {year}',all='Your cards of the year',all_about='They do not count towards the 78 cards in your album.',unsaved='Your browser does not allow saving, so remember your card well.',to_album='View album'),
}
ALBUM={
 'de':dict(dir='album',nav='Album',h='Dein Album',title='Dein Sammelalbum: Katzentarot',lead='Hier wohnen die Katzen, die du schon gezogen hast. Welche noch fehlen, verrät das Album nicht.',blocked='Dein Browser erlaubt das Speichern nicht, deshalb gibt es hier kein Album. Häufig liegt das am privaten Modus.',noscript='Für das Album muss JavaScript eingeschaltet sein.',empty='Noch ist es leer. Jeden Tag kommt deine Karte des Tages dazu, und keine wiederholt sich. Nach 78 Karten ist es voll.',progress='Gesammelte Karten',start='Karte des Tages ziehen',praise='Erfolg teilen',yes='Album übernehmen',no='Nicht übernehmen',close='Schließen',
  summary='Album sichern oder übertragen',about='Dein Album liegt nur in diesem Browser. Manche Browser löschen es, wenn du länger nicht hier warst. Mit dem Sicherungslink holst du es zurück oder nimmst es auf ein anderes Gerät mit. Er enthält deine Karten und ihr Datum.',save='Sicherungslink teilen',paste='Sicherungslink einfügen',open='Album übernehmen',erase='Album löschen',diary='Tagebuch',to_diary='Zum Tagebuch',diary_about='Deine Notizen stehen nie im Sicherungslink, sie könnten zu persönlich sein. Für sie gibt es eine Textdatei. Sie enthält auch deine Karten und Jahreskarten.',save_diary='Tagebuch speichern',open_diary='Tagebuch laden',sure='Album, Jahreskarten und Notizen wirklich löschen? Ohne Sicherungslink und Tagebuch-Datei lässt sich nichts davon zurückholen.',erase_yes='Endgültig löschen',erase_no='Behalten'),
 'en':dict(dir='en/album',nav='Album',h='Your album',title='Your collection album: Cat Tarot',lead='This is where the cats you have drawn live. The album does not reveal which ones are still missing.',blocked='Your browser does not allow saving, so there is no album here. This is often caused by private browsing.',noscript='The album needs JavaScript to be switched on.',empty='It is still empty. Your card of the day is added every day, and none is repeated. After 78 cards it is full.',progress='Cards collected',start='Draw the card of the day',praise='Share your success',yes='Add album',no='Don’t add',close='Close',
  summary='Back up or move your album',about='Your album is kept in this browser only. Some browsers delete it if you have not been here for a while. The backup link lets you restore it or take it to another device. It contains your cards and their dates.',save='Share backup link',paste='Paste backup link',open='Add album',erase='Delete album',diary='Diary',to_diary='Go to diary',diary_about='Your notes are never part of the backup link, as they may be too personal. There is a text file for them. It also contains your cards and cards of the year.',save_diary='Save diary',open_diary='Load diary',sure='Really delete your album, cards of the year and notes? Without a backup link and a diary file, none of it can be restored.',erase_yes='Delete for good',erase_no='Keep it'),
}

# Editor für die eigene Katze
EDITOR={
 'de':{'dir':'meine-katze','title':'Deine Katze als Tarotkarte: Katzentarot','h':'Deine Katze im Tarot','lead':'Stell deine Katze zusammen. Danach spielt sie auf den Karten die Hauptrolle.','noscript':'Für die eigene Katze braucht diese Seite JavaScript.','preview':'Vorschau deiner Katze',
  'coat':'Fell','coats':dict(ginger='Rot',cream='Creme',brown='Braun',grey='Grau',black='Schwarz',white='Weiß'),
  'pattern':'Muster','patterns':dict(plain='Einfarbig',bib='Weiße Brust',tabby='Getigert',tabbybib='Getigert mit Weiß',spotted='Getupft',marbled='Gestromt',patches='Gescheckt',calico='Dreifarbig',tortie='Schildpatt',mask='Dunkles Gesicht'),
  'hair':'Felllänge','hairs':dict(short='Kurzhaar',long='Langhaar'),'age':'Alter','ages':dict(adult='Erwachsen',kitten='Kätzchen'),
  'eyes':'Augen','eye':dict(green='Grün',yellow='Gelb',copper='Kupfer',blue='Blau',odd='Zwei Farben'),
  'extras':'Belohnungen','extras_about':'Mit jeder neuen Karte des Tages kommst du der nächsten näher.','from':'ab {} Karten','extra':dict(scarf=('Halstuch',7),hat=('Zauberhut',30),gold=('Goldene Rückseite',78)),
  'name':'Name','draw':'Karte ziehen','draw-named':'Mit {name} ziehen','clear':'Katze löschen','cleared':'Deine Katze ist gelöscht.','blocked':'Dein Browser erlaubt das Speichern nicht. Deine Katze kann deshalb nicht auf die Karten.','failed':'Die Vorschau lädt gerade nicht. Prüf deine Internetverbindung und wähle noch einmal.','hint':'Deine Katze wird nur in diesem Browser gespeichert. Wenn du eine Karte teilst, stehen Aussehen und Name im Link.'},
 'en':{'dir':'en/my-cat','title':'Your cat as a tarot card: Cat Tarot','h':'Your cat in the tarot','lead':'Put your cat together. It will then play the leading role on the cards.','noscript':'This page needs JavaScript to create your cat.','preview':'Preview of your cat',
  'coat':'Coat','coats':dict(ginger='Ginger',cream='Cream',brown='Brown',grey='Grey',black='Black',white='White'),
  'pattern':'Pattern','patterns':dict(plain='Plain',bib='White chest',tabby='Tabby',tabbybib='Tabby and white',spotted='Spotted',marbled='Marbled',patches='Patches',calico='Calico',tortie='Tortoise&shy;shell',mask='Dark face'),
  'hair':'Coat length','hairs':dict(short='Short',long='Long'),'age':'Age','ages':dict(adult='Adult',kitten='Kitten'),
  'eyes':'Eyes','eye':dict(green='Green',yellow='Yellow',copper='Copper',blue='Blue',odd='Two colours'),
  'extras':'Rewards','extras_about':'Every new card of the day brings you closer to the next one.','from':'from {} cards','extra':dict(scarf=('Scarf',7),hat=('Wizard hat',30),gold=('Golden card back',78)),
  'name':'Name','draw':'Draw a card','draw-named':'Draw with {name}','clear':'Delete cat','cleared':'Your cat has been deleted.','blocked':'Your browser does not allow saving, so your cat cannot appear on the cards.','failed':'The preview is not loading. Check your internet connection and choose again.','hint':'Your cat is stored in this browser only. If you share a card, its looks and name are part of the link.'},
}

# App auf dem Startbildschirm und tägliche Erinnerung
APP={
 'de':dict(dir='app',reminders='erinnerung',short='Katzentarot',title='Katzentarot als App mit täglicher Erinnerung',about='So kommt das Katzentarot auf den Startbildschirm von iPhone, iPad und Android, mit einer täglichen Erinnerung im Kalender. Kostenlos und ohne App-Store.',
  h='App und Erinnerung',lead='So ist deine Karte des Tages morgens nur einen Tipp entfernt. Kostenlos, ohne App-Store und ohne Anmeldung.',invite='Als App nutzen und täglich erinnern lassen',
  setup='Auf den Startbildschirm',install='App installieren',apple='iPhone und iPad',
  take='Kopiere zuerst den Link zu deinem Album. Die App hat einen eigenen Speicher und beginnt sonst mit einem leeren Album.',take_button='Album-Link kopieren',
  add='Öffne diese Seite in Safari und tippe auf „Teilen“, je nach Ansicht liegt das hinter den drei Punkten. Wähle „Zum Home-Bildschirm“. „Als Web-App öffnen“ bleibt eingeschaltet.',
  missing='„Zum Home-Bildschirm“ fehlt?',elsewhere='Hast du den Link aus einer anderen App geöffnet, etwa aus WhatsApp oder Instagram, bist du oft noch in deren eigenem Browser. Dann musst du die Seite erst in Safari öffnen: Tippe dort auf das Kompass-Symbol oder gib die Adresse in Safari ein.',hidden='In Safari steht der Eintrag weiter unten im Teilen-Menü, manchmal erst nach einem Tipp auf „Mehr anzeigen“. Fehlt er auch dort, tippe ganz unten auf „Aktionen bearbeiten“ und füge ihn hinzu.',
  paste='Öffne das neue Symbol. Unter „Album“ fügst du den kopierten Link bei „Album sichern oder übertragen“ ein.',cat='Eine eigene Katze stellst du in der App einmal neu zusammen. Notizen nimmst du mit der Tagebuch-Datei aus dem Album mit.',
  android='Android',menu='Öffne diese Seite in Chrome und tippe auf die drei Punkte oben rechts.',choose='Wähle „Zum Startbildschirm hinzufügen“ und dann „Installieren“. Auf Samsung-Geräten stehen „Installieren“ und „Verknüpfung erzeugen“ zur Wahl. Nimm „Installieren“, dann öffnet sich das Katzentarot wie eine eigene App.',kept='Dein Album und deine Katze sind in der App schon da.',
  inside='Du bist schon in der App. Hier kannst du dir noch eine Erinnerung einrichten.',
  remind='Tägliche Erinnerung',why='Ein täglicher Eintrag in deinem Kalender erinnert dich an deine Karte. Du brauchst dafür kein Konto und bekommst keine E-Mails.',time='Uhrzeit',clock='{} Uhr',remind_button='In den Kalender eintragen',
  how='Dein Gerät fragt dich, ob es den Eintrag übernehmen soll. Lädt es stattdessen eine Datei herunter, öffne sie. Tut sich in der App auf dem iPhone nichts, ruf diese Seite in Safari auf. Zum Abbestellen löschst du die Terminserie im Kalender.',
  event='Katzentarot: Karte des Tages',note='Deine Karte des Tages wartet. Öffne das Katzentarot auf deinem Startbildschirm oder im Browser: {}'),
 'en':dict(dir='en/app',reminders='reminder',short='Cat Tarot',title='Cat Tarot as an app with a daily reminder',about='How to put Cat Tarot on the home screen of your iPhone, iPad or Android device, with a daily reminder in your calendar. Free and without an app store.',
  h='App and reminder',lead='Keep your card of the day just one tap away. Free, with no app store and no sign-up.',invite='Use it as an app with a daily reminder',
  setup='Add it to your home screen',install='Install app',apple='iPhone and iPad',
  take='First copy the link to your album. The app has its own storage and would otherwise start with an empty album.',take_button='Copy album link',
  add='Open this page in Safari and tap “Share”, which may be behind the three dots. Choose “Add to Home Screen”. Leave “Open as Web App” switched on.',
  missing='Is “Add to Home Screen” missing?',elsewhere='If you opened the link from another app, such as WhatsApp or Instagram, you are often still in that app’s own browser. You then need to open it in Safari first: tap the compass icon or type the address into Safari.',hidden='In Safari, the entry is further down in the share menu, sometimes only after you tap “View More”. If it is not there either, tap “Edit Actions” at the very bottom and add it.',
  paste='Open the new icon. Go to “Album” and paste the copied link under “Back up or move your album”.',cat='If you have created your own cat, you need to put it together once more in the app. To take your notes with you, use the diary file from your album.',
  android='Android',menu='Open this page in Chrome and tap the three dots at the top right.',choose='Choose “Add to Home screen”, then “Install”. On Samsung devices you can choose between “Install” and “Create shortcut”. Take “Install”, and Cat Tarot opens like an app of its own.',kept='Your album and your cat are already there in the app.',
  inside='You are already in the app. You can still set up a reminder here.',
  remind='Daily reminder',why='A daily entry in your calendar reminds you of your card. You do not need an account and will not receive any emails.',time='Time',clock='{}',remind_button='Add to calendar',
  how='Your device asks whether to add the entry. If it downloads a file instead, open that file. If nothing happens in the app on an iPhone, open this page in Safari. To stop the reminder, delete the repeating event from your calendar.',
  event='Cat Tarot: card of the day',note='Your card of the day is waiting. Open Cat Tarot from your home screen or in your browser: {}'),
}

for texts in (T,HOME,CARD,SPREAD,SHARE,ALBUM,EDITOR,APP): assert texts['de'].keys()==texts['en'].keys(), texts['de'].keys()^texts['en'].keys()
