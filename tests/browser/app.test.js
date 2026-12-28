// App auf dem Startbildschirm und tägliche Erinnerung.
import test from 'node:test';
import assert from 'node:assert/strict';
import { IDS, album, axeClean, calls, collect, drawFirst, fakeShare, home, open, openAt, overflow } from './helpers.js';

const MORNING = '2027-01-27T08:00:00+01:00';
// So meldet sich eine Web-App auf dem Startbildschirm von iPhone und iPad.
const asApp = (page) => page.addInitScript(() => Object.defineProperty(navigator, 'standalone', { configurable: true, value: true }));

test('Die Erinnerung gibt es zu jeder angebotenen Uhrzeit', async (t) => {
  for (const [path, folder, summary] of [['app/', 'erinnerung', 'Katzentarot'], ['en/app/', 'reminder', 'Cat Tarot']]) {
    const { page, problems } = await open(t, path);
    const link = page.locator('#remind');
    assert.ok((await link.getAttribute('href')).endsWith(`${folder}/0800.ics`), 'vorgeschlagen ist 8 Uhr');
    for (const time of ['0600', '0730', '2200']) {
      await page.selectOption('#time', time);
      const response = await page.request.get(await link.evaluate((a) => a.href));
      assert.equal(response.status(), 200);
      const text = await response.text();
      assert.match(text, new RegExp(`DTSTART:\\d{8}T${time}00\r\n`));
      assert.ok(text.includes(summary));
    }
    assert.deepEqual(problems, []);
  }
  const plain = await open(t, 'app/', { javaScriptEnabled: false });
  assert.equal(await plain.page.locator('#remind').isVisible(), true, 'geht auch ohne JavaScript');
  assert.equal(await plain.page.locator('#time').isVisible(), false);
});

test('Das Album zieht mit dem kopierten Link in die App um', async (t) => {
  const { page, problems } = await openAt(t, MORNING, 'app/');
  assert.equal(await page.locator('#take').isVisible(), false, 'ohne Album gibt es nichts mitzunehmen');
  await collect(page, IDS.slice(0, 5));
  await page.reload();
  await fakeShare(page, { share: 'ok', clipboard: 'ok' });
  await page.click('#take');
  const [[kind, link]] = await calls(page);
  assert.equal(kind, 'clipboard', 'kopieren, nicht das Teilen-Menü öffnen');
  assert.ok(link.startsWith(`${home}album/#album=1-`), link);
  assert.equal(await page.locator('#take').innerText(), 'Link kopiert');
  await axeClean(page, 'mit Album');

  const app = await openAt(t, MORNING);
  await asApp(app.page);
  await app.page.goto(`${home}album/`);
  assert.equal(await app.page.locator('#paste').isVisible(), true, 'in der leeren App liegt das Feld offen');
  await app.page.fill('#paste', link);
  await app.page.click('#open button');
  assert.equal((await album(app.page)).length, 5);
  await app.page.reload();
  assert.equal(await app.page.locator('#paste').isVisible(), false);
  assert.deepEqual([...problems, ...app.problems], []);
});

test('Sperrt der Browser die Zwischenablage, steht der Link in einem Feld', async (t) => {
  const { page } = await openAt(t, MORNING, 'en/app/');
  await collect(page, IDS.slice(0, 5));
  await page.reload();
  await fakeShare(page, { clipboard: 'NotAllowedError' });
  await page.click('#take');
  assert.match(await page.locator('input.link').inputValue(), /\/en\/album\/#album=1-/);
  assert.ok(await overflow(page) <= 0);
});

test('App und Erinnerung werden erst ab drei Karten angeboten', async (t) => {
  for (const [before, offered] of [[1, false], [2, true]]) {
    const { page, problems } = await openAt(t, MORNING);
    await collect(page, IDS.slice(0, before));
    await page.reload();
    assert.equal(await page.locator('.invite').isVisible(), false, 'nicht vor dem Umdrehen');
    await drawFirst(page);
    assert.equal(await page.locator('.invite').isVisible(), offered, `Startseite mit ${before + 1} Karten`);
    if (offered) {
      await page.click('#again');
      await drawFirst(page);
      assert.equal(await page.locator('.invite').isVisible(), false, 'nicht beim freien Ziehen');
    }
    await page.goto(`${home}album/`);
    assert.equal(await page.locator('.invite').isVisible(), offered, `Album mit ${before + 1} Karten`);
    if (offered) {
      await page.click('.invite a');
      await page.waitForURL('**/app/');
    }
    assert.deepEqual(problems, []);
  }
});

test('Die Anleitung hilft, wenn „Zum Home-Bildschirm“ fehlt', async (t) => {
  for (const [path, words] of [['app/', ['Aktionen bearbeiten', 'Mehr anzeigen', 'in Safari öffnen']], ['en/app/', ['Edit Actions', 'View More', 'open it in Safari']]]) {
    const { page } = await open(t, path);
    const help = page.locator('#missing');
    assert.equal(await help.isVisible(), true);
    for (const word of words) assert.ok((await help.innerText()).includes(word), word);
  }
});

test('Die Android-Anleitung nennt auch die Wörter auf Samsung-Geräten', async (t) => {
  for (const [path, words] of [['app/', ['Samsung', '„Installieren“', '„Verknüpfung erzeugen“']], ['en/app/', ['Samsung', '“Install”', '“Create shortcut”']]]) {
    const { page } = await open(t, path);
    const text = await page.locator('#setup').innerText();
    for (const word of words) assert.ok(text.includes(word), word);
  }
});

test('In der App entfällt die Anleitung, die Erinnerung bleibt', async (t) => {
  const { page, problems } = await open(t, '');
  await asApp(page);
  await page.goto(`${home}app/`);
  assert.equal(await page.locator('#setup').isVisible(), false);
  assert.equal(await page.locator('#inside').isVisible(), true);
  assert.equal(await page.locator('#remind').isVisible(), true);
  await axeClean(page, 'in der App');
  assert.deepEqual(problems, []);
});

test('Bietet der Browser das Installieren an, genügt ein Tipp', async (t) => {
  const { page, problems } = await open(t, 'app/');
  assert.equal(await page.locator('#install').isVisible(), false);
  await page.evaluate(() => {
    window.asked = 0;
    const offer = new Event('beforeinstallprompt', { cancelable: true });
    offer.prompt = async () => { window.asked += 1; };
    offer.userChoice = Promise.resolve({ outcome: 'accepted' });
    dispatchEvent(offer);
  });
  await page.click('#install button');
  await page.waitForFunction(() => window.asked === 1 && document.getElementById('install').hidden);
  assert.deepEqual(problems, []);
});

test('Die Farbe der Leiste folgt dem hellen und dunklen Modus', async (t) => {
  const { page } = await open(t, '', { colorScheme: 'light' });
  const colors = () => page.locator('meta[name=theme-color]').evaluateAll((metas) => metas.map((meta) => meta.content));
  const [light, dark] = await colors();
  assert.notEqual(light, dark);
  await page.click('#theme');
  assert.deepEqual(await colors(), [dark, dark]);
  await page.goto(`${home}karten/`);
  assert.deepEqual(await colors(), [dark, dark], 'auch auf der nächsten Seite');
  await page.click('#theme');
  assert.deepEqual(await colors(), [light, light]);
});
