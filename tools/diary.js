// npm run diary: siehe tools/stock.py. „look“ malt die Comics der genannten Tage auf ein Bild, .cache/diary.png.
import { execFileSync } from 'node:child_process';
import { launch } from './browser.js';

const root = new URL('../', import.meta.url);
const [command = 'status', ...rest] = process.argv.slice(2);
const stock = (...args) => execFileSync('python3', ['tools/stock.py', ...args], { cwd: root, encoding: 'utf8', maxBuffer: 1e8 }).trim();

if (command === 'look') {
  const rows = Object.entries(JSON.parse(stock('svg', ...rest))).map(([day, panels]) => `<h2>${day}</h2><p>${panels.join('')}</p>`);
  const browser = await launch();
  const page = await browser.newPage({ viewport: { width: 1200, height: 600 } });
  // Jedes Bild hat einen Ausschnitt namens „c“, für alle gleich groß.
  await page.setContent(`<style>body { margin: 8px; font: 20px sans-serif; } p { display: flex; flex-wrap: wrap; gap: 8px; margin: 0; }</style>${rows.join('')}`);
  await page.screenshot({ path: '.cache/diary.png', fullPage: true });
  await browser.close();
  console.log('.cache/diary.png');
} else console.log(stock(command, ...rest));
