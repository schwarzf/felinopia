'use strict';

// Auf jeder Seite: Sprache, Hell-Dunkel-Umschalter und Teilen.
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
    const label = isDark() ? LABELS.toLight : LABELS.toDark;
    themeButton.setAttribute('aria-label', label);
    themeButton.title = label;
    themeButton.classList.toggle('dark', isDark()); // Mond oder Sonne (style.css)
    // Die Leiste des Browsers richtet sich sonst nur nach dem Gerät.
    if (root.dataset.theme) for (const meta of metas) meta.content = getComputedStyle(root).getPropertyValue('--ground').trim();
  };
  themeButton.addEventListener('click', () => {
    root.dataset.theme = isDark() ? 'light' : 'dark';
    window.Common.write('theme', root.dataset.theme); // Ist der Speicher gesperrt, gilt die Wahl nur für diese Seite.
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
  // Die gewählte Sprache gilt auch, wenn man später wieder felinopia.com öffnet (ARRIVAL in tools/layout.py).
  for (const { link } of translations) link.addEventListener('click', () => window.Common.write('language', link.lang.slice(0, 2)));
  const setHash = (hash) => {
    history.replaceState(null, '', hash || location.pathname);
    for (const { link, url } of translations) link.href = url + hash;
  };

  // Die Auswahl von Sprache und Legung schließt sich, wenn man woanders hintippt oder Escape drückt.
  for (const list of document.querySelectorAll('.languages, .choice')) {
    addEventListener('click', ({ target }) => { if (!list.contains(target)) list.open = false; });
    addEventListener('keydown', ({ key }) => {
      if (key !== 'Escape' || !list.open) return;
      list.open = false;
      list.querySelector('summary').focus();
    });
  }

  // Als App auf dem Startbildschirm geöffnet? Safari meldet das auf iPhone und iPad auf eigene Art.
  const isApp = navigator.standalone === true || matchMedia('(display-mode: standalone)').matches;

  return { lang, base, home, cardUrl, suitOf, dateWriter, fill, titleWithCat, enableShare, shareFile, copyLink, hideLink, setHash, isApp };
})();
