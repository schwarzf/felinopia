// Umzug: Die alte Adresse leitet weiter und nimmt alles mit, was der Browser dort gespeichert hat.
// Beide Adressen sind echt, die Antworten kommen aus den gebauten Ordnern.
import test, { after } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { extname } from 'node:path';
import { HOME, LANGS, TAG, homeOf } from '../languages.js';
import { buildOldSite } from '../old-site.js';
import { axeClean, browser, calls, fakeShare, opened, overflow, site, types } from './helpers.js';

const OLD = 'https://schwarzf.github.io/katzentarot/';
const { folder, remove } = buildOldSite();
after(remove);

const ALBUM = [{ date: '2026-12-28', id: '19-sonne' }, { date: '2026-12-29', id: 'kelche-03' }];
const NOTES = { '2026-12-28': 'Minka schnurrt. Schön!\n„Zweite Zeile“ 🐈' };
const cat = (coat, name) => ({ coat, pattern: 'bib', eyes: 'green', hair: 'long', age: 'adult', scarf: true, hat: false, name });
const EVERYTHING = {
  'katzentarot-album': JSON.stringify(ALBUM), 'katzentarot-notizen': JSON.stringify(NOTES), 'katzentarot-jahreskarten': '{"2027":"19-sonne"}', 'katzentarot-rueckseite': 'gold',
  cat: JSON.stringify(cat('black', 'Minka')), 'cat-2': JSON.stringify(cat('ginger', 'Leo')), theme: 'dark', sound: 'on',
};

// Ein Browser, der die alte und die neue Adresse kennt. store füllt den Speicher der alten.
async function visitor(t, { store = {}, ...options } = {}) {
  const context = await browser.newContext({ viewport: { width: 390, height: 800 }, reducedMotion: 'reduce', timezoneId: 'Europe/Berlin', ...options });
  context.setDefaultTimeout(8000);
  t.after(() => context.close());
  const requests = [];
  const serve = (address, root) => context.route(`${address}**`, (route) => {
    const url = new URL(route.request().url());
    requests.push(url.href.split('#')[0]);
    const path = url.pathname.slice(new URL(address).pathname.length);
    const file = new URL(path + (path === '' || path.endsWith('/') ? 'index.html' : ''), root);
    if (existsSync(file)) return route.fulfill({ body: readFileSync(file), contentType: types[extname(file.pathname)] });
    const missing = new URL('404.html', root);
    return route.fulfill({ status: 404, contentType: 'text/html', body: existsSync(missing) ? readFileSync(missing) : '' });
  });
  await serve(OLD, folder);
  await serve(HOME, site);
  await context.route(`${OLD}leer`, (route) => route.fulfill({ contentType: 'text/html', body: '<title>leer</title>' }));
  const page = await context.newPage();
  const problems = [];
  page.on('pageerror', (error) => problems.push(error.message));
  await page.goto(`${OLD}leer`);
  await page.evaluate((entries) => { for (const [key, value] of Object.entries(entries)) localStorage.setItem(key, value); }, store);
  return { page, problems, requests };
}
const stored = (page) => page.evaluate(() => ({ ...localStorage }));
const without = ({ 'katzentarot-umzug': mark, ...rest }) => { assert.match(mark, /^[0-9a-z]+$/); return rest; };
// Öffnet eine alte Adresse und wartet auf die neue.
const follow = async (page, path, target = path) => {
  await page.goto(OLD + path, { waitUntil: 'commit' });
  await page.waitForURL(HOME + target);
};

test('Alte Links führen zur selben Seite, auch mit Karte und eigener Katze', async (t) => {
  const { page, problems, requests } = await visitor(t);
  for (const path of ['', 'en/', 'karten/die-sonne/', '#19-sonne&cat=black.bib.green&name=Minka', 'drei-karten/#19-sonne,00-narr,kelche-03']) await follow(page, path);
  await follow(page, 'karten/index.html', 'karten/');
  assert.ok(!requests.some((url) => url.includes('umzug.html')), 'ohne gespeicherte Daten geht es direkt weiter');
  assert.deepEqual(await stored(page), {});
  assert.deepEqual(problems, []);
});

test('Album, Tagebuch, Jahreskarten, Katzen und Einstellungen ziehen mit um', async (t) => {
  const { page, problems, requests } = await visitor(t, { store: EVERYTHING });
  await follow(page, 'album/');
  assert.deepEqual(without(await stored(page)), EVERYTHING);
  assert.match(await page.locator('#album').innerText(), /2 von 78/);
  assert.equal(await page.evaluate(() => document.documentElement.dataset.theme), 'dark');
  assert.ok(!requests.some((url) => /minka|schnurrt|[?&=]/i.test(url.replace(/\?v=\w+$/, ''))), 'nichts davon geht an einen Server');
  // Die alten Einträge bleiben liegen, falls unterwegs etwas schiefgeht.
  await page.goto(`${OLD}leer`);
  assert.deepEqual(await stored(page), EVERYTHING);
  assert.deepEqual(problems, []);
});

test('Was es unter der neuen Adresse schon gibt, bleibt bestehen', async (t) => {
  const { page } = await visitor(t, { store: EVERYTHING });
  const mine = { 'katzentarot-album': JSON.stringify([{ date: '2026-12-29', id: '00-narr' }]), cat: JSON.stringify(cat('white', 'Luna')), theme: 'light' };
  await page.goto(HOME);
  await page.evaluate((entries) => { for (const [key, value] of Object.entries(entries)) localStorage.setItem(key, value); }, mine);
  await follow(page, 'album/');
  const now = without(await stored(page));
  assert.deepEqual(JSON.parse(now['katzentarot-album']), [ALBUM[0], { date: '2026-12-29', id: '00-narr' }, ALBUM[1]]);
  assert.equal(now.cat, mine.cat);
  assert.equal(now.theme, 'light');
  assert.equal(now['cat-2'], EVERYTHING['cat-2']);
});

test('Gelöschtes kommt über einen alten Link nicht zurück, Neues schon', async (t) => {
  const { page } = await visitor(t, { store: EVERYTHING });
  await follow(page, 'album/');
  await page.evaluate(() => localStorage.removeItem('katzentarot-album'));
  await follow(page, 'karten/');
  assert.equal((await stored(page))['katzentarot-album'], undefined);
  await page.goto(`${OLD}leer`);
  await page.evaluate((notes) => localStorage.setItem('katzentarot-notizen', JSON.stringify(notes)), { ...NOTES, '2026-12-29': 'neu' });
  await follow(page, 'album/');
  assert.deepEqual(JSON.parse((await stored(page))['katzentarot-notizen']), { ...NOTES, '2026-12-29': 'neu' });
});

const standalone = async (page) => page.addInitScript(() => {
  const real = window.matchMedia.bind(window);
  window.matchMedia = (query) => (query === '(display-mode: standalone)' ? { matches: true } : real(query));
});
// Der Link, den die alte App zum Kopieren anbietet
const moveLink = async (page, path) => {
  await standalone(page);
  await page.goto(OLD + path);
  return page.locator('#open').getAttribute('href');
};

test('Ein Umzugslink aus anderer Quelle fragt erst nach, in jeder Sprache', async (t) => {
  for (const lang of LANGS) {
    const { page } = await visitor(t, { store: EVERYTHING });
    const link = await moveLink(page, homeOf(lang));
    const guide = new RegExp(`^${HOME}${homeOf(lang)}app/$`);
    await page.goto('about:blank');
    await page.goto(link);
    const question = page.locator(`section:lang(${TAG[lang]})`);
    await question.waitFor();
    assert.equal(await page.locator('section:visible').count(), 1);
    assert.equal(await page.evaluate(() => document.documentElement.lang), TAG[lang]);
    assert.equal(await page.evaluate(() => location.hash), '', 'die Notizen stehen nicht länger in der Adresse');
    await axeClean(page, lang);
    assert.ok(await overflow(page) <= 0, lang);
    await question.locator('.no').click();
    await page.waitForURL(guide);
    assert.deepEqual(await stored(page), {});
    await page.goto(link);
    await question.locator('.yes').click();
    await page.waitForURL(guide);
    assert.deepEqual(without(await stored(page)), EVERYTHING);
  }
});

test('Kaputte Umzugslinks und fremde Ziele führen zur Startseite', async (t) => {
  const { page, problems } = await visitor(t);
  const pack = (value) => Buffer.from(JSON.stringify(value)).toString('base64url');
  for (const hash of ['', '#', '#kaputt', '#%%%', `#${pack(null)}`, `#${pack({ target: '//example.com/', data: {} })}`, `#${pack({ target: 'https://example.com/', data: {} })}`, `#${pack({ target: 'javascript:alert(1)', data: {} })}`, `#${pack({ target: 5, data: 'x' })}`]) {
    await page.goto('about:blank');
    await page.goto(`${HOME}umzug.html${hash}`, { waitUntil: 'commit' });
    await page.waitForURL(HOME);
  }
  const broken = { cat: '{"coat":"lila"}', theme: 'pink', sound: 'laut', 'katzentarot-album': '[{"date":"2026-13-99","id":"x"}]', 'katzentarot-notizen': '5', 'katzentarot-jahreskarten': '{', fremd: 'ja' };
  await page.goto(`${HOME}umzug.html#${pack({ target: '', data: broken })}`);
  await page.locator('section:visible .yes').click();
  await page.waitForURL(HOME);
  assert.deepEqual(without(await stored(page)), {});
  assert.deepEqual(problems, []);
});

test('Die alte App auf dem Startbildschirm erklärt den Umzug und gibt den Link mit', async (t) => {
  const { page, problems } = await visitor(t, { store: EVERYTHING });
  const link = await moveLink(page, '');
  assert.equal(page.url(), OLD);
  assert.match(await page.locator('main').innerText(), /felinopia\.com/);
  await axeClean(page, 'alte App');
  assert.ok(await overflow(page) <= 0);
  await fakeShare(page, { clipboard: 'ok' });
  await page.click('#copy');
  await page.waitForFunction(() => document.querySelector('[role=status]').textContent !== '');
  assert.deepEqual(await calls(page), [['clipboard', link]]);
  await page.click('#open');
  await page.waitForURL(`${HOME}app/`);
  assert.deepEqual(without(await stored(page)), EVERYTHING);
  assert.deepEqual(problems, []);
});

test('Ohne JavaScript leitet die alte Adresse trotzdem weiter', async (t) => {
  const { page } = await visitor(t, {});
  const context = await browser.newContext({ javaScriptEnabled: false });
  t.after(() => context.close());
  await context.route('https://**', (route) => {
    const url = route.request().url();
    const root = url.startsWith(OLD) ? [OLD, folder] : [HOME, site];
    const path = url.slice(root[0].length);
    return route.fulfill({ body: readFileSync(new URL(path + (path === '' || path.endsWith('/') ? 'index.html' : ''), root[1])), contentType: types[extname(path) || '.html'] });
  });
  const plain = await context.newPage();
  await plain.goto(`${OLD}karten/`, { waitUntil: 'commit' });
  await plain.waitForURL(`${HOME}karten/`);
  await page.close();
});

test('Nach dem Umzug liegt die Karte des Tages offen', async (t) => {
  const { page } = await visitor(t);
  const today = await page.evaluate(() => new Date().toLocaleDateString('sv'));
  await page.evaluate((date) => localStorage.setItem('katzentarot-album', JSON.stringify([{ date, id: '19-sonne' }])), today);
  await follow(page, '');
  await page.locator('#prompt .today, #reading').locator('visible=true').first().waitFor();
  if (await page.locator('#prompt .today').isVisible()) await page.click('#prompt .today');
  await opened(page);
  assert.equal(await page.locator('#reading h2').innerText(), 'Die Sonne');
});
