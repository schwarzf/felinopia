'use strict';

// Sammelalbum in der Übersicht: alle Karten bleiben sichtbar, die fehlenden nur blasser.
(() => {
  const { lang, fill, enableShare, hideLink, isApp } = window.Page;
  const LABELS = {
    de: {
      collected: '{n} von {total} gesammelt',
      since: 'Angefangen am {date}.',
      full: 'Geschafft! Alle {total} Katzen haben zu dir gefunden. Mit der nächsten Karte des Tages beginnt ein neues Album, dieses bleibt gespeichert.',
      finished: 'Volle Alben: {n}',
      on: 'gesammelt am {date}',
      lacking: 'fehlt noch',
      ask: ['Dieser Link enthält ein Album mit einer Karte.', 'Dieser Link enthält ein Album mit {n} Karten.'],
      merge: 'Möchtest du es auf dieses Gerät übernehmen? Was du hier schon gesammelt hast, bleibt erhalten.',
      broken: 'Der Link ist unvollständig. Kopiere ihn noch einmal ganz und versuch es erneut.',
      nothing: 'Die Karten aus diesem Link sind schon alle in deinem Album.',
      added: ['Eine Karte übernommen.', '{n} Karten übernommen.'],
      blocked: 'Dein Browser erlaubt das Speichern nicht.',
      erased: 'Dein Album ist gelöscht.',
      praise: 'Geschafft: In meinem Katzentarot-Album sind alle {total} Katzen!',
      backup: 'Mein Katzentarot-Album',
      albumLink: 'Link',
    },
    en: {
      collected: '{n} of {total} collected',
      since: 'Started on {date}.',
      full: 'You did it! All {total} cats have found their way to you. Your next card of the day starts a new album, and this one stays saved.',
      finished: 'Full albums: {n}',
      on: 'collected on {date}',
      lacking: 'still missing',
      ask: ['This link contains an album with one card.', 'This link contains an album with {n} cards.'],
      merge: 'Would you like to add it to this device? Everything you have collected here will stay.',
      broken: 'The link is incomplete. Copy the whole link and try again.',
      nothing: 'All the cards from this link are already in your album.',
      added: ['One card added.', '{n} cards added.'],
      blocked: 'Your browser does not allow saving.',
      erased: 'Your album has been deleted.',
      praise: 'I did it: all {total} cats are in my Cat Tarot album!',
      backup: 'My Cat Tarot album',
      albumLink: 'Link',
    },
  }[lang];

  const albumBox = document.getElementById('album');
  const { today, album, toLink, fromLink, missing, add, erase, isUsable } = window.Days;
  const find = (selector) => albumBox.querySelector(selector);
  const heading = find('h2');
  const restore = find('#restore');
  const status = find('#backup [role=status]');
  const paste = find('#paste');
  const praise = find('#praise');
  const saveButton = find('#save');
  const day = new Intl.DateTimeFormat(lang === 'en' ? 'en-GB' : 'de-DE', { day: 'numeric', month: 'long' });
  const dayAndYear = new Intl.DateTimeFormat(lang === 'en' ? 'en-GB' : 'de-DE', { day: 'numeric', month: 'long', year: 'numeric' });
  // Mittags, damit keine Zeitumstellung das Datum verschiebt
  const write = (format, date) => format.format(new Date(`${date}T12:00:00`));
  const count = ([one, many], n) => (n === 1 ? one : fill(many, { n }));

  const render = () => {
    const { owned, total, isFull, finished, isRegular, since } = album();
    const isEmpty = owned.size === 0;
    albumBox.hidden = !isUsable();
    if (albumBox.hidden) return;
    const texts = {
      '.count': !isEmpty && fill(LABELS.collected, { n: owned.size, total }),
      '.since': !isEmpty && !isFull && fill(LABELS.since, { date: write(dayAndYear, since) }),
      '.full': isFull && fill(LABELS.full, { total }),
      '.finished': finished > (isFull ? 1 : 0) && fill(LABELS.finished, { n: finished }),
    };
    for (const [selector, text] of Object.entries(texts)) {
      find(selector).textContent = text || '';
      find(selector).hidden = !text;
    }
    const bar = find('progress');
    bar.hidden = isEmpty;
    bar.max = total;
    bar.value = owned.size;
    find('.empty').hidden = !isEmpty;
    find('.invite').hidden = !isRegular;
    find('.start').hidden = today() !== null;
    praise.hidden = !isFull;
    for (const part of albumBox.querySelectorAll('.filled')) part.hidden = isEmpty;
    find('#sure').hidden = true;
    for (const item of document.querySelectorAll('.cards li')) {
      const date = owned.get(item.dataset.id);
      item.classList.toggle('owned', Boolean(date));
      item.classList.toggle('missing', !isEmpty && !date);
      item.querySelector('.state')?.remove();
      if (isEmpty) continue;
      const state = Object.assign(document.createElement('span'), { className: 'state', textContent: date ? fill(LABELS.on, { date: write(day, date) }) : LABELS.lacking });
      item.querySelector('a').append(' ', state);
    }
  };

  // Link von einem anderen Gerät: erst fragen, dann übernehmen.
  let offered = null;
  const readBackup = () => {
    if (!isUsable() || !location.hash.startsWith('#album=')) { restore.hidden = true; return; }
    offered = fromLink(location.hash);
    const isNews = Boolean(offered) && missing(offered).length > 0;
    restore.querySelector('p').textContent = isNews ? `${count(LABELS.ask, offered.length)} ${LABELS.merge}` : offered ? LABELS.nothing : LABELS.broken;
    restore.querySelector('.yes').hidden = !isNews;
    const no = restore.querySelector('.no');
    no.textContent = isNews ? no.dataset.no : no.dataset.close;
    restore.hidden = false;
    albumBox.scrollIntoView();
  };
  const closeRestore = () => {
    history.replaceState(null, '', location.pathname);
    restore.hidden = true;
    heading.focus();
  };
  restore.querySelector('.yes').addEventListener('click', () => {
    if (!add(offered)) { restore.querySelector('p').textContent = LABELS.blocked; return; }
    render();
    closeRestore();
  });
  restore.querySelector('.no').addEventListener('click', closeRestore);

  find('#open').addEventListener('submit', (event) => {
    event.preventDefault();
    const entries = fromLink(paste.value);
    const news = entries ? missing(entries).length : 0;
    if (!entries) status.textContent = LABELS.broken;
    else if (news === 0) status.textContent = LABELS.nothing;
    else status.textContent = add(entries) ? count(LABELS.added, news) : LABELS.blocked;
    if (news === 0) return;
    paste.value = '';
    hideLink(saveButton);
    render();
  });

  const sure = find('#sure');
  find('#erase').addEventListener('click', () => {
    sure.hidden = false;
    find('#erase-no').focus();
  });
  find('#erase-no').addEventListener('click', () => {
    sure.hidden = true;
    find('#erase').focus();
  });
  find('#erase-yes').addEventListener('click', () => {
    erase();
    hideLink(saveButton);
    render();
    status.textContent = LABELS.erased;
    heading.focus();
  });

  const here = (hash) => new URL(hash, location.href).href;
  enableShare(saveButton, () => ({ title: LABELS.backup, url: here(toLink()), label: LABELS.albumLink }));
  enableShare(praise, () => ({ title: LABELS.backup, text: fill(LABELS.praise, { total: window.DECK.length }), url: here(find('.start').getAttribute('href')), label: LABELS.albumLink }));
  // Eine neue Karte aus einem anderen Tab oder ein neuer Tag
  addEventListener('storage', render);
  addEventListener('pageshow', (event) => { if (event.persisted) render(); });
  document.addEventListener('visibilitychange', () => { if (!document.hidden) render(); });
  addEventListener('hashchange', readBackup);
  render();
  readBackup();
  // In der neuen App ist das Album leer. Wer eines mitbringt, findet das Feld dafür sofort.
  if (isApp && album().owned.size === 0) find('#backup').open = true;
  if (location.hash === '#album') albumBox.scrollIntoView();
})();
