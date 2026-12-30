// Weiterleitungen für die alte Adresse
import test, { after } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { HOME, TAG, languageOf } from '../languages.js';
import { buildOldSite } from '../old-site.js';

const site = new URL('../../site/', import.meta.url);
const pagesIn = (folder) => readdirSync(folder, { recursive: true }).map((file) => file.replaceAll('\\', '/')).filter((file) => file.endsWith('index.html')).map((file) => file.slice(0, -'index.html'.length)).sort();
const { folder, remove } = buildOldSite();
after(remove);

test('Zu jeder Seite gibt es unter der alten Adresse eine Weiterleitung auf dieselbe Seite', () => {
  const pages = pagesIn(folder);
  assert.deepEqual(pages, pagesIn(site));
  for (const page of pages) {
    const html = readFileSync(new URL(`${page}index.html`, folder), 'utf8');
    assert.ok(html.includes(`<link rel="canonical" href="${HOME}${page}">`), page);
    assert.ok(html.includes(`<noscript><meta http-equiv="refresh" content="0; url=${HOME}${page}"></noscript>`), page);
    assert.ok(html.includes(`<meta property="og:url" content="${HOME}${page}">`), `${page}: Vorschau`);
    assert.ok(html.startsWith(`<!doctype html>\n<html lang="${TAG[languageOf(page)]}">`), page);
    const [, script] = /<script src="([^"]+)"><\/script>/.exec(html);
    assert.ok(existsSync(new URL(script, new URL(page || './', folder))), page);
  }
});

test('Unbekannte alte Adressen leitet die Fehlerseite weiter', () => {
  const html = readFileSync(new URL('404.html', folder), 'utf8');
  assert.ok(html.includes('src="/katzentarot/umzug.js"'));
});

test('Der Umzug kennt jeden Eintrag, den das Programm speichert', () => {
  const script = readFileSync(new URL('umzug.js', folder), 'utf8');
  for (const key of ['cat', 'cat-2', 'theme', 'sound', 'katzentarot-album', 'katzentarot-notizen', 'katzentarot-rueckseite', 'katzentarot-jahreskarten']) assert.ok(script.includes(`'${key}'`), key);
});
