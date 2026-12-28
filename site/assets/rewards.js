'use strict';

// Belohnungen fürs Sammeln: Halstuch und Hut für die eigene Katze, zum Schluss eine goldene Kartenrückseite.
window.Rewards = (() => {
  const { lang, base, fill } = window.Page;
  const KEY = 'katzentarot-rueckseite';
  const LABELS = {
    de: {
      names: {
        scarf: ['ein Halstuch für deine Katze', 'zum Halstuch für deine Katze'],
        hat: ['ein Zauberhut für deine Katze', 'zum Zauberhut für deine Katze'],
        gold: ['die goldene Kartenrückseite', 'zur goldenen Kartenrückseite'],
      },
      unlocked: 'Freigeschaltet: {what}.',
      left: ['Noch eine Karte bis {what}.', 'Noch {n} Karten bis {what}.'],
    },
    en: {
      names: {
        scarf: ['a scarf for your cat', 'a scarf for your cat'],
        hat: ['a wizard hat for your cat', 'a wizard hat for your cat'],
        gold: ['the golden card back', 'the golden card back'],
      },
      unlocked: 'Unlocked: {what}.',
      left: ['One more card until {what}.', '{n} more cards until {what}.'],
    },
  }[lang];
  const NEEDED = { scarf: 7, hat: 30, gold: 78 };

  // Es zählen verschiedene Karten, auch aus früheren Runden.
  const count = () => new Set(window.Days.entries().map(({ id }) => id)).size;
  const isUnlocked = (reward) => count() >= NEEDED[reward];
  // Satz zur gerade erreichten und zur nächsten Belohnung, null, wenn es keine gibt
  const news = () => {
    const reached = Object.keys(NEEDED).find((reward) => NEEDED[reward] === count());
    return reached ? fill(LABELS.unlocked, { what: LABELS.names[reached][0] }) : null;
  };
  const goal = () => {
    const next = Object.keys(NEEDED).find((reward) => !isUnlocked(reward));
    if (!next) return null;
    const n = NEEDED[next] - count();
    return fill(LABELS.left[n === 1 ? 0 : 1], { n, what: LABELS.names[next][1] });
  };

  const isGold = () => { try { return localStorage.getItem(KEY) === 'gold'; } catch { return false; } };
  const setGold = (value) => {
    try {
      if (value) localStorage.setItem(KEY, 'gold');
      else localStorage.removeItem(KEY);
      return true;
    } catch { return false; }
  };
  const back = () => `${base}cards/${isGold() ? 'back-gold' : 'back'}.svg`;

  return { isUnlocked, news, goal, isGold, setGold, back };
})();
