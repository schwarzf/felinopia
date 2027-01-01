// Was demnächst zu tun ist: Vorrat des Tagebuchs und Updates der Pakete. Ohne Ausgabe ist alles gut.
//   npm run care diary      Vorrat reicht nur noch wenige Tage
//   npm run care packages   neuere Fassungen und bekannte Sicherheitslücken
// Auf GitHub legt .github/workflows/care.yml daraus ein Issue an und schließt es wieder, wenn nichts mehr zu tun ist.
import { spawnSync } from 'node:child_process';

const ENOUGH = 5; // Tage Vorrat, ab denen nichts zu melden ist
const root = new URL('../', import.meta.url);
// npm outdated und npm audit melden Funde über den Rückgabewert, deshalb gilt nur als Fehler, was kein Ergebnis liefert.
const json = (command, ...args) => {
  const { stdout, stderr, status } = spawnSync(command, args, { cwd: root, encoding: 'utf8', maxBuffer: 1e8 });
  const data = JSON.parse(stdout || (status === 0 && '{}') || 'null');
  if (!data || data.error) throw new Error(`${command} ${args.join(' ')}: ${stderr}`);
  return data;
};

const checks = {
  diary: () => {
    const { left, last } = json('python3', 'tools/stock.py', 'left');
    return left < ENOUGH ? [`Taros Tagebuch hat noch ${left} ${left === 1 ? 'Eintrag' : 'Einträge'} auf Vorrat, der letzte erscheint am ${last}. Danach kommt nichts Neues. Nachfüllen: \`npm run diary new\`, siehe README.md unter „Taros Tagebuch“.`] : [];
  },
  packages: () => {
    const node = Object.entries(json('npm', 'outdated', '--json')).map(([name, { wanted, latest }]) => `- npm: ${name} ${wanted} → ${latest}`);
    const wanted = json('python3', '-m', 'pip', 'list', '--outdated', '--format=json', '--not-required');
    const mine = json('python3', '-c', 'import json,re; print(json.dumps(re.findall(r"^([\\w-]+)==",open("tools/requirements.txt").read(),re.M)))');
    const python = Array.from(wanted).filter(({ name }) => mine.includes(name.toLowerCase())).map(({ name, version, latest_version: latest }) => `- pip: ${name} ${version} → ${latest}`);
    const { total = 0 } = json('npm', 'audit', '--json').metadata?.vulnerabilities ?? {};
    return [...node, ...python, ...(total ? [`- npm audit: ${total} bekannte Sicherheitslücken`] : [])];
  },
};
const [name] = process.argv.slice(2);
if (name && !checks[name]) throw new Error(`Gibt es nicht: ${name}. Möglich: ${Object.keys(checks).join(', ')}`);
const todo = (name ? [name] : Object.keys(checks)).flatMap((one) => checks[one]());
if (todo.length) console.log(todo.join('\n'));
