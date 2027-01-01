// Die alte Adresse leitet auf dieselbe Seite der neuen weiter. Beide sind echt, die Antworten kommen aus den gebauten Ordnern.
import test, { after } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { extname } from 'node:path';
import { HOME, site } from '../site.js';
import { buildOldSite } from '../old-site.js';
import { browser, types } from './helpers.js';

const OLD = 'https://schwarzf.github.io/katzentarot/';
const { folder, remove } = buildOldSite();
after(remove);

async function visitor(t, options = {}) {
  const context = await browser.newContext({ locale: 'de-DE', ...options });
  context.setDefaultTimeout(8000);
  t.after(() => context.close());
  for (const [address, root] of [[OLD, folder], [HOME, site]]) {
    await context.route(`${address}**`, (route) => {
      const path = new URL(route.request().url()).pathname.slice(new URL(address).pathname.length);
      const wanted = new URL(path + (path === '' || path.endsWith('/') ? 'index.html' : ''), root);
      const file = existsSync(wanted) ? wanted : new URL('404.html', root);
      return existsSync(file) ? route.fulfill({ body: readFileSync(file), contentType: types[extname(file.pathname)] }) : route.fulfill({ status: 404, contentType: 'text/html', body: '' });
    });
  }
  await context.route(/besuch\.gif/, (route) => route.abort()); // Unter der echten Adresse zählt die Website mit, Tests sollen das nicht.
  return context.newPage();
}
const follow = async (page, path, target = path) => {
  await page.goto(OLD + path, { waitUntil: 'commit' });
  await page.waitForURL(HOME + target);
};

test('Alte Links führen zur selben Seite, auch mit Karte und eigener Katze', async (t) => {
  const page = await visitor(t);
  for (const path of ['', 'en/', 'karten/die-sonne/', '#19-sonne&cat=black.bib.green&name=Minka', 'drei-karten/#19-sonne,00-narr,kelche-03', 'gibt/es/nicht/']) await follow(page, path);
  await follow(page, 'karten/index.html', 'karten/');
});

test('Ohne JavaScript leitet die alte Adresse trotzdem weiter', async (t) => {
  const page = await visitor(t, { javaScriptEnabled: false });
  await follow(page, 'karten/');
  assert.equal(await page.locator('h1').innerText(), 'Alle Karten');
});
