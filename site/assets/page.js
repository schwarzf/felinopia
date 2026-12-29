'use strict';

// Auf jeder Seite: Sprache, Hell-Dunkel-Umschalter, Teilen und das Feld der eigenen Katze.
window.Page = (() => {
  const root = document.documentElement;
  const lang = root.lang === 'en' ? 'en' : 'de';
  const { base } = document.body.dataset;
  const LABELS = {
    de: {
      toDark: 'Dunkler Modus',
      toLight: 'Heller Modus',
      as: '{name} als „{card}“',
      copied: 'Link kopiert',
      link: 'Link zur Karte',
      starring: '{name} spielt die Hauptrolle',
      unnamed: 'Deine Katze',
      note: 'Du siehst sie auf jeder Karte, die du ziehst.',
      change: 'Katze ändern',
    },
    en: {
      toDark: 'Dark mode',
      toLight: 'Light mode',
      as: '{name} as {card}',
      copied: 'Link copied',
      link: 'Link to the card',
      starring: '{name} is playing the leading role',
      unnamed: 'Your cat',
      note: 'You will see it on every card you draw.',
      change: 'Change cat',
    },
  }[lang];

  // Adressen der Startseite und der Kartenseiten in der Sprache dieser Seite
  const home = `${base}${lang === 'en' ? 'en/' : ''}`;
  const cardUrl = ({ path }) => `${home}${lang === 'en' ? 'cards' : 'karten'}/${path[lang]}/`;

  // Gruppe einer Karte: die Farbe oder „major“ für die großen Arkana
  const suitOf = (id) => (/^\d/.test(id) ? 'major' : id.split('-')[0]);

  // Schreibt einen Tag aus, ob als Date oder als '2027-01-05'. Gerechnet wird mittags, damit keine Zeitumstellung das Datum verschiebt.
  const dateWriter = (options) => {
    const format = new Intl.DateTimeFormat(lang === 'en' ? 'en-GB' : 'de-DE', options);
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
    ? fill(LABELS.as, { name: cat.name, card: name }) : name);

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

  // Feld „Deine Katze auf den Karten“: zeigt die gespeicherte Katze.
  const own = document.querySelector('.own');
  const describeCat = async () => {
    const cat = window.OwnCat.load();
    if (!cat) return;
    own.querySelector('h2').textContent = fill(LABELS.starring, { name: cat.name || LABELS.unnamed });
    own.querySelector('p').textContent = LABELS.note;
    own.querySelector('a').textContent = LABELS.change;
    try { own.querySelector('img').src = await window.OwnCat.portrait(base, cat, 'body'); } catch { /* Vorlage nicht geladen: Beispielkatze bleibt stehen */ }
  };
  if (own) describeCat();

  // Als App auf dem Startbildschirm geöffnet? Safari meldet das auf iPhone und iPad auf eigene Art.
  const isApp = navigator.standalone === true || matchMedia('(display-mode: standalone)').matches;

  return { lang, base, home, cardUrl, suitOf, dateWriter, fill, titleWithCat, enableShare, copyLink, hideLink, isApp };
})();
