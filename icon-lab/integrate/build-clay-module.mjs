/* Builds lib/clay-icons.js: the approved clay renders and soft-solid glyphs, ready for the Studio theme (lib/cozy.js).

   node icon-lab/integrate/build-clay-module.mjs

   Clay: each icon-lab/blender/out/<id>/<id>-on-tile.png (or the variant named in FILE, in the folder named in DIR; 1024 px, tile included) is downsized with macOS `sips` to 3× its
   largest display size and kept as lossless PNG, so the rendered colours stay exactly as approved; a clay not rendered yet is
   skipped with a note (Studio keeps its glyph there). Art: object renders without a
   tile (transparent PNG, e.g. out/week-box/week-box.png), downsized the same way to 3× their display box; a render that does not
   exist yet is skipped with a note, and Studio then keeps what it showed before. Glyphs: the SVG strings
   of icon-lab/glyphs/glyphs.mjs, drawn in currentColor; emblems: the statistical emblems of icon-lab/glyphs/stat-emblems.mjs, three styles each. Both go in as text, so the bundle stays one self-contained file. */
import { execFileSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { GLYPHS } from "../glyphs/glyphs.mjs";
import { STAT_EMBLEMS } from "../glyphs/stat-emblems.mjs";
import { EXTRA_GLYPHS } from "../glyphs/extra-glyphs.mjs";   // hand-made glyphs: page-head bell and gear, Alex' references

const LAB = join(dirname(fileURLToPath(import.meta.url)), "..");
const OUT = join(LAB, "..", "lib", "clay-icons.js");

/* largest size in Studio (px): 52 = card-head tile, 62 = choice tile ("One item", "A group"), 60 = Health measures (kept sharp at the detail head)
   and the symptom picker's row tiles (memory, cough, confusion, brain-fog, pain, thirst raised to 60 for it) */
const CLAY = {
  "protocol-pill": 62, "protocol-injection": 52, "log-scores": 52, "checkin-chat": 52, "wellbeing": 52,
  "pain": 60, "sleep": 52, "steps": 60, "calendar": 52, "guide": 52,
  "scores": 52, "dual-n-back": 52, "reaction": 52, "ask": 52,
  "word-game": 52, "arithmetic": 52,
  "morning": 52, "noon": 52, "evening": 52, "fatigue": 96, "thirst": 60,
  "resting-heart": 60, "hrv": 60, "finding": 52, "flask": 52,
  "memory": 60, "cough": 60, "confusion": 60, "brain-fog": 60,
  "protocols-folder": 52, "protocol-capsule": 52, "protocol-supplement-tab": 52, "protocol-softgel": 52, "protocol-group": 62,
  /* symptom emblems (symptom framework: log a symptom, add a symptom, questionnaire areas): 60 = a row tile in the symptom picker
     (lists and sliders elsewhere 52, the size of the time-of-day tiles); 96 = the big centred emblem atop a sheet */
  "dizziness": 60, "crash": 60, "dry-eye": 60, "runny-nose": 60, "sore-throat": 60, "palpitations": 60, "hot-flash": 60,
  "fever": 60, "nausea": 96, "heartburn": 60, "bloating": 60, "diarrhea": 60, "joint-pain": 60, "muscle-cramp": 60, "back-pain-low": 60,
  "anxiety": 52, "mood": 52, "daily-life": 52,   // questionnaire areas without a symptom of their own (checkins/q-area)
};
/* a render other than <id>-on-tile.png: the approved variant (B for the three times of day) */
const FILE = { "morning": "morning-on-tile-b.png", "noon": "noon-on-tile-b.png", "evening": "evening-on-tile-b.png",
  "protocol-group": "protocol-group-c4-on-tile.png", "thirst": "thirst-drink-on-tile.png",
  "protocol-injection": "protocol-injection-c-grey-on-tile.png", "crash": "crash-battery-on-tile.png" };
/* a render in another folder than out/<id>/: the approved variant (group tile: idea C4, the floating cluster) */
const DIR = { "protocol-group": "protocol-group-c4", "thirst": "thirst-drink",   // thirst: the person drinking (Alex, 21 Nov), not the glass
  "protocol-injection": "protocol-injection-c-grey",   // injection: teal tile, grey plunger, away from the Juno model (Alex, 26 Nov 2026)
  "crash": "crash-battery" };   // crash: our own idea, shoe → empty battery, instead of Juno's shoe with a falling arrow (Alex, 26 Nov 2026)

/* object renders without a tile, by display box in Studio (px, width × height): the setup card on Protocols (week-box) and,
   closed, the status card after setup ("Today · all as planned", week-box-closed, the same box),
   the Apple Health card on Insights (health-watch, 86 px wide; the render is upright, 664 × 1024, so 133 high) */
const ART = { "week-box": { file: "week-box.png", w: 132, h: 80 }, "week-box-closed": { file: "week-box-closed.png", w: 132, h: 80 },
  "health-watch": { file: "health-watch.png", w: 86, h: 133 } };

const tmp = mkdtempSync(join(tmpdir(), "clay-"));
const clay = {}, art = {};
try {
  for (const [id, px] of Object.entries(CLAY)) {
    const src = join(LAB, "blender", "out", DIR[id] || id, FILE[id] || `${id}-on-tile.png`), dst = join(tmp, `${id}.png`);
    if (!existsSync(src)) { console.log(`clay ${id}: ${src} not rendered yet, skipped`); continue; }
    execFileSync("sips", ["-Z", String(px * 3), src, "--out", dst], { stdio: "ignore" });
    clay[id] = "data:image/png;base64," + readFileSync(dst).toString("base64");
  }
  for (const [id, { file, w, h }] of Object.entries(ART)) {
    const src = join(LAB, "blender", "out", id, file), dst = join(tmp, `art-${id}.png`);
    if (!existsSync(src)) { console.log(`art ${id}: ${src} not rendered yet, skipped`); continue; }
    execFileSync("sips", ["-Z", String(Math.max(w, h) * 3), src, "--out", dst], { stdio: "ignore" });
    art[id] = "data:image/png;base64," + readFileSync(dst).toString("base64");
  }
} finally { rmSync(tmp, { recursive: true, force: true }); }
const glyph = Object.fromEntries(GLYPHS.map(g => [g.id, g.svg.replace(/^<svg /, '<svg aria-hidden="true" ')]));
/* the glyph lines: GLYPHS in order, the hand-made EXTRA_GLYPHS right after tab-insights (each with its comment line) */
const line = (k, v, trail = "") => `    "${k}": ${JSON.stringify(v)},${trail}`;
const extraLines = EXTRA_GLYPHS.flatMap(g => [...(g.comment ? [`    /* ${g.comment} */`] : []), line(g.id, g.svg.replace(/^<svg /, '<svg aria-hidden="true" '), g.trail)]);
const glyphLines = Object.entries(glyph).flatMap(([k, v]) => [line(k, v), ...(k === "tab-insights" ? extraLines : [])]);
/* statistical emblems: three styles each (a, b, c), shown one at a time by data-emblem on the phone frame (lib/studio.css) */
const emblem = Object.fromEntries(STAT_EMBLEMS.map(e => [e.id, Object.fromEntries(Object.entries(e.svg).map(([v, s]) => [v, s.replace(/^<svg /, '<svg aria-hidden="true" ')]))]));

const js = `/* ====== CLAY ICONS (Studio only) ======
   Generated by icon-lab/integrate/build-clay-module.mjs; do not edit by hand.
   clay: the Blender renders, tile included (3× their largest display size, PNG). art: object renders without a tile
   (transparent PNG, 3× their display box). glyph: the soft-solid glyphs (currentColor). emblem: the statistical emblems
   (stat-*), each in three styles a, b, c (explicit colours; lib/studio.css shows the one data-emblem picks).
   Used by lib/cozy.js (studio pass); every other theme ignores it. */
const ClayIcons = {
  clay: {
${Object.entries(clay).map(([k, v]) => `    "${k}": "${v}",`).join("\n")}
  },
  art: {
${Object.entries(art).map(([k, v]) => `    "${k}": "${v}",`).join("\n")}
  },
  glyph: {
${glyphLines.join("\n")}
  },
  emblem: {
${Object.entries(emblem).map(([k, v]) => `    "${k}": ${JSON.stringify(v)},`).join("\n")}
  },
};
`;
writeFileSync(OUT, js);
console.log(`wrote ${OUT} (${(js.length / 1024).toFixed(0)} KB)`);
