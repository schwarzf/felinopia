'use strict';

// Die eigene Katze: Aussehen, Speicher, Link und das Einfärben der Kartenvorlagen aus cards/own/.
window.OwnCat = (() => {
  const WHITE = '#fffdf8';
  const CREAM = '#f3e6c8';
  const INK = '#0d1626';
  const GOLD = '#d9ae5a';

  // f Fell, l helle Stellen bei Tigern, e Ohren, s Streifen, m Maske und Pfoten, d abgewandte Beine
  const COATS = {
    ginger: { f: '#d8803a', p: '#e09a5e', l: '#f3e6c8', e: '#eeb49c', s: '#a4521f', m: '#8a4119', d: '#b9692c' },
    cream: { f: '#ecc48c', p: '#f3d8b0', l: '#fbf0da', e: '#eeb49c', s: '#c98f4f', m: '#9a6a3c', d: '#d3a86d' },
    brown: { f: '#94714c', p: '#ab8a66', l: '#dcc6a4', e: '#d9a79a', s: '#573d27', m: '#4a3222', d: '#765838' },
    grey: { f: '#a5acb8', p: '#bcc2cc', l: '#e8e6df', e: '#d9a79a', s: '#737b8b', m: '#565d6c', d: '#868e9d' },
    black: { f: '#1b2438', p: '#2a3550', l: '#2a3550', e: '#8c5a60', s: '#3d4a69', m: '#0c1322', d: '#121a2b' },
    white: { f: '#f7f0e2', p: '#fffdf8', l: '#fffdf8', e: '#eeb49c', s: '#d3c5aa', m: '#6b4c3d', d: '#d9cfba' },
  };
  const PATTERNS = ['plain', 'bib', 'tabby', 'tabbybib', 'patches', 'calico', 'mask'];
  const EYES = {
    green: ['#7fae72', '#7fae72'],
    yellow: ['#e8c04f', '#e8c04f'],
    copper: ['#c9742e', '#c9742e'],
    blue: ['#5fa3d0', '#5fa3d0'],
    odd: ['#5fa3d0', '#e2b750'],
  };
  const DEFAULT = { coat: 'ginger', pattern: 'tabby', eyes: 'green', name: '' };
  const MAX_NAME = 16;

  const cleanName = (name) => [...String(name ?? '').replace(/[\p{C}\p{Z}\s]+/gu, ' ').trim()].slice(0, MAX_NAME).join('').trim();
  const check = (cat) => (cat && Object.hasOwn(COATS, cat.coat) && PATTERNS.includes(cat.pattern) && Object.hasOwn(EYES, cat.eyes)
    ? { coat: cat.coat, pattern: cat.pattern, eyes: cat.eyes, name: cleanName(cat.name) } : null);

  const load = () => { try { return check(JSON.parse(localStorage.getItem('cat'))); } catch { return null; } };
  const save = (cat) => { try { localStorage.setItem('cat', JSON.stringify(check(cat))); return true; } catch { return false; } };
  const remove = () => { try { localStorage.removeItem('cat'); } catch { /* Speicher gesperrt: nichts zu löschen */ } };

  // Link: #19-sonne&cat=ginger.tabby.green&name=Minka
  const toHash = (id, cat) => `#${id}${cat ? `&cat=${cat.coat}.${cat.pattern}.${cat.eyes}${cat.name ? `&name=${encodeURIComponent(cat.name)}` : ''}` : ''}`;
  const fromHash = (hash) => {
    const [id, ...rest] = hash.slice(1).split('&');
    const values = new URLSearchParams(rest.join('&'));
    const [coat, pattern, eyes] = (values.get('cat') ?? '').split('.');
    return { id, cat: check({ coat, pattern, eyes, name: values.get('name') }) };
  };

  const colours = ({ coat, pattern, eyes }) => {
    const c = COATS[coat];
    const spotted = pattern === 'patches' || pattern === 'calico';
    const masked = pattern === 'mask';
    const body = spotted ? COATS.white : c;
    const dark = body === COATS.black;
    const light = { plain: c.p, tabby: c.l, mask: c.p }[pattern] ?? WHITE;
    const patch = coat === 'white' || (coat === 'black' && pattern === 'calico') ? COATS.ginger.f : c.f;
    const end = masked ? c.m : spotted ? patch : body.f;
    return {
      f: body.f, l: light, e: masked ? c.m : body.e, y1: EYES[eyes][0], y2: EYES[eyes][1], s: c.s,
      a: patch, b: pattern === 'calico' ? '#2b3146' : patch, m: c.m,
      line: dark ? GOLD : INK, wh: dark || masked ? CREAM : INK, mouth: masked || (dark && light !== WHITE) ? CREAM : INK,
      tail: end, paw: masked ? c.m : body.f, toe: masked ? c.m : light, far: masked ? c.m : body.d,
    };
  };

  const layers = ({ pattern }) => ({
    'l-s': pattern.startsWith('tabby'),
    'l-c': pattern === 'patches' || pattern === 'calico',
    'l-m': pattern === 'mask',
    'l-n': pattern !== 'mask',
  });

  const escapeXml = (text) => text.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);

  // Umrisse der Kartenschrift: Schriften aus der Seite gelten in Bildern nicht.
  const lettering = (font, text, y, size, maxWidth = 540) => {
    const chars = [...text];
    if (!chars.every((c) => font.glyphs[c])) {
      return `<text x="350" y="${y}" font-size="${size * 0.85}" font-family="Georgia, serif" text-anchor="middle" fill="${CREAM}"${chars.length > 11 ? ` textLength="${maxWidth}" lengthAdjust="spacingAndGlyphs"` : ''}>${escapeXml(text)}</text>`;
    }
    const gap = size * 0.05;
    const width = chars.reduce((sum, c) => sum + font.glyphs[c][0] * (size / font.upm) + gap, -gap);
    const shrink = Math.min(1, maxWidth / width);
    const scale = (size / font.upm) * shrink;
    let x = 350 - (width * shrink) / 2;
    return `<g fill="${CREAM}">${chars.map((c) => {
      const [advance, path] = font.glyphs[c];
      const at = x;
      x += advance * scale + gap * shrink;
      return path && `<path transform="translate(${at.toFixed(1)} ${y}) scale(${scale.toFixed(4)} ${(-scale).toFixed(4)})" d="${path}"/>`;
    }).join('')}</g>`;
  };

  const cache = new Map();
  const get = (url, type) => {
    if (!cache.has(url)) {
      const request = fetch(`${url}?v=${document.body.dataset.version}`).then((r) => { if (!r.ok) throw new Error(`${r.status} ${url}`); return r[type](); });
      request.catch(() => cache.delete(url));
      cache.set(url, request);
    }
    return cache.get(url);
  };

  // Setzt Farben und Muster der Katze in eine Vorlage ein und hängt etwas an.
  const dress = (template, cat, extra = '') => {
    const palette = colours(cat);
    const visible = layers(cat);
    const hidden = Object.keys(visible).filter((name) => !visible[name]).map((name) => `.${name}`).join();
    const svg = template
      .replace(/var\(--(\w+)\)/g, (_, key) => palette[key])
      .replace('</svg>', () => `<style>${hidden}{display:none}</style>${extra}</svg>`);
    return `data:image/svg+xml,${encodeURIComponent(svg)}`;
  };

  // Nur die Katze, ohne Karte: ganz, das Gesicht oder die Augen.
  const VIEWS = { body: '-136 -440 364 452', face: '-118 -440 236 200', eyes: '-62 -348 124 64' };
  const portrait = async (base, cat, view) => {
    const template = await get(`${base}cards/own/cat.svg`, 'text');
    return dress(template.replace(/viewBox="[^"]+"/, `viewBox="${VIEWS[view]}"`), cat);
  };

  // Liefert die Karte als Bildadresse. cardName steht klein unter dem Namen der Katze.
  const render = async (base, id, cat, cardName) => {
    const [template, font] = await Promise.all([get(`${base}cards/own/${id}.svg`, 'text'), get(`${base}assets/letters.json`, 'json')]);
    const title = cat.name && cardName
      ? lettering(font, cat.name, 1094, 54) + lettering(font, cardName, 1144, 36, 480)
      : lettering(font, cat.name || cardName, 1116, 60);
    return dress(template, cat, title);
  };

  return { COATS, PATTERNS, EYES, DEFAULT, cleanName, load, save, remove, toHash, fromHash, render, portrait };
})();
