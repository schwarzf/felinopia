"""Alle Texte der Seiten auf Englisch. Kartentexte stehen in data/cards/en.tsv, Rechtstexte in data/legal/en/."""

# Sprache: Kürzel, Name, Ordner der Startseite und der Rechtstexte
LANGUAGE=dict(
 tag='en',
 locale='en_GB',
 name='English',
 home='en/',
 legal=('en/legal-notice','en/privacy'),
 country='Germany',
)

# Gemeinsames und Kartenübersicht
T=dict(
 dir='en/cards',
 site='Cat Tarot',
 imprint='Legal notice',
 privacy='Privacy',
 language='Language',
 title='Tarot card meanings: all 78 cards | Cat Tarot',
 about='All 78 tarot cards at a glance: Major Arcana, Wands, Cups, Swords and Pentacles. Each with a picture, its meaning and a word from the cat.',
 h='All cards',
 lead='78 cats, each with an opinion of its own. Tap one to hear what it says.',
 draw='Draw a card',
 menu='Main menu',
 foot='For entertainment only. The cat accepts no responsibility.',
 treat='Buy the cat a treat on Ko-fi',
 groups=(
  ('Major Arcana','The big themes of life.'),
  ('Wands','Drive, ideas and running about at night. The wand is a feather toy.'),
  ('Cups','Feelings, closeness and full bowls of milk.'),
  ('Swords','Thoughts, arguments and plain speaking.'),
  ('Pentacles','Daily life, work and possessions. Mostly possessions.'),
 ),
)

# Startseite
HOME=dict(
 title='Cat Tarot: draw your free tarot card of the day',
 about='Draw your free tarot card of the day and find out what the cat makes of it. 78 cards with pictures and meanings, no sign-up.',
 h='Cat Tarot',
 lead='A new message is waiting every day. The cat has an opinion about it.',
 intro=(
  'What is Cat Tarot?',
  (
   'Cat Tarot is a free tarot with cats. A cat plays the leading part on all 78 cards of the Major and Minor Arcana. Each one comes with a meaning, a question for you and a word from the cat.',
   'You can draw your card of the day without signing up. The <a href="{cards}">meanings of all the tarot cards</a> are there to read at any time. For bigger questions, there are <a href="{three}">three cards for past, present and future</a>.',
  ),
 ),
 noscript='This page needs JavaScript to draw a card.',
 deck='Four face-down cards',
 turn='Turn over card {}',
 today='Back to the card of the day',
 share='Share card',
 again='Shuffle again',
 asleep='The cat is asleep now. Tomorrow it will have a new opinion.',
 album='View album',
 detail='Meaning',
 question='A question for you',
 note='Your note',
 reward='Take a look',
)

# Seite einer einzelnen Karte
CARD=dict(
 title='{} tarot card meaning',
 about='{} in the tarot: {} With picture, meaning and a word from the cat.',
 detail='Meaning',
 topics=('In love','At work','Yes or no?'),
 question='A question for you',
 major='Major Arcana, card {}',
 minor='Minor Arcana, suit of {}',
 share='Share card',
 own=('Your cat on the cards','Choose its coat, pattern, age, eyes and name. It will then play the leading role.','Create your cat'),
 second=('And the second cat?','Create it as well, and it will take its place here.','Create second cat'),
 all='All cards',
 nav='More cards',
 alt='Tarot card {}',
)

# Hauptmenü. Die Namen von Tagebuch und Album stehen bei DIARY und ALBUM.
MENU=dict(
 draw='Draw',
 cards='Cards',
 cat='My cat',
)

# Auswahl auf allen Seiten zum Ziehen: Gruppen mit Ordner, Name und einem Satz dazu. Eine neue Seite braucht hier nur eine Zeile.
CHOICE=dict(
 label='Spread:',
 change='change',
 h='What would you like to draw?',
 groups=(
  ('For you',(
   ('en/','Card of the day','One card, new every day.'),
   ('en/three-cards/','Three cards','Past, present, future.'),
   ('en/celtic-cross/','Celtic Cross','Ten cards for a big question.'),
   ('en/year-card/','Card of the year','One card for the whole year.'),
  )),
  ('With your cat',(
   ('en/you-and-your-cat/','You & your cat','What connects you?'),
   ('en/two-cats/','Two cats','How do the two get along?'),
   ('en/quiz/','Quiz','Which card is your cat?'),
  )),
 ),
)

# Legungen. Platz „own“: Karte mit der eigenen Katze. „you“: ohne sie. „cat“ und „second“: Der Platz trägt den Namen der ersten oder zweiten Katze und einen Text über Katzen. „both“: Text über zwei Katzen.
# together: Text unter den Karten nach der Gruppe, die überwiegt (mixed: keine), oder nach der Gruppe der letzten Karte.
SPREAD=dict(
 noscript='This page needs JavaScript to draw cards.',
 turn='{}: turn over the card',
 more='More about this card',
 share='Share cards',
 again='Shuffle again',
 layouts=(
  dict(
   dir='en/three-cards',
   title='Draw three cards: tarot spread with cats',
   about='Draw three tarot cards for past, present and future. Free, no sign-up, and with cats.',
   h='Draw three cards',
   lead='Turn the cards over. The order is up to you.',
   spots=(
    ('own','Past','What brought you here'),
    ('own','Present','What matters right now'),
    ('own','Future','Where it may lead'),
   ),
   sum='All three together',
   together=dict(
    major='The Major Arcana dominate. This is about a bigger theme in your life, not just about today.',
    staebe='The Wands dominate. There is plenty of energy and no shortage of ideas. Pick one and start.',
    kelche='The Cups dominate. Feelings and the people close to you are at the centre.',
    schwerter='The Swords dominate. A lot is going on in your head. An open conversation will do more than further brooding.',
    muenzen='The Pentacles dominate. This is about daily life, work and possessions. Small, practical steps help most.',
    mixed='Three different areas, and none of them dominates. Start with the card that speaks to you most.',
   ),
  ),
  dict(
   dir='en/you-and-your-cat',
   title='You and your cat: a tarot spread for two',
   about='Three tarot cards for you, your cat and what connects you. Free, no sign-up, and you can use your own cat.',
   h='You and your cat',
   lead='One card for you, one for your cat and one for the two of you.',
   spots=(
    ('you','You','What you bring along. Yes, you are a cat here too.'),
    ('cat','Your cat','What goes on behind the ears'),
    ('own','You two','What connects you'),
   ),
   sum='A tip for you both',
   together=dict(
    major='Take a moment without a phone and without a plan. Sit on the floor and see who comes to whom first.',
    staebe='Play together today. Let your cat catch the prey at the end, or the whole hunt was for nothing.',
    kelche='Blink slowly at your cat. If you get a blink back, everything has been said.',
    schwerter='Watch for the small signs: ears, tail, gaze. Your cat says a lot, just rarely out loud.',
    muenzen='Same time, same spot, same bowl: small habits are good for your cat. Perhaps for you as well.',
   ),
   vet='Does your cat seem ill or not at all like itself? Then no card will help, but a vet will.',
  ),
  dict(
   dir='en/celtic-cross',
   shape='cross',
   title='Celtic Cross: a ten-card tarot spread with cats',
   about='Lay the Celtic Cross online with ten tarot cards. Free, no sign-up, and with a short explanation of every position.',
   h='Celtic Cross',
   lead='Ten cards for a question that deserves more time. Keep it in mind while you turn them over.',
   spots=(
    ('own','Now','What this is about'),
    ('own','Hurdle','What blocks you or drives you'),
    ('own','Goal','What you wish for'),
    ('own','Root','What lies behind it'),
    ('own','Before','What is coming to an end'),
    ('own','Next','What comes next'),
    ('own','You','Where you stand'),
    ('own','Others','What other people contribute'),
    ('own','Hope','What you hope or fear'),
    ('own','Outcome','Where it may lead'),
   ),
   sum='All ten together',
   together=dict(
    major='The Major Arcana dominate. Your question touches on something bigger. Take your time with it.',
    staebe='The Wands dominate. Your question is not waiting for more thought, but for a beginning.',
    kelche='The Cups dominate. For this question, your feelings count for more than a list of pros and cons.',
    schwerter='The Swords dominate. Say your question out loud, ideally to someone who is allowed to disagree.',
    muenzen='The Pentacles dominate. The answer lies in daily life. Look for the smallest step you can take this week.',
    mixed='No group dominates. Start with “Now” and then read “Outcome”. The cards in between explain the way.',
   ),
  ),
  dict(
   dir='en/two-cats',
   title='Two cats, one spread: tarot for a multi-cat home',
   about='Three tarot cards for two cats: one for each and one for the pair. Free, no sign-up, and you can use your own cats.',
   h='Two cats',
   lead='One card for each, and one for how the two of them get along.',
   spots=(
    ('cat','First cat','What is on its mind'),
    ('second','Second cat','What it has to say about that'),
    ('both','Together','How the two get along'),
   ),
   sum='A tip for your home',
   together=dict(
    major='Give each of them ten minutes alone with you today, without the other one watching.',
    staebe='Play with both, but with two feather wands. That way neither has to wait for a turn.',
    kelche='Take a blanket one of them has slept on and put it next to the other. A shared scent makes cats more familiar.',
    schwerter='Cats often argue over paths. A second way out helps, such as a shelf or a box with two openings.',
    muenzen='Do a quick count: a bowl and a litter tray for each cat, plus one extra tray.',
   ),
   vet='Do the two hiss and chase each other for days, or has one withdrawn completely? Then no card will help, but a vet will.',
  ),
 ),
)

# Feld zum Teilen auf der Startseite, bei drei Karten und auf jeder Kartenseite
SHARE=dict(
 h='Share',
 format='Format',
 story='Story',
 post='Post',
 name='Mention “{name}” in the picture and the link',
 image='Share picture',
 save='Save picture',
 link='Share link',
 on='Share on',
)

# Jahreskarte
YEAR=dict(
 dir='en/year-card',
 title='Draw your card of the year: tarot with cats',
 about='Draw your tarot card for the whole year. Free, no sign-up, and with a cat that has something to say about it.',
 h='Your card of the year',
 lead='One card stays with you all year. From Christmas onwards you draw the one for next year.',
 prompt='You only draw once. Choose your card.',
 question='Your question for the year',
 hint='What will {year} bring?',
 link='Draw your card of the year',
 album='Draw your card for {year}',
 all='Your cards of the year',
 all_about='They do not count towards the 78 cards in your album.',
 unsaved='Your browser does not allow saving, so remember your card well.',
 to_album='View album',
)

# Sammelalbum. Das Programm blendet es ein und trägt den Stand ein.
ALBUM=dict(
 dir='en/album',
 nav='Album',
 h='Your album',
 title='Your collection album: Cat Tarot',
 lead='This is where the cats you have drawn live. The album does not reveal which ones are still missing.',
 blocked='Your browser does not allow saving, so there is no album here. This is often caused by private browsing.',
 noscript='The album needs JavaScript to be switched on.',
 empty='It is still empty. Your card of the day is added every day, and none is repeated. After 78 cards it is full.',
 progress='Cards collected',
 start='Draw the card of the day',
 praise='Share your success',
 close='Close',
 summary='Back up album and diary',
 about='Your album and diary are kept in this browser only. Some browsers delete them if you have not been here for a while. A backup lets you restore everything or take it to another device: cards, notes, cards of the year and your own cats.',
 private='It also contains your notes, so it is best to send the backup only to yourself.',
 too_long='It has become too much for a link, so your backup comes as a file.',
 save='Share backup link',
 save_file='Save as file',
 load='Load backup',
 paste='Paste backup link',
 open='Load link',
 open_file='Choose file',
 yes='Add it',
 no='Don’t add',
 erase='Delete everything',
 diary='Diary',
 to_diary='Go to diary',
 sure='Really delete your album, cards of the year and notes? Without a backup, none of it can be restored.',
 erase_yes='Delete for good',
 erase_no='Keep it',
)

# Editor für die eigene Katze
EDITOR={
 'dir': 'en/my-cat',
 'title': 'Your cat as a tarot card: Cat Tarot',
 'h': 'Your cat in the tarot',
 'lead': 'Put your cat together. It will then play the leading role on the cards.',
 'which': 'Which cat?',
 'first': 'First cat',
 'second': 'Second cat',
 'draw-both': 'Draw for both cats',
 'noscript': 'This page needs JavaScript to create your cat.',
 'preview': 'Preview of your cat',
 'coat': 'Coat',
 'coats': dict(
  ginger='Ginger',
  cream='Cream',
  brown='Brown',
  grey='Grey',
  black='Black',
  white='White',
 ),
 'pattern': 'Pattern',
 'patterns': dict(
  plain='Plain',
  bib='White chest',
  tabby='Tabby',
  tabbybib='Tabby and white',
  spotted='Spotted',
  marbled='Marbled',
  patches='Patches',
  calico='Calico',
  tortie='Tortoise&shy;shell',
  mask='Dark face',
 ),
 'hair': 'Coat length',
 'hairs': dict(
  short='Short',
  long='Long',
 ),
 'age': 'Age',
 'ages': dict(
  adult='Adult',
  kitten='Kitten',
 ),
 'eyes': 'Eyes',
 'eye': dict(
  green='Green',
  yellow='Yellow',
  copper='Copper',
  blue='Blue',
  odd='Two colours',
 ),
 'extras': 'Rewards',
 'extras_about': 'Every new card of the day brings you closer to the next one.',
 'from': 'from {} cards',
 'extra': dict(
  scarf=('Scarf',7),
  hat=('Wizard hat',30),
  gold=('Golden card back',78),
 ),
 'name': 'Name',
 'draw': 'Draw a card',
 'draw-named': 'Draw with {name}',
 'clear': 'Delete cat',
 'cleared': 'Your cat has been deleted.',
 'blocked': 'Your browser does not allow saving, so your cat cannot appear on the cards.',
 'failed': 'The preview is not loading. Check your internet connection and choose again.',
 'hint': 'Your cat is stored in this browser only. If you share a card, its looks and name are part of the link.',
 'remember': ('Has your cat passed away?','Create a memorial card'),
}

# App auf dem Startbildschirm und tägliche Erinnerung
APP=dict(
 dir='en/app',
 reminders='reminder',
 short='Cat Tarot',
 title='Cat Tarot as an app with a daily reminder',
 about='How to put Cat Tarot on the home screen of your iPhone, iPad or Android device, with a daily reminder in your calendar. Free and without an app store.',
 h='App and reminder',
 lead='Keep your card of the day just one tap away. Free, with no app store and no sign-up.',
 invite='Use it as an app with a daily reminder',
 setup='Add it to your home screen',
 install='Install app',
 apple='iPhone and iPad',
 take='First copy the link with your album and notes. The app has its own storage and would otherwise start empty.',
 take_file='First save your album and notes as a file. The app has its own storage and would otherwise start empty.',
 take_button='Copy album link',
 add='Open this page in Safari and tap “Share”, which may be behind the three dots. Choose “Add to Home Screen”. Leave “Open as Web App” switched on.',
 missing='Is “Add to Home Screen” missing?',
 elsewhere='If you opened the link from another app, such as WhatsApp or Instagram, you are often still in that app’s own browser. You then need to open it in Safari first: tap the compass icon or type the address into Safari.',
 hidden='In Safari, the entry is further down in the share menu, sometimes only after you tap “View More”. If it is not there either, tap “Edit Actions” at the very bottom and add it.',
 paste='Open the new icon. Go to “Album”, open “Back up album and diary” and load the link or the file there.',
 cat='This also brings your own cat along.',
 android='Android',
 menu='Open this page in Chrome and tap the three dots at the top right.',
 choose='Choose “Add to Home screen”, then “Install”. On Samsung devices you can choose between “Install” and “Create shortcut”. Take “Install”, and Cat Tarot opens like an app of its own.',
 kept='Your album and your cat are already there in the app.',
 inside='You are already in the app. You can still set up a reminder here.',
 remind='Daily reminder',
 why='A daily entry in your calendar reminds you of your card. You do not need an account and will not receive any emails.',
 time='Time',
 clock='{}',
 remind_button='Add to calendar',
 how='Your device asks whether to add the entry. If it downloads a file instead, open that file. If nothing happens in the app on an iPhone, open this page in Safari. To stop the reminder, delete the repeating event from your calendar.',
 event='Cat Tarot: card of the day',
 note='Your card of the day is waiting. Open Cat Tarot from your home screen or in your browser: {}',
)

# Quiz „Welche Karte ist deine Katze?“, die Wertung steht in tools/quiz.py
QUIZ=dict(
 dir='en/quiz',
 title='Which tarot card is your cat? The quiz',
 about='Six short questions and you will know which tarot card suits your cat. Free, no sign-up.',
 h='Which card is your cat?',
 lead='Six questions about your cat. It would probably answer them differently.',
 noscript='This page needs JavaScript for the quiz.',
 step='Question {} of {}',
 back='Back',
 day='The result',
 again='Start again',
 yours='What about your cat?',
 more='More about this card',
 mine='My cat is this card. Which one is yours?',
 questions=(
  (
   'The doorbell rings. What does your cat do?',
   ('It gets there before you','It is gone, probably under the bed','It watches from a safe distance','It stays where it is'),
  ),
  (
   'Where are you most likely to find it?',
   (
    'Right at the top, on a cupboard for example',
    'On you or right next to you',
    'In a box or a hideout',
    'Wherever the sun is shining',
   ),
  ),
  (
   'The bowl is empty. Now what?',
   (
    'It calls until you come',
    'It sits in front of it and stares at you',
    'It takes care of the matter itself',
    'It waits, you will notice sooner or later',
   ),
  ),
  (
   'It is three in the morning. What is it doing?',
   ('Galloping through the flat','Sleeping in your bed','Sitting at the window, looking out','Doing its rounds through every room'),
  ),
  (
   'You bring home a new toy.',
   ('It pounces right away','It takes the packaging','It observes it for a while first','It looks at the toy and then at you'),
  ),
  (
   'What does the look on its face usually say?',
   ('“What happens if I knock this over?”','“Good that you are here.”','“I know something you don’t.”','“All of this belongs to me.”'),
  ),
 ),
 results={
  '00-narr': 'Your cat jumps first and then checks where it is going to land. It usually works out, and if not, it was on purpose.',
  '01-magier': 'To your cat, a closed door is only a suggestion. You will never find out how it got to the treats.',
  '02-hohepriesterin': 'Your cat sees everything and gives nothing away. Sometimes it looks right past you, and you turn around just in case.',
  '03-herrscherin': 'Your cat likes things warm, soft and plentiful. The best cushion belongs to it and was never yours.',
  '04-herrscher': 'Your cat has rules, and you follow them. From up there it keeps an eye on everything, including you.',
  '05-hierophant': 'With your cat, everything has its proper order. Dinner five minutes late counts as a break with tradition.',
  '06-liebende': 'Your cat has chosen you. You will never go to the bathroom alone again.',
  '07-wagen': 'Your cat always has a goal and rarely any brakes. Whatever is in the way gets overtaken or knocked over.',
  '08-kraft': 'Your cat is gentle and still gets everything it wants. One slow blink is all it takes.',
  '09-eremit': 'Your cat likes to be alone, preferably near you. Visitors may look at it, but not talk to it.',
  '10-rad': 'With your cat, you never know what comes next. Yesterday’s favourite food is an insult today.',
  '11-gerechtigkeit': 'Your cat remembers who still owes it something. One treat too few, and you will hear about it.',
  '12-gehaengter': 'Your cat lies around in ways that could make you worry. It is fine, it just likes to see the world upside down.',
  '14-maessigkeit': 'Your cat is calm itself. When it lies down next to you, your day slows down as well.',
  '15-teufel': 'Your cat knows perfectly well that this is not allowed. It even looks at you while doing it.',
  '16-turm': 'Where your cat has been, nothing is where it used to be. You only buy plastic glasses these days.',
  '17-stern': 'Your cat turns a bad day into a better one. All it has to do is lie there and purr.',
  '18-mond': 'At night, your cat becomes someone else. You really do not want to know what it sees in that dark corner.',
  '19-sonne': 'Your cat is in a good mood and shares it with everyone. Nobody stays a stranger to it for long.',
  '20-gericht': 'Your cat calls, and you get up. Sleeping in at the weekend was decided against long ago.',
  '21-welt': 'Your cat has everything it needs, and it knows that. You may live in its home as well.',
 },
)

# Erinnerungskarte
MEMORIAL=dict(
 dir='en/memorial',
 title='Create a memorial card for your cat',
 about='Create a card in memory of your cat, with its coat, its name and a few words. Free, no sign-up.',
 h='Memorial card',
 lead='For a cat that is no longer here.',
 noscript='This page needs JavaScript to create the card.',
 name='Name',
 years='Years',
 years_hint='if you like, for example 2011 – 2026',
 words='A few words',
 own='Your own words',
 own_label='Your own words',
 lines=('Thank you for every day with you.','Your place by the window is still yours.','You are missed.','Sleep well.'),
 heading='In loving memory',
 alt='Memorial card',
 share='Share picture',
 save='Save picture',
 file='memorial-card',
 failed='The picture could not be created. Check your internet connection and choose again.',
 unshared='Sharing did not work. Save the picture and share it from there.',
 hint='None of this is stored or transmitted. Save the picture before you leave the page.',
 help='If the grief is too heavy right now: <a href="https://findahelpline.com" rel="noreferrer">findahelpline.com</a> lists free and confidential helplines in many countries.',
)

# Fehlerseite für Adressen, die es nicht gibt
MISSING=dict(
 h='This card is missing from the deck',
 text='This page does not exist, or it has moved. Simply draw another card.',
)

# Hinweis unter der alten Adresse (tools/old_address.py)
MOVE=dict(
 h='Cat Tarot has moved',
 text='You can now find it at felinopia.com.',
 open='Continue to felinopia.com',
)

# Texte, die erst im Browser erscheinen, nach Skript geordnet
LABELS=dict(
 album=dict(
  collected='{n} of {total} collected',
  since='Started on {date}.',
  full='You did it! All {total} cats have found their way to you. Your next card of the day starts a new album, and this one stays saved.',
  finished='Full albums: {n}',
  on='collected on {date}',
  praise='I did it: all {total} cats are in my Cat Tarot album!',
  title='My Cat Tarot album',
 ),
 backup={
  'heading': 'My Cat Tarot diary',
  'yearCard': 'Card for {year}: {name}',
 },
 diary={
  'cards': ('One card','{n} cards'),
  'most': '{cards}, most often {group}: {times} times.',
  'mixed': '{cards}.',
  'add': 'Write a note',
  'change': 'Change note',
  'done': 'Done',
  'noteFor': 'Note from {date}',
 },
 draw=dict(
  open='“',
  close='”',
  mute='Turn meowing off',
  unmute='Turn meowing on',
  quiet='Can’t hear anything? Turn up your device.',
 ),
 home={
  'day': 'Card of the day, {date}',
  'noted': 'Saved, on this device only.',
  'unnoted': 'Your browser could not save the note.',
  'free': 'Draw freely',
  'shuffle': 'Shuffle again',
  'mine': 'Draw your own card of the day',
  'pickDay': 'Choose your card of the day.',
  'pickFree': 'Draw as often as you like.',
  'newCard': 'New in your album: {n} of {total}.',
  'oldCard': 'In your album: {n} of {total}.',
  'allCards': 'You did it! All {total} cats are in your album.',
 },
 occasions=dict(
  newyear='Happy New Year! The cat has made no resolutions. Things are fine as they are.',
  catday='It’s International Cat Day. The cat asks what all the other days were.',
  halloween='It’s Halloween. The cat will be crossing your path on purpose.',
  fullmoon=(
   'It’s a full moon. The cat has plans for three in the morning.',
   'It’s a full moon. The cat says it hung it up there.',
   'It’s a full moon. The cat will sleep once you get up.',
  ),
 ),
 page={
  'toDark': 'Dark mode',
  'toLight': 'Light mode',
  'named': '{name} as {card}',
  'copied': 'Link copied',
  'link': 'Link to the card',
 },
 own={
  'starring': '{name} is playing the leading role',
  'unnamed': 'Your cat',
  'joining': '{name} is here too',
  'second': 'Your second cat',
  'place': 'You will see it in its place in this spread.',
  'note': 'You will see it on every card you draw.',
  'change': 'Change cat',
 },
 rewards=dict(
  names=dict(
   scarf=('a scarf for your cat','a scarf for your cat'),
   hat=('a wizard hat for your cat','a wizard hat for your cat'),
   gold=('the golden card back','the golden card back'),
  ),
  unlocked='Unlocked: {what}.',
  left=('One more card until {what}.','{n} more cards until {what}.'),
 ),
 safe={
  'cards': ('one card','{n} cards'),
  'notes': ('one note','{n} notes'),
  'years': ('one card of the year','{n} cards of the year'),
  'cats': ('your own cat','{n} cats of your own'),
  'ask': 'This backup brings you {what}. Would you like to add it to this device? Everything you already have here will stay.',
  'brokenLink': 'The link is incomplete. Copy the whole link and try again.',
  'brokenFile': 'This file cannot be read. Use the whole file, just as you saved it.',
  'nothing': 'Everything in this backup is already here.',
  'added': 'Added: {what}.',
  'blocked': 'Your browser does not allow saving.',
  'erased': 'Your album, cards of the year and notes have been deleted.',
  'title': 'My Cat Tarot album',
  'link': 'Backup link',
 },
 share=dict(
  failed='Sharing did not work. Save the picture and share it from there.',
  unmade='The picture could not be created. The link still works.',
  holding='On a phone you can also press and hold the picture to save it.',
 ),
 year=dict(
  title='Your card for {year}',
  mine='My card for {year}: {quote}',
 ),
 picture=dict(
  site='Cat Tarot',
 ),
)

# Taros Tagebuch
DIARY=dict(
 dir='en/taros-diary',
 h='Taro’s Diary',
 title='Taro’s Diary: A Cat’s Daily Life in Comics',
 about='Every day Taro the cat writes down what happened to him. Short, funny stories with a comic and a tarot card.',
 lead='I am Taro. Every day I write down what goes on here. Somebody has to do it.',
 read='Read the entry',
 card='Grandma’s card today:',
 nav='More entries',
 all='All entries',
 months='January February March April May June July August September October November December'.split(),
 weekdays='Monday Tuesday Wednesday Thursday Friday Saturday Sunday'.split(),
 date='{day} {month} {year}',
 full='{weekday}, {date}',
 first='1',
)
