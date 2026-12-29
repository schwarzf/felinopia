"""Quiz „Welche Karte ist deine Katze?“: Fragen, Ergebnisse und Seite."""
import html
from deck import rows
from layout import OTHER,drawing,more,open_card,own_panel,sharing,SOUND,up,write
from texts import T,CARD

# Je Karte die passende Antwort (0 bis 3) auf jede der sechs Fragen. „Der Tod“ ist absichtlich nicht dabei.
ANSWERS={
 '00-narr':'020010','01-magier':'202002','02-hohepriesterin':'221222','03-herrscherin':'331133','04-herrscher':'201333','05-hierophant':'203122','06-liebende':'013111',
 '07-wagen':'020303','08-kraft':'213101','09-eremit':'123232','10-rad':'032210','11-gerechtigkeit':'201123','12-gehaengter':'303212','14-maessigkeit':'333121',
 '15-teufel':'202300','16-turm':'002000','17-stern':'233211','18-mond':'122220','19-sonne':'030001','20-gericht':'210023','21-welt':'033323'}
# Gewicht jeder Frage. Alle sind verschieden, damit es selten einen Gleichstand gibt.
WEIGHTS=(10,9,8,11,7,12)

QUIZ={
 'de':dict(dir='quiz',title='Welche Tarotkarte ist deine Katze? Das Quiz',about='Sechs kurze Fragen, dann weißt du, welche Tarotkarte zu deiner Katze passt. Kostenlos, ohne Anmeldung.',h='Welche Karte ist deine Katze?',lead='Sechs Fragen über deine Katze. Sie würde vermutlich anders antworten.',
  noscript='Für das Quiz braucht diese Seite JavaScript.',step='Frage {} von {}',back='Zurück',day='Das Ergebnis',again='Noch einmal',yours='Und deine Katze?',more='Mehr zu dieser Karte',mine='Meine Katze ist diese Karte. Welche ist deine?',
  questions=(
   ('Es klingelt an der Tür. Was macht deine Katze?',('Sie ist vor dir da','Sie ist weg, vermutlich unter dem Bett','Sie schaut aus sicherer Entfernung zu','Sie bleibt liegen')),
   ('Wo findest du sie am ehesten?',('Ganz oben, zum Beispiel auf dem Schrank','Auf dir oder direkt neben dir','In einem Karton oder einer Höhle','Da, wo die Sonne hinscheint')),
   ('Der Napf ist leer. Und jetzt?',('Sie ruft, bis du kommst','Sie setzt sich davor und starrt dich an','Sie kümmert sich selbst darum','Sie wartet, du wirst es schon merken')),
   ('Es ist drei Uhr nachts. Was macht sie?',('Sie galoppiert durch die Wohnung','Sie schläft bei dir im Bett','Sie sitzt am Fenster und schaut hinaus','Sie macht ihre Runde durch alle Zimmer')),
   ('Du bringst ein neues Spielzeug mit.',('Sie stürzt sich sofort darauf','Sie nimmt die Verpackung','Sie beobachtet es erst einmal','Sie sieht es an und dann dich')),
   ('Was sagt ihr Blick meistens?',('„Was passiert, wenn ich das hier umwerfe?“','„Schön, dass du da bist.“','„Ich weiß etwas, das du nicht weißt.“','„Das hier gehört alles mir.“'))),
  results={
   '00-narr':'Deine Katze springt erst und schaut dann, wo sie landet. Meistens geht es gut, und wenn nicht, war es Absicht.',
   '01-magier':'Geschlossene Türen sind für deine Katze nur ein Vorschlag. Wie sie an die Leckerlis gekommen ist, wirst du nie erfahren.',
   '02-hohepriesterin':'Deine Katze sieht alles und verrät nichts. Manchmal schaut sie an dir vorbei, und du drehst dich lieber um.',
   '03-herrscherin':'Deine Katze liebt es warm, weich und reichlich. Das beste Kissen ist ihres, und es war nie deines.',
   '04-herrscher':'Deine Katze hat Regeln, und du hältst dich daran. Von oben hat sie alles im Blick, auch dich.',
   '05-hierophant':'Bei deiner Katze hat alles seine Ordnung. Fünf Minuten zu spätes Futter gilt als Bruch mit der Tradition.',
   '06-liebende':'Deine Katze hat sich für dich entschieden. Du gehst nie wieder allein ins Bad.',
   '07-wagen':'Deine Katze hat immer ein Ziel und selten Bremsen. Was im Weg steht, wird überholt oder umgeworfen.',
   '08-kraft':'Deine Katze ist sanft und bekommt trotzdem alles, was sie will. Ein langsames Blinzeln reicht ihr dafür.',
   '09-eremit':'Deine Katze ist gern allein, am liebsten in deiner Nähe. Besuch darf sie ansehen, aber nicht ansprechen.',
   '10-rad':'Bei deiner Katze weiß man nie, was als Nächstes kommt. Das Lieblingsfutter von gestern ist heute eine Zumutung.',
   '11-gerechtigkeit':'Deine Katze merkt sich, wer ihr noch etwas schuldet. Ein Leckerli zu wenig, und du hörst davon.',
   '12-gehaengter':'Deine Katze liegt so da, dass man sich Sorgen machen könnte. Ihr geht es gut, sie sieht die Welt nur gern anders herum.',
   '14-maessigkeit':'Deine Katze ist die Ruhe selbst. Wenn sie sich zu dir legt, wird auch dein Tag langsamer.',
   '15-teufel':'Deine Katze weiß genau, dass sie das nicht darf. Sie sieht dich dabei sogar an.',
   '16-turm':'Wo deine Katze war, steht nichts mehr so wie vorher. Du kaufst inzwischen nur noch Gläser aus Kunststoff.',
   '17-stern':'Deine Katze macht aus einem schlechten Tag einen besseren. Dafür muss sie nur daliegen und schnurren.',
   '18-mond':'Nachts wird deine Katze zu einer anderen. Was sie in der dunklen Ecke sieht, willst du gar nicht wissen.',
   '19-sonne':'Deine Katze hat gute Laune und teilt sie mit allen. Kein Mensch bleibt ihr lange fremd.',
   '20-gericht':'Deine Katze ruft, und du stehst auf. Über Ausschlafen am Wochenende wurde längst entschieden.',
   '21-welt':'Deine Katze hat alles, was sie braucht, und das weiß sie. Du darfst mit in ihrer Wohnung leben.'}),
 'en':dict(dir='en/quiz',title='Which tarot card is your cat? The quiz',about='Six short questions and you will know which tarot card suits your cat. Free, no sign-up.',h='Which card is your cat?',lead='Six questions about your cat. It would probably answer them differently.',
  noscript='This page needs JavaScript for the quiz.',step='Question {} of {}',back='Back',day='The result',again='Start again',yours='What about your cat?',more='More about this card',mine='My cat is this card. Which one is yours?',
  questions=(
   ('The doorbell rings. What does your cat do?',('It gets there before you','It is gone, probably under the bed','It watches from a safe distance','It stays where it is')),
   ('Where are you most likely to find it?',('Right at the top, on a cupboard for example','On you or right next to you','In a box or a hideout','Wherever the sun is shining')),
   ('The bowl is empty. Now what?',('It calls until you come','It sits in front of it and stares at you','It takes care of the matter itself','It waits, you will notice sooner or later')),
   ('It is three in the morning. What is it doing?',('Galloping through the flat','Sleeping in your bed','Sitting at the window, looking out','Doing its rounds through every room')),
   ('You bring home a new toy.',('It pounces right away','It takes the packaging','It observes it for a while first','It looks at the toy and then at you')),
   ('What does the look on its face usually say?',('“What happens if I knock this over?”','“Good that you are here.”','“I know something you don’t.”','“All of this belongs to me.”'))),
  results={
   '00-narr':'Your cat jumps first and then checks where it is going to land. It usually works out, and if not, it was on purpose.',
   '01-magier':'To your cat, a closed door is only a suggestion. You will never find out how it got to the treats.',
   '02-hohepriesterin':'Your cat sees everything and gives nothing away. Sometimes it looks right past you, and you turn around just in case.',
   '03-herrscherin':'Your cat likes things warm, soft and plentiful. The best cushion belongs to it and was never yours.',
   '04-herrscher':'Your cat has rules, and you follow them. From up there it keeps an eye on everything, including you.',
   '05-hierophant':'With your cat, everything has its proper order. Dinner five minutes late counts as a break with tradition.',
   '06-liebende':'Your cat has chosen you. You will never go to the bathroom alone again.',
   '07-wagen':'Your cat always has a goal and rarely any brakes. Whatever is in the way gets overtaken or knocked over.',
   '08-kraft':'Your cat is gentle and still gets everything it wants. One slow blink is all it takes.',
   '09-eremit':'Your cat likes to be alone, preferably near you. Visitors may look at it, but not talk to it.',
   '10-rad':'With your cat, you never know what comes next. Yesterday’s favourite food is an insult today.',
   '11-gerechtigkeit':'Your cat remembers who still owes it something. One treat too few, and you will hear about it.',
   '12-gehaengter':'Your cat lies around in ways that could make you worry. It is fine, it just likes to see the world upside down.',
   '14-maessigkeit':'Your cat is calm itself. When it lies down next to you, your day slows down as well.',
   '15-teufel':'Your cat knows perfectly well that this is not allowed. It even looks at you while doing it.',
   '16-turm':'Where your cat has been, nothing is where it used to be. You only buy plastic glasses these days.',
   '17-stern':'Your cat turns a bad day into a better one. All it has to do is lie there and purr.',
   '18-mond':'At night, your cat becomes someone else. You really do not want to know what it sees in that dark corner.',
   '19-sonne':'Your cat is in a good mood and shares it with everyone. Nobody stays a stranger to it for long.',
   '20-gericht':'Your cat calls, and you get up. Sleeping in at the weekend was decided against long ago.',
   '21-welt':'Your cat has everything it needs, and it knows that. You may live in its home as well.'}),
}

def page(lang):
    q=QUIZ[lang]; path=q['dir']+'/'; base=up(path)
    assert list(q['results'])==list(ANSWERS)==[r['id'] for r in rows if r['id'] in ANSWERS]
    count=len(q['questions'])
    questions=''.join(f'''
      <section class="ask" data-weight="{WEIGHTS[i]}" hidden>
        <p class="day">{q['step'].format(i+1,count)}</p>
        <h2 tabindex="-1">{question}</h2>
        <div class="answers">'''+''.join(f'''
          <button type="button">{answer}</button>''' for answer in answers)+'''
        </div>
      </section>''' for i,(question,answers) in enumerate(q['questions']))
    results=''.join(f'''
        <p class="verdict" data-id="{key}" data-answers="{ANSWERS[key]}" hidden>{text}</p>''' for key,text in q['results'].items())
    write(lang,path,QUIZ[OTHER[lang]]['dir']+'/',f"{q['title']} | {T[lang]['site']}",q['about'],f'''    <h1>{q['h']}</h1>
    <p class="lead">{q['lead']}</p>
    <noscript><p>{q['noscript']}</p></noscript>
    <div id="quiz" data-mine="{html.escape(q['mine'])}">{questions}
      <p class="actions" hidden><button id="back" type="button">{q['back']}</button></p>
    </div>
    <section id="reading" class="reading" hidden>
      {open_card(base)}
      <div class="text">
        <p class="day">{q['day']}</p>
        <h2 tabindex="-1"></h2>{results}
        <blockquote></blockquote>
        <p class="actions"><button id="share" type="button" data-label="{CARD[lang]['share']}">{CARD[lang]['share']}</button> <button id="again" type="button" data-again="{q['again']}" data-yours="{q['yours']}">{q['again']}</button></p>{sharing(lang)}
        <p><a class="more" href="../">{q['more']}</a></p>
      </div>
    </section>
    {SOUND}
{own_panel(base,lang)}{more(base,lang,path)}''',drawing('match.js','quiz.js'))
