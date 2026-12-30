// Barrierefreiheit aller Seiten in allen Sprachen, hell und dunkel.
import test from 'node:test';
import assert from 'node:assert/strict';
import { MINKA, axeClean, home, open, opened, pagesOf } from './helpers.js';
import { LANGS, homeOf } from '../languages.js';

for (const lang of LANGS) {
  for (const colorScheme of ['light', 'dark']) {
    test(`Barrierefreiheit aller Seiten (${lang}, ${colorScheme})`, async (t) => {
      const paths = pagesOf(lang);
      assert.ok(paths.length >= 16);
      const { page, problems } = await open(t, paths[0], { colorScheme });
      for (const path of paths) {
        await page.goto(home + path);
        await axeClean(page, path);
      }
      assert.deepEqual(problems, []);
      for (const cat of ['', MINKA]) {
        const drawn = await open(t, `${homeOf(lang)}#19-sonne${cat}`, { colorScheme });
        await opened(drawn.page);
        await axeClean(drawn.page, `gezogene Karte${cat}`);
        assert.deepEqual(drawn.problems, []);
      }
    });
  }
}
