// Die gebaute Website für alle Tests: Dateien, Seiten, Sprachen und ihre Skripte ohne Browser.
import { readFileSync, readdirSync } from 'node:fs';
import vm from 'node:vm';

export const HOME = 'https://felinopia.com/';

export const root = new URL('../', import.meta.url);
export const site = new URL('site/', root);
export const read = (path) => readFileSync(new URL(path, site), 'utf8');
// Adressen aller Seiten in einem Ordner, die Startseite ist ''
export const pagesIn = (folder) => readdirSync(folder, { recursive: true }).map((file) => file.replaceAll('\\', '/')).filter((file) => file.endsWith('index.html')).map((file) => file.slice(0, -'index.html'.length));

// Führt Skripte aus assets/ ohne Browser aus und liefert ihr window. storage bildet den Speicher des Browsers nach.
export const run = (files, context = {}) => {
  const all = { window: {}, ...context };
  for (const file of files) vm.runInNewContext(read(`assets/${file}`), all);
  return all.window;
};
export const storage = (store) => ({ getItem: (key) => store.get(key) ?? null, setItem: (key, value) => store.set(key, value), removeItem: (key) => store.delete(key) });
// Über JSON, damit Vergleiche nicht an der fremden Umgebung scheitern
export const plain = (value) => JSON.parse(JSON.stringify(value));

// Sprachen erkennt man an den Kartentexten. Eine neue Sprache prüfen die Tests damit von selbst.
const found = readdirSync(new URL('assets/', site)).flatMap((file) => /^deck-(\w+)\.js$/.exec(file)?.[1] ?? []);
const ORDER = ['de', 'en', 'fr', 'es', 'pt', 'it'];
export const LANGS = [...ORDER.filter((lang) => found.includes(lang)), ...found.filter((lang) => !ORDER.includes(lang))];
export const TAG = Object.fromEntries(LANGS.map((lang) => [lang, lang === 'pt' ? 'pt-BR' : lang]));
export const languageOf = (page) => LANGS.find((lang) => page.startsWith(`${lang}/`)) ?? 'de';
export const homeOf = (lang) => (lang === 'de' ? '' : `${lang}/`);
export const dataOf = (lang) => plain(run([`deck-${lang}.js`, `labels-${lang}.js`]));
// Adressen aller Sprachen, wie sie im Kopf einer Seite stehen
export const translationsOf = (html, home) => Object.fromEntries([...html.matchAll(/<link rel="alternate" hreflang="([\w-]+)" href="([^"]+)">/g)].map(([, tag, url]) => [tag, url.replace(home, '')]));
