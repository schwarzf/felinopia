"""Baut die Weiterleitungen für die alte Adresse aus der fertigen Website. Aufruf: python3 tools/old_address.py <Ordner>

Eine einfache Weiterleitung auf dem Server würde Album, Tagebuch und eigene Katze zurücklassen, weil jede Adresse
ihren eigenen Browserspeicher hat. Deshalb übergibt old-address.js die Einträge an umzug.html unter der neuen.
"""
import re,shutil,sys
from pathlib import Path
from address import HOME_URL,OLD_URL
from texts import APP,LANGS,LANGUAGE,MOVE,T

TOOLS=Path(__file__).resolve().parent
SITE=TOOLS.parent/'site'
STYLE='''body{margin:0;padding:12vh 1.25rem;background:#f1e8d4;color:#15233f;font:1.1rem/1.6 system-ui,sans-serif;text-align:center}main{max-width:34rem;margin:auto}h1{line-height:1.2}a{color:inherit}.button,button{display:inline-block;margin:.4rem;padding:.7rem 1.2rem;border:1.5px solid #b98f45;border-radius:2rem;background:none;color:inherit;font:inherit;text-decoration:none;cursor:pointer}[hidden]{display:none}@media(prefers-color-scheme:dark){body{background:#0b1222;color:#f3e6c8}}'''

def language(path): return next((l for l in LANGS if l!='de' and path.startswith(LANGUAGE[l]['home'])),'de')

def page(lang,path,head,script):
    m=MOVE[lang]
    return f'''<!doctype html>
<html lang="{LANGUAGE[lang]['tag']}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
{head}  <link rel="canonical" href="{HOME_URL}{path}">
  <script src="{script}"></script>
  <noscript><meta http-equiv="refresh" content="0; url={HOME_URL}{path}"></noscript>
  <style>{STYLE}</style>
</head>
<body>
  <main>
    <h1>{m['h']}</h1>
    <p>{m['text']}</p>
    <p id="app" hidden>{m['app']}</p>
    <p><a class="button" id="open" href="{HOME_URL}{path}" data-app="{APP[lang]['dir']}/">{m['open']}</a> <button id="copy" type="button" data-done="{m['copied']}" data-failed="{m['failed']}" hidden>{m['copy']}</button></p>
    <p role="status"></p>
  </main>
</body>
</html>
'''

def build(folder):
    base='/'+OLD_URL.split('/',3)[3]
    for source in SITE.rglob('index.html'):
        path=source.parent.relative_to(SITE).as_posix()+'/' if source.parent!=SITE else ''
        head=''.join(re.findall(r'  (?:<title>|<meta (?:name="(?:description|twitter:card)"|property="og:)).*\n',source.read_text(encoding='utf-8')))
        out=folder/path; out.mkdir(parents=True,exist_ok=True)
        (out/'index.html').write_text(page(language(path),path,head,'../'*path.count('/')+'umzug.js'),encoding='utf-8')
    (folder/'404.html').write_text(page('de','',f"  <title>{T['de']['site']}</title>\n",f'{base}umzug.js'),encoding='utf-8')
    shutil.copy(TOOLS/'old-address.js',folder/'umzug.js')

if __name__=='__main__':
    if len(sys.argv)!=2: sys.exit(__doc__)
    build(Path(sys.argv[1]))
