// Sammelalbum und Sicherungslink.
import test from 'node:test';
import assert from 'node:assert/strict';
import { IDS, album, axeClean, blockStorage, calls, collect, drawFirst, eyebrow, fakeShare, heading, home, open, openAt, opened, overflow, saveMinka, switchTo } from './helpers.js';

const shown = (page) => page.locator('.cards li:visible');
const albumText = (page) => page.locator('#album').innerText();

test('Ein leeres Album erklärt, wie es sich füllt', async (t) => {
  const { page, problems } = await openAt(t, '2027-01-05T08:00:00+01:00', 'album/');
  assert.match(await albumText(page), /Noch ist es leer/);
  assert.equal(await shown(page).count(), 0);
  assert.equal(await page.locator('.suit').first().isVisible(), false, 'keine leeren Gruppen');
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
  await page.waitForURL('**/album/');
  assert.match(await albumText(page), /1 von 78 gesammelt/);
  assert.equal(await shown(page).count(), 1);
  assert.match(await shown(page).innerText(), new RegExp(`${title}\\s+gesammelt am 5\\. Januar`));
  await switchTo(page, 'en');
  await page.waitForURL('**/en/album/');
  assert.match(await albumText(page), /1 of 78 collected/);
  assert.deepEqual(problems, []);
});

test('Das Album zeigt nur gesammelte Karten, die fehlenden verrät es nicht', async (t) => {
  const { page, problems } = await openAt(t, '2027-01-27T08:00:00+01:00', 'album/');
  await collect(page, IDS.slice(0, 23));
  await page.reload();
  assert.match(await albumText(page), /23 von 78 gesammelt/);
  assert.match(await albumText(page), /5\. Januar 2027/);
  assert.equal(await page.locator('#album progress').evaluate((bar) => bar.value / bar.max), 23 / 78);
  assert.equal(await page.locator('#album .start').isVisible(), false, 'heute ist schon gezogen');
  assert.equal(await shown(page).count(), 23);
  assert.equal((await shown(page).first().innerText()).replace(/\s+/g, ' ').trim(), 'Der Narr gesammelt am 5. Januar');
  assert.doesNotMatch(await page.locator('main').innerText(), /König der Münzen|Königin der Kelche|fehlt noch/);
  assert.deepEqual(await page.locator('.suit h2:visible').allInnerTexts(), ['Große Arkana', 'Stäbe'], 'nur Gruppen mit Karten');
  await page.clock.setFixedTime(new Date('2027-01-28T08:00:00+01:00'));
  await page.reload();
  assert.equal(await page.locator('#album .start').isVisible(), true, 'die Karte für heute wartet');
  await page.locator('.menu a', { hasText: 'Alle Karten' }).click();
  await page.waitForURL('**/karten/');
  assert.equal(await shown(page).count(), 78, 'zum Nachschlagen bleiben alle da');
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
  await page.waitForURL('**/album/');
  assert.match(await albumText(page), /78 von 78 gesammelt/);
  assert.match(await albumText(page), /Geschafft/);
  assert.equal(await shown(page).count(), 78);
  await axeClean(page, 'voll');
  await fakeShare(page, { clipboard: 'ok' });
  await page.click('#praise');
  assert.match((await calls(page))[0][1], /alle 78 Katzen.*http:\/\/127\.0\.0\.1:\d+\/$/);

  await page.clock.setFixedTime(new Date('2027-03-24T08:00:00+01:00'));
  await page.goto(home);
  await drawFirst(page);
  assert.match(await page.locator('#reading .collected').innerText(), /^Neu in deinem Album: 1 von 78/);
  await page.goto(`${home}album/`);
  assert.match(await albumText(page), /1 von 78 gesammelt/);
  assert.match(await albumText(page), /Volle Alben: 1/);
  assert.equal(await shown(page).count(), 1);
  assert.equal((await album(page)).length, 79, 'die alte Runde bleibt erhalten');
  assert.deepEqual(problems, []);
});

test('Ein Sicherungslink bringt das Album auf ein anderes Gerät und überschreibt dort nichts', async (t) => {
  const old = await openAt(t, '2027-01-27T08:00:00+01:00', 'album/');
  await collect(old.page, IDS.slice(0, 23));
  await old.page.reload();
  await old.page.click('#backup summary');
  await fakeShare(old.page, { share: 'ok' });
  await old.page.click('#save');
  const [[, link]] = await calls(old.page);
  assert.ok(link.startsWith(`${home}album/#album=`), link);

  // Das neue Gerät hat schon zwei Tage, einen davon mit einer anderen Karte.
  const { page, problems } = await openAt(t, '2027-01-27T08:00:00+01:00', 'album/');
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
  await page.goto(`${home}album/`);
  await page.click('#backup summary');
  await page.fill('#paste', `  ${link} `);
  await page.click('#open button');
  assert.match(await page.locator('#backup [role=status]').innerText(), /schon vorhanden/);
  assert.equal((await album(page)).length, 25);
  assert.deepEqual(problems, []);
});

test('Die eigene Katze zieht mit der Sicherung um, auch ohne Album', async (t) => {
  const old = await openAt(t, '2027-01-27T08:00:00+01:00', 'album/');
  await saveMinka(old.page);
  await old.page.reload();
  await old.page.click('#backup summary');
  assert.equal(await old.page.locator('#erase').isVisible(), false, 'ohne Album gibt es hier nichts zu löschen');
  await fakeShare(old.page, { share: 'ok' });
  await old.page.click('#save');
  const [[, link]] = await calls(old.page);

  const { page, problems } = await openAt(t, '2027-01-27T08:00:00+01:00', '');
  await page.goto(link);
  assert.match(await page.locator('#restore').innerText(), /bringt dir eine eigene Katze\./);
  await page.click('#restore .yes');
  await page.goto(`${home}meine-katze/`);
  assert.equal(await page.inputValue('#name'), 'Minka');
  assert.equal(await page.isChecked('[name=coat][value=black]'), true);
  assert.deepEqual([...old.problems, ...problems], []);
});

test('Ein leeres Gerät kann ein Album aus dem Link übernehmen, auch mitten auf der Seite', async (t) => {
  const { page } = await openAt(t, '2027-01-27T08:00:00+01:00', 'en/album/');
  await collect(page, IDS);
  const link = await page.evaluate(() => window.Days.toLink());
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await page.evaluate((hash) => { location.hash = hash; }, link);
  await page.click('#restore .yes');
  assert.match(await albumText(page), /78 of 78 collected/);
  assert.equal((await album(page)).length, 78);
});

test('Alte Links zum Album in der Übersicht führen zum neuen Album', async (t) => {
  for (const [old, now] of [['karten/', 'album/'], ['en/cards/', 'en/album/']]) {
    const { page, problems } = await openAt(t, '2027-01-27T08:00:00+01:00', now);
    await collect(page, IDS.slice(0, 4));
    const link = await page.evaluate(() => window.Days.toLink());
    await page.evaluate(() => localStorage.clear());
    await page.goto(`${home}${old}${link}`);
    await page.waitForURL(`**/${now}#album=*`);
    await page.click('#restore .yes');
    assert.equal((await album(page)).length, 4);
    await page.goto(`${home}${old}#album`);
    await page.waitForURL(`${home}${now}`);
    assert.equal(await shown(page).count(), 4);
    assert.deepEqual(problems, []);
  }
});

test('Kaputte Sicherungslinks ändern nichts und sagen, was los ist', async (t) => {
  const { page, problems } = await openAt(t, '2027-01-27T08:00:00+01:00', 'album/');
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
  await page.goto(`${home}album/${good.slice(0, -2)}`);
  assert.match(await page.locator('#restore').innerText(), /unvollständig/);
  assert.equal(await page.locator('#restore .yes').isVisible(), false);
  assert.deepEqual(await album(page), before3);
  assert.deepEqual(problems, []);
});

test('Das Album lässt sich erst nach einer Rückfrage löschen', async (t) => {
  const { page, problems } = await openAt(t, '2027-01-07T08:00:00+01:00', 'album/');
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
  assert.equal(await shown(page).count(), 0);
  assert.notEqual(await page.evaluate(() => localStorage.getItem('cat')), null, 'die eigene Katze bleibt');
  assert.deepEqual(problems, []);
});

test('Ohne Speicher oder JavaScript sagt das Album, woran es liegt', async (t) => {
  const { page, problems } = await open(t, '');
  await blockStorage(page);
  await page.goto(`${home}album/`);
  assert.equal(await page.locator('#album').isVisible(), false);
  assert.match(await page.locator('main').innerText(), /erlaubt das Speichern nicht/);
  await axeClean(page, 'gesperrt');
  await page.goto(`${home}karten/`);
  assert.equal(await shown(page).count(), 78);
  assert.deepEqual(problems, []);
  const plain = await open(t, 'album/', { javaScriptEnabled: false });
  assert.match(await plain.page.locator('main').innerText(), /JavaScript/);
  await plain.page.goto(`${home}karten/`);
  assert.equal(await shown(plain.page).count(), 78);
});

test('Album: barrierefrei und schmal genug fürs Handy', async (t) => {
  for (const [path, colorScheme] of [['album/', 'dark'], ['en/album/', 'light']]) {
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
