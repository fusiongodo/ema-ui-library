# Handoff: where the symptom emblems go in the app

**From:** the Blender chat, which builds the clay emblems.
**To:** the agent that designs the framework for symptoms, check-ins and questionnaires.
**Status:** 22 Nov 2026. The emblems exist. Where they appear in the app is still open. That is the job of this handoff.

## Task

First set up the framework, meaning which areas there are and how symptoms move between them. Only then decide where the emblems appear. Alex has named four places:

1. **Spontaneous symptom logging under Check-ins.** "I just want to log one symptom right now." This needs a picker with a search and a list of symptoms with emblems; see the rough mock below.
2. **Custom check-in.** When setting up a regular check-in, the user adds symptoms as items. Open: what this looks like and whether it uses the same picker as in 1.
3. **Questionnaire categories.** A user who wants an official questionnaire first looks for the category, for example Fatigue. The category shows its emblem, and the questionnaires come below it. So the emblems also stand for categories, not only for individual symptoms.
4. **The slider during a prompted check-in (EMA).** If the symptoms were added to a regular check-in, which is prompted for example twice a day at random times, the emblem should also appear on the slider. Open: how, exactly.

Open framing questions:
- How do spontaneous logging and the custom check-in relate? Is it one picker, or two entry points?
- Are a symptom and a questionnaire category the same object, for example "Fatigue" as both?
- Which grouping applies: by body area, as in the mock, or by ME/CFS domain?

## The rough mock

`handoffs/symptom-emblems-mock.png` is three phone screens:
- **Left:** check-in settings, each score with its emblem, plus "+ Add score".
- **Middle and right:** the "Add a symptom" picker: a search, groups by body area, a selection circle per row, and an add button.

It is only a sketch of the idea. Alex: "I can't picture anything yet". It does not decide where the picker sits.

## Which emblems exist

All emblems are under `icon-lab/blender/out/<id>/<id>-on-tile.png`: 1024 px, pastel tile included.

**Base icons already used in the app:**

| Id | Symptom |
|---|---|
| `fatigue` | Fatigue |
| `wellbeing` | Overall wellbeing |
| `pain` | Pain; it actually shows headache |
| `sleep` | Sleep |
| `steps` | Steps |
| `thirst-drink` | Thirst (`thirst`) |
| `brain-fog` | Brain fog |
| `resting-heart` | Resting heart rate |
| `hrv` | Heart rate variability |

**Head family, finished, not yet on any screen:**

| Id | Symptom |
|---|---|
| `memory` | Memory problems |
| `cough` | Cough |
| `confusion` | Confusion |
| `crash` | Crash |
| `dizziness` | Dizziness |
| `heart-racing` | Heart racing |

**Body, finished, not yet on any screen:**

| Area | Id | Symptom |
|---|---|---|
| Back | `back-pain-low` | Lower back pain |
| Back | `back-pain-mid` | Mid back pain |
| Joints | `joint-pain` | Joint pain |
| Muscles | `muscle-cramp` | Muscle cramp |
| Hands | `numbness` | Numbness |
| Stomach | `indigestion` | Indigestion |
| Stomach | `stomach-pain` | Stomach pain |
| Stomach | `nausea` | Nausea |
| Stomach | `heartburn` | Heartburn |
| Belly | `bloating` | Bloating |
| Gut | `flatulence` | Flatulence |
| Gut | `diarrhea` | Diarrhea |
| Pelvis | `menstrual-cramps` | Menstrual cramps |
| Head | `sore-throat` | Sore throat, head version |
| Head | `tonsils` | Tonsils, head version |
| Neck | `sore-throat-neck` | Sore throat, neck close-up |
| Neck | `tonsils-neck` | Tonsils, neck close-up |
| Eyes | `dry-eye` | Dry eye |
| Eyes | `dry-eye-lid` | Dry eye with a lowered lid |
| Nose | `runny-nose` | Runny nose |
| Body | `fever` | Fever |
| Body | `hot-flash` | Hot flash |
| Heart | `palpitations` | Palpitations |

**Area emblems, finished 22 Nov 2026, not yet on any screen.** They head the questionnaires of an area (place 3 above) and its tile in the area list:

| Area | Id | Motif |
|---|---|---|
| Anxiety | `anxiety` | Lilac ball of yarn |
| Mood | `mood` | Sun behind a white cloud |
| Mood, alternative | `mood-plant` | Plant in a terracotta pot; to be reworked later |
| Daily life | `daily-life` | House with a broom |
| Daily life, extra | `daily-life-cleaning` | Broom and bucket; Alex: "very powerful" |

Breathing has no clay emblem yet; only the reference `icon-lab/refs/symptoms/body/ref-lungs-air-hunger.png` exists.

Overview sheets: `icon-lab/blender/out/body-pain-final.png`, `body-final-2.png`, `body-final-3.png` and `area-emblems-final.png`.

## How an emblem gets into the app

1. In `icon-lab/integrate/build-clay-module.mjs`, add the id with its display size in px to `CLAY`. Use `FILE`/`DIR` only for variants.
2. Run `node icon-lab/integrate/build-clay-module.mjs`. This writes `lib/clay-icons.js`.
3. In `lib/cozy.js`, add an entry for the visible name to the `CLAY` map, for example `"Back pain":"back-pain-low"`.
   - Trend and Health tiles additionally need the id in `MEASURE_CLAY`.
   - Icon tiles in cards are assigned by the card name, in `studio()`.
4. Run `./bundle.sh`. This writes `.dist/ema-wireframes.html`.

Emblems only appear in the **Studio** theme. Wire and the other themes must stay pixel-identical.

## What is not your job

New emblems or changes to emblems: those go to the Blender chat. Briefs are in `icon-lab/blender/briefs/`, references in `icon-lab/refs/symptoms/`.
