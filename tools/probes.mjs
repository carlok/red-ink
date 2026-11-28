/**
 * Lists the probes and tools in tools/, each with the first line of its own header comment, and whether it still ran the last time
 * someone checked. Run: npm run probes
 *
 * A probe measures something and prints numbers (some also write screenshots into tuning/: run `git checkout -- tuning/` after one
 * unless you mean to replace them). A tool builds or checks something the repo needs. Neither is part of the regression.
 */
import { readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const DIR = dirname(fileURLToPath(import.meta.url));

/* Tools: they build or check, they are not probes. */
const TOOLS = new Set(["balance-run", "build-engine", "cdp-session", "chrome", "embed-glb", "make-audio", "offline-zip", "probes", "regression", "weight"]);

/* The last check of each probe: run with no arguments, 90 s limit, on a Mac with headless Chrome (CHECKED). "ran" means exit 0 and
   numbers printed; anything else says what happened. Update the entry when you run a probe and it no longer behaves. */
const CHECKED = "Sprint 31";
const STATUS = {
  "ai-probe": "ran, 5 s", "ambience-probe": "ran, 46 s", "audio-bed-probe": "ran, 72 s", "audio-probe": "ran, 2 s", "audio-sum-probe": "ran, 47 s",
  "autoplay-probe": "still running at 90 s: it plays whole fights in real time", "cam-probe": "still running at 90 s", "cam-sweep": "ran, 85 s",
  "combat-probe": "ran, 11 s", "crowd-probe": "ran, 18 s", "env-probe": "ran, 45 s (rewrites tuning/s17-env-*.jpg)", "font-probe": "ran, 13 s",
  "foot-probe": "ran, 7 s", "input-probe": "ran, 12 s", "key-probe": "still running at 90 s", "look-contrast-probe": "ran, 5 s", "look-probe": "ran, 9 s",
  "measure": "ran, 14 s", "portrait": "ran, 2 s; once failed deleting its Chrome profile (ENOTEMPTY: no retry, unlike cdp-session)",
  "pose-probe": "ran, 1 s; its walk reading is -1", "skin-gallery": "ran, 27 s", "skin-probe": "ran, 23 s", "skin-random": "ran, 17 s",
  "step-probe": "still running at 90 s", "ui-probe": "ran, 9 s", "voice-probe": "ran, 18 s, but read -47 dB at every moment: it seems to measure silence now",
};

const header = (file) => {
  const lines = readFileSync(join(DIR, file), "utf8").split("\n");
  for (const l of lines.slice(0, 12)) {
    const m = l.match(/^\s*(?:\/\*+|\*+|\/\/)\s*([A-Za-z0-9`"'(].*)$/);   /* the first line with words, not the comment opener */
    if (m) return m[1].replace(/\s*\*\/\s*$/, "");
  }
  return "";
};

const files = readdirSync(DIR).filter((f) => f.endsWith(".mjs")).sort();
const width = Math.max(...files.map((f) => f.length));
for (const kind of ["probe", "tool"]) {
  console.log(kind === "probe" ? `Probes (status as of ${CHECKED}):` : "\nTools:");
  for (const f of files) {
    const name = f.replace(/\.mjs$/, "");
    if ((kind === "tool") !== TOOLS.has(name)) continue;
    const st = kind === "probe" ? `  [${STATUS[name] || "not checked"}]` : "";
    console.log(`  ${f.padEnd(width)}  ${header(f).slice(0, 100)}${st}`);
  }
}
