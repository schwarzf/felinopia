'use strict';

// Karte des Tages: Der Browser merkt sich zu jedem Kalendertag (Ortszeit) die gezogene Karte.
// Daraus entsteht das Sammelalbum, deshalb bleiben auch vergangene Tage erhalten.
window.Days = (() => {
  const KEY = 'katzentarot-album';
  const ids = window.DECK.map(({ id }) => id);
  const known = new Set(ids);
  const DAY = 864e5;
  let usable = true;

  // Kalendertage als fortlaufende Nummer, null bei einem Datum, das es nicht gibt
  const toNumber = (date) => {
    if (!/^\d{4}-\d\d-\d\d$/.test(date)) return null;
    const time = Date.parse(`${date}T00:00:00Z`);
    return Number.isNaN(time) || toDate(time / DAY) !== date ? null : time / DAY;
  };
  const toDate = (number) => new Date(number * DAY).toISOString().slice(0, 10);

  const valid = (entries) => (Array.isArray(entries) ? entries.filter((entry) => toNumber(entry?.date) !== null && known.has(entry.id)) : []);
  // Einträge: [{ date: '2027-01-05', id: '19-sonne' }, …]
  const load = () => {
    let text;
    try { text = localStorage.getItem(KEY); } catch { usable = false; return []; }
    try { return valid(JSON.parse(text)); } catch { return []; }
  };
  load();

  const dateOf = (now) => [now.getFullYear(), now.getMonth() + 1, now.getDate()].map((part) => String(part).padStart(2, '0')).join('-');
  const today = (now = new Date()) => load().find(({ date }) => date === dateOf(now))?.id ?? null;
  const save = (entries) => {
    try { localStorage.setItem(KEY, JSON.stringify(entries)); } catch { usable = false; }
    return usable;
  };
  const keep = (id, now = new Date()) => save([...load().filter(({ date }) => date !== dateOf(now)), { date: dateOf(now), id }]);

  // Verdeckte Karten für heute: nur solche, die seltener da waren als andere. So wiederholt sich keine, bevor alle 78 da waren.
  const datesOf = (entries) => {
    const dates = new Map(ids.map((id) => [id, []]));
    for (const { id, date } of byDate(entries)) dates.get(id).push(date);
    return { dates, least: Math.min(...[...dates.values()].map((list) => list.length)) };
  };
  const byDate = (entries) => [...entries].sort((a, b) => toNumber(a.date) - toNumber(b.date));
  const deal = (count) => {
    const entries = load();
    const { dates, least } = datesOf(entries);
    let pool = window.DECK.filter(({ id }) => dates.get(id).length === least);
    if (pool.length > 1) pool = pool.filter(({ id }) => id !== entries.at(-1)?.id);
    for (let i = pool.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }
    // Fehlen weniger als vier Karten, liegen sie mehrfach aus.
    return Array.from({ length: count }, (_, i) => pool[i % pool.length]);
  };

  // Stand des Albums. Wer regelmäßig kommt (ab drei Karten), dem bietet die Seite App und Erinnerung an.
  // Ein volles bleibt stehen, bis die nächste Tageskarte eine neue Runde beginnt.
  const album = () => {
    const { dates, least } = datesOf(load());
    const isFull = least > 0 && [...dates.values()].every((list) => list.length === least);
    const round = isFull ? least - 1 : least;
    const owned = new Map([...dates].filter(([, list]) => list.length > round).map(([id, list]) => [id, list[round]]));
    return { owned, total: ids.length, isFull, finished: least, isRegular: least > 0 || owned.size >= 3, since: [...owned.values()].sort()[0] ?? null };
  };

  // Sicherungslink: #album=<Fassung>-<Prüfzahl>-<Karten>. Jede Karte ist eine Zahl aus
  // den Tagen seit der vorigen und ihrem Platz im Deck. Die Fassung 1 muss lesbar bleiben.
  const START = toNumber('2026-01-01');
  const check = (text) => [...text].reduce((sum, char) => (sum * 31 + char.charCodeAt(0)) % 1679616, 7).toString(36);
  const toLink = () => {
    let last = START;
    const cards = byDate(load()).filter(({ date }) => toNumber(date) >= START).map(({ date, id }) => {
      const days = toNumber(date) - last;
      last += days;
      return (days * ids.length + ids.indexOf(id)).toString(36);
    }).join('.');
    return `#album=1-${check(cards)}-${cards}`;
  };
  // Liest den Link auch aus einem längeren Text. Ergebnis null, wenn etwas fehlt oder nicht stimmt.
  const fromLink = (text) => {
    const [, sum, cards] = /#album=1-([0-9a-z]+)-([0-9a-z]+(?:\.[0-9a-z]+)*)/.exec(text) ?? [];
    if (!cards || check(cards) !== sum) return null;
    let day = START;
    const entries = [];
    for (const part of cards.split('.')) {
      const number = parseInt(part, 36);
      day += Math.floor(number / ids.length);
      if (!(day < toNumber('9999-12-31'))) return null;
      entries.push({ date: toDate(day), id: ids[number % ids.length] });
    }
    return entries;
  };
  // Vereint beide Alben. Eigene Karten stehen vor fremden desselben Tages, damit die heutige dieselbe bleibt.
  const missing = (entries) => {
    const mine = load();
    return entries.filter(({ date, id }) => !mine.some((entry) => entry.date === date && entry.id === id));
  };
  const add = (entries) => save(byDate([...load(), ...missing(entries)]));
  const erase = () => { try { localStorage.removeItem(KEY); } catch { usable = false; } };

  const entries = () => byDate(load());

  return { today, keep, deal, dateOf, album, toLink, fromLink, missing, add, erase, entries, valid, check, isUsable: () => usable };
})();
