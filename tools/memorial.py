"""Erinnerungskarte für eine verstorbene Katze. Ruhig, ohne Scherze, ohne Verweise auf anderes."""
import html
from layout import choice,folders,up,write
from texts import T,MEMORIAL

def page(lang):
    m=MEMORIAL[lang]; path=m['dir']+'/'; base=up(path)
    lines=''.join(f'''
          <label><input type="radio" name="line" value="{html.escape(line)}"{' checked' if i==0 else ''}> <span>{line}</span></label>''' for i,line in enumerate(m['lines']))
    looks=''.join(choice(lang,key,options) for key,options in (('coat','coats'),('pattern','patterns'),('hair','hairs'),('age','ages')))
    data=''.join(f' data-{k}="{html.escape(m[k])}"' for k in ('heading','alt','file','failed','unshared'))
    write(lang,folders(MEMORIAL),f"{m['title']} | {T[lang]['site']}",m['about'],f'''    <h1>{m['h']}</h1>
    <p class="lead">{m['lead']}</p>
    <noscript><p>{m['noscript']}</p><style>.studio, .which {{ display: none !important; }}</style></noscript>
    <div class="studio memorial" hidden>
      <div class="stage"><img id="keepsake-picture" src="{base}cards/own/memorial.svg" alt="{m['alt']}" width="1080" height="1350"></div>
      <form id="keepsake">
        <label class="name" for="name">{m['name']}</label>
        <input type="text" id="name" name="name" maxlength="16" autocomplete="off" spellcheck="false">
        <label class="name" for="lifetime">{m['years']} <small>{m['years_hint']}</small></label>
        <input type="text" id="lifetime" name="years" maxlength="24" autocomplete="off" spellcheck="false">
        <fieldset class="words">
          <legend class="name">{m['words']}</legend>{lines}
          <label><input type="radio" name="line" value=""> <span>{m['own']}</span></label>
          <input type="text" name="own" maxlength="90" autocomplete="off" aria-label="{m['own_label']}">
        </fieldset>{looks}
        <p class="actions"><button id="share-keepsake" type="button" hidden>{m['share']}</button> <a id="save-keepsake" class="waiting">{m['save']}</a></p>
        <p class="hint" role="status"></p>
        <p class="hint">{m['hint']}</p>
      </form>
    </div>
    <p class="comfort">{m['help']}</p>''',('memorial.js',),data,foot='',counted=False)
