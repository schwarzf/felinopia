// Prüft die Website im Browser, ausgeliefert unter demselben Unterordner wie auf GitHub Pages.
import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFileSync, readdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { extname } from 'node:path';

const require = createRequire(import.meta.url);
const ENGINE = process.env.BROWSER ?? 'chromium'; // chromium (Chrome, Edge, Android), webkit (Safari) oder firefox
const { [ENGINE]: engine, devices } = require('playwright');
const axe = readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');

const BASE = '/katzentarot/';
const site = new URL('../../site/', import.meta.url);
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.mp3': 'audio/mpeg', '.txt': 'text/plain' };
const all = readdirSync(site, { recursive: true }).map((file) => file.replaceAll('\\', '/')).filter((file) => file.endsWith('index.html')).map((file) => file.slice(0, -'index.html'.length));
// Die Kartenseiten haben denselben Aufbau, deshalb genügen im Browser einige mit kurzem und langem Namen.
const samples = ['karten/der-narr/', 'karten/das-rad-des-schicksals/', 'karten/koenigin-der-schwerter/', 'en/cards/the-high-priestess/', 'en/cards/king-of-pentacles/'];
const paths = [...all.filter((path) => !/^(karten|en\/cards)\/./.test(path)), ...samples];
const MINKA = '&cat=black.bib.green&name=Minka';
let server;
let browser;
let home;
let outdated = false; // Server liefert noch den Stand von gestern

before(async () => {
  server = createServer((request, response) => {
    const path = new URL(request.url, 'http://x').pathname;
    try {
      if (!path.startsWith(BASE)) throw new Error('außerhalb');
      const file = path.slice(BASE.length) + (path.endsWith('/') ? 'index.html' : '');
      const old = outdated && /\.(css|js)$/.test(file);
      const body = old ? '/* Stand von gestern */' : readFileSync(new URL(file, site));
      const headers = { 'content-type': types[extname(file)], 'cache-control': 'max-age=600', 'accept-ranges': 'bytes' };
      // Safari holt Töne wie auf GitHub Pages in Teilen.
      const [, from, to] = /^bytes=(\d+)-(\d*)$/.exec(request.headers.range ?? '') ?? [];
      if (from === undefined) { response.writeHead(200, headers).end(body); return; }
      const last = to ? Math.min(Number(to), body.length - 1) : body.length - 1;
      response.writeHead(206, { ...headers, 'content-range': `bytes ${from}-${last}/${body.length}` }).end(body.subarray(Number(from), last + 1));
    } catch {
      response.writeHead(404).end();
    }
  });
  await new Promise((done) => { server.listen(0, '127.0.0.1', done); });
  home = `http://127.0.0.1:${server.address().port}${BASE}`;
  browser = await engine.launch();
});
after(async () => {
  await browser?.close();
  server?.close();
});

// Öffnet eine Seite und sammelt alles, was nie vorkommen darf: Fehler, fehlende Dateien, fremde Server, übertragene Namen.
async function open(t, path, options = {}) {
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 }, reducedMotion: 'reduce', ...options });
  context.setDefaultTimeout(8000);
  const page = await context.newPage();
  const problems = [];
  page.on('pageerror', (error) => problems.push(error.message));
  page.on('response', (response) => { if (response.status() >= 400) problems.push(`${response.status()} ${response.url()}`); });
  page.on('request', (request) => {
    const url = request.url();
    if (/^(data|blob):/.test(url)) return;
    if (!url.startsWith(home)) problems.push(`fremder Server: ${url}`);
    if (/minka/i.test(url.split('#')[0])) problems.push(`Name übertragen: ${url}`);
  });
  t.after(() => context.close());
  await page.goto(home + path);
  return { page, problems };
}
const opened = (page) => page.waitForSelector('#reading:not([hidden])');
// Nach der Karte des Tages zieht man frei, nur diese Karten stehen in der Adresszeile.
const drawFreely = async (page, index = 0) => {
  await page.locator('.pick').first().click();
  await opened(page);
  await page.click('#again');
  await page.locator('.pick').nth(index).click();
  await opened(page);
};
const heading = (page) => page.locator('#reading h2').innerText();
const saveMinka = (page) => page.evaluate(() => localStorage.setItem('cat', JSON.stringify({ coat: 'black', pattern: 'bib', eyes: 'green', name: 'Minka' })));
const ownPicture = (page, selector) => page.waitForFunction((target) => document.querySelector(target).src.startsWith('data:image/svg+xml'), selector);

// Teilen-Menü und Zwischenablage gibt es im Testbrowser nicht, deshalb werden sie nachgebildet.
const fakeShare = (page, { share, clipboard }) => page.evaluate((modes) => {
  window.calls = [];
  const fake = (kind, mode) => (mode === undefined ? undefined : async (data) => {
    window.calls.push([kind, typeof data === 'string' ? data : data.url]);
    if (mode !== 'ok') throw new DOMException('abgelehnt', mode);
  });
  Object.defineProperty(navigator, 'share', { configurable: true, value: fake('share', modes.share) });
  Object.defineProperty(navigator, 'clipboard', { configurable: true, value: modes.clipboard && { writeText: fake('clipboard', modes.clipboard) } });
}, { share, clipboard });
const calls = (page) => page.evaluate(() => window.calls);
const overflow = (page) => page.evaluate(() => document.documentElement.scrollWidth - innerWidth);

for (const colorScheme of ['light', 'dark']) {
  test(`Barrierefreiheit aller Seiten (${colorScheme})`, async (t) => {
    for (const path of [...paths, '#19-sonne', `en/#19-sonne${MINKA}`]) {
      const { page, problems } = await open(t, path, { colorScheme });
      if (path.includes('#')) await opened(page);
      await page.evaluate(axe);
      const found = await page.evaluate(async () => (await window.axe.run()).violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(' | ')}`));
      assert.deepEqual(found, [], path);
      assert.deepEqual(problems, [], path);
    }
  });
}

test('Handyansicht: nichts ragt über den Rand', async (t) => {
  for (const width of [320, 390]) {
    for (const path of [...paths, '#10-rad', `en/#02-hohepriesterin&cat=black.bib.green&name=${'W'.repeat(16)}`]) {
      const { page } = await open(t, path, { viewport: { width, height: 740 } });
      if (path.includes('#')) await opened(page);
      assert.ok(await overflow(page) <= 0, `${path || 'Startseite'} bei ${width} px`);
    }
  }
});

for (const lang of ['de', 'en']) {
  test(`Alle 78 Karten zeigen Bild und Texte (${lang})`, async (t) => {
    const { page, problems } = await open(t, lang === 'en' ? 'en/' : '');
    const wrong = await page.evaluate(async (language) => {
      const missing = [];
      for (const card of window.DECK) {
        location.hash = card.id;
        await new Promise((done) => { addEventListener('hashchange', () => setTimeout(done), { once: true }); });
        const front = document.querySelector('.front');
        await front.decode().catch(() => missing.push(`${card.id}: Bild`));
        if (!front.src.endsWith(`/cards/${language}/${card.id}.svg`)) missing.push(`${card.id}: falsches Bild`);
        const shown = ['h2', 'blockquote', '.meaning', '.detail', '.question'].map((part) => document.querySelector(`#reading ${part}`).textContent);
        card[language].forEach((text, i) => { if (!shown[i].includes(text)) missing.push(`${card.id}: Text ${i}`); });
      }
      return missing;
    }, lang);
    assert.deepEqual(wrong, []);
    assert.deepEqual(problems, []);
  });
}

test('Karte ziehen, Sprache wechseln, neu mischen', async (t) => {
  const { page, problems } = await open(t, '');
  await drawFreely(page, 2);
  const { hash } = new URL(page.url());
  assert.match(hash, /^#[a-z\d]+-[a-z\d]+$/);
  assert.equal(await page.evaluate(() => document.activeElement.tagName), 'H2');
  await page.click('header [hreflang]');
  await opened(page);
  assert.equal(page.url(), `${home}en/${hash}`);
  await page.click('#again');
  assert.equal(await page.locator('#deck').isVisible(), true);
  assert.equal(new URL(page.url()).hash, '');
  assert.deepEqual(problems, []);
});

test('Hell und dunkel: Die Wahl bleibt auf anderen Seiten erhalten', async (t) => {
  const { page } = await open(t, '', { colorScheme: 'light' });
  assert.equal(await page.evaluate(() => localStorage.length), 0);
  await page.click('#theme');
  await page.goto(`${home}en/cards/`);
  assert.equal(await page.evaluate(() => document.documentElement.dataset.theme), 'dark');
});

test('Übersicht zeigt 78 Karten und öffnet die Seite der gewählten', async (t) => {
  const { page, problems } = await open(t, 'karten/');
  assert.equal(await page.locator('.cards a').count(), 78);
  await page.locator('.cards a').nth(19).click();
  await page.waitForURL('**/karten/die-sonne/');
  assert.equal(await page.locator('h1').innerText(), 'Die Sonne');
  await page.click('[rel=next]');
  await page.waitForURL('**/karten/das-gericht/');
  await page.click('header [hreflang]');
  await page.waitForURL('**/en/cards/judgement/');
  assert.deepEqual(problems, []);
});

test('Kartenseite: Teilen verweist ohne eigene Katze auf die Seite, mit ihr auf die Karte mit Katze', async (t) => {
  const { page, problems } = await open(t, 'en/cards/the-sun/');
  await fakeShare(page, { share: 'ok' });
  await page.click('#share');
  assert.deepEqual(await calls(page), [['share', page.url()]]);
  await saveMinka(page);
  await page.reload();
  await page.waitForFunction(() => document.querySelector('h1').textContent === 'Minka as The Sun');
  await ownPicture(page, '.card img');
  await fakeShare(page, { share: 'ok' });
  await page.click('#share');
  assert.deepEqual(await calls(page), [['share', `${home}en/#19-sonne${MINKA}`]]);
  assert.deepEqual(problems, []);
});

test('Karte teilen führt in jedem Browser zu einem Link', async (t) => {
  const { page } = await open(t, `#19-sonne${MINKA}`);
  await opened(page);
  const url = page.url();
  const label = () => page.locator('#share').innerText();
  const field = page.locator('.link');

  await fakeShare(page, { share: 'ok', clipboard: 'ok' });
  await page.click('#share');
  assert.deepEqual(await calls(page), [['share', url]], 'Teilen-Menü');

  await fakeShare(page, { share: 'AbortError', clipboard: 'ok' });
  await page.click('#share');
  assert.deepEqual(await calls(page), [['share', url]], 'Abbrechen kopiert nichts');
  assert.equal(await label(), 'Karte teilen');

  await fakeShare(page, { share: 'NotAllowedError', clipboard: 'ok' });
  await page.click('#share');
  await page.waitForFunction(() => document.getElementById('share').textContent === 'Link kopiert');
  assert.deepEqual(await calls(page), [['share', url], ['clipboard', url]], 'Menü verboten: kopieren');

  for (const clipboard of ['NotAllowedError', undefined]) {
    await fakeShare(page, { clipboard });
    await page.click('#share');
    await field.waitFor();
    assert.equal(await field.inputValue(), url, 'Zwischenablage gesperrt: Link zum Kopieren');
    assert.equal(await field.evaluate((input) => input.selectionEnd - input.selectionStart), url.length);
  }
  await page.click('#again');
  await page.locator('.pick').first().click();
  await opened(page);
  assert.equal(await field.count(), 0, 'alter Link verschwindet mit der alten Karte');
});

test('Wer gestern da war, bekommt heute nicht das alte Programm', async (t) => {
  const { page, problems } = await open(t, 'assets/federo-LICENSE.txt');
  const names = readdirSync(new URL('assets/', site)).filter((file) => /\.(css|js)$/.test(file));
  outdated = true;
  t.after(() => { outdated = false; });
  await page.evaluate((files) => Promise.all(files.map((file) => fetch(file).then((answer) => answer.text()))), names);
  outdated = false;
  await page.goto(`${home}meine-katze/`);
  await ownPicture(page, '#preview');
  await page.goto(`${home}#19-sonne${MINKA}`);
  await opened(page);
  assert.equal(await heading(page), 'Minka als „Die Sonne“');
  assert.notEqual(await page.locator('#reading .detail').innerText(), '');
  assert.deepEqual(problems, []);
});

test('Eigene Katze: gestalten, ziehen, löschen', async (t) => {
  const { page, problems } = await open(t, '');
  assert.equal(await page.locator('.own h2').innerText(), 'Deine Katze auf den Karten');
  await page.click('#make');
  await page.waitForURL('**/meine-katze/');
  await ownPicture(page, '#preview');
  assert.equal(await page.evaluate(() => localStorage.length), 0, 'ohne Eingabe wird nichts gespeichert');
  const first = await page.locator('#preview').getAttribute('src');
  await page.check('[value=black]');
  await page.check('[value=bib]');
  await page.fill('#name', ' Minka ');
  await page.waitForFunction((src) => document.getElementById('preview').src !== src, first);
  assert.equal(await page.locator('[type=submit]').innerText(), 'Mit Minka ziehen');
  await page.click('[type=submit]');
  await page.waitForURL(home);
  assert.equal(await page.locator('.own h2').innerText(), 'Minka spielt die Hauptrolle');
  await ownPicture(page, '.own img');

  await drawFreely(page);
  assert.match(await heading(page), /^Minka als „.+“$/);
  assert.ok(page.url().endsWith(MINKA));
  await ownPicture(page, '.front');

  await page.goto(`${home}en/my-cat/`);
  assert.equal(await page.inputValue('#name'), 'Minka');
  await page.click('#clear');
  assert.equal(await page.evaluate(() => localStorage.getItem('cat')), null);
  assert.equal(await page.inputValue('#name'), '');
  assert.deepEqual(problems, []);
});

test('Die Katze gilt auch, wenn man den Editor über das Menü verlässt', async (t) => {
  const { page } = await open(t, 'meine-katze/');
  await page.check('[value=grey]');
  await page.click('header .nav');
  await page.waitForURL(home);
  await drawFreely(page);
  assert.match(page.url(), /&cat=grey\.tabby\.green$/);
  await ownPicture(page, '.front');
});

for (const [width, height] of [[320, 568], [390, 844], [844, 390], [820, 1180]]) {
  test(`Alle verdeckten Karten liegen nebeneinander: ${width} × ${height}`, async (t) => {
    const { page } = await open(t, '', { viewport: { width, height } });
    const cards = await page.locator('.pick').evaluateAll((picks) => picks.map((pick) => { const { x, y, right, width: w } = pick.getBoundingClientRect(); return { x, y, right, w }; }));
    assert.equal(cards.length, 4);
    assert.equal(new Set(cards.map(({ y }) => Math.round(y))).size, 1, 'eine Reihe');
    cards.forEach(({ x, right, w }, i) => {
      assert.ok(w >= 60 && right <= width, `Karte ${i + 1} ist ${w} breit und endet bei ${right}`);
      if (i) assert.ok(x > cards[i - 1].right, `Karte ${i + 1} überlappt`);
    });
  });
}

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
    attempt.then(() => meow.log.push('gestartet'), (error) => meow.log.push(error.name));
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
const TRIO = '#19-sonne,kelche-01,staebe-02';
const turned = (page, count) => page.waitForFunction((n) => document.querySelectorAll('#spread .readings section:not([hidden])').length === n, count);

test('Umdrehen bleibt still, bis man das Miauen einschaltet', async (t) => {
  const { page, problems } = await open(t, '');
  const loads = [];
  page.on('request', (request) => { if (request.url().includes('.mp3')) loads.push(request.url()); });
  await countMeows(page);
  await page.reload();
  const label = () => page.locator('#sound').innerText();
  assert.equal(await label(), 'Miauen einschalten');
  await page.locator('.pick').first().click();
  await opened(page);
  assert.equal(await meows(page), 0, 'anfangs ist der Ton aus');
  assert.deepEqual(loads, [], 'ohne Ton wird keine Aufnahme geladen');
  await page.click('#sound');
  assert.equal(await label(), 'Miauen ausschalten');
  await meowed(page, 1); // Einschalten gibt eine Hörprobe
  assert.match(loads[0], /\/meows\/[\w-]+\.mp3\?v=\w+$/, 'neue Fassungen kommen an alten Kopien vorbei');
  await page.goto(`${home}drei-karten/`);
  assert.equal(await label(), 'Miauen ausschalten', 'gilt auch auf anderen Seiten');
  assert.equal(await meows(page), 0, 'beim Laden bleibt es still');
  await page.locator('.pick').first().click();
  await turned(page, 1);
  await meowed(page, 1);
  await page.click('#sound');
  await page.locator('.pick').first().click();
  await turned(page, 2);
  assert.equal(await meows(page), 1);
  assert.equal(await page.evaluate(() => localStorage.getItem('sound')), null, 'ausgeschaltet bleibt nichts gespeichert');
  assert.deepEqual(problems, []);
});

// Merkt sich, welchen Ton die Seite für welche Karte verlangt.
const recordPlays = (page) => page.evaluate(() => {
  window.played = [];
  const { play } = window.Meow;
  window.Meow.play = (id, young) => { window.played.push(id); play(id, young); };
});

test('Jede Karte miaut mit ihrem eigenen Ton', async (t) => {
  const { page, problems } = await open(t, '');
  const names = await page.evaluate(() => window.DECK.map(({ id }) => [id, window.Meow.nameOf(id)]));
  assert.equal(new Set(names.map(([, name]) => name)).size, 26, '22 große Karten und vier Farben');
  for (const [id, name] of names) assert.equal(name, /^\d/.test(id) ? id : id.split('-')[0]);

  await recordPlays(page);
  await page.click('#sound');
  await page.locator('.pick').nth(2).click();
  await opened(page);
  assert.deepEqual((await page.evaluate(() => window.played)).slice(1), [(await album(page))[0].id], 'auch die Karte des Tages');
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

test('Bei eingeschaltetem Ton sind die Töne der ausliegenden Karten schon geladen', async (t) => {
  const { page } = await open(t, '');
  await page.evaluate(() => localStorage.setItem('sound', 'on'));
  const loads = new Set();
  page.on('requestfinished', (request) => { if (request.url().includes('.mp3')) loads.add(request.url().match(/([\w-]+)\.mp3/)[1]); });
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
  await page.evaluate(() => { document.body.addEventListener('click', () => { window.Meow.turn(true); window.Meow.play('19-sonne', false); window.Meow.play('19-sonne', true); }, { once: true }); });
  await page.click('h1');
  await meowed(page, 2);
  const [adult, kitten] = await page.evaluate(() => window.meows.map(({ player, rate }) => { if (player.preservesPitch) throw new Error('Tonhöhe bleibt gleich'); return rate; }));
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
    await page.locator('#sound').tap();
    await meowed(page, 1);
    await page.locator('.pick').nth(1).tap();
    await meowed(page, 2);
    await opened(page);
    await page.locator('#again').tap();
    await page.locator('.pick').nth(3).tap();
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
  await page.click('#sound');
  await meowed(page, 1);
  await page.evaluate(() => {
    let hidden = true;
    Object.defineProperty(document, 'hidden', { configurable: true, get: () => hidden });
    document.dispatchEvent(new Event('visibilitychange'));
    window.meows[0].player.pause(); // hält das System beim Sperren an
    hidden = false;
    document.dispatchEvent(new Event('visibilitychange'));
  });
  await page.locator('.pick').first().click();
  await meowed(page, 2);
});

test('Der erste Ton kommt bei zehn frischen Besuchen zehnmal', async (t) => {
  for (let visit = 0; visit < 10; visit += 1) {
    const { page } = await open(t, visit % 2 ? 'drei-karten/' : '');
    const loads = [];
    page.on('request', (request) => { if (request.url().includes('.mp3')) loads.push(request.url()); });
    await countMeows(page);
    await page.reload();
    if (visit % 4 === 0) await drawFirst(page);
    await page.click('#sound');
    await meowed(page, 1);
    if (visit % 4 === 0) assert.equal(new Set(loads).size, 1, 'zur offenen Karte gehört nur ein Ton');
    await page.context().close();
  }
});

test('Ausschalten beendet einen laufenden Ton', async (t) => {
  const { page } = await open(t, '');
  await countMeows(page);
  await page.reload();
  await page.click('#sound');
  await meowed(page, 1);
  await page.click('#sound');
  assert.equal(await page.evaluate(() => window.meows[0].player.paused), true);
  assert.equal(await meows(page), 1);
});

test('Ein Aussetzer beim Laden macht die Karte nicht stumm', async (t) => {
  for (const mishap of ['Abbruch', 'Müll statt Ton']) {
    const { page } = await open(t, '');
    await page.evaluate(() => localStorage.setItem('sound', 'on'));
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
  await page.click('#sound');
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

test('Drei Karten: umdrehen, lesen, teilen, neu mischen', async (t) => {
  const { page, problems } = await open(t, '');
  await page.click('.modes a:not([aria-current])');
  await page.waitForURL('**/drei-karten/');
  const picks = page.locator('.pick');
  assert.equal(await picks.count(), 3);
  assert.deepEqual(await page.locator('.spot-name').allInnerTexts(), ['Vergangenheit', 'Gegenwart', 'Zukunft']);
  assert.equal(await page.locator('#share').isVisible(), false, 'teilen erst, wenn alle drei offen sind');

  await page.locator('.spot').nth(1).locator('.pick').click();
  await turned(page, 1);
  assert.equal(await page.locator('.readings section').nth(1).isVisible(), true, 'der Text steht am richtigen Platz');
  assert.equal(await page.locator('.readings section').nth(0).isVisible(), false);
  await picks.first().click();
  await turned(page, 2);
  await picks.first().click();
  await turned(page, 3);
  await page.locator('#share').waitFor();
  const names = await page.locator('.readings h2').allInnerTexts();
  assert.equal(new Set(names).size, 3, 'drei verschiedene Karten');
  for (const part of ['blockquote', '.detail', '.place']) for (const text of await page.locator(`.readings ${part}`).allInnerTexts()) assert.ok(text.length > 5, part);
  assert.ok((await page.locator('.sum p').innerText()).length > 40);
  assert.match(page.url(), /\/drei-karten\/#[\w-]+,[\w-]+,[\w-]+$/);

  await fakeShare(page, { share: 'ok' });
  await page.click('#share');
  assert.deepEqual(await calls(page), [['share', page.url()]]);
  await page.click('header a[hreflang=en]');
  await page.waitForURL('**/en/three-cards/#*');
  await turned(page, 3);
  assert.deepEqual(await page.locator('.spot-name').allInnerTexts(), ['Past', 'Present', 'Future']);

  await page.click('#again');
  assert.equal(await picks.count(), 3);
  assert.equal(await page.locator('.readings section:visible').count(), 0);
  assert.equal(await page.locator('.sum').isVisible(), false);
  assert.equal(new URL(page.url()).hash, '');
  assert.deepEqual(problems, []);
});

test('Drei Karten: Ein geteilter Link zeigt Karten und Katze', async (t) => {
  const { page, problems } = await open(t, `drei-karten/${TRIO}${MINKA}`);
  await turned(page, 3);
  assert.deepEqual(await page.locator('.readings h2').allInnerTexts(), ['Minka als „Die Sonne“', 'Minka als „Ass der Kelche“', 'Minka als „Zwei der Stäbe“']);
  for (let i = 0; i < 3; i += 1) assert.match(await page.locator('.front').nth(i).getAttribute('src'), /^data:image\/svg/);
  assert.equal(await page.evaluate(() => localStorage.length), 0, 'fremde Katze wird nicht gespeichert');
  await page.locator('.readings .more').first().click();
  await page.waitForURL(`${home}#19-sonne${MINKA}`);
  assert.equal(await heading(page), 'Minka als „Die Sonne“');
  for (const broken of ['#19-sonne', '#19-sonne,19-sonne,kelche-01', '#19-sonne,kelche-01,gibtesnicht']) {
    await page.goto(`${home}drei-karten/${broken}`);
    await page.reload();
    assert.equal(await page.locator('.pick').count(), 3, broken);
  }
  assert.deepEqual(problems, []);
});

test('Drei Karten: Die Zusammenfassung passt zu den Karten', async (t) => {
  const { page } = await open(t, 'drei-karten/');
  const cases = { '00-narr,19-sonne,kelche-01': /großen Arkana/, 'kelche-01,kelche-02,00-narr': /^Die Kelche/, 'schwerter-01,schwerter-02,schwerter-03': /^Die Schwerter/, 'staebe-01,muenzen-01,staebe-14': /^Die Stäbe/, 'muenzen-01,muenzen-02,19-sonne': /^Die Münzen/, 'kelche-01,staebe-01,19-sonne': /^Drei verschiedene/ };
  for (const [ids, text] of Object.entries(cases)) {
    await page.goto(`${home}drei-karten/#${ids}`);
    await page.reload();
    await turned(page, 3);
    assert.match(await page.locator('.sum p').innerText(), text, ids);
  }
});

for (const [width, height] of [[320, 568], [390, 844], [820, 1180]]) {
  test(`Drei Karten liegen nebeneinander und ihre Texte sind lesbar: ${width} × ${height}`, async (t) => {
    for (const path of ['drei-karten/', 'en/three-cards/']) {
      const { page } = await open(t, path + TRIO, { viewport: { width, height } });
      await turned(page, 3);
      const cards = await page.locator('.spot .card').evaluateAll((all3) => all3.map((card) => { const { y, right, width: w } = card.getBoundingClientRect(); return [Math.round(y), right <= innerWidth && w >= 75]; }));
      assert.equal(new Set(cards.map(([y]) => y)).size, 1, 'eine Reihe');
      assert.ok(cards.every(([, fits]) => fits), 'passt auf den Schirm');
      const labels = await page.locator('.spot-name').evaluateAll((names) => names.every((name) => name.scrollWidth <= name.clientWidth && name.clientHeight < 40));
      assert.ok(labels, 'Platznamen sind einzeilig und ganz zu sehen');
      const columns = await page.locator('.readings section').evaluateAll((parts) => new Set(parts.map((part) => Math.round(part.getBoundingClientRect().x))).size);
      assert.equal(columns, width < 700 ? 1 : 3);
    }
  });
}

// Im Mobilfunk sieht man die Karten schon, bevor das Programm geladen ist.
test('Wer schon beim Laden tippt, bekommt seine Karte trotzdem', async (t) => {
  const slowly = async (path) => {
    const { page, problems } = await open(t, 'datenschutz/');
    let release;
    const wait = new Promise((done) => { release = done; });
    await page.route('**/app.js*', async (route) => { await wait; await route.continue(); });
    await page.goto(home + path, { waitUntil: 'commit' });
    return { page, problems, release };
  };
  const one = await slowly('');
  await one.page.locator('.pick').nth(1).click();
  one.release();
  await opened(one.page);
  assert.equal((await album(one.page)).length, 1);
  const title = await heading(one.page);

  // Die Karte des Tages gibt es schon: Ein früher Tipp ändert sie nicht.
  let again;
  const later = new Promise((done) => { again = done; });
  await one.page.unroute('**/app.js*');
  await one.page.route('**/app.js*', async (route) => { await later; await route.continue(); });
  await one.page.reload({ waitUntil: 'commit' });
  await one.page.locator('.pick').first().click();
  again();
  await opened(one.page);
  assert.equal(await heading(one.page), title);
  assert.equal(new URL(one.page.url()).hash, '');
  assert.deepEqual(one.problems, []);

  const three = await slowly('drei-karten/');
  for (const index of [2, 0]) await three.page.locator('.spot').nth(index).locator('.pick').click();
  three.release();
  await turned(three.page, 2);
  assert.equal(await three.page.locator('.pick').count(), 1);
  assert.deepEqual(three.problems, []);
});

// Karte des Tages: gestellte Uhr, Ortszeit Berlin
const BERLIN = { timezoneId: 'Europe/Berlin' };
const album = (page) => page.evaluate(() => JSON.parse(localStorage.getItem('katzentarot-album')));
const eyebrow = (page) => page.locator('#reading .day');
const drawFirst = async (page) => { await page.locator('.pick').first().click(); await opened(page); return heading(page); };
const deckIsOpen = (page) => page.locator('#deck').waitFor();
async function openAt(t, time, path = '', options = {}) {
  const result = await open(t, 'datenschutz/', { ...BERLIN, ...options });
  await result.page.clock.setFixedTime(new Date(time));
  await result.page.goto(home + path);
  return result;
}

test('Karte des Tages bleibt nach Neuladen und Sprachwechsel dieselbe', async (t) => {
  const { page, problems } = await openAt(t, '2027-01-05T08:00:00+01:00');
  assert.match(await page.locator('#prompt').innerText(), /Karte des Tages/);
  const title = await drawFirst(page);
  assert.match(await eyebrow(page).innerText(), /^Karte des Tages, Dienstag, 5\. Januar$/i);
  assert.match(await page.locator('#reading .asleep').innerText(), /Morgen/);
  assert.equal(new URL(page.url()).hash, '', 'ein Lesezeichen soll morgen nicht die alte Karte zeigen');
  const [entry, ...more] = await album(page);
  assert.equal(entry.date, '2027-01-05');
  assert.deepEqual(more, []);

  await page.reload();
  await opened(page);
  assert.equal(await heading(page), title);
  await page.click('header [hreflang]');
  await page.waitForURL('**/en/');
  await opened(page);
  assert.equal(await heading(page), await page.evaluate((id) => window.DECK.find((card) => card.id === id).en[0], entry.id));
  assert.match(await eyebrow(page).innerText(), /^Card of the day, Tuesday,? 5 January$/i);
  assert.deepEqual(problems, []);
});

test('Frei ziehen ändert die Karte des Tages nicht', async (t) => {
  const { page, problems } = await openAt(t, '2027-01-05T08:00:00+01:00');
  const title = await drawFirst(page);
  const kept = await album(page);
  assert.equal(await page.locator('#again').innerText(), 'Frei ziehen');
  await page.click('#again');
  await deckIsOpen(page);
  assert.doesNotMatch(await page.locator('#prompt').innerText(), /Such dir deine Karte des Tages/);
  await drawFirst(page);
  assert.equal(await eyebrow(page).isVisible(), false);
  assert.equal(await page.locator('#reading .asleep').isVisible(), false);
  assert.equal(await page.locator('#again').innerText(), 'Neu mischen');
  assert.match(page.url(), /#[\w-]+$/);
  assert.deepEqual(await album(page), kept);
  await page.locator('#reading .today').click();
  await eyebrow(page).waitFor();
  assert.equal(await heading(page), title);
  assert.equal(new URL(page.url()).hash, '');
  await page.click('#again');
  await deckIsOpen(page);
  await page.locator('#prompt .today').click();
  await opened(page);
  assert.equal(await heading(page), title);
  assert.deepEqual(problems, []);
});

test('Um Mitternacht liegt eine neue Karte bereit, auch bei der Zeitumstellung', async (t) => {
  for (const [evening, midnight, late] of [
    ['2027-01-05T23:59:00+01:00', '2027-01-06T00:00:30+01:00', '2027-01-06T23:59:00+01:00'],
    ['2027-03-27T23:59:00+01:00', '2027-03-28T00:00:30+01:00', '2027-03-28T23:59:00+02:00'],
    ['2027-10-30T23:59:00+02:00', '2027-10-31T00:00:30+02:00', '2027-10-31T23:59:00+01:00'],
  ]) {
    const { page } = await openAt(t, evening);
    const old = await drawFirst(page);
    // Die Seite bleibt über Nacht offen und wird morgens wieder angesehen.
    await page.clock.setFixedTime(new Date(midnight));
    await page.evaluate(() => document.dispatchEvent(new Event('visibilitychange')));
    await deckIsOpen(page);
    const fresh = await drawFirst(page);
    assert.notEqual(fresh, old);
    await page.clock.setFixedTime(new Date(late));
    await page.reload();
    await opened(page);
    assert.equal(await heading(page), fresh, late);
    assert.equal((await album(page)).length, 2);
  }
});

test('Eine zurückgestellte Uhr löscht nichts', async (t) => {
  const { page } = await openAt(t, '2027-01-05T12:00:00+01:00');
  const title = await drawFirst(page);
  await page.clock.setFixedTime(new Date('2027-01-03T12:00:00+01:00'));
  await page.reload();
  await deckIsOpen(page);
  await drawFirst(page);
  await page.clock.setFixedTime(new Date('2027-01-05T13:00:00+01:00'));
  await page.reload();
  await opened(page);
  assert.equal(await heading(page), title);
  assert.equal((await album(page)).length, 2);
});

test('Ein geteilter Link zeigt die Karte des Absenders und lässt die eigene Tageskarte unberührt', async (t) => {
  const { page, problems } = await openAt(t, '2027-01-05T08:00:00+01:00', `#19-sonne${MINKA}`);
  await opened(page);
  assert.equal(await heading(page), 'Minka als „Die Sonne“');
  assert.equal(await eyebrow(page).isVisible(), false);
  assert.equal(await album(page), null);
  assert.equal(await page.locator('#again').innerText(), 'Eigene Karte des Tages ziehen');
  assert.equal(await page.locator('#reading .today').isVisible(), false);
  await page.click('#again');
  await deckIsOpen(page);
  const title = await drawFirst(page);
  assert.equal((await album(page)).length, 1);

  await page.goto(`${home}#19-sonne${MINKA}`);
  await page.waitForFunction(() => document.querySelector('#reading h2').textContent.startsWith('Minka'));
  assert.equal((await album(page)).length, 1);
  await page.locator('#reading .today').click();
  await eyebrow(page).waitFor();
  assert.equal(await heading(page), title);
  assert.deepEqual(problems, []);
});

test('Die Karte des Tages lässt sich mit der eigenen Katze teilen', async (t) => {
  const { page } = await openAt(t, '2027-01-05T08:00:00+01:00');
  await saveMinka(page);
  await drawFirst(page);
  await fakeShare(page, { share: 'ok' });
  await page.click('#share');
  const [[, url]] = await calls(page);
  const [{ id }] = await album(page);
  assert.equal(url, `${home}#${id}${MINKA}`);
  assert.equal(new URL(page.url()).hash, '');
});

test('Bei gesperrtem Speicher zieht man wie bisher', async (t) => {
  const { page, problems } = await open(t, '');
  await page.addInitScript(() => {
    for (const method of ['getItem', 'setItem', 'removeItem']) Storage.prototype[method] = () => { throw new DOMException('gesperrt', 'SecurityError'); };
  });
  await page.reload();
  assert.equal(await page.locator('#prompt').isVisible(), false);
  await drawFirst(page);
  assert.equal(await eyebrow(page).isVisible(), false);
  assert.match(page.url(), /#[\w-]+$/);
  assert.equal(await page.locator('#again').innerText(), 'Neu mischen');
  await page.click('#again');
  await deckIsOpen(page);
  await drawFirst(page);
  assert.deepEqual(problems, []);
});

test('Eine Tageskarte wiederholt sich erst, wenn alle 78 da waren', async (t) => {
  const { page } = await openAt(t, '2027-01-05T08:00:00+01:00');
  const ids = await page.evaluate(() => {
    const list = [];
    for (let day = 0; day < 158; day += 1) {
      const date = new Date(2027, 0, 5 + day, 12);
      const cards = window.Days.deal(4);
      if (cards.length !== 4) throw new Error(`${cards.length} Karten`);
      window.Days.keep(cards[day % 4].id, date);
      list.push(cards[day % 4].id);
    }
    return list;
  });
  assert.equal(new Set(ids.slice(0, 78)).size, 78);
  assert.equal(new Set(ids.slice(78, 156)).size, 78);
  for (let i = 1; i < ids.length; i += 1) assert.notEqual(ids[i], ids[i - 1], 'nie zwei Tage hintereinander dieselbe');
  assert.equal((await album(page)).length, 158);
});

test('Ein beschädigter Eintrag im Speicher stört nicht', async (t) => {
  const { page, problems } = await openAt(t, '2027-01-05T08:00:00+01:00');
  for (const value of ['quatsch', 'null', '{"a":1}', '[null,3,{"date":"2027-01-05","id":"gibt-es-nicht"}]']) {
    await page.evaluate((text) => localStorage.setItem('katzentarot-album', text), value);
    await page.reload();
    await deckIsOpen(page);
    await drawFirst(page);
    assert.equal((await album(page)).length, 1, value);
  }
  assert.deepEqual(problems, []);
});

test('Karte des Tages: barrierefrei und schmal genug fürs Handy', async (t) => {
  for (const [path, colorScheme] of [['', 'light'], ['en/', 'dark']]) {
    const { page, problems } = await openAt(t, '2027-09-22T08:00:00+02:00', path, { colorScheme, viewport: { width: 320, height: 740 } });
    await page.evaluate(axe);
    const check = async (state) => {
      const found = await page.evaluate(async () => (await window.axe.run()).violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(' | ')}`));
      assert.deepEqual(found, [], `${path} ${state}`);
      assert.ok(await overflow(page) <= 0, `${path} ${state}`);
    };
    await drawFirst(page);
    await check('Tageskarte');
    await page.click('#again');
    await deckIsOpen(page);
    await check('frei ziehen');
    await drawFirst(page);
    await check('freie Karte');
    assert.deepEqual(problems, []);
  }
});

// Sammelalbum
const IDS = readFileSync(new URL('../../data/cards.tsv', import.meta.url), 'utf8').trim().split('\n').slice(1).map((line) => line.split('\t')[0]);
const dayAfter = (start, days) => new Date(Date.parse(`${start}T12:00Z`) + days * 864e5).toISOString().slice(0, 10);
const collect = (page, ids, start = '2027-01-05') => page.evaluate((entries) => localStorage.setItem('katzentarot-album', JSON.stringify(entries)), ids.map((id, i) => ({ date: dayAfter(start, i), id })));
const albumText = (page) => page.locator('#album').innerText();
const axeClean = async (page, state) => {
  await page.evaluate(axe);
  assert.deepEqual(await page.evaluate(async () => (await window.axe.run()).violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(' | ')}`)), [], state);
};

test('Ein leeres Album erklärt, wie es sich füllt', async (t) => {
  const { page, problems } = await openAt(t, '2027-01-05T08:00:00+01:00', 'karten/');
  assert.match(await albumText(page), /Noch ist es leer/);
  assert.equal(await page.locator('.cards .missing').count(), 0, 'leer heißt nicht: alles blass');
  await page.click('#backup summary');
  assert.equal(await page.locator('#paste').isVisible(), true, 'ein gesichertes Album lässt sich hier zurückholen');
  for (const id of ['#save', '#erase']) assert.equal(await page.locator(id).isVisible(), false, id);
  await axeClean(page, 'leer');
  await page.click('#album .start');
  await page.waitForURL(home);
  assert.equal(await page.locator('#deck').isVisible(), true);
  assert.deepEqual(problems, []);
});

test('Die Karte des Tages kommt ins Album', async (t) => {
  const { page, problems } = await openAt(t, '2027-01-05T08:00:00+01:00');
  const title = await drawFirst(page);
  const note = page.locator('#reading .collected');
  assert.match(await note.innerText(), /^Neu in deinem Album: 1 von 78/);
  await page.reload();
  await opened(page);
  assert.match(await note.innerText(), /^In deinem Album: 1 von 78/);
  await page.click('#again');
  await drawFirst(page);
  assert.equal(await note.isVisible(), false, 'frei gezogene Karten zählen nicht');
  await page.locator('#reading .today').click();
  await eyebrow(page).waitFor();
  await note.locator('a').click();
  await page.waitForURL('**/karten/#album');
  assert.match(await albumText(page), /1 von 78 gesammelt/);
  assert.equal(await page.locator('.cards .owned').count(), 1);
  assert.match(await page.locator('.cards .owned a').innerText(), new RegExp(`${title}\\s+gesammelt am 5\\. Januar`));
  await page.click('header [hreflang]');
  await page.waitForURL('**/en/cards/');
  assert.match(await albumText(page), /1 of 78 collected/);
  assert.deepEqual(problems, []);
});

test('Das Album zeigt gesammelte und fehlende Karten, alle bleiben erreichbar', async (t) => {
  const { page, problems } = await openAt(t, '2027-01-27T08:00:00+01:00', 'karten/');
  await collect(page, IDS.slice(0, 23));
  await page.reload();
  assert.match(await albumText(page), /23 von 78 gesammelt/);
  assert.match(await albumText(page), /5\. Januar 2027/);
  assert.equal(await page.locator('#album progress').evaluate((bar) => bar.value / bar.max), 23 / 78);
  assert.equal(await page.locator('#album .start').isVisible(), false, 'heute ist schon gezogen');
  const names = await page.locator('.cards a').evaluateAll((links) => links.map((link) => link.textContent.replace(/\s+/g, ' ').trim()));
  assert.equal(names.length, 78);
  assert.equal(names[0], 'Der Narr gesammelt am 5. Januar');
  assert.equal(names[77], 'König der Münzen fehlt noch');
  assert.equal(names.filter((name) => name.endsWith('fehlt noch')).length, 55);
  await page.clock.setFixedTime(new Date('2027-01-28T08:00:00+01:00'));
  await page.reload();
  assert.equal(await page.locator('#album .start').isVisible(), true, 'die Karte für heute wartet');
  await page.locator('.cards .missing a').last().click();
  await page.waitForURL('**/karten/koenig-der-muenzen/');
  assert.deepEqual(problems, []);
});

test('Mit der 78. Karte ist das Album voll, danach beginnt eine neue Runde', async (t) => {
  const { page, problems } = await openAt(t, '2027-03-23T08:00:00+01:00');
  await collect(page, IDS.slice(0, 77));
  await page.reload();
  await drawFirst(page);
  assert.equal((await album(page)).at(-1).id, IDS[77]);
  assert.match(await page.locator('#reading .collected').innerText(), /Alle 78 Katzen sind in deinem Album/);
  await page.locator('#reading .collected a').click();
  await page.waitForURL('**/karten/#album');
  assert.match(await albumText(page), /78 von 78 gesammelt/);
  assert.match(await albumText(page), /Geschafft/);
  assert.equal(await page.locator('.cards .missing').count(), 0);
  await axeClean(page, 'voll');
  await fakeShare(page, { clipboard: 'ok' });
  await page.click('#praise');
  assert.match((await calls(page))[0][1], /alle 78 Katzen.*https?:\/\/\S+\/katzentarot\/$/);

  await page.clock.setFixedTime(new Date('2027-03-24T08:00:00+01:00'));
  await page.goto(home);
  await drawFirst(page);
  assert.match(await page.locator('#reading .collected').innerText(), /^Neu in deinem Album: 1 von 78/);
  await page.goto(`${home}karten/`);
  assert.match(await albumText(page), /1 von 78 gesammelt/);
  assert.match(await albumText(page), /Volle Alben: 1/);
  assert.equal(await page.locator('.cards .owned').count(), 1);
  assert.equal((await album(page)).length, 79, 'die alte Runde bleibt erhalten');
  assert.deepEqual(problems, []);
});

test('Ein Sicherungslink bringt das Album auf ein anderes Gerät und überschreibt dort nichts', async (t) => {
  const old = await openAt(t, '2027-01-27T08:00:00+01:00', 'karten/');
  await collect(old.page, IDS.slice(0, 23));
  await old.page.reload();
  await old.page.click('#backup summary');
  await fakeShare(old.page, { share: 'ok' });
  await old.page.click('#save');
  const [[, link]] = await calls(old.page);
  assert.ok(link.startsWith(`${home}karten/#album=`), link);

  // Das neue Gerät hat schon zwei Tage, einen davon mit einer anderen Karte.
  const { page, problems } = await openAt(t, '2027-01-27T08:00:00+01:00', 'karten/');
  const mine = [{ date: '2027-01-26', id: 'muenzen-14' }, { date: '2027-01-27', id: 'muenzen-13' }];
  await page.evaluate((entries) => localStorage.setItem('katzentarot-album', JSON.stringify(entries)), mine);
  await page.goto('about:blank');
  await page.goto(link);
  const ask = page.locator('#restore');
  assert.match(await ask.innerText(), /23 Karten/);
  await axeClean(page, 'Rückfrage');
  assert.deepEqual(await album(page), mine, 'erst nach der Rückfrage');
  await page.click('#restore .no');
  assert.equal(await ask.isVisible(), false);
  assert.equal(new URL(page.url()).hash, '');
  assert.deepEqual(await album(page), mine);

  await page.goto('about:blank');
  await page.goto(link);
  await page.click('#restore .yes');
  const merged = await album(page);
  assert.equal(merged.length, 25);
  for (const entry of mine) assert.ok(merged.some(({ date, id }) => date === entry.date && id === entry.id));
  assert.match(await albumText(page), /25 von 78 gesammelt/);
  assert.equal(new URL(page.url()).hash, '');
  await page.goto(home);
  await opened(page);
  assert.equal(await heading(page), 'Königin der Münzen', 'die heutige Karte bleibt die eigene');

  // Noch einmal über das Feld, wie in der App auf dem Startbildschirm
  await page.goto(`${home}karten/`);
  await page.click('#backup summary');
  await page.fill('#paste', `  ${link} `);
  await page.click('#open button');
  assert.match(await page.locator('#backup [role=status]').innerText(), /schon alle/);
  assert.equal((await album(page)).length, 25);
  assert.deepEqual(problems, []);
});

test('Ein leeres Gerät kann ein Album aus dem Link übernehmen, auch mitten auf der Seite', async (t) => {
  const { page } = await openAt(t, '2027-01-27T08:00:00+01:00', 'en/cards/');
  await collect(page, IDS);
  const link = await page.evaluate(() => window.Days.toLink());
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await page.evaluate((hash) => { location.hash = hash; }, link);
  await page.click('#restore .yes');
  assert.match(await albumText(page), /78 of 78 collected/);
  assert.equal((await album(page)).length, 78);
});

test('Kaputte Sicherungslinks ändern nichts und sagen, was los ist', async (t) => {
  const { page, problems } = await openAt(t, '2027-01-27T08:00:00+01:00', 'karten/');
  await collect(page, IDS.slice(0, 3));
  await page.reload();
  const good = await page.evaluate(() => window.Days.toLink());
  const before3 = await album(page);
  await page.click('#backup summary');
  for (const text of ['', 'hallo', good.slice(0, -5), good.slice(0, -2), good.replace('=1-', '=9-'), '#album=1-1-zzzzz', '#album=1-0-']) {
    await page.fill('#paste', text);
    await page.click('#open button');
    assert.match(await page.locator('#backup [role=status]').innerText(), /unvollständig/, text);
    assert.equal(await page.locator('#restore').isVisible(), false);
  }
  await page.goto('about:blank');
  await page.goto(`${home}karten/${good.slice(0, -2)}`);
  assert.match(await page.locator('#restore').innerText(), /unvollständig/);
  assert.equal(await page.locator('#restore .yes').isVisible(), false);
  assert.deepEqual(await album(page), before3);
  assert.deepEqual(problems, []);
});

test('Das Album lässt sich erst nach einer Rückfrage löschen', async (t) => {
  const { page, problems } = await openAt(t, '2027-01-07T08:00:00+01:00', 'karten/');
  await collect(page, IDS.slice(0, 3));
  await saveMinka(page);
  await page.reload();
  await page.click('#backup summary');
  await page.click('#erase');
  await page.click('#erase-no');
  assert.equal((await album(page)).length, 3);
  await page.click('#erase');
  await page.click('#erase-yes');
  assert.equal(await album(page), null);
  assert.match(await albumText(page), /Noch ist es leer/);
  assert.equal(await page.locator('.cards .missing, .cards .owned').count(), 0);
  assert.notEqual(await page.evaluate(() => localStorage.getItem('cat')), null, 'die eigene Katze bleibt');
  assert.deepEqual(problems, []);
});

test('Ohne Speicher oder JavaScript bleibt die Übersicht vollständig', async (t) => {
  const { page, problems } = await open(t, '');
  await page.addInitScript(() => {
    for (const method of ['getItem', 'setItem', 'removeItem']) Storage.prototype[method] = () => { throw new DOMException('gesperrt', 'SecurityError'); };
  });
  await page.goto(`${home}karten/`);
  assert.equal(await page.locator('#album').isVisible(), false);
  assert.equal(await page.locator('.cards a').count(), 78);
  assert.deepEqual(problems, []);
  const plain = await open(t, 'karten/', { javaScriptEnabled: false });
  assert.equal(await plain.page.locator('#album').isVisible(), false);
  assert.equal(await plain.page.locator('.cards a').count(), 78);
});

test('Album: barrierefrei und schmal genug fürs Handy', async (t) => {
  for (const [path, colorScheme] of [['karten/', 'dark'], ['en/cards/', 'light']]) {
    const { page, problems } = await openAt(t, '2027-01-27T08:00:00+01:00', path, { colorScheme, viewport: { width: 320, height: 740 } });
    await collect(page, IDS.slice(0, 23));
    await page.reload();
    await page.click('#backup summary');
    await page.click('#erase');
    await axeClean(page, `${path} offen`);
    assert.ok(await overflow(page) <= 0, `${path} offen`);
    assert.deepEqual(problems, []);
  }
});

test('Beim Umdrehen bleibt kein Schatten stehen', async (t) => {
  const { page } = await open(t, '');
  await page.locator('.pick').first().click();
  await opened(page);
  // Safari lässt Schatten bewegter Bilder als Rest auf der Seite stehen. Der Schatten gehört deshalb auf eine feste Fläche.
  const styles = await page.evaluate(() => {
    const read = (element, pseudo) => { const { filter, boxShadow, transform } = getComputedStyle(element, pseudo); return { filter, boxShadow, transform }; };
    return { images: [...document.querySelectorAll('.card img')].map((image) => read(image)), base: read(document.querySelector('.card'), '::before') };
  });
  assert.equal(styles.images.length, 2);
  for (const image of styles.images) {
    assert.equal(image.filter, 'none');
    assert.equal(image.boxShadow, 'none');
  }
  assert.notEqual(styles.base.boxShadow, 'none', 'die Karte hat weiterhin einen Schatten');
  assert.equal(styles.base.transform, 'none');
  assert.equal(styles.base.filter, 'none');
});

test('Langhaarige junge Katze mit neuem Muster kommt auf die Karte und in den Link', async (t) => {
  const { page, problems } = await open(t, 'meine-katze/');
  for (const value of ['grey', 'tortie', 'long', 'kitten']) await page.check(`[value=${value}]`);
  await page.click('[type=submit]');
  await page.waitForURL(home);
  await drawFreely(page);
  assert.match(page.url(), /&cat=grey\.tortie\.green\.long\.kitten$/);
  await ownPicture(page, '.front');
  await page.goto(`${home}en/my-cat/`);
  for (const value of ['grey', 'tortie', 'long', 'kitten']) assert.equal(await page.isChecked(`[value=${value}]`), true, value);
  assert.deepEqual(problems, []);
});

test('Jede Auswahl zeigt ihr eigenes Bild und folgt der Katze', async (t) => {
  const { page } = await open(t, 'meine-katze/');
  const pictures = () => page.locator('.options img').evaluateAll(async (images) => {
    await Promise.all(images.map((image) => image.decode()));
    return images.map((image) => image.src);
  });
  await ownPicture(page, '.options label:last-child img');
  const ginger = await pictures();
  assert.equal(ginger.length, 25);
  // Die gewählte Kachel zeigt in Muster, Felllänge und Alter dieselbe Katze.
  assert.equal(new Set(ginger).size, 23);
  const mask = await page.locator('[value=mask] ~ img').getAttribute('src');
  await page.check('[value=black]');
  await page.waitForFunction((src) => document.querySelector('[value=mask] ~ img').src !== src, mask);
});

for (const [device, width, height, path = 'meine-katze/'] of [['iPad quer', 1180, 820], ['iPad hoch', 820, 1180], ['iPhone', 390, 844], ['kleines Handy', 320, 568], ['kleines Handy, englisch', 320, 568, 'en/my-cat/']]) {
  test(`Editor ist auf dem Gerät übersichtlich: ${device}`, async (t) => {
    const { page } = await open(t, path, { viewport: { width, height } });
    await page.fill('#name', 'Herr Schnurrbert');
    await ownPicture(page, '.options label:last-child img');
    const card = await page.locator('#preview').boundingBox();
    assert.ok(card.height <= height * 0.6 && card.width <= width * 0.45, `Karte ist ${card.width} × ${card.height}`);
    // Gewählte Kacheln sind fett und brauchen am meisten Platz. Etwas Luft gleicht andere Schriften aus.
    await page.addStyleTag({ content: '.options span { font-weight: bold; letter-spacing: .02em; }' });
    const groups = await page.locator('.options').evaluateAll((lists) => lists.map((group) => [...group.children].map((tile) => {
      const { left, right, width: w, height: h } = tile.getBoundingClientRect();
      const text = tile.querySelector('span');
      return { left, right, w, h, cut: text.scrollWidth > text.clientWidth + 1 || tile.scrollHeight > tile.clientHeight + 1, label: text.textContent };
    })));
    assert.equal(groups.length, 5);
    for (const group of groups) {
      for (const tile of group) {
        assert.ok(tile.w >= 72 && tile.h >= 72, `${tile.label}: zu klein (${tile.w} × ${tile.h})`);
        assert.ok(tile.left >= 0 && tile.right <= width, `${tile.label}: ragt heraus`);
        assert.equal(tile.cut, false, `${tile.label}: Text abgeschnitten`);
        assert.ok(Math.abs(tile.w - group[0].w) < 1, `${tile.label}: andere Breite`);
      }
    }
    const form = await page.locator('#editor').boundingBox();
    if (width >= 800) assert.ok(form.x >= card.x + card.width + 16, 'Formular steht neben der Karte');
    await page.locator('[value=odd]').scrollIntoViewIfNeeded();
    const later = await page.locator('#preview').boundingBox();
    assert.ok(later.y >= 0 && later.y + later.height <= height, 'Karte bleibt beim Auswählen sichtbar');
  });
}

test('Eine geteilte Katze wird gezeigt, aber nicht gespeichert', async (t) => {
  const { page, problems } = await open(t, `en/#19-sonne${MINKA}`);
  await opened(page);
  assert.equal(await heading(page), 'Minka as The Sun');
  assert.equal(await page.evaluate(() => localStorage.length), 0);
  await page.click('#again');
  await page.locator('.pick').first().click();
  await opened(page);
  assert.doesNotMatch(page.url(), /cat=/);
  assert.deepEqual(problems, []);
});

test('Lädt die Vorlage nicht, erscheint die normale Karte', async (t) => {
  const { page } = await open(t, '');
  await page.route('**/cards/own/**', (route) => route.abort());
  await page.evaluate((cat) => { location.hash = `19-sonne${cat}`; }, MINKA);
  await opened(page);
  assert.equal(await heading(page), 'Die Sonne');
  assert.ok((await page.locator('.front').getAttribute('src')).endsWith('cards/de/19-sonne.svg'));
});

test('Ohne JavaScript erscheint ein Hinweis statt einer leeren Seite', async (t) => {
  for (const path of ['', 'meine-katze/']) {
    const { page } = await open(t, path, { javaScriptEnabled: false });
    assert.match(await page.locator('main').innerText(), /JavaScript/, path);
  }
});
