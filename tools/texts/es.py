"""Alle Texte der Seiten auf Spanisch. Kartentexte stehen in data/cards/es.tsv, Rechtstexte in data/legal/es/."""

# Sprache: Kürzel, Name, Ordner der Startseite und der Rechtstexte
LANGUAGE=dict(
 tag='es',
 locale='es_ES',
 name='Español',
 home='es/',
 legal=('es/aviso-legal','es/privacidad'),
 country='Alemania',
)

# Gemeinsames und Kartenübersicht
T=dict(
 dir='es/cartas',
 site='Tarot de gatos',
 imprint='Aviso legal',
 privacy='Privacidad',
 language='Idioma',
 title='Significado de las cartas del tarot: las 78 cartas | Tarot de gatos',
 about='Las 78 cartas del tarot de un vistazo: arcanos mayores, Bastos, Copas, Espadas y Oros. Cada una con su imagen, su significado y la frase del gato.',
 h='Todas las cartas',
 lead='78 gatos, cada uno con su propia opinión. Toca uno para oír lo que dice.',
 draw='Sacar carta',
 menu='Menú principal',
 foot='Solo para entretenerse. El gato no asume ninguna responsabilidad.',
 treat='Regálale una golosina al gato en Ko-fi',
 groups=(
  ('Arcanos mayores','Los grandes temas de la vida.'),
  ('Bastos','Impulso, ideas y carreras nocturnas. El basto es una caña de plumas.'),
  ('Copas','Sentimientos, cercanía y cuencos de leche bien llenos.'),
  ('Espadas','Pensamientos, discusiones y palabras claras.'),
  ('Oros','Vida diaria, trabajo y posesiones. Sobre todo posesiones.'),
 ),
)

# Startseite
HOME=dict(
 title='Tarot de gatos: saca gratis tu carta del día',
 about='Saca gratis tu carta del tarot del día y descubre lo que opina el gato. 78 cartas con imagen y significado, sin registro.',
 h='Tarot de gatos',
 lead='Cada día te espera un mensaje nuevo. El gato tiene su opinión al respecto.',
 intro=(
  '¿Qué es el Tarot de gatos?',
  (
   'El Tarot de gatos es un tarot gratuito con gatos. En las 78 cartas de los arcanos mayores y menores, un gato es el protagonista. Cada una tiene su significado, una pregunta para ti y una frase del gato.',
   'Puedes sacar tu carta del día sin registrarte. El <a href="{cards}">significado de todas las cartas del tarot</a> está siempre a mano. Para las grandes preguntas hay <a href="{three}">tres cartas para el pasado, el presente y el futuro</a>.',
  ),
 ),
 noscript='Esta página necesita JavaScript para sacar cartas.',
 deck='Cuatro cartas boca abajo',
 turn='Dar la vuelta a la carta {}',
 today='Volver a la carta del día',
 share='Compartir carta',
 again='Barajar otra vez',
 asleep='El gato ya duerme. Mañana tendrá una opinión nueva.',
 album='Ver el álbum',
 detail='Significado',
 question='Una pregunta para ti',
 note='Tu nota',
 reward='Ver',
)

# Seite einer einzelnen Karte
CARD=dict(
 title='{}: significado de la carta del tarot',
 about='{} en el tarot: {} Con imagen, significado y comentario del gato.',
 detail='Significado',
 topics=('En el amor','En el trabajo','¿Sí o no?'),
 question='Una pregunta para ti',
 major='Arcanos mayores, carta {}',
 minor='Arcanos menores, {}',
 share='Compartir carta',
 own=('Tu gato en las cartas','Elige su pelaje, su patrón, su edad, sus ojos y su nombre. Después será el protagonista.','Crear tu gato'),
 second=('¿Y el segundo gato?','Créalo también y ocupará su sitio aquí.','Crear el segundo gato'),
 all='Todas las cartas',
 nav='Más cartas',
 alt='Carta del tarot {}',
)

# Hauptmenü. Die Namen von Tagebuch und Album stehen bei DIARY und ALBUM.
MENU=dict(
 draw='Sacar',
 cards='Cartas',
 cat='Mi gato',
)

# Auswahl auf allen Seiten zum Ziehen: Gruppen mit Ordner, Name und einem Satz dazu. Eine neue Seite braucht hier nur eine Zeile.
CHOICE=dict(
 label='Tirada:',
 change='cambiar',
 h='¿Qué quieres sacar?',
 groups=(
  ('Para ti',(
   ('es/','Carta del día','Una carta nueva cada día.'),
   ('es/tres-cartas/','Tres cartas','Pasado, presente, futuro.'),
   ('es/cruz-celta/','Cruz celta','Diez cartas para una gran pregunta.'),
   ('es/carta-del-ano/','Carta del año','Una carta para todo el año.'),
  )),
  ('Con tu gato',(
   ('es/tu-y-tu-gato/','Tú y tu gato','¿Qué os une?'),
   ('es/dos-gatos/','Dos gatos','¿Cómo se llevan?'),
   ('es/quiz/','Quiz','¿Qué carta es tu gato?'),
  )),
 ),
)

# Legungen. Platz „own“: Karte mit der eigenen Katze. „you“: ohne sie. „cat“ und „second“: Der Platz trägt den Namen der ersten oder zweiten Katze und einen Text über Katzen. „both“: Text über zwei Katzen.
# together: Text unter den Karten nach der Gruppe, die überwiegt (mixed: keine), oder nach der Gruppe der letzten Karte.
SPREAD=dict(
 noscript='Esta página necesita JavaScript para sacar cartas.',
 turn='{}: dar la vuelta a la carta',
 more='Más sobre esta carta',
 share='Compartir cartas',
 again='Barajar otra vez',
 layouts=(
  dict(
   dir='es/tres-cartas',
   title='Sacar tres cartas: tirada de tarot con gatos',
   about='Saca tres cartas del tarot para el pasado, el presente y el futuro. Gratis, sin registro y con gatos.',
   h='Sacar tres cartas',
   lead='Dales la vuelta a las cartas. El orden lo decides tú.',
   spots=(
    ('own','Pasado','Lo que te ha traído hasta aquí'),
    ('own','Presente','Lo que importa ahora'),
    ('own','Futuro','Adónde puede llevar'),
   ),
   sum='Las tres juntas',
   together=dict(
    major='Predominan los arcanos mayores. Se trata de un tema más grande de tu vida, no solo de hoy.',
    staebe='Predominan los Bastos. Hay mucha energía y no faltan ideas. Elige una y empieza.',
    kelche='Predominan las Copas. Los sentimientos y la gente cercana están en el centro.',
    schwerter='Predominan las Espadas. Te pasan muchas cosas por la cabeza. Una conversación abierta ayudará más que seguir dándole vueltas.',
    muenzen='Predominan los Oros. Se trata de la vida diaria, el trabajo y lo que tienes. Lo que más ayuda son pasos pequeños y prácticos.',
    mixed='Tres ámbitos distintos, y ninguno predomina. Empieza por la carta que más te diga.',
   ),
  ),
  dict(
   dir='es/tu-y-tu-gato',
   title='Tú y tu gato: una tirada de tarot para dos',
   about='Tres cartas del tarot para ti, para tu gato y para lo que os une. Gratis, sin registro y, si quieres, con tu propio gato.',
   h='Tú y tu gato',
   lead='Una carta para ti, una para tu gato y una para los dos.',
   spots=(
    ('you','Tú','Lo que aportas. Sí, aquí tú también eres un gato.'),
    ('cat','Tu gato','Lo que pasa entre sus orejas'),
    ('own','Los dos','Lo que os une'),
   ),
   sum='Un consejo para los dos',
   together=dict(
    major='Tomaos un momento sin móvil y sin planes. Siéntate en el suelo y mira quién se acerca primero.',
    staebe='Jugad hoy en compañía. Deja que al final tu gato atrape la presa, o la caza no habrá servido de nada.',
    kelche='Parpadea despacio mirando a tu gato. Si te devuelve el parpadeo, está todo dicho.',
    schwerter='Fíjate en las señales pequeñas: las orejas, la cola, la mirada. Tu gato dice mucho, solo que rara vez en voz alta.',
    muenzen='La misma hora, el mismo sitio, el mismo cuenco: las pequeñas costumbres le sientan bien a tu gato. Quizá también a ti.',
   ),
   vet='¿Tu gato parece enfermo o se comporta de una forma muy distinta a la habitual? Entonces no ayuda ninguna carta, pero sí una clínica veterinaria.',
  ),
  dict(
   dir='es/cruz-celta',
   shape='cross',
   title='Cruz celta: tirada de tarot de diez cartas con gatos',
   about='Haz la cruz celta en línea con diez cartas del tarot. Gratis, sin registro y con una breve explicación de cada posición.',
   h='Cruz celta',
   lead='Diez cartas para una pregunta que merece más tiempo. Piensa en ella mientras les das la vuelta.',
   spots=(
    ('own','Ahora','De qué se trata'),
    ('own','Obstáculo','Lo que te frena o te empuja'),
    ('own','Meta','Lo que deseas'),
    ('own','Raíz','Lo que hay detrás'),
    ('own','Antes','Lo que está terminando'),
    ('own','Después','Lo que viene ahora'),
    ('own','Tú','Dónde estás'),
    ('own','Otros','Lo que aportan los demás'),
    ('own','Deseo','Lo que esperas o temes'),
    ('own','Resultado','Adónde puede llevar'),
   ),
   sum='Las diez juntas',
   together=dict(
    major='Predominan los arcanos mayores. Tu pregunta toca algo más grande. Tómate tu tiempo.',
    staebe='Predominan los Bastos. Tu pregunta no espera más reflexión, sino un comienzo.',
    kelche='Predominan las Copas. En esta pregunta cuenta más lo que sientes que una lista de pros y contras.',
    schwerter='Predominan las Espadas. Di tu pregunta en voz alta, a ser posible a alguien que pueda llevarte la contraria.',
    muenzen='Predominan los Oros. La respuesta está en la vida diaria. Busca el paso más pequeño que puedas dar esta semana.',
    mixed='No predomina ningún grupo. Empieza por «Ahora» y lee después «Resultado». Las cartas del medio explican el camino.',
   ),
  ),
  dict(
   dir='es/dos-gatos',
   title='Dos gatos, una tirada: tarot para hogares con varios gatos',
   about='Tres cartas del tarot para dos gatos: una para cada uno y una para la pareja. Gratis, sin registro y, si quieres, con tus propios gatos.',
   h='Dos gatos',
   lead='Una carta para cada uno y otra para saber cómo se llevan.',
   spots=(
    ('cat','Primer gato','Lo que le ronda la cabeza'),
    ('second','Segundo gato','Lo que opina de eso'),
    ('both','Los dos','Cómo se llevan'),
   ),
   sum='Un consejo para tu casa',
   together=dict(
    major='Dedícale hoy a cada uno diez minutos a solas contigo, sin que el otro mire.',
    staebe='Juega con los dos, pero con dos cañas de plumas. Así nadie tiene que esperar su turno.',
    kelche='Coge una manta en la que haya dormido uno y ponla junto al otro. Un olor compartido hace que los gatos se sientan más cercanos.',
    schwerter='Los gatos se pelean a menudo por el paso. Ayuda una segunda salida, por ejemplo un estante o una caja con dos aberturas.',
    muenzen='Haz recuento: un cuenco y un arenero por gato, y un arenero más de reserva.',
   ),
   vet='¿Llevan días bufándose y persiguiéndose, o uno de los dos se ha aislado por completo? Entonces no ayuda ninguna carta, pero sí una clínica veterinaria.',
  ),
 ),
)

# Feld zum Teilen auf der Startseite, bei drei Karten und auf jeder Kartenseite
SHARE=dict(
 h='Compartir',
 format='Formato',
 story='Historia',
 post='Publicación',
 name='Mostrar «{name}» en la imagen y en el enlace',
 image='Compartir imagen',
 save='Guardar imagen',
 link='Compartir enlace',
 on='Compartir en',
)

# Jahreskarte
YEAR=dict(
 dir='es/carta-del-ano',
 title='Saca tu carta del año: tarot con gatos',
 about='Saca tu carta del tarot para todo el año. Gratis, sin registro y con un gato que tiene algo que decir.',
 h='Tu carta del año',
 lead='Una carta te acompaña todo el año. A partir de Navidad puedes sacar la del año siguiente.',
 prompt='Solo se saca una vez. Elige tu carta.',
 question='Tu pregunta para el año',
 hint='¿Qué te traerá {year}?',
 link='Sacar tu carta del año',
 album='Sacar tu carta para {year}',
 all='Tus cartas del año',
 all_about='No cuentan entre las 78 cartas de tu álbum.',
 unsaved='Tu navegador no permite guardar datos, así que recuerda bien tu carta.',
 to_album='Ver el álbum',
)

# Sammelalbum. Das Programm blendet es ein und trägt den Stand ein.
ALBUM=dict(
 dir='es/album',
 nav='Álbum',
 h='Tu álbum',
 title='Tu álbum de colección: Tarot de gatos',
 lead='Aquí viven los gatos que has sacado. El álbum no revela cuáles faltan todavía.',
 blocked='Tu navegador no permite guardar datos, por eso aquí no hay álbum. Suele deberse a la navegación privada.',
 noscript='El álbum necesita JavaScript.',
 empty='Todavía está vacío. Tu carta del día se añade cada día y ninguna se repite. Después de 78 cartas estará lleno.',
 progress='Cartas reunidas',
 start='Sacar la carta del día',
 praise='Compartir tu logro',
 close='Cerrar',
 summary='Guardar una copia del álbum y del diario',
 about='Tu álbum y tu diario solo se guardan en este navegador. Algunos navegadores los borran si pasas un tiempo sin venir. Con una copia puedes recuperarlo todo o llevarlo a otro dispositivo: cartas, notas, cartas del año y tus propios gatos.',
 private='También contiene tus notas, así que lo mejor es que te la envíes solo a ti.',
 too_long='Ya es demasiado para un enlace, así que tu copia va en un archivo.',
 save='Compartir enlace de la copia',
 save_file='Guardar en un archivo',
 load='Cargar una copia',
 paste='Pegar el enlace de la copia',
 open='Cargar enlace',
 open_file='Elegir archivo',
 yes='Añadir',
 no='No añadir',
 erase='Borrarlo todo',
 diary='Diario',
 to_diary='Ir al diario',
 sure='¿Seguro que quieres borrar el álbum, las cartas del año y las notas? Sin una copia no se podrá recuperar nada.',
 erase_yes='Borrar para siempre',
 erase_no='Conservar',
)

# Editor für die eigene Katze
EDITOR={
 'dir': 'es/mi-gato',
 'title': 'Tu gato como carta del tarot: Tarot de gatos',
 'h': 'Tu gato en el tarot',
 'lead': 'Diseña a tu gato. Después será el protagonista de las cartas.',
 'which': '¿Qué gato?',
 'first': 'Primer gato',
 'second': 'Segundo gato',
 'draw-both': 'Sacar cartas para los dos',
 'noscript': 'Esta página necesita JavaScript para crear tu gato.',
 'preview': 'Vista previa de tu gato',
 'coat': 'Pelaje',
 'coats': dict(
  ginger='Naranja',
  cream='Crema',
  brown='Marrón',
  grey='Gris',
  black='Negro',
  white='Blanco',
 ),
 'pattern': 'Patrón',
 'patterns': dict(
  plain='Liso',
  bib='Pecho blanco',
  tabby='Atigrado',
  tabbybib='Atigrado y blanco',
  spotted='Moteado',
  marbled='Jaspeado',
  patches='Manchas',
  calico='Tricolor',
  tortie='Carey',
  mask='Cara oscura',
 ),
 'hair': 'Largo del pelo',
 'hairs': dict(
  short='Corto',
  long='Largo',
 ),
 'age': 'Edad',
 'ages': dict(
  adult='Adulto',
  kitten='Cachorro',
 ),
 'eyes': 'Ojos',
 'eye': dict(
  green='Verdes',
  yellow='Amarillos',
  copper='Cobre',
  blue='Azules',
  odd='De dos colores',
 ),
 'extras': 'Recompensas',
 'extras_about': 'Cada nueva carta del día te acerca a la siguiente.',
 'from': 'desde {} cartas',
 'extra': dict(
  scarf=('Pañuelo',7),
  hat=('Sombrero de mago',30),
  gold=('Reverso dorado',78),
 ),
 'name': 'Nombre',
 'draw': 'Sacar carta',
 'draw-named': 'Sacar carta con {name}',
 'clear': 'Borrar gato',
 'cleared': 'Tu gato se ha borrado.',
 'blocked': 'Tu navegador no permite guardar datos, así que tu gato no puede aparecer en las cartas.',
 'failed': 'La vista previa no se carga. Comprueba tu conexión y vuelve a elegir.',
 'hint': 'Tu gato solo se guarda en este navegador. Si compartes una carta, su aspecto y su nombre van en el enlace.',
 'remember': ('¿Tu gato ha fallecido?','Crear una tarjeta de recuerdo'),
}

# App auf dem Startbildschirm und tägliche Erinnerung
APP=dict(
 dir='es/app',
 reminders='recordatorio',
 short='Tarot Gatos',
 title='Tarot de gatos como app, con recordatorio diario',
 about='Cómo poner el Tarot de gatos en la pantalla de inicio de tu iPhone, iPad o dispositivo Android, con un recordatorio diario en el calendario. Gratis y sin tienda de apps.',
 h='App y recordatorio',
 lead='Ten tu carta del día a un solo toque. Gratis, sin tienda de apps y sin registro.',
 invite='Usarlo como app, con recordatorio diario',
 setup='En la pantalla de inicio',
 install='Instalar app',
 apple='iPhone y iPad',
 take='Copia primero el enlace con tu álbum y tus notas. La app tiene su propia memoria y, si no, empezaría vacía.',
 take_file='Guarda primero tu álbum y tus notas en un archivo. La app tiene su propia memoria y, si no, empezaría vacía.',
 take_button='Copiar enlace del álbum',
 add='Abre esta página en Safari y toca «Compartir», que a veces está detrás de los tres puntos. Elige «Añadir a pantalla de inicio» o «Agregar a Inicio». Deja activada la opción de abrirla como app web.',
 missing='¿No aparece esa opción?',
 elsewhere='Si has abierto el enlace desde otra app, como WhatsApp o Instagram, a menudo sigues dentro del navegador de esa app. Abre entonces primero la página en Safari: toca la brújula o escribe la dirección en Safari.',
 hidden='En Safari, la opción está más abajo en el menú de compartir, a veces solo después de desplegarlo del todo. Si tampoco está ahí, toca «Editar acciones» al final del todo y añádela.',
 paste='Abre el icono nuevo. Ve a «Álbum», abre «Guardar una copia del álbum y del diario» y carga allí el enlace o el archivo.',
 cat='Así también te llevas a tu propio gato.',
 android='Android',
 menu='Abre esta página en Chrome y toca los tres puntos de arriba a la derecha.',
 choose='Elige la opción de añadir a la pantalla de inicio y después «Instalar». En los dispositivos Samsung puedes elegir entre instalar y crear un acceso directo. Elige «Instalar» y el Tarot de gatos se abrirá como una app propia.',
 kept='Tu álbum y tu gato ya estarán allí.',
 inside='Ya estás en la app. Aun así, aquí puedes configurar un recordatorio.',
 remind='Recordatorio diario',
 why='Una entrada diaria en tu calendario te recuerda tu carta. No necesitas ninguna cuenta ni recibirás correos.',
 time='Hora',
 clock='{}',
 remind_button='Añadir al calendario',
 how='Tu dispositivo te pregunta si quieres añadir el evento. Si en su lugar descarga un archivo, ábrelo. Si en la app del iPhone no pasa nada, abre esta página en Safari. Para cancelar el recordatorio, borra la serie de eventos de tu calendario.',
 event='Tarot de gatos: carta del día',
 note='Tu carta del día te espera. Abre el Tarot de gatos desde la pantalla de inicio o en tu navegador: {}',
)

# Quiz „Welche Karte ist deine Katze?“, die Wertung steht in tools/quiz.py
QUIZ=dict(
 dir='es/quiz',
 title='¿Qué carta del tarot es tu gato? El quiz',
 about='Seis preguntas cortas y sabrás qué carta del tarot le va a tu gato. Gratis y sin registro.',
 h='¿Qué carta es tu gato?',
 lead='Seis preguntas sobre tu gato. Seguramente él las respondería de otra manera.',
 noscript='Esta página necesita JavaScript para el quiz.',
 step='Pregunta {} de {}',
 back='Atrás',
 day='El resultado',
 again='Empezar de nuevo',
 yours='¿Y tu gato?',
 more='Más sobre esta carta',
 mine='Mi gato es esta carta. ¿Y el tuyo?',
 questions=(
  (
   'Llaman al timbre. ¿Qué hace tu gato?',
   ('Llega a la puerta antes que tú','Ha desaparecido, seguramente bajo la cama','Observa desde una distancia segura','Se queda donde está'),
  ),
  (
   '¿Dónde es más fácil encontrarlo?',
   (
    'En lo más alto, por ejemplo encima de un armario',
    'Encima de ti o justo a tu lado',
    'En una caja o en un escondite',
    'Donde dé el sol',
   ),
  ),
  (
   'El cuenco está vacío. ¿Y ahora qué?',
   (
    'Llama hasta que llegas',
    'Se sienta delante y te mira fijamente',
    'Se encarga él mismo del asunto',
    'Espera, ya te darás cuenta',
   ),
  ),
  (
   'Son las tres de la madrugada. ¿Qué está haciendo?',
   ('Galopar por la casa','Dormir en tu cama','Mirar afuera desde la ventana','Hacer la ronda por todas las habitaciones'),
  ),
  (
   'Traes a casa un juguete nuevo.',
   ('Se lanza a por él enseguida','Se queda con el envoltorio','Primero lo observa un rato','Mira el juguete y luego a ti'),
  ),
  (
   '¿Qué suele decir su mirada?',
   ('«¿Qué pasa si tiro esto?»','«Qué bien que estés aquí.»','«Sé algo que tú no sabes.»','«Todo esto es mío.»'),
  ),
 ),
 results={
  '00-narr': 'Tu gato primero salta y luego mira dónde va a caer. Casi siempre sale bien, y si no, era a propósito.',
  '01-magier': 'Para tu gato, una puerta cerrada es solo una sugerencia. Nunca sabrás cómo llegó hasta los premios.',
  '02-hohepriesterin': 'Tu gato lo ve todo y no cuenta nada. A veces mira justo detrás de ti, y tú te giras por si acaso.',
  '03-herrscherin': 'A tu gato le gusta todo calentito, blando y abundante. El mejor cojín es suyo y nunca fue tuyo.',
  '04-herrscher': 'Tu gato tiene normas y tú las cumples. Desde arriba lo vigila todo, también a ti.',
  '05-hierophant': 'Con tu gato, todo tiene su orden. Cenar cinco minutos tarde se considera romper con la tradición.',
  '06-liebende': 'Tu gato te ha elegido. Nunca más irás al baño sin compañía.',
  '07-wagen': 'Tu gato siempre tiene un objetivo y rara vez frenos. Lo que está en su camino lo adelanta o lo tira.',
  '08-kraft': 'Tu gato es dulce y aun así consigue todo lo que quiere. Le basta con un parpadeo lento.',
  '09-eremit': 'A tu gato le gusta estar solo, a ser posible cerca de ti. Las visitas pueden mirarlo, pero no hablarle.',
  '10-rad': 'Con tu gato nunca se sabe qué viene después. La comida favorita de ayer hoy es una ofensa.',
  '11-gerechtigkeit': 'Tu gato recuerda quién le debe algo todavía. Un premio de menos y te vas a enterar.',
  '12-gehaengter': 'Tu gato se tumba de maneras que podrían preocuparte. Está bien, solo le gusta ver el mundo del revés.',
  '14-maessigkeit': 'Tu gato es la calma en persona. Cuando se tumba a tu lado, tu día también va más despacio.',
  '15-teufel': 'Tu gato sabe perfectamente que eso está prohibido. Hasta te mira mientras lo hace.',
  '16-turm': 'Por donde ha pasado tu gato, nada está donde estaba. Tú ya solo compras vasos de plástico.',
  '17-stern': 'Tu gato convierte un mal día en uno mejor. Para eso le basta con estar ahí y ronronear.',
  '18-mond': 'Por la noche, tu gato se transforma en otro. Mejor no saber qué ve en ese rincón oscuro.',
  '19-sonne': 'Tu gato está de buen humor y lo reparte entre todos. Para él, nadie es un extraño mucho tiempo.',
  '20-gericht': 'Tu gato llama y tú te levantas. Dormir hasta tarde el fin de semana se descartó hace mucho.',
  '21-welt': 'Tu gato tiene todo lo que necesita, y lo sabe. Tú puedes vivir en su casa.',
 },
)

# Erinnerungskarte
MEMORIAL=dict(
 dir='es/recuerdo',
 title='Crear una tarjeta de recuerdo para tu gato',
 about='Crea una tarjeta en recuerdo de tu gato, con su pelaje, su nombre y unas palabras. Gratis y sin registro.',
 h='Tarjeta de recuerdo',
 lead='Para un gato que ya no está.',
 noscript='Esta página necesita JavaScript para crear la tarjeta.',
 name='Nombre',
 years='Años',
 years_hint='si quieres, por ejemplo 2011 – 2026',
 words='Unas palabras',
 own='Tus propias palabras',
 own_label='Tus propias palabras',
 lines=('Gracias por cada día contigo.','Tu sitio junto a la ventana sigue siendo tuyo.','Te echamos de menos.','Duerme bien.'),
 heading='En recuerdo',
 alt='Tarjeta de recuerdo',
 share='Compartir imagen',
 save='Guardar imagen',
 file='tarjeta-de-recuerdo',
 failed='No se ha podido crear la imagen. Comprueba tu conexión y vuelve a elegir.',
 unshared='No se ha podido compartir. Guarda la imagen y compártela desde ahí.',
 hint='Nada de esto se guarda ni se transmite. Guarda la imagen antes de salir de la página.',
 help='Si la pena pesa demasiado en este momento: en <a href="https://findahelpline.com/es-419" rel="noreferrer">findahelpline.com</a> encontrarás líneas de ayuda gratuitas y confidenciales en muchos países.',
)

# Fehlerseite für Adressen, die es nicht gibt
MISSING=dict(
 h='Esta carta falta en la baraja',
 text='Esta página no existe o ha cambiado de dirección. Saca simplemente otra carta.',
)

# Hinweis unter der alten Adresse (tools/old_address.py)
MOVE=dict(
 h='El Tarot de gatos se ha mudado',
 text='Ahora lo encuentras en felinopia.com.',
 open='Ir a felinopia.com',
)

# Texte, die erst im Browser erscheinen, nach Skript geordnet
LABELS=dict(
 album=dict(
  collected='{n} de {total} reunidas',
  since='Empezado el {date}.',
  full='¡Lo has conseguido! Los {total} gatos han llegado hasta ti. Tu próxima carta del día empezará un álbum nuevo, y este seguirá guardado.',
  finished='Álbumes completos: {n}',
  on='reunida el {date}',
  praise='¡Lo he conseguido: los {total} gatos están en mi álbum del Tarot de gatos!',
  title='Mi álbum del Tarot de gatos',
 ),
 backup={
  'heading': 'Mi diario del Tarot de gatos',
  'yearCard': 'Carta para {year}: {name}',
 },
 diary={
  'cards': ('Una carta','{n} cartas'),
  'most': '{cards}, casi siempre {group}: {times} veces.',
  'mixed': '{cards}.',
  'add': 'Escribir una nota',
  'change': 'Cambiar la nota',
  'done': 'Listo',
  'noteFor': 'Nota del {date}',
 },
 draw=dict(
  open='«',
  close='»',
  mute='Desactivar el maullido',
  unmute='Activar el maullido',
  quiet='¿No oyes nada? Sube el volumen de tu dispositivo.',
 ),
 home={
  'day': 'Carta del día, {date}',
  'noted': 'Guardado, solo en este dispositivo.',
  'unnoted': 'Tu navegador no ha podido guardar la nota.',
  'free': 'Sacar cartas libremente',
  'shuffle': 'Barajar otra vez',
  'mine': 'Sacar tu propia carta del día',
  'pickDay': 'Elige tu carta del día.',
  'pickFree': 'Saca tantas cartas como quieras.',
  'newCard': 'Nueva en tu álbum: {n} de {total}.',
  'oldCard': 'En tu álbum: {n} de {total}.',
  'allCards': '¡Lo has conseguido! Los {total} gatos están en tu álbum.',
 },
 occasions=dict(
  newyear='¡Feliz Año Nuevo! El gato no se ha propuesto nada. Todo está bien como está.',
  catday='Es el Día Internacional del Gato. El gato pregunta qué eran entonces todos los demás días.',
  halloween='Es Halloween. Hoy el gato se cruza en tu camino a propósito.',
  fullmoon=(
   'Hay luna llena. El gato tiene planes para las tres de la madrugada.',
   'Hay luna llena. El gato asegura que la colgó él.',
   'Hay luna llena. El gato dormirá cuando tú te levantes.',
  ),
 ),
 page={
  'toDark': 'Modo oscuro',
  'toLight': 'Modo claro',
  'named': '{name} como {card}',
  'copied': 'Enlace copiado',
  'link': 'Enlace a la carta',
 },
 own={
  'starring': '{name} es el papel principal',
  'unnamed': 'Tu gato',
  'joining': '{name} también participa',
  'second': 'Tu segundo gato',
  'place': 'Lo verás en su sitio en esta tirada.',
  'note': 'Lo verás en cada carta que saques.',
  'change': 'Cambiar gato',
 },
 rewards=dict(
  names=dict(
   scarf=('un pañuelo para tu gato','un pañuelo para tu gato'),
   hat=('un sombrero de mago para tu gato','un sombrero de mago para tu gato'),
   gold=('el reverso dorado','el reverso dorado'),
  ),
  unlocked='Desbloqueado: {what}.',
  left=('Falta una carta para la recompensa: {what}.','Faltan {n} cartas para la recompensa: {what}.'),
 ),
 safe={
  'cards': ('una carta','{n} cartas'),
  'notes': ('una nota','{n} notas'),
  'years': ('una carta del año','{n} cartas del año'),
  'cats': ('tu propio gato','{n} gatos tuyos'),
  'ask': 'Esta copia te trae {what}. ¿Quieres añadirlo a este dispositivo? Se conservará todo lo que ya tienes aquí.',
  'brokenLink': 'El enlace está incompleto. Copia el enlace entero y vuelve a intentarlo.',
  'brokenFile': 'Este archivo no se puede leer. Usa el archivo entero, tal como lo guardaste.',
  'nothing': 'Todo lo que hay en esta copia ya está aquí.',
  'added': 'Añadido: {what}.',
  'blocked': 'Tu navegador no permite guardar datos.',
  'erased': 'Se han borrado tu álbum, tus cartas del año y tus notas.',
  'title': 'Mi álbum del Tarot de gatos',
  'link': 'Enlace de la copia',
 },
 share=dict(
  failed='No se ha podido compartir. Guarda la imagen y compártela desde ahí.',
  unmade='No se ha podido crear la imagen. El enlace funciona de todos modos.',
  holding='En el móvil también puedes mantener pulsada la imagen para guardarla.',
 ),
 year=dict(
  title='Tu carta para {year}',
  mine='Mi carta para {year}: {quote}',
 ),
 picture=dict(
  site='Tarot de gatos',
 ),
)

# Taros Tagebuch
DIARY=dict(
 dir='es/diario-de-taro',
 h='El diario de Taro',
 title='El diario de Taro: la vida de un gato en cómic',
 about='El gato Taro escribe cada día lo que le ha pasado. Historias cortas y divertidas con un cómic y una carta del tarot.',
 lead='Soy Taro. Cada día escribo lo que pasa aquí. Alguien tiene que hacerlo.',
 read='Leer la entrada',
 card='La carta de la abuela hoy:',
 nav='Más entradas',
 all='Todas las entradas',
 months='enero febrero marzo abril mayo junio julio agosto septiembre octubre noviembre diciembre'.split(),
 weekdays='lunes martes miércoles jueves viernes sábado domingo'.split(),
 date='{day} de {month} de {year}',
 full='{weekday}, {date}',
 first='1',
)
