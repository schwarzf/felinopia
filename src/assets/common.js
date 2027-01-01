'use strict';

// Kleine Helfer für alle Skripte: Browserspeicher und überholte Aufrufe.
window.Common = (() => {
  // Manche Browser sperren den Speicher. Lesen ergibt dann null, Schreiben meldet false.
  const canStore = () => { try { localStorage.getItem('theme'); return true; } catch { return false; } };
  const read = (key) => { try { return localStorage.getItem(key); } catch { return null; } };
  const readData = (key) => { try { return JSON.parse(read(key)); } catch { return null; } };
  // null löscht den Eintrag.
  const write = (key, text) => {
    try {
      if (text === null) localStorage.removeItem(key);
      else localStorage.setItem(key, text);
      return true;
    } catch { return false; }
  };
  const writeData = (key, data) => write(key, JSON.stringify(data));

  // Für Aufrufe, die auf etwas warten: Nur der neueste darf sein Ergebnis zeigen.
  //   const begin = newest();   einmal
  //   const isNewest = begin(); bei jedem Aufruf, nach dem Warten dann: if (!isNewest()) return;
  const newest = () => {
    let latest = 0;
    return () => {
      latest += 1;
      const run = latest;
      return () => run === latest;
    };
  };

  return { canStore, read, readData, write, writeData, newest };
})();
