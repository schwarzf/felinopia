'use strict';

// Eigene Besucherzählung (counter/worker.js) ohne Cookies: Ein unsichtbares Bild meldet Seite und Name der Herkunftswebsite, sonst nichts.
// Bildschirm, Zeitzone und Ähnliches liest die Seite bewusst nicht aus. Album und Erinnerungskarte laden diese Datei nicht.
(() => {
  const { read, write } = window.Common;
  const KEY = 'tbTrackingEnabled'; // Name stammt vom früheren Dienst Trackboxx, damit alte Widersprüche weiter gelten. „no“ schaltet die Zählung ab.
  const isOff = () => read(KEY) === 'no';

  // Schalter in der Datenschutzerklärung
  const button = document.getElementById('stats');
  if (button) {
    const label = () => { button.textContent = isOff() ? button.dataset.on : button.dataset.off; };
    button.addEventListener('click', () => {
      write(KEY, isOff() ? null : 'no');
      label();
    });
    label();
    button.hidden = false;
  }

  // Tests und lokale Vorschau zählen nicht. Wer gerade zur eigenen Sprache wechselt, zählt erst dort.
  if (location.hostname !== 'felinopia.com' || isOff() || 'leaving' in document.documentElement.dataset) return;

  // Nur der Name der Website, denn in ihrer Adresse können Suchbegriffe, Karten und Namen stehen.
  const from = URL.canParse(document.referrer) ? new URL(document.referrer).hostname : '';
  new Image().src = `https://felinopia-zaehler.florian-schwarz2.workers.dev/besuch.gif?${new URLSearchParams({ p: location.pathname, r: from })}`;
})();
