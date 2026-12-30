// Prüft Sammelalbum und Sicherungslink ohne Browser.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const read = (path) => readFileSync(new URL(`../../site/assets/${path}`, import.meta.url), 'utf8');
const plain = (value) => JSON.parse(JSON.stringify(value));
const KEY = 'katzentarot-album';

function start(entries) {
  const store = new Map(entries ? [[KEY, typeof entries === 'string' ? entries : JSON.stringify(entries)]] : []);
  const context = { window: {}, localStorage: { getItem: (key) => store.get(key) ?? null, setItem: (key, value) => store.set(key, value), removeItem: (key) => store.delete(key) } };
  vm.runInNewContext(read('deck-de.js'), context);
  vm.runInNewContext(read('days.js'), context);
  return { Days: context.window.Days, ids: plain(context.window.DECK.map(({ id }) => id)), stored: () => JSON.parse(store.get(KEY)) };
}
const { ids } = start();
const day = (n) => new Date(Date.UTC(2027, 0, 1 + n)).toISOString().slice(0, 10);

test('Ein heute verschickter Sicherungslink bleibt für immer lesbar', () => {
  // Diesen Link nie anpassen: Er steht für die Links, die Leute schon gespeichert haben.
  const { Days } = start([{ date: '2027-01-05', id: '19-sonne' }, { date: '2027-01-06', id: 'kelche-01' }, { date: '2027-03-28', id: 'muenzen-14' }]);
  assert.equal(Days.toLink(), '#album=1-taum-m81.36.4xn');
  assert.deepEqual(plain(start().Days.fromLink('#album=1-taum-m81.36.4xn')), [{ date: '2027-01-05', id: '19-sonne' }, { date: '2027-01-06', id: 'kelche-01' }, { date: '2027-03-28', id: 'muenzen-14' }]);
});

test('Der Sicherungslink gibt jedes Album genau zurück, auch nach Jahren und mit Lücken', () => {
  for (const [length, gap] of [[1, 1], [78, 1], [79, 3], [1000, 2]]) {
    const entries = Array.from({ length }, (_, i) => ({ date: day(i * gap), id: ids[(i * 31) % 78] }));
    const link = start(entries).Days.toLink();
    assert.deepEqual(plain(start().Days.fromLink(`Mein Album: https://example.org/karten/${link}. Bis bald!`)), entries);
  }
});

test('Jeder abgeschnittene oder vertippte Sicherungslink fällt auf', () => {
  const { Days } = start(ids.slice(0, 10).map((id, i) => ({ date: day(i), id })));
  const link = Days.toLink();
  for (let end = 0; end < link.length; end += 1) assert.equal(Days.fromLink(link.slice(0, end)), null, link.slice(0, end));
  const from = link.lastIndexOf('-') + 1;
  for (let i = from; i < link.length; i += 1) {
    const other = link[i] === 'z' ? 'y' : 'z';
    assert.equal(Days.fromLink(link.slice(0, i) + other + link.slice(i + 1)), null, `Stelle ${i}`);
  }
});

test('Eine Karte fehlt so lange, bis eine neue Runde sie bringt', () => {
  const entries = [...ids, ids[5], ids[9]].map((id, i) => ({ date: day(i), id }));
  const full = start(entries.slice(0, 78)).Days.album();
  assert.deepEqual([full.owned.size, full.isFull, full.finished, full.since], [78, true, 1, day(0)]);
  const next = start(entries).Days.album();
  assert.deepEqual([next.owned.size, next.isFull, next.finished, next.since], [2, false, 1, day(78)]);
  assert.equal(next.owned.get(ids[9]), day(79));
});

test('Alben zusammenführen: nichts geht verloren, nichts verdoppelt sich, die eigene Tageskarte bleibt', () => {
  const mine = [{ date: day(0), id: ids[3] }, { date: day(2), id: ids[4] }];
  const theirs = [{ date: day(0), id: ids[3] }, { date: day(1), id: ids[3] }, { date: day(2), id: ids[7] }];
  const { Days, stored } = start(mine);
  assert.equal(Days.missing(theirs).length, 2);
  assert.equal(Days.add(theirs), true);
  assert.equal(Days.add(theirs), true);
  assert.deepEqual(stored(), [mine[0], theirs[1], mine[1], theirs[2]]);
  assert.equal(Days.today(new Date(2027, 0, 3, 12)), ids[4]);
  assert.equal(Days.album().owned.size, 3);
  assert.equal(Days.album().owned.get(ids[3]), day(0), 'der erste Fund zählt');
});

test('Beschädigte Einträge stören das Album nicht', () => {
  const good = { date: day(0), id: ids[0] };
  const { Days } = start([good, { date: '2027-02-31', id: ids[1] }, { date: '2027-13-01', id: ids[1] }, { date: day(1), id: 'hund' }, null, 7]);
  assert.equal(Days.album().owned.size, 1);
  assert.deepEqual(plain(Days.fromLink(Days.toLink())), [good]);
  assert.equal(start('{kaputt').Days.album().owned.size, 0);
});
