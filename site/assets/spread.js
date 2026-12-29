'use strict';

// Legungen: Jeder Platz hat eine eigene Bedeutung. Im Link stehen die Karten, durch Kommas getrennt.
// data-owner am Platz ist die Nummer der eigenen Katze, die dort zu sehen ist. Mit data-named trägt der Platz auch ihren Namen.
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
  const labels = spots.map((spot) => spot.querySelector('.spot-name').textContent);
  const turnTexts = facedown.map((button) => button.getAttribute('aria-label'));
  let drawn = [];
  let cats = [];
  let open = 0;
  let round = 0;

  const ownerOf = (index) => spots[index].dataset.owner;
  const catOf = (index) => cats[ownerOf(index)] ?? null;
  const placeOf = (index, someCats) => ('named' in spots[index].dataset && someCats[ownerOf(index)]?.name) || labels[index];
  const namePlaces = () => spots.forEach((spot, i) => {
    const place = placeOf(i, cats);
    spot.querySelector('.spot-name').textContent = place;
    texts[i].querySelector('.place span').textContent = place;
    facedown[i].setAttribute('aria-label', turnTexts[i].replace(labels[i], place));
  });

  // Gibt es keinen Text für gemischte Gruppen, zählt die letzte Karte. Sonst die Gruppe, die häufiger vorkommt als jede andere.
  const summarise = () => {
    const groups = drawn.map(({ id }) => suitOf(id));
    if (!together.mixed) return together[groups.at(-1)];
    const counts = [...new Set(groups)].map((group) => [group, groups.filter((other) => other === group).length]).sort((a, b) => b[1] - a[1]);
    return together[counts[0][1] > (counts[1]?.[1] ?? 0) ? counts[0][0] : 'mixed'];
  };

  const finish = () => {
    const hash = toHash(drawn.map(({ id }) => id).join(), ...cats);
    summary.querySelector('p').textContent = summarise();
    summary.hidden = false;
    actions.hidden = false;
    history.replaceState(null, '', hash);
    languageLink.href = languageUrl + hash;
  };

  const turn = async (index) => {
    const card = drawn[index];
    const run = round;
    const picture = await depict(card, catOf(index));
    if (run !== round || !facedown[index].isConnected) return;
    const sides = document.createElement('div');
    sides.className = 'card';
    const front = Object.assign(new Image(700, 1200), { className: 'front', src: picture.src, alt: picture.title });
    const back = Object.assign(new Image(700, 1200), { className: 'back', src: backUrl(), alt: '' });
    sides.append(front, back);
    facedown[index].replaceWith(sides);
    const text = texts[index];
    writeCard(text, card, picture);
    text.querySelector('.more').href = home + toHash(card.id, catOf(index));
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

  // Nur die Katzen, die in dieser Legung vorkommen
  const loadCats = () => [0, 1].filter((slot) => spots.some((_, i) => ownerOf(i) === String(slot))).map((slot) => load(slot));

  const start = () => {
    reset();
    cats = loadCats();
    namePlaces();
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
    cats = link.cat || link.second ? [link.cat, link.second].slice(0, loadCats().length) : loadCats();
    namePlaces();
    drawn = cards;
    spots.forEach((_, index) => turn(index));
  };

  facedown.forEach((button, index) => button.addEventListener('click', async () => {
    window.Meow.play(drawn[index].id, catOf(index)?.age === 'kitten');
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
    cards: drawn.map(({ id, [lang]: [name] }, i) => ({ id, name, placeOf: (sharedCats) => placeOf(i, sharedCats), owner: ownerOf(i) })),
    cats,
    text: summarise(),
    file: location.pathname.split('/').at(-2),
    link: (...sharedCats) => toHash(drawn.map(({ id }) => id).join(), ...sharedCats),
  }));
  addEventListener('hashchange', readLink);
  readLink();
  replayEarly();
})();
