'use strict';

// Besondere Tage (tools/occasions.py): Jeder hat einen eigenen Spruch, die meisten auch eine eigene Kartenrückseite (cards/back-<Anlass>.svg).
window.Occasions = (() => {
  const LABELS = window.LABELS.occasions; // days, backs und texts, aus tools/occasions.py und tools/texts/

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
    const fixed = LABELS.days[`${month + 1}-${day}`];
    if (fixed) return { key: fixed, text: LABELS.texts[fixed] };
    const [from, to] = [new Date(year, month, day), new Date(year, month, day + 1)];
    const near = Math.round((from / 864e5 - FIRST) / MONTH - 0.5);
    const k = [near - 1, near, near + 1].find((n) => fullMoon(n) >= from && fullMoon(n) < to);
    return k === undefined ? null : { key: 'fullmoon', text: LABELS.texts.fullmoon[k % LABELS.texts.fullmoon.length] };
  };

  // Anlass, wenn er eine eigene Rückseite hat
  const backOf = (now) => LABELS.backs.find((key) => key === of(now)?.key);

  return { of, backOf };
})();
