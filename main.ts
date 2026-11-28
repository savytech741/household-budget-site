// Hearth & Home — a household budget site, entered in make.fun's
// "best household budget site" bounty. The site itself lives in app/:
// plain static files (HTML, ES modules, CSS — no build step, nothing
// loaded over the network), opened at app/index.html. This file is only
// the hand-in step. It gathers the finished site and the screenshots/
// folder beside it into the output directory and writes dossier.json,
// the summary the judge reads: the cover image, the first load's files
// and bytes, and the site's source, produced with the vendored make.fun
// library. vendor/makefun-frontend.ts must stay exactly as it is — the
// scorer requires dossier.json to be byte for byte what its own copy
// of that library writes.
//
// To run it outside the grader's container (where the output directory
// is /output), point MAKEFUN_OUTPUT_DIR at a folder of your choice:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// To look at the site first: `node serve.ts`, then open http://localhost:8080.

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join as joinPath } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

// Where this file lives, and where the submission is assembled.
const entryDir = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Copy a whole folder, creating the destination first.
function copyFolder(from: string, to: string): void {
  mkdirSync(to, { recursive: true });
  cpSync(from, to, { recursive: true });
}

// The scorer's own caps (reference/gate.json). Only text_max_bytes shapes
// the bytes written; the rest refuse an entry the scorer would refuse:
// more than 4 screenshots, or one over 256 KiB; more than 993 files and
// directories in app/, or 16 MiB of app files — app/ counts beside the
// output directory's own 1000-entry cap, its screenshots/ and dossier.json.
const dossierLimits = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
};

mkdirSync(outputDir, { recursive: true });
copyFolder(joinPath(entryDir, 'app'), joinPath(outputDir, 'app'));

// Screenshots are optional on disk, but the folder always exists in the
// submission; the first screenshot by name becomes the cover image.
const localShots = joinPath(entryDir, 'screenshots');
if (existsSync(localShots)) {
  copyFolder(localShots, joinPath(outputDir, 'screenshots'));
} else {
  mkdirSync(joinPath(outputDir, 'screenshots'), { recursive: true });
}

writeFileSync(
  joinPath(outputDir, 'dossier.json'),
  buildDossier(outputDir, dossierLimits),
);
