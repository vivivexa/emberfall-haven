// Emberfall Haven hand-in program (Node 22, standard library only).
// The game is the game/ folder beside this file: plain static files a desktop
// browser loads offline. This program copies game/ and screenshots/ to the
// output folder and writes dossier.json with the vendored make.fun library,
// which is the summary the judge reads. Run it locally with:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// Play the game itself with `node serve.ts`, then open http://localhost:8080.

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The scorer caps: dossier text stays under 160 KiB, at most four screenshots
// of 256 KiB each, and game/ stays inside its file-count and size limits.
const havenCaps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function copyHavenIntoOutput(): void {
  mkdirSync(outputDir, { recursive: true });
  cpSync(join(repoRoot, 'game'), join(outputDir, 'game'), { recursive: true });
  mkdirSync(join(outputDir, 'screenshots'), { recursive: true });
  const shotsDir = join(repoRoot, 'screenshots');
  if (existsSync(shotsDir)) {
    cpSync(shotsDir, join(outputDir, 'screenshots'), { recursive: true });
  }
}

function writeHavenDossier(): void {
  try {
    const dossierText = buildDossier(outputDir, havenCaps);
    writeFileSync(join(outputDir, 'dossier.json'), dossierText);
    console.log('dossier.json written for Emberfall Haven');
  } catch (err) {
    if (!(err instanceof DossierError)) throw err;
    console.error(`dossier refused: ${err.message}`);
    process.exitCode = 1;
  }
}

copyHavenIntoOutput();
writeHavenDossier();
