'use strict';

const root = document.documentElement;
const lang = root.lang === 'en' ? 'en' : 'de';
const base = document.body.dataset.base;

const LABELS = {
  de: { toDark: 'Dunkler Modus', toLight: 'Heller Modus', open: '„', close: '“', as: '{name} als „{card}“', copied: 'Link kopiert', link: 'Link zur Karte', starring: '{name} spielt die Hauptrolle', unnamed: 'Deine Katze', note: 'Du siehst sie auf jeder Karte, die du ziehst.', change: 'Katze ändern', mute: 'Miauen ausschalten', unmute: 'Miauen einschalten', quiet: 'Nichts zu hören? Mach dein Gerät lauter.', day: 'Karte des Tages, {date}', free: 'Frei ziehen', shuffle: 'Neu mischen', mine: 'Eigene Karte des Tages ziehen', pickDay: 'Such dir deine Karte des Tages aus.', pickFree: 'Zieh, so oft du magst.', newCard: 'Neu in deinem Album: {n} von {total}.', oldCard: 'In deinem Album: {n} von {total}.', allCards: 'Geschafft! Alle {total} Katzen sind in deinem Album.', collected: '{n} von {total} gesammelt', since: 'Angefangen am {date}.', full: 'Geschafft! Alle {total} Katzen haben zu dir gefunden. Mit der nächsten Karte des Tages beginnt ein neues Album, dieses bleibt gespeichert.', finished: 'Volle Alben: {n}', on: 'gesammelt am {date}', lacking: 'fehlt noch', ask: ['Dieser Link enthält ein Album mit einer Karte.', 'Dieser Link enthält ein Album mit {n} Karten.'], merge: 'Möchtest du es auf dieses Gerät übernehmen? Was du hier schon gesammelt hast, bleibt erhalten.', broken: 'Der Link ist unvollständig. Kopiere ihn noch einmal ganz und versuch es erneut.', nothing: 'Die Karten aus diesem Link sind schon alle in deinem Album.', added: ['Eine Karte übernommen.', '{n} Karten übernommen.'], blocked: 'Dein Browser erlaubt das Speichern nicht.', erased: 'Dein Album ist gelöscht.', praise: 'Geschafft: In meinem Katzentarot-Album sind alle {total} Katzen!', backup: 'Mein Katzentarot-Album', albumLink: 'Link' },
  en: { toDark: 'Dark mode', toLight: 'Light mode', open: '“', close: '”', as: '{name} as {card}', copied: 'Link copied', link: 'Link to the card', starring: '{name} is playing the leading role', unnamed: 'Your cat', note: 'You will see it on every card you draw.', change: 'Change cat', mute: 'Turn meowing off', unmute: 'Turn meowing on', quiet: 'Can’t hear anything? Turn up your device.', day: 'Card of the day, {date}', free: 'Draw freely', shuffle: 'Shuffle again', mine: 'Draw your own card of the day', pickDay: 'Choose your card of the day.', pickFree: 'Draw as often as you like.', newCard: 'New in your album: {n} of {total}.', oldCard: 'In your album: {n} of {total}.', allCards: 'You did it! All {total} cats are in your album.', collected: '{n} of {total} collected', since: 'Started on {date}.', full: 'You did it! All {total} cats have found their way to you. Your next card of the day starts a new album, and this one stays saved.', finished: 'Full albums: {n}', on: 'collected on {date}', lacking: 'still missing', ask: ['This link contains an album with one card.', 'This link contains an album with {n} cards.'], merge: 'Would you like to add it to this device? Everything you have collected here will stay.', broken: 'The link is incomplete. Copy the whole link and try again.', nothing: 'All the cards from this link are already in your album.', added: ['One card added.', '{n} cards added.'], blocked: 'Your browser does not allow saving.', erased: 'Your album has been deleted.', praise: 'I did it: all {total} cats are in my Cat Tarot album!', backup: 'My Cat Tarot album', albumLink: 'Link' },
}[lang];

const fill = (text, values) => text.replace(/\{(\w+)\}/g, (_, key) => values[key]);

// Hell und dunkel: Ohne eigene Wahl gilt die Einstellung des Geräts.
const themeButton = document.getElementById('theme');
const systemDark = matchMedia('(prefers-color-scheme: dark)');
const isDark = () => (root.dataset.theme ? root.dataset.theme === 'dark' : systemDark.matches);
const labelTheme = () => { themeButton.textContent = isDark() ? LABELS.toLight : LABELS.toDark; };
themeButton.addEventListener('click', () => {
  root.dataset.theme = isDark() ? 'light' : 'dark';
  try { localStorage.setItem('theme', root.dataset.theme); } catch { /* Speicher gesperrt: Wahl gilt nur für diese Seite */ }
  labelTheme();
});
systemDark.addEventListener('change', labelTheme);
labelTheme();
themeButton.hidden = false;

const titleWithCat = (cat, name) => (cat?.name
  ? fill(LABELS.as, { name: cat.name, card: name }) : name);

// Teilen-Menü, sonst Zwischenablage, sonst ein Feld mit dem Link: Eingebettete Browser sperren oft eines davon.
const enableShare = (button, describe) => button.addEventListener('click', async () => {
  const data = describe();
  hideLink(button);
  if (navigator.share) {
    try { await navigator.share(data); return; } catch (error) { if (error.name === 'AbortError') return; }
  }
  try {
    await navigator.clipboard.writeText(data.text ? `${data.text} ${data.url}` : data.url);
    button.textContent = LABELS.copied;
  } catch {
    const field = Object.assign(document.createElement('input'), { className: 'link', type: 'text', readOnly: true, value: data.url });
    field.setAttribute('aria-label', data.label ?? LABELS.link);
    button.parentElement.after(field);
    field.focus();
    field.select();
  }
});
const hideLink = (button) => {
  button.textContent = button.dataset.label;
  if (button.parentElement.nextElementSibling?.matches('.link')) button.parentElement.nextElementSibling.remove();
};

// Feld „Deine Katze auf den Karten“: zeigt die gespeicherte Katze.
const own = document.querySelector('.own');
const describeCat = async () => {
  const cat = window.OwnCat.load();
  if (!cat) return;
  own.querySelector('h2').textContent = LABELS.starring.replace('{name}', () => cat.name || LABELS.unnamed);
  own.querySelector('p').textContent = LABELS.note;
  own.querySelector('a').textContent = LABELS.change;
  try { own.querySelector('img').src = await window.OwnCat.portrait(base, cat, 'body'); } catch { /* Vorlage nicht geladen: Beispielkatze bleibt stehen */ }
};
if (own) describeCat();

// Seite einer einzelnen Karte: Eine gespeicherte eigene Katze übernimmt auch hier die Hauptrolle.
const cardPage = document.querySelector('[data-card]');
if (cardPage) {
  const { load, toHash, render } = window.OwnCat;
  const { card: id, name } = cardPage.dataset;
  const title = cardPage.querySelector('h1');
  const share = document.getElementById('share');
  const home = new URL(`${base}${lang === 'en' ? 'en/' : ''}`, location.href);
  let shown = null;
  const cat = load();
  if (cat) {
    render(base, id, cat, name).then((src) => {
      shown = cat;
      const picture = cardPage.querySelector('.card img');
      picture.src = src;
      title.textContent = titleWithCat(cat, name);
      picture.alt = title.textContent;
    }).catch(() => { /* Vorlage nicht geladen: normale Karte bleibt stehen */ });
  }
  enableShare(share, () => ({ title: title.textContent, url: shown ? home.href + toHash(id, shown) : location.href }));
  share.hidden = false;
}

// Miauen beim Umdrehen
let openCard = null; // offene Karte der Startseite
let upcoming = []; // Karten, die gerade verdeckt ausliegen
const expect = (cards) => {
  upcoming = cards.map(({ id }) => id);
  window.Meow.prepare(upcoming);
};
const soundButton = document.getElementById('sound');
if (soundButton && window.Meow.available) {
  const { isOn, turn, prepare } = window.Meow;
  const label = () => { soundButton.textContent = isOn() ? LABELS.mute : LABELS.unmute; };
  const help = Object.assign(document.createElement('span'), { className: 'help', textContent: LABELS.quiet, hidden: true });
  soundButton.after(help);
  soundButton.addEventListener('click', () => {
    turn(!isOn());
    label();
    help.hidden = !isOn();
    // Hörprobe: der Ton der offenen Karte, sonst der ruhige der Hohepriesterin
    const id = openCard ?? window.OwnCat.fromHash(location.hash).id.split(',')[0];
    window.Meow.play(findCard(id) ? id : '02-hohepriesterin', window.OwnCat.load()?.age === 'kitten');
    prepare(upcoming);
  });
  label();
  soundButton.hidden = false;
}

const findCard = (id) => window.DECK.find((entry) => entry.id === id);
const drawCards = (count) => {
  const pool = [...window.DECK];
  return Array.from({ length: count }, () => pool.splice(Math.floor(Math.random() * pool.length), 1)[0]);
};
// Bild und Titel einer Karte, mit eigener Katze, wenn es eine gibt.
const depict = async (card, cat) => {
  const [name] = card[lang];
  if (cat) {
    try { return { src: await window.OwnCat.render(base, card.id, cat, name), title: titleWithCat(cat, name) }; } catch { /* Vorlage nicht geladen: normale Karte zeigen */ }
  }
  return { src: `${base}cards/${lang}/${card.id}.svg`, title: name };
};
const quoted = (quote) => LABELS.open + quote + LABELS.close;

// Startseite: Die erste Karte eines Tages ist die Karte des Tages, danach zieht man frei.
// Freie und geteilte Karten stehen mit der eigenen Katze im Link. Die Tageskarte nicht, sonst zeigte ein Lesezeichen morgen noch die alte.
const deck = document.getElementById('deck');
if (deck) {
  const { load, toHash, fromHash } = window.OwnCat;
  const { today, keep, deal, dateOf, album, isUsable } = window.Days;
  const reading = document.getElementById('reading');
  const share = document.getElementById('share');
  const again = document.getElementById('again');
  const prompt = document.getElementById('prompt');
  const toToday = [...document.querySelectorAll('.today')];
  const picks = [...deck.querySelectorAll('.pick')];
  const languageLink = document.querySelector('header [hreflang]');
  const languageUrl = languageLink.getAttribute('href');
  const longDate = new Intl.DateTimeFormat(lang === 'en' ? 'en-GB' : 'de-DE', { weekday: 'long', day: 'numeric', month: 'long' });
  let drawn = [];
  let latest = 0;
  let forToday = false; // Die ausliegenden Karten sind für heute, noch ist keine gewählt.
  let shownDay = null; // Datum der offenen Tageskarte
  let link = '';

  const setHash = (hash) => {
    history.replaceState(null, '', hash || location.pathname);
    languageLink.href = languageUrl + hash;
  };

  const show = async (card, cat, isToday, isNew = false) => {
    latest += 1;
    const run = latest;
    const now = new Date();
    const { src, title } = await depict(card, cat);
    if (run !== latest) return;
    const [, quote, meaning, detail, question] = card[lang];
    const front = reading.querySelector('.front');
    front.src = src;
    front.alt = title;
    reading.querySelector('h2').textContent = title;
    reading.querySelector('blockquote').textContent = quoted(quote);
    for (const [part, text] of Object.entries({ meaning, detail, question })) reading.querySelector(`.${part}`).textContent = text;
    hideLink(share);
    openCard = card.id;
    expect([]);
    shownDay = isToday ? dateOf(now) : null;
    for (const part of ['.day', '.asleep', '.collected']) reading.querySelector(part).hidden = !isToday;
    reading.querySelector('.day').textContent = LABELS.day.replace('{date}', longDate.format(now));
    const { owned, total, isFull } = album();
    reading.querySelector('.collected span').textContent = fill(isFull ? LABELS.allCards : isNew ? LABELS.newCard : LABELS.oldCard, { n: owned.size, total });
    const hasToday = today() !== null;
    for (const button of toToday) button.hidden = isToday || !hasToday;
    if (isToday) again.textContent = LABELS.free;
    else again.textContent = hasToday || !isUsable() ? LABELS.shuffle : LABELS.mine;
    prompt.hidden = true;
    deck.hidden = true;
    reading.hidden = false;
    link = toHash(card.id, cat);
    setHash(isToday ? '' : link);
  };

  const showDeck = () => {
    latest += 1;
    const hasToday = today() !== null;
    forToday = isUsable() && !hasToday;
    drawn = forToday ? deal(picks.length) : drawCards(picks.length);
    expect(drawn);
    openCard = null;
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
    const card = findCard(today());
    if (!card) { showDeck(); return; }
    deck.hidden = true;
    await show(card, load(), true);
  };
  // Eine Katze aus einem geteilten Link wird nur gezeigt, nicht gespeichert.
  const readLink = () => {
    const { id, cat } = fromHash(location.hash);
    const card = findCard(id);
    if (!card) { showToday(); return; }
    deck.hidden = true;
    show(card, cat ?? load(), false);
  };
  const focusCard = () => {
    reading.querySelector('h2').focus({ preventScroll: true });
    if (reading.getBoundingClientRect().top < 0) reading.scrollIntoView();
  };

  picks.forEach((button, index) => button.addEventListener('click', async () => {
    const cat = load();
    let card = drawn[index];
    let isToday = false;
    let isNew = false;
    if (forToday) {
      // In einem anderen Tab kann die Tageskarte inzwischen gezogen sein.
      const earlier = findCard(today());
      if (earlier) card = earlier;
      isNew = !earlier && keep(card.id);
      isToday = Boolean(earlier) || isNew;
    }
    window.Meow.play(card.id, cat?.age === 'kitten');
    await show(card, cat, isToday, isNew);
    focusCard();
  }));
  again.addEventListener('click', () => {
    showDeck();
    picks[0].focus({ preventScroll: true });
  });
  for (const button of toToday) button.addEventListener('click', async () => { await showToday(); focusCard(); });
  enableShare(share, () => ({ title: reading.querySelector('h2').textContent, url: new URL(link, location.href).href }));
  // Bleibt die Seite über Nacht offen, liegt am Morgen eine neue Karte bereit.
  const checkDay = () => { if (!document.hidden && shownDay && shownDay !== dateOf(new Date())) showToday(); };
  document.addEventListener('visibilitychange', checkDay);
  addEventListener('focus', checkDay);
  addEventListener('pageshow', checkDay);
  addEventListener('hashchange', readLink);
  readLink();
}

// Drei Karten: Jeder Platz hat eine eigene Bedeutung. Im Link stehen die drei Karten, durch Kommas getrennt.
const spread = document.getElementById('spread');
if (spread) {
  const { load, toHash, fromHash } = window.OwnCat;
  const spots = [...spread.querySelectorAll('.spot')];
  const texts = [...spread.querySelectorAll('.readings section')];
  const summary = spread.querySelector('.sum');
  const actions = spread.querySelector('.actions');
  const share = document.getElementById('share');
  const languageLink = document.querySelector('header [hreflang]');
  const languageUrl = languageLink.getAttribute('href');
  const facedown = spots.map((spot) => spot.querySelector('.pick'));
  const { dataset: together } = summary;
  let drawn = [];
  let cat = null;
  let open = 0;
  let round = 0;

  // Welche Gruppe kommt mindestens zweimal vor? Zahlen stehen für die großen Arkana.
  const summarise = () => {
    const groups = drawn.map(({ id }) => (/^\d/.test(id) ? 'major' : id.split('-')[0]));
    return together[groups.find((group, i) => groups.indexOf(group) !== i) ?? 'mixed'];
  };

  const finish = () => {
    const hash = toHash(drawn.map(({ id }) => id).join(), cat);
    summary.querySelector('p').textContent = summarise();
    summary.hidden = false;
    actions.hidden = false;
    history.replaceState(null, '', hash);
    languageLink.href = languageUrl + hash;
  };

  const turn = async (index) => {
    const card = drawn[index];
    const run = round;
    const { src, title } = await depict(card, cat);
    if (run !== round || !facedown[index].isConnected) return;
    const picture = document.createElement('div');
    picture.className = 'card';
    const front = Object.assign(new Image(700, 1200), { className: 'front', src, alt: title });
    const back = Object.assign(new Image(700, 1200), { className: 'back', src: `${base}cards/back.svg`, alt: '' });
    picture.append(front, back);
    facedown[index].replaceWith(picture);
    const [, quote, , detail] = card[lang];
    const text = texts[index];
    text.querySelector('h2').textContent = title;
    text.querySelector('blockquote').textContent = quoted(quote);
    text.querySelector('.detail').textContent = detail;
    text.querySelector('.more').href = `../${toHash(card.id, cat)}`;
    text.hidden = false;
    open += 1;
    if (open === spots.length) finish();
  };

  const reset = () => {
    round += 1;
    open = 0;
    spots.forEach((spot, i) => { if (!facedown[i].isConnected) spot.querySelector('.card').replaceWith(facedown[i]); });
    for (const part of [...texts, summary, actions]) part.hidden = true;
    hideLink(share);
  };

  const start = () => {
    reset();
    cat = load();
    drawn = drawCards(spots.length);
    expect(drawn);
    history.replaceState(null, '', location.pathname);
    languageLink.href = languageUrl;
  };

  // Eine Katze aus einem geteilten Link wird nur gezeigt, nicht gespeichert.
  const readLink = () => {
    const link = fromHash(location.hash);
    const cards = [...new Set(link.id.split(','))].map(findCard).filter(Boolean);
    if (cards.length !== spots.length) { start(); return; }
    reset();
    cat = link.cat ?? load();
    drawn = cards;
    spots.forEach((_, index) => turn(index));
  };

  facedown.forEach((button, index) => button.addEventListener('click', async () => {
    window.Meow.play(drawn[index].id, cat?.age === 'kitten');
    await turn(index);
    const next = facedown.find((other) => other.isConnected);
    (next ?? texts[0].querySelector('h2')).focus({ preventScroll: true });
  }));
  document.getElementById('again').addEventListener('click', () => {
    start();
    facedown[0].focus({ preventScroll: true });
    if (spread.getBoundingClientRect().top < 0) spread.scrollIntoView();
  });
  enableShare(share, () => ({ title: document.title, url: location.href }));
  addEventListener('hashchange', readLink);
  readLink();
}

// Sammelalbum in der Übersicht: alle Karten bleiben sichtbar, die fehlenden nur blasser.
const albumBox = document.getElementById('album');
if (albumBox) {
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
    const { owned, total, isFull, finished, since } = album();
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
  if (location.hash === '#album') albumBox.scrollIntoView();
}

// Wer schon beim Laden getippt hat (Skript im HTML vor den Karten), bekommt seine Karte jetzt.
if (window.early) {
  removeEventListener('click', window.keepEarly);
  for (const pick of window.early) if (!pick.closest('[hidden]')) pick.click();
}
