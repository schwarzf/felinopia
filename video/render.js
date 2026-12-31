// Baut das Kurzvideo zu Taros erstem Eintrag: npm run video de en → .cache/video/taro-1-<Sprache>.mp4, 30 Sekunden, 1080 × 1920.
//   npm run video de -- --at=3,12,25   nur diese Sekunden als Einzelbilder, zum Ansehen
import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, rmSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { launch } from '../tools/browser.js';

const FPS = 30;
const SECONDS = 30;
const root = new URL('../', import.meta.url);
const pathOf = (path) => fileURLToPath(new URL(path, root));
const read = (path, encoding) => readFileSync(new URL(path, root), encoding);
const args = process.argv.slice(2);
const wanted = args.find((arg) => arg.startsWith('--at='))?.slice('--at='.length).split(',').map(Number);
const words = JSON.parse(read('video/words.json', 'utf8'));
const languages = args.filter((arg) => !arg.startsWith('--'));
const meow = (card) => pathOf(`src/assets/meows/${card}.mp3`);

// Musik, Rauschen vor dem Sprung, ein Miauen aus der Kiste und eines zum Schluss
const SOUND = [
  '[1]volume=0.75,apad=whole_dur=30[music]',
  '[2]adelay=11150:all=1,volume=0.9[box]',
  '[3]adelay=22300:all=1,volume=0.8[end]',
  '[4]bandpass=f=900:w=700,afade=t=in:d=1.3:curve=qua,afade=t=out:st=1.35:d=0.25,volume=0.5,adelay=9400:all=1[jump]',
  '[music][box][end][jump]amix=inputs=4:normalize=0:duration=first,loudnorm=I=-14:TP=-1.5,aresample=44100[out]',
].join(';');

const browser = await launch();
for (const lang of languages.length ? languages : Object.keys(words)) {
  const frames = pathOf(`.cache/video/${lang}/`);
  rmSync(frames, { recursive: true, force: true });
  mkdirSync(frames, { recursive: true });
  const sprites = execFileSync('python3', ['video/sprites.py', lang], { cwd: root, encoding: 'utf8', maxBuffer: 1e8 });
  const font = `data:font/woff2;base64,${read('src/assets/patrick-hand-latin-400-normal.woff2', 'base64')}`;
  const film = read('video/film.html', 'utf8').replace('FONT)', () => `${font})`).replace('=SPRITES', () => `=${sprites}`).replace('=WORDS', () => `=${JSON.stringify(words[lang])}`);
  const times = wanted ?? Array.from({ length: SECONDS * FPS }, (_, index) => index / FPS);
  const left = [...times.entries()];
  await Promise.all(Array.from({ length: 4 }, async () => {
    const page = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
    await page.setContent(film);
    await page.evaluate(() => document.fonts.load('50px Hand'));
    for (let next = left.shift(); next; next = left.shift()) {
      await page.evaluate((time) => window.at(time), next[1]);
      await page.screenshot({ path: `${frames}${String(next[0]).padStart(4, '0')}.jpg`, type: 'jpeg', quality: 93 });
    }
    await page.close();
  }));
  if (wanted) { console.log(`.cache/video/${lang}/`); continue; }
  const file = `.cache/video/taro-1-${lang}.mp4`;
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-framerate', String(FPS), '-i', `${frames}%04d.jpg`, '-i', pathOf('video/music.mp3'), '-i', meow('00-narr'), '-i', meow('19-sonne'),
    '-f', 'lavfi', '-i', 'anoisesrc=d=1.6:c=pink:a=0.5:r=44100', '-filter_complex', SOUND, '-map', '0:v', '-map', '[out]',
    '-c:v', 'libx264', '-preset', 'fast', '-crf', '18', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k', '-t', String(SECONDS), '-movflags', '+faststart', pathOf(file)]);
  rmSync(frames, { recursive: true });
  console.log(file);
}
await browser.close();
