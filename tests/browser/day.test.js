// Startseite: Karte des Tages und freies Ziehen.
import test from 'node:test';
import assert from 'node:assert/strict';
import { MINKA, album, axeClean, calls, drawFirst, drawFreely, eyebrow, fakeShare, heading, home, open, openAt, opened, overflow, saveMinka, shareLink, turned } from './helpers.js';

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

// Im Mobilfunk sieht man die Karten schon, bevor das Programm geladen ist.
const PROGRAM = /\/(home|spread)\.js/;
test('Wer schon beim Laden tippt, bekommt seine Karte trotzdem', async (t) => {
  const slowly = async (path) => {
    const { page, problems } = await open(t, 'datenschutz/');
    let release;
    const wait = new Promise((done) => { release = done; });
    await page.route(PROGRAM, async (route) => { await wait; await route.continue(); });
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
  await one.page.unroute(PROGRAM);
  await one.page.route(PROGRAM, async (route) => { await later; await route.continue(); });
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

const deckIsOpen = (page) => page.locator('#deck').waitFor();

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
  await shareLink(page);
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
      const cards = window.Draw.pickRandom(4, window.Days.choices());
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
    const check = async (state) => {
      await axeClean(page, `${path} ${state}`);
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
