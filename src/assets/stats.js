'use strict';

// Eigene Besucherzählung (counter/worker.js) ohne Cookies: Ein unsichtbares Bild meldet Seite und Name der Herkunftswebsite, sonst nichts.
// Bildschirm, Zeitzone und Ähnliches liest die Seite bewusst nicht aus. Album und Erinnerungskarte laden diese Datei nicht.
(() => {
  const KEY = 'tbTrackingEnabled'; // Name stammt vom früheren Dienst Trackboxx, damit alte Widersprüche weiter gelten. „no“ schaltet die Zählung ab.
  const isOff = () => { try { return localStorage.getItem(KEY) === 'no'; } catch { return false; } };

  // Schalter in der Datenschutzerklärung
  const button = document.getElementById('stats');
  if (button) {
    const label = () => { button.textContent = isOff() ? button.dataset.on : button.dataset.off; };
    button.addEventListener('click', () => {
      try { if (isOff()) localStorage.removeItem(KEY); else localStorage.setItem(KEY, 'no'); } catch { /* Speicher gesperrt: nichts zu merken */ }
      label();
    });
    label();
    button.hidden = false;
  }

  if (location.hostname !== 'felinopia.com' || isOff()) return; // Tests und lokale Vorschau zählen nicht.

  // Nur der Name der Website, denn in ihrer Adresse können Suchbegriffe, Karten und Namen stehen.
  const from = URL.canParse(document.referrer) ? new URL(document.referrer).hostname : '';
  new Image().src = `https://felinopia-zaehler.florian-schwarz2.workers.dev/besuch.gif?${new URLSearchParams({ p: location.pathname, r: from })}`;
})();
