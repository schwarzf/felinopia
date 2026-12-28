"""Baut Kartenbilder, Kartendaten und alle Unterseiten. Aufruf: python3 tools/build.py"""
import csv,html,json
from basis import ROOT,card,rueckseite,face_icon
from majors import MAJORS
from minors import MINORS
from legal import PAGES

SITE=ROOT/'site'
rows=list(csv.DictReader((ROOT/'data/cards.tsv').open(encoding='utf-8'),delimiter='\t',quoting=csv.QUOTE_NONE))
art={f:(n,fn,None) for f,n,fn in MAJORS}|{f:(n,fn,top) for f,n,fn,top in MINORS}
assert len(rows)==78 and [r['id'] for r in rows]==list(art), 'Texte und Bilder passen nicht zusammen'
assert all(all(r.values()) for r in rows), 'Es fehlt ein Text'

for r in rows:
    num,draw,top=art[r['id']]; picture=draw()
    for lang in ('de','en'): (SITE/f'cards/{lang}/{r["id"]}.svg').write_text(card(num,r[f'{lang}_name'],picture,top),encoding='utf-8')
(SITE/'cards/back.svg').write_text(rueckseite(),encoding='utf-8')
(SITE/'assets/favicon.svg').write_text(face_icon(),encoding='utf-8')
deck=[{'id':r['id'],**{l:[r[f'{l}_{k}'] for k in ('name','quote','meaning')] for l in ('de','en')}} for r in rows]
(SITE/'assets/deck.js').write_text('// Erzeugt aus data/cards.tsv, nicht von Hand ändern.\nwindow.DECK = '+json.dumps(deck,ensure_ascii=False,separators=(',',':'))+';\n',encoding='utf-8')

T={
 'de':dict(dir='karten',base='../',home='../',other_dir='en/cards',site='Katzentarot',imprint='Impressum',privacy='Datenschutz',other_lang='en',other_name='English',title='Alle 78 Karten: Katzentarot',h='Alle Karten',lead='78 Katzen, jede mit eigener Meinung. Tippe eine an, um zu hören, was sie sagt.',draw='Karte ziehen',foot='Nur zur Unterhaltung. Die Katze übernimmt keine Verantwortung.',
  groups=(('Große Arkana','Die großen Themen des Lebens.'),('Stäbe','Tatendrang, Ideen und nächtliches Rennen. Der Stab ist eine Federangel.'),('Kelche','Gefühle, Nähe und volle Milchschalen.'),('Schwerter','Gedanken, Streit und klare Worte.'),('Münzen','Alltag, Arbeit und Besitz. Vor allem Besitz.'))),
 'en':dict(dir='en/cards',base='../../',home='../',other_dir='karten',site='Cat Tarot',imprint='Legal notice',privacy='Privacy',other_lang='de',other_name='Deutsch',title='All 78 cards: Cat Tarot',h='All cards',lead='78 cats, each with an opinion of its own. Tap one to hear what it says.',draw='Draw a card',foot='For entertainment only. The cat accepts no responsibility.',
  groups=(('Major Arcana','The big themes of life.'),('Wands','Drive, ideas and running about at night. The wand is a feather toy.'),('Cups','Feelings, closeness and full bowls of milk.'),('Swords','Thoughts, arguments and plain speaking.'),('Pentacles','Daily life, work and possessions. Mostly possessions.'))),
}
def write(lang,folder,other,title,description,main):
    """Schreibt eine Unterseite mit gemeinsamem Kopf und Fuß."""
    t=T[lang]; base='../'*(folder.count('/')+1); home=base+('en/' if lang=='en' else '')
    de,en=(folder,other) if lang=='de' else (other,folder)
    out=SITE/folder; out.mkdir(parents=True,exist_ok=True)
    (out/'index.html').write_text(f'''<!doctype html>
<html lang="{lang}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>{title}</title>
  <meta name="description" content="{description}">
  <link rel="alternate" hreflang="de" href="https://schwarzf.github.io/katzentarot/{de}/">
  <link rel="alternate" hreflang="en" href="https://schwarzf.github.io/katzentarot/{en}/">
  <link rel="icon" href="{base}assets/favicon.svg" type="image/svg+xml">
  <script>try{{var t=localStorage.getItem('theme');if(t==='dark'||t==='light')document.documentElement.dataset.theme=t}}catch(e){{}}</script>
  <link rel="stylesheet" href="{base}assets/style.css">
  <script src="{base}assets/app.js" defer></script>
</head>
<body data-base="{base}">
  <header>
    <a class="nav" href="{home}">{t['draw']}</a>
    <a href="{base}{other}/" lang="{t['other_lang']}" hreflang="{t['other_lang']}">{t['other_name']}</a>
    <button id="theme" type="button" hidden></button>
  </header>
  <main>
{main}
  </main>
  <footer><p>{t['foot']}</p><p><a href="{base}{PAGES[lang][0][0]}/">{t['imprint']}</a> <a href="{base}{PAGES[lang][1][0]}/">{t['privacy']}</a></p></footer>
</body>
</html>
''',encoding='utf-8')

KEYS=(None,'staebe','kelche','schwerter','muenzen')
for lang,t in T.items():
    sections=''
    for key,(name,about) in zip(KEYS,t['groups']):
        items=''.join(f'''
        <li><a href="{t['home']}#{r['id']}"><img src="{t['base']}cards/{lang}/{r['id']}.svg" alt="" width="700" height="1200" loading="lazy"><span>{html.escape(r[lang+'_name'])}</span></a></li>''' for r in rows if (r['id'].split('-')[0] if not r['id'][0].isdigit() else None)==key)
        sections+=f'''
    <section class="suit">
      <h2>{name}</h2>
      <p>{about}</p>
      <ul class="cards">{items}
      </ul>
    </section>'''
    write(lang,t['dir'],t['other_dir'],t['title'],t['lead'],f"""    <h1>{t['h']}</h1>
    <p class="lead">{t['lead']}</p>{sections}""")
    for folder,body,other in PAGES[lang]:
        name=body[4:body.index('</h1>')]
        write(lang,folder,other,f"{name}: {t['site']}",f"{name}: {t['site']}",f'    <article class="prose">\n{body}\n    </article>')
urls=['','en/']+[f'{d}/' for l in T for d in (T[l]['dir'],*(p[0] for p in PAGES[l]))]
(SITE/'sitemap.xml').write_text('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+''.join(f'  <url><loc>https://schwarzf.github.io/katzentarot/{u}</loc></url>\n' for u in urls)+'</urlset>\n',encoding='utf-8')
print(f'{len(rows)} Karten in 2 Sprachen gebaut')
