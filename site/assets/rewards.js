'use strict';

// Belohnungen fürs Sammeln: Halstuch und Hut für die eigene Katze, zum Schluss eine goldene Kartenrückseite.
window.Rewards = (() => {
  const { fill } = window.Page;
  const KEY = 'katzentarot-rueckseite';
  const LABELS = window.LABELS.rewards;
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

  return { isUnlocked, news, goal, isGold, setGold };
})();
