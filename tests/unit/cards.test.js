// Prüft Kartentexte und die daraus gebauten Dateien.
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { LANGS, dataOf, homeOf } from '../languages.js';

const root = new URL('../../', import.meta.url);
const read = (path) => readFileSync(new URL(path, root), 'utf8');
const table = (lang) => {
  const [head, ...lines] = read(`data/cards/${lang}.tsv`).trimEnd().split('\n').map((line) => line.split('\t'));
  return lines.map((line) => Object.fromEntries(head.map((key, i) => [key, line[i]])));
};
const tables = Object.fromEntries(LANGS.map((lang) => [lang, table(lang)]));
const cards = tables.de;
const CAT = { de: 'Deine Katze ', en: 'Your cat ', fr: 'Ton chat ', es: 'Tu gato ', pt: 'Seu gato ', it: 'Il tuo gatto ' };
const FIELDS = ['name', 'quote', 'meaning', 'detail', 'question', 'cat', 'both'];

test('78 Karten: 22 große und je 14 in vier Farben', () => {
  assert.equal(cards.length, 78);
  assert.equal(new Set(cards.map(({ id }) => id)).size, 78);
  assert.equal(cards.filter(({ id }) => /^\d\d-/.test(id)).length, 22);
  for (const suit of ['staebe', 'kelche', 'schwerter', 'muenzen']) {
    assert.equal(cards.filter(({ id }) => new RegExp(`^${suit}-\\d\\d$`).test(id)).length, 14, suit);
  }
});

test('Jede Karte hat vollständige Texte in jeder Sprache', () => {
  for (const [lang, list] of Object.entries(tables)) {
    assert.deepEqual(list.map(({ id }) => id), cards.map(({ id }) => id), lang);
    for (const card of list) {
      for (const field of FIELDS) assert.ok(card[field] && card[field] === card[field].trim() && !/ {2}|\.\.$/.test(card[field]), `${card.id}: ${lang}, ${field} fehlt oder hat Leerraum`);
      for (const field of FIELDS.filter((one) => one !== 'name')) assert.match(card[field], /[.?!]$/, `${card.id}: ${lang}, ${field} endet ohne Satzzeichen`);
      assert.match(card.question, /\?$/, `${card.id}: ${lang}, Frage ohne Fragezeichen`);
      assert.ok(card.cat.startsWith(CAT[lang]), `${card.id}: ${lang}, cat`);
      const words = card.detail.split(' ').length;
      assert.ok(words >= 35 && words <= 100, `${card.id}: ${lang}, detail hat ${words} Wörter`);
    }
  }
});

test('Spanische Fragen und Ausrufe beginnen auch mit einem Zeichen', () => {
  for (const text of (tables.es ?? []).flatMap((card) => Object.values(card))) for (const [start, end] of ['¿?', '¡!']) assert.equal(text.split(start).length, text.split(end).length, text);
});

test('Kein Text kommt doppelt vor', () => {
  for (const [lang, list] of Object.entries(tables)) for (const field of FIELDS) assert.equal(new Set(list.map((card) => card[field])).size, list.length, `${lang}: ${field}`);
});

test('Die Kartendaten der Website entsprechen den Tabellen', () => {
  const plain = (text) => text.replaceAll('\u00a0', ' '); // geschützte Leerzeichen im Französischen
  for (const [lang, list] of Object.entries(tables)) {
    const { DECK, LABELS } = dataOf(lang);
    assert.deepEqual(DECK.map(({ id, texts }) => [id, ...texts.map(plain)].join('|')), list.map((card) => [card.id, ...FIELDS.map((field) => card[field])].join('|')));
    for (const { id, path } of DECK) assert.ok(existsSync(new URL(`site/${homeOf(lang)}${LABELS.page.cards}/${path}/index.html`, root)), `${lang}: ${id}`);
  }
});

test('Zu jeder Karte gibt es ein Bild je Sprache und eine Vorlage', () => {
  for (const { id } of cards) {
    for (const folder of [...LANGS, 'own']) assert.ok(existsSync(new URL(`site/cards/${folder}/${id}.svg`, root)), `${folder}/${id}`);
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
