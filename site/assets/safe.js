'use strict';

// Album und Tagebuch sichern, von einem anderen Gerät übernehmen und löschen.
(() => {
  const { lang, fill, enableShare, hideLink, isApp } = window.Page;
  const { Backup, Days, Notes, Years } = window;
  const LABELS = {
    de: {
      cards: ['eine Karte', '{n} Karten'],
      notes: ['eine Notiz', '{n} Notizen'],
      years: ['eine Jahreskarte', '{n} Jahreskarten'],
      ask: 'Diese Sicherung bringt dir {what}. Möchtest du sie auf dieses Gerät übernehmen? Was du hier schon hast, bleibt erhalten.',
      brokenLink: 'Der Link ist unvollständig. Kopiere ihn noch einmal ganz und versuch es erneut.',
      brokenFile: 'Diese Datei lässt sich nicht lesen. Nimm die ganze Datei, so wie du sie gespeichert hast.',
      nothing: 'Alles aus dieser Sicherung ist hier schon vorhanden.',
      added: 'Übernommen: {what}.',
      blocked: 'Dein Browser erlaubt das Speichern nicht.',
      erased: 'Album, Jahreskarten und Notizen sind gelöscht.',
      title: 'Mein Katzentarot-Album',
      link: 'Sicherungslink',
    },
    en: {
      cards: ['one card', '{n} cards'],
      notes: ['one note', '{n} notes'],
      years: ['one card of the year', '{n} cards of the year'],
      ask: 'This backup brings you {what}. Would you like to add it to this device? Everything you already have here will stay.',
      brokenLink: 'The link is incomplete. Copy the whole link and try again.',
      brokenFile: 'This file cannot be read. Use the whole file, just as you saved it.',
      nothing: 'Everything in this backup is already here.',
      added: 'Added: {what}.',
      blocked: 'Your browser does not allow saving.',
      erased: 'Your album, cards of the year and notes have been deleted.',
      title: 'My Cat Tarot album',
      link: 'Backup link',
    },
  }[lang];

  const box = document.getElementById('album');
  const find = (selector) => box.querySelector(selector);
  const safe = find('#backup');
  const status = safe.querySelector('[role=status]');
  const saveLink = find('#save');
  const heading = document.querySelector('h1');
  const changed = () => dispatchEvent(new Event('albumchange'));

  // „23 Karten, 2 Notizen und eine Jahreskarte“
  const describe = ({ cards, notes, years }) => {
    const parts = [[LABELS.cards, cards], [LABELS.notes, notes], [LABELS.years, years]].filter(([, n]) => n > 0).map(([[one, many], n]) => (n === 1 ? one : fill(many, { n })));
    return new Intl.ListFormat(lang).format(parts);
  };
  const hasNews = (backup) => describe(Backup.news(backup)) !== '';

  const render = () => {
    const isEmpty = Backup.isEmpty();
    for (const part of box.querySelectorAll('.filled')) part.hidden = isEmpty;
    const isShort = Backup.toLink() !== null;
    saveLink.hidden = !isShort;
    find('#too-long').hidden = isShort;
    find('#private').hidden = Object.keys(Notes.all()).length === 0;
    find('#sure').hidden = true;
    hideLink(saveLink);
  };
  enableShare(saveLink, () => ({ title: LABELS.title, url: new URL(Backup.toLink(), location.href).href, label: LABELS.link }));
  find('#save-file').addEventListener('click', () => { status.textContent = ''; Backup.saveFile(); });

  // Eingefügter Link oder gewählte Datei
  const load = (text, broken) => {
    const backup = Backup.read(text);
    const news = backup && describe(Backup.news(backup));
    if (!backup) status.textContent = broken;
    else if (!news) status.textContent = Days.isUsable() ? LABELS.nothing : LABELS.blocked;
    else status.textContent = Backup.add(backup) ? fill(LABELS.added, { what: news }) : LABELS.blocked;
    if (news) changed();
    return Boolean(news);
  };
  const paste = find('#paste');
  find('#open').addEventListener('submit', (event) => {
    event.preventDefault();
    if (load(paste.value, LABELS.brokenLink)) paste.value = '';
  });
  const chosen = find('#open-file');
  chosen.addEventListener('change', async () => {
    const [file] = chosen.files;
    if (!file) return;
    let text = '';
    try { text = await file.text(); } catch { /* nicht lesbar */ }
    chosen.value = '';
    load(text, LABELS.brokenFile);
  });

  // Geöffneter Link von einem anderen Gerät: erst fragen, dann übernehmen.
  const restore = find('#restore');
  const [question, yes, no] = ['p', '.yes', '.no'].map((selector) => restore.querySelector(selector));
  let offered = null;
  const readAddress = () => {
    if (!Days.isUsable() || !location.hash.startsWith('#album=')) { restore.hidden = true; return; }
    offered = Backup.read(location.hash);
    const isNews = Boolean(offered) && hasNews(offered);
    if (isNews) question.textContent = fill(LABELS.ask, { what: describe(Backup.news(offered)) });
    else question.textContent = offered ? LABELS.nothing : LABELS.brokenLink;
    yes.hidden = !isNews;
    no.textContent = isNews ? no.dataset.no : no.dataset.close;
    restore.hidden = false;
    box.scrollIntoView();
  };
  const closeRestore = () => {
    history.replaceState(null, '', location.pathname);
    restore.hidden = true;
    heading.focus();
  };
  yes.addEventListener('click', () => {
    if (!Backup.add(offered)) { question.textContent = LABELS.blocked; return; }
    changed();
    closeRestore();
  });
  no.addEventListener('click', closeRestore);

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
    for (const part of [Days, Notes, Years]) part.erase();
    changed();
    status.textContent = LABELS.erased;
    heading.focus();
  });

  addEventListener('albumchange', render);
  addEventListener('notechange', render);
  addEventListener('hashchange', readAddress);
  render();
  readAddress();
  // In der neuen App ist das Album leer. Wer eine Sicherung mitbringt, findet das Feld dafür sofort.
  if (isApp && Backup.isEmpty()) safe.open = true;
})();
