// Vorübergehend: Was hilft, wenn Firefox auf einer Seite den ersten Ton ablehnt?
import test from 'node:test';
import { open } from '../browser/helpers.js';

const attempt = (page, kind) => page.evaluate(async (how) => {
  const url = 'assets/meows/kelche.mp3';
  const began = performance.now();
  const done = (text) => `${how}: ${text} (${Math.round(performance.now() - began)} ms)`;
  const timeout = new Promise((stop) => { setTimeout(() => stop('hängt'), 3000); });
  const run = async () => {
    if (how === 'webaudio') { const context = new AudioContext(); const data = await context.decodeAudioData(await (await fetch(url)).arrayBuffer()); return `ok ${data.duration.toFixed(2)}`; }
    if (how === 'canPlay') return JSON.stringify(['audio/mpeg', 'audio/ogg; codecs=opus', 'audio/wav', 'audio/mp4; codecs=mp4a.40.2'].map((type) => new Audio().canPlayType(type)));
    let source = url;
    if (how === 'blob') source = URL.createObjectURL(new Blob([await (await fetch(url)).arrayBuffer()], { type: 'audio/mpeg' }));
    if (how === 'wav') {
      const bytes = new DataView(new ArrayBuffer(44 + 16000)); const text = (at, word) => [...word].forEach((c, i) => bytes.setUint8(at + i, c.charCodeAt(0)));
      text(0, 'RIFF'); bytes.setUint32(4, 16036, true); text(8, 'WAVEfmt '); bytes.setUint32(16, 16, true); bytes.setUint16(20, 1, true); bytes.setUint16(22, 1, true); bytes.setUint32(24, 8000, true); bytes.setUint32(28, 16000, true); bytes.setUint16(32, 2, true); bytes.setUint16(34, 16, true); text(36, 'data'); bytes.setUint32(40, 16000, true);
      source = URL.createObjectURL(new Blob([bytes], { type: 'audio/wav' }));
    }
    const player = new Audio(source);
    try { await player.play(); return 'ok'; } catch (error) { return `${error.name} | ${error.message} | ${player.error?.code} ${player.error?.message}`; }
  };
  return done(await Promise.race([run().catch((error) => `${error.name} ${error.message}`), timeout]));
}, kind);

test('Firefox: erster Ton', async (t) => {
  let failed = 0;
  const visits = Number(process.env.VISITS ?? 2);
  for (let visit = 0; visit < visits; visit += 1) {
    const { page } = await open(t, visit % 2 ? 'drei-karten/' : '');
    const base = visit % 2 ? '<base href="../">' : '';
    if (base) await page.evaluate((html) => document.head.insertAdjacentHTML('afterbegin', html), base);
    await page.mouse.click(5, 5);
    const first = await attempt(page, 'direkt');
    if (!first.includes(': ok')) {
      failed += 1;
      console.log(`Besuch ${visit} FEHLER ${new Date().toISOString()}\n  ${first}`);
      for (const kind of ['direkt', 'blob', 'canPlay', 'wav', 'webaudio', 'direkt']) console.log(`  ${await attempt(page, kind)}`);
      await page.waitForTimeout(6000);
      console.log(`  nach 6 s ${await attempt(page, 'direkt')}`);
      await page.reload();
      await page.mouse.click(5, 5);
      console.log(`  neu geladen ${await attempt(page, 'webaudio')}`);
    }
    await page.context().close();
  }
  console.log(`${failed} von ${visits} Besuchen ohne ersten Ton`);
});
