// Sprachen der gebauten Website, erkannt an ihren Kartentexten. Eine neue Sprache prüfen die Tests damit von selbst.
import { readFileSync, readdirSync } from 'node:fs';
import vm from 'node:vm';

export const HOME = 'https://felinopia.com/';

const assets = new URL('../site/assets/', import.meta.url);
const found = readdirSync(assets).flatMap((file) => /^deck-(\w+)\.js$/.exec(file)?.[1] ?? []);
const ORDER = ['de', 'en', 'fr', 'es', 'pt', 'it'];
export const LANGS = [...ORDER.filter((lang) => found.includes(lang)), ...found.filter((lang) => !ORDER.includes(lang))];
export const TAG = Object.fromEntries(LANGS.map((lang) => [lang, lang === 'pt' ? 'pt-BR' : lang]));
export const languageOf = (page) => LANGS.find((lang) => page.startsWith(`${lang}/`)) ?? 'de';
export const homeOf = (lang) => (lang === 'de' ? '' : `${lang}/`);
// Über JSON, damit Vergleiche nicht an der fremden Umgebung scheitern
export const dataOf = (lang) => JSON.parse(JSON.stringify(vm.runInNewContext(`const window = {}; ${['deck', 'labels'].map((name) => readFileSync(new URL(`${name}-${lang}.js`, assets), 'utf8')).join('\n')}; window`)));
// Adressen aller Sprachen, wie sie im Kopf einer Seite stehen
export const translationsOf = (html, home) => Object.fromEntries([...html.matchAll(/<link rel="alternate" hreflang="([\w-]+)" href="([^"]+)">/g)].map(([, tag, url]) => [tag, url.replace(home, '')]));
