'use strict';

// Jahreskarten: eine große Karte je Jahr, unabhängig vom Sammelalbum gespeichert.
window.Years = (() => {
  const KEY = 'katzentarot-jahreskarten';
  const choices = window.DECK.filter(({ id }) => /^\d/.test(id)); // die großen Arkana
  const known = new Set(choices.map(({ id }) => id));

  // { '2027': '19-sonne', … }
  const clean = (cards) => Object.fromEntries(Object.entries(Object(cards)).filter(([year, id]) => /^\d{4}$/.test(year) && known.has(id)));
  const load = () => { try { return clean(JSON.parse(localStorage.getItem(KEY))); } catch { return {}; } };
  const save = (cards) => { try { localStorage.setItem(KEY, JSON.stringify(cards)); return true; } catch { return false; } };

  // Ab Weihnachten geht es um das nächste Jahr. Bis Ende Januar weist die Startseite darauf hin.
  const isEarly = (now) => now.getMonth() === 11 && now.getDate() >= 25;
  const yearOf = (now) => now.getFullYear() + (isEarly(now) ? 1 : 0);
  const isSeason = (now) => isEarly(now) || now.getMonth() === 0;

  const get = (year) => load()[year] ?? null;
  const keep = (year, id) => save({ ...load(), [year]: id });
  // Ergänzt nur fehlende Jahre und liefert deren Zahl.
  const add = (cards) => {
    const mine = load();
    const news = Object.entries(clean(cards)).filter(([year]) => !mine[year]);
    return news.length > 0 && save({ ...Object.fromEntries(news), ...mine }) ? news.length : 0;
  };
  const erase = () => { try { localStorage.removeItem(KEY); } catch { /* Speicher gesperrt: nichts zu löschen */ } };

  return { yearOf, isSeason, get, keep, choices, all: load, add, erase };
})();
