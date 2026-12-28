'use strict';

const root = document.documentElement;
const lang = root.lang === 'en' ? 'en' : 'de';
const base = document.body.dataset.base;

const LABELS = {
  de: { toDark: 'Dunkler Modus', toLight: 'Heller Modus', open: '„', close: '“' },
  en: { toDark: 'Dark mode', toLight: 'Light mode', open: '“', close: '”' },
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

// Karten ziehen: nur auf der Startseite. Die Karte steht im Link, damit man sie teilen kann.
const deck = document.getElementById('deck');
if (deck) {
  const reading = document.getElementById('reading');
  const picks = [...deck.querySelectorAll('.pick')];
  const languageLink = document.querySelector('header [hreflang]');
  const languageUrl = languageLink.getAttribute('href');
  let drawn = [];

  const shuffle = () => {
    const pool = [...window.DECK];
    drawn = picks.map(() => pool.splice(Math.floor(Math.random() * pool.length), 1)[0]);
  };

  const show = (card) => {
    const [name, quote, meaning] = card[lang];
    const front = reading.querySelector('.front');
    front.src = `${base}cards/${lang}/${card.id}.svg`;
    front.alt = name;
    reading.querySelector('h2').textContent = name;
    reading.querySelector('blockquote').textContent = LABELS.open + quote + LABELS.close;
    reading.querySelector('.meaning').textContent = meaning;
    deck.hidden = true;
    reading.hidden = false;
    history.replaceState(null, '', `#${card.id}`);
    languageLink.href = `${languageUrl}#${card.id}`;
  };

  const showDeck = () => {
    shuffle();
    reading.hidden = true;
    deck.hidden = false;
    history.replaceState(null, '', location.pathname);
    languageLink.href = languageUrl;
  };

  const readLink = () => {
    const card = window.DECK.find(({ id }) => id === location.hash.slice(1));
    if (card) show(card); else showDeck();
  };

  picks.forEach((button, index) => button.addEventListener('click', () => {
    show(drawn[index]);
    reading.querySelector('h2').focus({ preventScroll: true });
    if (reading.getBoundingClientRect().top < 0) reading.scrollIntoView();
  }));
  document.getElementById('again').addEventListener('click', () => {
    showDeck();
    picks[0].focus({ preventScroll: true });
  });
  addEventListener('hashchange', readLink);
  readLink();
}
