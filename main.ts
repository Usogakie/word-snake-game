// main.ts — hands Sable the Word Serpent in to make.fun (Node 22, stdlib only).
// It copies game/ and screenshots/ from beside this file into the output
// directory and writes /output/dossier.json with the vendored house library.
// The game folder is found through MAKEFUN_BOT_DIR when the grader sets it,
// otherwise from this script's own directory — never from process.cwd().
// The output directory itself is a mount point: only its contents are ever
// cleared, never the directory itself.

import { cpSync, existsSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError } from './vendor/makefun-game.ts';
import type { DossierCaps } from './vendor/makefun-game.ts';

const botDir = process.env.MAKEFUN_BOT_DIR ?? fileURLToPath(new URL('.', import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(outDir, { recursive: true });

// Clear only the contents of the output directory, never the directory itself.
for (const name of ['game', 'screenshots', 'dossier.json']) {
  const target = join(outDir, name);
  if (existsSync(target)) rmSync(target, { recursive: true, force: true });
}

cpSync(join(botDir, 'game'), join(outDir, 'game'), { recursive: true });
if (!existsSync(join(outDir, 'game', 'index.html'))) {
  console.error('main.ts: game/index.html is missing after the copy');
  process.exitCode = 1;
}
mkdirSync(join(outDir, 'screenshots'), { recursive: true });
if (existsSync(join(botDir, 'screenshots'))) {
  cpSync(join(botDir, 'screenshots'), join(outDir, 'screenshots'), { recursive: true });
}

// The scorer's own caps: the dossier text is capped at 160 KiB, at most 4
// screenshots of 256 KiB each, game/ at most 993 entries and 48 MiB, and no
// path under game/ longer than 1000 bytes.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  const dossier = buildDossier(outDir, caps);
  writeFileSync(join(outDir, 'dossier.json'), dossier);
  console.log(`main.ts: wrote dossier.json (${dossier.length} bytes) to ${outDir}`);
} catch (err) {
  if (err instanceof DossierError) {
    console.error(`main.ts: no dossier.json written: ${err.message}`);
    process.exitCode = 1;
  } else {
    throw err;
  }
}
