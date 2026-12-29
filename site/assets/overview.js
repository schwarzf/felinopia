'use strict';

// Das Album lag früher in der Übersicht. Alte Lesezeichen und Sicherungslinks führen zum neuen Platz.
(() => {
  const { home } = window.Page;
  const forward = () => {
    if (!location.hash.startsWith('#album')) return;
    location.replace(`${home}album/${location.hash === '#album' ? '' : location.hash}`);
  };
  addEventListener('hashchange', forward);
  forward();
})();
