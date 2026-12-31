// Taros Tagebuch: Vorrat, Erscheinen am Morgen und Aufbau der Seiten. Für die Tests baut check.js alle Einträge, auch künftige.
import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { HOME, pagesIn, read, root, site } from '../site.js';

const DIR = 'taros-tagebuch/';
const days = readdirSync(new URL('data/diary/', root)).filter((file) => file.endsWith('.md')).map((file) => file.slice(0, -3)).sort();
const pages = pagesIn(site).filter((page) => page.startsWith(DIR) && page !== DIR);
const python = (args, now) => execFileSync('python3', args, { cwd: root, encoding: 'utf8', maxBuffer: 1e8, env: { ...process.env, DIARY_NOW: now } }).trim();
const due = (now) => JSON.parse(python(['-c', "import sys,json; sys.path.insert(0,'tools'); import diary; print(json.dumps([e['day'] for e in diary.due()]))"], now));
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
  const first = pages.find((page) => dayOf(page) === '2026-12-31');
  writeFileSync(file, `<loc>${HOME}${first}</loc>`);
  const answer = (now) => python(['tools/diary.py', '--due', file], now);
  assert.equal(answer('2027-01-01T04:37'), 'false');
  assert.equal(answer('2027-01-01T05:37'), 'true');
  writeFileSync(file, read('sitemap.xml'));
  assert.equal(answer('2030-01-01T00:00'), 'false');
  rmSync(file);
});

test('Jeder Eintrag hat Comic, Text und Karte und steht in der Übersicht', () => {
  assert.equal(pages.length, days.length);
  const overview = read(`${DIR}index.html`);
  assert.deepEqual([...overview.matchAll(/<time datetime="([^"]+)">/g)].map(([, day]) => day), days.toReversed());
  const cards = new Set();
  for (const page of pages) {
    const html = read(`${page}index.html`);
    assert.ok(overview.includes(`href="${page.slice(DIR.length)}"`), page);
    const images = [...html.matchAll(/<figure><img src="([^"]+)" alt="([^"]+)"[^>]*><figcaption>([^<]+)</g)];
    assert.ok([2, 4].includes(images.length), page);
    for (const [, src, alt] of images) {
      assert.ok(alt.length > 30, `${page}: ${alt}`);
      const svg = read(new URL(src, `http://x/${page}`).pathname.slice(1));
      assert.ok(svg.startsWith('<svg') && svg.length < 80_000 && !/<text|NaN|https?:(?!\/\/www\.w3\.org)/.test(svg), src);
    }
    const words = html.slice(html.indexOf('</ol>'), html.indexOf('class="drawn"')).replace(/<[^<>]+>/g, ' ').trim().split(/\s+/).length;
    assert.ok(words >= 150 && words <= 320, `${page}: ${words} Wörter`);
    cards.add(/class="drawn"><a href="([^"]+)"/.exec(html)[1]);
    const linked = JSON.parse(/<script type="application\/ld\+json">(.*?)<\/script>/.exec(html)[1]);
    assert.deepEqual([linked['@type'], linked.datePublished, linked.url], ['BlogPosting', dayOf(page), HOME + page]);
  }
  assert.equal(cards.size, days.length, 'jede Karte nur einmal');
});

test('Die deutsche Startseite zeigt den neuesten Eintrag, die anderen Sprachen kein Tagebuch', () => {
  const newest = pages.find((page) => dayOf(page) === days.at(-1));
  assert.ok(read('index.html').includes(`<a href="${newest}">Eintrag lesen</a>`));
  assert.doesNotMatch(read('en/index.html'), /taros-tagebuch/);
});

test('Zu jedem Eintrag gibt es ein aktuelles Vorschaubild', () => {
  // Nach Änderungen an Titel oder letztem Bild: npm run previews
  const made = JSON.parse(readFileSync(new URL('data/previews.json', root), 'utf8'));
  const wanted = JSON.parse(python(['tools/diary.py', '--previews']));
  for (const day of days) {
    assert.equal(made[`diary/${day}`], createHash('sha256').update(wanted[day].panel + wanted[day].title).digest('hex').slice(0, 12), day);
    assert.equal(readFileSync(new URL(`data/diary/previews/${day}.jpg`, root)).readUInt16BE(0), 0xffd8, day);
  }
});
