'use strict';

// Tagebuch im Album: alle Tageskarten nach Monaten, mit Notizen und kurzem Rückblick.
(() => {
  const { lang, fill } = window.Page;
  const { entries, dateOf, isUsable } = window.Days;
  const { LONGEST, get, set, toFile, addFile } = window.Notes;
  const LABELS = {
    de: {
      cards: ['Eine Karte', '{n} Karten'],
      most: '{cards}, am häufigsten {group}: {times}-mal.',
      mixed: '{cards}.',
      add: 'Notiz schreiben',
      change: 'Notiz ändern',
      done: 'Fertig',
      noteFor: 'Notiz vom {date}',
      heading: 'Mein Katzentarot-Tagebuch',
      yearCard: 'Jahreskarte {year}: {name}',
      unreadable: 'Diese Datei lässt sich nicht lesen. Nimm die ganze Datei, so wie du sie gespeichert hast.',
      nothing: 'Alles aus dieser Datei ist hier schon vorhanden.',
      added: 'Karten und Notizen übernommen.',
      failed: 'Das hat nicht geklappt. Versuch es noch einmal in Safari oder Chrome.',
    },
    en: {
      cards: ['One card', '{n} cards'],
      most: '{cards}, most often {group}: {times} times.',
      mixed: '{cards}.',
      add: 'Write a note',
      change: 'Change note',
      done: 'Done',
      noteFor: 'Note from {date}',
      heading: 'My Cat Tarot diary',
      yearCard: 'Card for {year}: {name}',
      unreadable: 'This file cannot be read. Use the whole file, just as you saved it.',
      nothing: 'Everything in this file is already here.',
      added: 'Cards and notes added.',
      failed: 'That did not work. Please try again in Safari or Chrome.',
    },
  }[lang];

  const diary = document.getElementById('diary');
  const list = diary.querySelector('.months');
  const status = document.querySelector('#backup [role=status]');
  const locale = lang === 'en' ? 'en-GB' : 'de-DE';
  const format = (options) => { const writer = new Intl.DateTimeFormat(locale, options); return (date) => writer.format(new Date(`${date}T12:00:00`)); };
  const [monthOf, dayOf, fullDate] = [{ month: 'long', year: 'numeric' }, { day: 'numeric', month: 'long' }, { day: 'numeric', month: 'long', year: 'numeric' }].map(format);
  const nameOf = (id) => window.DECK.find((card) => card.id === id)[lang][0];
  const pathOf = (id) => `../${lang === 'en' ? 'cards' : 'karten'}/${window.DECK.find((card) => card.id === id).path[lang]}/`;
  const make = (tag, values = {}, ...children) => { const element = Object.assign(document.createElement(tag), values); element.append(...children); return element; };

  // Welche Gruppe kam am häufigsten? Bei Gleichstand keine.
  const review = (days) => {
    const cards = days.length === 1 ? LABELS.cards[0] : fill(LABELS.cards[1], { n: days.length });
    const counts = new Map();
    for (const { id } of days) { const group = /^\d/.test(id) ? '' : id.split('-')[0]; counts.set(group, (counts.get(group) ?? 0) + 1); }
    const [first, second] = [...counts].sort((a, b) => b[1] - a[1]);
    const isClear = first[1] > 1 && first[1] > (second?.[1] ?? 0);
    const group = [...document.querySelectorAll('.suit')].find((one) => one.dataset.suit === first[0]).querySelector('h2').textContent;
    return isClear ? fill(LABELS.most, { cards, group, times: first[1] }) : fill(LABELS.mixed, { cards });
  };

  const entry = ({ date, id }) => {
    const note = make('p', { className: 'note' });
    const button = make('button', { type: 'button' });
    const item = make('li', {}, make('p', {}, make('span', { className: 'when', textContent: dayOf(date) }), ' ', make('a', { href: pathOf(id), textContent: nameOf(id) })), note, button);
    const show = () => {
      note.textContent = get(date);
      note.hidden = !note.textContent;
      button.textContent = note.textContent ? LABELS.change : LABELS.add;
    };
    let field = null;
    button.addEventListener('click', () => {
      if (field) {
        field.replaceWith(note);
        field = null;
        show();
        return;
      }
      field = make('textarea', { rows: 4, maxLength: LONGEST, value: get(date) });
      field.setAttribute('aria-label', fill(LABELS.noteFor, { date: dayOf(date) }));
      field.addEventListener('input', () => set(date, field.value));
      note.replaceWith(field);
      button.textContent = LABELS.done;
      field.focus();
    });
    show();
    return item;
  };

  const render = () => {
    const days = isUsable() ? entries().reverse() : [];
    diary.hidden = days.length === 0;
    document.querySelector('.to-diary').hidden = diary.hidden;
    const months = new Map();
    for (const day of days) {
      const month = day.date.slice(0, 7);
      if (!months.has(month)) months.set(month, []);
      months.get(month).push(day);
    }
    list.replaceChildren(...[...months.values()].map((ofMonth, i) => make('details', { open: i === 0 },
      make('summary', { textContent: monthOf(ofMonth[0].date) }), make('p', { className: 'review', textContent: review(ofMonth) }), make('ul', {}, ...ofMonth.map(entry)))));
  };

  document.getElementById('save-diary').addEventListener('click', async () => {
    status.textContent = '';
    const text = toFile(LABELS.heading, (date, id) => `${fullDate(date)}: ${nameOf(id)}`, (year, id) => fill(LABELS.yearCard, { year, name: nameOf(id) }));
    const file = new File([text], `katzentarot-tagebuch-${dateOf(new Date())}.txt`, { type: 'text/plain' });
    // Als App auf dem iPhone klappt das Herunterladen oft nicht, das Teilen-Menü schon.
    if (navigator.canShare?.({ files: [file] }) && !matchMedia('(pointer: fine)').matches) {
      try { await navigator.share({ files: [file] }); return; } catch (error) { if (error.name === 'AbortError') return; }
    }
    const url = URL.createObjectURL(file);
    make('a', { href: url, download: file.name }).click();
    setTimeout(() => URL.revokeObjectURL(url), 60_000);
  });
  const open = document.getElementById('open-diary');
  open.addEventListener('change', async () => {
    const [file] = open.files;
    if (!file) return;
    let count = null;
    try { count = addFile(await file.text()); } catch { /* nicht lesbar */ }
    open.value = '';
    status.textContent = count === null ? LABELS.unreadable : count > 0 ? LABELS.added : isUsable() ? LABELS.nothing : LABELS.failed;
    if (count > 0) dispatchEvent(new Event('albumchange'));
  });

  addEventListener('albumchange', render);
  render();
})();
