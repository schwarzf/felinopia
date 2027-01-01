"""Texte aller Sprachen, eine Datei je Sprache. T['de'] sind zum Beispiel die gemeinsamen Texte auf Deutsch.

Eine neue Sprache braucht eine Datei hier, einen Eintrag in LANGS sowie data/cards/<Sprache>.tsv, data/topics/<Sprache>.tsv, data/diary/<Tag>/<Sprache>.md und data/legal/<Sprache>/.
"""
import importlib,re

LANGS=('de','en','fr','es','pt','it')

def typography(lang,value):
    """Im Französischen steht vor ? ! : ; und in Anführungszeichen ein Leerzeichen, an dem keine Zeile umbrechen darf."""
    if lang!='fr': return value
    if isinstance(value,str): return re.sub(r'(?<=«) | (?=[?!:;»%])','\u00a0',value)
    if isinstance(value,dict): return {k:typography(lang,v) for k,v in value.items()}
    if isinstance(value,(tuple,list)): return tuple(typography(lang,v) for v in value)
    return value

def shape(value):
    """Aufbau ohne die Texte: So fällt auf, wenn in einer Sprache etwas fehlt."""
    if isinstance(value,dict): return {k:shape(v) for k,v in value.items()}
    if isinstance(value,(tuple,list)): return [shape(v) for v in value]
    return type(value).__name__

modules={lang:importlib.import_module(f'texts.{lang}') for lang in LANGS}
# Jeder Abschnitt in Großbuchstaben, den die Sprachdateien enthalten, lässt sich von hier importieren: from texts import T,HOME
def sections(lang): return [name for name in vars(modules[lang]) if name.isupper()]
for lang in LANGS: assert sections(lang)==sections('de'), f'{lang}: andere Abschnitte als in de'
for section in sections('de'):
    for lang in LANGS: assert shape(getattr(modules[lang],section))==shape(getattr(modules['de'],section)), f'{section}: {lang} ist anders aufgebaut als de'
    globals()[section]={lang:typography(lang,getattr(modules[lang],section)) for lang in LANGS}
