'use strict';

// Erinnerungskarte: Zu sehen ist immer das fertige Bild. Nichts davon wird gespeichert, auch nicht im Link.
(() => {
  const { DEFAULT, load, cleanName } = window.OwnCat;
  const { heading, alt, file: fileName, failed, unshared } = document.body.dataset;
  const form = document.getElementById('keepsake');
  const picture = document.getElementById('keepsake-picture');
  const share = document.getElementById('share-keepsake');
  const save = document.getElementById('save-keepsake');
  const status = form.querySelector('[role=status]');
  const chooser = window.Chooser(form);
  const { line, own, name, years } = form.elements;
  let file = null;
  let run = 0;

  const tidy = (text) => text.replace(/\s+/g, ' ').trim();
  const describe = () => {
    const cat = { ...DEFAULT, ...chooser.read(), scarf: false, hat: false, name: cleanName(name.value) };
    return { title: heading, cards: [{ id: 'memorial', name: tidy(years.value), owner: 0 }], cats: [cat], text: line.value || tidy(own.value) };
  };

  // Das Bild entsteht nach jeder Änderung neu, denn Safari erlaubt das Teilen nur direkt nach dem Tippen.
  const paint = async () => {
    run += 1;
    const current = run;
    const content = describe();
    file = null;
    for (const button of [share, save]) button.classList.add('waiting');
    try {
      const [blob] = await Promise.all([window.Picture.paint(content, 'post'), chooser.paint(content.cats[0])]);
      if (current !== run) return;
      if (picture.src.startsWith('blob:')) URL.revokeObjectURL(picture.src);
      picture.src = URL.createObjectURL(blob);
      picture.alt = [alt, content.cats[0].name, content.cards[0].name, content.text].filter(Boolean).join(', ');
      file = new File([blob], `${fileName}.jpg`, { type: 'image/jpeg' });
      save.href = picture.src;
      save.download = file.name;
      share.hidden = !navigator.canShare?.({ files: [file] });
      for (const button of [share, save]) button.classList.remove('waiting');
      status.textContent = '';
    } catch {
      if (current === run) status.textContent = failed;
    }
  };

  let timer = 0;
  form.addEventListener('input', ({ target }) => {
    if (target === own) form.querySelector('[name=line][value=""]').checked = true;
    file = null; // Bis das neue Bild fertig ist, lässt sich das alte nicht mehr teilen.
    clearTimeout(timer);
    timer = setTimeout(paint, 250);
  });
  form.addEventListener('submit', (event) => event.preventDefault());
  save.addEventListener('click', (event) => { if (!file) event.preventDefault(); });
  share.addEventListener('click', async () => {
    if (!file) return;
    try { await navigator.share({ files: [file] }); } catch (error) { if (error.name !== 'AbortError') status.textContent = unshared; }
  });

  const saved = load() ?? DEFAULT;
  chooser.show(saved);
  name.value = saved.name;
  form.parentElement.hidden = false;
  paint();
})();
