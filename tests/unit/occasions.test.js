// Besondere Tage: feste Anlässe und Vollmond.
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { dataOf, root, run } from '../site.js';

const { days: DAYS, backs: BACKS } = dataOf('de').LABELS.occasions;
const { of } = run(['labels-de.js', 'occasions.js']).Occasions;
const key = (year, month, day, hour = 12) => of(new Date(year, month - 1, day, hour))?.key ?? null;

// Zum Vergleich mit der Python-Bibliothek ephem berechnet, in Weltzeit
const MOONS = ['2027-01-22T12:17Z', '2027-02-20T23:23Z', '2027-03-22T10:43Z', '2027-04-20T22:27Z', '2027-05-20T10:58Z', '2027-06-19T00:44Z', '2027-07-18T15:44Z', '2027-08-17T07:28Z', '2027-09-15T23:03Z', '2027-10-15T13:46Z', '2027-11-14T03:25Z', '2027-12-13T16:08Z', '2028-01-12T04:02Z', '2028-02-10T15:03Z', '2028-03-11T01:05Z', '2028-04-09T10:26Z', '2028-05-08T19:48Z', '2028-06-07T06:08Z', '2028-07-06T18:10Z', '2028-08-05T08:09Z', '2028-09-03T23:47Z', '2028-10-03T16:24Z', '2028-11-02T09:17Z', '2028-12-02T01:40Z', '2028-12-31T16:48Z'];

test('Vollmond ist an genau einem Kalendertag, zwei Jahre lang verglichen', () => {
  const day = (date) => [date.getFullYear(), date.getMonth(), date.getDate()].join('-');
  const expected = new Set(MOONS.map((moon) => day(new Date(moon))));
  for (let date = new Date(2027, 0, 1, 12); date.getFullYear() < 2029; date.setDate(date.getDate() + 1)) {
    for (const hour of [0, 12, 23]) {
      const now = new Date(date.getFullYear(), date.getMonth(), date.getDate(), hour, 59);
      const found = of(now)?.key;
      if (Object.values(DAYS).includes(found)) continue;
      assert.equal(found === 'fullmoon', expected.has(day(now)), String(now));
    }
  }
});

test('Neujahr, Weltkatzentag und Halloween haben jedes Jahr ihren Tag', () => {
  for (const year of [2027, 2028, 2040]) {
    assert.equal(key(year, 1, 1), 'newyear');
    assert.equal(key(year, 8, 8), 'catday');
    assert.equal(key(year, 10, 31, 0), 'halloween');
    assert.equal(key(year, 10, 31, 23), 'halloween');
  }
  assert.equal(key(2026, 12, 31), null);
  assert.equal(key(2027, 11, 1), null);
});

test('Jeder Anlass hat einen Spruch und außer Neujahr eine Rückseite', () => {
  for (const [month, day] of [...Object.keys(DAYS).map((date) => date.split('-').map(Number)), [1, 22]]) {
    const { key: name, text } = of(new Date(2027, month - 1, day, 14));
    assert.ok(text.length > 20 && text.length < 110, text);
    assert.equal(existsSync(new URL(`site/cards/back-${name}.svg`, root)), name !== 'newyear', name);
    assert.equal(BACKS.includes(name), name !== 'newyear', name);
  }
  const moons = new Set(MOONS.map((moon) => of(new Date(moon)).text));
  assert.equal(moons.size, 3, 'die Sprüche zum Vollmond wechseln sich ab');
});
