'use strict';

// Fehlerseite: zeigt nur die Sprache, zu der die Adresse gehört, sonst die des Browsers. Läuft sofort, damit nichts springt.
(() => {
  const articles = [...document.querySelectorAll('.missing article')];
  const find = (tag) => articles.find(({ lang }) => lang.slice(0, 2) === tag.slice(0, 2).toLowerCase());
  const [, folder] = location.pathname.split('/');
  const wanted = [...(folder.length === 2 ? [folder] : []), ...navigator.languages, 'en'];
  const shown = find(wanted.find(find));
  for (const article of articles) article.hidden = article !== shown;
  document.documentElement.lang = shown.lang;
  document.title = `${shown.querySelector('h1').textContent} | Felinopia`;
})();
