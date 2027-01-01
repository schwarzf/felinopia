'use strict';

// Sicherung von Album, Notizen, Jahreskarten und eigenen Katzen: als Link, solange alles hineinpasst, sonst als Textdatei.
// Alle Fassungen müssen lesbar bleiben, weil Leute alte Links und Dateien aufheben.
window.Backup = (() => {
  const { dateWriter, fill } = window.Page;
  const { Days, Notes, OwnCat, Years } = window;
  const LABELS = window.LABELS.backup;
  const LONGEST_LINK = 1900; // Längere Adressen schneiden manche Apps ab.

  const fullDate = dateWriter({ day: 'numeric', month: 'long', year: 'numeric' });
  const names = new Map(window.DECK.map((card) => [card.id, card.texts[0]]));
  const isBlank = (data) => Object.keys(data).length === 0;
  const hasAlbum = () => ![Days.entries(), Notes.all(), Years.all()].every(isBlank);
  const isEmpty = () => !hasAlbum() && !OwnCat.toText();
  // Ohne eigene Katze bleibt alles, wie es vor deren Aufnahme in die Sicherung war.
  const withCats = (data) => (OwnCat.toText() ? { ...data, cats: OwnCat.toText() } : data);

  // Text als URL-taugliches Base64
  const encode = (text) => btoa(Array.from(new TextEncoder().encode(text), (byte) => String.fromCharCode(byte)).join('')).replaceAll('+', '-').replaceAll('/', '_').replaceAll('=', '');
  const decode = (text) => new TextDecoder().decode(Uint8Array.from(atob(text.replaceAll('-', '+').replaceAll('_', '/')), (char) => char.charCodeAt(0)));

  // Fassung 1 enthält nur Karten (days.js), Fassung 2 auch den Rest: #album=2-<Karten>~<Notizen, Jahreskarten und Katzen>~<Prüfzahl>
  const toLink = () => {
    const [notes, years, cards] = [Notes.all(), Years.all(), Days.toLink()];
    const rest = `${cards.split('-').at(-1)}~${encode(JSON.stringify(withCats({ notes, years })))}`;
    const link = isBlank(notes) && isBlank(years) && !OwnCat.toText() ? cards : `#album=2-${rest}~${Days.check(rest)}`;
    return link.length > LONGEST_LINK ? null : link;
  };

  // Datei: oben für Menschen lesbar, in der letzten Zeile für das Programm
  const toText = () => {
    const [album, notes, years] = [Days.entries(), Notes.all(), Years.all()];
    const yearCards = Object.entries(years).map(([year, id]) => `${fill(LABELS.yearCard, { year, name: names.get(id) })}\n`);
    const days = album.map(({ date, id }) => `${fullDate(date)}: ${names.get(id)}\n${notes[date] ? `${notes[date]}\n` : ''}`);
    // Umlaute und Ähnliches als \u-Folgen, damit falsch gespeicherte Dateien lesbar bleiben
    const data = JSON.stringify(withCats({ album, notes, years })).replace(/[^ -~]/g, (c) => `\\u${c.charCodeAt(0).toString(16).padStart(4, '0')}`);
    return `${LABELS.heading}\n\n${[...yearCards, ...days].join('\n')}\n#tagebuch-1-${Days.check(data)}-${data}\n`;
  };

  // Liest Link oder Datei, auch aus einem längeren Text. Ergebnis null, wenn etwas fehlt oder nicht stimmt.
  const readFile = (text) => {
    const [, sum, data] = /#tagebuch-1-([0-9a-z]+)-(\{.*\})/.exec(text) ?? [];
    return data && Days.check(data) === sum ? JSON.parse(data) : null;
  };
  const readLink = (text) => {
    const [, rest, cards, more, sum] = /#album=2-(([0-9a-z.]*)~([\w-]+))~([0-9a-z]+)/.exec(text) ?? [];
    if (!rest) { const album = Days.fromLink(text); return album && { album }; }
    if (Days.check(rest) !== sum) return null;
    return { album: cards ? Days.fromLink(`#album=1-${Days.check(cards)}-${cards}`) : [], ...JSON.parse(decode(more)) };
  };
  const read = (text) => {
    const { album, notes = {}, years = {}, cats = '' } = readFile(text) ?? readLink(text) ?? {};
    return album ? { album: Days.valid(album), notes, years, cats: OwnCat.fromText(cats) } : null;
  };

  // Vereint die Sicherung mit dem, was hier schon da ist. Nichts wird überschrieben.
  const news = ({ album, notes, years, cats }) => ({ cards: Days.missing(album).length, notes: Notes.missing(notes).length, years: Years.missing(years).length, cats: OwnCat.missing(cats).length });
  const add = ({ album, notes, years, cats }) => Days.add(album) && Notes.add(notes) && Years.add(years) && OwnCat.add(cats);

  const saveFile = async () => {
    const file = new File([toText()], `katzentarot-sicherung-${Days.dateOf(new Date())}.txt`, { type: 'text/plain' });
    // Als App auf dem iPhone klappt das Herunterladen oft nicht, das Teilen-Menü schon.
    if (navigator.canShare?.({ files: [file] }) && !matchMedia('(pointer: fine)').matches) {
      try { await navigator.share({ files: [file] }); return; } catch (error) { if (error.name === 'AbortError') return; }
    }
    const url = URL.createObjectURL(file);
    Object.assign(document.createElement('a'), { href: url, download: file.name }).click();
    setTimeout(() => URL.revokeObjectURL(url), 60_000);
  };

  return { isEmpty, hasAlbum, toLink, toText, read, news, add, saveFile };
})();
