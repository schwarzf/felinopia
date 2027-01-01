"""Alle Texte der Seiten auf brasilianischem Portugiesisch. Kartentexte stehen in data/cards/pt.tsv, Rechtstexte in data/legal/pt/."""

# Sprache: Kürzel, Name, Ordner der Startseite und der Rechtstexte
LANGUAGE=dict(
 tag='pt-BR',
 locale='pt_BR',
 name='Português',
 home='pt/',
 legal=('pt/aviso-legal','pt/privacidade'),
 country='Alemanha',
)

# Gemeinsames und Kartenübersicht
T=dict(
 dir='pt/cartas',
 site='Tarô dos gatos',
 imprint='Aviso legal',
 privacy='Privacidade',
 language='Idioma',
 title='Significado das cartas de tarô: as 78 cartas | Tarô dos gatos',
 about='As 78 cartas de tarô em um só lugar: arcanos maiores, Paus, Copas, Espadas e Ouros. Cada uma com imagem, significado e a frase do gato.',
 h='Todas as cartas',
 lead='78 gatos, cada um com a sua opinião. Toque em um para saber o que ele diz.',
 draw='Tirar carta',
 menu='Menu principal',
 foot='Só para diversão. O gato não assume nenhuma responsabilidade.',
 treat='Dê um petisco ao gato no Ko-fi',
 groups=(
  ('Arcanos maiores','Os grandes temas da vida.'),
  ('Paus','Iniciativa, ideias e correria noturna. O bastão é uma varinha de penas.'),
  ('Copas','Sentimentos, proximidade e tigelas de leite bem cheias.'),
  ('Espadas','Pensamentos, brigas e palavras claras.'),
  ('Ouros','Dia a dia, trabalho e posses. Principalmente posses.'),
 ),
)

# Startseite
HOME=dict(
 title='Tarô dos gatos: tire grátis a sua carta do dia',
 about='Tire grátis a sua carta de tarô do dia e descubra o que o gato acha dela. 78 cartas com imagem e significado, sem cadastro.',
 h='Tarô dos gatos',
 lead='Todo dia uma mensagem nova espera por você. O gato tem uma opinião sobre isso.',
 intro=(
  'O que é o Tarô dos gatos?',
  (
   'O Tarô dos gatos é um tarô grátis com gatos. Nas 78 cartas dos arcanos maiores e menores, um gato é o protagonista. Cada uma tem um significado, uma pergunta para você e uma frase do gato.',
   'Você tira a sua carta do dia sem cadastro. O <a href="{cards}">significado de todas as cartas de tarô</a> está sempre à mão. Para perguntas maiores, há <a href="{three}">três cartas para o passado, o presente e o futuro</a>.',
  ),
 ),
 noscript='Esta página precisa de JavaScript para tirar cartas.',
 deck='Quatro cartas viradas para baixo',
 turn='Virar a carta {}',
 today='Voltar à carta do dia',
 share='Compartilhar carta',
 again='Embaralhar de novo',
 asleep='O gato já está dormindo. Amanhã ele terá uma opinião nova.',
 album='Ver álbum',
 detail='Significado',
 question='Uma pergunta para você',
 note='Sua anotação',
 reward='Ver',
)

# Seite einer einzelnen Karte
CARD=dict(
 title='{}: significado da carta de tarô',
 about='{} no tarô: {} Com imagem, significado e comentário do gato.',
 detail='Significado',
 topics=('No amor','No trabalho','Sim ou não?'),
 question='Uma pergunta para você',
 major='Arcanos maiores, carta {}',
 minor='Arcanos menores, {}',
 share='Compartilhar carta',
 own=('Seu gato nas cartas','Escolha a pelagem, o padrão, a idade, os olhos e o nome. Depois disso, ele será o protagonista.','Criar seu gato'),
 second=('E o segundo gato?','Crie também o segundo, e ele vai ocupar o lugar dele aqui.','Criar o segundo gato'),
 all='Todas as cartas',
 nav='Mais cartas',
 alt='Carta de tarô {}',
)

# Hauptmenü. Die Namen von Tagebuch und Album stehen bei DIARY und ALBUM.
MENU=dict(
 draw='Tirar',
 cards='Cartas',
 cat='Meu gato',
)

# Auswahl auf allen Seiten zum Ziehen: Gruppen mit Ordner, Name und einem Satz dazu. Eine neue Seite braucht hier nur eine Zeile.
CHOICE=dict(
 label='Tiragem:',
 change='mudar',
 h='O que você quer tirar?',
 groups=(
  ('Para você',(
   ('pt/','Carta do dia','Uma carta nova a cada dia.'),
   ('pt/tres-cartas/','Três cartas','Passado, presente, futuro.'),
   ('pt/cruz-celta/','Cruz Celta','Dez cartas para uma grande pergunta.'),
   ('pt/carta-do-ano/','Carta do ano','Uma carta para o ano inteiro.'),
  )),
  ('Com o seu gato',(
   ('pt/voce-e-seu-gato/','Você e o seu gato','O que une vocês?'),
   ('pt/dois-gatos/','Dois gatos','Como eles se dão?'),
   ('pt/quiz/','Quiz','Que carta é o seu gato?'),
  )),
 ),
)

# Legungen. Platz „own“: Karte mit der eigenen Katze. „you“: ohne sie. „cat“ und „second“: Der Platz trägt den Namen der ersten oder zweiten Katze und einen Text über Katzen. „both“: Text über zwei Katzen.
# together: Text unter den Karten nach der Gruppe, die überwiegt (mixed: keine), oder nach der Gruppe der letzten Karte.
SPREAD=dict(
 noscript='Esta página precisa de JavaScript para tirar cartas.',
 turn='{}: virar a carta',
 more='Mais sobre esta carta',
 share='Compartilhar cartas',
 again='Embaralhar de novo',
 layouts=(
  dict(
   dir='pt/tres-cartas',
   title='Tirar três cartas: tiragem de tarô com gatos',
   about='Tire três cartas de tarô para o passado, o presente e o futuro. Grátis, sem cadastro e com gatos.',
   h='Tirar três cartas',
   lead='Vire as cartas. A ordem é você quem decide.',
   spots=(
    ('own','Passado','O que trouxe você até aqui'),
    ('own','Presente','O que importa agora'),
    ('own','Futuro','Aonde isso pode levar'),
   ),
   sum='As três juntas',
   together=dict(
    major='Os arcanos maiores predominam. É um tema maior da sua vida, e não só o dia de hoje.',
    staebe='O naipe de Paus predomina. Há muita energia e não faltam ideias. Escolha uma e comece.',
    kelche='O naipe de Copas predomina. Os sentimentos e as pessoas próximas estão no centro.',
    schwerter='O naipe de Espadas predomina. Muita coisa passa pela sua cabeça. Uma conversa aberta vai ajudar mais do que ficar remoendo.',
    muenzen='O naipe de Ouros predomina. Trata-se do dia a dia, do trabalho e do que você tem. Passos pequenos e práticos são o que mais ajuda.',
    mixed='Três áreas diferentes, e nenhuma predomina. Comece pela carta que mais fala com você.',
   ),
  ),
  dict(
   dir='pt/voce-e-seu-gato',
   title='Você e seu gato: uma tiragem de tarô para dois',
   about='Três cartas de tarô para você, para o seu gato e para o que une vocês. Grátis, sem cadastro e, se quiser, com o seu próprio gato.',
   h='Você e seu gato',
   lead='Uma carta para você, uma para o seu gato e uma para os dois.',
   spots=(
    ('you','Você','O que você traz. Sim, aqui você também é um gato.'),
    ('cat','Seu gato','O que se passa entre as orelhas dele'),
    ('own','Vocês dois','O que une vocês'),
   ),
   sum='Uma dica para vocês',
   together=dict(
    major='Tirem um momento sem celular e sem planos. Sente-se no chão e veja quem se aproxima primeiro.',
    staebe='Brinquem juntos hoje. Deixe o seu gato pegar a presa no final, senão a caçada terá sido em vão.',
    kelche='Pisque devagar para o seu gato. Se ele piscar de volta, está tudo dito.',
    schwerter='Repare nos pequenos sinais: orelhas, cauda, olhar. Seu gato diz muita coisa, só que raramente em voz alta.',
    muenzen='Mesma hora, mesmo lugar, mesmo pote: pequenos hábitos fazem bem ao seu gato. Talvez a você também.',
   ),
   vet='Seu gato parece doente ou está agindo de um jeito muito diferente do normal? Então nenhuma carta ajuda, mas uma clínica veterinária, sim.',
  ),
  dict(
   dir='pt/cruz-celta',
   shape='cross',
   title='Cruz Celta: tiragem de tarô com dez cartas e gatos',
   about='Faça a Cruz Celta on-line com dez cartas de tarô. Grátis, sem cadastro e com uma breve explicação de cada posição.',
   h='Cruz Celta',
   lead='Dez cartas para uma pergunta que merece mais tempo. Pense nela enquanto vira as cartas.',
   spots=(
    ('own','Agora','Do que se trata'),
    ('own','Obstáculo','O que trava ou move você'),
    ('own','Meta','O que você deseja'),
    ('own','Raiz','O que está por trás'),
    ('own','Antes','O que está chegando ao fim'),
    ('own','Depois','O que vem agora'),
    ('own','Você','Onde você está'),
    ('own','Outros','O que os outros trazem'),
    ('own','Desejo','O que você espera ou teme'),
    ('own','Resultado','Aonde isso pode levar'),
   ),
   sum='As dez juntas',
   together=dict(
    major='Os arcanos maiores predominam. Sua pergunta toca em algo maior. Dê um tempo a ela.',
    staebe='O naipe de Paus predomina. Sua pergunta não espera mais reflexão, e sim um começo.',
    kelche='O naipe de Copas predomina. Nesta pergunta, o que você sente conta mais do que uma lista de prós e contras.',
    schwerter='O naipe de Espadas predomina. Diga a sua pergunta em voz alta, de preferência a alguém que possa discordar.',
    muenzen='O naipe de Ouros predomina. A resposta está no dia a dia. Procure o menor passo que dá para dar nesta semana.',
    mixed='Nenhum grupo predomina. Comece por “Agora” e depois leia “Resultado”. As cartas do meio explicam o caminho.',
   ),
  ),
  dict(
   dir='pt/dois-gatos',
   title='Dois gatos, uma tiragem: tarô para quem tem mais de um gato',
   about='Três cartas de tarô para dois gatos: uma para cada um e uma para a dupla. Grátis, sem cadastro e, se quiser, com os seus próprios gatos.',
   h='Dois gatos',
   lead='Uma carta para cada um e uma para saber como eles se dão.',
   spots=(
    ('cat','Primeiro gato','O que ocupa a cabeça dele'),
    ('second','Segundo gato','O que ele acha disso'),
    ('both','Juntos','Como eles se dão'),
   ),
   sum='Uma dica para a casa',
   together=dict(
    major='Dê hoje dez minutos a cada um, só com você, sem o outro olhando.',
    staebe='Brinque com os dois, mas com duas varinhas de penas. Assim ninguém precisa esperar a vez.',
    kelche='Pegue uma manta em que um deles dormiu e coloque perto do outro. Um cheiro em comum aproxima os gatos.',
    schwerter='Gatos costumam brigar por passagem. Uma segunda saída ajuda, por exemplo uma prateleira ou uma caixa com duas aberturas.',
    muenzen='Faça as contas: um pote e uma caixa de areia por gato, mais uma caixa de reserva.',
   ),
   vet='Os dois estão há dias bufando e se perseguindo, ou um deles se isolou por completo? Então nenhuma carta ajuda, mas uma clínica veterinária, sim.',
  ),
 ),
)

# Feld zum Teilen auf der Startseite, bei drei Karten und auf jeder Kartenseite
SHARE=dict(
 h='Compartilhar',
 format='Formato',
 story='Story',
 post='Post',
 name='Mostrar “{name}” na imagem e no link',
 image='Compartilhar imagem',
 save='Salvar imagem',
 link='Compartilhar link',
 on='Compartilhar no',
)

# Jahreskarte
YEAR=dict(
 dir='pt/carta-do-ano',
 title='Tire a sua carta do ano: tarô com gatos',
 about='Tire a sua carta de tarô para o ano inteiro. Grátis, sem cadastro e com um gato que tem algo a dizer.',
 h='Sua carta do ano',
 lead='Uma carta acompanha você o ano inteiro. A partir do Natal, você já pode tirar a do ano seguinte.',
 prompt='Só dá para tirar uma vez. Escolha a sua carta.',
 question='Sua pergunta para o ano',
 hint='O que {year} vai trazer?',
 link='Tirar a sua carta do ano',
 album='Tirar a sua carta para {year}',
 all='Suas cartas do ano',
 all_about='Elas não contam entre as 78 cartas do seu álbum.',
 unsaved='Seu navegador não permite salvar dados, então guarde bem a carta na memória.',
 to_album='Ver álbum',
)

# Sammelalbum. Das Programm blendet es ein und trägt den Stand ein.
ALBUM=dict(
 dir='pt/album',
 nav='Álbum',
 h='Seu álbum',
 title='Seu álbum de coleção: Tarô dos gatos',
 lead='Aqui moram os gatos que você tirou. O álbum não revela quais ainda faltam.',
 blocked='Seu navegador não permite salvar dados, por isso não há álbum aqui. Muitas vezes é por causa da navegação privada.',
 noscript='O álbum precisa de JavaScript.',
 empty='Ainda está vazio. A sua carta do dia entra aqui todos os dias, e nenhuma se repete. Depois de 78 cartas, ele fica completo.',
 progress='Cartas reunidas',
 start='Tirar a carta do dia',
 praise='Compartilhar a sua conquista',
 close='Fechar',
 summary='Fazer backup do álbum e do diário',
 about='O seu álbum e o seu diário ficam só neste navegador. Alguns navegadores apagam tudo se você passar um tempo sem aparecer. Com um backup, você recupera tudo ou leva para outro aparelho: cartas, anotações, cartas do ano e os seus próprios gatos.',
 private='Ele também contém as suas anotações, então o melhor é enviar só para você.',
 too_long='Já ficou grande demais para um link, então o seu backup vem em um arquivo.',
 save='Compartilhar link do backup',
 save_file='Salvar em um arquivo',
 load='Carregar backup',
 paste='Colar o link do backup',
 open='Carregar link',
 open_file='Escolher arquivo',
 yes='Adicionar',
 no='Não adicionar',
 erase='Apagar tudo',
 diary='Diário',
 to_diary='Ir para o diário',
 sure='Quer mesmo apagar o álbum, as cartas do ano e as anotações? Sem um backup, nada disso pode ser recuperado.',
 erase_yes='Apagar para sempre',
 erase_no='Manter',
)

# Editor für die eigene Katze
EDITOR={
 'dir': 'pt/meu-gato',
 'title': 'Seu gato como carta de tarô: Tarô dos gatos',
 'h': 'Seu gato no tarô',
 'lead': 'Monte o seu gato. Depois disso, ele será o protagonista das cartas.',
 'which': 'Qual gato?',
 'first': 'Primeiro gato',
 'second': 'Segundo gato',
 'draw-both': 'Tirar cartas para os dois',
 'noscript': 'Esta página precisa de JavaScript para criar o seu gato.',
 'preview': 'Prévia do seu gato',
 'coat': 'Pelagem',
 'coats': dict(
  ginger='Laranja',
  cream='Creme',
  brown='Marrom',
  grey='Cinza',
  black='Preto',
  white='Branco',
 ),
 'pattern': 'Padrão',
 'patterns': dict(
  plain='Liso',
  bib='Peito branco',
  tabby='Rajado',
  tabbybib='Rajado e branco',
  spotted='Pintado',
  marbled='Marmorizado',
  patches='Manchas',
  calico='Tricolor',
  tortie='Escaminha',
  mask='Rosto escuro',
 ),
 'hair': 'Tamanho do pelo',
 'hairs': dict(
  short='Curto',
  long='Longo',
 ),
 'age': 'Idade',
 'ages': dict(
  adult='Adulto',
  kitten='Filhote',
 ),
 'eyes': 'Olhos',
 'eye': dict(
  green='Verdes',
  yellow='Amarelos',
  copper='Cobre',
  blue='Azuis',
  odd='Duas cores',
 ),
 'extras': 'Recompensas',
 'extras_about': 'Cada nova carta do dia deixa você mais perto da próxima.',
 'from': 'a partir de {} cartas',
 'extra': dict(
  scarf=('Lenço',7),
  hat=('Chapéu de mago',30),
  gold=('Verso dourado',78),
 ),
 'name': 'Nome',
 'draw': 'Tirar carta',
 'draw-named': 'Tirar carta com {name}',
 'clear': 'Apagar gato',
 'cleared': 'O seu gato foi apagado.',
 'blocked': 'Seu navegador não permite salvar dados, então o seu gato não pode aparecer nas cartas.',
 'failed': 'A prévia não está carregando. Verifique a sua conexão e escolha de novo.',
 'hint': 'O seu gato fica salvo só neste navegador. Se você compartilhar uma carta, a aparência e o nome dele vão no link.',
 'remember': ('Seu gato faleceu?','Criar um cartão de lembrança'),
}

# App auf dem Startbildschirm und tägliche Erinnerung
APP=dict(
 dir='pt/app',
 reminders='lembrete',
 short='Tarô Gatos',
 title='Tarô dos gatos como app, com lembrete diário',
 about='Como colocar o Tarô dos gatos na tela inicial do seu iPhone, iPad ou aparelho Android, com um lembrete diário na agenda. Grátis e sem loja de aplicativos.',
 h='App e lembrete',
 lead='Deixe a sua carta do dia a um toque de distância. Grátis, sem loja de aplicativos e sem cadastro.',
 invite='Usar como app, com lembrete diário',
 setup='Na tela inicial',
 install='Instalar app',
 apple='iPhone e iPad',
 take='Copie primeiro o link com o seu álbum e as suas anotações. O app tem a própria memória e, sem isso, começaria vazio.',
 take_file='Salve primeiro o seu álbum e as suas anotações em um arquivo. O app tem a própria memória e, sem isso, começaria vazio.',
 take_button='Copiar link do álbum',
 add='Abra esta página no Safari e toque em “Compartilhar”, que às vezes fica atrás dos três pontos. Escolha “Adicionar à Tela de Início”. Deixe ativada a opção de abrir como app web.',
 missing='“Adicionar à Tela de Início” não aparece?',
 elsewhere='Se você abriu o link em outro app, como WhatsApp ou Instagram, muitas vezes ainda está no navegador desse app. Nesse caso, abra primeiro a página no Safari: toque na bússola ou digite o endereço no Safari.',
 hidden='No Safari, a opção fica mais abaixo no menu de compartilhamento, às vezes só depois de mostrar o restante. Se também não estiver ali, toque em “Editar Ações” bem no final e adicione.',
 paste='Abra o novo ícone. Vá em “Álbum”, abra “Fazer backup do álbum e do diário” e carregue ali o link ou o arquivo.',
 cat='Assim, o seu próprio gato também vai junto.',
 android='Android',
 menu='Abra esta página no Chrome e toque nos três pontos no canto superior direito.',
 choose='Escolha a opção de adicionar à tela inicial e depois “Instalar”. Em aparelhos Samsung, dá para escolher entre instalar e criar um atalho. Escolha “Instalar”, e o Tarô dos gatos vai abrir como um app próprio.',
 kept='O seu álbum e o seu gato já vão estar lá.',
 inside='Você já está no app. Mesmo assim, dá para configurar um lembrete aqui.',
 remind='Lembrete diário',
 why='Um evento diário na sua agenda lembra você da carta. Não é preciso ter conta, e você não vai receber e-mails.',
 time='Horário',
 clock='{}',
 remind_button='Adicionar à agenda',
 how='O seu aparelho pergunta se deve adicionar o evento. Se em vez disso ele baixar um arquivo, abra esse arquivo. Se nada acontecer no app do iPhone, abra esta página no Safari. Para cancelar o lembrete, apague a série de eventos da sua agenda.',
 event='Tarô dos gatos: carta do dia',
 note='A sua carta do dia está esperando. Abra o Tarô dos gatos pela tela inicial ou no navegador: {}',
)

# Quiz „Welche Karte ist deine Katze?“, die Wertung steht in tools/quiz.py
QUIZ=dict(
 dir='pt/quiz',
 title='Que carta de tarô é o seu gato? O quiz',
 about='Seis perguntas curtas e você vai saber que carta de tarô combina com o seu gato. Grátis e sem cadastro.',
 h='Que carta é o seu gato?',
 lead='Seis perguntas sobre o seu gato. Ele provavelmente responderia de outro jeito.',
 noscript='Esta página precisa de JavaScript para o quiz.',
 step='Pergunta {} de {}',
 back='Voltar',
 day='O resultado',
 again='Começar de novo',
 yours='E o seu gato?',
 more='Mais sobre esta carta',
 mine='Meu gato é esta carta. E o seu?',
 questions=(
  (
   'A campainha toca. O que o seu gato faz?',
   ('Chega à porta antes de você','Sumiu, provavelmente embaixo da cama','Observa de uma distância segura','Fica onde está'),
  ),
  (
   'Onde é mais fácil encontrá-lo?',
   (
    'Bem no alto, em cima de um armário, por exemplo',
    'Em cima de você ou bem ao seu lado',
    'Em uma caixa ou em um esconderijo',
    'Onde estiver batendo sol',
   ),
  ),
  (
   'O pote está vazio. E agora?',
   (
    'Ele chama até você aparecer',
    'Ele senta na frente e encara você',
    'Ele mesmo resolve o assunto',
    'Ele espera, uma hora você percebe',
   ),
  ),
  (
   'São três da manhã. O que ele está fazendo?',
   ('Galopando pela casa','Dormindo na sua cama','Olhando para fora, sentado na janela','Fazendo a ronda por todos os cômodos'),
  ),
  (
   'Você chega em casa com um brinquedo novo.',
   ('Ele pula em cima na hora','Ele fica com a embalagem','Primeiro ele observa por um tempo','Ele olha para o brinquedo e depois para você'),
  ),
  (
   'O que o olhar dele costuma dizer?',
   ('“O que acontece se eu derrubar isto?”','“Que bom que você está aqui.”','“Eu sei de uma coisa que você não sabe.”','“Tudo isto é meu.”'),
  ),
 ),
 results={
  '00-narr': 'Seu gato primeiro pula e depois vê onde vai cair. Quase sempre dá certo, e quando não dá, foi de propósito.',
  '01-magier': 'Para o seu gato, uma porta fechada é só uma sugestão. Você nunca vai descobrir como ele chegou aos petiscos.',
  '02-hohepriesterin': 'Seu gato vê tudo e não conta nada. Às vezes ele olha bem atrás de você, e você se vira por via das dúvidas.',
  '03-herrscherin': 'Seu gato gosta de tudo quentinho, macio e com fartura. A melhor almofada é dele e nunca foi sua.',
  '04-herrscher': 'Seu gato tem regras, e você as cumpre. Lá de cima ele fica de olho em tudo, em você também.',
  '05-hierophant': 'Com o seu gato, tudo tem a sua ordem. Jantar cinco minutos atrasado é considerado quebra de tradição.',
  '06-liebende': 'Seu gato escolheu você. Nunca mais você vai ao banheiro sem companhia.',
  '07-wagen': 'Seu gato sempre tem um objetivo e raramente tem freio. O que está no caminho é ultrapassado ou derrubado.',
  '08-kraft': 'Seu gato é meigo e mesmo assim consegue tudo o que quer. Para isso, basta uma piscada lenta.',
  '09-eremit': 'Seu gato gosta de ficar na dele, de preferência perto de você. As visitas podem olhar, mas não podem puxar conversa.',
  '10-rad': 'Com o seu gato, nunca se sabe o que vem depois. A comida preferida de ontem hoje é uma ofensa.',
  '11-gerechtigkeit': 'Seu gato lembra quem ainda deve alguma coisa a ele. Um petisco a menos, e você vai ficar sabendo.',
  '12-gehaengter': 'Seu gato se deita de um jeito que poderia preocupar você. Está tudo bem, ele só gosta de ver o mundo de cabeça para baixo.',
  '14-maessigkeit': 'Seu gato é a calma em forma de gato. Quando ele se deita ao seu lado, o seu dia também desacelera.',
  '15-teufel': 'Seu gato sabe perfeitamente que isso é proibido. Ele até olha para você enquanto faz.',
  '16-turm': 'Por onde o seu gato passou, nada está no lugar. Você agora só compra copo de plástico.',
  '17-stern': 'Seu gato faz um dia ruim ficar melhor. Para isso, basta ele ficar ali ronronando.',
  '18-mond': 'À noite, seu gato vira outro. O que ele vê naquele canto escuro, é melhor você não saber.',
  '19-sonne': 'Seu gato está de bom humor e divide isso com todo mundo. Ninguém continua estranho para ele por muito tempo.',
  '20-gericht': 'Seu gato chama, e você se levanta. Dormir até tarde no fim de semana foi cancelado há muito tempo.',
  '21-welt': 'Seu gato tem tudo de que precisa, e sabe disso. Você pode morar na casa dele.',
 },
)

# Erinnerungskarte
MEMORIAL=dict(
 dir='pt/lembranca',
 title='Criar um cartão de lembrança para o seu gato',
 about='Crie um cartão em memória do seu gato, com a pelagem, o nome e algumas palavras. Grátis e sem cadastro.',
 h='Cartão de lembrança',
 lead='Para um gato que já não está aqui.',
 noscript='Esta página precisa de JavaScript para criar o cartão.',
 name='Nome',
 years='Anos',
 years_hint='se quiser, por exemplo 2011 – 2026',
 words='Algumas palavras',
 own='Suas próprias palavras',
 own_label='Suas próprias palavras',
 lines=('Cada dia com você foi um presente.','O seu lugar na janela continua sendo seu.','Sentimos a sua falta.','Durma bem.'),
 heading='Em memória',
 alt='Cartão de lembrança',
 share='Compartilhar imagem',
 save='Salvar imagem',
 file='cartao-de-lembranca',
 failed='Não foi possível criar a imagem. Verifique a sua conexão e escolha de novo.',
 unshared='Não foi possível compartilhar. Salve a imagem e compartilhe a partir dela.',
 hint='Nada disso é salvo nem transmitido. Salve a imagem antes de sair da página.',
 help='Se a tristeza estiver pesada demais agora: o CVV escuta você em sigilo, dia e noite, gratuitamente, pelo número <a href="tel:188">188</a> (Brasil).',
)

# Fehlerseite für Adressen, die es nicht gibt
MISSING=dict(
 h='Esta carta está faltando no baralho',
 text='Esta página não existe ou mudou de endereço. É só tirar outra carta.',
)

# Hinweis unter der alten Adresse (tools/old_address.py)
MOVE=dict(
 h='O Tarô dos gatos mudou de endereço',
 text='Agora ele está em felinopia.com.',
 open='Ir para felinopia.com',
)

# Texte, die erst im Browser erscheinen, nach Skript geordnet
LABELS=dict(
 album=dict(
  collected='{n} de {total} reunidas',
  since='Começado em {date}.',
  full='Você conseguiu! Os {total} gatos chegaram até você. A sua próxima carta do dia começa um álbum novo, e este continua salvo.',
  finished='Álbuns completos: {n}',
  on='reunida em {date}',
  praise='Consegui: os {total} gatos estão no meu álbum do Tarô dos gatos!',
  title='Meu álbum do Tarô dos gatos',
 ),
 backup={
  'heading': 'Meu diário do Tarô dos gatos',
  'yearCard': 'Carta para {year}: {name}',
 },
 diary={
  'cards': ('Uma carta','{n} cartas'),
  'most': '{cards}, na maioria {group}: {times} vezes.',
  'mixed': '{cards}.',
  'add': 'Escrever uma anotação',
  'change': 'Alterar anotação',
  'done': 'Pronto',
  'noteFor': 'Anotação de {date}',
 },
 draw=dict(
  open='“',
  close='”',
  mute='Desligar o miado',
  unmute='Ligar o miado',
  quiet='Não está ouvindo nada? Aumente o volume do aparelho.',
 ),
 home={
  'day': 'Carta do dia, {date}',
  'noted': 'Salvo, só neste aparelho.',
  'unnoted': 'O seu navegador não conseguiu salvar a anotação.',
  'free': 'Tirar à vontade',
  'shuffle': 'Embaralhar de novo',
  'mine': 'Tirar a sua própria carta do dia',
  'pickDay': 'Escolha a sua carta do dia.',
  'pickFree': 'Tire quantas cartas quiser.',
  'newCard': 'Nova no seu álbum: {n} de {total}.',
  'oldCard': 'No seu álbum: {n} de {total}.',
  'allCards': 'Você conseguiu! Os {total} gatos estão no seu álbum.',
 },
 occasions=dict(
  newyear='Feliz Ano-Novo! O gato não fez nenhuma promessa. Está tudo bem do jeito que está.',
  catday='É o Dia Internacional do Gato. O gato pergunta o que eram, então, todos os outros dias.',
  halloween='É Halloween. Hoje o gato cruza o seu caminho de propósito.',
  fullmoon=(
   'É lua cheia. O gato tem planos para as três da manhã.',
   'É lua cheia. O gato garante que foi ele quem a pendurou lá.',
   'É lua cheia. O gato vai dormir quando você se levantar.',
  ),
 ),
 page={
  'toDark': 'Modo escuro',
  'toLight': 'Modo claro',
  'named': '{name} como {card}',
  'copied': 'Link copiado',
  'link': 'Link da carta',
 },
 own={
  'starring': '{name} está no papel principal',
  'unnamed': 'Seu gato',
  'joining': '{name} também participa',
  'second': 'Seu segundo gato',
  'place': 'Ele aparece no lugar dele nesta tiragem.',
  'note': 'Ele aparece em cada carta que você tirar.',
  'change': 'Alterar gato',
 },
 rewards=dict(
  names=dict(
   scarf=('um lenço para o seu gato','um lenço para o seu gato'),
   hat=('um chapéu de mago para o seu gato','um chapéu de mago para o seu gato'),
   gold=('o verso dourado','o verso dourado'),
  ),
  unlocked='Desbloqueado: {what}.',
  left=('Falta uma carta para a recompensa: {what}.','Faltam {n} cartas para a recompensa: {what}.'),
 ),
 safe={
  'cards': ('uma carta','{n} cartas'),
  'notes': ('uma anotação','{n} anotações'),
  'years': ('uma carta do ano','{n} cartas do ano'),
  'cats': ('o seu próprio gato','{n} gatos seus'),
  'ask': 'Este backup traz {what}. Quer adicionar a este aparelho? Tudo o que você já tem aqui será mantido.',
  'brokenLink': 'O link está incompleto. Copie o link inteiro e tente de novo.',
  'brokenFile': 'Não é possível ler este arquivo. Use o arquivo inteiro, do jeito que você salvou.',
  'nothing': 'Tudo o que está neste backup já está aqui.',
  'added': 'Adicionado: {what}.',
  'blocked': 'O seu navegador não permite salvar dados.',
  'erased': 'O seu álbum, as cartas do ano e as anotações foram apagados.',
  'title': 'Meu álbum do Tarô dos gatos',
  'link': 'Link do backup',
 },
 share=dict(
  failed='Não foi possível compartilhar. Salve a imagem e compartilhe a partir dela.',
  unmade='Não foi possível criar a imagem. O link funciona mesmo assim.',
  holding='No celular, você também pode manter o dedo na imagem para salvá-la.',
 ),
 year=dict(
  title='Sua carta para {year}',
  mine='Minha carta para {year}: {quote}',
 ),
 picture=dict(
  site='Tarô dos gatos',
 ),
)

# Taros Tagebuch
DIARY=dict(
 dir='pt/diario-do-taro',
 h='Diário do Taro',
 title='Diário do Taro: a vida de um gato em quadrinhos',
 about='Todo dia o gato Taro escreve o que aconteceu com ele. Histórias curtas e divertidas com quadrinhos e uma carta de tarô.',
 lead='Eu sou o Taro. Todo dia escrevo o que acontece aqui. Alguém tem que fazer isso.',
 read='Ler o texto do dia',
 card='A carta da vovó hoje:',
 nav='Mais páginas do diário',
 all='Todas as páginas',
 months='janeiro fevereiro março abril maio junho julho agosto setembro outubro novembro dezembro'.split(),
 weekdays='segunda-feira terça-feira quarta-feira quinta-feira sexta-feira sábado domingo'.split(),
 date='{day} de {month} de {year}',
 full='{weekday}, {date}',
 first='1º',
)
