// Hands Nan Bobbin in. The game is already plain static files, so there is nothing to build: this copies game/ and
// screenshots/ to the output folder and has the kit's library write dossier.json from the copies.
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
import { cpSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const house = fileURLToPath(new URL('.', import.meta.url));
const handedIn = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// the scorer's own limits, so whatever it would turn away is turned away here first
const limits: DossierCaps = {
  text_max_bytes: 160 * 1024,
  screenshots: { max: 4, max_bytes: 256 * 1024 },
  game_max_files: 993,
  game_max_bytes: 48 * 1024 * 1024,
  game_path_max_bytes: 1000,
};

mkdirSync(handedIn, { recursive: true });
for (const folder of ['game', 'screenshots']) cpSync(join(house, folder), join(handedIn, folder), { recursive: true });

try {
  writeFileSync(join(handedIn, 'dossier.json'), buildDossier(handedIn, limits));
  const modules = readdirSync(join(handedIn, 'game', 'src'), { recursive: true }).filter((name) => String(name).endsWith('.js')).length;
  console.log(`Nan Bobbin handed in: ${modules} modules, ${readdirSync(join(handedIn, 'screenshots')).length} photographs.`);
} catch (refusal) {
  if (!(refusal instanceof DossierError)) throw refusal;
  console.error(refusal.message);
  process.exitCode = 1;
}
