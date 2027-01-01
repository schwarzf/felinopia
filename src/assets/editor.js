'use strict';

// Seite „Meine Katze“: Jede Auswahl zeigt die Katze, wie sie damit aussähe. Gespeichert wird bei jeder Änderung.
// Mit #2 in der Adresse geht es um die zweite Katze.
(() => {
  const { DEFAULT, load, save, remove, cleanName, render } = window.OwnCat;
  const { base, fill } = window.Page;
  const { isUnlocked, isGold, setGold } = window.Rewards;
  const EXTRAS = ['scarf', 'hat']; // verdient im Album
  const page = document.body.dataset;
  const form = document.getElementById('editor');
  const preview = document.getElementById('preview');
  const submit = form.querySelector('[type=submit]');
  const clear = document.getElementById('clear');
  const status = document.getElementById('status');
  const which = document.getElementById('which');
  const tabs = [...which.querySelectorAll('a')];
  const unnamed = tabs.map((tab) => tab.textContent);
  const FIRST = [DEFAULT, { ...DEFAULT, coat: 'grey', pattern: 'bib', eyes: 'yellow' }]; // damit beginnt man
  const target = [form.getAttribute('action'), form.dataset.both];
  let slot = 0;

  const { gold } = form.elements;
  const chooser = window.Chooser(form);
  chooser.addPicture(gold).src = `${base}cards/back-gold.svg`;
  const read = () => ({ ...chooser.read(), ...Object.fromEntries(EXTRAS.map((key) => [key, form.elements[key].checked])), name: cleanName(form.elements.name.value) });
  const show = (cat) => {
    chooser.show(cat);
    for (const key of EXTRAS) form.elements[key].checked = cat[key];
    form.elements.name.value = cat.name;
  };

  const begin = window.Common.newest();
  const update = async () => {
    const cat = read();
    const isNewest = begin();
    if (slot === 1) submit.textContent = page.drawBoth;
    else submit.textContent = cat.name ? fill(page.drawNamed, { name: cat.name }) : page.draw;
    try {
      const card = await render(base, 'preview', cat, '');
      await chooser.paint(cat);
      if (isNewest()) preview.src = card;
    } catch {
      if (isNewest()) status.textContent = page.failed;
    }
  };

  const nameTabs = () => tabs.forEach((tab, i) => { tab.textContent = load(i)?.name || unnamed[i]; });
  const keep = () => {
    const saved = save(read(), slot);
    status.textContent = saved ? '' : page.blocked;
    clear.hidden = !saved;
    nameTabs();
    return saved;
  };

  form.addEventListener('input', ({ target: changed }) => {
    if (changed !== gold) { keep(); update(); } else if (!setGold(gold.checked)) status.textContent = page.blocked;
  });
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    if (keep()) location.href = form.action;
  });
  clear.addEventListener('click', () => {
    remove(slot);
    open();
    status.textContent = page.cleared;
    form.elements.name.focus();
  });

  function open() {
    slot = location.hash === '#2' ? 1 : 0;
    const saved = load(slot);
    show(saved ?? FIRST[slot]);
    // Was die Katze schon trägt, bleibt wählbar, auch wenn das Album gelöscht ist.
    for (const input of [...EXTRAS.map((key) => form.elements[key]), gold]) {
      input.disabled = !isUnlocked(input.name) && !input.checked;
      input.parentElement.querySelector('small').hidden = !input.disabled;
    }
    form.action = target[slot];
    clear.hidden = !saved;
    status.textContent = '';
    tabs.forEach((tab, i) => { if (i === slot) tab.setAttribute('aria-current', 'true'); else tab.removeAttribute('aria-current'); });
    nameTabs();
    update();
  }
  gold.checked = isGold();
  form.parentElement.hidden = false;
  which.hidden = false;
  addEventListener('hashchange', open);
  open();
})();
