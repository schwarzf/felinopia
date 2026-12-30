"""Quiz „Welche Karte ist deine Katze?“: Fragen, Ergebnisse und Seite."""
import html
from deck import ids
from layout import drawing,folders,more,open_card,own_panel,sharing,SOUND,up,write
from texts import T,CARD,QUIZ

# Je Karte die passende Antwort (0 bis 3) auf jede der sechs Fragen. „Der Tod“ ist absichtlich nicht dabei.
ANSWERS={
 '00-narr':'020010','01-magier':'202002','02-hohepriesterin':'221222','03-herrscherin':'331133','04-herrscher':'201333','05-hierophant':'203122','06-liebende':'013111',
 '07-wagen':'020303','08-kraft':'213101','09-eremit':'123232','10-rad':'032210','11-gerechtigkeit':'201123','12-gehaengter':'303212','14-maessigkeit':'333121',
 '15-teufel':'202300','16-turm':'002000','17-stern':'233211','18-mond':'122220','19-sonne':'030001','20-gericht':'210023','21-welt':'033323'}
# Gewicht jeder Frage. Alle sind verschieden, damit es selten einen Gleichstand gibt.
WEIGHTS=(10,9,8,11,7,12)

def page(lang):
    q=QUIZ[lang]; path=q['dir']+'/'; base=up(path)
    assert list(q['results'])==list(ANSWERS)==[key for key in ids if key in ANSWERS]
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
    write(lang,folders(QUIZ),f"{q['title']} | {T[lang]['site']}",q['about'],f'''    <h1>{q['h']}</h1>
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
        <p class="actions"><button id="share" type="button" data-label="{CARD[lang]['share']}">{CARD[lang]['share']}</button> <button id="again" type="button" data-again="{q['again']}" data-yours="{q['yours']}">{q['again']}</button></p>{sharing(lang,base)}
        <p><a class="more" href="../">{q['more']}</a></p>
      </div>
    </section>
    {SOUND}
{own_panel(base,lang)}{more(base,lang,path)}''',drawing('match.js','quiz.js'))
