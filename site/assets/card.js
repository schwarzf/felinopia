'use strict';

// Seite einer einzelnen Karte: Eine gespeicherte eigene Katze übernimmt auch hier die Hauptrolle.
(() => {
  const { base, home, titleWithCat } = window.Page;
  const cardPage = document.querySelector('[data-card]');
  const { load, toHash, render } = window.OwnCat;
  const { card: id, name } = cardPage.dataset;
  const title = cardPage.querySelector('h1');
  const share = document.getElementById('share');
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
  window.Sharing.attach(share, () => ({
    cards: [{ id, name, hasCat: true }],
    cat: shown,
    text: cardPage.querySelector('blockquote').textContent,
    file: location.pathname.split('/').at(-2),
    link: (sharedCat) => (sharedCat ? home + toHash(id, sharedCat) : location.pathname),
  }));
  share.hidden = false;
})();
