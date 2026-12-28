'use strict';

// Gemeinsames der Seiten, auf denen man Karten zieht: Karten finden und zeigen, Miauen, frühes Tippen.
window.Draw = (() => {
  const { lang, base, titleWithCat } = window.Page;
  const LABELS = {
    de: {
      open: '„',
      close: '“',
      mute: 'Miauen ausschalten',
      unmute: 'Miauen einschalten',
      quiet: 'Nichts zu hören? Mach dein Gerät lauter.',
    },
    en: {
      open: '“',
      close: '”',
      mute: 'Turn meowing off',
      unmute: 'Turn meowing on',
      quiet: 'Can’t hear anything? Turn up your device.',
    },
  }[lang];

  const find = (id) => window.DECK.find((entry) => entry.id === id);
  const pickRandom = (count) => {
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

  // Rückseite: an besonderen Tagen die des Anlasses, sonst auf Wunsch die goldene
  const backUrl = () => {
    const occasion = window.Occasions.of(new Date())?.key;
    return `${base}cards/back${occasion ? `-${occasion}` : window.Rewards.isGold() ? '-gold' : ''}.svg`;
  };
  const turnBacks = () => { for (const image of document.querySelectorAll('.pick img, img.back')) image.src = backUrl(); };
  turnBacks();

  let openCard = null; // offene Karte der Startseite, ihr Ton dient als Hörprobe
  const setOpen = (id) => { openCard = id; };
  let upcoming = []; // Karten, die gerade verdeckt ausliegen
  const expect = (cards) => {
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
      window.Meow.play(find(id) ? id : '02-hohepriesterin', window.OwnCat.load()?.age === 'kitten');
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

  return { find, pickRandom, depict, quoted, expect, setOpen, backUrl, turnBacks, replayEarly };
})();
