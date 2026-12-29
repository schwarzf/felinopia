'use strict';

// Notizen zu den Tageskarten: ein Text je Kalendertag, nur in diesem Browser. Sie stehen nur in der eigenen Sicherung (backup.js), nie in geteilten Karten oder Bildern.
window.Notes = (() => {
  const KEY = 'katzentarot-notizen';
  const { valid } = window.Days;
  const LONGEST = 2000;

  const clean = (notes) => Object.fromEntries(Object.entries(Object(notes)).filter(([date, text]) => valid([{ date, id: window.DECK[0].id }]).length > 0 && typeof text === 'string' && text.trim())
    .map(([date, text]) => [date, text]));
  const load = () => {
    try { return clean(JSON.parse(localStorage.getItem(KEY))); } catch { return {}; }
  };
  const save = (notes) => {
    try {
      if (Object.keys(notes).length > 0) localStorage.setItem(KEY, JSON.stringify(notes));
      else localStorage.removeItem(KEY);
      return true;
    } catch { return false; }
  };
  const get = (date) => load()[date] ?? '';
  const set = (date, text) => {
    const notes = load();
    if (text.trim()) notes[date] = text.slice(0, LONGEST);
    else delete notes[date];
    return save(notes);
  };

  // Notizen aus einer Sicherung, die hier noch fehlen. Zwei verschiedene zum selben Tag bleiben beide.
  const missing = (notes) => {
    const mine = load();
    return Object.entries(clean(notes)).filter(([date, note]) => !mine[date]?.includes(note));
  };
  const add = (notes) => {
    const mine = load();
    for (const [date, note] of missing(notes)) mine[date] = mine[date] ? `${mine[date]}\n\n${note}` : note;
    return save(mine);
  };
  const erase = () => save({});

  return { LONGEST, get, set, all: load, missing, add, erase };
})();
