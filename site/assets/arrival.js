'use strict';

// Zwischenseite umzug.html: übernimmt, was die alte Adresse aus ihrem Browserspeicher mitgibt, und geht dann zur gewünschten Seite.
// Gegenstück: tools/old-address.js. Vorhandenes wird nie überschrieben.
(() => {
  const { Days, Notes, Years, OwnCat } = window;
  const OLD = 'https://schwarzf.github.io';
  const KEY = 'katzentarot-umzug';
  const here = new URL('.', location.href);

  const decode = (text) => new TextDecoder().decode(Uint8Array.from(atob(text.replaceAll('-', '+').replaceAll('_', '/')), (char) => char.charCodeAt(0)));
  const parse = (text) => { try { return JSON.parse(text); } catch { return null; } };
  const read = () => {
    try {
      const { target, data } = JSON.parse(decode(location.hash.slice(1)));
      return { target: typeof target === 'string' ? target : '', data: typeof data === 'object' && data ? data : {} };
    } catch { return { target: '', data: {} }; }
  };
  const { target, data } = read();
  const pageOf = (path) => {
    try {
      const url = new URL(path, here);
      return url.href.startsWith(here.href) ? url : here;
    } catch { return here; }
  };
  const goal = pageOf(target);
  const leave = () => location.replace(goal);

  const stored = (key) => { try { return localStorage.getItem(key); } catch { return null; } };
  const store = (key, value) => { try { localStorage.setItem(key, value); } catch { /* Speicher gesperrt: Die alten Einträge bleiben unter der alten Adresse. */ } };
  // Dieselben Daten kommen nur einmal an. Sonst holte jeder alte Link zurück, was hier inzwischen gelöscht ist.
  const mark = Days.check(JSON.stringify(data));

  const takeOver = () => {
    const album = Days.valid(parse(data['katzentarot-album']));
    if (album.length > 0) Days.add(album);
    const [notes, years] = [parse(data['katzentarot-notizen']), parse(data['katzentarot-jahreskarten'])];
    if (Notes.missing(notes).length > 0) Notes.add(notes);
    if (Years.missing(years).length > 0) Years.add(years);
    ['cat', 'cat-2'].forEach((key, slot) => {
      const cat = OwnCat.check(parse(data[key]));
      if (cat && !OwnCat.load(slot)) OwnCat.save(cat, slot);
    });
    for (const [key, values] of [['theme', ['dark', 'light']], ['sound', ['on']], ['katzentarot-rueckseite', ['gold']]]) {
      if (values.includes(data[key]) && stored(key) === null) store(key, data[key]);
    }
    store(KEY, mark);
  };

  if (Object.keys(data).length === 0 || stored(KEY) === mark) { leave(); return; }
  if (document.referrer && new URL(document.referrer).origin === OLD) { takeOver(); leave(); return; }

  // Jeder könnte so einen Link verschicken. Kommt er nicht nachweislich von der alten Adresse, entscheidet der Mensch.
  history.replaceState(null, '', location.pathname);
  const sections = [...document.querySelectorAll('section')];
  const folder = goal.pathname.slice(here.pathname.length).split('/')[0];
  const section = sections.find(({ dataset }) => dataset.folder === folder) ?? sections[0];
  document.documentElement.lang = section.lang;
  document.title = section.querySelector('h1').textContent;
  section.querySelector('.yes').addEventListener('click', () => { takeOver(); leave(); });
  section.querySelector('.no').addEventListener('click', leave);
  section.hidden = false;
})();
