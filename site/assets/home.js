'use strict';

// Startseite: Die erste Karte eines Tages ist die Karte des Tages, danach zieht man frei.
// Freie und geteilte Karten stehen mit der eigenen Katze im Link. Die Tageskarte nicht, sonst zeigte ein Lesezeichen morgen noch die alte.
(() => {
  const { lang, dateWriter, fill } = window.Page;
  const { attach, close } = window.Sharing;
  const { find, pickRandom, depict, writeCard, focusCard, shareCard, expect, setOpen, turnBacks, replayEarly } = window.Draw;
  const LABELS = {
    de: {
      day: 'Karte des Tages, {date}',
      noted: 'Gespeichert, nur auf diesem Gerät.',
      unnoted: 'Dein Browser konnte die Notiz nicht speichern.',
      free: 'Frei ziehen',
      shuffle: 'Neu mischen',
      mine: 'Eigene Karte des Tages ziehen',
      pickDay: 'Such dir deine Karte des Tages aus.',
      pickFree: 'Zieh, so oft du magst.',
      newCard: 'Neu in deinem Album: {n} von {total}.',
      oldCard: 'In deinem Album: {n} von {total}.',
      allCards: 'Geschafft! Alle {total} Katzen sind in deinem Album.',
    },
    en: {
      day: 'Card of the day, {date}',
      noted: 'Saved, on this device only.',
      unnoted: 'Your browser could not save the note.',
      free: 'Draw freely',
      shuffle: 'Shuffle again',
      mine: 'Draw your own card of the day',
      pickDay: 'Choose your card of the day.',
      pickFree: 'Draw as often as you like.',
      newCard: 'New in your album: {n} of {total}.',
      oldCard: 'In your album: {n} of {total}.',
      allCards: 'You did it! All {total} cats are in your album.',
    },
  }[lang];

  const deck = document.getElementById('deck');
  const { load, toHash, fromHash } = window.OwnCat;
  const { today, keep, choices, dateOf, album, isUsable } = window.Days;
  const reading = document.getElementById('reading');
  const again = document.getElementById('again');
  const note = document.getElementById('note');
  const noted = document.getElementById('noted');
  const prompt = document.getElementById('prompt');
  const toToday = [...document.querySelectorAll('.today')];
  const picks = [...deck.querySelectorAll('.pick')];
  const languageLink = document.querySelector('header [hreflang]');
  const languageUrl = languageLink.getAttribute('href');
  const longDate = dateWriter({ weekday: 'long', day: 'numeric', month: 'long' });
  let drawn = [];
  let latest = 0;
  let forToday = false; // Die ausliegenden Karten sind für heute, noch ist keine gewählt.
  let shownDay = null; // Datum der offenen Tageskarte
  let shown = null; // offene Karte und Katze

  // Spruch und Rückseiten passend zum Tag, dazu um den Jahreswechsel der Hinweis auf die Jahreskarte
  const lead = document.querySelector('.lead');
  const everyday = lead.textContent;
  const yearly = document.querySelector('.yearly');
  const greet = () => {
    const now = new Date();
    lead.textContent = window.Occasions.of(now)?.text ?? everyday;
    turnBacks();
    const year = window.Years.yearOf(now);
    yearly.hidden = !window.Years.isSeason(now) || window.Years.get(year) !== null;
    yearly.querySelector('span').textContent = fill(yearly.dataset.text, { year });
  };

  const setHash = (hash) => {
    history.replaceState(null, '', hash || location.pathname);
    languageLink.href = languageUrl + hash;
  };

  // Was nur zur Karte des Tages gehört: Datum, Notiz, Stand des Albums, Belohnung
  const describeDay = (now, isToday, isNew) => {
    shownDay = isToday ? dateOf(now) : null;
    note.value = isToday ? window.Notes.get(shownDay) : '';
    noted.textContent = '';
    for (const part of ['.day', '.asleep', '.collected', '.jotting']) reading.querySelector(part).hidden = !isToday;
    reading.querySelector('.day').textContent = fill(LABELS.day, { date: longDate(now) });
    const { owned, total, isFull, isRegular } = album();
    reading.querySelector('.invite').hidden = !isToday || !isRegular;
    reading.querySelector('.collected span').textContent = fill(isFull ? LABELS.allCards : isNew ? LABELS.newCard : LABELS.oldCard, { n: owned.size, total });
    const news = isToday && window.Rewards.news();
    reading.querySelector('.reward').hidden = !news;
    reading.querySelector('.reward span').textContent = news || '';
  };
  const labelButtons = (isToday) => {
    const hasToday = today() !== null;
    for (const button of toToday) button.hidden = isToday || !hasToday;
    if (isToday) again.textContent = LABELS.free;
    else again.textContent = hasToday || !isUsable() ? LABELS.shuffle : LABELS.mine;
  };

  const show = async (card, cat, isToday, isNew = false) => {
    latest += 1;
    const run = latest;
    const now = new Date();
    const picture = await depict(card, cat);
    if (run !== latest) return;
    close();
    writeCard(reading, card, picture);
    shown = { card, cat };
    setOpen(card.id);
    expect([]);
    describeDay(now, isToday, isNew);
    labelButtons(isToday);
    prompt.hidden = true;
    deck.hidden = true;
    reading.hidden = false;
    setHash(isToday ? '' : toHash(card.id, cat));
  };

  const showDeck = () => {
    latest += 1;
    const hasToday = today() !== null;
    forToday = isUsable() && !hasToday;
    drawn = pickRandom(picks.length, forToday ? choices() : undefined);
    expect(drawn);
    setOpen(null);
    shownDay = null;
    prompt.querySelector('span').textContent = forToday ? LABELS.pickDay : LABELS.pickFree;
    prompt.hidden = !isUsable();
    for (const button of toToday) button.hidden = !hasToday;
    reading.hidden = true;
    deck.hidden = false;
    setHash('');
  };

  // Ohne Link: die Tageskarte, wenn es sie schon gibt, sonst verdeckte Karten.
  const showToday = async () => {
    const card = find(today());
    if (!card) { showDeck(); return; }
    deck.hidden = true;
    await show(card, load(), true);
  };
  // Eine Katze aus einem geteilten Link wird nur gezeigt, nicht gespeichert.
  const readLink = () => {
    const { id, cat } = fromHash(location.hash);
    const card = find(id);
    if (!card) { showToday(); return; }
    deck.hidden = true;
    show(card, cat ?? load(), false);
  };

  picks.forEach((button, index) => button.addEventListener('click', async () => {
    const cat = load();
    let card = drawn[index];
    let isToday = false;
    let isNew = false;
    if (forToday) {
      // In einem anderen Tab kann die Tageskarte inzwischen gezogen sein.
      const earlier = find(today());
      if (earlier) card = earlier;
      isNew = !earlier && keep(card.id);
      isToday = Boolean(earlier) || isNew;
    }
    window.Meow.play(card.id, cat?.age === 'kitten');
    await show(card, cat, isToday, isNew);
    focusCard(reading);
  }));
  again.addEventListener('click', () => {
    showDeck();
    picks[0].focus({ preventScroll: true });
  });
  for (const button of toToday) button.addEventListener('click', async () => { await showToday(); focusCard(reading); });
  attach(document.getElementById('share'), () => shareCard(shown.card, shown.cat));
  note.addEventListener('input', () => { noted.textContent = window.Notes.set(shownDay, note.value) ? LABELS.noted : LABELS.unnoted; });
  // Bleibt die Seite über Nacht offen, liegt am Morgen eine neue Karte bereit.
  const checkDay = () => { if (!document.hidden && shownDay && shownDay !== dateOf(new Date())) { greet(); showToday(); } };
  document.addEventListener('visibilitychange', checkDay);
  addEventListener('focus', checkDay);
  addEventListener('pageshow', checkDay);
  addEventListener('hashchange', readLink);
  greet();
  readLink();
  replayEarly();
})();
