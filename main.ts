// DealHound entrypoint (Node 22, standard library only). The site lives in
// app/ beside this file: plain static files, no build step, and its deals in
// its own data file. The screenshots live in screenshots/. This program
// hands both in: it copies app/ and screenshots/ to the output directory
// and writes dossier.json there, the summary the judge reads, using the
// vendored make.fun library. The library's own caps mirror the scorer's
// (at most 4 screenshots, each at most 256 KiB; app/ at most 993 files and
// 16 MiB), so a build that passes here is shaped like one that passes
// there. Run outside the grader with MAKEFUN_OUTPUT_DIR standing in for
// /output:  mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-frontend.ts";

const here = fileURLToPath(new URL(".", import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

function copyTree(name: string): void {
  const from = join(here, name);
  if (!existsSync(from)) return;
  cpSync(from, join(out, name), { recursive: true });
}

mkdirSync(out, { recursive: true });
copyTree("app");
mkdirSync(join(out, "screenshots"), { recursive: true });
copyTree("screenshots");

// Fail fast, with a plain message, when the site itself is missing its
// entrypoint or its deal data: a dossier built from an empty app/ would
// look valid until the gate read it.
if (!existsSync(join(out, "app", "index.html"))) {
  throw new Error("app/index.html is missing from the output");
}
if (!existsSync(join(out, "app", "data.js"))) {
  throw new Error("app/data.js is missing from the output");
}

const shots = readdirSync(join(out, "screenshots"))
  .filter((file) => statSync(join(out, "screenshots", file)).isFile())
  .sort();
if (shots.length < 3 || shots.length > 4) {
  throw new Error(`expected 3 or 4 screenshots, found ${shots.length}`);
}

writeFileSync(
  join(out, "dossier.json"),
  buildDossier(out, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    app_max_files: 993,
    app_max_bytes: 16777216,
  }),
);
