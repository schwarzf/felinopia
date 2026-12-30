"""Letzter Schritt des Baus, wenn alle Seiten da sind: Stempel für frische Dateien, Sitemap, robots.txt."""
import datetime,hashlib,re
from address import HOME_URL
from deck import SITE

def stamp():
    """Ändert sich Programm oder Gestaltung, laden Browser alles neu statt der gespeicherten Fassung."""
    files=sorted(f.relative_to(SITE).as_posix() for f in (*(f for f in (SITE/'assets').iterdir() if f.suffix in ('.css','.js','.json')),*(SITE/'assets/meows').iterdir(),*(SITE/'cards/own').iterdir()))
    version=hashlib.sha256(b''.join((SITE/f).read_bytes() for f in files)).hexdigest()[:10]
    for page in SITE.rglob('index.html'):
        text=re.sub(r'(="[^"]*assets/[\w-]+\.(?:css|js))"',rf'\1?v={version}"',page.read_text(encoding='utf-8'))
        page.write_text(re.sub(r'<body data-base="[^"]*"',rf'\g<0> data-version="{version}"',text),encoding='utf-8')

def content(text):
    """Prüfzahl dessen, was Besucher auf einer Seite lesen, ohne Rahmen und Fassung der Dateien"""
    seen=re.findall(r'<title>.*?</title>|<meta name="description"[^>]*>|<main>.*</main>',re.sub(r'\?v=\w+','',text),re.S)
    return hashlib.sha256(''.join(seen).encode()).hexdigest()[:12]

ENTRY=re.compile(r'<loc>([^<]+)</loc><lastmod>([^<]+)</lastmod></url>(?:<!--(\w+)-->)?')
def sitemap(published,target=SITE/'sitemap.xml'):
    """Nennt jede Seite und den Zeitpunkt, zu dem sich ihr Inhalt zuletzt geändert hat. Die Uhrzeit zählt, damit indexnow.py auch die zweite Änderung eines Tages bemerkt. published: Text der veröffentlichten Sitemap. Dort steht zu jeder Seite auch die Prüfzahl ihres Inhalts."""
    known={url:(moment,mark) for url,moment,mark in ENTRY.findall(published)}
    now=datetime.datetime.now(datetime.timezone.utc).isoformat(timespec='seconds'); lines=[]
    for page in sorted(SITE.rglob('index.html'),key=lambda f:(len(f.parts),f)):
        path=page.parent.relative_to(SITE).as_posix(); url=HOME_URL+('' if path=='.' else path+'/')
        mark=content(page.read_text(encoding='utf-8')); moment,before=known.get(url,(now,mark))
        lines.append(f'  <url><loc>{url}</loc><lastmod>{moment if before in ("",mark) else now}</lastmod></url><!--{mark}-->\n')
    target.write_text('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+''.join(lines)+'</urlset>\n',encoding='utf-8')

def robots():
    (SITE/'robots.txt').write_text(f'User-agent: *\nAllow: /\n\nSitemap: {HOME_URL}sitemap.xml\n',encoding='utf-8')

def finish(published): stamp(); sitemap(published); robots()
