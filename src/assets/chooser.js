'use strict';

// Auswahl für das Aussehen einer Katze: Jede Kachel zeigt sie so, wie sie damit aussähe.
window.Chooser = (form) => {
  const VIEW = { coat: 'face', pattern: 'body', hair: 'body', age: 'body', eyes: 'eyes' };
  const keys = Object.keys(VIEW).filter((key) => form.elements[key]);
  const addPicture = (input) => {
    const image = new Image(1, 1);
    image.alt = '';
    input.after(image);
    return image;
  };
  const tiles = [...form.querySelectorAll('.options input')].filter(({ name }) => name !== 'gold').map((input) => ({ input, image: addPicture(input) }));

  const read = () => Object.fromEntries(keys.map((key) => [key, form.elements[key].value]));
  const show = (cat) => { for (const key of keys) form.elements[key].value = cat[key]; };
  const begin = window.Common.newest();
  const paint = async (cat) => {
    const isNewest = begin();
    const pictures = await Promise.all(tiles.map(({ input }) => window.OwnCat.portrait(window.Page.base, { ...cat, [input.name]: input.type === 'checkbox' || input.value }, VIEW[input.name] ?? 'body')));
    if (isNewest()) tiles.forEach(({ image }, i) => { image.src = pictures[i]; });
  };
  return { addPicture, read, show, paint };
};
