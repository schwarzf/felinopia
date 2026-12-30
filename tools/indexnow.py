"""Meldet geänderte Seiten über IndexNow an Bing, Yandex, Naver, Seznam und Yep. Google nimmt nicht teil und liest die Sitemap.

Aufruf: python3 tools/indexnow.py [Sitemap vor der Veröffentlichung]. Ohne sie werden alle Seiten gemeldet."""
import json,re,sys,urllib.request
from pathlib import Path
from address import HOME_URL

SITE=Path(__file__).resolve().parent.parent/'site'
KEY='0750dfc57906d4e2b2a04b2c2daa9530' # Nicht geheim: Unter derselben Adresse liegt site/<KEY>.txt und belegt, dass die Meldung von hier kommt.

def entries(file): return set(re.findall(r'<loc>([^<]+)</loc>(?:<lastmod>([^<]+)</lastmod>)?',file.read_text(encoding='utf-8'))) if file.exists() else set()

def changed(before,after):
    """Neue, geänderte und verschwundene Seiten"""
    return sorted({url for url,_ in before^after})

if __name__=='__main__':
    urls=changed(entries(Path(sys.argv[1])) if len(sys.argv)>1 else set(),entries(SITE/'sitemap.xml'))
    if not urls:
        print('Nichts geändert, nichts gemeldet')
        sys.exit()
    data=json.dumps(dict(host=HOME_URL.split('/')[2],key=KEY,keyLocation=f'{HOME_URL}{KEY}.txt',urlList=urls)).encode()
    with urllib.request.urlopen(urllib.request.Request('https://api.indexnow.org/indexnow',data,{'Content-Type':'application/json; charset=utf-8'}),timeout=30) as answer:
        print(f'{len(urls)} Seiten gemeldet, Antwort {answer.status}')
