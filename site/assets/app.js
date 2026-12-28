'use strict';

const root = document.documentElement;
const lang = root.lang === 'en' ? 'en' : 'de';
const base = document.body.dataset.base;

const CARDS = [
  {
    id: '01-magier',
    de: { name: 'Der Magier', quote: 'Es liegt alles auf dem Tisch. Bis auf das, was ich schon heruntergeschoben habe.', meaning: 'Du hast, was du brauchst. Fang mit dem an, was vor dir liegt.' },
    en: { name: 'The Magician', quote: 'Everything is on the table. Except what I have already pushed off it.', meaning: 'You have what you need. Start with what is in front of you.' },
  },
  {
    id: '09-eremit',
    de: { name: 'Der Eremit', quote: 'Ich bin nicht verschwunden. Ich bin im Schrank.', meaning: 'Zieh dich heute eine Weile zurück. Eine ruhige Stunde hilft dir mehr als der nächste Ratschlag.' },
    en: { name: 'The Hermit', quote: 'I have not disappeared. I am in the wardrobe.', meaning: 'Step back for a while today. A quiet hour will help you more than the next piece of advice.' },
  },
  {
    id: '18-mond',
    de: { name: 'Der Mond', quote: 'Ich starre nicht die Wand an. Du siehst nur nicht, was da ist.', meaning: 'Manches wirkt gerade anders, als es ist. Warte mit großen Entscheidungen, bis du klarer siehst.' },
    en: { name: 'The Moon', quote: 'I am not staring at the wall. You just cannot see what is there.', meaning: 'Some things are not what they seem right now. Let big decisions wait until you see more clearly.' },
  },
  {
    id: '19-sonne',
    de: { name: 'Die Sonne', quote: 'Der warme Fleck auf dem Boden gehört mir. Such dir einen eigenen.', meaning: 'Heute darf es leicht sein. Nimm dir Zeit für etwas, das dir guttut.' },
    en: { name: 'The Sun', quote: 'The warm patch on the floor is mine. Find your own.', meaning: 'Today is allowed to be easy. Make time for something that does you good.' },
  },
];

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

const deck = document.getElementById('deck');
const reading = document.getElementById('reading');
const picks = [...deck.querySelectorAll('.pick')];
let order = [];

function shuffle() {
  order = [...CARDS];
  for (let i = order.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
}

function show(card) {
  const text = card[lang];
  const front = reading.querySelector('.front');
  front.src = `${base}cards/${lang}/${card.id}.svg`;
  front.alt = text.name;
  reading.querySelector('h2').textContent = text.name;
  reading.querySelector('blockquote').textContent = LABELS.open + text.quote + LABELS.close;
  reading.querySelector('.meaning').textContent = text.meaning;
  deck.hidden = true;
  reading.hidden = false;
  reading.querySelector('h2').focus({ preventScroll: true });
  if (reading.getBoundingClientRect().top < 0) reading.scrollIntoView();
}

picks.forEach((button, index) => button.addEventListener('click', () => show(order[index])));
document.getElementById('again').addEventListener('click', () => {
  shuffle();
  reading.hidden = true;
  deck.hidden = false;
  picks[0].focus({ preventScroll: true });
});
shuffle();
