// Prüft die Sicherung von Album, Tagebuch und Jahreskarten ohne Browser.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const read = (path) => readFileSync(new URL(`../../site/assets/${path}`, import.meta.url), 'utf8');
const plain = (value) => JSON.parse(JSON.stringify(value));
const KEYS = { album: 'katzentarot-album', notes: 'katzentarot-notizen', years: 'katzentarot-jahreskarten' };

function start(data = {}) {
  const store = new Map(Object.entries(data).map(([name, value]) => [KEYS[name], JSON.stringify(value)]));
  const Page = { dateWriter: () => (date) => date, fill: (text, values) => text.replace(/\{(\w+)\}/g, (_, key) => values[key]) };
  const context = { window: { Page }, btoa, atob, TextEncoder, TextDecoder, localStorage: { getItem: (key) => store.get(key) ?? null, setItem: (key, value) => store.set(key, value), removeItem: (key) => store.delete(key) } };
  for (const file of ['deck-de.js', 'labels-de.js', 'days.js', 'years.js', 'notes.js', 'backup.js']) vm.runInNewContext(read(file), context);
  const stored = () => Object.fromEntries(Object.entries(KEYS).map(([name, key]) => [name, JSON.parse(store.get(key) ?? 'null')]));
  return { ...context.window, stored };
}
const FULL = { album: [{ date: '2027-01-05', id: '19-sonne' }, { date: '2027-01-06', id: 'kelche-01' }], notes: { '2027-01-05': 'Zeile 1\nMinka 🐈 „ä“ <b> & ~ #' }, years: { 2027: '19-sonne' } };
const LINK = '#album=2-m81.36~eyJub3RlcyI6eyIyMDI3LTAxLTA1IjoiWmVpbGUgMVxuTWlua2Eg8J-QiCDigJ7DpOKAnCA8Yj4gJiB-ICMifSwieWVhcnMiOnsiMjAyNyI6IjE5LXNvbm5lIn19~PRUEFZAHL';

test('Der Sicherungslink bringt Karten, Notizen und Jahreskarten vollständig zurück', () => {
  const link = start(FULL).Backup.toLink();
  assert.match(link, /^#album=2-[0-9a-z.]*~[\w-]+~[0-9a-z]+$/);
  // Diesen Aufbau nie ändern: Er steht für die Links, die Leute schon gespeichert haben.
  assert.equal(link.slice(0, link.lastIndexOf('~')), LINK.slice(0, LINK.lastIndexOf('~')));
  const fresh = start();
  const backup = fresh.Backup.read(`Meine Sicherung: https://example.org/album/${link}. Bis bald!`);
  assert.deepEqual(plain(backup), FULL);
  assert.deepEqual(plain(fresh.Backup.news(backup)), { cards: 2, notes: 1, years: 1 });
  assert.equal(fresh.Backup.add(backup), true);
  assert.deepEqual(fresh.stored(), FULL);
  assert.deepEqual(plain(fresh.Backup.news(backup)), { cards: 0, notes: 0, years: 0 }, 'zweimal laden verdoppelt nichts');
});

test('Nur Karten ergeben den kurzen Link, den auch früher gespeicherte Seiten verstehen', () => {
  const { Backup, Days } = start({ album: FULL.album });
  assert.equal(Backup.toLink(), Days.toLink());
  assert.match(Backup.toLink(), /^#album=1-/);
  assert.deepEqual(plain(start().Backup.read(Backup.toLink())), { album: FULL.album, notes: {}, years: {} });
});

test('Auch nur eine Jahreskarte oder nur eine Notiz lässt sich sichern', () => {
  for (const data of [{ years: { 2027: '19-sonne' } }, { notes: { '2027-01-05': 'x' } }]) {
    const { Backup } = start(data);
    assert.equal(Backup.isEmpty(), false);
    assert.deepEqual(plain(start().Backup.read(Backup.toLink())), { album: [], notes: {}, years: {}, ...data });
  }
  assert.equal(start().Backup.isEmpty(), true);
});

test('Wird es für einen Link zu viel, gibt es nur noch die Datei', () => {
  const long = { ...FULL, notes: { '2027-01-05': 'ä'.repeat(2000), '2027-01-06': 'b' } };
  const { Backup } = start(long);
  assert.equal(Backup.toLink(), null);
  assert.ok(start(FULL).Backup.toLink().length <= 1900);
  const fresh = start();
  const backup = fresh.Backup.read(Backup.toText());
  assert.deepEqual(plain(backup), long);
  assert.equal(fresh.Backup.add(backup), true);
  assert.deepEqual(fresh.stored(), long);
});

test('Zehn Jahre mit langen Notizen passen in die Datei', () => {
  const album = Array.from({ length: 3650 }, (_, i) => ({ date: new Date(Date.UTC(2027, 0, 1 + i)).toISOString().slice(0, 10), id: FULL.album[i % 2].id }));
  const notes = Object.fromEntries(album.map(({ date }) => [date, 'Miau 🐈 '.repeat(100).trim()]));
  const { Backup } = start({ album, notes });
  assert.equal(Backup.toLink(), null);
  assert.deepEqual(plain(start().Backup.read(Backup.toText())), { album, notes, years: {} });
});

test('Jede abgeschnittene oder vertippte Sicherung fällt auf', () => {
  const { Backup } = start(FULL);
  const link = Backup.toLink();
  for (let end = 0; end < link.length; end += 1) assert.equal(Backup.read(link.slice(0, end)), null, link.slice(0, end));
  for (let i = '#album=2-'.length; i < link.length; i += 1) {
    const other = link[i] === 'z' ? 'y' : 'z';
    assert.equal(Backup.read(link.slice(0, i) + other + link.slice(i + 1)), null, `Stelle ${i}`);
  }
  const text = Backup.toText();
  for (const broken of ['', 'hallo', text.slice(0, -20), '#tagebuch-1-0-{}']) assert.equal(Backup.read(broken), null, broken);
});

test('Zwei verschiedene Notizen zum selben Tag bleiben beide, die eigene Jahreskarte bleibt', () => {
  const mine = start({ notes: { '2027-01-05': 'Meine' }, years: { 2027: '00-narr' } });
  mine.Backup.add(mine.Backup.read(start(FULL).Backup.toLink()));
  const { notes, years, album } = mine.stored();
  assert.equal(notes['2027-01-05'], `Meine\n\n${FULL.notes['2027-01-05']}`);
  assert.deepEqual(years, { 2027: '00-narr' });
  assert.equal(album.length, 2);
});

test('Früher gespeicherte Tagebuch-Dateien bleiben lesbar', () => {
  const { check } = start().Days;
  const data = '{"album":[{"date":"2027-01-05","id":"19-sonne"}],"notes":{"2027-01-05":"Gr\\u00fc\\u00dfe"},"years":{}}';
  const old = `Mein Katzentarot-Tagebuch\n\n5. Januar 2027: Die Sonne\nGrüße\n\n#tagebuch-1-${check(data)}-${data}\n`;
  assert.deepEqual(plain(start().Backup.read(old)), { album: [FULL.album[0]], notes: { '2027-01-05': 'Grüße' }, years: {} });
});
