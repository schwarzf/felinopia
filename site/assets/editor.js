'use strict';

// Seite „Meine Katze“: Auswahl links, Vorschau sofort daneben.
(() => {
  const { DEFAULT, load, save, remove, cleanName, render } = window.OwnCat;
  const page = document.body.dataset;
  const form = document.getElementById('editor');
  const preview = document.getElementById('preview');
  const submit = form.querySelector('[type=submit]');
  const clear = document.getElementById('clear');
  const status = document.getElementById('status');

  const read = () => {
    const values = new FormData(form);
    return { coat: values.get('coat'), pattern: values.get('pattern'), eyes: values.get('eyes'), name: cleanName(values.get('name')) };
  };
  const fill = (cat) => {
    for (const key of ['coat', 'pattern', 'eyes']) form.elements[key].value = cat[key];
    form.elements.name.value = cat.name;
  };

  let latest = 0;
  const update = async () => {
    const cat = read();
    const run = ++latest;
    submit.textContent = cat.name ? page.drawNamed.replace('{name}', () => cat.name) : page.draw;
    try {
      const src = await render(page.base, 'preview', cat, '');
      if (run === latest) preview.src = src;
    } catch {
      if (run === latest) status.textContent = page.failed;
    }
  };

  form.addEventListener('input', () => { status.textContent = ''; update(); });
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    if (save(read())) location.href = form.action; else status.textContent = page.blocked;
  });
  clear.addEventListener('click', () => {
    remove();
    fill(DEFAULT);
    clear.hidden = true;
    status.textContent = page.cleared;
    form.elements.name.focus();
    update();
  });

  form.parentElement.hidden = false;
  const saved = load();
  fill(saved ?? DEFAULT);
  clear.hidden = !saved;
  update();
})();
