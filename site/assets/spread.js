'use strict';

// Drei Karten: Jeder Platz hat eine eigene Bedeutung. Im Link stehen die drei Karten, durch Kommas getrennt.
(() => {
  const { lang, home, suitOf } = window.Page;
  const { attach, close } = window.Sharing;
  const { find, pickRandom, depict, writeCard, expect, backUrl, replayEarly } = window.Draw;
  const spread = document.getElementById('spread');
  const { load, toHash, fromHash } = window.OwnCat;
  const spots = [...spread.querySelectorAll('.spot')];
  const texts = [...spread.querySelectorAll('.readings section')];
  const summary = spread.querySelector('.sum');
  const actions = spread.querySelector('.actions');
  const languageLink = document.querySelector('header [hreflang]');
  const languageUrl = languageLink.getAttribute('href');
  const facedown = spots.map((spot) => spot.querySelector('.pick'));
  const { dataset: together } = summary;
  let drawn = [];
  let cat = null;
  let open = 0;
  let round = 0;

  // Welche Gruppe kommt mindestens zweimal vor?
  const summarise = () => {
    const groups = drawn.map(({ id }) => suitOf(id));
    return together[groups.find((group, i) => groups.indexOf(group) !== i) ?? 'mixed'];
  };

  const finish = () => {
    const hash = toHash(drawn.map(({ id }) => id).join(), cat);
    summary.querySelector('p').textContent = summarise();
    summary.hidden = false;
    actions.hidden = false;
    history.replaceState(null, '', hash);
    languageLink.href = languageUrl + hash;
  };

  const turn = async (index) => {
    const card = drawn[index];
    const run = round;
    const picture = await depict(card, cat);
    if (run !== round || !facedown[index].isConnected) return;
    const sides = document.createElement('div');
    sides.className = 'card';
    const front = Object.assign(new Image(700, 1200), { className: 'front', src: picture.src, alt: picture.title });
    const back = Object.assign(new Image(700, 1200), { className: 'back', src: backUrl(), alt: '' });
    sides.append(front, back);
    facedown[index].replaceWith(sides);
    const text = texts[index];
    writeCard(text, card, picture);
    text.querySelector('.more').href = home + toHash(card.id, cat);
    text.hidden = false;
    open += 1;
    if (open === spots.length) finish();
  };

  const reset = () => {
    round += 1;
    open = 0;
    spots.forEach((spot, i) => { if (!facedown[i].isConnected) spot.querySelector('.card').replaceWith(facedown[i]); });
    for (const part of [...texts, summary, actions]) part.hidden = true;
    close();
  };

  const start = () => {
    reset();
    cat = load();
    drawn = pickRandom(spots.length);
    expect(drawn);
    history.replaceState(null, '', location.pathname);
    languageLink.href = languageUrl;
  };

  // Eine Katze aus einem geteilten Link wird nur gezeigt, nicht gespeichert.
  const readLink = () => {
    const link = fromHash(location.hash);
    const cards = [...new Set(link.id.split(','))].map(find).filter(Boolean);
    if (cards.length !== spots.length) { start(); return; }
    reset();
    cat = link.cat ?? load();
    drawn = cards;
    spots.forEach((_, index) => turn(index));
  };

  facedown.forEach((button, index) => button.addEventListener('click', async () => {
    window.Meow.play(drawn[index].id, cat?.age === 'kitten');
    await turn(index);
    const next = facedown.find((other) => other.isConnected);
    (next ?? texts[0].querySelector('h2')).focus({ preventScroll: true });
  }));
  document.getElementById('again').addEventListener('click', () => {
    start();
    facedown[0].focus({ preventScroll: true });
    if (spread.getBoundingClientRect().top < 0) spread.scrollIntoView();
  });
  attach(document.getElementById('share'), () => ({
    cards: drawn.map(({ id, [lang]: [name] }, i) => ({ id, name, place: spots[i].querySelector('.spot-name').textContent })),
    cat,
    text: summarise(),
    file: location.pathname.split('/').at(-2),
    link: (sharedCat) => toHash(drawn.map(({ id }) => id).join(), sharedCat),
  }));
  addEventListener('hashchange', readLink);
  readLink();
  replayEarly();
})();
