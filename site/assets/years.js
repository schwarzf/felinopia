'use strict';

// Jahreskarten: eine große Karte je Jahr, unabhängig vom Sammelalbum gespeichert.
window.Years = (() => {
  const KEY = 'katzentarot-jahreskarten';
  const majors = window.DECK.map(({ id }) => id).filter((id) => /^\d/.test(id));

  // { '2027': '19-sonne', … }
  const clean = (cards) => Object.fromEntries(Object.entries(Object(cards)).filter(([year, id]) => /^\d{4}$/.test(year) && majors.includes(id)));
  const load = () => { try { return clean(JSON.parse(localStorage.getItem(KEY))); } catch { return {}; } };
  const save = (cards) => { try { localStorage.setItem(KEY, JSON.stringify(cards)); return true; } catch { return false; } };

  // Ab Weihnachten geht es um das nächste Jahr. Bis Ende Januar weist die Startseite darauf hin.
  const isEarly = (now) => now.getMonth() === 11 && now.getDate() >= 25;
  const yearOf = (now) => now.getFullYear() + (isEarly(now) ? 1 : 0);
  const isSeason = (now) => isEarly(now) || now.getMonth() === 0;

  const get = (year) => load()[year] ?? null;
  const keep = (year, id) => save({ ...load(), [year]: id });
  const deal = (count) => {
    const pool = [...majors];
    return Array.from({ length: count }, () => pool.splice(Math.floor(Math.random() * pool.length), 1)[0]);
  };
  // Ergänzt nur fehlende Jahre und liefert deren Zahl.
  const add = (cards) => {
    const mine = load();
    const news = Object.entries(clean(cards)).filter(([year]) => !mine[year]);
    return news.length > 0 && save({ ...Object.fromEntries(news), ...mine }) ? news.length : 0;
  };
  const erase = () => { try { localStorage.removeItem(KEY); } catch { /* Speicher gesperrt: nichts zu löschen */ } };

  return { yearOf, isSeason, get, keep, deal, all: load, add, erase };
})();
