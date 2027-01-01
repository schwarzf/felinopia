'use strict';

// Quiz „Welche Karte ist deine Katze?“: eine Frage nach der anderen, am Ende eine Karte. Im Link steht nur das Ergebnis.
(() => {
  const { cardUrl, setHash } = window.Page;
  const { find, depict, writeCard, focusCard, shareCard, preload, setOpen } = window.Draw;
  const { load, toHash, fromHash } = window.OwnCat;
  const quiz = document.getElementById('quiz');
  const reading = document.getElementById('reading');
  const back = document.getElementById('back');
  const again = document.getElementById('again');
  const questions = [...quiz.querySelectorAll('.ask')];
  const weights = questions.map(({ dataset }) => Number(dataset.weight));
  const verdicts = [...reading.querySelectorAll('.verdict')];
  const cards = verdicts.map(({ dataset: { id, answers } }) => ({ id, answers }));
  const { best } = window.Match;
  const begin = window.Common.newest();
  let given = []; // Nummern der gewählten Antworten
  let shown = null; // offene Karte und Katze

  const ask = () => {
    begin(); // Ein Ergebnis, das noch lädt, kommt jetzt zu spät.
    questions.forEach((question, i) => { question.hidden = i !== given.length; });
    back.parentElement.hidden = given.length === 0;
    quiz.hidden = false;
    reading.hidden = true;
    // Vor der letzten Frage kommen nur noch wenige Karten infrage, ihre Töne lädt die Seite schon.
    const isLast = given.length === questions.length - 1;
    preload(isLast ? ['0', '1', '2', '3'].map((answer) => find(best(cards, [...given, answer], weights).id)) : []);
  };
  const focusQuestion = () => {
    const question = questions[given.length];
    question.querySelector('h2').focus({ preventScroll: true });
    if (quiz.getBoundingClientRect().top < 0) quiz.scrollIntoView();
  };

  const show = async (card, cat, isShared) => {
    const isNewest = begin();
    const picture = await depict(card, cat);
    if (!isNewest()) return;
    writeCard(reading, card, picture);
    shown = { card, cat };
    setOpen(card.id);
    for (const verdict of verdicts) verdict.hidden = verdict.dataset.id !== card.id;
    reading.querySelector('.more').href = cardUrl(card);
    again.textContent = isShared ? again.dataset.yours : again.dataset.again;
    window.Sharing.close();
    quiz.hidden = true;
    reading.hidden = false;
    setHash(toHash(card.id, cat));
  };

  questions.forEach((question) => question.querySelectorAll('.answers button').forEach((button, answer) => button.addEventListener('click', async () => {
    given.push(String(answer));
    if (given.length < questions.length) {
      ask();
      focusQuestion();
      return;
    }
    const card = find(best(cards, given, weights).id);
    const cat = load();
    window.Meow.play(card.id, cat);
    await show(card, cat, false);
    focusCard(reading);
  })));
  back.addEventListener('click', () => {
    given.pop();
    ask();
    focusQuestion();
  });
  again.addEventListener('click', () => {
    given = [];
    window.Sharing.close();
    setHash('');
    ask();
    focusQuestion();
  });
  window.Sharing.attach(document.getElementById('share'), () => ({
    ...shareCard(shown.card, shown.cat),
    text: quiz.dataset.mine,
    link: (cat) => toHash(shown.card.id, cat),
  }));

  // Ein geteiltes Ergebnis zeigt die Karte, ohne eine fremde Katze zu speichern.
  const readLink = () => {
    const link = fromHash(location.hash);
    if (cards.some(({ id }) => id === link.id)) show(find(link.id), link.cat ?? load(), true);
    else { given = []; ask(); }
  };
  addEventListener('hashchange', readLink);
  readLink();
})();
