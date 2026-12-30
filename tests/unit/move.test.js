// Weiterleitungen für die alte Adresse
import test, { after } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { HOME, TAG, languageOf, pagesIn, site } from '../site.js';
import { buildOldSite } from '../old-site.js';

const { folder, remove } = buildOldSite();
after(remove);

test('Zu jeder Seite gibt es unter der alten Adresse eine Weiterleitung auf dieselbe Seite', () => {
  const pages = pagesIn(folder).sort();
  assert.deepEqual(pages, pagesIn(site).sort());
  for (const page of pages) {
    const html = readFileSync(new URL(`${page}index.html`, folder), 'utf8');
    assert.ok(html.includes(`<link rel="canonical" href="${HOME}${page}">`), page);
    assert.ok(html.includes(`<noscript><meta http-equiv="refresh" content="0; url=${HOME}${page}"></noscript>`), page);
    assert.ok(html.includes(`<meta property="og:url" content="${HOME}${page}">`), `${page}: Vorschau`);
    assert.ok(html.startsWith(`<!doctype html>\n<html lang="${TAG[languageOf(page)]}">`), page);
  }
});
