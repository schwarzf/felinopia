'use strict';

// Jahreskarte: einmal ziehen, danach zeigt die Seite sie das ganze Jahr.
(() => {
  const { lang, fill } = window.Page;
  const { find, pickRandom, depict, writeCard, focusCard, shareCard, expect, setOpen, replayEarly } = window.Draw;
  const { yearOf, get, keep, choices } = window.Years;
  const { load } = window.OwnCat;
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
    writeCard(reading, card, await depict(card, cat));
    shown = { card, cat };
    setOpen(card.id);
    expect([]);
    document.getElementById('prompt').hidden = true;
    deck.hidden = true;
    reading.hidden = false;
  };

  window.Sharing.attach(document.getElementById('share'), () => {
    const content = shareCard(shown.card, shown.cat);
    return { ...content, text: fill(LABELS.mine, { year, quote: content.text }), file: `${content.file}-${year}` };
  });

  const drawn = find(get(year));
  if (drawn) {
    deck.hidden = true;
    show(drawn, load());
    return;
  }
  const cards = pickRandom(picks.length, choices);
  expect(cards);
  document.getElementById('prompt').hidden = false;
  picks.forEach((button, index) => button.addEventListener('click', async () => {
    const cat = load();
    // In einem anderen Tab kann sie inzwischen gezogen sein.
    const card = find(get(year)) ?? cards[index];
    reading.querySelector('.unsaved').hidden = keep(year, card.id);
    window.Meow.play(card.id, cat?.age === 'kitten');
    await show(card, cat);
    focusCard(reading);
  }));
  replayEarly();
})();
