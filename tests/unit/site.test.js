// Prüft die gebauten Seiten: Links, Kopfdaten, Sitemap.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import vm from 'node:vm';

const HOME = 'https://schwarzf.github.io/katzentarot/';
const site = new URL('../../site/', import.meta.url);
const pages = readdirSync(site, { recursive: true }).map((file) => file.replaceAll('\\', '/')).filter((file) => file.endsWith('index.html')).map((file) => file.slice(0, -'index.html'.length));
const html = Object.fromEntries(pages.map((page) => [page, readFileSync(new URL(`${page}index.html`, site), 'utf8')]));
const code = Object.fromEntries(readdirSync(new URL('assets/', site)).filter((file) => file.endsWith('.js')).map((file) => [file, readFileSync(new URL(`assets/${file}`, site), 'utf8')]));
const language = (page) => (page.startsWith('en/') ? 'en' : 'de');

test('Alle Seiten sind da und stehen in der Sitemap', () => {
  assert.equal(pages.length, 28 + 2 * 78);
  const listed = [...readFileSync(new URL('sitemap.xml', site), 'utf8').matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1].replace(HOME, ''));
  assert.deepEqual(listed.sort(), [...pages].sort());
});

test('Interne Links und Dateien gibt es', () => {
  for (const page of pages) {
    for (const [, target] of html[page].matchAll(/(?:href|src)="([^"]+)"/g)) {
      if (/^(mailto:|#)/.test(target)) continue;
      const url = new URL(target, HOME + page);
      if (!url.href.startsWith(HOME)) continue;
      const path = url.href.slice(HOME.length).split(/[?#]/)[0];
      assert.ok(existsSync(new URL(path === '' || path.endsWith('/') ? `${path}index.html` : path, site)), `${page}: ${target}`);
    }
  }
});

// GitHub Pages lässt Browser Dateien zehn Minuten lang behalten. Ohne Stempel trifft eine neue Seite auf altes Programm.
test('Alle Seiten laden Programm und Gestaltung mit dem Stempel des aktuellen Inhalts', () => {
  const files = [
    ...readdirSync(new URL('assets/', site)).filter((file) => /\.(css|js|json)$/.test(file)).map((file) => `assets/${file}`),
    ...readdirSync(new URL('assets/meows/', site)).map((file) => `assets/meows/${file}`),
    ...readdirSync(new URL('cards/own/', site)).map((file) => `cards/own/${file}`),
  ].sort();
  const hash = createHash('sha256');
  for (const file of files) hash.update(readFileSync(new URL(file, site)));
  const version = hash.digest('hex').slice(0, 10);
  for (const page of pages) {
    const assets = [...html[page].matchAll(/(?:href|src)="([^"]+\.(?:css|js)[^"]*)"/g)].map((match) => match[1]);
    assert.ok(assets.length >= 2, page);
    for (const asset of assets) assert.ok(asset.endsWith(`?v=${version}`), `${page}: ${asset}`);
    assert.ok(html[page].includes(`data-version="${version}"`), `${page}: data-version`);
  }
});

// Die Skripte bauen aufeinander auf. Fehlt eines oder kommt es zu spät, bleibt die Seite stehen.
test('Jede Seite lädt ihre Skripte vollständig und in der richtigen Reihenfolge', () => {
  const offers = { DECK: 'deck.js', OwnCat: 'cat.js', Days: 'days.js', Notes: 'notes.js', Backup: 'backup.js', Meow: 'sound.js', Rewards: 'rewards.js', Occasions: 'occasions.js', Years: 'years.js', Match: 'match.js', Chooser: 'chooser.js', Page: 'page.js', Picture: 'picture.js', Sharing: 'share.js', Draw: 'draw.js' };
  const used = new Set();
  for (const page of pages) {
    const scripts = [...html[page].matchAll(/<script src="[^"]*assets\/([\w-]+\.js)/g)].map((match) => match[1]);
    assert.ok(scripts.includes('page.js'), page);
    assert.equal(new Set(scripts).size, scripts.length, `${page}: doppelt`);
    scripts.forEach((script, index) => {
      used.add(script);
      // page.js braucht die eigene Katze nur auf Seiten mit dem Feld dafür.
      const needs = Object.entries(offers).filter(([name, file]) => file !== script && new RegExp(`window\\.${name}\\b`).test(code[script])
        && !(script === 'page.js' && name === 'OwnCat' && !html[page].includes('class="own"')));
      for (const [, file] of needs) assert.ok(scripts.slice(0, index).includes(file), `${page}: ${script} braucht ${file}`);
    });
  }
  assert.deepEqual([...used].sort(), Object.keys(code).sort(), 'jedes Skript wird gebraucht');
});

test('Alle Texte im Programm gibt es in beiden Sprachen, mit denselben Platzhaltern', () => {
  let checked = 0;
  for (const [file, text] of Object.entries(code)) {
    const [, labels] = /const LABELS = (\{.*?\n {2}\})\[lang\];/s.exec(text) ?? [];
    if (!labels) continue;
    const { de, en } = vm.runInNewContext(`(${labels})`);
    assert.deepEqual(Object.keys(de), Object.keys(en), file);
    // Auch Listen und Gruppen von Texten
    const texts = (label) => (typeof label === 'string' ? [label] : Object.values(label).flatMap(texts));
    const marks = (label) => texts(label).map((one) => (one.match(/\{\w+\}/g) ?? []).sort().join());
    for (const key of Object.keys(de)) {
      assert.deepEqual(marks(de[key]), marks(en[key]), `${file}: ${key}`);
      assert.match(text, new RegExp(`LABELS\\.${key}\\b`), `${file}: ${key} wird nicht gebraucht`);
      checked += 1;
    }
  }
  assert.ok(checked > 30, `${checked} Texte geprüft`);
});

test('Keine Seite beschreibt das Bild in Worten', () => {
  for (const page of pages) assert.doesNotMatch(html[page], /Im Bild|In the picture/, page);
});

test('Startseite und Legungen verweisen aufeinander', () => {
  for (const group of [['', 'drei-karten/', 'du-und-deine-katze/'], ['en/', 'en/three-cards/', 'en/you-and-your-cat/']]) {
    for (const page of group) {
      const [modes] = /<nav class="modes".*?<\/nav>/s.exec(html[page]);
      const links = [...modes.matchAll(/<a href="([^"]+)"( aria-current="page")?>/g)].map(([, target, current]) => [new URL(target, HOME + page).href.slice(HOME.length), Boolean(current)]);
      assert.deepEqual(links, group.map((target) => [target, target === page]), page);
    }
  }
});

test('Die Legung für Mensch und Katze verweist bei Krankheit an die Tierarztpraxis', () => {
  assert.ok(html['du-und-deine-katze/'].includes('Tierarztpraxis'));
  assert.match(html['en/you-and-your-cat/'], /\bvet\b/);
});

test('Startseite und alle Seiten zum Ziehen verweisen auf die weiteren Seiten, nur nicht auf sich selbst', () => {
  const drawing = pages.filter((page) => html[page].includes('class="others"'));
  assert.ok(['', 'drei-karten/', 'keltisches-kreuz/', 'zwei-katzen/', 'jahreskarte/', 'en/', 'en/celtic-cross/', 'en/two-cats/'].every((page) => drawing.includes(page)));
  for (const page of drawing) {
    const [list] = /<section class="others">.*?<\/section>/s.exec(html[page]);
    const targets = [...list.matchAll(/href="([^"]+)"/g)].map(([, target]) => new URL(target, HOME + page).href.slice(HOME.length));
    assert.ok(targets.length >= 2 && !targets.includes(page), page);
    assert.ok(targets.every((target) => pages.includes(target) && language(target) === language(page)), page);
  }
});

test('Die Datenschutzerklärung nennt jeden Eintrag im Browserspeicher', () => {
  for (const page of ['datenschutz/', 'en/privacy/']) for (const key of ['cat', 'cat-2', 'theme', 'sound', 'katzentarot-album', 'katzentarot-notizen', 'katzentarot-rueckseite', 'katzentarot-jahreskarten']) assert.match(html[page], new RegExp(`[„“]${key}[“”]`), `${page}: ${key}`);
});

test('Die Datenschutzerklärung nennt die Plattformen zum Teilen', () => {
  for (const page of ['datenschutz/', 'en/privacy/']) for (const name of ['WhatsApp', 'Facebook', 'Pinterest']) assert.ok(html[page].includes(name), `${page}: ${name}`);
});

test('Die Datenschutzerklärung nennt alles, was von der eigenen Katze gespeichert wird', () => {
  for (const word of ['Fell', 'Muster', 'Felllänge', 'Alter', 'Augenfarbe', 'Halstuch', 'Hut', 'Namen']) assert.ok(html['datenschutz/'].includes(word), word);
  for (const word of ['coat', 'pattern', 'coat length', 'age', 'eye colour', 'scarf', 'hat', 'name']) assert.ok(html['en/privacy/'].includes(word), word);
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

test('Jede Seite hat einen eigenen Titel und eine eigene Beschreibung', () => {
  for (const pattern of [/<title>([^<]+)</, /<meta name="description" content="([^"]+)"/]) {
    assert.equal(new Set(pages.map((page) => html[page].match(pattern)[1])).size, pages.length);
  }
});

test('Die Übersicht führt zu jeder Kartenseite', () => {
  for (const [overview, count] of [['karten/', 78], ['en/cards/', 78]]) {
    const cardPages = pages.filter((page) => page.startsWith(overview) && page !== overview);
    assert.equal(cardPages.length, count);
    for (const page of cardPages) {
      assert.match(page.slice(overview.length), /^[a-z-]+\/$/);
      assert.ok(html[overview].includes(`<a href="${page.slice(overview.length)}">`), page);
      assert.equal(html[page].match(/<h1>/g).length, 1, page);
    }
  }
});

test('Jede Seite zeigt dasselbe Menü und markiert den passenden Bereich', () => {
  const sections = { de: ['', 'album/', 'karten/'], en: ['en/', 'en/album/', 'en/cards/'] };
  const areaOf = (page) => {
    const [draw, album, cards] = sections[language(page)];
    if (page === album) return album;
    if (page.startsWith(cards)) return cards;
    return html[page].includes('class="modes"') || /jahreskarte|year-card|quiz/.test(page) ? draw : null;
  };
  for (const page of pages) {
    const [menu] = /<nav class="menu".*?<\/nav>/s.exec(html[page]) ?? assert.fail(`${page}: kein Menü`);
    const links = [...menu.matchAll(/<a href="([^"]+)"(?: aria-current="(page|true)")?>/g)].map(([, target, current]) => [new URL(target, HOME + page).href.slice(HOME.length), current]);
    assert.deepEqual(links.map(([target]) => target), sections[language(page)], page);
    const area = areaOf(page);
    for (const [target, current] of links) assert.equal(current, target === area ? (page === target ? 'page' : 'true') : undefined, `${page}: ${target}`);
  }
});

test('Ohne JavaScript bleibt das Album leer', () => {
  for (const page of ['album/', 'en/album/']) {
    assert.equal(html[page].match(/<li data-id="[^"]+" hidden>/g).length, 78, page);
    assert.equal(html[page].match(/<li data-id/g).length, 78, page);
  }
});

// Vorschau in sozialen Medien und Messengern
test('Jede Seite hat Titel, Text und Bild für die Vorschau eines Links', () => {
  for (const page of pages) {
    const tag = (name) => new RegExp(`<meta (?:property|name)="${name}" content="([^"]+)">`).exec(html[page])?.[1];
    assert.equal(tag('og:url'), HOME + page, page);
    assert.equal(tag('og:locale'), language(page) === 'de' ? 'de_DE' : 'en_GB', page);
    assert.equal(tag('og:description'), html[page].match(/<meta name="description" content="([^"]+)"/)[1], page);
    assert.equal(tag('twitter:card'), 'summary_large_image', page);
    const title = html[page].match(/<title>([^<]+)</)[1];
    assert.ok(tag('og:title') && title.includes(tag('og:title')), page);
    const card = /<article class="reading" data-card="([^"]+)"/.exec(html[page])?.[1];
    assert.equal(tag('og:image'), `${HOME}assets/previews/${language(page)}/${card ?? 'katzentarot'}.jpg`, page);
  }
});

test('Die Vorschaubilder gehören zum aktuellen Stand der Karten', () => {
  // Nach Änderungen an Bild, Name oder Spruch: node tools/previews.js
  const made = JSON.parse(readFileSync(new URL('../../data/previews.json', import.meta.url), 'utf8'));
  const { DECK } = vm.runInNewContext(`const window = {}; ${code['deck.js']}; window`);
  for (const lang of ['de', 'en']) {
    for (const { id, [lang]: [name, quote] } of DECK) {
      const hash = createHash('sha256').update(readFileSync(new URL(`cards/${lang}/${id}.svg`, site))).update(name + quote).digest('hex').slice(0, 12);
      assert.equal(made[`${lang}/${id}`], hash, `${lang}/${id}`);
      const jpg = readFileSync(new URL(`assets/previews/${lang}/${id}.jpg`, site));
      assert.equal(jpg.readUInt16BE(0), 0xffd8, id);
      assert.ok(jpg.length > 15_000 && jpg.length < 200_000, `${lang}/${id}: ${jpg.length}`);
    }
    assert.ok(existsSync(new URL(`assets/previews/${lang}/katzentarot.jpg`, site)));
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
