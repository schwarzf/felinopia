// Prüft alles in einem Zug: bauen, ESLint, Ruff, Vorschaubilder und Tests. Gezeigt werden nur Fehler und je Schritt eine Zeile.
//   npm run check              alles
//   npm run check sound day    nur diese Themen, also tests/*/sound.test.js und tests/*/day.test.js
//   npm run check -- --quick   ohne Browser
// Auf GitHub: --browser nur Bau und Browsertests, --part=1/4 davon ein Viertel. BROWSER wählt chromium, webkit oder firefox.
import { spawn } from 'node:child_process';
import { readdirSync } from 'node:fs';
import { availableParallelism } from 'node:os';

const root = new URL('../', import.meta.url);
const args = process.argv.slice(2);
const topics = args.filter((arg) => !arg.startsWith('--'));
const filesOf = (kind) => readdirSync(new URL(`tests/${kind}/`, root)).filter((file) => file.endsWith('.test.js') && (!topics.length || topics.includes(file.split('.')[0]))).map((file) => `tests/${kind}/${file}`);

// Startet ein Programm und zeigt seine Ausgabe erst am Ende, damit sich die Schritte nicht vermischen.
// Getestet wird auch, was in Taros Tagebuch erst noch erscheint. So fällt ein Fehler nicht erst am Morgen auf.
const env = { DIARY_NOW: '2099-01-01T12:00', ...process.env };
const run = (name, command, ...rest) => new Promise((done) => {
  const child = spawn(command, rest, { cwd: root, env });
  let output = '';
  for (const stream of [child.stdout, child.stderr]) stream.on('data', (data) => { output += data; });
  child.on('error', () => done({ name, ok: false, output: `${command} fehlt, siehe README.md` }));
  child.on('close', (code) => done({ name, ok: code === 0, output: output.trim() }));
}).then((result) => {
  console.log(`${result.ok ? '✔' : '✖'} ${result.name}${result.output ? `: ${result.output}` : ''}`);
  return result.ok;
});
const tests = (name, files, parallel, ...options) => files.length && run(name, process.execPath, '--test', ...options, `--test-concurrency=${parallel}`, '--test-reporter=./tests/reporter.js', ...files);

const onlyBrowser = args.includes('--browser');
const part = args.find((arg) => arg.startsWith('--part='))?.slice('--part='.length);
const unit = onlyBrowser ? [] : filesOf('unit');
const browser = args.includes('--quick') ? [] : filesOf('browser');
if (topics.length && !unit.length && !browser.length) {
  console.error(`Kein Test zu ${topics.join(', ')}. Themen: ${[...new Set(['unit', 'browser'].flatMap((kind) => readdirSync(new URL(`tests/${kind}/`, root)).map((file) => file.split('.')[0])))].join(', ')}`);
  process.exit(1);
}
const cores = availableParallelism();
// Chromium wartet viel, deshalb laufen mehr Tests als Kerne. WebKit und Firefox malen langsamer und kämen damit ins Stocken. Die Hälfte der Kerne bleibt für die Browser selbst.
const atOnce = (process.env.BROWSER ?? 'chromium') === 'chromium' ? cores + 2 : Math.max(1, Math.floor(cores / 2));
const results = await run('Bau', 'python3', 'tools/build.py') && await Promise.all([
  onlyBrowser || run('ESLint', process.execPath, 'node_modules/eslint/bin/eslint.js', '--max-warnings=0', '--cache', '--cache-location=.cache/eslint', '.'),
  onlyBrowser || run('Tagebuch', 'python3', 'tools/stock.py'),
  onlyBrowser || run('Ruff', 'ruff', 'check', '-q', 'tools', 'data', 'video'),
  onlyBrowser || topics.length || args.includes('--quick') || run('Vorschaubilder', process.execPath, 'tools/previews.js'),
  tests('Unit', unit, cores),
  tests('Browser', browser, atOnce, ...(part ? [`--test-shard=${part}`] : [])),
]);
process.exit(results && !results.includes(false) ? 0 : 1);
