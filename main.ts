const fs = require('node:fs');
const path = require('node:path');

// Output goes to /output unless MAKEFUN_OUTPUT_DIR is set in the environment.
const out = process.env.MAKEFUN_OUTPUT_DIR || '/output';
fs.mkdirSync(out, { recursive: true });

function copyTree(src, dest) {
  fs.mkdirSync(dest, { recursive: true });
  if (!fs.existsSync(src)) return;
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    const from = path.join(src, entry.name);
    const to = path.join(dest, entry.name);
    if (entry.isDirectory()) copyTree(from, to);
    else fs.copyFileSync(from, to);
  }
}

copyTree(path.join(__dirname, 'game'), path.join(out, 'game'));
copyTree(path.join(__dirname, 'screenshots'), path.join(out, 'screenshots'));

const { buildDossier } = require('./vendor/makefun-game.ts');
const limits = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000
};
const dossier = buildDossier(out, limits);
fs.writeFileSync(path.join(out, 'dossier.json'), JSON.stringify(dossier, null, 2));
console.log('Skyline Breaker dossier written to ' + out);
