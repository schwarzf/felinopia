'use strict';

const root = document.documentElement;
const lang = root.lang === 'en' ? 'en' : 'de';
const base = document.body.dataset.base;

const LABELS = {
  de: { toDark: 'Dunkler Modus', toLight: 'Heller Modus', open: '„', close: '“', as: '{name} als „{card}“', copied: 'Link kopiert', link: 'Link zur Karte', starring: '{name} spielt die Hauptrolle', unnamed: 'Deine Katze', note: 'Du siehst sie auf jeder Karte, die du ziehst.', change: 'Katze ändern', mute: 'Miauen ausschalten', unmute: 'Miauen einschalten' },
  en: { toDark: 'Dark mode', toLight: 'Light mode', open: '“', close: '”', as: '{name} as {card}', copied: 'Link copied', link: 'Link to the card', starring: '{name} is playing the leading role', unnamed: 'Your cat', note: 'You will see it on every card you draw.', change: 'Change cat', mute: 'Turn meowing off', unmute: 'Turn meowing on' },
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

// Teilen-Menü, sonst Zwischenablage, sonst ein Feld mit dem Link: Eingebettete Browser sperren oft eines davon.
const enableShare = (button, describe) => button.addEventListener('click', async () => {
  const data = describe();
  hideLink(button);
  if (navigator.share) {
    try { await navigator.share(data); return; } catch (error) { if (error.name === 'AbortError') return; }
  }
  try {
    await navigator.clipboard.writeText(data.url);
    button.textContent = LABELS.copied;
  } catch {
    const field = Object.assign(document.createElement('input'), { className: 'link', type: 'text', readOnly: true, value: data.url });
    field.setAttribute('aria-label', LABELS.link);
    button.parentElement.after(field);
    field.focus();
    field.select();
  }
});
const hideLink = (button) => {
  button.textContent = button.dataset.label;
  if (button.parentElement.nextElementSibling?.matches('.link')) button.parentElement.nextElementSibling.remove();
};

// Feld „Deine Katze auf den Karten“: zeigt die gespeicherte Katze.
const own = document.querySelector('.own');
const describeCat = async () => {
  const cat = window.OwnCat.load();
  if (!cat) return;
  own.querySelector('h2').textContent = LABELS.starring.replace('{name}', () => cat.name || LABELS.unnamed);
  own.querySelector('p').textContent = LABELS.note;
  own.querySelector('a').textContent = LABELS.change;
  try { own.querySelector('img').src = await window.OwnCat.portrait(base, cat, 'body'); } catch { /* Vorlage nicht geladen: Beispielkatze bleibt stehen */ }
};
if (own) describeCat();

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

// Miauen beim Umdrehen
let upcoming = []; // Karten, die gerade verdeckt ausliegen
const expect = (cards) => {
  upcoming = cards.map(({ id }) => id);
  window.Meow.prepare(upcoming);
};
const soundButton = document.getElementById('sound');
if (soundButton && window.Meow.available) {
  const { isOn, turn, play, prepare } = window.Meow;
  const label = () => { soundButton.textContent = isOn() ? LABELS.mute : LABELS.unmute; };
  soundButton.addEventListener('click', () => {
    turn(!isOn());
    label();
    // Hörprobe: der Ton der offenen Karte, sonst der ruhige der Hohepriesterin
    const [id] = window.OwnCat.fromHash(location.hash).id.split(',');
    play(findCard(id) ? id : '02-hohepriesterin', window.OwnCat.load()?.age === 'kitten');
    prepare(upcoming);
  });
  label();
  soundButton.hidden = false;
}

const findCard = (id) => window.DECK.find((entry) => entry.id === id);
const drawCards = (count) => {
  const pool = [...window.DECK];
  return Array.from({ length: count }, () => pool.splice(Math.floor(Math.random() * pool.length), 1)[0]);
};
// Bild und Titel einer Karte, mit eigener Katze, wenn es eine gibt.
const depict = async (card, cat) => {
  const [name] = card[lang];
  if (cat) {
    try { return { src: await window.OwnCat.render(base, card.id, cat, name), title: titleWithCat(cat, name) }; } catch { /* Vorlage nicht geladen: normale Karte zeigen */ }
  }
  return { src: `${base}cards/${lang}/${card.id}.svg`, title: name };
};
const quoted = (quote) => LABELS.open + quote + LABELS.close;

// Karten ziehen: nur auf der Startseite. Karte und eigene Katze stehen im Link, damit man sie teilen kann.
const deck = document.getElementById('deck');
if (deck) {
  const { load, toHash, fromHash } = window.OwnCat;
  const reading = document.getElementById('reading');
  const share = document.getElementById('share');
  const picks = [...deck.querySelectorAll('.pick')];
  const languageLink = document.querySelector('header [hreflang]');
  const languageUrl = languageLink.getAttribute('href');
  let drawn = [];
  let latest = 0;

  const show = async (card, cat) => {
    latest += 1;
    const run = latest;
    const { src, title } = await depict(card, cat);
    if (run !== latest) return;
    const [, quote, meaning, detail, question] = card[lang];
    const front = reading.querySelector('.front');
    front.src = src;
    front.alt = title;
    reading.querySelector('h2').textContent = title;
    reading.querySelector('blockquote').textContent = quoted(quote);
    for (const [part, text] of Object.entries({ meaning, detail, question })) reading.querySelector(`.${part}`).textContent = text;
    hideLink(share);
    deck.hidden = true;
    reading.hidden = false;
    const hash = toHash(card.id, cat);
    history.replaceState(null, '', hash);
    languageLink.href = languageUrl + hash;
  };

  const showDeck = () => {
    latest += 1;
    drawn = drawCards(picks.length);
    expect(drawn);
    reading.hidden = true;
    deck.hidden = false;
    history.replaceState(null, '', location.pathname);
    languageLink.href = languageUrl;
  };

  // Eine Katze aus einem geteilten Link wird nur gezeigt, nicht gespeichert.
  const readLink = () => {
    const { id, cat } = fromHash(location.hash);
    const card = findCard(id);
    if (card) show(card, cat ?? load()); else showDeck();
  };

  picks.forEach((button, index) => button.addEventListener('click', async () => {
    const cat = load();
    window.Meow.play(drawn[index].id, cat?.age === 'kitten');
    await show(drawn[index], cat);
    reading.querySelector('h2').focus({ preventScroll: true });
    if (reading.getBoundingClientRect().top < 0) reading.scrollIntoView();
  }));
  document.getElementById('again').addEventListener('click', () => {
    showDeck();
    picks[0].focus({ preventScroll: true });
  });
  enableShare(share, () => ({ title: reading.querySelector('h2').textContent, url: location.href }));
  addEventListener('hashchange', readLink);
  readLink();
}

// Drei Karten: Jeder Platz hat eine eigene Bedeutung. Im Link stehen die drei Karten, durch Kommas getrennt.
const spread = document.getElementById('spread');
if (spread) {
  const { load, toHash, fromHash } = window.OwnCat;
  const spots = [...spread.querySelectorAll('.spot')];
  const texts = [...spread.querySelectorAll('.readings section')];
  const summary = spread.querySelector('.sum');
  const actions = spread.querySelector('.actions');
  const share = document.getElementById('share');
  const languageLink = document.querySelector('header [hreflang]');
  const languageUrl = languageLink.getAttribute('href');
  const facedown = spots.map((spot) => spot.querySelector('.pick'));
  const { dataset: together } = summary;
  let drawn = [];
  let cat = null;
  let open = 0;
  let round = 0;

  // Welche Gruppe kommt mindestens zweimal vor? Zahlen stehen für die großen Arkana.
  const summarise = () => {
    const groups = drawn.map(({ id }) => (/^\d/.test(id) ? 'major' : id.split('-')[0]));
    return together[groups.find((group, i) => groups.indexOf(group) !== i) ?? 'mixed'];
  };

  const finish = () => {
    const hash = toHash(drawn.map(({ id }) => id).join(), cat);
    summary.querySelector('p').textContent = summarise();
    summary.hidden = false;
    actions.hidden = false;
    history.replaceState(null, '', hash);
    languageLink.href = languageUrl + hash;
  };

  const turn = async (index) => {
    const card = drawn[index];
    const run = round;
    const { src, title } = await depict(card, cat);
    if (run !== round || !facedown[index].isConnected) return;
    const picture = document.createElement('div');
    picture.className = 'card';
    const front = Object.assign(new Image(700, 1200), { className: 'front', src, alt: title });
    const back = Object.assign(new Image(700, 1200), { className: 'back', src: `${base}cards/back.svg`, alt: '' });
    picture.append(front, back);
    facedown[index].replaceWith(picture);
    const [, quote, , detail] = card[lang];
    const text = texts[index];
    text.querySelector('h2').textContent = title;
    text.querySelector('blockquote').textContent = quoted(quote);
    text.querySelector('.detail').textContent = detail;
    text.querySelector('.more').href = `../${toHash(card.id, cat)}`;
    text.hidden = false;
    open += 1;
    if (open === spots.length) finish();
  };

  const reset = () => {
    round += 1;
    open = 0;
    spots.forEach((spot, i) => { if (!facedown[i].isConnected) spot.querySelector('.card').replaceWith(facedown[i]); });
    for (const part of [...texts, summary, actions]) part.hidden = true;
    hideLink(share);
  };

  const start = () => {
    reset();
    cat = load();
    drawn = drawCards(spots.length);
    expect(drawn);
    history.replaceState(null, '', location.pathname);
    languageLink.href = languageUrl;
  };

  // Eine Katze aus einem geteilten Link wird nur gezeigt, nicht gespeichert.
  const readLink = () => {
    const link = fromHash(location.hash);
    const cards = [...new Set(link.id.split(','))].map(findCard).filter(Boolean);
    if (cards.length !== spots.length) { start(); return; }
    reset();
    cat = link.cat ?? load();
    drawn = cards;
    spots.forEach((_, index) => turn(index));
  };

  facedown.forEach((button, index) => button.addEventListener('click', async () => {
    window.Meow.play(drawn[index].id, cat?.age === 'kitten');
    await turn(index);
    const next = facedown.find((other) => other.isConnected);
    (next ?? texts[0].querySelector('h2')).focus({ preventScroll: true });
  }));
  document.getElementById('again').addEventListener('click', () => {
    start();
    facedown[0].focus({ preventScroll: true });
    if (spread.getBoundingClientRect().top < 0) spread.scrollIntoView();
  });
  enableShare(share, () => ({ title: document.title, url: location.href }));
  addEventListener('hashchange', readLink);
  readLink();
}
