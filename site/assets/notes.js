'use strict';

// Notizen zu den Tageskarten: ein Text je Kalendertag, nur in diesem Browser. Sie gehören in keinen Link und auf kein Bild.
window.Notes = (() => {
  const KEY = 'katzentarot-notizen';
  const { entries, valid, check, missing, add } = window.Days;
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

  // Datei zum Umziehen: oben für Menschen lesbar, in der letzten Zeile für das Programm. Die Fassung 1 muss lesbar bleiben.
  const toFile = (heading, describe, describeYear) => {
    const notes = load();
    const years = window.Years.all();
    const days = entries().map(({ date, id }) => `${describe(date, id)}\n${notes[date] ? `${notes[date]}\n` : ''}`);
    const yearCards = Object.entries(years).map(([year, id]) => `${describeYear(year, id)}\n`);
    // Umlaute und Ähnliches als \u-Folgen, damit falsch gespeicherte Dateien lesbar bleiben
    const data = JSON.stringify({ album: entries(), notes, years }).replace(/[^ -~]/g, (c) => `\\u${c.charCodeAt(0).toString(16).padStart(4, '0')}`);
    return `${heading}\n\n${[...yearCards, ...days].join('\n')}\n#tagebuch-1-${check(data)}-${data}\n`;
  };
  // Ergebnis null bei einer fremden oder beschädigten Datei, sonst die Zahl der neuen Karten, Jahreskarten und Notizen.
  const addFile = (text) => {
    const [, sum, data] = /#tagebuch-1-([0-9a-z]+)-(\{.*\})/.exec(text) ?? [];
    if (!data || check(data) !== sum) return null;
    const file = JSON.parse(data);
    const cards = missing(valid(file.album));
    const notes = load();
    let count = cards.length + window.Years.add(file.years);
    for (const [date, note] of Object.entries(clean(file.notes))) {
      if (notes[date]?.includes(note)) continue;
      notes[date] = notes[date] ? `${notes[date]}\n\n${note}` : note;
      count += 1;
    }
    if (cards.length > 0) add(cards);
    return save(notes) ? count : 0;
  };
  const erase = () => save({});

  return { LONGEST, get, set, toFile, addFile, erase };
})();
