// Skyline Breaker — entry program for make.fun's best-physics-sandbox-game bounty.
// Node 22, CommonJS, standard library only. The game lives in ./game as static files.
'use strict';
const fs = require('node:fs');
const path = require('node:path');

const here = __dirname;
const out = process.env.MAKEFUN_OUTPUT_DIR || '/output';
fs.mkdirSync(out, { recursive: true });
fs.cpSync(path.join(here, 'game'), path.join(out, 'game'), { recursive: true });
fs.mkdirSync(path.join(out, 'screenshots'), { recursive: true });
if (fs.existsSync(path.join(here, 'screenshots'))) {
  fs.cpSync(path.join(here, 'screenshots'), path.join(out, 'screenshots'), { recursive: true });
}

const { buildDossier } = require('./vendor/makefun-game.ts');
fs.writeFileSync(
  path.join(out, 'dossier.json'),
  buildDossier(out, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    game_max_files: 993,
    game_max_bytes: 50331648,
    game_path_max_bytes: 1000,
  }),
);
console.log('skyline breaker: game/, screenshots/ and dossier.json written to', out);
