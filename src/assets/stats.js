'use strict';

// Besucherzählung mit Trackboxx, ohne Cookies. Album und Erinnerungskarte laden diese Datei nicht.
// tracker-ad.js meldet auch Klicks mit Beschriftung. Alles mit der Klasse „um-no-capture“ lässt es aus: der Inhalt der Seite und die Sprachauswahl,
// denn dort stehen gezogene Karten, Katzennamen und Notizen.
(() => {
  const KEY = 'tbTrackingEnabled'; // Eintrag von Trackboxx: „no“ schaltet die Zählung ab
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

  for (const area of document.querySelectorAll('main, .languages')) area.classList.add('um-no-capture');
  // Trackboxx meldet auch angetippte Links nach außen. In denen zum Teilen stehen Karte und Katzenname.
  document.getElementById('platforms')?.addEventListener('click', (event) => event.stopPropagation(), true);

  // Bis das Skript geladen ist, sammelt eine Liste die Aufrufe.
  const queue = (...values) => { queue.q.push(values); };
  queue.q = [];
  window.trackboxx ??= queue;
  window.trackboxx('set', 'siteId', 'TB-71532482');
  window.trackboxx('trackPageview');
  document.head.append(Object.assign(document.createElement('script'), { id: 'trackboxx-script', async: true, src: 'https://cdn.trackboxx.info/p/tracker-ad.js' }));
})();
