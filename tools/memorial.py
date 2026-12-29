"""Erinnerungskarte für eine verstorbene Katze. Ruhig, ohne Scherze, ohne Verweise auf anderes."""
import html
from layout import OTHER,choice,up,write
from texts import T

MEMORIAL={
 'de':dict(dir='erinnerung',title='Erinnerungskarte für deine Katze gestalten',about='Gestalte eine Karte zur Erinnerung an deine verstorbene Katze, mit ihrem Fell, ihrem Namen und ein paar Worten. Kostenlos, ohne Anmeldung.',h='Erinnerungskarte',lead='Für eine Katze, die nicht mehr da ist.',
  noscript='Um die Karte zu gestalten, braucht diese Seite JavaScript.',name='Name',years='Jahre',years_hint='wenn du magst, zum Beispiel 2011 – 2026',words='Ein Satz für sie',own='Eigene Worte',own_label='Deine eigenen Worte',
  lines=('Danke für jeden Tag mit dir.','Dein Platz am Fenster bleibt deiner.','Du fehlst.','Schlaf gut.'),
  heading='In Erinnerung',alt='Erinnerungskarte',share='Bild teilen',save='Bild speichern',file='erinnerungskarte',failed='Das Bild ließ sich nicht erstellen. Prüf deine Internetverbindung und wähle noch einmal.',unshared='Das Teilen hat nicht geklappt. Speichere das Bild und teile es von dort.',
  hint='Nichts davon wird gespeichert oder übertragen. Sichere das Bild, bevor du die Seite verlässt.',
  help='Wenn die Trauer gerade zu schwer ist: Die Telefonseelsorge ist rund um die Uhr da, anonym und kostenlos, in Deutschland unter <a href="tel:08001110111">0800 1110111</a>.'),
 'en':dict(dir='en/memorial',title='Create a memorial card for your cat',about='Create a card in memory of your cat, with its coat, its name and a few words. Free, no sign-up.',h='Memorial card',lead='For a cat that is no longer here.',
  noscript='This page needs JavaScript to create the card.',name='Name',years='Years',years_hint='if you like, for example 2011 – 2026',words='A few words',own='Your own words',own_label='Your own words',
  lines=('Thank you for every day with you.','Your place by the window is still yours.','You are missed.','Sleep well.'),
  heading='In loving memory',alt='Memorial card',share='Share picture',save='Save picture',file='memorial-card',failed='The picture could not be created. Check your internet connection and choose again.',unshared='Sharing did not work. Save the picture and share it from there.',
  hint='None of this is stored or transmitted. Save the picture before you leave the page.',
  help='If the grief is too heavy right now: <a href="https://findahelpline.com" rel="noreferrer">findahelpline.com</a> lists free and confidential helplines in many countries.'),
}

def page(lang):
    m=MEMORIAL[lang]; path=m['dir']+'/'; base=up(path)
    lines=''.join(f'''
          <label><input type="radio" name="line" value="{html.escape(line)}"{' checked' if i==0 else ''}> <span>{line}</span></label>''' for i,line in enumerate(m['lines']))
    looks=''.join(choice(lang,key,options) for key,options in (('coat','coats'),('pattern','patterns'),('hair','hairs'),('age','ages')))
    data=''.join(f' data-{k}="{html.escape(m[k])}"' for k in ('heading','alt','file','failed','unshared'))
    write(lang,path,MEMORIAL[OTHER[lang]]['dir']+'/',f"{m['title']} | {T[lang]['site']}",m['about'],f'''    <h1>{m['h']}</h1>
    <p class="lead">{m['lead']}</p>
    <noscript><p>{m['noscript']}</p></noscript>
    <div class="studio memorial" hidden>
      <div class="stage"><img id="keepsake-picture" src="{base}cards/own/memorial.svg" alt="{m['alt']}" width="1080" height="1350"></div>
      <form id="keepsake">
        <label class="name" for="name">{m['name']}</label>
        <input type="text" id="name" name="name" maxlength="16" autocomplete="off" spellcheck="false">
        <label class="name" for="lifetime">{m['years']} <small>{m['years_hint']}</small></label>
        <input type="text" id="lifetime" name="years" maxlength="24" autocomplete="off" spellcheck="false">
        <fieldset class="words">
          <legend class="name">{m['words']}</legend>{lines}
          <label><input type="radio" name="line" value=""> <span>{m['own']}</span></label>
          <input type="text" name="own" maxlength="90" autocomplete="off" aria-label="{m['own_label']}">
        </fieldset>{looks}
        <p class="actions"><button id="share-keepsake" type="button" hidden>{m['share']}</button> <a id="save-keepsake" class="waiting">{m['save']}</a></p>
        <p class="hint" role="status"></p>
        <p class="hint">{m['hint']}</p>
      </form>
    </div>
    <p class="comfort">{m['help']}</p>''',('cat.js','page.js','picture.js','chooser.js','memorial.js'),data,foot='')
