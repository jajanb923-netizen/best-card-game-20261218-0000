// TIDEBAZAAR — entry program for make.fun best-card-game-20261218-0000.
// The game itself is the static site under game/ (offline, no network, no
// build step). This program hands it in: it copies game/ and screenshots/
// beside this file into /output and writes /output/dossier.json with the
// kit's buildDossier from vendor/makefun-game.ts, under the scorer's caps.
// Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// Play locally with `node serve.ts`, then open http://localhost:8080.

import { cpSync, existsSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Preflight: fail loudly here, where the maker can read it, rather than
// handing in an entry with no game page or the wrong screenshot count.
for (const required of ['game/index.html', 'game/src/main.js']) {
  if (!existsSync(join(here, required))) {
    console.error(`main.ts: missing ${required} beside this file`);
    process.exit(1);
  }
}
const shotCount = existsSync(join(here, 'screenshots'))
  ? readdirSync(join(here, 'screenshots')).filter(name => /\.(png|jpe?g)$/i.test(name)).length
  : 0;
if (shotCount < 3 || shotCount > 4) {
  console.error(`main.ts: screenshots/ holds ${shotCount} images, the bounty wants 3 or 4`);
  process.exit(1);
}

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
  console.log('dossier.json written to', out);
} catch (err) {
  if (err instanceof DossierError) console.error('dossier refused:', err.message);
  else throw err;
  process.exitCode = 1;
}
