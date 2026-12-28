'use strict';

// Besondere Tage: Jeder hat einen eigenen Spruch und eine eigene Kartenrückseite (cards/back-<Anlass>.svg).
window.Occasions = (() => {
  const LABELS = {
    de: {
      newyear: 'Frohes neues Jahr! Die Katze hat sich nichts vorgenommen. Es läuft ja.',
      catday: 'Heute ist Weltkatzentag. Die Katze fragt, was an den anderen Tagen war.',
      halloween: 'Heute ist Halloween. Die Katze kommt ausdrücklich von links.',
      fullmoon: ['Heute ist Vollmond. Die Katze hat nachts um drei noch etwas vor.', 'Heute ist Vollmond. Die Katze sagt, sie habe ihn aufgehängt.', 'Heute ist Vollmond. Die Katze schläft erst, wenn du aufstehst.'],
    },
    en: {
      newyear: 'Happy New Year! The cat has made no resolutions. Things are fine as they are.',
      catday: 'It’s International Cat Day. The cat asks what all the other days were.',
      halloween: 'It’s Halloween. The cat will be crossing your path on purpose.',
      fullmoon: ['It’s a full moon. The cat has plans for three in the morning.', 'It’s a full moon. The cat says it hung it up there.', 'It’s a full moon. The cat will sleep once you get up.'],
    },
  }[window.Page.lang];
  const FIXED = { '1-1': ['newyear', LABELS.newyear], '8-8': ['catday', LABELS.catday], '10-31': ['halloween', LABELS.halloween] };

  // Zeitpunkt des Vollmonds Nummer k, gezählt ab Januar 2000. Größte Glieder nach Jean Meeus, Astronomical Algorithms, Kapitel 49.
  // Bis 2076 mit einer Astronomie-Bibliothek verglichen: höchstens vier Minuten daneben.
  const MONTH = 29.530588861;
  const FIRST = 2451550.09766 - 2440587.5; // Neumond im Januar 2000, in Tagen seit 1970
  const fullMoon = (k) => {
    const n = k + 0.5;
    const t = n / 1236.85;
    const sin = (degrees) => Math.sin(degrees * Math.PI / 180);
    const e = 1 - 0.002516 * t;
    const sun = 2.5534 + 29.1053567 * n;
    const moon = 201.5643 + 385.81693528 * n + 0.0107582 * t * t;
    const node = 160.7108 + 390.67050284 * n - 0.0016118 * t * t;
    const shift = -0.40614 * sin(moon) + 0.17302 * e * sin(sun) + 0.01614 * sin(2 * moon) + 0.01043 * sin(2 * node) + 0.00734 * e * sin(moon - sun)
      - 0.00515 * e * sin(moon + sun) + 0.00209 * e * e * sin(2 * sun) - 0.00111 * sin(moon - 2 * node) - 0.00057 * sin(moon + 2 * node) - 0.00042 * sin(3 * moon);
    return (FIRST + MONTH * n + 0.00015437 * t * t + shift) * 864e5 - 69e3; // gut eine Minute zwischen astronomischer und bürgerlicher Zeit
  };

  // Anlass eines Kalendertags in Ortszeit oder null
  const of = (now) => {
    const [year, month, day] = [now.getFullYear(), now.getMonth(), now.getDate()];
    const fixed = FIXED[`${month + 1}-${day}`];
    if (fixed) return { key: fixed[0], text: fixed[1] };
    const [from, to] = [new Date(year, month, day), new Date(year, month, day + 1)];
    const near = Math.round((from / 864e5 - FIRST) / MONTH - 0.5);
    const k = [near - 1, near, near + 1].find((n) => fullMoon(n) >= from && fullMoon(n) < to);
    return k === undefined ? null : { key: 'fullmoon', text: LABELS.fullmoon[k % LABELS.fullmoon.length] };
  };

  return { of };
})();
