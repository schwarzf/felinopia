"""Baut die Website aus src/, data/ und tools/ neu nach site/.

Aufruf: python3 tools/build.py [veröffentlichte Sitemap]. Aus ihr stammen die Änderungsdaten unveränderter Seiten, ohne sie gilt überall jetzt."""
import shutil,sys
from pathlib import Path
import finish,pages,pictures
from deck import ROOT,SITE

published=Path(sys.argv[1]) if len(sys.argv)>1 else None
shutil.rmtree(SITE,ignore_errors=True)
shutil.copytree(ROOT/'src',SITE)
pictures.build()
pages.build()
finish.finish(published.read_text(encoding='utf-8') if published and published.exists() else '')
print(f'{len(pages.ids)} Karten in {len(pages.LANGS)} Sprachen gebaut')
