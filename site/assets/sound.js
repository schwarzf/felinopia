'use strict';

// Leises Miauen beim Umdrehen, im Browser erzeugt: eine Stimme, deren Klangfarbe von „mi“ über „a“ zu „u“ wandert.
window.Meow = (() => {
  const LOUDNESS = 0.36;
  const VOWELS = [ // Mittenfrequenz zu Beginn, beim offenen Maul und am Ende; Güte; Anteil
    { path: [420, 1050, 480], q: 5, share: 1 },
    { path: [2300, 1750, 1050], q: 8, share: 0.55 },
    { path: [3400, 3100, 2700], q: 9, share: 0.16 },
  ];

  // pitch: 1 erwachsen, höher für Kätzchen. Liefert die Dauer in Sekunden.
  const sing = (context, pitch = 1, start = context.currentTime) => {
    const length = 0.62 / Math.sqrt(pitch);
    const at = (part) => start + length * part;
    const glide = (param, [first, middle, last]) => {
      param.setValueAtTime(first, start);
      param.exponentialRampToValueAtTime(middle, at(0.38));
      param.exponentialRampToValueAtTime(last, at(1));
    };

    const voice = context.createOscillator();
    voice.type = 'sawtooth';
    glide(voice.frequency, [430 * pitch, 640 * pitch, 390 * pitch]);
    const tremble = context.createOscillator();
    const depth = context.createGain();
    tremble.frequency.value = 7;
    depth.gain.value = 9 * pitch;
    tremble.connect(depth).connect(voice.frequency);

    const volume = context.createGain();
    volume.gain.setValueAtTime(0.0001, start);
    volume.gain.exponentialRampToValueAtTime(LOUDNESS * 0.45, at(0.12));
    volume.gain.exponentialRampToValueAtTime(LOUDNESS, at(0.38));
    volume.gain.exponentialRampToValueAtTime(LOUDNESS * 0.4, at(0.75));
    volume.gain.exponentialRampToValueAtTime(0.0001, at(1));
    const soften = context.createBiquadFilter();
    soften.type = 'lowpass';
    soften.frequency.value = 4200;
    volume.connect(soften).connect(context.destination);

    for (const { path, q, share } of VOWELS) {
      const formant = context.createBiquadFilter();
      const level = context.createGain();
      formant.type = 'bandpass';
      formant.Q.value = q;
      level.gain.value = share;
      glide(formant.frequency, path.map((frequency) => frequency * Math.sqrt(pitch)));
      voice.connect(formant).connect(level).connect(volume);
    }
    for (const oscillator of [voice, tremble]) {
      oscillator.start(start);
      oscillator.stop(at(1));
    }
    return length;
  };

  let context = null;
  const available = 'AudioContext' in window;
  let on = false;
  try { on = localStorage.getItem('sound') === 'on'; } catch { /* Speicher gesperrt: Ton bleibt aus */ }
  const isOn = () => on;
  const turn = (value) => {
    on = value;
    try { if (on) localStorage.setItem('sound', 'on'); else localStorage.removeItem('sound'); } catch { /* Wahl gilt nur für diese Seite */ }
  };

  // Direkt beim Tippen aufrufen, sonst bleibt der Ton in Safari stumm. Jedes Miauen klingt ein wenig anders.
  const play = (young) => {
    if (!available || !on) return;
    try {
      context ??= new AudioContext();
      if (context.state !== 'running') context.resume().catch(() => {});
      sing(context, (young ? 1.35 : 1) * (0.96 + Math.random() * 0.08));
    } catch { /* Kein Ton möglich: Die Karte dreht sich trotzdem um. */ }
  };

  return { sing, play, isOn, turn, available };
})();
