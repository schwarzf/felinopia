'use strict';

// Anleitung für den Startbildschirm und tägliche Erinnerung.
(() => {
  const { lang, base, copyLink, isApp } = window.Page;
  const { album, toLink } = window.Days;
  const find = (selector) => document.querySelector(selector);

  find('#setup').hidden = isApp;
  find('#inside').hidden = !isApp;

  // Ohne Album gibt es nichts mitzunehmen.
  const hasAlbum = album().owned.size > 0;
  for (const step of document.querySelectorAll('.filled')) step.hidden = !hasAlbum;
  const take = find('#take');
  take.addEventListener('click', () => {
    const overview = lang === 'en' ? 'en/cards/' : 'karten/';
    copyLink(take, { url: new URL(`${base}${overview}${toLink()}`, location.href).href });
  });

  // Chrome und Edge können die App auf Knopfdruck installieren und melden sich dafür.
  const install = find('#install');
  let offer = null;
  addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault();
    offer = event;
    install.hidden = false;
  });
  install.querySelector('button').addEventListener('click', async () => {
    install.hidden = true; // Das Angebot gilt nur einmal.
    await offer.prompt();
  });

  const time = find('#time');
  const remind = find('#remind');
  const setTime = () => { remind.href = remind.getAttribute('href').replace(/\d{4}(?=\.ics$)/, time.value); };
  time.addEventListener('change', setTime);
  find('.when').hidden = false;
  setTime(); // Der Browser merkt sich beim Zurückgehen die Auswahl.
})();
