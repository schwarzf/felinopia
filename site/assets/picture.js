'use strict';

// Malt aus Karten, Text und eigener Katze ein Bild zum Teilen.
window.Picture = (() => {
  const { lang, base } = window.Page;
  const SITE_NAME = { de: 'Katzentarot', en: 'Cat Tarot' }[lang];
  const ADDRESS = 'schwarzf.github.io/katzentarot';
  const WIDTH = 1080;
  // Bei Storys verdecken die Apps oben und unten einen Streifen, dort steht nichts Wichtiges.
  const FORMATS = { story: { height: 1920, top: 250, bottom: 1600 }, post: { height: 1350, top: 95, bottom: 1265 } };
  const [NIGHT, DEEP, GOLD, CREAM] = ['#1b2c4c', '#0b1222', '#e6b04f', '#f4e6c8'];

  const load = (src) => new Promise((done, fail) => {
    const image = new Image();
    image.onload = () => done(image);
    image.onerror = fail;
    image.src = src;
  });
  // Safari meldet ein Bild manchmal als geladen, bevor es sich zeichnen lässt. Ohne diese Prüfung fehlte die Karte dann auf dem Bild.
  const paintable = async (image) => {
    const pen = Object.assign(document.createElement('canvas'), { width: 8, height: 8 }).getContext('2d', { willReadFrequently: true });
    for (let attempt = 0; attempt < 40; attempt += 1) {
      pen.drawImage(image, 0, 0, 8, 8);
      if (pen.getImageData(4, 4, 1, 1).data[3] > 0) return image;
      await new Promise((done) => { setTimeout(done, 50); });
    }
    throw new Error('Karte lässt sich nicht zeichnen');
  };
  const pictureOf = async ({ id, name, owner }, cats) => {
    const cat = cats[owner];
    if (cat) {
      try { return await paintable(await load(await window.OwnCat.render(base, id, cat, name))); } catch { /* Vorlage nicht geladen: normale Karte */ }
    }
    return paintable(await load(`${base}cards/${lang}/${id}.svg`));
  };

  // Bricht Text um und verkleinert ihn, bis er in höchstens vier Zeilen passt.
  const layText = (pen, text, width) => {
    for (let size = 58; ; size -= 2) {
      pen.font = `${size}px Federo, Georgia, serif`;
      const lines = [''];
      for (const word of text.split(' ')) {
        const longer = `${lines.at(-1)} ${word}`.trim();
        if (pen.measureText(longer).width <= width) lines[lines.length - 1] = longer;
        else lines.push(word);
      }
      if (lines.length <= 4 || size <= 34) return { size, lines };
    }
  };

  // Bis zu vier Karten liegen nebeneinander, größere Legungen in Reihen zu fünf.
  const grid = (count, labelled) => {
    if (count > 4) return { columns: 5, widest: 176, label: 27, above: 58, gap: 16 };
    return { columns: count, widest: count > 1 ? 306 : 640, label: 38, above: labelled ? 62 : 0, gap: 26 };
  };

  const drawSky = (pen, height) => {
    const sky = pen.createLinearGradient(0, 0, 0, height);
    sky.addColorStop(0, NIGHT);
    sky.addColorStop(1, DEEP);
    pen.fillStyle = sky;
    pen.fillRect(0, 0, WIDTH, height);
    // Immer dieselben Sterne, gleichmäßig verstreut
    pen.fillStyle = CREAM;
    for (let i = 1; i <= 90; i += 1) {
      pen.globalAlpha = 0.15 + ((i * 7) % 10) / 22;
      pen.beginPath();
      pen.arc((i * 0.618034 % 1) * WIDTH, (i * 0.754878 % 1) * height, 1.5 + (i % 4) * 0.8, 0, 7);
      pen.fill();
    }
    pen.globalAlpha = 1;
    pen.strokeStyle = GOLD;
    for (const [inset, line] of [[34, 4], [48, 1.5]]) {
      pen.lineWidth = line;
      pen.strokeRect(inset, inset, WIDTH - 2 * inset, height - 2 * inset);
    }
  };

  // title ersetzt den Namen der Website, dann steht auch ihre Adresse nicht auf dem Bild.
  const paint = async ({ cards, text, cats, title }, format) => {
    const { height, top, bottom } = FORMATS[format];
    const [pictures] = await Promise.all([Promise.all(cards.map((card) => pictureOf(card, cats))), document.fonts.load('58px Federo').catch(() => {})]);
    const canvas = Object.assign(document.createElement('canvas'), { width: WIDTH, height });
    const pen = canvas.getContext('2d');
    drawSky(pen, height);
    pen.textAlign = 'center';
    const write = (words, x, y, size, color, maxWidth) => {
      pen.font = `${size}px Federo, Georgia, serif`;
      pen.fillStyle = color;
      pen.fillText(words, x, y, maxWidth);
    };
    write(title ?? SITE_NAME, WIDTH / 2, top + 58, 68, GOLD);
    if (!title) write(ADDRESS, WIDTH / 2, bottom, 38, GOLD);

    // Karten, Beschriftung und Text sitzen zusammen in der Mitte zwischen Titel und Adresse.
    const { size, lines } = layText(pen, text, 880);
    const labelled = cards.some(({ place }) => place);
    const { columns, widest, label, above, gap } = grid(cards.length, labelled);
    const rows = cards.length / columns;
    const below = 60 + lines.length * size * 1.3;
    const from = top + 100;
    const room = bottom - 75 - from;
    const cardWidth = Math.min(widest, ((room - below) / rows - above) * (700 / 1200));
    const cardHeight = cardWidth * (1200 / 700);
    const tall = rows * (above + cardHeight);
    const start = from + (room - tall - below) / 2;
    const left = (WIDTH - columns * cardWidth - (columns - 1) * gap) / 2;
    pictures.forEach((picture, i) => {
      const x = left + (i % columns) * (cardWidth + gap);
      const y = start + Math.floor(i / columns) * (above + cardHeight) + above;
      if (labelled) write(cards[i].place, x + cardWidth / 2, y - 0.42 * above, label, CREAM, cardWidth);
      pen.save();
      // Den Schatten wirft eine leere Karte: Aus dem Bild selbst berechnet Safari ihn sekundenlang und reagiert so lange nicht.
      Object.assign(pen, { shadowColor: 'rgba(0, 0, 0, .55)', shadowBlur: 36, shadowOffsetY: 14, fillStyle: NIGHT });
      pen.beginPath();
      pen.roundRect(x + 1, y + 1, cardWidth - 2, cardHeight - 2, cardWidth * (34 / 700));
      pen.fill();
      pen.restore();
      pen.drawImage(picture, x, y, cardWidth, cardHeight);
    });
    lines.forEach((words, i) => write(words, WIDTH / 2, start + tall + 50 + size * (0.75 + i * 1.3), size, CREAM));
    return new Promise((done, fail) => { canvas.toBlob((blob) => (blob ? done(blob) : fail(new Error('kein Bild'))), 'image/jpeg', 0.92); });
  };

  return { paint, load };
})();
