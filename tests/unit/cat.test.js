// Prüft die Logik der eigenen Katze ohne Browser.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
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
const minka = { coat: 'black', pattern: 'bib', eyes: 'green', hair: 'short', age: 'adult', scarf: false, hat: false, name: 'Minka' };
const decode = (src) => decodeURIComponent(src.replace('data:image/svg+xml,', ''));

test('Der Link enthält Karte und Katze und lässt sich zurücklesen', () => {
  const { toHash, fromHash } = start().OwnCat;
  assert.equal(toHash('19-sonne', null), '#19-sonne');
  assert.equal(toHash('19-sonne', minka), '#19-sonne&cat=black.bib.green&name=Minka');
  for (const name of ['', 'Minka', 'Tom & Jerry', 'Łucja=1#?', '100 %', '🐱', '$& + $1']) {
    assert.deepEqual(plain(fromHash(toHash('19-sonne', { ...minka, name }))), { id: '19-sonne', cat: { ...minka, name }, second: null });
  }
});

test('Der Link kann eine zweite Katze enthalten, auch ohne die erste', () => {
  const { OwnCat } = start();
  const momo = { ...minka, coat: 'grey', name: 'Momo & Söhne' };
  assert.equal(OwnCat.toHash('a,b', minka, momo).split('&cat2=').length, 2);
  assert.deepEqual(plain(OwnCat.fromHash(OwnCat.toHash('a,b', minka, momo))), { id: 'a,b', cat: minka, second: momo });
  assert.deepEqual(plain(OwnCat.fromHash(OwnCat.toHash('a,b', null, momo))), { id: 'a,b', cat: null, second: momo });
  assert.equal(OwnCat.toHash('a', minka, null), OwnCat.toHash('a', minka));
});

test('Langes Fell, junge Katzen, Halstuch und Hut stehen im Link, alte Links gelten weiter', () => {
  const { toHash, fromHash } = start().OwnCat;
  const variants = { '': {}, '.long': { hair: 'long' }, '.kitten': { age: 'kitten' }, '.long.kitten': { hair: 'long', age: 'kitten' }, '.scarf': { scarf: true }, '.kitten.hat': { age: 'kitten', hat: true }, '.long.kitten.scarf.hat': { hair: 'long', age: 'kitten', scarf: true, hat: true } };
  for (const [suffix, values] of Object.entries(variants)) {
    const cat = { ...minka, ...values };
    const hash = `#19-sonne&cat=black.bib.green${suffix}&name=Minka`;
    assert.equal(toHash('19-sonne', cat), hash);
    assert.deepEqual(plain(fromHash(hash).cat), cat);
  }
});

test('Eine früher gespeicherte Katze ohne Felllänge und Alter bleibt erhalten', () => {
  const { OwnCat, store } = start();
  store.set('cat', JSON.stringify({ coat: 'black', pattern: 'bib', eyes: 'green', name: 'Minka' }));
  assert.deepEqual(plain(OwnCat.load()), minka);
});

test('Unbekannte Werte im Link werden verworfen', () => {
  const { fromHash } = start().OwnCat;
  for (const cat of ['', 'black', 'black.bib', 'pink.bib.green', 'black.dots.green', 'black.bib.red', 'black.bib.green.bald', 'black.bib.green.long.long', 'constructor.bib.green', '__proto__.bib.green']) {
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
  const shapes = [{ hair: 'short', age: 'adult' }, { hair: 'long', age: 'kitten' }];
  const cats = Object.keys(COATS).flatMap((coat) => PATTERNS.flatMap((pattern) => Object.keys(EYES).flatMap((eyes) => shapes.map((shape) => ({ coat, pattern, eyes, ...shape, name: '' })))));
  for (const cat of cats) assert.doesNotMatch(decode(await render('', 'preview', cat, '')), /var\(|undefined|NaN/, Object.values(cat).join('.'));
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

test('Jedes Muster, langes Fell und junge Katzen verändern jede Karte sichtbar', async () => {
  const { PATTERNS, render } = start().OwnCat;
  assert.deepEqual(plain(PATTERNS), ['plain', 'bib', 'tabby', 'tabbybib', 'spotted', 'marbled', 'patches', 'calico', 'tortie', 'mask']);
  const ids = readdirSync(new URL('../../site/cards/own/', import.meta.url)).map((file) => file.replace('.svg', '')).filter((id) => id !== 'cat');
  assert.equal(ids.length, 79);
  // Sichtbarer Teil: ohne die ausgeblendeten Ebenen
  const visible = (svg) => {
    const hidden = svg.match(/<style>([^{]*)\{display:none\}/)[1].split(',').map((name) => name.slice(1));
    const shown = [...svg.matchAll(/<g class="([\w-]+)"/g)].map((match) => match[1]).filter((name) => !hidden.includes(name));
    return new Set(shown);
  };
  for (const id of ids) {
    const look = async (values) => decode(await render('', id, { ...minka, ...values }, ''));
    for (const [pattern, layer] of [['spotted', 'l-d'], ['marbled', 'l-w'], ['tortie', 'l-t']]) {
      assert.ok(visible(await look({ pattern })).has(layer), `${id}: ${pattern}`);
      assert.ok(!visible(await look({})).has(layer), `${id}: ohne ${pattern}`);
    }
    assert.ok(!visible(await look({})).has('l-h'), `${id}: kurzes Fell`);
    assert.ok(visible(await look({ hair: 'long' })).has('l-h'), `${id}: langes Fell`);
    // Den Hut trägt sie überall, wo nicht schon Krone, Helm, Hörner oder Kranz sitzen.
    const dressed = visible(await look({ scarf: true, hat: true }));
    const isAce = /-01$/.test(id);
    const hasHeadwear = /^(02|03|04|05|07|10|11|15)-|-1[1-4]$|^staebe-06$|^muenzen-04$/.test(id);
    assert.equal(dressed.has('x-s'), !isAce, `${id}: Halstuch`);
    assert.equal(dressed.has('x-h'), !isAce && !hasHeadwear, `${id}: Hut`);
    for (const layer of ['x-s', 'x-h']) assert.ok(!visible(await look({})).has(layer), `${id}: ohne ${layer}`);
    // Auf den Assen ist nur eine Pfote zu sehen.
    if (!isAce) assert.notEqual(await look({ age: 'kitten' }), await look({}), `${id}: jung`);
  }
});
