'use strict';

// Jahreskarte: einmal ziehen, danach zeigt die Seite sie das ganze Jahr.
(() => {
  const { lang, base, fill } = window.Page;
  const { find, depict, quoted, expect, setOpen, replayEarly } = window.Draw;
  const { yearOf, get, keep, deal } = window.Years;
  const { load, toHash } = window.OwnCat;
  const LABELS = {
    de: { title: 'Deine Jahreskarte {year}', mine: 'Meine Karte für {year}: {quote}' },
    en: { title: 'Your card for {year}', mine: 'My card for {year}: {quote}' },
  }[lang];
  const deck = document.getElementById('deck');
  const reading = document.getElementById('reading');
  const picks = [...deck.querySelectorAll('.pick')];
  const year = yearOf(new Date());
  let shown = null; // offene Karte und Katze
  document.querySelector('h1').textContent = fill(LABELS.title, { year });

  const show = async (card, cat) => {
    const { src, title } = await depict(card, cat);
    const [, quote, , detail, question] = card[lang];
    Object.assign(reading.querySelector('.front'), { src, alt: title });
    reading.querySelector('h2').textContent = title;
    reading.querySelector('blockquote').textContent = quoted(quote);
    // Ohne den Kurztext, der spricht vom heutigen Tag.
    for (const [part, text] of Object.entries({ detail, question })) reading.querySelector(`.${part}`).textContent = text;
    shown = { card, cat };
    setOpen(card.id);
    expect([]);
    document.getElementById('prompt').hidden = true;
    deck.hidden = true;
    reading.hidden = false;
  };

  window.Sharing.attach(document.getElementById('share'), () => {
    const { card: { id, path, [lang]: [name, quote] }, cat } = shown;
    return {
      cards: [{ id, name }],
      cat,
      text: fill(LABELS.mine, { year, quote: quoted(quote) }),
      file: `${path[lang]}-${year}`,
      link: (sharedCat) => (sharedCat ? `../${toHash(id, sharedCat)}` : `${base}${lang === 'en' ? 'en/cards/' : 'karten/'}${path[lang]}/`),
    };
  });

  const drawn = find(get(year));
  if (drawn) {
    deck.hidden = true;
    show(drawn, load());
    return;
  }
  const cards = deal(picks.length).map(find);
  expect(cards);
  document.getElementById('prompt').hidden = false;
  picks.forEach((button, index) => button.addEventListener('click', async () => {
    const cat = load();
    // In einem anderen Tab kann sie inzwischen gezogen sein.
    const card = find(get(year)) ?? cards[index];
    reading.querySelector('.unsaved').hidden = keep(year, card.id);
    window.Meow.play(card.id, cat?.age === 'kitten');
    await show(card, cat);
    reading.querySelector('h2').focus({ preventScroll: true });
    if (reading.getBoundingClientRect().top < 0) reading.scrollIntoView();
  }));
  replayEarly();
})();
