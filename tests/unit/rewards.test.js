// Belohnungen fürs Sammeln ohne Browser.
import test from 'node:test';
import assert from 'node:assert/strict';
import { dataOf, run, storage } from '../site.js';

const IDS = dataOf('de').DECK.map(({ id }) => id);
const dayAfter = (days) => new Date(Date.now() - days * 864e5);

// Album mit einer Karte je Tag, die letzte ist von heute. Nach 78 Karten geht es von vorn los.
function news(count) {
  const context = { localStorage: storage(new Map()), window: { Page: { fill: (text, values) => text.replace(/\{(\w+)\}/g, (_, key) => values[key]) } } };
  const { Days, Rewards } = run(['common.js', 'deck-de.js', 'labels-de.js', 'days.js', 'rewards.js'], context);
  for (let i = 0; i < count; i += 1) Days.keep(IDS[i % IDS.length], dayAfter(count - 1 - i));
  return Rewards.news();
}

test('Jede Belohnung wird nur an dem Tag gemeldet, an dem man sie erreicht', () => {
  const reported = Array.from({ length: 90 }, (_, i) => i + 1).filter((count) => news(count) !== null);
  assert.deepEqual(reported, [7, 30, 78]);
});
