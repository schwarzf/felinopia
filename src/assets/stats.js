'use strict';

// Besucherzählung mit Trackboxx, ohne Cookies und ohne fremdes Programm: Ein unsichtbares Bild meldet Seite und Herkunft, sonst nichts.
// Bildschirm, Zeitzone und Ähnliches liest die Seite bewusst nicht aus. Album und Erinnerungskarte laden diese Datei nicht.
(() => {
  const KEY = 'tbTrackingEnabled'; // Eintrag von Trackboxx: von dort übernommen, „no“ schaltet die Zählung ab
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

  // Ohne Anhängsel hinter „?“ und „#“, denn dort können Suchbegriffe, Karten und Namen stehen.
  const [from] = document.referrer.split(/[?#]/);
  const visit = new URLSearchParams({ sid: 'TB-71532482', h: location.origin, p: location.pathname, r: from });
  new Image().src = `https://hit.trackboxx.info/visit-handler?${visit}`;
})();
