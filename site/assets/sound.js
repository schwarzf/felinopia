'use strict';

// Miauen beim Umdrehen: echte Katzen mit etwas Hall und einem Klang, der zur Karte passt.
// Jede große Karte hat ihren eigenen Ton, die kleinen teilen sich einen je Farbe (tools/sounds.py).
window.Meow = (() => {
  const LOUDNESS = 0.3;
  const KITTEN = 1.3; // schneller abgespielt klingt sie höher und jünger
  const { src } = document.currentScript;
  const nameOf = (id) => (/^\d/.test(id) ? id : id.split('-')[0]);

  const recordings = new Map();
  const load = (name) => {
    if (!recordings.has(name)) {
      recordings.set(name, fetch(src.replace('sound.js', `meows/${name}.mp3`)).then((response) => {
        if (!response.ok) throw new Error(`Ton nicht geladen: ${response.status}`);
        return response.arrayBuffer();
      }).catch((error) => { recordings.delete(name); throw error; }));
    }
    return recordings.get(name);
  };

  // Jedes Miauen klingt ein wenig anders.
  const sing = async (context, name, young) => {
    const recording = await context.decodeAudioData((await load(name)).slice(0));
    const source = context.createBufferSource();
    const volume = context.createGain();
    source.buffer = recording;
    source.playbackRate.value = (young ? KITTEN : 1) * (0.98 + Math.random() * 0.04);
    volume.gain.value = LOUDNESS;
    source.connect(volume).connect(context.destination);
    source.start();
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
  // Töne der ausliegenden Karten vorab laden, damit das Miauen nicht zu spät kommt.
  const prepare = (ids) => {
    if (!available || !on) return;
    for (const id of ids) load(nameOf(id)).catch(() => { /* beim Umdrehen folgt ein neuer Versuch */ });
  };

  // Direkt beim Tippen aufrufen, sonst bleibt der Ton in Safari stumm.
  const play = (id, young) => {
    if (!available || !on) return;
    try {
      context ??= new AudioContext();
      if (context.state !== 'running') context.resume().catch(() => {});
      sing(context, nameOf(id), young).catch(() => { /* Aufnahme fehlt: Die Karte dreht sich trotzdem um. */ });
    } catch { /* Kein Ton möglich: Die Karte dreht sich trotzdem um. */ }
  };

  return { nameOf, sing, prepare, play, isOn, turn, available };
})();
