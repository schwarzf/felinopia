'use strict';

// Belohnungen fürs Sammeln: Halstuch und Hut für die eigene Katze, zum Schluss eine goldene Kartenrückseite.
window.Rewards = (() => {
  const { read, write } = window.Common;
  const { fill } = window.Page;
  const KEY = 'katzentarot-rueckseite';
  const LABELS = window.LABELS.rewards;
  const NEEDED = { scarf: 7, hat: 30, gold: 78 };

  // Es zählen verschiedene Karten, auch aus früheren Runden.
  const count = (entries = window.Days.entries()) => new Set(entries.map(({ id }) => id)).size;
  const isUnlocked = (reward) => count() >= NEEDED[reward];
  // Satz zur heute erreichten und zur nächsten Belohnung, null, wenn es keine gibt
  const news = () => {
    const today = window.Days.dateOf(new Date());
    const before = count(window.Days.entries().filter(({ date }) => date !== today));
    const reached = Object.keys(NEEDED).find((reward) => before < NEEDED[reward] && isUnlocked(reward));
    return reached ? fill(LABELS.unlocked, { what: LABELS.names[reached][0] }) : null;
  };
  const goal = () => {
    const next = Object.keys(NEEDED).find((reward) => !isUnlocked(reward));
    if (!next) return null;
    const n = NEEDED[next] - count();
    return fill(LABELS.left[n === 1 ? 0 : 1], { n, what: LABELS.names[next][1] });
  };

  const isGold = () => read(KEY) === 'gold';
  const setGold = (value) => write(KEY, value ? 'gold' : null);

  return { isUnlocked, news, goal, isGold, setGold };
})();
