// Textdateien aller Sprachen: Zeile für Zeile gleich aufgebaut, damit man eine Stelle in allen Sprachen zugleich findet und ändert.
import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync, readdirSync } from 'node:fs';
import { LANGS, root } from '../site.js';

const linesOf = (path) => readFileSync(new URL(path, root), 'utf8').split('\n');
const keyOf = (line) => /^\s*(?:\w+=|'[^']*': )?/.exec(line)[0];
const find = (text) => execFileSync('python3', ['tools/find.py', text], { cwd: root, encoding: 'utf8' });

test('Jeder Text der Seiten steht in allen Sprachen in derselben Zeile', () => {
  const german = linesOf('tools/texts/de.py').map(keyOf);
  for (const lang of LANGS) assert.deepEqual(linesOf(`tools/texts/${lang}.py`).map(keyOf), german, lang);
});

test('Jeder Tagebucheintrag hat in allen Sprachen gleich viele Zeilen', () => {
  for (const day of readdirSync(new URL('data/diary/', root))) {
    const counts = LANGS.map((lang) => linesOf(`data/diary/${day}/${lang}.md`).length);
    assert.equal(new Set(counts).size, 1, `${day}: ${counts}`);
  }
});

test('Die Suche zeigt eine Stelle in allen Sprachen', () => {
  for (const [text, path] of [['Karte teilen', 'tools/texts/'], ['Die Hohepriesterin', 'data/cards/'], ['Teil 1: aufs Regal', 'data/diary/2026-12-31/']]) {
    const found = find(text);
    for (const lang of LANGS) assert.match(found, new RegExp(`${path}${lang}\\.\\w+: \\S`), `${text}, ${lang}`);
  }
  assert.match(find('gibt es bestimmt nirgends'), /^Nichts gefunden/);
});
