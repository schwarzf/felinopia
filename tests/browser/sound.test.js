// Miauen beim Umdrehen, auch auf Handy und Tablet.
import test from 'node:test';
import assert from 'node:assert/strict';
import { ENGINE, album, devices, drawFirst, home, open, opened, turned } from './helpers.js';

// Merkt sich jedes Miauen: Tempo und ob die Wiedergabe wirklich vorankommt.
const countMeows = (page) => page.addInitScript(() => {
  window.meows = [];
  const { play } = HTMLMediaElement.prototype;
  HTMLMediaElement.prototype.play = function count() {
    let meow = window.meows.find(({ player }) => player === this);
    if (!meow) {
      meow = { player: this, asked: performance.now(), rate: this.playbackRate, heard: false, log: [] };
      const seen = (what) => meow.log.push(`${Math.round(performance.now() - meow.asked)} ${what}`);
      for (const type of ['loadstart', 'loadedmetadata', 'canplay', 'canplaythrough', 'playing', 'pause', 'waiting', 'stalled', 'suspend', 'emptied', 'abort', 'error', 'ended']) this.addEventListener(type, () => seen(type));
      window.meows.push(meow);
      this.addEventListener('playing', () => { meow.started ??= performance.now() - meow.asked; });
      this.addEventListener('timeupdate', () => {
        if (this.currentTime > 0 && !this.muted && this.volume > 0 && !meow.heard) Object.assign(meow, { heard: true, delay: performance.now() - meow.asked });
      });
    }
    const attempt = play.call(this);
    attempt.then(() => meow.log.push('gestartet'), (error) => meow.log.push(`${error.name} (${this.error?.message || error.message})`));
    return attempt;
  };
});
const meows = (page) => page.evaluate(() => window.meows.length);
const meowed = async (page, count) => {
  try {
    await page.waitForFunction((n) => window.meows.length === n && window.meows.every(({ heard }) => heard), count);
  } catch {
    const state = await page.evaluate(() => window.meows.map(({ player: p, heard, log }) => `${heard ? 'zu hören' : 'STUMM'} ${p.currentSrc} Zeit ${p.currentTime} von ${p.duration}, bereit ${p.readyState}, Netz ${p.networkState}, ${p.paused ? 'angehalten' : 'läuft'}: ${log.join(', ')}`));
    assert.fail(`${count} Töne erwartet:\n${state.join('\n')}`);
  }
};

test('Das Miauen ist an, bis man es ausdrücklich ausschaltet', async (t) => {
  const { page, problems } = await open(t, '');
  const loads = [];
  page.on('request', (request) => { if (request.url().includes('.mp3')) loads.push(request.url()); });
  await countMeows(page);
  await page.reload();
  const label = () => page.locator('#sound').innerText();
  const stored = () => page.evaluate(() => localStorage.getItem('sound'));
  assert.equal(await label(), 'Miauen ausschalten');
  assert.equal(await stored(), null, 'ohne eigene Wahl wird nichts gespeichert');
  assert.equal(await meows(page), 0, 'beim Laden bleibt es still');
  await page.locator('.pick').first().click();
  await opened(page);
  await meowed(page, 1);
  assert.match(loads[0], /\/meows\/[\w-]+\.mp3\?v=\w+$/, 'neue Fassungen kommen an alten Kopien vorbei');

  await page.click('#sound');
  assert.equal(await label(), 'Miauen einschalten');
  assert.equal(await stored(), 'off');
  loads.length = 0;
  await page.goto(`${home}drei-karten/`);
  assert.equal(await label(), 'Miauen einschalten', 'gilt auch auf anderen Seiten');
  await page.locator('.pick').first().click();
  await turned(page, 1);
  assert.equal(await meows(page), 0);
  assert.deepEqual(loads, [], 'ohne Ton wird keine Aufnahme geladen');

  await page.click('#sound');
  await meowed(page, 1); // Einschalten gibt eine Hörprobe
  assert.equal(await stored(), null, 'eingeschaltet bleibt nichts gespeichert');
  await page.locator('.pick').first().click();
  await turned(page, 2);
  await meowed(page, 2);
  assert.deepEqual(problems, []);
});

test('Wer das Miauen früher eingeschaltet hat, hört es weiterhin', async (t) => {
  const { page } = await open(t, '');
  await page.evaluate(() => localStorage.setItem('sound', 'on'));
  await page.reload();
  assert.equal(await page.locator('#sound').innerText(), 'Miauen ausschalten');
});

// Merkt sich, welchen Ton die Seite für welche Karte verlangt.
const recordPlays = (page) => page.evaluate(() => {
  window.played = [];
  const { play } = window.Meow;
  window.Meow.play = (id, cat) => { window.played.push(id); play(id, cat); };
});

test('Jede Karte miaut mit ihrem eigenen Ton', async (t) => {
  const { page, problems } = await open(t, '');
  const names = await page.evaluate(() => window.DECK.map(({ id }) => [id, window.Meow.nameOf(id)]));
  assert.equal(new Set(names.map(([, name]) => name)).size, 26, '22 große Karten und vier Farben');
  for (const [id, name] of names) assert.equal(name, /^\d/.test(id) ? id : id.split('-')[0]);

  await recordPlays(page);
  await page.locator('.pick').nth(2).click();
  await opened(page);
  assert.deepEqual(await page.evaluate(() => window.played), [(await album(page))[0].id], 'auch die Karte des Tages');
  await page.click('#sound');
  await page.click('#sound');
  assert.equal((await page.evaluate(() => window.played)).at(-1), (await album(page))[0].id, 'die Hörprobe passt zur Karte des Tages');
  await page.click('#again');
  await page.locator('.pick').nth(2).click();
  await opened(page);
  const shown = () => page.evaluate(() => location.hash.slice(1).split('&')[0]);
  assert.equal((await page.evaluate(() => window.played)).at(-1), await shown());
  await page.click('#sound');
  await page.click('#sound');
  assert.equal((await page.evaluate(() => window.played)).at(-1), await shown(), 'die Hörprobe passt zur offenen Karte');

  await page.goto(`${home}drei-karten/`);
  await recordPlays(page);
  for (const index of [1, 0, 2]) {
    await page.locator('.spot').nth(index).locator('.pick').click();
    await page.locator('.spot').nth(index).locator('.front').waitFor();
  }
  const [first, second, third] = (await shown()).split(',');
  assert.deepEqual(await page.evaluate(() => window.played), [second, first, third]);
  assert.deepEqual(problems, []);
});

test('Die Töne der ausliegenden Karten sind schon geladen', async (t) => {
  const { page } = await open(t, '');
  await page.waitForLoadState('networkidle'); // die Startseite lädt ihre eigenen Töne
  const loads = new Set();
  page.on('requestfinished', (request) => { if (request.url().includes('.mp3')) loads.add(request.url().split('/').at(-1).split('.')[0]); });
  await page.goto(`${home}drei-karten/`);
  await page.waitForLoadState('networkidle');
  const early = [...loads].sort();
  assert.ok(early.length >= 1 && early.length <= 3, `${early}`);
  for (let i = 1; i <= 3; i += 1) { await page.locator('.pick').first().click(); await turned(page, i); }
  const needed = await page.evaluate(() => [...new Set(location.hash.slice(1).split('&')[0].split(',').map(window.Meow.nameOf))].sort());
  assert.deepEqual(early, needed);
});

test('Alle 26 Töne sind gleich laut, setzen sofort ein und klingen aus', async (t) => {
  const { page } = await open(t, '');
  const sounds = await page.evaluate(async () => {
    const names = [...new Set(window.DECK.map(({ id }) => window.Meow.nameOf(id)))];
    return Promise.all(names.map(async (name) => {
      const bytes = await (await fetch(`assets/meows/${name}.mp3`)).arrayBuffer();
      const recording = await new OfflineAudioContext(2, 1, 44100).decodeAudioData(bytes);
      const wave = recording.getChannelData(0);
      const peak = (from, to) => wave.slice(from * 44100, to * 44100).reduce((most, v) => Math.max(most, Math.abs(v)), 0);
      return { name, length: recording.duration, peak: peak(0, 4), early: peak(0, 0.7), rest: peak(recording.duration - 0.05, 4) };
    }));
  });
  assert.equal(sounds.length, 26);
  for (const { name, length, peak, early, rest } of sounds) {
    assert.ok(length > 1.5 && length < 3, `${name}: Dauer ${length}`);
    assert.ok(peak > 0.2 && peak < 0.5, `${name}: Lautstärke ${peak}`); // iPhone und iPad regeln die Lautstärke nur am Gerät
    assert.ok(early > 0.1, `${name}: beginnt zu spät, ${early}`);
    assert.ok(rest < 0.003, `${name}: Nachhall ${rest}`);
  }
});

test('Kätzchen klingen höher', async (t) => {
  const { page } = await open(t, '');
  await countMeows(page);
  await page.reload();
  await page.evaluate(() => { document.body.addEventListener('click', () => { window.Meow.turn(true); window.Meow.play('19-sonne', null); window.Meow.play('19-sonne', { age: 'kitten' }); }, { once: true }); });
  await page.click('h1');
  await meowed(page, 2);
  const [adult, kitten] = await page.evaluate(() => {
    if (window.meows.some(({ player }) => player.preservesPitch)) throw new Error('Tonhöhe bleibt gleich');
    return window.meows.map(({ rate }) => rate);
  });
  assert.ok(kitten > adult * 1.15);
});

// Geräteprofile mit Touch-Bedienung, je nach Browser
const TOUCH = {
  chromium: ['Pixel 7', 'Galaxy S9+', 'Galaxy Tab S4', 'Galaxy Tab S4 landscape'],
  webkit: ['iPhone SE', 'iPhone 15', 'iPhone 15 landscape', 'iPad (gen 7)', 'iPad Pro 11 landscape'],
  firefox: [], // Firefox ahmt keine Handys nach, deshalb unten nur ein kleines Fenster mit Touch
}[ENGINE].map((name) => [name, { ...devices[name], defaultBrowserType: undefined }]);

for (const [name, device] of [...TOUCH, ['Fenster in Handygröße', { viewport: { width: 390, height: 780 }, hasTouch: true }]]) {
  test(`Ton auf Tippen: ${name}`, async (t) => {
    const { page, problems } = await open(t, '', device);
    await countMeows(page);
    await page.reload();
    await page.locator('.pick').nth(1).tap();
    await meowed(page, 1);
    await opened(page);
    await page.locator('#again').tap();
    await page.locator('.pick').nth(3).tap();
    await meowed(page, 2);
    // Aus und wieder an gibt eine Hörprobe.
    await page.locator('#sound').tap();
    await page.locator('#sound').tap();
    await meowed(page, 3);
    // Drei Karten schnell hintereinander: Jede ist zu hören, auch gleich nach dem Seitenwechsel.
    await page.goto(`${home}drei-karten/`);
    for (const index of [0, 1, 2]) await page.locator('.spot').nth(index).locator('.pick').tap();
    await meowed(page, 3);
    const delays = await page.evaluate(() => window.meows.map(({ started, delay }) => [Math.round(started), Math.round(delay)]));
    t.diagnostic(`Tippen bis Start und bis zum ersten Ton in ms: ${delays.join(' | ')}`);
    // Wann der erste Ton wirklich herauskommt, hängt auch vom Ausgabegerät ab. Die Website bestimmt nur den Start.
    for (const [started] of delays) assert.ok(started < 500, `Verzögerung ${delays.join(' | ')} ms`);
    assert.deepEqual(problems, []);
  });
}

test('Der Ton kommt auch nach App-Wechsel, Sperrbildschirm und ohne Web Audio', async (t) => {
  const { page } = await open(t, '');
  await countMeows(page);
  // Safari lässt Web Audio nach Unterbrechungen stumm, deshalb darf nichts davon abhängen.
  await page.addInitScript(() => { delete window.AudioContext; delete window.webkitAudioContext; });
  await page.reload();
  await page.locator('.pick').first().click();
  await meowed(page, 1);
  await page.evaluate(() => {
    let hidden = true;
    Object.defineProperty(document, 'hidden', { configurable: true, get: () => hidden });
    document.dispatchEvent(new Event('visibilitychange'));
    window.meows[0].player.pause(); // hält das System beim Sperren an
    hidden = false;
    document.dispatchEvent(new Event('visibilitychange'));
  });
  await opened(page);
  await page.click('#again');
  await page.locator('.pick').first().click();
  await meowed(page, 2);
});

test('Der erste Ton kommt bei zehn frischen Besuchen zehnmal', async (t) => {
  for (let visit = 0; visit < 10; visit += 1) {
    const { page } = await open(t, visit % 2 ? 'drei-karten/' : '');
    await page.waitForLoadState('networkidle'); // die Töne des ersten Aufrufs zählen nicht mit
    const loads = [];
    page.on('request', (request) => { if (request.url().includes('.mp3')) loads.push(request.url()); });
    await countMeows(page);
    // Jeder vierte Besuch schaltet den Ton erst bei offener Karte ein.
    const isLate = visit % 4 === 0;
    if (isLate) await page.evaluate(() => localStorage.setItem('sound', 'off'));
    await page.reload();
    if (isLate) { await drawFirst(page); await page.click('#sound'); } else await page.locator('.pick').first().click();
    await meowed(page, 1);
    if (isLate) assert.equal(new Set(loads).size, 1, 'zur offenen Karte gehört nur ein Ton');
    await page.context().close();
  }
});

// Firefox lehnt den ersten Ton manchmal ab, solange sein Tonmodul noch startet.
test('Lehnt der Browser den ersten Ton zwei Sekunden lang ab, kommt er danach', async (t) => {
  const { page } = await open(t, '');
  await countMeows(page);
  await page.addInitScript(() => {
    const { play } = HTMLMediaElement.prototype;
    let first = null;
    HTMLMediaElement.prototype.play = function late() {
      first ??= performance.now();
      return performance.now() - first < 2000 ? Promise.reject(new DOMException('noch nicht bereit', 'NotSupportedError')) : play.call(this);
    };
  });
  await page.reload();
  await page.locator('.pick').first().click();
  await meowed(page, 1);
});

test('Ausschalten beendet einen laufenden Ton', async (t) => {
  const { page } = await open(t, '');
  await countMeows(page);
  await page.reload();
  await page.locator('.pick').first().click();
  await meowed(page, 1);
  await page.click('#sound');
  assert.equal(await page.evaluate(() => window.meows[0].player.paused), true);
  assert.equal(await meows(page), 1);
});

test('Ein Aussetzer beim Laden macht die Karte nicht stumm', async (t) => {
  for (const mishap of ['Abbruch', 'Müll statt Ton']) {
    const { page } = await open(t, '');
    await countMeows(page);
    const tried = new Set();
    await page.route('**/*.mp3*', (route) => {
      const url = route.request().url();
      if (tried.has(url)) return route.continue();
      tried.add(url);
      return mishap === 'Abbruch' ? route.abort() : route.fulfill({ status: 200, contentType: 'audio/mpeg', body: 'kaputt' });
    });
    await page.reload();
    await page.waitForLoadState('networkidle');
    await page.locator('.pick').first().click();
    await meowed(page, 1);
  }
});

test('Fehlt die Aufnahme, funktioniert das Ziehen weiter', async (t) => {
  const { page } = await open(t, '');
  const crashes = [];
  page.on('pageerror', (error) => crashes.push(error.message));
  await page.route('**/*.mp3*', (route) => route.abort());
  await page.reload();
  await page.locator('.pick').first().click();
  await opened(page);
  assert.deepEqual(crashes, []);
});

test('Ohne Tonausgabe funktioniert das Ziehen weiter', async (t) => {
  const { page, problems } = await open(t, '');
  await page.addInitScript(() => { delete window.Audio; });
  await page.reload();
  assert.equal(await page.locator('#sound').isVisible(), false);
  await page.locator('.pick').first().click();
  await opened(page);
  assert.deepEqual(problems, []);
});
