'use strict';

// Feld zum Teilen: das Bild der gezeigten Karten (picture.js), der Link und am Computer einzelne Plattformen.
window.Sharing = (() => {
  const { lang, base, fill, titleWithCat, enableShare, hideLink } = window.Page;
  const LABELS = {
    de: {
      failed: 'Das Teilen hat nicht geklappt. Speichere das Bild und teile es von dort.',
      unmade: 'Das Bild ließ sich nicht erstellen. Der Link funktioniert trotzdem.',
      holding: 'Auf dem Handy kannst du das Bild auch gedrückt halten, um es zu sichern.',
    },
    en: {
      failed: 'Sharing did not work. Save the picture and share it from there.',
      unmade: 'The picture could not be created. The link still works.',
      holding: 'On a phone you can also press and hold the picture to save it.',
    },
  }[lang];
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

  // Die Katzen so, wie sie geteilt werden: auf Wunsch ohne ihre Namen
  const sharedCats = () => content.cats.map((cat) => (cat && !withName.checked ? { ...cat, name: '' } : cat));
  const titleOf = () => content.cards.map(({ name, owner }) => titleWithCat(sharedCats()[owner], name)).join(', ');
  const linkUrl = () => new URL(content.link(...sharedCats()), location.href).href;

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
    const cats = sharedCats();
    const title = titleOf();
    try {
      const blob = await window.Picture.paint({ ...content, cards: content.cards.map((card) => ({ ...card, place: card.placeOf?.(cats) })), cats }, find('[name=format]:checked').value);
      if (current !== run) return;
      const url = URL.createObjectURL(blob);
      await window.Picture.load(url);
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
    const names = [...new Set(content.cats.map((cat) => cat?.name).filter(Boolean))];
    withName.checked = true;
    find('.name').hidden = names.length === 0;
    find('.name span').textContent = fill(find('.name').dataset.label, { name: new Intl.ListFormat(lang).format(names) });
    box.hidden = false;
    opener.setAttribute('aria-expanded', 'true');
    make();
  };
  // describe liefert Karten (owner: Nummer der eigenen Katze darauf, placeOf: Name ihres Platzes), Katzen, Text, Dateinamen und den passenden Link zu dem, was gerade zu sehen ist.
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
