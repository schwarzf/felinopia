'use strict';

// Seite einer einzelnen Karte: Eine gespeicherte eigene Katze übernimmt auch hier die Hauptrolle.
(() => {
  const { lang, base, titleWithCat, enableShare } = window.Page;
  const cardPage = document.querySelector('[data-card]');
  const { load, toHash, render } = window.OwnCat;
  const { card: id, name } = cardPage.dataset;
  const title = cardPage.querySelector('h1');
  const share = document.getElementById('share');
  const home = new URL(`${base}${lang === 'en' ? 'en/' : ''}`, location.href);
  let shown = null;
  const cat = load();
  if (cat) {
    render(base, id, cat, name).then((src) => {
      shown = cat;
      const picture = cardPage.querySelector('.card img');
      picture.src = src;
      title.textContent = titleWithCat(cat, name);
      picture.alt = title.textContent;
    }).catch(() => { /* Vorlage nicht geladen: normale Karte bleibt stehen */ });
  }
  enableShare(share, () => ({ title: title.textContent, url: shown ? home.href + toHash(id, shown) : location.href }));
  share.hidden = false;
})();
