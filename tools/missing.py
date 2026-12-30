"""Fehlerseite 404.html. GitHub Pages zeigt sie unter jeder Adresse, die es nicht gibt, deshalb beginnen alle Verweise mit /."""
import html
from deck import SITE,cards
from texts import CARD,LABELS,LANGS,LANGUAGE,MISSING,T

FOOL='00-narr' # Der Narr läuft los, ohne auf den Weg zu achten.

def section(lang):
    t,m,fool=T[lang],MISSING[lang],{k:html.escape(v) for k,v in cards[lang][FOOL].items()}; opening,closing=(LABELS[lang]['draw'][k] for k in ('open','close'))
    return f'''    <article class="reading" lang="{LANGUAGE[lang]['tag']}">
      <div class="card"><img src="/cards/{lang}/{FOOL}.svg" alt="{CARD[lang]['alt'].format(fool['name'])}" width="700" height="1200" loading="lazy"></div>
      <div class="text">
        <h1>{m['h']}</h1>
        <blockquote>{opening}{fool['quote']}{closing}</blockquote>
        <p>{m['text']}</p>
        <p class="actions"><a href="/{LANGUAGE[lang]['home']}">{t['draw']}</a> <a href="/{t['dir']}/">{t['h']}</a></p>
      </div>
    </article>'''

def page():
    """Enthält alle Sprachen, missing.js zeigt davon die passende. Ohne JavaScript stehen sie untereinander."""
    (SITE/'404.html').write_text(f'''<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>{MISSING['en']['h']} | Felinopia</title>
  <meta name="robots" content="noindex">
  <link rel="icon" href="/assets/favicon.svg" type="image/svg+xml">
  <script>try{{var t=localStorage.getItem('theme');if(t==='dark'||t==='light')document.documentElement.dataset.theme=t}}catch(e){{}}</script>
  <link rel="stylesheet" href="/assets/style.css">
</head>
<body>
  <main class="missing">
{chr(10).join(section(lang) for lang in LANGS)}
  </main>
  <script src="/assets/missing.js"></script>
</body>
</html>
''',encoding='utf-8')
