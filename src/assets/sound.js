'use strict';

// Miauen beim Umdrehen: echte Katzen mit etwas Hall und einem Klang, der zur Karte passt.
// Jede große Karte hat ihren eigenen Ton, die kleinen teilen sich einen je Farbe (tools/sounds.py).
// Bewusst mit <audio> statt Web Audio: Das bleibt in Safari nach App-Wechsel, Sperrbildschirm oder Anruf oft stumm.
window.Meow = (() => {
  const KITTEN = 1.3; // schneller abgespielt klingt sie höher und jünger
  const { src } = document.currentScript;
  const nameOf = (id) => (/^\d/.test(id) ? id : id.split('-')[0]);
  const urlOf = (name) => src.replace('sound.js', `meows/${name}.mp3`);
  const available = 'Audio' in window && new Audio().canPlayType('audio/mpeg') !== '';

  // An, solange es niemand ausdrücklich ausschaltet. Gespeichert wird nur das Ausschalten.
  let on = true;
  try { on = localStorage.getItem('sound') !== 'off'; } catch { /* Speicher gesperrt: Ton bleibt an */ }
  const playing = new Set(); // hält laufende Töne fest, bis sie zu Ende sind
  const isOn = () => on;
  const turn = (value) => {
    on = value;
    if (!on) {
      for (const player of playing) player.pause();
      playing.clear();
    }
    try { if (on) localStorage.removeItem('sound'); else localStorage.setItem('sound', 'off'); } catch { /* Wahl gilt nur für diese Seite */ }
  };

  // Töne der ausliegenden Karten vorab laden, damit das Miauen nicht zu spät kommt.
  const ready = new Map();
  const prepare = (ids) => {
    if (!available || !on) return;
    for (const name of new Set(ids.map(nameOf))) {
      if (ready.has(name)) continue;
      ready.set(name, null);
      fetch(urlOf(name)).then(async (response) => {
        if (!response.ok) throw new Error(`Ton nicht geladen: ${response.status}`);
        ready.set(name, URL.createObjectURL(new Blob([await response.arrayBuffer()], { type: 'audio/mpeg' })));
      }).catch(() => ready.delete(name));
    }
  };

  // Direkt beim Tippen aufrufen: Der erste play() muss ohne Warten laufen, sonst sperrt ihn der Browser.
  const play = async (id, cat) => {
    if (!available || !on) return;
    const name = nameOf(id);
    const player = new Audio();
    const rate = (cat?.age === 'kitten' ? KITTEN : 1) * (0.98 + Math.random() * 0.04); // Jedes Miauen klingt ein wenig anders.
    playing.add(player);
    player.addEventListener('ended', () => playing.delete(player));
    player.preservesPitch = false;
    // Vorab geladen, sonst direkt von der Website, bei einem Aussetzer noch einmal.
    // Firefox lehnt den ersten Ton manchmal ab, bis sein Tonmodul läuft. Das dauert auf langsamen Geräten über eine Sekunde, deshalb mit wachsendem Abstand weiterversuchen.
    const attempts = [[ready.get(name), 0], [urlOf(name), 0], [urlOf(name), 0], ...[250, 500, 750, 1000, 1250].map((wait) => [urlOf(name), wait])].filter(([source]) => source);
    for (const [source, wait] of attempts) {
      if (wait) await new Promise((done) => { setTimeout(done, wait); });
      if (!playing.has(player)) return;
      player.src = source;
      player.defaultPlaybackRate = rate;
      player.playbackRate = rate;
      try {
        await player.play();
        return;
      } catch (error) {
        if (error.name !== 'NotSupportedError' || !playing.has(player)) break;
      }
    }
    playing.delete(player);
  };

  return { nameOf, prepare, play, isOn, turn, available };
})();
