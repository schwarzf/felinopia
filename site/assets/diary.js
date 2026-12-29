'use strict';

// Tagebuch im Album: alle Tageskarten nach Monaten, mit Notizen und kurzem Rückblick.
(() => {
  const { lang, cardUrl, suitOf, dateWriter, fill } = window.Page;
  const { entries, isUsable } = window.Days;
  const { LONGEST, get, set } = window.Notes;
  const LABELS = {
    de: {
      cards: ['Eine Karte', '{n} Karten'],
      most: '{cards}, am häufigsten {group}: {times}-mal.',
      mixed: '{cards}.',
      add: 'Notiz schreiben',
      change: 'Notiz ändern',
      done: 'Fertig',
      noteFor: 'Notiz vom {date}',
    },
    en: {
      cards: ['One card', '{n} cards'],
      most: '{cards}, most often {group}: {times} times.',
      mixed: '{cards}.',
      add: 'Write a note',
      change: 'Change note',
      done: 'Done',
      noteFor: 'Note from {date}',
    },
  }[lang];

  const diary = document.getElementById('diary');
  const list = diary.querySelector('.months');
  const [monthOf, dayOf] = [{ month: 'long', year: 'numeric' }, { day: 'numeric', month: 'long' }].map(dateWriter);
  const cards = new Map(window.DECK.map((card) => [card.id, card]));
  const nameOf = (id) => cards.get(id)[lang][0];
  const make = (tag, values = {}, ...children) => { const element = Object.assign(document.createElement(tag), values); element.append(...children); return element; };

  // Welche Gruppe kam am häufigsten? Bei Gleichstand keine.
  const review = (days) => {
    const count = days.length === 1 ? LABELS.cards[0] : fill(LABELS.cards[1], { n: days.length });
    const counts = new Map();
    for (const { id } of days) counts.set(suitOf(id), (counts.get(suitOf(id)) ?? 0) + 1);
    const [first, second] = [...counts].sort((a, b) => b[1] - a[1]);
    const isClear = first[1] > 1 && first[1] > (second?.[1] ?? 0);
    const group = [...document.querySelectorAll('.suit')].find((one) => one.dataset.suit === first[0]).querySelector('h2').textContent;
    return isClear ? fill(LABELS.most, { cards: count, group, times: first[1] }) : fill(LABELS.mixed, { cards: count });
  };

  const entry = ({ date, id }) => {
    const note = make('p', { className: 'note' });
    const button = make('button', { type: 'button' });
    const item = make('li', {}, make('p', {}, make('span', { className: 'when', textContent: dayOf(date) }), ' ', make('a', { href: cardUrl(cards.get(id)), textContent: nameOf(id) })), note, button);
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
      field.addEventListener('change', () => dispatchEvent(new Event('notechange')));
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

  addEventListener('albumchange', render);
  render();
})();
