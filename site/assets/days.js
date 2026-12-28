'use strict';

// Karte des Tages: Der Browser merkt sich zu jedem Kalendertag (Ortszeit) die gezogene Karte.
// Daraus entsteht später das Sammelalbum, deshalb bleiben auch vergangene Tage erhalten.
window.Days = (() => {
  const KEY = 'katzentarot-album';
  const known = new Set(window.DECK.map(({ id }) => id));
  let usable = true;

  // Einträge: [{ date: '2027-01-05', id: '19-sonne' }, …]
  const load = () => {
    let text;
    try { text = localStorage.getItem(KEY); } catch { usable = false; return []; }
    try { return JSON.parse(text).filter((entry) => /^\d{4}-\d\d-\d\d$/.test(entry?.date) && known.has(entry.id)); } catch { return []; }
  };
  load();

  const dateOf = (now) => [now.getFullYear(), now.getMonth() + 1, now.getDate()].map((part) => String(part).padStart(2, '0')).join('-');
  const today = (now = new Date()) => load().find(({ date }) => date === dateOf(now))?.id ?? null;
  const keep = (id, now = new Date()) => {
    const entries = load().filter(({ date }) => date !== dateOf(now));
    try { localStorage.setItem(KEY, JSON.stringify([...entries, { date: dateOf(now), id }])); } catch { usable = false; }
    return usable;
  };

  // Verdeckte Karten für heute: nur solche, die seltener da waren als andere. So wiederholt sich keine, bevor alle 78 da waren.
  const deal = (count) => {
    const entries = load();
    const times = new Map([...known].map((id) => [id, 0]));
    for (const { id } of entries) times.set(id, times.get(id) + 1);
    const least = Math.min(...times.values());
    let pool = window.DECK.filter(({ id }) => times.get(id) === least);
    if (pool.length > 1) pool = pool.filter(({ id }) => id !== entries.at(-1)?.id);
    for (let i = pool.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }
    // Fehlen weniger als vier Karten, liegen sie mehrfach aus.
    return Array.from({ length: count }, (_, i) => pool[i % pool.length]);
  };

  return { today, keep, deal, dateOf, isUsable: () => usable };
})();
