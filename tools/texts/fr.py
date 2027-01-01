"""Alle Texte der Seiten auf Französisch. Kartentexte stehen in data/cards/fr.tsv, Rechtstexte in data/legal/fr/. Vor ? ! : ; und in « » stehen hier normale Leerzeichen, geschützte macht typography() daraus."""

# Sprache: Kürzel, Name, Ordner der Startseite und der Rechtstexte
LANGUAGE=dict(
 tag='fr',
 locale='fr_FR',
 name='Français',
 home='fr/',
 legal=('fr/mentions-legales','fr/confidentialite'),
 country='Allemagne',
)

# Gemeinsames und Kartenübersicht
T=dict(
 dir='fr/cartes',
 site='Tarot des chats',
 imprint='Mentions légales',
 privacy='Confidentialité',
 language='Langue',
 title='Signification des cartes de tarot : les 78 cartes | Tarot des chats',
 about='Les 78 cartes du tarot en un coup d’œil : arcanes majeurs, Bâtons, Coupes, Épées et Deniers. Chacune avec son image, sa signification et le mot du chat.',
 h='Toutes les cartes',
 lead='78 chats, chacun avec son avis. Touche une carte pour entendre ce qu’il dit.',
 draw='Tirer une carte',
 menu='Menu principal',
 foot='Pour le plaisir uniquement. Le chat décline toute responsabilité.',
 treat='Offre une friandise au chat sur Ko-fi',
 groups=(
  ('Arcanes majeurs','Les grands thèmes de la vie.'),
  ('Bâtons','L’élan, les idées et les courses nocturnes. Le bâton est une canne à plumes.'),
  ('Coupes','Les sentiments, la proximité et les bols de lait bien pleins.'),
  ('Épées','Les pensées, les disputes et les paroles claires.'),
  ('Deniers','Le quotidien, le travail et les possessions. Surtout les possessions.'),
 ),
)

# Startseite
HOME=dict(
 title='Tarot des chats : tire ta carte du jour gratuitement',
 about='Tire gratuitement ta carte de tarot du jour et découvre ce que le chat en pense. 78 cartes avec image et signification, sans inscription.',
 h='Tarot des chats',
 lead='Un nouveau message t’attend chaque jour. Le chat a son avis sur la question.',
 intro=(
  'Qu’est-ce que le Tarot des chats ?',
  (
   'Le Tarot des chats est un tarot gratuit avec des chats. Sur les 78 cartes des arcanes majeurs et mineurs, un chat joue le premier rôle. Chacune a sa signification, une question pour toi et le mot du chat.',
   'Tu tires ta carte du jour sans inscription. Tu peux lire à tout moment la <a href="{cards}">signification de toutes les cartes de tarot</a>. Pour les grandes questions, il y a <a href="{three}">trois cartes pour le passé, le présent et l’avenir</a>.',
  ),
 ),
 noscript='Cette page a besoin de JavaScript pour tirer une carte.',
 deck='Quatre cartes face cachée',
 turn='Retourner la carte {}',
 today='Revenir à la carte du jour',
 share='Partager la carte',
 again='Mélanger à nouveau',
 asleep='Le chat dort maintenant. Demain, il aura un nouvel avis.',
 album='Voir l’album',
 detail='Signification',
 question='Une question pour toi',
 note='Ta note',
 reward='Voir',
)

# Seite einer einzelnen Karte
CARD=dict(
 title='{} : signification de la carte de tarot',
 about='{} au tarot : {} Avec image, signification et commentaire du chat.',
 detail='Signification',
 topics=('En amour','Au travail','Oui ou non ?'),
 question='Une question pour toi',
 major='Arcanes majeurs, carte {}',
 minor='Arcanes mineurs, {}',
 share='Partager la carte',
 own=('Ton chat sur les cartes','Choisis son pelage, ses motifs, son âge, ses yeux et son nom. Il jouera ensuite le rôle principal.','Créer ton chat'),
 second=('Et le deuxième chat ?','Crée-le aussi, et il prendra sa place ici.','Créer le deuxième chat'),
 all='Toutes les cartes',
 nav='Autres cartes',
 alt='Carte de tarot {}',
)

# Hauptmenü. Die Namen von Tagebuch und Album stehen bei DIARY und ALBUM.
MENU=dict(
 draw='Tirer',
 cards='Cartes',
 cat='Mon chat',
)

# Auswahl auf allen Seiten zum Ziehen: Gruppen mit Ordner, Name und einem Satz dazu. Eine neue Seite braucht hier nur eine Zeile.
CHOICE=dict(
 label='Tirage :',
 change='changer',
 h='Que veux-tu tirer ?',
 groups=(
  ('Pour toi',(
   ('fr/','Carte du jour','Une carte, chaque jour une nouvelle.'),
   ('fr/trois-cartes/','Trois cartes','Passé, présent, avenir.'),
   ('fr/croix-celtique/','Croix celtique','Dix cartes pour une grande question.'),
   ('fr/carte-de-l-annee/','Carte de l’année','Une carte pour toute l’année.'),
  )),
  ('Avec ton chat',(
   ('fr/toi-et-ton-chat/','Toi et ton chat','Qu’est-ce qui vous lie ?'),
   ('fr/deux-chats/','Deux chats','S’entendent-ils bien ?'),
   ('fr/quiz/','Quiz','Quelle carte est ton chat ?'),
  )),
 ),
)

# Legungen. Platz „own“: Karte mit der eigenen Katze. „you“: ohne sie. „cat“ und „second“: Der Platz trägt den Namen der ersten oder zweiten Katze und einen Text über Katzen. „both“: Text über zwei Katzen.
# together: Text unter den Karten nach der Gruppe, die überwiegt (mixed: keine), oder nach der Gruppe der letzten Karte.
SPREAD=dict(
 noscript='Cette page a besoin de JavaScript pour tirer les cartes.',
 turn='{} : retourner la carte',
 more='En savoir plus sur cette carte',
 share='Partager les cartes',
 again='Mélanger à nouveau',
 layouts=(
  dict(
   dir='fr/trois-cartes',
   title='Tirer trois cartes : tirage de tarot avec des chats',
   about='Tire trois cartes de tarot pour le passé, le présent et l’avenir. Gratuit, sans inscription, et avec des chats.',
   h='Tirer trois cartes',
   lead='Retourne les cartes. L’ordre dépend de toi.',
   spots=(
    ('own','Passé','Le chemin jusqu’ici'),
    ('own','Présent','Ce qui compte maintenant'),
    ('own','Avenir','Où cela peut mener'),
   ),
   sum='Les trois ensemble',
   together=dict(
    major='Les arcanes majeurs dominent. Il est question d’un grand thème de ta vie, pas seulement de la journée.',
    staebe='Les Bâtons dominent. L’énergie est là et les idées ne manquent pas. Choisis-en une et commence.',
    kelche='Les Coupes dominent. Les sentiments et les gens qui te sont proches sont au centre.',
    schwerter='Les Épées dominent. Il se passe beaucoup de choses dans ta tête. Une conversation franche t’aidera plus que de ruminer.',
    muenzen='Les Deniers dominent. Il est question du quotidien, du travail et des biens. De petits pas concrets seront les plus utiles.',
    mixed='Trois domaines différents, et aucun ne domine. Commence par la carte qui te parle le plus.',
   ),
  ),
  dict(
   dir='fr/toi-et-ton-chat',
   title='Toi et ton chat : un tirage de tarot pour deux',
   about='Trois cartes de tarot pour toi, ton chat et ce qui vous lie. Gratuit, sans inscription, et avec ton propre chat si tu veux.',
   h='Toi et ton chat',
   lead='Une carte pour toi, une pour ton chat et une pour vous deux.',
   spots=(
    ('you','Toi','Ce que tu apportes. Oui, ici, toi aussi tu es un chat.'),
    ('cat','Ton chat','Ce qui se passe entre ses oreilles'),
    ('own','Vous deux','Ce qui vous lie'),
   ),
   sum='Un conseil pour vous',
   together=dict(
    major='Prenez un moment sans téléphone et sans programme. Assieds-toi par terre et regarde qui s’approche en premier.',
    staebe='Jouez ensemble aujourd’hui. Laisse ton chat attraper sa proie à la fin, sinon toute la chasse n’aura servi à rien.',
    kelche='Cligne lentement des yeux en regardant ton chat. S’il cligne en retour, tout est dit.',
    schwerter='Observe les petits signes : les oreilles, la queue, le regard. Ton chat dit beaucoup de choses, mais rarement à voix haute.',
    muenzen='Même heure, même endroit, même gamelle : les petites habitudes font du bien à ton chat. Peut-être à toi aussi.',
   ),
   vet='Ton chat semble malade ou se comporte de façon très inhabituelle ? Alors aucune carte ne l’aidera, mais un vétérinaire, oui.',
  ),
  dict(
   dir='fr/croix-celtique',
   shape='cross',
   title='Croix celtique : tirage de tarot à dix cartes avec des chats',
   about='Tire la croix celtique en ligne avec dix cartes de tarot. Gratuit, sans inscription, avec une courte explication de chaque position.',
   h='Croix celtique',
   lead='Dix cartes pour une question qui mérite plus de temps. Garde-la en tête pendant que tu les retournes.',
   spots=(
    ('own','Situation','De quoi il s’agit'),
    ('own','Obstacle','Ce qui te freine ou te pousse'),
    ('own','But','Ce que tu souhaites'),
    ('own','Racine','Ce qu’il y a derrière'),
    ('own','Avant','Ce qui touche à sa fin'),
    ('own','Ensuite','Ce qui arrive'),
    ('own','Toi','Où tu en es'),
    ('own','Autres','Ce que les autres apportent'),
    ('own','Espoir','Ce que tu espères ou redoutes'),
    ('own','Issue','Où cela peut mener'),
   ),
   sum='Les dix ensemble',
   together=dict(
    major='Les arcanes majeurs dominent. Ta question touche à quelque chose de plus grand. Prends ton temps.',
    staebe='Les Bâtons dominent. Ta question n’attend pas plus de réflexion, elle attend un début.',
    kelche='Les Coupes dominent. Pour cette question, ce que tu ressens compte plus qu’une liste de pour et de contre.',
    schwerter='Les Épées dominent. Pose ta question à voix haute, de préférence à quelqu’un qui a le droit de te contredire.',
    muenzen='Les Deniers dominent. La réponse se trouve dans le quotidien. Cherche le plus petit pas possible cette semaine.',
    mixed='Aucun groupe ne domine. Commence par « Situation », puis lis « Issue ». Les cartes entre les deux expliquent le chemin.',
   ),
  ),
  dict(
   dir='fr/deux-chats',
   title='Deux chats, un tirage : le tarot pour plusieurs chats',
   about='Trois cartes de tarot pour deux chats : une pour chacun et une pour les deux. Gratuit, sans inscription, avec tes propres chats si tu veux.',
   h='Deux chats',
   lead='Une carte pour chacun, et une pour savoir comment ils s’entendent.',
   spots=(
    ('cat','Premier chat','Ce qui l’occupe'),
    ('second','Deuxième chat','Ce qu’il en dit'),
    ('both','Ensemble','Comment ils s’entendent'),
   ),
   sum='Un conseil pour la maison',
   together=dict(
    major='Accorde aujourd’hui dix minutes à chacun, seul avec toi, sans que l’autre regarde.',
    staebe='Joue avec les deux, mais avec deux cannes à plumes. Comme ça, personne n’attend son tour.',
    kelche='Prends une couverture sur laquelle l’un a dormi et pose-la près de l’autre. Une odeur commune rapproche les chats.',
    schwerter='Les chats se disputent souvent pour un passage. Une deuxième issue aide, par exemple une étagère ou un carton à deux ouvertures.',
    muenzen='Fais le compte : une gamelle et une litière par chat, plus une litière en réserve.',
   ),
   vet='Ils crachent et se pourchassent depuis des jours, ou l’un des deux s’isole complètement ? Alors aucune carte n’aidera, mais un vétérinaire, oui.',
  ),
 ),
)

# Feld zum Teilen auf der Startseite, bei drei Karten und auf jeder Kartenseite
SHARE=dict(
 h='Partager',
 format='Format',
 story='Story',
 post='Publication',
 name='Afficher « {name} » sur l’image et dans le lien',
 image='Partager l’image',
 save='Enregistrer l’image',
 link='Partager le lien',
 on='Partager sur',
)

# Jahreskarte
YEAR=dict(
 dir='fr/carte-de-l-annee',
 title='Tire ta carte de l’année : tarot avec des chats',
 about='Tire ta carte de tarot pour toute l’année. Gratuit, sans inscription, et avec un chat qui a quelque chose à en dire.',
 h='Ta carte de l’année',
 lead='Une carte t’accompagne toute l’année. Dès Noël, tu peux tirer celle de l’année suivante.',
 prompt='Tu ne tires qu’une seule fois. Choisis ta carte.',
 question='Ta question pour l’année',
 hint='Que t’apportera {year} ?',
 link='Tirer ta carte de l’année',
 album='Tirer ta carte pour {year}',
 all='Tes cartes de l’année',
 all_about='Elles ne comptent pas parmi les 78 cartes de ton album.',
 unsaved='Ton navigateur n’autorise pas l’enregistrement, alors retiens bien ta carte.',
 to_album='Voir l’album',
)

# Sammelalbum. Das Programm blendet es ein und trägt den Stand ein.
ALBUM=dict(
 dir='fr/album',
 nav='Album',
 h='Ton album',
 title='Ton album de collection : Tarot des chats',
 lead='C’est ici que vivent les chats que tu as tirés. L’album ne dit pas lesquels manquent encore.',
 blocked='Ton navigateur n’autorise pas l’enregistrement, il n’y a donc pas d’album ici. C’est souvent dû à la navigation privée.',
 noscript='L’album a besoin de JavaScript.',
 empty='Il est encore vide. Ta carte du jour s’y ajoute chaque jour, et aucune ne se répète. Au bout de 78 cartes, il est plein.',
 progress='Cartes réunies',
 start='Tirer la carte du jour',
 praise='Partager ton succès',
 close='Fermer',
 summary='Sauvegarder l’album et le journal',
 about='Ton album et ton journal ne sont conservés que dans ce navigateur. Certains navigateurs les effacent si tu ne viens pas pendant un certain temps. Une sauvegarde permet de tout récupérer ou de tout emporter sur un autre appareil : cartes, notes, cartes de l’année et tes propres chats.',
 private='Elle contient aussi tes notes. Le mieux est donc de ne l’envoyer qu’à toi-même.',
 too_long='Il y en a trop pour un lien, ta sauvegarde se présente donc sous forme de fichier.',
 save='Partager le lien de sauvegarde',
 save_file='Enregistrer dans un fichier',
 load='Charger une sauvegarde',
 paste='Coller le lien de sauvegarde',
 open='Charger le lien',
 open_file='Choisir un fichier',
 yes='Ajouter',
 no='Ne pas ajouter',
 erase='Tout supprimer',
 diary='Journal',
 to_diary='Aller au journal',
 sure='Vraiment supprimer ton album, tes cartes de l’année et tes notes ? Sans sauvegarde, rien ne pourra être récupéré.',
 erase_yes='Supprimer définitivement',
 erase_no='Garder',
)

# Editor für die eigene Katze
EDITOR={
 'dir': 'fr/mon-chat',
 'title': 'Ton chat en carte de tarot : Tarot des chats',
 'h': 'Ton chat dans le tarot',
 'lead': 'Compose ton chat. Il jouera ensuite le rôle principal sur les cartes.',
 'which': 'Quel chat ?',
 'first': 'Premier chat',
 'second': 'Deuxième chat',
 'draw-both': 'Tirer pour les deux chats',
 'noscript': 'Cette page a besoin de JavaScript pour créer ton chat.',
 'preview': 'Aperçu de ton chat',
 'coat': 'Pelage',
 'coats': dict(
  ginger='Roux',
  cream='Crème',
  brown='Brun',
  grey='Gris',
  black='Noir',
  white='Blanc',
 ),
 'pattern': 'Motif',
 'patterns': dict(
  plain='Uni',
  bib='Poitrail blanc',
  tabby='Tigré',
  tabbybib='Tigré et blanc',
  spotted='Tacheté',
  marbled='Marbré',
  patches='Taches',
  calico='Calico',
  tortie='Écaille de tortue',
  mask='Masque sombre',
 ),
 'hair': 'Longueur du poil',
 'hairs': dict(
  short='Court',
  long='Long',
 ),
 'age': 'Âge',
 'ages': dict(
  adult='Adulte',
  kitten='Chaton',
 ),
 'eyes': 'Yeux',
 'eye': dict(
  green='Verts',
  yellow='Jaunes',
  copper='Cuivre',
  blue='Bleus',
  odd='Vairons',
 ),
 'extras': 'Récompenses',
 'extras_about': 'Chaque nouvelle carte du jour te rapproche de la suivante.',
 'from': 'dès {} cartes',
 'extra': dict(
  scarf=('Foulard',7),
  hat=('Chapeau de magicien',30),
  gold=('Dos de carte doré',78),
 ),
 'name': 'Nom',
 'draw': 'Tirer une carte',
 'draw-named': 'Tirer avec {name}',
 'clear': 'Supprimer le chat',
 'cleared': 'Ton chat a été supprimé.',
 'blocked': 'Ton navigateur n’autorise pas l’enregistrement, ton chat ne peut donc pas apparaître sur les cartes.',
 'failed': 'L’aperçu ne se charge pas. Vérifie ta connexion et choisis à nouveau.',
 'hint': 'Ton chat n’est enregistré que dans ce navigateur. Si tu partages une carte, son apparence et son nom figurent dans le lien.',
 'remember': ('Ton chat est décédé ?','Créer une carte du souvenir'),
}

# App auf dem Startbildschirm und tägliche Erinnerung
APP=dict(
 dir='fr/app',
 reminders='rappel',
 short='Tarot Chats',
 title='Le Tarot des chats en app, avec un rappel quotidien',
 about='Comment placer le Tarot des chats sur l’écran d’accueil de ton iPhone, iPad ou appareil Android, avec un rappel quotidien dans ton agenda. Gratuit et sans app store.',
 h='App et rappel',
 lead='Garde ta carte du jour à portée de doigt. Gratuit, sans app store ni inscription.',
 invite='L’utiliser comme app, avec un rappel quotidien',
 setup='Sur l’écran d’accueil',
 install='Installer l’app',
 apple='iPhone et iPad',
 take='Copie d’abord le lien avec ton album et tes notes. L’app a sa propre mémoire et serait vide au départ.',
 take_file='Enregistre d’abord ton album et tes notes dans un fichier. L’app a sa propre mémoire et serait vide au départ.',
 take_button='Copier le lien de l’album',
 add='Ouvre cette page dans Safari et touche « Partager », parfois caché derrière les trois points. Choisis « Sur l’écran d’accueil ». Laisse l’option qui l’ouvre comme app web activée.',
 missing='« Sur l’écran d’accueil » n’apparaît pas ?',
 elsewhere='Si tu as ouvert le lien depuis une autre app, comme WhatsApp ou Instagram, tu es souvent encore dans le navigateur de cette app. Ouvre alors d’abord la page dans Safari : touche la boussole ou saisis l’adresse dans Safari.',
 hidden='Dans Safari, l’option se trouve plus bas dans le menu de partage, parfois seulement après avoir affiché la suite. Si elle n’y est pas non plus, touche tout en bas « Modifier les actions » et ajoute-la.',
 paste='Ouvre la nouvelle icône. Va dans « Album », ouvre « Sauvegarder l’album et le journal » et charges-y le lien ou le fichier.',
 cat='Ton propre chat est aussi du voyage.',
 android='Android',
 menu='Ouvre cette page dans Chrome et touche les trois points en haut à droite.',
 choose='Choisis « Ajouter à l’écran d’accueil », puis « Installer ». Sur les appareils Samsung, tu as le choix entre installer et créer un raccourci. Choisis « Installer », et le Tarot des chats s’ouvrira comme une vraie app.',
 kept='Ton album et ton chat s’y trouvent déjà.',
 inside='Tu es déjà dans l’app. Tu peux quand même configurer un rappel ici.',
 remind='Rappel quotidien',
 why='Une entrée quotidienne dans ton agenda te rappelle ta carte. Tu n’as pas besoin de compte et tu ne recevras aucun e-mail.',
 time='Heure',
 clock='{}',
 remind_button='Ajouter à l’agenda',
 how='Ton appareil demande s’il doit ajouter l’événement. S’il télécharge plutôt un fichier, ouvre-le. Si rien ne se passe dans l’app sur iPhone, ouvre cette page dans Safari. Pour arrêter le rappel, supprime la série d’événements dans ton agenda.',
 event='Tarot des chats : carte du jour',
 note='Ta carte du jour t’attend. Ouvre le Tarot des chats depuis ton écran d’accueil ou dans ton navigateur : {}',
)

# Quiz „Welche Karte ist deine Katze?“, die Wertung steht in tools/quiz.py
QUIZ=dict(
 dir='fr/quiz',
 title='Quelle carte de tarot est ton chat ? Le quiz',
 about='Six petites questions, et tu sauras quelle carte de tarot va le mieux à ton chat. Gratuit, sans inscription.',
 h='Quelle carte est ton chat ?',
 lead='Six questions sur ton chat. Il y répondrait sans doute autrement.',
 noscript='Cette page a besoin de JavaScript pour le quiz.',
 step='Question {} sur {}',
 back='Retour',
 day='Le résultat',
 again='Recommencer',
 yours='Et ton chat ?',
 more='En savoir plus sur cette carte',
 mine='Mon chat est cette carte. Et le tien ?',
 questions=(
  (
   'On sonne à la porte. Que fait ton chat ?',
   ('Il y est avant toi','Il a disparu, sans doute sous le lit','Il observe à bonne distance','Il ne bouge pas'),
  ),
  (
   'Où as-tu le plus de chances de le trouver ?',
   (
    'Tout en haut, sur une armoire par exemple',
    'Sur toi ou juste à côté',
    'Dans un carton ou une cachette',
    'Là où il y a du soleil',
   ),
  ),
  (
   'La gamelle est vide. Et maintenant ?',
   (
    'Il appelle jusqu’à ce que tu viennes',
    'Il s’assoit devant et te fixe',
    'Il règle le problème lui-même',
    'Il attend, tu finiras par le remarquer',
   ),
  ),
  (
   'Il est trois heures du matin. Que fait-il ?',
   ('Il galope dans l’appartement','Il dort dans ton lit','Il regarde dehors, assis à la fenêtre','Il fait sa ronde dans toutes les pièces'),
  ),
  (
   'Tu rapportes un nouveau jouet.',
   ('Il se jette dessus','Il prend l’emballage','Il l’observe d’abord un moment','Il regarde le jouet, puis toi'),
  ),
  (
   'Que dit le plus souvent son regard ?',
   ('« Et si je fais tomber ça ? »','« C’est bien que tu sois là. »','« Je sais quelque chose que tu ignores. »','« Tout ceci m’appartient. »'),
  ),
 ),
 results={
  '00-narr': 'Ton chat saute d’abord et regarde ensuite où il va atterrir. En général, ça marche, et sinon, c’était voulu.',
  '01-magier': 'Pour ton chat, une porte fermée n’est qu’une proposition. Tu ne sauras jamais comment il a atteint les friandises.',
  '02-hohepriesterin': 'Ton chat voit tout et ne dit rien. Parfois, il regarde juste derrière toi, et tu te retournes par précaution.',
  '03-herrscherin': 'Ton chat aime ce qui est chaud, doux et abondant. Le meilleur coussin est à lui, et n’a jamais été à toi.',
  '04-herrscher': 'Ton chat a des règles, et tu les respectes. De là-haut, il surveille tout, toi y compris.',
  '05-hierophant': 'Avec ton chat, chaque chose suit son ordre. Un repas servi cinq minutes trop tard est une atteinte à la tradition.',
  '06-liebende': 'Ton chat a fait son choix : c’est toi. Fini les moments de solitude aux toilettes.',
  '07-wagen': 'Ton chat a toujours un but et rarement des freins. Ce qui se trouve sur son chemin est dépassé ou renversé.',
  '08-kraft': 'Ton chat est doux et obtient quand même tout ce qu’il veut. Un lent clignement des yeux lui suffit.',
  '09-eremit': 'Ton chat aime être seul, de préférence près de toi. Les invités ont le droit de le regarder, mais pas de lui parler.',
  '10-rad': 'Avec ton chat, on ne sait jamais ce qui vient ensuite. Le plat préféré d’hier est une insulte aujourd’hui.',
  '11-gerechtigkeit': 'Ton chat retient qui lui doit encore quelque chose. Une friandise de moins, et tu en entendras parler.',
  '12-gehaengter': 'Ton chat se couche dans des positions qui pourraient t’inquiéter. Il va bien, il aime simplement voir le monde à l’envers.',
  '14-maessigkeit': 'Ton chat est le calme incarné. Quand il se couche à côté de toi, ta journée ralentit elle aussi.',
  '15-teufel': 'Ton chat sait parfaitement que c’est interdit. Il te regarde même en le faisant.',
  '16-turm': 'Là où ton chat est passé, plus rien n’est à sa place. Tu n’achètes plus que des verres en plastique.',
  '17-stern': 'Ton chat rend une mauvaise journée meilleure. Pour cela, il lui suffit d’être là et de ronronner.',
  '18-mond': 'La nuit, ton chat devient quelqu’un d’autre. Mieux vaut ne pas savoir ce qu’il voit dans ce coin sombre.',
  '19-sonne': 'Ton chat est de bonne humeur et la partage avec tout le monde. Personne ne lui reste étranger bien longtemps.',
  '20-gericht': 'Ton chat appelle, et tu te lèves. La grasse matinée du week-end a été supprimée depuis longtemps.',
  '21-welt': 'Ton chat a tout ce qu’il lui faut, et il le sait. Tu as le droit d’habiter chez lui.',
 },
)

# Erinnerungskarte
MEMORIAL=dict(
 dir='fr/souvenir',
 title='Créer une carte du souvenir pour ton chat',
 about='Crée une carte en souvenir de ton chat, avec son pelage, son nom et quelques mots. Gratuit, sans inscription.',
 h='Carte du souvenir',
 lead='Pour un chat qui n’est plus là.',
 noscript='Cette page a besoin de JavaScript pour créer la carte.',
 name='Nom',
 years='Années',
 years_hint='si tu le souhaites, par exemple 2011 – 2026',
 words='Quelques mots',
 own='Tes propres mots',
 own_label='Tes propres mots',
 lines=('Merci pour chaque jour avec toi.','Ta place à la fenêtre reste la tienne.','Tu nous manques.','Dors bien.'),
 heading='En souvenir',
 alt='Carte du souvenir',
 share='Partager l’image',
 save='Enregistrer l’image',
 file='carte-du-souvenir',
 failed='L’image n’a pas pu être créée. Vérifie ta connexion et choisis à nouveau.',
 unshared='Le partage n’a pas fonctionné. Enregistre l’image et partage-la depuis là.',
 hint='Rien de tout cela n’est enregistré ni transmis. Enregistre l’image avant de quitter la page.',
 help='Si le chagrin est trop lourd en ce moment : SOS Amitié t’écoute de façon anonyme, jour et nuit, au <a href="tel:+33972394050">09 72 39 40 50</a> (France).',
)

# Fehlerseite für Adressen, die es nicht gibt
MISSING=dict(
 h='Cette carte manque au jeu',
 text='Cette page n’existe pas ou a changé d’adresse. Tire simplement une autre carte.',
)

# Hinweis unter der alten Adresse (tools/old_address.py)
MOVE=dict(
 h='Le Tarot des chats a déménagé',
 text='Tu le trouves maintenant sur felinopia.com.',
 open='Continuer vers felinopia.com',
)

# Texte, die erst im Browser erscheinen, nach Skript geordnet
LABELS=dict(
 album=dict(
  collected='{n} sur {total} réunies',
  since='Commencé le {date}.',
  full='Tu as réussi ! Les {total} chats sont tous arrivés chez toi. Ta prochaine carte du jour ouvrira un nouvel album, et celui-ci restera enregistré.',
  finished='Albums complets : {n}',
  on='réunie le {date}',
  praise='J’ai réussi : les {total} chats sont dans mon album du Tarot des chats !',
  title='Mon album du Tarot des chats',
 ),
 backup={
  'heading': 'Mon journal du Tarot des chats',
  'yearCard': 'Carte pour {year} : {name}',
 },
 diary={
  'cards': ('Une carte','{n} cartes'),
  'most': '{cards}, le plus souvent {group} : {times} fois.',
  'mixed': '{cards}.',
  'add': 'Écrire une note',
  'change': 'Modifier la note',
  'done': 'Terminé',
  'noteFor': 'Note du {date}',
 },
 draw=dict(
  open='« ',
  close=' »',
  mute='Couper le miaulement',
  unmute='Activer le miaulement',
  quiet='Tu n’entends rien ? Monte le son de ton appareil.',
 ),
 home={
  'day': 'Carte du jour, {date}',
  'noted': 'Enregistré, uniquement sur cet appareil.',
  'unnoted': 'Ton navigateur n’a pas pu enregistrer la note.',
  'free': 'Tirer librement',
  'shuffle': 'Mélanger à nouveau',
  'mine': 'Tirer ta propre carte du jour',
  'pickDay': 'Choisis ta carte du jour.',
  'pickFree': 'Tire autant de cartes que tu veux.',
  'newCard': 'Nouvelle dans ton album : {n} sur {total}.',
  'oldCard': 'Dans ton album : {n} sur {total}.',
  'allCards': 'Tu as réussi ! Les {total} chats sont dans ton album.',
 },
 occasions=dict(
  newyear='Bonne année ! Le chat n’a pris aucune résolution. Tout lui convient très bien.',
  catday='C’est la Journée internationale du chat. Le chat demande ce qu’étaient tous les autres jours.',
  halloween='C’est Halloween. Aujourd’hui, le chat croise ton chemin exprès.',
  fullmoon=(
   'C’est la pleine lune. Le chat a des projets pour trois heures du matin.',
   'C’est la pleine lune. Le chat affirme que c’est lui qui l’a accrochée.',
   'C’est la pleine lune. Le chat dormira quand tu te lèveras.',
  ),
 ),
 page={
  'toDark': 'Mode sombre',
  'toLight': 'Mode clair',
  'named': '{name} : {card}',
  'copied': 'Lien copié',
  'link': 'Lien vers la carte',
 },
 own={
  'starring': '{name} joue le rôle principal',
  'unnamed': 'Ton chat',
  'joining': '{name} est aussi de la partie',
  'second': 'Ton deuxième chat',
  'place': 'Tu le verras à sa place dans ce tirage.',
  'note': 'Tu le verras sur chaque carte que tu tires.',
  'change': 'Modifier le chat',
 },
 rewards=dict(
  names=dict(
   scarf=('un foulard pour ton chat','un foulard pour ton chat'),
   hat=('un chapeau de magicien pour ton chat','un chapeau de magicien pour ton chat'),
   gold=('le dos de carte doré','le dos de carte doré'),
  ),
  unlocked='Débloqué : {what}.',
  left=('Encore une carte avant la récompense : {what}.','Encore {n} cartes avant la récompense : {what}.'),
 ),
 safe={
  'cards': ('une carte','{n} cartes'),
  'notes': ('une note','{n} notes'),
  'years': ('une carte de l’année','{n} cartes de l’année'),
  'cats': ('ton propre chat','{n} chats à toi'),
  'ask': 'Cette sauvegarde t’apporte {what}. Veux-tu l’ajouter à cet appareil ? Tout ce que tu as déjà ici sera conservé.',
  'brokenLink': 'Le lien est incomplet. Copie le lien entier et réessaie.',
  'brokenFile': 'Ce fichier est illisible. Utilise le fichier entier, tel que tu l’as enregistré.',
  'nothing': 'Tout ce que contient cette sauvegarde est déjà ici.',
  'added': 'Ajouté : {what}.',
  'blocked': 'Ton navigateur n’autorise pas l’enregistrement.',
  'erased': 'Ton album, tes cartes de l’année et tes notes ont été supprimés.',
  'title': 'Mon album du Tarot des chats',
  'link': 'Lien de sauvegarde',
 },
 share=dict(
  failed='Le partage n’a pas fonctionné. Enregistre l’image et partage-la depuis là.',
  unmade='L’image n’a pas pu être créée. Le lien fonctionne quand même.',
  holding='Sur un téléphone, tu peux aussi appuyer longuement sur l’image pour l’enregistrer.',
 ),
 year=dict(
  title='Ta carte pour {year}',
  mine='Ma carte pour {year} : {quote}',
 ),
 picture=dict(
  site='Tarot des chats',
 ),
)

# Taros Tagebuch
DIARY=dict(
 dir='fr/journal-de-taro',
 h='Le journal de Taro',
 title='Le journal de Taro : la vie d’un chat en BD',
 about='Chaque jour, le chat Taro raconte ce qui lui est arrivé. De petites histoires drôles avec une BD et une carte de tarot.',
 lead='Je suis Taro. Chaque jour, j’écris ce qui se passe ici. Il faut bien que quelqu’un le fasse.',
 read='Lire la page du jour',
 card='La carte de Mamie aujourd’hui :',
 nav='Autres pages du journal',
 all='Toutes les pages',
 months='janvier février mars avril mai juin juillet août septembre octobre novembre décembre'.split(),
 weekdays='lundi mardi mercredi jeudi vendredi samedi dimanche'.split(),
 date='{day} {month} {year}',
 full='{weekday} {date}',
 first='1er',
)
