// Prüft die Logik der eigenen Katze ohne Browser.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const read = (path) => readFileSync(new URL(`../../site/${path}`, import.meta.url), 'utf8');

function start({ blocked = false } = {}) {
  const store = new Map();
  const requested = [];
  const guard = (action) => (...args) => { if (blocked) throw new Error('gesperrt'); return action(...args); };
  const context = {
    window: {},
    document: { body: { dataset: { version: 'abc' } } },
    URLSearchParams,
    localStorage: {
      getItem: guard((key) => store.get(key) ?? null),
      setItem: guard((key, value) => store.set(key, value)),
      removeItem: guard((key) => store.delete(key)),
    },
    fetch: async (url) => {
      requested.push(url);
      const file = url.split('?')[0];
      return { ok: true, text: async () => read(file), json: async () => JSON.parse(read(file)) };
    },
  };
  vm.runInNewContext(read('assets/cat.js'), context);
  return { OwnCat: context.window.OwnCat, store, requested };
}
const plain = (value) => JSON.parse(JSON.stringify(value));
const minka = { coat: 'black', pattern: 'bib', eyes: 'green', name: 'Minka' };
const decode = (src) => decodeURIComponent(src.replace('data:image/svg+xml,', ''));

test('Der Link enthält Karte und Katze und lässt sich zurücklesen', () => {
  const { toHash, fromHash } = start().OwnCat;
  assert.equal(toHash('19-sonne', null), '#19-sonne');
  assert.equal(toHash('19-sonne', minka), '#19-sonne&cat=black.bib.green&name=Minka');
  for (const name of ['', 'Minka', 'Tom & Jerry', 'Łucja=1#?', '100 %', '🐱', '$& + $1']) {
    assert.deepEqual(plain(fromHash(toHash('19-sonne', { ...minka, name }))), { id: '19-sonne', cat: { ...minka, name } });
  }
});

test('Unbekannte Werte im Link werden verworfen', () => {
  const { fromHash } = start().OwnCat;
  for (const cat of ['', 'black', 'black.bib', 'pink.bib.green', 'black.dots.green', 'black.bib.red', 'constructor.bib.green', '__proto__.bib.green']) {
    assert.equal(fromHash(`#19-sonne&cat=${cat}&name=Minka`).cat, null, cat);
  }
});

test('Namen werden gesäubert und auf 16 Zeichen gekürzt', () => {
  const { cleanName } = start().OwnCat;
  assert.equal(cleanName('  Minka \n die\tErste '), 'Minka die Erste');
  assert.equal(cleanName('a\u202Eb\u0000c'), 'a b c');
  assert.equal(cleanName('x'.repeat(40)).length, 16);
  assert.equal([...cleanName('🐱'.repeat(40))].length, 16);
  assert.equal(cleanName(null), '');
});

test('Speichern, laden und löschen', () => {
  const { OwnCat, store } = start();
  assert.equal(OwnCat.load(), null);
  assert.equal(OwnCat.save(minka), true);
  assert.deepEqual([...store.keys()], ['cat']);
  assert.deepEqual(plain(OwnCat.load()), minka);
  OwnCat.remove();
  assert.equal(store.size, 0);
  store.set('cat', '{kaputt');
  assert.equal(OwnCat.load(), null);
});

test('Ein gesperrter Speicher führt nicht zum Absturz', () => {
  const { OwnCat } = start({ blocked: true });
  assert.equal(OwnCat.load(), null);
  assert.equal(OwnCat.save(minka), false);
  assert.doesNotThrow(() => OwnCat.remove());
});

test('Jede Kombination färbt die Katze vollständig ein', async () => {
  const { COATS, PATTERNS, EYES, render } = start().OwnCat;
  for (const coat of Object.keys(COATS)) {
    for (const pattern of PATTERNS) {
      for (const eyes of Object.keys(EYES)) {
        const svg = decode(await render('', 'preview', { coat, pattern, eyes, name: '' }, ''));
        assert.doesNotMatch(svg, /var\(|undefined|NaN/, `${coat}.${pattern}.${eyes}`);
      }
    }
  }
});

test('Namen können kein Markup in die Karte einschleusen', async () => {
  const { render } = start().OwnCat;
  for (const name of ['<b>🐱&"', '</svg><script>', '$&$1 🐱']) {
    const svg = decode(await render('', '19-sonne', { ...minka, name }, 'Die Sonne'));
    assert.doesNotMatch(svg, /<b>|<script/);
    assert.equal(svg.match(/<\/svg>/g).length, 1);
  }
});

test('Vorlagen werden mit dem Stempel der Seite geladen', async () => {
  const { OwnCat, requested } = start();
  await OwnCat.render('', '19-sonne', minka, 'Die Sonne');
  await OwnCat.portrait('', minka, 'face');
  assert.equal(requested.length, 3);
  for (const url of requested) assert.match(url, /\?v=abc$/);
});

test('Das Porträt zeigt Gesicht, Körper oder Augen in den gewählten Farben', async () => {
  const { portrait } = start().OwnCat;
  const views = await Promise.all(['face', 'body', 'eyes'].map(async (view) => decode(await portrait('', minka, view))));
  assert.equal(new Set(views.map((svg) => svg.match(/viewBox="([^"]+)"/)[1])).size, 3);
  for (const svg of views) {
    assert.doesNotMatch(svg, /var\(|undefined/);
    assert.ok(svg.includes('#1b2438'), 'schwarzes Fell');
  }
});
