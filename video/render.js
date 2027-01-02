// Baut ein Kurzvideo zu Taros Tagebuch: npm run video 2 de en → .cache/video/taro-2-<Sprache>.mp4, 30 Sekunden, 1080 × 1920.
//   npm run video 2 de -- --at=3,12,25   nur diese Sekunden als Einzelbilder, zum Ansehen
//   npm run video 2027-01-03 de en       das Kurzvideo zu diesem Tagebucheintrag
//   npm run video tour de                der lange Rundgang durch die Website, --keep nimmt die vorhandenen Aufnahmen
// Je Film ein Ordner: words.json (Wörter je Sprache), sprites.py (Zeichnungen), scenes.js (Bewegung), sound.json und music.mp3.
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { launch } from '../tools/browser.js';

const FPS = 30;
const root = new URL('../', import.meta.url);
const pathOf = (path) => fileURLToPath(new URL(path, root));
const read = (path, encoding = 'utf8') => readFileSync(new URL(path, root), encoding);
const args = process.argv.slice(2);
const wanted = args.find((arg) => arg.startsWith('--at='))?.slice('--at='.length).split(',').map(Number);
const [number, ...languages] = args.filter((arg) => !arg.startsWith('--'));
// Ein Tag wie 2027-01-03 nimmt das Drehbuch aus dem Tagebuch, siehe story.py.
const folder = /^\d{4}-/.test(number) ? `data/diary/${number}/` : `video/${number}/`;
const story = existsSync(new URL(`${folder}short.py`, root));
const words = JSON.parse(read(`${folder}${story ? 'short' : 'words'}.json`));
// film.json nur, wenn ein Film anders ist als die Kurzvideos. story: Länge der Szenen ohne Abspann, page: eigene Filmseite, photos: capture.js fotografiert vorher die Website
const has = (file) => existsSync(new URL(folder + file, root));
const { width: WIDTH, height: HEIGHT, seconds: SECONDS, story: STORY, name: NAME } = { width: 1080, height: 1920, seconds: 30, story: 24, name: `taro-${number}`, ...(has('film.json') ? JSON.parse(read(`${folder}film.json`)) : {}) };

// Abspann der Kurzvideos zum Tagebuch
const END = {
  de: { end: ['Taro schreibt jeden Tag', 'in sein Tagebuch.'], free: 'Comics &amp; Katzentarot, kostenlos' },
  en: { end: ['Taro writes in his', 'diary every day.'], free: 'Comics &amp; cat tarot, all free' },
};

// Miauen ([Karte, Sekunde, Lautstärke]) und Rauschen vor Sprüngen (Sekunde) über der Musik
const soundOf = ({ meows, rushes }) => {
  const extras = [
    ...meows.map(([card, at, volume]) => [['-i', pathOf(`src/assets/meows/${card}.mp3`)], `adelay=${at * 1000}:all=1,volume=${volume}`]),
    ...rushes.map((at) => [['-f', 'lavfi', '-i', 'anoisesrc=d=1.6:c=pink:a=0.5:r=44100'], `bandpass=f=900:w=700,afade=t=in:d=1.3:curve=qua,afade=t=out:st=1.35:d=0.25,volume=0.5,adelay=${at * 1000}:all=1`]),
  ];
  const music = `atrim=0:${SECONDS},volume=0.75,afade=t=out:st=${SECONDS - 0.5}:d=0.5,apad=whole_dur=${SECONDS}`;
  const tracks = [music, ...extras.map(([, filter]) => filter)];
  const mix = `${tracks.map((_, index) => `[t${index}]`).join('')}amix=inputs=${tracks.length}:normalize=0:duration=first,loudnorm=I=-14:TP=-1.5,aresample=44100[out]`;
  return [...extras.flatMap(([input]) => input), '-filter_complex', [...tracks.map((filter, index) => `[${index + 1}]${filter}[t${index}]`), mix].join(';')];
};

// Beim Tagebuch miaut die Karte des Tages: in short.json unter „meow“ steht, wann.
const soundFile = () => (story ? { meows: [...words.meow, STORY + 0.9].map((at) => [words.card ?? /^CARD='(.+)'/m.exec(read(`${folder}comic.py`))[1], at, 0.85]), rushes: [] } : JSON.parse(read(`${folder}sound.json`)));

const filmOf = (lang) => {
  const sprites = execFileSync('python3', ['video/draw.py', number, lang], { cwd: root, encoding: 'utf8', maxBuffer: 1e8 });
  const font = `data:font/woff2;base64,${read('src/assets/patrick-hand-latin-400-normal.woff2', 'base64')}`;
  const photos = {};
  if (has('capture.js')) {
    const shots = `.cache/${number}/${lang}/`;
    if (!args.includes('--keep')) execFileSync(process.execPath, [`${folder}capture.js`, lang], { cwd: root });
    for (const file of readdirSync(new URL(shots, root))) if (file.endsWith('.jpg')) photos[file.slice(0, -'.jpg'.length)] = `data:image/jpeg;base64,${read(shots + file, 'base64')}`;
    photos.spots = JSON.parse(read(`${shots}spots.json`));
  }
  const parts = { '=PHOTOS': `=${JSON.stringify(photos)}`, 'FONT)': `${font})`, '=SPRITES': `=${sprites}`, '=WORDS': `=${JSON.stringify({ ...END[lang], ...words[lang] })}`, SCENES_OF_FILM: read(story ? 'video/story.js' : `${folder}scenes.js`) };
  return Object.entries(parts).reduce((film, [mark, content]) => film.replace(mark, () => content), read(has('film.html') ? `${folder}film.html` : 'video/film.html'));
};

const browser = await launch();
for (const lang of languages.length ? languages : Object.keys(words).filter((key) => !['meow', 'card'].includes(key))) {
  const target = `.cache/video/${number}-${lang}/`;
  const frames = pathOf(target);
  rmSync(frames, { recursive: true, force: true });
  mkdirSync(frames, { recursive: true });
  const film = filmOf(lang);
  const times = wanted ?? Array.from({ length: SECONDS * FPS }, (_, index) => index / FPS);
  const left = [...times.entries()];
  await Promise.all(Array.from({ length: 4 }, async () => {
    const page = await browser.newPage({ viewport: { width: WIDTH, height: HEIGHT } });
    page.on('pageerror', (error) => { throw error; });
    await page.setContent(film);
    await page.evaluate(() => Promise.all([document.fonts.load('50px Hand'), window.ready]));
    for (let next = left.shift(); next; next = left.shift()) {
      await page.evaluate((time) => window.at(time), next[1]);
      await page.screenshot({ path: `${frames}${String(next[0]).padStart(5, '0')}.jpg`, type: 'jpeg', quality: 93 });
    }
    await page.close();
  }));
  if (wanted) { console.log(target); continue; }
  const file = `.cache/video/${NAME}-${lang}.mp4`;
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-framerate', String(FPS), '-i', `${frames}%05d.jpg`, '-i', pathOf(`${folder}music.mp3`), ...soundOf(soundFile()), '-map', '0:v', '-map', '[out]',
    '-c:v', 'libx264', '-preset', 'fast', '-crf', '18', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k', '-t', String(SECONDS), '-movflags', '+faststart', pathOf(file)]);
  rmSync(frames, { recursive: true });
  console.log(file);
}
await browser.close();
