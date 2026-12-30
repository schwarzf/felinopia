// Alle Seiten: Barrierefreiheit, Handyansicht, alle Karten, Teilen und frische Dateien.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync } from 'node:fs';
import { MINKA, all, axeClean, calls, fakeShare, heading, home, open, opened, overflow, ownPicture, saveMinka, shareLink, serveOutdated, site, switchTo } from './helpers.js';
import { LANGS, homeOf } from '../languages.js';

// Die Kartenseiten haben denselben Aufbau, deshalb genügen im Browser einige mit kurzem und langem Namen.
const samples = ['karten/der-narr/', 'karten/das-rad-des-schicksals/', 'karten/koenigin-der-schwerter/', 'en/cards/the-high-priestess/', 'en/cards/king-of-pentacles/'];
const paths = [...all.filter((path) => !/^(karten|en\/cards)\/./.test(path)), ...samples];

for (const colorScheme of ['light', 'dark']) {
  test(`Barrierefreiheit aller Seiten (${colorScheme})`, async (t) => {
    for (const path of [...paths, '#19-sonne', `en/#19-sonne${MINKA}`]) {
      const { page, problems } = await open(t, path, { colorScheme });
      if (path.includes('#')) await opened(page);
      await axeClean(page, path);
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

for (const lang of LANGS) {
  test(`Alle 78 Karten zeigen Bild und Texte (${lang})`, async (t) => {
    const { page, problems } = await open(t, homeOf(lang));
    const wrong = await page.evaluate(async (language) => {
      const missing = [];
      for (const card of window.DECK) {
        location.hash = card.id;
        await new Promise((done) => { addEventListener('hashchange', () => setTimeout(done), { once: true }); });
        const front = document.querySelector('.front');
        await front.decode().catch(() => missing.push(`${card.id}: Bild`));
        if (!front.src.endsWith(`/cards/${language}/${card.id}.svg`)) missing.push(`${card.id}: falsches Bild`);
        const shown = ['h2', 'blockquote', '.meaning', '.detail', '.question'].map((part) => document.querySelector(`#reading ${part}`).textContent);
        card.texts.slice(0, shown.length).forEach((text, i) => { if (!shown[i].includes(text)) missing.push(`${card.id}: Text ${i}`); });
      }
      return missing;
    }, lang);
    assert.deepEqual(wrong, []);
    assert.deepEqual(problems, []);
  });
}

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
  await switchTo(page, 'en');
  await page.waitForURL('**/en/cards/judgement/');
  assert.deepEqual(problems, []);
});

test('Kartenseite: Teilen verweist ohne eigene Katze auf die Seite, mit ihr auf die Karte mit Katze', async (t) => {
  const { page, problems } = await open(t, 'en/cards/the-sun/');
  await fakeShare(page, { share: 'ok' });
  await shareLink(page);
  assert.deepEqual(await calls(page), [['share', page.url()]]);
  await saveMinka(page);
  await page.reload();
  await page.waitForFunction(() => document.querySelector('h1').textContent === 'Minka as The Sun');
  await ownPicture(page, '.card img');
  await fakeShare(page, { share: 'ok' });
  await shareLink(page);
  assert.deepEqual(await calls(page), [['share', `${home}en/#19-sonne${MINKA}`]]);
  assert.deepEqual(problems, []);
});

test('Karte teilen führt in jedem Browser zu einem Link', async (t) => {
  const { page } = await open(t, `#19-sonne${MINKA}`);
  await opened(page);
  const url = page.url();
  const label = () => page.locator('#send-link').innerText();
  const field = page.locator('.link');

  await fakeShare(page, { share: 'ok', clipboard: 'ok' });
  await shareLink(page);
  assert.deepEqual(await calls(page), [['share', url]], 'Teilen-Menü');

  await fakeShare(page, { share: 'AbortError', clipboard: 'ok' });
  await shareLink(page);
  assert.deepEqual(await calls(page), [['share', url]], 'Abbrechen kopiert nichts');
  assert.equal(await label(), 'Link teilen');

  await fakeShare(page, { share: 'NotAllowedError', clipboard: 'ok' });
  await shareLink(page);
  await page.waitForFunction(() => document.getElementById('send-link').textContent === 'Link kopiert');
  assert.deepEqual(await calls(page), [['share', url], ['clipboard', url]], 'Menü verboten: kopieren');

  for (const clipboard of ['NotAllowedError', undefined]) {
    await fakeShare(page, { clipboard });
    await shareLink(page);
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
  serveOutdated(true);
  t.after(() => serveOutdated(false));
  await page.evaluate((files) => Promise.all(files.map((file) => fetch(file).then((answer) => answer.text()))), names);
  serveOutdated(false);
  await page.goto(`${home}meine-katze/`);
  await ownPicture(page, '#preview');
  await page.goto(`${home}#19-sonne${MINKA}`);
  await opened(page);
  assert.equal(await heading(page), 'Minka als „Die Sonne“');
  assert.notEqual(await page.locator('#reading .detail').innerText(), '');
  assert.deepEqual(problems, []);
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

test('Ohne JavaScript erscheint ein Hinweis statt einer leeren Seite', async (t) => {
  for (const path of ['', 'meine-katze/']) {
    const { page } = await open(t, path, { javaScriptEnabled: false });
    assert.match(await page.locator('main').innerText(), /JavaScript/, path);
  }
});

for (const width of [320, 360, 390, 820, 1280]) {
  test(`Das Menü passt in eine Zeile und führt überall hin: ${width}`, async (t) => {
    for (const path of LANGS.map(homeOf)) {
      const { page, problems } = await open(t, path, { viewport: { width, height: 800 } });
      const boxes = await page.locator('header .menu a, header summary, header button').evaluateAll((items) => items.map((one) => { const { y, height, width: w, right } = one.getBoundingClientRect(); return { y: Math.round(y + height / 2), height, w, right }; }));
      assert.equal(boxes.length, 5);
      assert.equal(new Set(boxes.map(({ y }) => y)).size, 1, 'eine Zeile');
      assert.ok(boxes.every(({ height, w, right }) => height >= 44 && w >= 24 && right <= width), JSON.stringify(boxes));
      const marked = () => page.locator('.menu [aria-current]').innerText();
      const names = await page.locator('.menu a').allInnerTexts();
      for (const i of [1, 2, 0]) {
        await page.locator('.menu a').nth(i).click();
        await page.waitForFunction((name) => document.querySelector('.menu [aria-current]')?.innerText === name, names[i]);
        assert.equal(await marked(), names[i]);
      }
      const look = (selector) => page.locator(selector).first().evaluate((link) => { const { color, fontWeight, borderBottomColor, backgroundColor } = getComputedStyle(link); return [color, fontWeight, borderBottomColor, backgroundColor].join(); });
      assert.notEqual(await look('.menu [aria-current]'), await look('.menu a:not([aria-current])'), 'der aktive Link sieht anders aus');
      assert.deepEqual(problems, []);
    }
  });
}
