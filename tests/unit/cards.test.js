// Prüft Kartentexte und die daraus gebauten Dateien.
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import vm from 'node:vm';

const root = new URL('../../', import.meta.url);
const read = (path) => readFileSync(new URL(path, root), 'utf8');
const [head, ...lines] = read('data/cards.tsv').trimEnd().split('\n').map((line) => line.split('\t'));
const cards = lines.map((line) => Object.fromEntries(head.map((key, i) => [key, line[i]])));
const FIELDS = ['name', 'quote', 'meaning', 'detail', 'question', 'cat', 'both'];

test('78 Karten: 22 große und je 14 in vier Farben', () => {
  assert.equal(cards.length, 78);
  assert.equal(new Set(cards.map(({ id }) => id)).size, 78);
  assert.equal(cards.filter(({ id }) => /^\d\d-/.test(id)).length, 22);
  for (const suit of ['staebe', 'kelche', 'schwerter', 'muenzen']) {
    assert.equal(cards.filter(({ id }) => new RegExp(`^${suit}-\\d\\d$`).test(id)).length, 14, suit);
  }
});

test('Jede Karte hat vollständige Texte in beiden Sprachen', () => {
  for (const card of cards) {
    for (const lang of ['de', 'en']) {
      for (const field of FIELDS) {
        const text = card[`${lang}_${field}`];
        assert.ok(text && text === text.trim(), `${card.id}: ${lang}_${field} fehlt oder hat Leerraum am Rand`);
      }
      assert.match(card[`${lang}_question`], /\?$/, `${card.id}: Frage ohne Fragezeichen`);
      assert.ok(card[`${lang}_cat`].startsWith(lang === 'de' ? 'Deine Katze ' : 'Your cat '), `${card.id}: ${lang}_cat`);
      const words = card[`${lang}_detail`].split(' ').length;
      assert.ok(words >= 35 && words <= 100, `${card.id}: ${lang}_detail hat ${words} Wörter`);
    }
  }
});

test('Kein Text kommt doppelt vor', () => {
  for (const key of head) {
    assert.equal(new Set(cards.map((card) => card[key])).size, cards.length, key);
  }
});

test('Die Kartendaten der Website entsprechen der Tabelle', () => {
  const context = { window: {} };
  vm.runInNewContext(read('site/assets/deck.js'), context);
  const expected = cards.map((card) => ({
    id: card.id,
    ...Object.fromEntries(['de', 'en'].map((lang) => [lang, FIELDS.map((field) => card[`${lang}_${field}`])])),
    path: Object.fromEntries(['de', 'en'].map((lang) => [lang, card[`${lang}_name`].toLowerCase().replace(/[äöüß ]/g, (c) => ({ ä: 'ae', ö: 'oe', ü: 'ue', ß: 'ss', ' ': '-' })[c])])),
  }));
  assert.deepEqual(JSON.parse(JSON.stringify(context.window.DECK)), expected);
});

test('Zu jeder Karte gibt es drei Bilder', () => {
  for (const { id } of cards) {
    for (const folder of ['de', 'en', 'own']) assert.ok(existsSync(new URL(`site/cards/${folder}/${id}.svg`, root)), `${folder}/${id}`);
  }
});

test('Vorlagen für die eigene Katze nennen nur bekannte Farben und Muster', () => {
  for (const id of [...cards.map((card) => card.id), 'preview']) {
    const svg = read(`site/cards/own/${id}.svg`);
    const colours = new Set([...svg.matchAll(/var\(--(\w+)\)/g)].map((match) => match[1]));
    assert.ok(colours.has('f'), `${id}: keine umfärbbare Katze`);
    for (const colour of colours) assert.match(colour, /^(f|l|e|y1|y2|s|a|b|m|line|wh|mouth|tail|paw|toe|far|t|head|eye|size)$/, id);
    for (const [, layer] of svg.matchAll(/class="([^"]+)"/g)) assert.match(layer, /^(l-[scmnfdwthok]|x-[sh])$/, id);
  }
});
