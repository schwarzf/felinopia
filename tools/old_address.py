"""Baut die Weiterleitungen für die alte Adresse aus der fertigen Website. Aufruf: python3 tools/old_address.py <Ordner>"""
import re,sys
from pathlib import Path
from address import HOME_URL,OLD_URL
from colours import DARK,LIGHT
from texts import LANGS,LANGUAGE,MOVE,T

SITE=Path(__file__).resolve().parent.parent/'site'
BASE='/'+OLD_URL.split('/',3)[3]
# Leitet mit derselben Seite und allem hinter dem # weiter. Das kann nur JavaScript, ohne hilft die einfache Weiterleitung.
SCRIPT=f"location.replace('{HOME_URL}'+location.pathname.slice({len(BASE)}).replace(/index\\.html$/,'')+location.hash)"
STYLE=f'''body{{margin:0;padding:12vh 1.25rem;background:{LIGHT['ground']};color:{LIGHT['ink']};font:1.1rem/1.6 system-ui,sans-serif;text-align:center}}main{{max-width:34rem;margin:auto}}h1{{line-height:1.2}}a{{color:inherit}}.button{{display:inline-block;margin:.4rem;padding:.7rem 1.2rem;border:1.5px solid {LIGHT['line']};border-radius:2rem;text-decoration:none}}@media(prefers-color-scheme:dark){{body{{background:{DARK['ground']};color:{DARK['ink']}}}}}'''

def language(path): return next((l for l in LANGS if l!='de' and path.startswith(LANGUAGE[l]['home'])),'de')

def page(lang,path,head):
    m=MOVE[lang]
    return f'''<!doctype html>
<html lang="{LANGUAGE[lang]['tag']}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
{head}  <link rel="canonical" href="{HOME_URL}{path}">
  <script>{SCRIPT}</script>
  <noscript><meta http-equiv="refresh" content="0; url={HOME_URL}{path}"></noscript>
  <style>{STYLE}</style>
</head>
<body>
  <main>
    <h1>{m['h']}</h1>
    <p>{m['text']}</p>
    <p><a class="button" href="{HOME_URL}{path}">{m['open']}</a></p>
  </main>
</body>
</html>
'''

def build(folder):
    for source in SITE.rglob('index.html'):
        path=source.parent.relative_to(SITE).as_posix()+'/' if source.parent!=SITE else ''
        head=''.join(re.findall(r'  (?:<title>|<meta (?:name="(?:description|twitter:card)"|property="og:)).*\n',source.read_text(encoding='utf-8')))
        out=folder/path; out.mkdir(parents=True,exist_ok=True)
        (out/'index.html').write_text(page(language(path),path,head),encoding='utf-8')
    (folder/'404.html').write_text(page('de','',f"  <title>{T['de']['site']}</title>\n"),encoding='utf-8')

if __name__=='__main__':
    if len(sys.argv)!=2: sys.exit(__doc__)
    build(Path(sys.argv[1]))
