'use strict';

// Auf jeder Seite: Sprache, Hell-Dunkel-Umschalter, Teilen und das Feld der eigenen Katze.
window.Page = (() => {
  const root = document.documentElement;
  const lang = root.lang.slice(0, 2); // Kürzel für Dateien, „pt-BR“ wird zu „pt“
  const { base } = document.body.dataset;
  const LABELS = window.LABELS.page;

  // Adressen der Startseite und der Kartenseiten in der Sprache dieser Seite
  const home = `${base}${lang === 'de' ? '' : `${lang}/`}`;
  const cardUrl = ({ path }) => `${home}${LABELS.cards}/${path}/`;

  // Gruppe einer Karte: die Farbe oder „major“ für die großen Arkana
  const suitOf = (id) => (/^\d/.test(id) ? 'major' : id.split('-')[0]);

  // Schreibt einen Tag aus, ob als Date oder als '2027-01-05'. Gerechnet wird mittags, damit keine Zeitumstellung das Datum verschiebt.
  const dateWriter = (options) => {
    const format = new Intl.DateTimeFormat(lang === 'en' ? 'en-GB' : root.lang, options);
    return (day) => format.format(typeof day === 'string' ? new Date(`${day}T12:00:00`) : day);
  };

  // Setzt Werte in einen Text mit Platzhaltern wie {name} ein.
  const fill = (text, values) => text.replace(/\{(\w+)\}/g, (_, key) => values[key]);

  // Hell und dunkel: Ohne eigene Wahl gilt die Einstellung des Geräts.
  const themeButton = document.getElementById('theme');
  const systemDark = matchMedia('(prefers-color-scheme: dark)');
  const metas = document.querySelectorAll('meta[name=theme-color]');
  const isDark = () => (root.dataset.theme ? root.dataset.theme === 'dark' : systemDark.matches);
  const labelTheme = () => {
    themeButton.textContent = isDark() ? LABELS.toLight : LABELS.toDark;
    // Die Leiste des Browsers richtet sich sonst nur nach dem Gerät.
    if (root.dataset.theme) for (const meta of metas) meta.content = getComputedStyle(root).getPropertyValue('--ground').trim();
  };
  themeButton.addEventListener('click', () => {
    root.dataset.theme = isDark() ? 'light' : 'dark';
    try { localStorage.setItem('theme', root.dataset.theme); } catch { /* Speicher gesperrt: Wahl gilt nur für diese Seite */ }
    labelTheme();
  });
  systemDark.addEventListener('change', labelTheme);
  labelTheme();
  themeButton.hidden = false;

  const titleWithCat = (cat, name) => (cat?.name
    ? fill(LABELS.named, { name: cat.name, card: name }) : name);

  // Teilen-Menü, sonst Zwischenablage, sonst ein Feld mit dem Link: Eingebettete Browser sperren oft eines davon.
  const enableShare = (button, describe) => button.addEventListener('click', async () => {
    const data = describe();
    hideLink(button);
    if (navigator.share) {
      try { await navigator.share(data); return; } catch (error) { if (error.name === 'AbortError') return; }
    }
    await copyLink(button, data);
  });
  const copyLink = async (button, data) => {
    hideLink(button);
    try {
      await navigator.clipboard.writeText(data.text ? `${data.text} ${data.url}` : data.url);
      button.textContent = LABELS.copied;
    } catch {
      const field = Object.assign(document.createElement('input'), { className: 'link', type: 'text', readOnly: true, value: data.url });
      field.setAttribute('aria-label', data.label ?? LABELS.link);
      button.parentElement.after(field);
      field.focus();
      field.select();
    }
  };
  const hideLink = (button) => {
    button.textContent = button.dataset.label;
    if (button.parentElement.nextElementSibling?.matches('.link')) button.parentElement.nextElementSibling.remove();
  };

  // Teilt nur die Datei: Mit Text daneben lehnen manche iPhones das Teilen ab. Wer abbricht, bekommt keine Fehlermeldung.
  const shareFile = async (file) => {
    try { await navigator.share({ files: [file] }); return true; } catch (error) { return error.name === 'AbortError'; }
  };

  // Schreibt Karten und Katze hinter die Adresse, auch in die Links zu den anderen Sprachen. Leer: nichts davon.
  const languages = document.querySelector('.languages');
  const translations = [...languages.querySelectorAll('[hreflang]')].map((link) => ({ link, url: link.getAttribute('href') }));
  const setHash = (hash) => {
    history.replaceState(null, '', hash || location.pathname);
    for (const { link, url } of translations) link.href = url + hash;
  };

  // Die Sprachauswahl schließt sich, wenn man woanders hintippt oder Escape drückt.
  addEventListener('click', ({ target }) => { if (!languages.contains(target)) languages.open = false; });
  languages.addEventListener('keydown', ({ key }) => {
    if (key !== 'Escape' || !languages.open) return;
    languages.open = false;
    languages.querySelector('summary').focus();
  });

  // Felder für die eigenen Katzen: zeigen, welche gespeichert ist.
  const describeCat = async (own) => {
    const isSecond = own.dataset.slot === '1';
    const cat = window.OwnCat.load(isSecond ? 1 : 0);
    if (!cat) return;
    own.querySelector('h2').textContent = fill(isSecond ? LABELS.joining : LABELS.starring, { name: cat.name || (isSecond ? LABELS.second : LABELS.unnamed) });
    own.querySelector('p').textContent = isSecond ? LABELS.place : LABELS.note;
    own.querySelector('a').textContent = LABELS.change;
    try { own.querySelector('img').src = await window.OwnCat.portrait(base, cat, 'body'); } catch { /* Vorlage nicht geladen: Beispielkatze bleibt stehen */ }
  };
  document.querySelectorAll('.own').forEach(describeCat);

  // Als App auf dem Startbildschirm geöffnet? Safari meldet das auf iPhone und iPad auf eigene Art.
  const isApp = navigator.standalone === true || matchMedia('(display-mode: standalone)').matches;

  return { lang, base, home, cardUrl, suitOf, dateWriter, fill, titleWithCat, enableShare, shareFile, copyLink, hideLink, setHash, isApp };
})();
