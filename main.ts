// Word Serpent entry program: hands game/ and screenshots/ to the output
// directory and writes dossier.json with the make.fun dossier library.
// Node 22 standard library only. No network. Runs in under 10 seconds.
import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { buildDossier } from './vendor/makefun-game.ts';

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(outDir, { recursive: true });

const gameSrc = join(process.cwd(), 'game');
const shotsSrc = join(process.cwd(), 'screenshots');

if (!existsSync(gameSrc)) throw new Error('game/ directory not found in the repository');
if (!existsSync(shotsSrc)) throw new Error('screenshots/ directory not found in the repository');

cpSync(gameSrc, join(outDir, 'game'), { recursive: true });
cpSync(shotsSrc, join(outDir, 'screenshots'), { recursive: true });

const dossier = buildDossier(outDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
});

writeFileSync(join(outDir, 'dossier.json'), dossier);
console.log(`Wrote ${join(outDir, 'dossier.json')} (${dossier.length} bytes)`);
