// Taros Tagebuch: Vorrat, Erscheinen am Morgen und Aufbau der Seiten. Für die Tests baut check.js alle Einträge, auch künftige.
import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { HOME, LANGS, TAG, pagesIn, read, root, site, translationsOf } from '../site.js';

const DIRS = LANGS.map((lang) => translationsOf(read('taros-tagebuch/index.html'), HOME)[TAG[lang]]);
const days = readdirSync(new URL('data/diary/', root)).sort();
const pages = pagesIn(site).filter((page) => DIRS.some((dir) => page.startsWith(dir) && page !== dir));
const python = (args, now) => execFileSync('python3', args, { cwd: root, encoding: 'utf8', maxBuffer: 1e8, env: { ...process.env, DIARY_NOW: now } }).trim();
const due = (now) => JSON.parse(python(['-c', "import sys,json; sys.path.insert(0,'tools'); import diary; print(json.dumps(diary.due()))"], now));
const dayOf = (page) => /<time datetime="([^"]+)">/.exec(read(`${page}index.html`))[1];

test('Kein Tag fehlt im Vorrat', () => {
  assert.equal(days[0], '2026-12-31');
  days.forEach((day, index) => assert.equal(day, new Date(Date.UTC(2026, 11, 31 + index)).toISOString().slice(0, 10)));
});

test('Ein Eintrag erscheint erst am Morgen seines Tages, der neueste steht vorn', () => {
  assert.deepEqual(due('2026-12-31T05:29'), []);
  assert.deepEqual(due('2026-12-31T05:30'), ['2026-12-31']);
  assert.deepEqual(due('2027-01-02T05:29'), ['2027-01-01', '2026-12-31']);
  assert.deepEqual(due('2027-01-02T05:37'), ['2027-01-02', '2027-01-01', '2026-12-31']);
  assert.equal(due('2030-01-01T00:00').length, days.length);
});

test('Der Morgenlauf veröffentlicht nur, wenn ein fälliger Eintrag noch nicht online ist', () => {
  const file = join(tmpdir(), `diary-${process.pid}.xml`);
  const locations = (day) => pages.filter((page) => dayOf(page) === day).map((page) => `<loc>${HOME}${page}</loc>`);
  writeFileSync(file, locations('2026-12-31').join(''));
  const answer = (now) => python(['tools/diary.py', '--due', file], now);
  assert.equal(answer('2027-01-01T04:37'), 'false');
  assert.equal(answer('2027-01-01T05:37'), 'true');
  // Auch wenn nur eine Sprache fehlt
  writeFileSync(file, locations('2026-12-31').slice(1).join(''));
  assert.equal(answer('2026-12-31T12:00'), 'true');
  writeFileSync(file, read('sitemap.xml'));
  assert.equal(answer('2030-01-01T00:00'), 'false');
  rmSync(file);
});

for (const [index, dir] of DIRS.entries()) { test(`${LANGS[index]}: Jeder Eintrag hat Comic, Text und Karte und steht in der Übersicht`, () => {
  const own = pages.filter((page) => page.startsWith(dir));
  assert.equal(own.length, days.length);
  const overview = read(`${dir}index.html`);
  assert.deepEqual([...overview.matchAll(/<time datetime="([^"]+)">/g)].map(([, day]) => day), days.toReversed());
  const cards = new Set();
  for (const page of own) {
    const html = read(`${page}index.html`);
    assert.ok(overview.includes(`/${page}"`), page);
    const images = [...html.matchAll(/<figure><img src="([^"]+)" alt="([^"]+)"[^>]*><figcaption>([^<]+)</g)];
    assert.ok([2, 4].includes(images.length), page);
    for (const [, src, alt] of images) {
      assert.ok(alt.length > 30, `${page}: ${alt}`);
      const svg = read(new URL(src, `http://x/${page}`).pathname.slice(1));
      assert.ok(svg.startsWith('<svg') && svg.length < 80_000 && !/<text|NaN|https?:(?!\/\/www\.w3\.org)/.test(svg), src);
    }
    // Der Comic steht zwischen dem Text, nicht davor oder dahinter.
    const article = html.slice(html.indexOf('</h1>') + 5, html.indexOf('class="drawn"'));
    assert.match(article, /^\s*<p>/, page);
    assert.ok(article.split('<div class="comic">').length > 2, page);
    const words = article.replace(/<figure>.*?<\/figure>/gs, ' ').replace(/<[^<>]+>/g, ' ').trim().split(/\s+/).length;
    assert.ok(words >= 150 && words <= 340, `${page}: ${words} Wörter`);
    cards.add(/class="drawn"><a href="([^"]+)"/.exec(html)[1]);
    const linked = JSON.parse(/<script type="application\/ld\+json">(.*?)<\/script>/.exec(html)[1]);
    assert.deepEqual([linked['@type'], linked.datePublished, linked.url], ['BlogPosting', dayOf(page), HOME + page]);
  }
  assert.equal(cards.size, days.length, 'jede Karte nur einmal');
}); }

test('Jede Startseite zeigt den neuesten Eintrag in ihrer Sprache', () => {
  for (const [index, dir] of DIRS.entries()) {
    const home = LANGS[index] === 'de' ? '' : `${LANGS[index]}/`;
    const [, target] = /class="diary-new">.*?<a href="([^"]+)">/s.exec(read(`${home}index.html`));
    const page = new URL(target, HOME + home).href.slice(HOME.length);
    assert.ok(page.startsWith(dir), page);
    assert.equal(dayOf(page), days.at(-1));
  }
});

test('Der erste Tag im Monat und die Reihenfolge des Datums passen zur Sprache', () => {
  const dates = pages.filter((page) => dayOf(page) === '2027-01-01').map((page) => /<time[^>]*>([^<]+)</.exec(read(`${page}index.html`))[1]);
  assert.deepEqual(dates.sort(), ['Freitag, 1. Januar 2027', 'Friday, 1 January 2027', 'sexta-feira, 1º de janeiro de 2027', 'vendredi 1er janvier 2027', 'venerdì 1º gennaio 2027', 'viernes, 1 de enero de 2027']);
});

test('Zu jedem Eintrag gibt es ein aktuelles Vorschaubild', () => {
  // Nach Änderungen an Titel oder letztem Bild: npm run previews
  const made = JSON.parse(readFileSync(new URL('data/previews.json', root), 'utf8'));
  const wanted = JSON.parse(python(['tools/diary.py', '--previews']));
  assert.equal(Object.keys(wanted).length, LANGS.length * days.length);
  for (const entry of Object.keys(wanted)) {
    const [lang, day] = entry.split('/');
    assert.equal(made[`diary/${entry}`], createHash('sha256').update(wanted[entry].panel + wanted[entry].title).digest('hex').slice(0, 12), entry);
    assert.equal(readFileSync(new URL(`data/diary/${day}/preview-${lang}.jpg`, root)).readUInt16BE(0), 0xffd8, entry);
  }
});
