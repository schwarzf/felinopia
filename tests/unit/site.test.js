// Prüft die gebauten Seiten: Links, Kopfdaten, Sitemap.
import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { HOME, LANGS, TAG, dataOf, languageOf as language, pagesIn, read, root, site, translationsOf } from '../site.js';

const KOFI = JSON.parse(readFileSync(new URL('data/operator.json', root), 'utf8')).kofi;
const pages = pagesIn(site);
const html = Object.fromEntries(pages.map((page) => [page, read(`${page}index.html`)]));
const code = Object.fromEntries(readdirSync(new URL('assets/', site)).filter((file) => file.endsWith('.js')).map((file) => [file, read(`assets/${file}`)]));
// Dieselbe Seite in einer anderen Sprache
const inLanguage = (page, lang) => translationsOf(html[page], HOME)[TAG[lang]];
// Taros Tagebuch gibt es nur auf Deutsch, siehe diary.test.js.
const DIARY = 'taros-tagebuch/';
const isDiary = (page) => page.startsWith(DIARY);
const everywhere = (page) => LANGS.map((lang) => inLanguage(page, lang));

test('Alle Seiten sind da und stehen in der Sitemap', () => {
  assert.equal(pages.filter((page) => !isDiary(page)).length, LANGS.length * (14 + 78));
  const listed = [...read('sitemap.xml').matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1].replace(HOME, ''));
  assert.deepEqual(listed.sort(), [...pages].sort());
});

test('Die Sitemap nennt für jede Seite, wann sich ihr Inhalt geändert hat', () => {
  const entries = [...read('sitemap.xml').matchAll(/<url>(.*?)<\/url>/g)].map(([, entry]) => entry);
  const tomorrow = new Date(Date.now() + 86400000).toISOString().slice(0, 10);
  assert.equal(entries.length, pages.length);
  for (const entry of entries) {
    const [, day] = /<lastmod>(\d{4}-\d\d-\d\d)(?:T\d\d:\d\d:\d\d\+00:00)?<\/lastmod>/.exec(entry) ?? [];
    assert.ok(day >= '2026-12-30' && day <= tomorrow, entry);
  }
});

test('Nur geänderte Seiten bekommen in der Sitemap ein neues Datum', () => {
  const mark = read('sitemap.xml').match(/<loc>https:\/\/felinopia\.com\/<\/loc>.*<!--(\w+)-->/)[1];
  const entry = (path, day, note) => `<url><loc>${HOME}${path}</loc><lastmod>${day}</lastmod></url>${note}`;
  // Unverändert, inhaltlich geändert, aus einer Sitemap ohne Prüfzahlen, und eine Seite, die dort noch fehlt
  const published = [entry('', '2026-12-30', `<!--${mark}-->`), entry('album/', '2026-12-30', '<!--0123456789ab-->'), entry('karten/', '2026-12-31', '')].join('\n');
  const script = "import sys; sys.path.insert(0,'tools'); import finish; from pathlib import Path; finish.sitemap(sys.stdin.read(),Path(sys.argv[1]))";
  const target = join(tmpdir(), `sitemap-${process.pid}.xml`);
  execFileSync('python3', ['-c', script, target], { cwd: root, input: published });
  const days = Object.fromEntries([...readFileSync(target, 'utf8').matchAll(/<loc>([^<]+)<\/loc><lastmod>([^<]+)</g)].map(([, url, day]) => [url.replace(HOME, ''), day]));
  rmSync(target);
  assert.deepEqual([days[''], days['karten/']], ['2026-12-30', '2026-12-31']);
  // Mit Uhrzeit, damit auch die zweite Änderung eines Tages gemeldet wird
  for (const page of ['album/', 'quiz/']) assert.ok(days[page].includes('T') && Math.abs(Date.now() - Date.parse(days[page])) < 60_000, page);
});

test('Jede Seite nennt ihre eigene Adresse als die richtige', () => {
  for (const page of pages) assert.deepEqual([...html[page].matchAll(/<link rel="canonical" href="([^"]*)">/g)].map(([, url]) => url), [HOME + page], page);
});

test('Suchmaschinen erfahren den Namen der Website und den Weg zu jeder Karte', () => {
  const linked = (page) => [...html[page].matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/g)].map(([, json]) => JSON.parse(json));
  const [name] = linked('');
  assert.deepEqual([name['@type'], name.name, name.url], ['WebSite', 'Katzentarot', HOME]);
  for (const overview of everywhere('karten/')) {for (const page of pages.filter((one) => one.startsWith(overview) && one !== overview)) {
    const [trail] = linked(page);
    assert.equal(trail['@type'], 'BreadcrumbList', page);
    assert.deepEqual(trail.itemListElement.map(({ item }) => item), [HOME + inLanguage('', language(page)), HOME + overview, HOME + page]);
    assert.ok(html[page].includes(`<h1>${trail.itemListElement[2].name}</h1>`), page);
  }}
});

test('Der Nachweis für IndexNow liegt auf der Website', () => {
  const [, key] = /^KEY='([0-9a-f]{32})'/m.exec(read('../tools/indexnow.py'));
  assert.equal(read(`${key}.txt`), key);
});

test('Suchmaschinen dürfen alles lesen und finden die Sitemap', () => {
  assert.equal(read('robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${HOME}sitemap.xml\n`);
});

test('Nirgends steht noch die alte Adresse', () => {
  const files = readdirSync(site, { recursive: true }).map((file) => file.replaceAll('\\', '/')).filter((file) => /\.(html|js|xml|webmanifest|txt)$/.test(file));
  assert.deepEqual(files.filter((file) => readFileSync(new URL(file, site), 'utf8').includes('schwarzf.github.io')), []);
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
  const offers = { DECK: 'deck.js', LABELS: 'labels.js', OwnCat: 'cat.js', Days: 'days.js', Notes: 'notes.js', Backup: 'backup.js', Meow: 'sound.js', Rewards: 'rewards.js', Occasions: 'occasions.js', Years: 'years.js', Match: 'match.js', Chooser: 'chooser.js', Page: 'page.js', Picture: 'picture.js', Sharing: 'share.js', Draw: 'draw.js' };
  const used = new Set();
  for (const page of pages) {
    const scripts = [...html[page].matchAll(/<script src="[^"]*assets\/([\w-]+\.js)/g)].map((match) => {
      const [, name, lang] = /^(deck|labels)-(\w+)\.js$/.exec(match[1]) ?? [];
      if (name) assert.equal(lang, language(page), `${page}: Texte der falschen Sprache`);
      return name ? `${name}.js` : match[1];
    });
    assert.ok(scripts.includes('page.js'), page);
    assert.equal(new Set(scripts).size, scripts.length, `${page}: doppelt`);
    scripts.forEach((script, index) => {
      used.add(script);
      // page.js braucht die eigene Katze nur auf Seiten mit dem Feld dafür.
      const needs = Object.entries(offers).filter(([name, file]) => file !== script && new RegExp(`window\\.${name}\\b`).test(code[script] ?? '')
        && !(script === 'page.js' && name === 'OwnCat' && !html[page].includes('class="own"')));
      for (const [, file] of needs) assert.ok(scripts.slice(0, index).includes(file), `${page}: ${script} braucht ${file}`);
    });
  }
  used.add('missing.js'); // gehört zu 404.html, dort prüft sie missing.test.js
  assert.deepEqual([...used].sort(), [...new Set(Object.keys(code).map((file) => file.replace(/^(deck|labels)-\w+/, '$1')))].sort(), 'jedes Skript wird gebraucht');
});

test('Alle Texte im Programm gibt es in jeder Sprache, mit denselben Platzhaltern', () => {
  // Auch Listen und Gruppen von Texten
  const texts = (label) => (typeof label === 'string' ? [label] : Object.values(label).flatMap(texts));
  const marks = (label) => texts(label).map((one) => (one.match(/\{\w+\}/g) ?? []).sort().join());
  const plain = Object.fromEntries(LANGS.map((lang) => [lang, dataOf(lang).LABELS]));
  for (const [name, labels] of Object.entries(plain.de)) {
    for (const key of Object.keys(labels)) {
      assert.match(code[`${name}.js`], new RegExp(`LABELS\\.${key}\\b`), `${name}: ${key} wird nicht gebraucht`);
      for (const lang of LANGS) {
        assert.ok(texts(plain[lang][name][key]).every((text) => text.trim()), `${lang}, ${name}: ${key} ist leer`);
        assert.deepEqual(marks(plain[lang][name][key]), marks(labels[key]), `${lang}, ${name}: ${key}`);
      }
    }
  }
});

test('Keine Seite beschreibt das Bild in Worten', () => {
  for (const page of pages) assert.doesNotMatch(html[page], /Im Bild|In the picture/, page);
});

test('In jeder Sprache steht nur diese Sprache', () => {
  // Häufige Wörter, die es in den anderen Sprachen nicht gibt
  const typical = { de: /\b(nicht|deine|und|eine)\b/i, en: /\b(the|your|and|with)\b/i, fr: /\b(les|vous|avec|une|dans|est)\b/i, es: /\b(el|los|y|una|con)\b/i, pt: /\b(não|você|uma|com|seu)\b/i, it: /\b(il|gli|di|che|tuo)\b/i };
  const foreign = { de: /\b(the|your|les|avec|con|você|gli)\b/i, en: /\b(nicht|deine|und|eine|les|avec|los|você|gli)\b/i };
  for (const page of pages) {
    const lang = language(page);
    const text = html[page].slice(html[page].indexOf('<main>'), html[page].indexOf('</main>')).replace(/<script.*?<\/script>|<address>.*?<\/address>|<[^<>]+>/gs, ' ').replace(/&\w+;|Bayerisches Landesamt für Datenschutzaufsicht|SIL Open Font License|Data Privacy Framework/g, '');
    assert.match(text, typical[lang], page);
    assert.doesNotMatch(text, foreign[lang] ?? /\b(nicht|deine|und|eine|the|your|you|and|with)\b/i, page);
  }
});

test('Startseite und Legungen verweisen aufeinander', () => {
  for (const group of LANGS.map((lang) => ['', 'drei-karten/', 'du-und-deine-katze/'].map((page) => inLanguage(page, lang)))) {
    for (const page of group) {
      const [modes] = /<nav class="modes".*?<\/nav>/s.exec(html[page]);
      const links = [...modes.matchAll(/<a href="([^"]+)"( aria-current="page")?>/g)].map(([, target, current]) => [new URL(target, HOME + page).href.slice(HOME.length), Boolean(current)]);
      assert.deepEqual(links, group.map((target) => [target, target === page]), page);
    }
  }
});

test('Die Legung für Mensch und Katze verweist bei Krankheit an die Tierarztpraxis', () => {
  for (const page of ['du-und-deine-katze/', 'zwei-katzen/'].flatMap(everywhere)) assert.match(html[page], /Tierarztpraxis|\bvet\b|vétérinaire|veterin[aá]ri/, page);
});

test('Startseite und alle Seiten zum Ziehen verweisen auf die weiteren Seiten, nur nicht auf sich selbst', () => {
  const drawing = pages.filter((page) => html[page].includes('class="others"'));
  assert.ok(['', 'drei-karten/', 'keltisches-kreuz/', 'zwei-katzen/', 'jahreskarte/', 'quiz/'].flatMap(everywhere).every((page) => drawing.includes(page)));
  for (const page of drawing) {
    const [list] = /<section class="others">.*?<\/section>/s.exec(html[page]);
    const targets = [...list.matchAll(/href="([^"]+)"/g)].map(([, target]) => new URL(target, HOME + page).href.slice(HOME.length));
    assert.ok(targets.length >= 2 && !targets.includes(page), page);
    assert.ok(targets.every((target) => pages.includes(target) && language(target) === language(page)), page);
  }
});

test('Die Datenschutzerklärung nennt jeden Eintrag im Browserspeicher', () => {
  for (const page of everywhere('datenschutz/')) for (const key of ['cat', 'cat-2', 'theme', 'sound', 'katzentarot-album', 'katzentarot-notizen', 'katzentarot-rueckseite', 'katzentarot-jahreskarten', 'tbTrackingEnabled']) assert.match(html[page], new RegExp(`[„“«]\\s?${key}\\s?[“”»]`), `${page}: ${key}`);
});

test('Album und Erinnerungskarte zählen keine Besuche, alle anderen Seiten schon', () => {
  const quiet = ['album/', 'erinnerung/'].flatMap(everywhere);
  for (const page of pages) assert.equal(html[page].includes('assets/stats.js'), !quiet.includes(page), page);
  for (const page of everywhere('datenschutz/')) for (const text of ['Cloudflare, Inc.', 'id="stats"']) assert.ok(html[page].includes(text), `${page}: ${text}`);
  for (const page of pages) assert.doesNotMatch(html[page], /trackboxx/i, page);
});

test('Die Datenschutzerklärung nennt die Plattformen zum Teilen', () => {
  for (const page of everywhere('datenschutz/')) for (const name of ['WhatsApp', 'Facebook', 'Pinterest']) assert.ok(html[page].includes(name), `${page}: ${name}`);
});

test('Die Datenschutzerklärung nennt Ko-fi und die Zahlungsdienste', () => {
  for (const page of everywhere('datenschutz/')) for (const name of ['Ko-fi Labs Limited', 'PayPal', 'Stripe']) assert.ok(html[page].includes(name), `${page}: ${name}`);
});

test('Die Datenschutzerklärung nennt alles, was von der eigenen Katze gespeichert wird', () => {
  for (const word of ['Fell', 'Muster', 'Felllänge', 'Alter', 'Augenfarbe', 'Halstuch', 'Hut', 'Namen']) assert.ok(html['datenschutz/'].includes(word), word);
  for (const word of ['coat', 'pattern', 'coat length', 'age', 'eye colour', 'scarf', 'hat', 'name']) assert.ok(html['en/privacy/'].includes(word), word);
});

test('Jede Seite hat Sprache, Titel, Beschreibung und die richtige Übersetzung', () => {
  for (const page of pages) {
    assert.match(html[page], new RegExp(`<html lang="${TAG[language(page)]}">`), page);
    assert.match(html[page], /<title>[^<]+<\/title>/, page);
    assert.match(html[page], /<meta name="description" content="[^"]+">/, page);
    const versions = translationsOf(html[page], HOME);
    if (isDiary(page)) { assert.deepEqual(versions, {}, page); continue; }
    assert.deepEqual(Object.keys(versions), [...LANGS.map((lang) => TAG[lang]), 'x-default'], page);
    assert.equal(versions[TAG[language(page)]], page);
    assert.equal(versions['x-default'], versions.en);
    for (const lang of LANGS) assert.deepEqual(translationsOf(html[versions[TAG[lang]]], HOME), versions, `${page}: ${lang}`);
    // Die Auswahl oben führt zu denselben Seiten
    const [menu] = /<details class="languages">.*?<\/details>/s.exec(html[page]);
    const links = [...menu.matchAll(/<a href="([^"]*)" lang="([\w-]+)" hreflang="([\w-]+)">/g)].map(([, target, tag, same]) => { assert.equal(tag, same); return [tag, new URL(target, HOME + page).href.replace(HOME, '')]; });
    assert.deepEqual(links, LANGS.filter((lang) => lang !== language(page)).map((lang) => [TAG[lang], versions[TAG[lang]]]), page);
  }
});

test('Jede Seite hat einen eigenen Titel und eine eigene Beschreibung', () => {
  for (const pattern of [/<title>([^<]+)</, /<meta name="description" content="([^"]+)"/]) {
    assert.equal(new Set(pages.map((page) => html[page].match(pattern)[1])).size, pages.length);
  }
});

test('Titel und Beschreibung sind so kurz, dass Suchmaschinen sie ganz zeigen', () => {
  const text = (page, pattern) => html[page].match(pattern)[1].replaceAll(/&#?\w+;/g, '·');
  for (const page of pages) {
    const [title, about] = [text(page, /<title>([^<]+)</), text(page, /<meta name="description" content="([^"]+)"/)];
    assert.ok(title.length <= 60, `${page}: ${title} (${title.length})`);
    assert.ok(about.length <= 160, `${page}: ${about} (${about.length})`);
  }
});

test('Die Übersicht führt zu jeder Kartenseite', () => {
  for (const overview of everywhere('karten/')) {
    const cardPages = pages.filter((page) => page.startsWith(overview) && page !== overview);
    assert.equal(cardPages.length, 78);
    for (const page of cardPages) {
      assert.match(page.slice(overview.length), /^[a-z-]+\/$/);
      assert.ok(html[overview].includes(`<a href="${page.slice(overview.length)}">`), page);
      assert.equal(html[page].match(/<h1>/g).length, 1, page);
    }
  }
});

test('Jede Seite zeigt dasselbe Menü und markiert den passenden Bereich', () => {
  const sections = Object.fromEntries(LANGS.map((lang) => [lang, ['', 'album/', 'karten/'].map((page) => inLanguage(page, lang))]));
  const areaOf = (page) => {
    const [draw, album, cards] = sections[language(page)];
    if (page === album) return album;
    if (page.startsWith(cards)) return cards;
    if (isDiary(page)) return null;
    return html[page].includes('class="modes"') || ['jahreskarte/', 'quiz/'].includes(inLanguage(page, 'de')) ? draw : null;
  };
  for (const page of pages) {
    const [menu] = /<nav class="menu".*?<\/nav>/s.exec(html[page]) ?? assert.fail(`${page}: kein Menü`);
    const links = [...menu.matchAll(/<a href="([^"]+)"(?: aria-current="(page|true)")?>/g)].map(([, target, current]) => [new URL(target, HOME + page).href.slice(HOME.length), current]);
    assert.deepEqual(links.map(([target]) => target), sections[language(page)], page);
    const area = areaOf(page);
    for (const [target, current] of links) {
      const expected = page === target ? 'page' : 'true';
      assert.equal(current, target === area ? expected : undefined, `${page}: ${target}`);
    }
  }
});

test('Ohne JavaScript bleibt das Album leer', () => {
  for (const page of everywhere('album/')) {
    assert.equal(html[page].match(/<li data-id="[^"]+" hidden>/g).length, 78, page);
    assert.equal(html[page].match(/<li data-id/g).length, 78, page);
  }
});

// Vorschau in sozialen Medien und Messengern
test('Jede Seite hat Titel, Text und Bild für die Vorschau eines Links', () => {
  for (const page of pages) {
    const tag = (name) => new RegExp(`<meta (?:property|name)="${name}" content="([^"]+)">`).exec(html[page])?.[1];
    assert.equal(tag('og:url'), HOME + page, page);
    assert.equal(tag('og:locale'), { de: 'de_DE', en: 'en_GB', fr: 'fr_FR', es: 'es_ES', pt: 'pt_BR', it: 'it_IT' }[language(page)], page);
    assert.equal(tag('og:description'), html[page].match(/<meta name="description" content="([^"]+)"/)[1], page);
    assert.equal(tag('twitter:card'), 'summary_large_image', page);
    const title = html[page].match(/<title>([^<]+)</)[1];
    assert.ok(tag('og:title') && title.includes(tag('og:title')), page);
    const card = /<article class="reading" data-card="([^"]+)"/.exec(html[page])?.[1];
    const day = isDiary(page) && page !== DIARY && /<time datetime="([^"]+)"/.exec(html[page])[1];
    const entry = day ? `taro-${day}` : undefined;
    assert.equal(tag('og:image'), `${HOME}assets/previews/${language(page)}/${card ?? entry ?? 'katzentarot'}.jpg`, page);
  }
});

test('Die Vorschaubilder gehören zum aktuellen Stand der Karten', () => {
  // Nach Änderungen an Bild, Name oder Spruch: node tools/previews.js
  const made = JSON.parse(readFileSync(new URL('data/previews.json', root), 'utf8'));
  for (const lang of LANGS) {
    for (const { id, texts: [name, quote] } of dataOf(lang).DECK) {
      const hash = createHash('sha256').update(readFileSync(new URL(`cards/${lang}/${id}.svg`, site))).update(name + quote).digest('hex').slice(0, 12);
      assert.equal(made[`${lang}/${id}`], hash, `${lang}/${id}`);
      const jpg = readFileSync(new URL(`assets/previews/${lang}/${id}.jpg`, site));
      assert.equal(jpg.readUInt16BE(0), 0xffd8, id);
      assert.ok(jpg.length > 15_000 && jpg.length < 200_000, `${lang}/${id}: ${jpg.length}`);
    }
    assert.ok(existsSync(new URL(`assets/previews/${lang}/katzentarot.jpg`, site)));
  }
});

test('Jede Seite verlinkt Trinkgeld, Impressum und Datenschutz und ist für Suchmaschinen offen', () => {
  for (const page of pages) {
    const footer = html[page].slice(html[page].indexOf('<footer>'));
    const targets = [...footer.matchAll(/href="([^"]+)"/g)].map(([, target]) => new URL(target, HOME + page).href.replace(HOME, ''));
    const tip = page === inLanguage('erinnerung/', language(page)) ? [] : [KOFI]; // Wer trauert, soll nicht um Geld gebeten werden.
    const diary = language(page) === 'de' && tip.length ? [DIARY] : [];
    assert.deepEqual(targets, [...tip, ...diary, ...['impressum/', 'datenschutz/'].map((legal) => inLanguage(legal, language(page)))], page);
    assert.equal(html[page].includes(KOFI), tip.length > 0, page);
    assert.equal(footer.includes('treat-cat.svg'), tip.length > 0, page);
    assert.doesNotMatch(html[page], /noindex/, page);
  }
});

test('Keine Seite lädt Inhalte anderer Anbieter', () => {
  for (const page of pages) {
    assert.doesNotMatch(html[page], /<(?:script|img|iframe)[^>]+src="(?:https?:)?\/\//, page);
    assert.doesNotMatch(html[page], /<link rel="(?:stylesheet|preconnect|preload)"[^>]+href="(?:https?:)?\/\//, page);
  }
});
