// Baut die Weiterleitungen für die alte Adresse in einen eigenen Ordner.
import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

export const buildOldSite = () => {
  const path = mkdtempSync(join(tmpdir(), 'alte-adresse-'));
  execFileSync('python3', [fileURLToPath(new URL('../tools/old_address.py', import.meta.url)), path]);
  return { folder: pathToFileURL(`${path}/`), remove: () => rmSync(path, { recursive: true }) };
};
