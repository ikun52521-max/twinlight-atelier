// Twinlight Atelier — entry program for make.fun's spot-the-difference bounty
// (Node 22, standard library only, erasable TypeScript: `node main.ts` runs it
// as-is, no build step, no install).
//
// The game itself is the static site under game/ — index.html plus ES modules
// that paint four scenes on canvas and synthesize every sound with WebAudio,
// so it plays offline in a desktop browser with no network request. This
// program hands the entry in: it copies game/ and screenshots/ from beside
// this file into the output directory ($MAKEFUN_OUTPUT_DIR, or /output in the
// grader's container) and writes dossier.json there with the vendored
// make.fun library, under the same caps the scorer applies.
//
// Copying is done file by file rather than with a recursive cp so that every
// directory it creates is 0755 and every file 0644 regardless of the source
// tree's modes, and so it only ever writes children of the output directory —
// never removing or chmod-ing the output directory itself, which the grader
// owns. Stale children from an earlier local run are cleared first so the
// dossier always describes exactly what was copied.
//
// Try it locally:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// Play it locally:
//   python3 -m http.server 8080 --directory game   # then open localhost:8080

import {
  chmodSync, copyFileSync, existsSync, lstatSync, mkdirSync,
  readdirSync, rmSync, writeFileSync,
} from 'node:fs';
import { dirname, join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError } from './vendor/makefun-game.ts';
import type { DossierCaps } from './vendor/makefun-game.ts';

const here = dirname(fileURLToPath(import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The scorer's caps for this bounty: dossier text, screenshot count/size, and
// the game tree's entry count, byte total and path length.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

/** Create `dir` (and parents) if needed, then pin its mode to 0755. */
function ensureDir(dir: string): void {
  mkdirSync(dir, { recursive: true });
  // Only chmod directories we own below the output root; the output root
  // itself belongs to the grader and is left exactly as found.
  if (dir !== out) chmodSync(dir, 0o755);
}

/**
 * Copy the tree at `src` into `dst`, creating directories 0755 and files
 * 0644. Returns the number of files copied. Symbolic links are followed to
 * their target's contents only when they name a plain file inside the tree;
 * anything else is an error, since the dossier refuses links outright.
 */
function copyTree(src: string, dst: string): number {
  let copied = 0;
  ensureDir(dst);
  const entries = readdirSync(src, { withFileTypes: true })
    .sort((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0));
  for (const entry of entries) {
    const from = join(src, entry.name);
    const to = join(dst, entry.name);
    const stat = lstatSync(from);
    if (stat.isDirectory()) {
      copied += copyTree(from, to);
    } else if (stat.isFile()) {
      copyFileSync(from, to);
      chmodSync(to, 0o644);
      copied++;
    } else {
      throw new Error(`main.ts: ${relative(here, from)} is not a plain file or directory; the entry cannot hold it`);
    }
  }
  return copied;
}

/** Remove a stale child of the output directory from an earlier local run. */
function clearChild(name: string): void {
  const target = join(out, name);
  // Guard the one thing that must never happen: deleting outside `out`.
  if (!target.startsWith(out + sep)) throw new Error(`main.ts: refusing to clear ${target}`);
  if (existsSync(target)) rmSync(target, { recursive: true, force: true });
}

function main(): void {
  const gameSrc = join(here, 'game');
  const shotsSrc = join(here, 'screenshots');
  if (!existsSync(join(gameSrc, 'index.html'))) {
    console.error('main.ts: game/index.html is missing beside main.ts; nothing to hand in');
    process.exitCode = 1;
    return;
  }
  if (!existsSync(shotsSrc)) {
    console.error('main.ts: screenshots/ is missing beside main.ts; the dossier needs its renders');
    process.exitCode = 1;
    return;
  }

  mkdirSync(out, { recursive: true });
  clearChild('game');
  clearChild('screenshots');
  clearChild('dossier.json');

  const gameFiles = copyTree(gameSrc, join(out, 'game'));
  const shotFiles = copyTree(shotsSrc, join(out, 'screenshots'));

  let dossier: Uint8Array;
  try {
    dossier = buildDossier(out, caps);
  } catch (err) {
    if (err instanceof DossierError) {
      console.error(`main.ts: no dossier.json written: ${err.message}`);
      process.exitCode = 1;
      return;
    }
    throw err;
  }
  const dossierPath = join(out, 'dossier.json');
  writeFileSync(dossierPath, dossier);
  chmodSync(dossierPath, 0o644);
  console.log(
    `Twinlight Atelier: copied ${gameFiles} game files and ${shotFiles} screenshots, ` +
    `wrote dossier.json (${dossier.length} bytes) to ${out}`,
  );
}

main();
