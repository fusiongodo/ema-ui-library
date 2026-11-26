# Reference audit: which model each emblem was built from

Audit of 26 Nov 2026 (read-only; nothing was changed). Covers every key in `lib/clay-icons.js` (clay, art, glyph, emblem), the therapy emblems in `lib/cozy.js` (THERAPY) and the Sharing tab glyph. Render files as mapped by `icon-lab/integrate/build-clay-module.mjs` (CLAY/FILE/DIR/ART). Contact sheet: `reference-audit.png` (reference left, our emblem on its tile right, same order as the table).

**Closeness:** copied = shape, pose and colours of the object taken over (our tile colour does not count as a change) · close = shape and pose taken, colours ours (or the other way round), or only one part copied · loose = only the idea · own = no reference.

**How the source was decided:**
- `refs/screens/*.jpg` are Juno screenshots (text on screen: "Help share Juno with the community", "Juno needs 5 more days with data"). The top-level `refs/*.png` are crops of them (icon-lab README); each one was found in the screenshots. Certainty: high.
- `refs/symptoms/ref-*.png` and `screen-2…6.png`: Juno's "Log a symptom" list, same phone session as the Juno screens (same status-bar timer); Vertigo, Confusion, Dry cough, Trouble focusing, Memory problems, Exercise intolerance are visible there. Certainty: high.
- `refs/symptoms/body/`: brief 55 says "reference icons from another app" sent by Alex. Same icon set and tile as Juno's symptom list; Tailbone pain, Elbow pain, Calf pain, Morning stiffness, Cold hands, Heat intolerance are visible in the Juno screens. Rows marked "Juno (likely)" are from the same set but not visible in our screenshots. Certainty: high for the visible ones, medium-high for the rest.
- `refs/symptoms/area-motif-options.png`: own sheet; its examples are Microsoft Fluent Emoji 3D (MIT, stated on the sheet) plus Alex's Juno crops (yarn, kettle).
- `refs/clay-board/`: style comparison board with sources in `SOURCES.md`; only `tuki-clay-running.png` (CC0) served as a model.
- `refs/group/`: sources in `refs/group/index.html` (Dribbble).

## Table

| id | Where in the prototype | Reference file | Source | Closeness | What is taken over |
|---|---|---|---|---|---|
| protocol-pill | Protocols: medication tile, "One item" choice | `refs/protocol-pill.png` | Juno (high) | copied | Scored white tablet, view from above at the same angle, colours measured from the reference, periwinkle tile (brief 05: "colours taken exactly") |
| log-scores | Today / Check-ins: manual check-in tile | `refs/log-scores.png` | Juno (high) | copied | Blank clipboard, dusty-rose clip, sky-blue tile, colours exact (brief 08) |
| checkin-chat | Check-ins: chat check-in tile | `refs/checkin-chat.png` | Juno (high) | copied | Two puffy bubbles (cream front, lilac back), overlap and tails, apricot tile, colours fixed to the reference |
| wellbeing | wellbeing / mood score rows | `refs/wellbeing.png` | Juno (high) | copied | Cairn of three pebbles (tan on top), teal tile, colours exact |
| sleep | sleep rows (Health, check-in) | `refs/sleep.png` | Juno (high) | copied | Cloud in front of a lilac crescent, frontal pose, lavender tile, colours exact |
| guide | "How it works" tiles in trial flows | `refs/guide.png` | Juno (high) | copied | Light bulb, flat peach ring, blue tile, layout and colours exact |
| calendar | intake-calendar card, "Consistency" | `refs/calendar.png` | Juno (high) | copied | Calendar layout (red header, two rings, grid, one red day) and the pink tile colour `#F4DBD6`. Changed only the medium: flat drawing to clay, circle to rounded square |
| memory | symptom picker, symptom sheets | `refs/symptoms/ref-memory-problems.png` | Juno (high) | copied | Head traced 1:1 from the crop (incl. ear and its tint), jigsaw hole, lilac piece at the same place; tile ours (butter yellow) |
| cough | symptom picker | `refs/symptoms/ref-dry-cough.png` | Juno (high) | copied | Traced head, white cloud with pale-blue rim, puff from the mouth; tile ours |
| confusion | symptom picker | `refs/symptoms/ref-confusion.png` | Juno (high) | copied | Traced head with lilac scribble ball above; tile ours |
| brain-fog | symptom picker | `refs/symptoms/ref-trouble-focusing.png` | Juno (high) | copied | Brain outline, gyri (reference luminance as relief), pink colours and fog band traced from the crop; tile ours |
| dizziness | symptom picker | `refs/symptoms/ref-vertigo.png` | Juno (high) | copied | Lilac spiral with three yellow stars in the same positions; tile ours |
| crash | symptom picker | `refs/symptoms/ref-exercise-intolerance.png` | Juno (high) | copied | Low sneaker with grey toe and heel caps, salmon arrow arcing over it; tile ours |
| dry-eye | symptom picker | `refs/symptoms/body/ref-eye-strain.png` | Juno (likely) | copied | Eye (blue iris, skin lid) copied; wind lines are our addition; tile ours |
| runny-nose | symptom picker | `refs/symptoms/body/ref-nose-runny.png` | Juno (likely) | copied | Grey nose, reddened tip, blue drop |
| palpitations | symptom picker | `refs/symptoms/body/ref-heart-palpitations.png` | Juno (likely) | copied | Pink heart with two vibration arcs on each side |
| hot-flash | symptom picker | `refs/symptoms/body/ref-fan-hot-flash.png` | Juno (likely) | copied | Coral folding fan, cream ribs, heat waves |
| fever | symptom picker | `refs/symptoms/body/ref-thermometer-fever.png` | Juno (likely) | copied | Thermometer with red tip and display, red heat waves |
| nausea | symptom picker, big sheet emblem | `refs/symptoms/body/ref-stomach-nausea.png` | Juno (likely) | copied | Pink stomach with green wave |
| heartburn | symptom picker | `refs/symptoms/body/ref-stomach-heartburn.png` | Juno (likely) | copied | Pink stomach with flame at the oesophagus |
| bloating | symptom picker | `refs/symptoms/body/ref-belly-abdominal-swelling.png` | Juno (likely) | copied | Belly in side view, red glow, arcs; the blue air bubbles are ours |
| diarrhea | symptom picker | `refs/symptoms/body/ref-roll-diarrhea.png` | Juno (likely) | copied | Grey toilet roll with yellow speed strokes |
| joint-pain | symptom picker | `refs/symptoms/body/ref-joint-elbow-pain.png` | Juno (high, "Elbow pain") | copied | Joint with red gap and red strokes on both sides |
| muscle-cramp | symptom picker | `refs/symptoms/body/ref-leg-muscle-cramp.png` | Juno (likely) | copied | Grey lower leg with red glow on the calf |
| back-pain-low | symptom picker | `refs/symptoms/body/ref-back-tailbone-pain.png` | Juno (high, "Tailbone pain") | copied | Back torso with red glow low on the spine |
| anxiety | questionnaire area tile | `refs/symptoms/body/ref-yarn-anxiety.png` | Juno (likely; "deine Vorlage" on the motif sheet) | copied | Lilac ball of yarn with loose end; strands thicker than the reference |
| mood | questionnaire area tile | `refs/symptoms/area-motif-options.png` cell S1 | Microsoft Fluent Emoji 3D "Sun behind cloud" (high; MIT licence) | copied | Sun upper left behind a puffy cloud, wavy yellow-orange corona, white cloud; tile ours. Licence allows use with notice |
| protocol-injection | Protocols: injection tile | `refs/protocol-injection.png` | Juno (high) | close (already changed) | Syringe shape, pose and perspective kept; now teal tile and grey plunger (`out/protocol-injection-c-grey`, decisions/protocol-injection-colours.md) |
| pain | pain score rows, symptom picker | `refs/pain.png` | Juno (high) | close | Frontal bust, burst with three rays at upper right, coral glow; head cream instead of grey, sage square tile instead of white circle (brief 12) |
| sore-throat | symptom picker | `refs/pain.png` (via the pain head) | Juno (high) | close | The same Juno-derived bust as pain; glow at the throat is ours; tile ours |
| thirst | thirst score rows, symptom picker | `refs/symptoms/ref-memory-problems.png` (head only) | Juno (high) | close | Head traced from the Juno memory icon; drinking concept, glass and colours ours (Juno's own thirst icon is a mouth, not used) |
| steps | Health steps rows and detail head | `refs/clay-board/tuki-clay-running.png` + `refs/steps.png` | tuki0918/clay-icons (CC0) for shape; Juno (high) for colours | close | Shape copied from the CC0 tuki shoe; cream body, tan sole and peach tile taken from Juno's steps icon |
| daily-life | questionnaire area tile | `refs/symptoms/area-motif-options.png` cells L1 + L4 | Fluent Emoji 3D (high; MIT) | close | House (red roof, beige walls, brown door, blue window) and orange broom after Fluent; the combination is ours |
| glyph tab-today | tab bar: Home | `refs/tab-today.png` | Juno (high) | close | Motif and proportions copied 1:1 (detached roof chevron, chimney, big door); colour is ours (currentColor) |
| glyph tab-checkins | tab bar: Check-ins | `refs/tab-checkins.png` | Juno (high) | close | Pulse line copied; our stroke and colour |
| glyph tab-protocols | tab bar: Protocols | `refs/tab-protocols.png` | Juno (high) | close | Diagonal capsule plus scored tablet copied; our stroke and colour |
| glyph tab-insights | tab bar: Insights, "View all trends" | `refs/tab-insights.png` | Juno (high) | close | Three bars copied; our weight and colour |
| glyph evaluation | Insights: evaluation card | `refs/evaluation.png` | Juno (high) | close | Document with folded corner and text lines copied; solid with cut-outs is ours |
| protocol-group | Protocols: "A group" choice | `refs/group/14-capsule-cluster-3d.png` | Dribbble "3D Pills Animation" (dribbble.com/shots/27271668; high) | loose | Only the idea of a floating cluster; items (capsule, tablet, softgel) and colours ours |
| glyph head-gear-line | page head | not in the repo ("Alex' references, 25 Nov 2026, a Notion-like style guide") | unknown | not judged | Reference image not stored |
| glyph house-chart | page head / Insights | not in the repo (same note) | unknown | not judged | Reference image not stored |
| glyph house | page head | not in the repo (same note) | unknown | not judged | Reference image not stored |
| glyph calendar | page head / Wire | not in the repo (same note) | unknown | not judged | Reference image not stored |
| glyph chat | page head | not in the repo (same note) | unknown | not judged | Reference image not stored |
| scores, dual-n-back, reaction, ask, word-game, arithmetic | Today scores, Check-ins games, Ask | none (brief 16–21: "No reference image exists") | own | own | – |
| morning, noon, evening | Protocols time-of-day folds | none (brief 22–24) | own | own | – |
| fatigue | fatigue / energy rows | none (brief 25) | own | own | Battery motif is generic (Juno's Pacing tab glyph is also a battery, not used as model) |
| resting-heart, hrv | Health rows | none; `refs/health/heart-pairs-options.png` is our own sketch sheet | own | own | – |
| finding, flask | Insights pattern cards, Trials | none (brief 29, 30) | own | own | – |
| protocols-folder, protocol-capsule, protocol-supplement-tab, protocol-softgel | Protocols tiles | none (briefs 34–36, Alex's spec) | own | own | – |
| art week-box, week-box-closed, health-watch | Protocols setup / status card, Insights Apple Health card | none (briefs 31–33) | own | own | – |
| glyph head-bell, head-gear | page-head buttons | none named (Alex, 24 Nov: "same soft-solid style") | own | own | Generic motifs |
| emblem stat-* (7) | Insights pattern cards | none (approved own sketch `glyphs/stat-emblems-sketch.svg`) | own | own | – |
| therapy Oxygen, HBOT, IHHT, Hydrogen | All protocols (lib/cozy.js THERAPY) | none | own | own | – |
| Sharing dot-cloud tab glyph | tab bar: Sharing | none | own | own | – |

## Summary

- **Closeness:** 27 copied, 11 close (incl. protocol-injection, already changed), 1 loose, 5 not judged (reference not stored), 35 own (18 clay, 3 art, 2 glyphs, 7 stat emblems, 4 therapy, 1 Sharing). All 52 clays are covered: 34 with a reference, 18 own.
- **Source of the 39 judged emblems:** 36 Juno (25 high certainty, 11 "likely" from the body set; steps counted here for its colours), 2 Fluent Emoji 3D under MIT (mood, daily-life), 1 Dribbble (protocol-group, loose); steps' shape is from tuki CC0.
- **To redesign first:** the 26 copied Juno emblems (all of the first 26 rows), then the Juno-based close ones (pain, sore-throat, thirst head, steps colours, the five tab/evaluation glyphs). Fluent and tuki items are licence-clean.
