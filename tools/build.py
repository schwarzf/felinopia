"""Baut Kartenbilder, Kartendaten und alle Seiten. Aufruf: python3 tools/build.py"""
import pages,pictures

pictures.build()
pages.build()
print(f'{len(pages.rows)} Karten in {len(pages.LANGS)} Sprachen gebaut')
