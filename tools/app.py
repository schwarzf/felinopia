"""Manifest für den Startbildschirm und Kalenderdateien für die tägliche Erinnerung."""
import json
from deck import SITE,LANGS
from texts import APP

TIMES=[f'{h:02}{m}' for h in range(6,23) for m in ('00','30')][:-1] # 6 bis 22 Uhr
FIRST_DAY='20261229' # fester Beginn, damit jeder Bau dieselben Dateien ergibt

def manifest(lang):
    """Die Symbole zeichnet tools/icons.js."""
    icon=lambda name,size,**more: {'src':f'icons/{name}-{size}.png','sizes':f'{size}x{size}','type':'image/png',**more}
    data={'id':'../' if lang=='de' else '../en/','name':APP[lang]['short'],'short_name':APP[lang]['short'],'description':APP[lang]['about'],'lang':lang,
      'start_url':'../' if lang=='de' else '../en/','scope':'../','display':'standalone','background_color':'#f1e8d4','theme_color':'#f1e8d4',
      'icons':[icon('app',192),icon('app',512),icon('maskable',512,purpose='maskable')]}
    (SITE/f'assets/app-{lang}.webmanifest').write_text(json.dumps(data,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')

def fold(line):
    """Kalenderdateien erlauben höchstens 75 Byte je Zeile, Fortsetzungen beginnen mit einem Leerzeichen."""
    out,size='',0
    for c in line:
        n=len(c.encode())
        if size+n>75: out+='\r\n '; size=1
        out+=c; size+=n
    return out
def escape(text): return text.replace('\\','\\\\').replace(',','\\,').replace(';','\\;')

def reminders(lang,url):
    """Eine Datei je Uhrzeit: Im Browser erzeugte Dateien öffnet das iPhone nicht zuverlässig."""
    a=APP[lang]; folder=SITE/a['dir']/a['reminders']; folder.mkdir(parents=True,exist_ok=True)
    for time in TIMES:
        lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Katzentarot//Karte des Tages//DE','CALSCALE:GREGORIAN','METHOD:PUBLISH','BEGIN:VEVENT',
          f'UID:karte-des-tages-{lang}-{time}@schwarzf.github.io','DTSTAMP:20261228T120000Z',f'DTSTART:{FIRST_DAY}T{time}00','DURATION:PT5M','RRULE:FREQ=DAILY',
          f"SUMMARY:{escape(a['event'])}",f"DESCRIPTION:{escape(a['note'].format(url))}",'TRANSP:TRANSPARENT',
          'BEGIN:VALARM','ACTION:DISPLAY',f"DESCRIPTION:{escape(a['event'])}",'TRIGGER:PT0S','END:VALARM','END:VEVENT','END:VCALENDAR']
        (folder/f'{time}.ics').write_bytes(''.join(fold(l)+'\r\n' for l in lines).encode())
