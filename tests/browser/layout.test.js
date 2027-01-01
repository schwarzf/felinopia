// Alle Seiten in allen Sprachen: nichts ragt über den Rand, alles ist barrierefrei, das Menü passt in eine Zeile.
import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { MINKA, axeClean, home, open, openAt, opened, overflow, pagesOf } from './helpers.js';
import { LANGS, dataOf, homeOf } from '../site.js';

const WIDTHS = [320, 360, 390, 820, 1280];
const ROWS = [['header .brand, header summary, header button', 3], ['header .menu a', 5]];

// Misst eine geladene Seite in jeder Breite. Auf dem schmalsten Handy und am Computer kommt die Barrierefreiheit dazu, dort hell und dunkel.
const SCHEMES = { 320: ['light'], 1280: ['light', 'dark'] };
async function inspect(page, name) {
  for (const width of WIDTHS) {
    await page.setViewportSize({ width, height: 800 });
    const where = `${name || 'Startseite'} bei ${width} px`;
    assert.ok(await overflow(page) <= 0, where);
    for (const [row, count] of ROWS) {
      const tiles = await page.locator(row).evaluateAll((items) => items.map((one) => {
        const box = one.getBoundingClientRect();
        return { ...box.toJSON(), isFree: one.contains(document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2)), fits: one.scrollWidth <= one.clientWidth };
      }));
      assert.equal(tiles.length, count, where);
      assert.equal(new Set(tiles.map(({ y, height }) => Math.round(y + height / 2))).size, 1, `${where}: ${row} in einer Zeile`);
      assert.ok(tiles.every(({ height, width: wide, left, right, isFree, fits }) => isFree && fits && height >= 44 && wide >= 24 && Math.round(left) >= 0 && Math.round(right) <= width), `${where}: ${JSON.stringify(tiles)}`);
      if (count === 5) assert.equal(Math.round(tiles[0].bottom) === 800, width < 960, `${where}: auf Handy und Tablet steht das Menü am unteren Rand`);
    }
    for (const colorScheme of SCHEMES[width] ?? []) {
      await page.emulateMedia({ colorScheme });
      await axeClean(page, `${where}, ${colorScheme}`);
    }
  }
}

describe('Aufbau der Seiten', { concurrency: 3 }, () => {
  for (const lang of LANGS) {
    test(`Alle Seiten passen auf jedes Gerät und sind barrierefrei: ${lang}`, async (t) => {
      const paths = pagesOf(lang);
      assert.ok(paths.length >= 16);
      const { page, problems } = await open(t, paths[0]);
      for (const path of paths) {
        await page.goto(home + path);
        await inspect(page, path);
      }
      const longest = dataOf(lang).DECK.toSorted((a, b) => b.texts[0].length - a.texts[0].length)[0];
      for (const hash of ['19-sonne', `19-sonne${MINKA}`, `${longest.id}&cat=black.bib.green&name=${'W'.repeat(16)}`]) {
        await page.goto('about:blank'); // sonst wechselt nur die Stelle auf der Seite
        await page.goto(`${home}${homeOf(lang)}#${hash}`);
        await opened(page);
        await inspect(page, `#${hash}`);
      }
      assert.deepEqual(problems, []);
    });

    test(`Das Menü führt überall hin und markiert den Bereich: ${lang}`, async (t) => {
      const { page, problems } = await open(t, homeOf(lang), { viewport: { width: 390, height: 800 } });
      const names = await page.locator('.menu a').allInnerTexts();
      for (const i of [1, 2, 3, 4, 0]) {
        await page.locator('.menu a').nth(i).click();
        await page.waitForFunction((name) => document.querySelector('.menu [aria-current]')?.innerText === name, names[i]);
        await page.waitForLoadState(); // Firefox meldet Fehler, wenn der nächste Klick die Skripte beim Laden abbricht.
      }
      const look = (selector) => page.locator(selector).first().evaluate((link) => { const { color, fontWeight, borderBottomColor, backgroundColor } = getComputedStyle(link); return [color, fontWeight, borderBottomColor, backgroundColor].join(); });
      assert.notEqual(await look('.menu [aria-current]'), await look('.menu a:not([aria-current])'), 'der aktive Link sieht anders aus');
      assert.deepEqual(problems, []);
    });
  }
});

test('Das Menü am unteren Rand verdeckt das Ende der Seite nicht', async (t) => {
  for (const path of ['', 'karten/die-sonne/', 'meine-katze/', 'datenschutz/']) {
    const { page } = await open(t, path, { viewport: { width: 390, height: 800 } });
    await page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight));
    const [last, menu] = await page.evaluate(() => [[...document.querySelectorAll('footer a')].at(-1).getBoundingClientRect().bottom, document.querySelector('.menu').getBoundingClientRect().top]);
    assert.ok(last <= menu, `${path}: ${last} über ${menu}`);
  }
});

test('Beim Laden rutschen die Karten nicht weg', async (t) => {
  // Ein Tag ohne Anlass und ohne Hinweis auf die Jahreskarte
  for (const [path, below] of [['', '.sound'], ['drei-karten/', '.own'], ['jahreskarte/', '.sound']]) {
    const { page } = await openAt(t, '2027-03-03T08:00:00+01:00', '', { viewport: { width: 1280, height: 900 } });
    const tops = () => page.evaluate((selector) => ['.pick', selector].map((one) => Math.round(document.querySelector(one).getBoundingClientRect().top)), below);
    await page.route('**/assets/*.js*', (route) => route.abort());
    await page.goto(home + path);
    await page.evaluate(() => document.fonts.ready);
    const before = await tops();
    await page.unroute('**/assets/*.js*');
    await page.goto(home + path);
    await page.evaluate(() => document.fonts.ready);
    assert.deepEqual(await tops(), before, path);
  }
});
