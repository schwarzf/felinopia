'use strict';

// Miauen beim Umdrehen: Aufnahme einer echten Katze mit etwas Hall und einer leisen Klangschale.
window.Meow = (() => {
  const LOUDNESS = 0.3;
  const KITTEN = 1.3; // schneller abgespielt klingt sie höher und jünger
  const file = document.currentScript.src.replace('sound.js', 'meow.mp3');

  let bytes = null;
  const load = () => {
    bytes ??= fetch(file).then((response) => {
      if (!response.ok) throw new Error(`Aufnahme nicht geladen: ${response.status}`);
      return response.arrayBuffer();
    }).catch((error) => { bytes = null; throw error; });
    return bytes;
  };

  // Jedes Miauen klingt ein wenig anders.
  const sing = async (context, young) => {
    const recording = await context.decodeAudioData((await load()).slice(0));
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
  // Schon beim Öffnen der Seite laden, damit das erste Miauen nicht zu spät kommt.
  if (available && on) load().catch(() => { /* beim Umdrehen folgt ein neuer Versuch */ });

  // Direkt beim Tippen aufrufen, sonst bleibt der Ton in Safari stumm.
  const play = (young) => {
    if (!available || !on) return;
    try {
      context ??= new AudioContext();
      if (context.state !== 'running') context.resume().catch(() => {});
      sing(context, young).catch(() => { /* Aufnahme fehlt: Die Karte dreht sich trotzdem um. */ });
    } catch { /* Kein Ton möglich: Die Karte dreht sich trotzdem um. */ }
  };

  return { sing, play, isOn, turn, available };
})();
