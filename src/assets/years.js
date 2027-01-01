'use strict';

// Jahreskarten: eine große Karte je Jahr, unabhängig vom Sammelalbum gespeichert.
window.Years = (() => {
  const KEY = 'katzentarot-jahreskarten';
  const { readData, write, writeData } = window.Common;
  const choices = window.DECK.filter(({ id }) => /^\d/.test(id)); // die großen Arkana
  const known = new Set(choices.map(({ id }) => id));

  // { '2027': '19-sonne', … }
  const clean = (cards) => Object.fromEntries(Object.entries(Object(cards)).filter(([year, id]) => /^\d{4}$/.test(year) && known.has(id)));
  const load = () => clean(readData(KEY));
  const save = (cards) => writeData(KEY, cards);

  // Ab Weihnachten geht es um das nächste Jahr. Bis Ende Januar weist die Startseite darauf hin.
  const isEarly = (now) => now.getMonth() === 11 && now.getDate() >= 25;
  const yearOf = (now) => now.getFullYear() + (isEarly(now) ? 1 : 0);
  const isSeason = (now) => isEarly(now) || now.getMonth() === 0;

  const get = (year) => load()[year] ?? null;
  const keep = (year, id) => save({ ...load(), [year]: id });
  // Aus einer Sicherung kommen nur fehlende Jahre dazu.
  const missing = (cards) => Object.entries(clean(cards)).filter(([year]) => !load()[year]);
  const add = (cards) => missing(cards).length === 0 || save({ ...clean(cards), ...load() });
  const erase = () => write(KEY, null);

  return { yearOf, isSeason, get, keep, choices, all: load, missing, add, erase };
})();
