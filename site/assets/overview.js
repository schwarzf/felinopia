'use strict';

// Das Album lag früher in der Übersicht. Alte Lesezeichen und Sicherungslinks führen zum neuen Platz.
(() => {
  const { lang, base } = window.Page;
  const forward = () => {
    if (!location.hash.startsWith('#album')) return;
    location.replace(`${base}${lang === 'en' ? 'en/' : ''}album/${location.hash === '#album' ? '' : location.hash}`);
  };
  addEventListener('hashchange', forward);
  forward();
})();
