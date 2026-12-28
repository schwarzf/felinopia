// Prüft die gebauten Seiten: Links, Kopfdaten, Sitemap.
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';

const HOME = 'https://schwarzf.github.io/katzentarot/';
const site = new URL('../../site/', import.meta.url);
const pages = readdirSync(site, { recursive: true }).map((file) => file.replaceAll('\\', '/')).filter((file) => file.endsWith('index.html')).map((file) => file.slice(0, -'index.html'.length));
const html = Object.fromEntries(pages.map((page) => [page, readFileSync(new URL(`${page}index.html`, site), 'utf8')]));
const language = (page) => (page.startsWith('en/') ? 'en' : 'de');

test('Alle zehn Seiten sind da und stehen in der Sitemap', () => {
  assert.equal(pages.length, 10);
  const listed = [...readFileSync(new URL('sitemap.xml', site), 'utf8').matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1].replace(HOME, ''));
  assert.deepEqual(listed.sort(), [...pages].sort());
});

test('Interne Links und Dateien gibt es', () => {
  for (const page of pages) {
    for (const [, target] of html[page].matchAll(/(?:href|src)="([^"]+)"/g)) {
      if (/^(mailto:|#)/.test(target)) continue;
      const url = new URL(target, HOME + page);
      if (!url.href.startsWith(HOME)) continue;
      const path = url.href.slice(HOME.length).split('#')[0];
      assert.ok(existsSync(new URL(path === '' || path.endsWith('/') ? `${path}index.html` : path, site)), `${page}: ${target}`);
    }
  }
});

test('Jede Seite hat Sprache, Titel, Beschreibung und die richtige Übersetzung', () => {
  for (const page of pages) {
    assert.match(html[page], new RegExp(`<html lang="${language(page)}">`), page);
    assert.match(html[page], /<title>[^<]+<\/title>/, page);
    assert.match(html[page], /<meta name="description" content="[^"]+">/, page);
    const versions = Object.fromEntries([...html[page].matchAll(/<link rel="alternate" hreflang="(de|en)" href="([^"]+)">/g)].map((match) => [match[1], match[2].replace(HOME, '')]));
    assert.equal(versions[language(page)], page);
    const other = versions[language(page) === 'de' ? 'en' : 'de'];
    assert.ok(html[other].includes(`href="${HOME}${page}"`), `${other} verweist nicht zurück auf ${page}`);
  }
});

test('Jede Seite verlinkt Impressum und Datenschutz und ist für Suchmaschinen offen', () => {
  for (const page of pages) {
    const footer = html[page].slice(html[page].indexOf('<footer>'));
    assert.match(footer, language(page) === 'de' ? /impressum\/.*datenschutz\// : /legal-notice\/.*privacy\//, page);
    assert.doesNotMatch(html[page], /noindex/, page);
  }
});

test('Keine Seite lädt Inhalte anderer Anbieter', () => {
  for (const page of pages) {
    assert.doesNotMatch(html[page], /<(?:script|img|iframe)[^>]+src="(?:https?:)?\/\//, page);
    assert.doesNotMatch(html[page], /<link rel="(?:stylesheet|preconnect|preload)"[^>]+href="(?:https?:)?\/\//, page);
  }
});
