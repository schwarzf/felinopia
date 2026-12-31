// Startet den Browser für Tests und Zeichnungen. BROWSER_PATH gibt einen schon installierten an, den von Cloud-Sitzungen findet er selbst.
import { existsSync } from 'node:fs';
import * as playwright from 'playwright';

const CLOUD = '/opt/pw-browsers/chromium_headless_shell';

export const launch = (name = 'chromium') => playwright[name].launch({ executablePath: process.env.BROWSER_PATH ?? (name === 'chromium' && existsSync(CLOUD) ? CLOUD : undefined) });
