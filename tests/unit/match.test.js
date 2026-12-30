// Prüft, welche Karten beim Quiz herauskommen, mit allen 4096 möglichen Antworten.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { LANGS, homeOf } from '../languages.js';

const read = (path) => readFileSync(new URL(`../../site/${path}`, import.meta.url), 'utf8');
const context = { window: {} };
vm.runInNewContext(read('assets/match.js'), context);
const { best } = context.window.Match;
const quizOf = (path) => {
  const page = read(path);
  return {
    weights: [...page.matchAll(/data-weight="(\d+)"/g)].map(([, weight]) => Number(weight)),
    cards: [...page.matchAll(/data-id="([\w-]+)" data-answers="(\d+)"/g)].map(([, id, answers]) => ({ id, answers })),
    page,
  };
};
const { weights, cards, page } = quizOf('quiz/index.html');

test('Wer genau wie eine Karte antwortet, bekommt sie', () => {
  assert.equal(cards.length, 21);
  assert.equal(weights.length, 6);
  for (const { id, answers } of cards) {
    assert.match(answers, /^[0-3]{6}$/);
    assert.equal(best(cards, [...answers], weights).id, id);
  }
});

test('Jede Karte kommt vor, keine drängt sich vor, „Der Tod“ ist nicht dabei', () => {
  const counts = new Map(cards.map(({ id }) => [id, 0]));
  for (let n = 0; n < 4 ** 6; n += 1) {
    const { id } = best(cards, [...n.toString(4).padStart(6, '0')], weights);
    counts.set(id, counts.get(id) + 1);
  }
  for (const [id, count] of counts) assert.ok(count > 0.02 * 4096 && count < 0.08 * 4096, `${id}: ${count}`);
  assert.ok(!counts.has('13-tod'));
});

test('Das Quiz ist in jeder Sprache gleich aufgebaut', () => {
  const answers = (html) => [...html.matchAll(/<div class="answers">(.*?)<\/div>/gs)].map(([, list]) => list.match(/<button/g).length);
  assert.deepEqual(answers(page), [4, 4, 4, 4, 4, 4]);
  for (const lang of LANGS) {
    const other = quizOf(`${homeOf(lang)}quiz/index.html`);
    assert.deepEqual([other.weights, other.cards, answers(other.page)], [weights, cards, answers(page)], lang);
  }
});
