"""Meldet geänderte Seiten über IndexNow an Bing, Yandex, Naver, Seznam und Yep. Google nimmt nicht teil und liest die Sitemap.

Aufruf: python3 tools/indexnow.py --list <Sitemap vorher> <Sitemap jetzt> nennt die geänderten Seiten, ohne die erste Datei alle.
python3 tools/indexnow.py <Liste> meldet sie nach der Veröffentlichung."""
import json,re,sys,urllib.request
from pathlib import Path
from address import HOME_URL

KEY='0750dfc57906d4e2b2a04b2c2daa9530' # Nicht geheim: Unter derselben Adresse liegt src/<KEY>.txt und belegt, dass die Meldung von hier kommt.

def entries(file): return set(re.findall(r'<loc>([^<]+)</loc>(?:<lastmod>([^<]+)</lastmod>)?',file.read_text(encoding='utf-8'))) if file.exists() else set()

def changed(before,after):
    """Neue, geänderte und verschwundene Seiten"""
    return sorted({url for url,_ in before^after})

if __name__=='__main__':
    if sys.argv[1]=='--list':
        print(*changed(*(entries(Path(file)) for file in sys.argv[2:4])),sep='\n',end=''); sys.exit()
    urls=Path(sys.argv[1]).read_text(encoding='utf-8').split()
    if not urls: print('Nichts geändert, nichts gemeldet'); sys.exit()
    data=json.dumps(dict(host=HOME_URL.split('/')[2],key=KEY,keyLocation=f'{HOME_URL}{KEY}.txt',urlList=urls)).encode()
    with urllib.request.urlopen(urllib.request.Request('https://api.indexnow.org/indexnow',data,{'Content-Type':'application/json; charset=utf-8'}),timeout=30) as answer:
        print(f'{len(urls)} Seiten gemeldet, Antwort {answer.status}')
