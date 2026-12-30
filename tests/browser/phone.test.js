// Handyansicht aller Seiten in allen Sprachen.
import test from 'node:test';
import assert from 'node:assert/strict';
import { home, open, opened, overflow, pagesOf } from './helpers.js';
import { LANGS, homeOf } from '../languages.js';

for (const lang of LANGS) {
  test(`Handyansicht: nichts ragt über den Rand (${lang})`, async (t) => {
    for (const width of [320, 390]) {
      const viewport = { width, height: 740 };
      const { page } = await open(t, homeOf(lang), { viewport });
      for (const path of pagesOf(lang)) {
        await page.goto(home + path);
        assert.ok(await overflow(page) <= 0, `${path || 'Startseite'} bei ${width} px`);
      }
      for (const card of ['#10-rad', `#02-hohepriesterin&cat=black.bib.green&name=${'W'.repeat(16)}`]) {
        const drawn = await open(t, homeOf(lang) + card, { viewport });
        await opened(drawn.page);
        assert.ok(await overflow(drawn.page) <= 0, `${card} bei ${width} px`);
      }
    }
  });
}
