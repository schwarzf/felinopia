// Prüft die Sicherung von Album, Tagebuch, Jahreskarten und eigenen Katzen ohne Browser.
import test from 'node:test';
import assert from 'node:assert/strict';
import { plain, run, storage } from '../site.js';

const KEYS = { album: 'katzentarot-album', notes: 'katzentarot-notizen', years: 'katzentarot-jahreskarten' };
const CATS = ['cat', 'cat-2'];

function start(data = {}, cats = []) {
  const store = new Map(Object.entries(data).map(([name, value]) => [KEYS[name], JSON.stringify(value)]));
  cats.forEach((cat, slot) => { if (cat) store.set(CATS[slot], JSON.stringify(cat)); });
  const Page = { dateWriter: () => (date) => date, fill: (text, values) => text.replace(/\{(\w+)\}/g, (_, key) => values[key]) };
  const context = { window: { Page }, btoa, atob, TextEncoder, TextDecoder, URLSearchParams, localStorage: storage(store) };
  const scripts = run(['common.js', 'deck-de.js', 'labels-de.js', 'cat.js', 'days.js', 'years.js', 'notes.js', 'backup.js'], context);
  const stored = () => Object.fromEntries(Object.entries(KEYS).map(([name, key]) => [name, JSON.parse(store.get(key) ?? 'null')]));
  const storedCats = () => CATS.map((key) => JSON.parse(store.get(key) ?? 'null'));
  return { ...scripts, stored, storedCats };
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
  assert.deepEqual(plain(backup), { ...FULL, cats: [] });
  assert.deepEqual(plain(fresh.Backup.news(backup)), { cards: 2, notes: 1, years: 1, cats: 0 });
  assert.equal(fresh.Backup.add(backup), true);
  assert.deepEqual(fresh.stored(), FULL);
  assert.deepEqual(plain(fresh.Backup.news(backup)), { cards: 0, notes: 0, years: 0, cats: 0 }, 'zweimal laden verdoppelt nichts');
});

test('Nur Karten ergeben den kurzen Link, den auch früher gespeicherte Seiten verstehen', () => {
  const { Backup, Days } = start({ album: FULL.album });
  assert.equal(Backup.toLink(), Days.toLink());
  assert.match(Backup.toLink(), /^#album=1-/);
  assert.deepEqual(plain(start().Backup.read(Backup.toLink())), { album: FULL.album, notes: {}, years: {}, cats: [] });
});

test('Auch nur eine Jahreskarte oder nur eine Notiz lässt sich sichern', () => {
  for (const data of [{ years: { 2027: '19-sonne' } }, { notes: { '2027-01-05': 'x' } }]) {
    const { Backup } = start(data);
    assert.equal(Backup.isEmpty(), false);
    assert.deepEqual(plain(start().Backup.read(Backup.toLink())), { album: [], notes: {}, years: {}, cats: [], ...data });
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
  assert.deepEqual(plain(backup), { ...long, cats: [] });
  assert.equal(fresh.Backup.add(backup), true);
  assert.deepEqual(fresh.stored(), long);
});

test('Zehn Jahre mit langen Notizen passen in die Datei', () => {
  const album = Array.from({ length: 3650 }, (_, i) => ({ date: new Date(Date.UTC(2027, 0, 1 + i)).toISOString().slice(0, 10), id: FULL.album[i % 2].id }));
  const notes = Object.fromEntries(album.map(({ date }) => [date, 'Miau 🐈 '.repeat(100).trim()]));
  const { Backup } = start({ album, notes });
  assert.equal(Backup.toLink(), null);
  assert.deepEqual(plain(start().Backup.read(Backup.toText())), { album, notes, years: {}, cats: [] });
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
  assert.deepEqual(plain(start().Backup.read(old)), { album: [FULL.album[0]], notes: { '2027-01-05': 'Grüße' }, years: {}, cats: [] });
});

const MINKA = { coat: 'black', pattern: 'bib', eyes: 'green', hair: 'long', age: 'adult', scarf: true, hat: false, name: 'Minka' };
const LUNA = { coat: 'grey', pattern: 'plain', eyes: 'yellow', hair: 'short', age: 'kitten', scarf: false, hat: false, name: '' };

test('Eigene Katzen ziehen mit um, als Link und als Datei, auch ohne Album', () => {
  for (const data of [FULL, {}]) {
    for (const cats of [[MINKA, LUNA], [MINKA], [null, LUNA]]) {
      const { Backup } = start(data, cats);
      assert.equal(Backup.isEmpty(), false);
      for (const text of [Backup.toLink(), Backup.toText()]) {
        const fresh = start();
        const backup = fresh.Backup.read(text);
        assert.equal(fresh.Backup.news(backup).cats, cats.filter(Boolean).length);
        assert.equal(fresh.Backup.add(backup), true);
        assert.deepEqual(fresh.storedCats(), [cats[0] ?? null, cats[1] ?? null]);
        assert.equal(fresh.Backup.news(backup).cats, 0);
      }
    }
  }
});

test('Die Katze, die es hier schon gibt, bleibt', () => {
  const mine = start({}, [LUNA]);
  const backup = mine.Backup.read(start({}, [MINKA, LUNA]).Backup.toLink());
  assert.equal(mine.Backup.news(backup).cats, 1);
  mine.Backup.add(backup);
  assert.deepEqual(mine.storedCats(), [LUNA, LUNA]);
});

test('Zusammengeführte Notizen bleiben auch beim Weiterschreiben vollständig', () => {
  const [mine, other] = ['A'.repeat(1500), 'B'.repeat(1500)];
  const { Notes } = start({ notes: { '2027-01-05': mine } });
  Notes.add({ '2027-01-05': other });
  const text = `${Notes.get('2027-01-05')}!`;
  Notes.set('2027-01-05', text);
  assert.equal(Notes.get('2027-01-05'), text);
  assert.ok(Notes.lengthFor(text) >= text.length, 'das Feld lässt so viel Text zu');
  assert.equal(Notes.lengthFor('kurz'), 2000);
});
