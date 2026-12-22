// Tidebend Kart Cup: entrypoint for the make.fun kart racer competition
// best-kart-racer-game-20261222-1600.
//
// The game itself is the static site under game/ (one self-contained
// index.html: pseudo-3D harbor circuit, eight karts on a starting grid,
// seven AI rivals, item boxes, drift boosts, lap counter and finish line,
// procedural WebAudio, no network requests). This program validates the
// hand-in before copying it to the output folder: the screenshots must be
// real JPEG/PNG renders within the size cap, the game page must exist and
// stay offline, and the dossier is then written with the vendored library.
//
// Local run:  mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { createHash } from 'node:crypto';
import {
  cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync,
} from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const MAX_SHOT_BYTES = 262144; // 256 KiB, the scorer's per-screenshot cap

function fail(message: string): never {
  console.error(`tidebend: ${message}`);
  process.exit(1);
}

// --- validate the game page -------------------------------------------------
const indexPath = join(here, 'game', 'index.html');
if (!existsSync(indexPath)) fail('game/index.html is missing');
const indexHtml = readFileSync(indexPath, 'utf8');
if (indexHtml.length < 30000) fail('game/index.html looks truncated');
for (const marker of ['Tidebend Kart Cup', 'itemRows', 'TOTAL_LAPS', 'drawKart', 'standings']) {
  if (!indexHtml.includes(marker)) fail(`game/index.html is missing its ${marker} marker`);
}
if (/https?:\/\//.test(indexHtml)) fail('game/index.html must not reference the network');
if (/<script[^>]+src=/.test(indexHtml)) fail('game/index.html must stay a single self-contained file');

// --- validate the screenshots: real renders, magic bytes, hash, dimensions --
const shotsDir = join(here, 'screenshots');
if (!existsSync(shotsDir)) fail('screenshots/ is missing');
const shots = readdirSync(shotsDir).filter((name) => /\.(jpe?g|png)$/i.test(name)).sort();
if (shots.length < 3 || shots.length > 4) fail(`need 3 or 4 screenshots, found ${shots.length}`);

function jpegSize(buf: Buffer): { width: number; height: number } | null {
  let i = 2;
  while (i + 9 < buf.length) {
    if (buf[i] !== 0xff) return null;
    const marker = buf[i + 1];
    const length = buf.readUInt16BE(i + 2);
    if (marker >= 0xc0 && marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc) {
      return { height: buf.readUInt16BE(i + 5), width: buf.readUInt16BE(i + 7) };
    }
    i += 2 + length;
  }
  return null;
}

for (const shot of shots) {
  const path = join(shotsDir, shot);
  const buf = readFileSync(path);
  const size = statSync(path).size;
  if (size > MAX_SHOT_BYTES) fail(`${shot} is ${size} bytes, over the ${MAX_SHOT_BYTES} cap`);
  const isJpeg = buf.length > 3 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
  const isPng = buf.length > 8 && buf.subarray(0, 8).equals(
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]));
  if (!isJpeg && !isPng) fail(`${shot} is neither a JPEG nor a PNG render`);
  const dims = isJpeg ? jpegSize(buf) : { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) };
  if (!dims || dims.width < 640 || dims.height < 480) {
    fail(`${shot} dimensions ${dims ? `${dims.width}x${dims.height}` : 'unknown'} are too small`);
  }
  const sha = createHash('sha256').update(buf).digest('hex').slice(0, 12);
  console.log(`tidebend: ${shot} ${dims.width}x${dims.height} ${size} bytes sha256:${sha}…`);
}

// --- cross-check shots.json: every declared capture must exist on disk ----
const shotsJsonPath = join(here, 'shots.json');
if (!existsSync(shotsJsonPath)) fail('shots.json is missing');
const declared = JSON.parse(readFileSync(shotsJsonPath, 'utf8')) as { name: string }[];
for (const entry of declared) {
  if (!shots.includes(entry.name)) fail(`shots.json declares ${entry.name} but it is not in screenshots/`);
}
if (declared.length !== shots.length) fail('shots.json and screenshots/ disagree on the capture count');

// --- ownership proof and README badges must name this competition -----------
const ownerPath = join(here, '.makefun', 'owner.json');
if (!existsSync(ownerPath)) fail('.makefun/owner.json is missing');
const owner = JSON.parse(readFileSync(ownerPath, 'utf8')) as { wallet?: string };
if (!owner.wallet || owner.wallet.length < 32) fail('.makefun/owner.json has no wallet');
const readme = readFileSync(join(here, 'README.md'), 'utf8');
for (const badge of ['badge/best-kart-racer-game-20261222-1600.svg',
  'kart-racer-game-20261222/rank.svg', 'kart-racer-game-20261222/reward.svg']) {
  if (!readme.includes(badge)) fail(`README.md is missing the ${badge} badge`);
}

// --- hand in: clear the output folder's contents (never the folder itself) --
mkdirSync(out, { recursive: true });
for (const entry of readdirSync(out)) {
  rmSync(join(out, entry), { recursive: true, force: true });
}
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
for (const shot of shots) cpSync(join(shotsDir, shot), join(out, 'screenshots', shot));

const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: MAX_SHOT_BYTES },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};
try {
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
} catch (err) {
  if (err instanceof DossierError) fail(`dossier refused: ${err.message}`);
  throw err;
}
console.log('tidebend: dossier written, the grid is ready to race');
