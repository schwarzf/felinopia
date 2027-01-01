'use strict';

// Felder für die eigenen Katzen auf vielen Seiten: Sie zeigen, welche gespeichert ist.
(() => {
  const { base, fill } = window.Page;
  const LABELS = window.LABELS.own;

  const describe = async (own) => {
    const isSecond = own.dataset.slot === '1';
    const cat = window.OwnCat.load(isSecond ? 1 : 0);
    if (!cat) return;
    own.querySelector('h2').textContent = fill(isSecond ? LABELS.joining : LABELS.starring, { name: cat.name || (isSecond ? LABELS.second : LABELS.unnamed) });
    own.querySelector('p').textContent = isSecond ? LABELS.place : LABELS.note;
    own.querySelector('a').textContent = LABELS.change;
    try { own.querySelector('img').src = await window.OwnCat.portrait(base, cat, 'body'); } catch { /* Vorlage nicht geladen: Beispielkatze bleibt stehen */ }
  };
  document.querySelectorAll('.own').forEach(describe);
})();
