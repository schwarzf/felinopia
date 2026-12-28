'use strict';

// Teilen: Das Programm malt aus den gezeigten Karten ein Bild. Dazu kommen der Link und am Computer einzelne Plattformen.
window.Sharing = (() => {
  const { lang, base, titleWithCat, enableShare, hideLink } = window.Page;
  const LABELS = {
    de: {
      site: 'Katzentarot',
      failed: 'Das Teilen hat nicht geklappt. Speichere das Bild und teile es von dort.',
      unmade: 'Das Bild ließ sich nicht erstellen. Der Link funktioniert trotzdem.',
      holding: 'Auf dem Handy kannst du das Bild auch gedrückt halten, um es zu sichern.',
    },
    en: {
      site: 'Cat Tarot',
      failed: 'Sharing did not work. Save the picture and share it from there.',
      unmade: 'The picture could not be created. The link still works.',
      holding: 'On a phone you can also press and hold the picture to save it.',
    },
  }[lang];
  const ADDRESS = 'schwarzf.github.io/katzentarot';
  const WIDTH = 1080;
  // Bei Storys verdecken die Apps oben und unten einen Streifen, dort steht nichts Wichtiges.
  const FORMATS = { story: { height: 1920, top: 250, bottom: 1600 }, post: { height: 1350, top: 95, bottom: 1265 } };
  const [NIGHT, DEEP, GOLD, CREAM] = ['#1b2c4c', '#0b1222', '#e6b04f', '#f4e6c8'];

  const loadImage = (src) => new Promise((done, fail) => {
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
  const pictureOf = async ({ id, name }, cat) => {
    if (cat) {
      try { return await paintable(await loadImage(await window.OwnCat.render(base, id, cat, name))); } catch { /* Vorlage nicht geladen: normale Karte */ }
    }
    return paintable(await loadImage(`${base}cards/${lang}/${id}.svg`));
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

  const paint = async ({ cards, text, cat }, format) => {
    const { height, top, bottom } = FORMATS[format];
    const [pictures] = await Promise.all([Promise.all(cards.map((card) => pictureOf(card, cat))), document.fonts.load('58px Federo').catch(() => {})]);
    const canvas = Object.assign(document.createElement('canvas'), { width: WIDTH, height });
    const pen = canvas.getContext('2d');
    drawSky(pen, height);
    pen.textAlign = 'center';
    const write = (words, x, y, size, color) => {
      pen.font = `${size}px Federo, Georgia, serif`;
      pen.fillStyle = color;
      pen.fillText(words, x, y);
    };
    write(LABELS.site, WIDTH / 2, top + 58, 68, GOLD);
    write(ADDRESS, WIDTH / 2, bottom, 38, GOLD);

    // Karten, Beschriftung und Text sitzen zusammen in der Mitte zwischen Titel und Adresse.
    const { size, lines } = layText(pen, text, 880);
    const labelled = cards.some(({ place }) => place);
    const above = labelled ? 62 : 0;
    const below = 60 + lines.length * size * 1.3;
    const from = top + 100;
    const room = bottom - 75 - from;
    const gap = 26;
    const cardWidth = Math.min(cards.length > 1 ? 306 : 640, (room - above - below) * (700 / 1200));
    const cardHeight = cardWidth * (1200 / 700);
    const start = from + (room - above - cardHeight - below) / 2;
    const left = (WIDTH - cards.length * cardWidth - (cards.length - 1) * gap) / 2;
    pictures.forEach((picture, i) => {
      const x = left + i * (cardWidth + gap);
      if (labelled) write(cards[i].place, x + cardWidth / 2, start + 36, 38, CREAM);
      pen.save();
      // Den Schatten wirft eine leere Karte: Aus dem Bild selbst berechnet Safari ihn sekundenlang und reagiert so lange nicht.
      Object.assign(pen, { shadowColor: 'rgba(0, 0, 0, .55)', shadowBlur: 36, shadowOffsetY: 14, fillStyle: NIGHT });
      pen.beginPath();
      pen.roundRect(x + 1, start + above + 1, cardWidth - 2, cardHeight - 2, cardWidth * (34 / 700));
      pen.fill();
      pen.restore();
      pen.drawImage(picture, x, start + above, cardWidth, cardHeight);
    });
    lines.forEach((words, i) => write(words, WIDTH / 2, start + above + cardHeight + 50 + size * (0.75 + i * 1.3), size, CREAM));
    return new Promise((done, fail) => { canvas.toBlob((blob) => (blob ? done(blob) : fail(new Error('kein Bild'))), 'image/jpeg', 0.92); });
  };

  const box = document.getElementById('sharing');
  const find = (selector) => box.querySelector(selector);
  const picture = find('img');
  const status = find('[role=status]');
  const shareImage = find('#share-image');
  const saveImage = find('#save-image');
  const sendLink = find('#send-link');
  const withName = find('#with-name');
  let opener = null; // Knopf, der das Feld öffnet
  let describe = null;
  let content = null;
  let file = null;
  let run = 0;

  // Die Katze so, wie sie geteilt wird: auf Wunsch ohne ihren Namen
  const sharedCat = () => (content.cat && !withName.checked ? { ...content.cat, name: '' } : content.cat);
  const titleOf = () => content.cards.map(({ name }) => titleWithCat(sharedCat(), name)).join(', ');
  const linkUrl = () => new URL(content.link(sharedCat()), location.href).href;

  const setPlatforms = () => {
    const [title, url] = [titleOf(), linkUrl()];
    const media = new URL(`${base}assets/previews/${lang}/${content.cards.length > 1 ? 'katzentarot' : content.cards[0].id}.jpg`, location.href).href;
    const targets = {
      WhatsApp: ['https://wa.me/', { text: `${title}: ${url}` }],
      Facebook: ['https://www.facebook.com/sharer/sharer.php', { u: url }],
      Pinterest: ['https://www.pinterest.com/pin/create/button/', { url, media, description: title }],
    };
    for (const link of box.querySelectorAll('#platforms a')) {
      const [address, values] = targets[link.textContent];
      link.href = `${address}?${Object.entries(values).map(([key, value]) => `${key}=${encodeURIComponent(value)}`).join('&')}`;
    }
  };

  // Das Bild entsteht vor dem Tippen auf „Bild teilen“: Safari erlaubt das Teilen nur direkt nach dem Tippen.
  const make = async () => {
    run += 1;
    const current = run;
    file = null;
    box.setAttribute('aria-busy', 'true');
    for (const button of [shareImage, saveImage]) button.classList.add('waiting');
    status.textContent = '';
    hideLink(sendLink);
    setPlatforms();
    const cat = sharedCat();
    const title = titleOf();
    try {
      const blob = await paint({ ...content, cat }, find('[name=format]:checked').value);
      if (current !== run) return;
      const url = URL.createObjectURL(blob);
      await loadImage(url);
      if (current !== run) { URL.revokeObjectURL(url); return; }
      if (picture.src) URL.revokeObjectURL(picture.src);
      picture.src = url;
      picture.alt = title;
      picture.hidden = false;
      file = new File([blob], `katzentarot-${content.file}.jpg`, { type: 'image/jpeg' });
      saveImage.href = url;
      saveImage.download = file.name;
      const canShare = Boolean(navigator.canShare?.({ files: [file] }));
      shareImage.hidden = !canShare;
      saveImage.hidden = false;
      // Am Handy sind alle Apps über das Teilen-Menü erreichbar.
      find('#platforms').hidden = canShare && !matchMedia('(pointer: fine)').matches;
      find('.holding').textContent = matchMedia('(pointer: fine)').matches ? '' : LABELS.holding;
    } catch {
      if (current !== run) return;
      picture.hidden = true;
      shareImage.hidden = true;
      saveImage.hidden = true;
      status.textContent = LABELS.unmade;
    }
    for (const button of [shareImage, saveImage]) button.classList.remove('waiting');
    box.removeAttribute('aria-busy');
  };

  const close = () => {
    run += 1;
    box.hidden = true;
    hideLink(sendLink);
    opener?.setAttribute('aria-expanded', 'false');
  };
  const open = () => {
    content = describe();
    const { cat } = content;
    withName.checked = true;
    find('.name').hidden = !cat?.name;
    find('.name span').textContent = cat?.name ? find('.name').dataset.label.replace('{name}', cat.name) : '';
    box.hidden = false;
    opener.setAttribute('aria-expanded', 'true');
    make();
  };
  // describe liefert Karten, Katze, Text, Dateinamen und den passenden Link zu dem, was gerade zu sehen ist.
  const attach = (button, describeContent) => {
    opener = button;
    describe = describeContent;
    button.setAttribute('aria-expanded', 'false');
    button.addEventListener('click', () => { if (box.hidden) open(); else close(); });
  };

  for (const input of box.querySelectorAll('input')) input.addEventListener('change', make);
  shareImage.addEventListener('click', async () => {
    if (!file) return;
    status.textContent = '';
    // Nur die Datei: Mit Text daneben lehnen manche iPhones das Teilen ab.
    try { await navigator.share({ files: [file] }); } catch (error) { if (error.name !== 'AbortError') status.textContent = LABELS.failed; }
  });
  saveImage.addEventListener('click', (event) => { if (!file) event.preventDefault(); });
  enableShare(sendLink, () => ({ title: titleOf(), url: linkUrl() }));

  return { attach, close };
})();
