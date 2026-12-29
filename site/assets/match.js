'use strict';

// Findet zum Quiz die Karte, deren Antworten am besten passen. Bei Gleichstand gewinnt die vordere.
window.Match = (() => {
  const score = (answers, given, weights) => given.reduce((sum, answer, i) => sum + (answers[i] === answer ? weights[i] : 0), 0);
  // cards: [{ id, answers: '020010' }], given: ['0', '2', …]
  const best = (cards, given, weights) => cards.reduce((leader, card) => (score(card.answers, given, weights) > score(leader.answers, given, weights) ? card : leader));
  return { best };
})();
