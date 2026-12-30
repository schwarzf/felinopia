// Zeichnet die App-Symbole aus dem gebauten favicon.svg. Nur nötig, wenn sich das Gesicht ändert: node tools/icons.js
import { mkdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const folder = (path) => fileURLToPath(new URL(path, import.meta.url));
const icons = folder('../src/assets/icons');
const face = `data:image/svg+xml;base64,${readFileSync(folder('../site/assets/favicon.svg')).toString('base64')}`;
// Android schneidet maskierbare Symbole rund zu, deshalb ist das Gesicht dort kleiner.
const sizes = [['app-192', 192, 0.9], ['app-512', 512, 0.9], ['maskable-512', 512, 0.74], ['apple-touch-icon', 180, 0.9]];

mkdirSync(icons, { recursive: true });
const browser = await chromium.launch({ executablePath: process.env.BROWSER_PATH });
for (const [name, size, scale] of sizes) {
  const page = await browser.newPage({ viewport: { width: size, height: size } });
  await page.setContent(`<body style="margin:0;height:100vh;background:#15233f"><img src="${face}" style="position:absolute;inset:0;margin:auto;width:${size * scale}px;height:${size * scale}px">`);
  await page.waitForFunction(() => document.images[0].complete);
  await page.screenshot({ path: `${icons}/${name}.png` });
}
await browser.close();
