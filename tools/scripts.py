"""Findet heraus, welche Skripte eine Seite braucht. In src/assets/*.js nennt window.X, was ein Skript von einem anderen nutzt.

Eine Seite gibt deshalb nur ihr eigenes Skript an, alles andere kommt von selbst dazu und steht davor."""
import re
from basis import ROOT

code={file.name:file.read_text(encoding='utf-8') for file in sorted((ROOT/'src/assets').glob('*.js'))}
# deck.js und labels.js entstehen beim Bau, je Sprache eines
offers={'DECK':'deck.js','LABELS':'labels.js'}|{name:file for file,text in code.items() for name in re.findall(r'^window\.([A-Z]\w*) = ',text,re.M)}

def needs(file):
    """Skripte, die vorher da sein müssen: window.Days oder const { Days, Notes } = window;"""
    names=[name for one,several in re.findall(r'\bwindow\.([A-Z]\w*)|\{([^{}]*)\} = window;',code.get(file,'')) for name in ([one] if one else re.findall(r'\w+',several))]
    unknown=set(names)-offers.keys(); assert not unknown, f'{file}: kein Skript bietet {", ".join(sorted(unknown))}'
    return [offers[name] for name in dict.fromkeys(names) if offers[name]!=file]
def ordered(wanted):
    """Die gewünschten Skripte samt allem, was sie brauchen, in der richtigen Reihenfolge"""
    out=[]
    def add(file,waiting=()):
        assert file not in waiting, f'{" und ".join(waiting)} brauchen sich gegenseitig'
        if file in out: return
        for other in needs(file): add(other,(*waiting,file))
        out.append(file)
    for file in wanted: add(file)
    return out
