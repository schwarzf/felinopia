'use strict';

// Anleitung für den Startbildschirm und tägliche Erinnerung.
(() => {
  const { home, copyLink, isApp } = window.Page;
  const { isEmpty, toLink, saveFile } = window.Backup;
  const find = (selector) => document.querySelector(selector);

  find('#setup').hidden = isApp;
  find('#inside').hidden = !isApp;

  // Ohne Album gibt es nichts mitzunehmen. Passt es nicht in einen Link, zieht es als Datei um.
  const link = toLink();
  for (const step of document.querySelectorAll('.filled')) step.hidden = isEmpty();
  if (link) find('#by-file').hidden = true;
  else find('#by-link').hidden = true;
  find('#take-file').addEventListener('click', saveFile);
  const take = find('#take');
  take.addEventListener('click', () => {
    copyLink(take, { url: new URL(`${home}album/${link}`, location.href).href });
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
