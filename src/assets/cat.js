'use strict';

// Die eigene Katze: Aussehen, Speicher, Link und das Einfärben der Kartenvorlagen aus cards/own/.
window.OwnCat = (() => {
  const { readData, write, writeData } = window.Common;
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
  const PATTERNS = ['plain', 'bib', 'tabby', 'tabbybib', 'spotted', 'marbled', 'patches', 'calico', 'tortie', 'mask'];
  const HAIR = ['short', 'long'];
  const AGES = ['adult', 'kitten'];
  // Zweite Farbe im Schildpattfell
  const SECOND = { ginger: '#2b3146', cream: '#8f96a5', brown: '#d8803a', grey: '#ecc48c', black: '#d8803a', white: '#d8803a' };
  const EYES = {
    green: ['#7fae72', '#7fae72'],
    yellow: ['#e8c04f', '#e8c04f'],
    copper: ['#c9742e', '#c9742e'],
    blue: ['#5fa3d0', '#5fa3d0'],
    odd: ['#5fa3d0', '#e2b750'],
  };
  // Halstuch und Hut verdient man sich im Album (rewards.js).
  const DEFAULT = { coat: 'ginger', pattern: 'tabby', eyes: 'green', hair: 'short', age: 'adult', scarf: false, hat: false, name: '' };
  const MAX_NAME = 16;

  const cleanName = (name) => [...String(name ?? '').replace(/[\p{C}\p{Z}\s]+/gu, ' ').trim()].slice(0, MAX_NAME).join('').trim();
  // Felllänge, Alter, Halstuch und Hut fehlen bei älteren Links und gespeicherten Katzen.
  const check = (cat) => {
    if (!cat) return null;
    const { coat, pattern, eyes, hair = 'short', age = 'adult' } = cat;
    const known = Object.hasOwn(COATS, coat) && PATTERNS.includes(pattern) && Object.hasOwn(EYES, eyes) && HAIR.includes(hair) && AGES.includes(age);
    return known ? { coat, pattern, eyes, hair, age, scarf: cat.scarf === true, hat: cat.hat === true, name: cleanName(cat.name) } : null;
  };

  // Platz 0 ist die Hauptkatze, Platz 1 eine zweite für die Legung mit zwei Katzen.
  const KEYS = ['cat', 'cat-2'];
  const load = (slot = 0) => check(readData(KEYS[slot]));
  const save = (cat, slot = 0) => writeData(KEYS[slot], check(cat));
  const remove = (slot = 0) => write(KEYS[slot], null);

  // Link: #19-sonne&cat=ginger.tabby.green.long.kitten&name=Minka, die zweite Katze steht in cat2 und name2.
  const looks = ({ coat, pattern, eyes, hair, age, scarf, hat }) => [coat, pattern, eyes, hair === 'long' && hair, age === 'kitten' && age, scarf && 'scarf', hat && 'hat'].filter(Boolean).join('.');
  const toHash = (id, ...cats) => {
    const parts = cats.map((cat, slot) => {
      if (!cat) return '';
      const n = slot > 0 ? slot + 1 : '';
      const name = cat.name ? `&name${n}=${encodeURIComponent(cat.name)}` : '';
      return `&cat${n}=${looks(cat)}${name}`;
    });
    return `#${id}${parts.join('')}`;
  };
  const readLooks = (text, name) => {
    const [coat, pattern, eyes, ...extras] = (text ?? '').split('.');
    const has = (extra) => extras[0] === extra && Boolean(extras.shift());
    const hair = has('long') ? 'long' : undefined;
    const age = has('kitten') ? 'kitten' : undefined;
    const [scarf, hat] = [has('scarf'), has('hat')];
    return extras.length ? null : check({ coat, pattern, eyes, hair, age, scarf, hat, name });
  };
  const fromHash = (hash) => {
    const [id, ...rest] = hash.slice(1).split('&');
    const values = new URLSearchParams(rest.join('&'));
    const [cat, second] = ['', '2'].map((n) => readLooks(values.get(`cat${n}`), values.get(`name${n}`)));
    return { id, cat, second };
  };

  // Für die Sicherung: alle Katzen als Text wie im Link. Übernommen werden nur solche, deren Platz noch frei ist.
  const toText = () => (KEYS.some((_, slot) => load(slot)) ? toHash('', ...KEYS.map((_, slot) => load(slot))) : '');
  const fromText = (text) => { const { cat, second } = fromHash(String(text)); return cat || second ? [cat, second] : []; };
  const missing = (cats) => cats.map((cat, slot) => ({ cat, slot })).filter(({ cat, slot }) => cat && !load(slot));
  const add = (cats) => missing(cats).every(({ cat, slot }) => save(cat, slot));

  // Kätzchen: großer Kopf, große Augen, kleiner Körper
  const proportions = (age) => (age === 'kitten' ? { head: 1.24, eye: 1.24, size: 0.8 } : { head: 1, eye: 1, size: 1 });

  // Linien, die auf dunklem Fell hell sein müssen
  const strokes = (isDark, isMasked, light) => {
    const onDark = isDark || isMasked;
    const darkMouth = isMasked || (isDark && light !== WHITE);
    return { line: isDark ? GOLD : INK, wh: onDark ? CREAM : INK, mouth: darkMouth ? CREAM : INK };
  };

  const colours = ({ coat, pattern, eyes, age }) => {
    const c = COATS[coat];
    const isSpotted = pattern === 'patches' || pattern === 'calico';
    const isMasked = pattern === 'mask';
    const body = isSpotted ? COATS.white : c;
    const light = { plain: c.p, tabby: c.l, spotted: c.l, marbled: c.l, tortie: c.p, mask: c.p }[pattern] ?? WHITE;
    const patch = coat === 'white' || (coat === 'black' && pattern === 'calico') ? COATS.ginger.f : c.f;
    // Ohren, Schwanz und Pfoten: bei Siamkatzen dunkel abgesetzt
    const points = isMasked ? { e: c.m, tail: c.m, paw: c.m, toe: c.m, far: c.m } : { e: body.e, tail: isSpotted ? patch : body.f, paw: body.f, toe: light, far: body.d };
    return {
      f: body.f, l: light, y1: EYES[eyes][0], y2: EYES[eyes][1], s: c.s, a: patch, b: pattern === 'calico' ? '#2b3146' : patch, m: c.m, t: SECOND[coat],
      ...points, ...strokes(body === COATS.black, isMasked, light), ...proportions(age),
    };
  };

  const layers = ({ pattern, hair, scarf, hat, age }) => ({
    'l-o': age === 'adult',
    'l-k': age === 'kitten',
    'l-f': ['tabby', 'tabbybib', 'spotted', 'marbled'].includes(pattern),
    'l-d': pattern === 'spotted',
    'l-w': pattern === 'marbled',
    'l-t': pattern === 'tortie',
    'l-h': hair === 'long',
    'l-s': pattern.startsWith('tabby'),
    'l-c': pattern === 'patches' || pattern === 'calico',
    'l-m': pattern === 'mask',
    'l-n': pattern !== 'mask',
    'x-s': scarf,
    'x-h': hat,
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
  const download = async (url, type) => {
    const response = await fetch(`${url}?v=${document.body.dataset.version}`);
    if (!response.ok) throw new Error(`${response.status} ${url}`);
    return response[type]();
  };
  const get = (url, type) => {
    if (!cache.has(url)) {
      const request = download(url, type);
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
  const view = (kind, { age, hair }) => {
    if (kind === 'body') return '-150 -440 378 452';
    const { head, size } = proportions(age);
    const around = (top, width, height) => [-width / 2, top, width, height].map((n) => (n * size).toFixed(1)).join(' ');
    const face = hair === 'long' ? 232 : 200;
    return kind === 'face' ? around(-380 - 60 * head, 236 * head, face * head) : around(-380 + 61 * head - 29 * head, 124 * head, 64 * head);
  };
  const portrait = async (base, cat, kind) => {
    const template = await get(`${base}cards/own/cat.svg`, 'text');
    return dress(template.replace(/viewBox="[^"]+"/, `viewBox="${view(kind, cat)}"`), cat);
  };

  // Liefert die Karte als Bildadresse. cardName steht klein unter dem Namen der Katze.
  const render = async (base, id, cat, cardName) => {
    const [template, font] = await Promise.all([get(`${base}cards/own/${id}.svg`, 'text'), get(`${base}assets/letters.json`, 'json')]);
    const title = cat.name && cardName
      ? lettering(font, cat.name, 1094, 54) + lettering(font, cardName, 1144, 36, 480)
      : lettering(font, cat.name || cardName, 1116, 60);
    return dress(template, cat, title);
  };

  return { COATS, PATTERNS, EYES, HAIR, AGES, DEFAULT, cleanName, load, save, remove, toHash, fromHash, toText, fromText, missing, add, render, portrait };
})();
