'use strict';

// Gemeinsames der Seiten, auf denen man Karten zieht: Karten finden und zeigen, Miauen, frühes Tippen.
window.Draw = (() => {
  const { lang, base, home, cardUrl, titleWithCat } = window.Page;
  const LABELS = window.LABELS.draw;

  const find = (id) => window.DECK.find((entry) => entry.id === id);
  // Zieht verschiedene Karten. Gibt es weniger als gewünscht, liegen sie mehrfach aus.
  const pickRandom = (count, cards = window.DECK) => {
    const pool = [...cards];
    const picked = Array.from({ length: Math.min(count, pool.length) }, () => pool.splice(Math.floor(Math.random() * pool.length), 1)[0]);
    return Array.from({ length: count }, (_, i) => picked[i % picked.length]);
  };
  // Bild und Titel einer Karte, mit eigener Katze, wenn es eine gibt.
  const depict = async (card, cat) => {
    const [name] = card.texts;
    if (cat) {
      try { return { src: await window.OwnCat.render(base, card.id, cat, name), title: titleWithCat(cat, name) }; } catch { /* Vorlage nicht geladen: normale Karte zeigen */ }
    }
    return { src: `${base}cards/${lang}/${card.id}.svg`, title: name };
  };
  const quoted = (quote) => LABELS.open + quote + LABELS.close;
  // Schreibt eine Karte in ein Feld der Seite. Gezeigt werden nur die Texte, für die es dort einen Platz gibt.
  const writeCard = (box, card, { src, title }) => {
    const [, quote, meaning, detail, question, cat, both] = card.texts;
    const front = box.querySelector('.front');
    if (front) Object.assign(front, { src, alt: title });
    box.querySelector('h2').textContent = title;
    box.querySelector('blockquote').textContent = quoted(quote);
    for (const [part, text] of Object.entries({ meaning, detail, question, cat, both })) {
      const place = box.querySelector(`.${part}`);
      if (place) place.textContent = text;
    }
  };
  const focusCard = (box) => {
    box.querySelector('h2').focus({ preventScroll: true });
    if (box.getBoundingClientRect().top < 0) box.scrollIntoView();
  };
  // Inhalt zum Teilen einer einzelnen Karte. Ohne eigene Katze führt der Link zur Kartenseite, denn nur dort zeigt die Vorschau in Messengern die Karte.
  const shareCard = (card, cat) => {
    const { id, path, texts: [name, quote] } = card;
    return { cards: [{ id, name, owner: 0 }], cats: [cat], text: quoted(quote), file: path, link: (sharedCat) => (sharedCat ? home + window.OwnCat.toHash(id, sharedCat) : cardUrl(card)) };
  };

  // Rückseite: an besonderen Tagen die des Anlasses, sonst auf Wunsch die goldene
  const backUrl = () => {
    const gold = window.Rewards.isGold() ? 'gold' : '';
    const kind = window.Occasions.of(new Date())?.key ?? gold;
    return `${base}cards/back${kind && `-${kind}`}.svg`;
  };
  const turnBacks = () => { for (const image of document.querySelectorAll('.pick img, img.back')) image.src = backUrl(); };
  turnBacks();

  let openCard = null; // offene Karte der Startseite, ihr Ton dient als Hörprobe
  const setOpen = (id) => { openCard = id; };
  // Lädt die Töne der Karten, die gerade verdeckt ausliegen.
  let upcoming = [];
  const preload = (cards) => {
    upcoming = cards.map(({ id }) => id);
    window.Meow.prepare(upcoming);
  };

  // Schalter für das Miauen
  const soundButton = document.getElementById('sound');
  if (soundButton && window.Meow.available) {
    const { isOn, turn, prepare } = window.Meow;
    const label = () => { soundButton.textContent = isOn() ? LABELS.mute : LABELS.unmute; };
    const help = Object.assign(document.createElement('span'), { className: 'help', textContent: LABELS.quiet, hidden: true });
    soundButton.after(help);
    soundButton.addEventListener('click', () => {
      turn(!isOn());
      label();
      help.hidden = !isOn();
      // Hörprobe: der Ton der offenen Karte, sonst der ruhige der Hohepriesterin
      const id = openCard ?? window.OwnCat.fromHash(location.hash).id.split(',')[0];
      window.Meow.play(find(id) ? id : '02-hohepriesterin', window.OwnCat.load());
      prepare(upcoming);
    });
    label();
    soundButton.hidden = false;
  }

  // Wer schon beim Laden getippt hat (Skript im HTML vor den Karten), bekommt seine Karte jetzt.
  const replayEarly = () => {
    removeEventListener('click', window.keepEarly);
    for (const pick of window.early) if (!pick.closest('[hidden]')) pick.click();
  };

  return { find, pickRandom, depict, quoted, writeCard, focusCard, shareCard, preload, setOpen, backUrl, turnBacks, replayEarly };
})();
