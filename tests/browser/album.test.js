// Sammelalbum und Sicherungslink.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { album, axeClean, calls, drawFirst, eyebrow, fakeShare, heading, home, open, openAt, opened, overflow, saveMinka } from './helpers.js';

const IDS = readFileSync(new URL('../../data/cards.tsv', import.meta.url), 'utf8').trim().split('\n').slice(1).map((line) => line.split('\t')[0]);
const dayAfter = (start, days) => new Date(Date.parse(`${start}T12:00Z`) + days * 864e5).toISOString().slice(0, 10);
const collect = (page, ids, start = '2027-01-05') => page.evaluate((entries) => localStorage.setItem('katzentarot-album', JSON.stringify(entries)), ids.map((id, i) => ({ date: dayAfter(start, i), id })));
const albumText = (page) => page.locator('#album').innerText();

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
