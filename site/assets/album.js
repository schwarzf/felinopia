'use strict';

// Sammelalbum: Es zeigt nur gesammelte Karten, die fehlenden sollen eine Überraschung bleiben. Sichern und Löschen: safe.js
(() => {
  const { lang, dateWriter, fill, enableShare } = window.Page;
  const LABELS = {
    de: {
      collected: '{n} von {total} gesammelt',
      since: 'Angefangen am {date}.',
      full: 'Geschafft! Alle {total} Katzen haben zu dir gefunden. Mit der nächsten Karte des Tages beginnt ein neues Album, dieses bleibt gespeichert.',
      finished: 'Volle Alben: {n}',
      on: 'gesammelt am {date}',
      praise: 'Geschafft: In meinem Katzentarot-Album sind alle {total} Katzen!',
      title: 'Mein Katzentarot-Album',
    },
    en: {
      collected: '{n} of {total} collected',
      since: 'Started on {date}.',
      full: 'You did it! All {total} cats have found their way to you. Your next card of the day starts a new album, and this one stays saved.',
      finished: 'Full albums: {n}',
      on: 'collected on {date}',
      praise: 'I did it: all {total} cats are in my Cat Tarot album!',
      title: 'My Cat Tarot album',
    },
  }[lang];

  const albumBox = document.getElementById('album');
  const { today, album, isUsable } = window.Days;
  const find = (selector) => albumBox.querySelector(selector);
  const praise = find('#praise');
  const day = dateWriter({ day: 'numeric', month: 'long' });
  const dayAndYear = dateWriter({ day: 'numeric', month: 'long', year: 'numeric' });

  // Jahreskarten stehen für sich und zählen nicht zu den 78.
  const yearList = document.getElementById('years');
  const yearly = find('.yearly');
  const renderYears = () => {
    const cards = Object.entries(window.Years.all()).reverse();
    yearList.hidden = cards.length === 0;
    yearList.querySelector('ul').replaceChildren(...cards.map(([year, id]) => {
      const item = document.querySelector(`.suit li[data-id="${id}"]`).cloneNode(true);
      item.hidden = false;
      item.querySelector('.state')?.remove();
      item.querySelector('a').append(' ', Object.assign(document.createElement('span'), { className: 'state', textContent: year }));
      return item;
    }));
    const year = window.Years.yearOf(new Date());
    yearly.hidden = window.Years.get(year) !== null;
    yearly.querySelector('a').textContent = fill(yearly.dataset.text, { year });
  };

  const renderTexts = ({ owned, total, isFull, finished, since }) => {
    const isEmpty = owned.size === 0;
    const texts = {
      '.count': !isEmpty && fill(LABELS.collected, { n: owned.size, total }),
      '.since': !isEmpty && !isFull && fill(LABELS.since, { date: dayAndYear(since) }),
      '.full': isFull && fill(LABELS.full, { total }),
      '.goal': window.Rewards.goal(),
      '.finished': finished > (isFull ? 1 : 0) && fill(LABELS.finished, { n: finished }),
    };
    for (const [selector, text] of Object.entries(texts)) {
      find(selector).textContent = text || '';
      find(selector).hidden = !text;
    }
  };

  const render = () => {
    renderYears();
    const { owned, total, isFull, isRegular } = album();
    const isEmpty = owned.size === 0;
    albumBox.hidden = !isUsable();
    document.getElementById('blocked').hidden = !albumBox.hidden;
    if (albumBox.hidden) return;
    renderTexts(album());
    const bar = find('progress');
    bar.hidden = isEmpty;
    bar.max = total;
    bar.value = owned.size;
    find('.empty').hidden = !isEmpty;
    find('.invite').hidden = !isRegular;
    find('.start').hidden = today() !== null;
    praise.hidden = !isFull;
    renderCards(owned);
  };
  const renderCards = (owned) => {
    for (const item of document.querySelectorAll('.suit .cards li')) {
      const date = owned.get(item.dataset.id);
      item.hidden = !date;
      item.querySelector('.state')?.remove();
      if (!date) continue;
      const state = Object.assign(document.createElement('span'), { className: 'state', textContent: fill(LABELS.on, { date: day(date) }) });
      item.querySelector('a').append(' ', state);
    }
    for (const group of document.querySelectorAll('.suit')) group.hidden = !group.querySelector('li:not([hidden])');
  };

  // Album und Tagebuch neu zeichnen, wenn sich etwas geändert hat
  addEventListener('albumchange', render);
  const changed = () => dispatchEvent(new Event('albumchange'));

  enableShare(praise, () => ({ title: LABELS.title, text: fill(LABELS.praise, { total: window.DECK.length }), url: find('.start').href }));
  // Eine neue Karte aus einem anderen Tab oder ein neuer Tag
  addEventListener('storage', changed);
  addEventListener('pageshow', (event) => { if (event.persisted) changed(); });
  document.addEventListener('visibilitychange', () => { if (!document.hidden) render(); });
  render();
})();
