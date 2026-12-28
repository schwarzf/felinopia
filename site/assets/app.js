'use strict';

const root = document.documentElement;
const lang = root.lang === 'en' ? 'en' : 'de';
const base = document.body.dataset.base;

const LABELS = {
  de: { toDark: 'Dunkler Modus', toLight: 'Heller Modus', open: '„', close: '“', as: '{name} als „{card}“', share: 'Karte teilen', copied: 'Link kopiert', make: 'Mit der eigenen Katze ziehen', drawing: 'Du ziehst mit {name}.', unnamed: 'deiner Katze', change: 'Katze ändern' },
  en: { toDark: 'Dark mode', toLight: 'Light mode', open: '“', close: '”', as: '{name} as {card}', share: 'Share card', copied: 'Link copied', make: 'Draw with your own cat', drawing: 'You are drawing with {name}.', unnamed: 'your cat', change: 'Change cat' },
}[lang];

// Hell und dunkel: Ohne eigene Wahl gilt die Einstellung des Geräts.
const themeButton = document.getElementById('theme');
const systemDark = matchMedia('(prefers-color-scheme: dark)');
const isDark = () => (root.dataset.theme ? root.dataset.theme === 'dark' : systemDark.matches);
const labelTheme = () => { themeButton.textContent = isDark() ? LABELS.toLight : LABELS.toDark; };
themeButton.addEventListener('click', () => {
  root.dataset.theme = isDark() ? 'light' : 'dark';
  try { localStorage.setItem('theme', root.dataset.theme); } catch { /* Speicher gesperrt: Wahl gilt nur für diese Seite */ }
  labelTheme();
});
systemDark.addEventListener('change', labelTheme);
labelTheme();
themeButton.hidden = false;

const titleWithCat = (cat, name) => (cat?.name
  ? LABELS.as.replace(/\{(\w+)\}/g, (_, key) => (key === 'name' ? cat.name : name)) : name);

const enableShare = (button, describe) => button.addEventListener('click', async () => {
  const data = describe();
  try {
    if (navigator.share) await navigator.share(data);
    else { await navigator.clipboard.writeText(data.url); button.textContent = LABELS.copied; }
  } catch { /* Teilen abgebrochen oder nicht erlaubt: Der Link steht in der Adresszeile */ }
});

// Seite einer einzelnen Karte: Eine gespeicherte eigene Katze übernimmt auch hier die Hauptrolle.
const cardPage = document.querySelector('[data-card]');
if (cardPage) {
  const { load, toHash, render } = window.OwnCat;
  const { card: id, name } = cardPage.dataset;
  const title = cardPage.querySelector('h1');
  const share = document.getElementById('share');
  const home = new URL(`${base}${lang === 'en' ? 'en/' : ''}`, location.href);
  let shown = null;
  const cat = load();
  if (cat) {
    render(base, id, cat, name).then((src) => {
      shown = cat;
      const picture = cardPage.querySelector('.card img');
      picture.src = src;
      title.textContent = titleWithCat(cat, name);
      picture.alt = title.textContent;
    }).catch(() => { /* Vorlage nicht geladen: normale Karte bleibt stehen */ });
  }
  enableShare(share, () => ({ title: title.textContent, url: shown ? home.href + toHash(id, shown) : location.href }));
  share.hidden = false;
}

// Karten ziehen: nur auf der Startseite. Karte und eigene Katze stehen im Link, damit man sie teilen kann.
const deck = document.getElementById('deck');
if (deck) {
  const { load, toHash, fromHash, render } = window.OwnCat;
  const reading = document.getElementById('reading');
  const share = document.getElementById('share');
  const picks = [...deck.querySelectorAll('.pick')];
  const languageLink = document.querySelector('header [hreflang]');
  const languageUrl = languageLink.getAttribute('href');
  let drawn = [];
  let latest = 0;

  const shuffle = () => {
    const pool = [...window.DECK];
    drawn = picks.map(() => pool.splice(Math.floor(Math.random() * pool.length), 1)[0]);
  };

  const describeCat = () => {
    const cat = load();
    document.getElementById('who').textContent = cat ? LABELS.drawing.replace('{name}', () => cat.name || LABELS.unnamed) : '';
    document.getElementById('make').textContent = cat ? LABELS.change : LABELS.make;
  };

  const show = async (card, cat) => {
    const run = ++latest;
    const [name, quote, meaning, image, detail, question] = card[lang];
    let src = `${base}cards/${lang}/${card.id}.svg`;
    let shown = cat;
    if (cat) {
      try { src = await render(base, card.id, cat, name); } catch { shown = null; /* Vorlage nicht geladen: normale Karte zeigen */ }
      if (run !== latest) return;
    }
    const title = titleWithCat(shown, name);
    const front = reading.querySelector('.front');
    front.src = src;
    front.alt = title;
    reading.querySelector('h2').textContent = title;
    reading.querySelector('blockquote').textContent = LABELS.open + quote + LABELS.close;
    for (const [part, text] of Object.entries({ meaning, image, detail, question })) reading.querySelector(`.${part}`).textContent = text;
    share.textContent = LABELS.share;
    deck.hidden = true;
    reading.hidden = false;
    const hash = toHash(card.id, cat);
    history.replaceState(null, '', hash);
    languageLink.href = languageUrl + hash;
  };

  const showDeck = () => {
    latest += 1;
    shuffle();
    reading.hidden = true;
    deck.hidden = false;
    history.replaceState(null, '', location.pathname);
    languageLink.href = languageUrl;
  };

  // Eine Katze aus einem geteilten Link wird nur gezeigt, nicht gespeichert.
  const readLink = () => {
    const { id, cat } = fromHash(location.hash);
    const card = window.DECK.find((entry) => entry.id === id);
    if (card) show(card, cat ?? load()); else showDeck();
  };

  picks.forEach((button, index) => button.addEventListener('click', async () => {
    await show(drawn[index], load());
    reading.querySelector('h2').focus({ preventScroll: true });
    if (reading.getBoundingClientRect().top < 0) reading.scrollIntoView();
  }));
  document.getElementById('again').addEventListener('click', () => {
    showDeck();
    picks[0].focus({ preventScroll: true });
  });
  enableShare(share, () => ({ title: reading.querySelector('h2').textContent, url: location.href }));
  addEventListener('hashchange', readLink);
  addEventListener('pageshow', describeCat);
  describeCat();
  readLink();
}
