// Last Light Harbor II — make.fun entry program (Node 22, standard library only).
// The game is the static site in game/ (game/index.html, one self-contained
// page, no network requests). This program copies game/ and screenshots/ to
// the output directory and writes dossier.json with the vendored make.fun
// library, exactly as the scorer will rebuild it.
//
// Local run:  mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

// The bounty's gate caps: only text_max_bytes shapes the dossier bytes; the
// rest refuse an entry the scorer would refuse (over 4 screenshots, one over
// 256 KiB, over 993 entries in game/, over 48 MiB of game files, a game path
// over 1000 bytes).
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
  if (err instanceof DossierError) {
    console.error('dossier refused:', err.message, err.limit ? `(cap: ${err.limit})` : '');
    process.exitCode = 1;
  } else {
    throw err;
  }
}
