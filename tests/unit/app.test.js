// Prüft Manifest, Symbole und Kalenderdateien der App.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { LANGS, TAG, dataOf, homeOf } from '../languages.js';

const HOME = 'https://schwarzf.github.io/katzentarot/';
const site = new URL('../../site/', import.meta.url);
const read = (path) => readFileSync(new URL(path, site), 'utf8');
const size = (path) => {
  const png = readFileSync(new URL(path, site));
  assert.equal(png.toString('latin1', 1, 4), 'PNG', path);
  return `${png.readUInt32BE(16)}x${png.readUInt32BE(20)}`;
};

test('Das Manifest beschreibt die App in jeder Sprache', () => {
  for (const lang of LANGS) {
    const start = homeOf(lang);
    const path = `assets/app-${lang}.webmanifest`;
    const manifest = JSON.parse(read(path));
    const resolve = (url) => new URL(url, HOME + path).href;
    assert.equal(manifest.lang, TAG[lang]);
    assert.equal(manifest.name, dataOf(lang).LABELS.picture.site);
    assert.ok(manifest.short_name.length <= 12, 'sonst kürzt der Startbildschirm den Namen');
    assert.equal(resolve(manifest.start_url), HOME + start);
    assert.equal(resolve(manifest.scope), HOME, 'beim Sprachwechsel bleibt man in der App');
    assert.equal(manifest.display, 'standalone');
    assert.ok(manifest.icons.some(({ purpose }) => purpose === 'maskable'));
    for (const { src, sizes, type } of manifest.icons) {
      assert.equal(type, 'image/png');
      assert.equal(size(resolve(src).slice(HOME.length)), sizes);
    }
    assert.ok(read(`${start}index.html`).includes(`assets/app-${lang}.webmanifest"`));
  }
  assert.equal(size('assets/icons/apple-touch-icon.png'), '180x180');
});

test('Die Kalenderdateien sind gültig und passen zur Auswahl', () => {
  const uids = new Set();
  for (const lang of LANGS) {
    const page = `${homeOf(lang)}app/`;
    const [, name] = /id="remind" href="([^"]+)0800\.ics"/.exec(read(`${page}index.html`));
    const folder = page + name;
    const files = readdirSync(new URL(folder, site)).sort();
    const offered = [...read(`${page}index.html`).matchAll(/<option value="(\d{4})"/g)].map(([, time]) => `${time}.ics`);
    assert.equal(files.length, 33);
    assert.deepEqual(offered, files);
    for (const file of files) {
      const text = read(folder + file);
      assert.doesNotMatch(text, /[^\r]\n/, `${file}: Zeilenende`);
      for (const line of text.split('\r\n')) assert.ok(Buffer.byteLength(line) <= 75, `${file}: ${line}`);
      const lines = text.replaceAll('\r\n ', '').split('\r\n');
      assert.deepEqual([lines[0], lines.at(-2), lines.at(-1)], ['BEGIN:VCALENDAR', 'END:VCALENDAR', '']);
      for (const part of ['VERSION:2.0', 'RRULE:FREQ=DAILY', 'BEGIN:VALARM', 'TRIGGER:PT0S', 'TRANSP:TRANSPARENT']) assert.ok(lines.includes(part), `${file}: ${part}`);
      assert.ok(lines.some((line) => line.startsWith('DTSTART:') && line.endsWith(`T${file.slice(0, 4)}00`)), file);
      assert.ok(lines.find((line) => line.startsWith('DESCRIPTION:')).includes(`${HOME}${homeOf(lang)}`));
      uids.add(lines.find((line) => line.startsWith('UID:')));
    }
  }
  assert.equal(uids.size, 33 * LANGS.length, 'jeder Eintrag hat eine eigene Kennung');
});
