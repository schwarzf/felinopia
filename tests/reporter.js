// Knappe Ausgabe für alle Tests: nur Fehler, Hinweise und am Ende eine Zeile.
const COUNTS = /^(tests|suites|pass|fail|cancelled|skipped|todo|duration_ms) /;
const shorten = (text) => text.split('\n').slice(0, 14).map((line) => line.slice(0, 400)).join('\n    ');

const describeFailure = ({ name, file, line, details }) => {
  const error = details.error.cause ?? details.error;
  const [, place] = /((?:unit|browser)\/[\w.]+:\d+)/.exec(error.stack ?? '') ?? [];
  return `✖ ${name} (${place ?? `${file?.split('/').slice(-2).join('/')}:${line}`})\n    ${shorten(String(error.message ?? error))}\n`;
};

export default async function* report(source) {
  const counts = { 'test:pass': 0, 'test:fail': 0 };
  const began = Date.now();
  for await (const { type, data } of source) {
    if (type === 'test:diagnostic' && !COUNTS.test(data.message)) yield `  ${data.message}\n`;
    if (type === 'test:stderr' && !data.message.includes('Warning')) yield data.message;
    // Gruppen zählen nicht mit, nur ihre Tests.
    if (type in counts && data.details.type !== 'suite') {
      counts[type] += 1;
      if (type === 'test:fail') yield describeFailure(data);
    }
  }
  const { 'test:pass': passed, 'test:fail': failed } = counts;
  yield `${passed} Tests bestanden, ${failed} fehlgeschlagen, ${Math.round((Date.now() - began) / 1000)} s\n`;
}
