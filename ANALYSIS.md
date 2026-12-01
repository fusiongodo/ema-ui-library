# Analysis concept

**Read this before working on the Sharing tab, on Insights or on any chart that shows a result.** `GOALS.md` says what the app is; this file says what we compute from the data, how sure a result is, and what is shown at which amount of data.

Status: concept by Fable with Alex, 26–27 Nov 2026. Agreed at concept level. Not yet reviewed by a statistician. All thresholds (numbers of people) are proposals and open. The visual design (how to layer all this without overwhelming people) is the next step and not part of this file.

The picture to this file: `ema-tracker-presentations/presentations/analyse-konzept/evidenz-leiter.png`.

## 1. The data sources

Every piece of data plays one of three roles in an analysis.

| Role | Source | Details |
|---|---|---|
| **Exposure** (what the person takes or does) | Protocols | Substance or therapy, dose, schedule. Versioned. Logged by deviation: skip, extra, changed dose. As-needed (PRN) items logged when taken. |
| **Outcome** (what is measured) | Custom check-in scores | Named by the person, scale 0–10 with a direction (higher = better or worse). 2–4 mapping questions place each score on a granule of the general symptom tree, with facets. Several times a day (EMA). |
| | Standardised questionnaires | Validated instruments; the top five cover about 70 % of ME/CFS studies. Weekly or monthly. Selection: repo `mecfs-outcome-measures`. |
| | Health tracker | Apple Health / Health Connect: resting heart rate, heart-rate variability, sleep, steps. |
| | Cognitive games | Performance in any game, compared with the person's own benchmark. |
| | Reported side effects | What the person believes a protocol causes (section 8). |
| **Design** (how the comparison came about) | Trial periods | Blinded N-of-1 trial: which days were the substance, which placebo. |
| | Protocol history | Start, stop, skips, dose changes, on/off cycles as they happened in daily life. |

**People attributes** (age, illness duration, severity) are used to split results by group.

## 2. The evidence ladder

Every result stands on exactly one level. The higher the level, the more the statement may claim.

| Level | Design | What is compared | What can distort it | Certainty |
|---|---|---|---|---|
| 4 | Blinded N-of-1 RCTs, pooled | The same person on days with the substance and days with placebo, without knowing which | Little: too few people, blinding seen through | high |
| 3 | Natural experiments | The same person with and without, where the reason for the change did not depend on how they felt | Expectation (not blinded) | low to moderate |
| 2 | Before–after (interrupted time series) | The same person before and after a start, a stop or a change they chose | Regression to the mean, natural course, expectation, other changes at the same time | low |
| 1 | Cross-sectional | People who take it against people who don't | Sicker people take more (confounding by indication) | very low |
| 0 | Description | Nothing. Counting only | No claim about an effect | none |

**A change is assigned by its reason, not by its kind.**
- The person chose it (started, stopped, raised or lowered the dose): level 2. People change things because they feel worse or better; that is exactly what distorts.
- The reason is independent of how they felt (a fixed titration plan, a planned on/off cycle, a delivery gap, a forgotten dose): level 3.
- **Dose changes** are therefore level 2 by default. Across many people they add something else: if more dose goes with more effect (dose–response gradient), the certainty of the whole result goes up one step (section 5).

## 3. The effect measure

- **Same instrument for everyone** (e.g. RAND-36 Physical Functioning): the effect stays in the instrument's own units, as a **mean difference** (points on the scale). It can be compared directly with published trials and with the MID.
- **Different instruments for the same symptom** (custom scores; different questionnaires of one domain): the effect is converted to the **standardised mean difference (SMD)**: mean difference divided by the standard deviation. Its unit is "standard deviations", so scales of any length become comparable. Rule of thumb (Cohen): 0.2 small, 0.5 medium, 0.8 large. With small samples the corrected version is used (Hedges' g).
- Custom scores are first turned to one direction (higher = better).
- For custom scores the standard deviation is the person's own (day-to-day variation). Such within-person SMDs are **not** comparable with SMDs from published group trials, which divide by the variation between people.
- **MID (minimal important difference):** the smallest change a patient notices as relevant. "Statistically detectable" and "noticeable" are two different things. A MID exists per instrument, in that instrument's own units; it is shown as a line in charts that use those units. A chart on the SMD scale has no MID line (corrected 27 Nov 2026, Fable; Alex to check): it shows the rule-of-thumb marks 0.2, 0.5 and 0.8 instead. Responders (analysis 2) are therefore counted on one instrument, the most used one.

## 4. The model

1. **Each person is treated as one small study:** their own comparison (with vs. without) gives one effect and one standard error. Daily values of one person depend on each other (autocorrelation); this is accounted for, otherwise the precision is overstated.
2. **All persons are pooled with a random-effects model.** "Random effects" means: the model assumes that the true effect differs from person to person. It estimates
   - the **average effect** with its 95 % confidence interval,
   - the **spread between people** (heterogeneity, τ²),
   - the **prediction interval**: the range in which the effect of one further person is expected.
   The alternative, a common-effect model ("the true effect is identical in everyone"), is not plausible for ME/CFS and gives intervals that are too narrow.
3. The same thing written as one calculation is a **linear mixed model** on all raw data (random intercept and random effect per person). This is the normal analysis of a study with repeated measurements per participant, not an extra layer of caution. A plain "N = X" analysis (mean of the per-person changes, paired t-test) is the special case in which every person gets the same weight; it gives nearly the same average, but no statement about the spread.
4. **Sensitivity analysis:** the result is computed a second time on validated questionnaires only, and without people who changed another protocol in the same window. If the answer stays, it is robust.
5. **Multiple testing:** a list of twenty symptoms produces chance hits. The false-discovery rate is controlled (Benjamini–Hochberg).

## 5. The labels on every result ("How sure")

Three labels, always the same:

1. **Level** on the ladder (the design).
2. **Precision:** number of people and the 95 % confidence interval.
3. **Certainty:** very low, low, moderate, high.

The four words and the logic come from **GRADE**, the standard by which guidelines rate evidence. GRADE has no thresholds for the number of people; it is a structured judgement. We apply its logic by fixed rules and call it "certainty following GRADE", never "GRADE-rated" (a real GRADE rating is made by a review panel).

- **Start:** levels 1–3 start at low (observational data). Level 4 starts at high (randomised). Level 1 on its own is very low.
- **One step down** for each of:
  - *Imprecision:* the confidence interval includes "no effect" or does not exclude an effect smaller than the MID. (GRADE rule of thumb for a continuous outcome: below about 400 participants, consider it imprecise. With many measurements per person the interval decides, not the head count.)
  - *Inconsistency:* the kinds of measurement disagree (analysis 6), or observed and blinded data point in different directions. That people differ from each other is **not** a step down (corrected 27 Nov 2026, Fable; Alex to check): it is expected in ME/CFS and is a result of its own (analysis 2 and the prediction interval). Otherwise almost nothing could ever reach "high".
  - *Risk of bias:* e.g. people guessed their trial arm, many stopped early, other protocols changed at the same time.
  - *Indirectness:* the result rests on custom scores only, not on a validated instrument.
- **One step up** for each of: a large effect; a dose–response gradient.

On screen every result below "high" carries the plain sentence **"a signal, not proof"**.

**What appears on screen** (29 Nov 2026, see the result-page skeleton in `GOALS.md`): the section is called "Evidence". It names the study design in words (e.g. "same people, before and after they started; observed in daily life"), the number of people, and the certainty word. The level number 0–4 is not shown; Alex: nobody understands it. The ladder, the terms and the GRADE sentence are explained once, in the general Methods section.

## 6. The analyses

For one protocol ("Does it work?"). Each analysis appears only when its data is there (section 7).

| # | Question | Method | Chart |
|---|---|---|---|
| 1 | Does it work on average? | Pooled effect per symptom | Forest plot, one row per symptom |
| 2 | In whom does it work? | Distribution of the individual effects; share of responders (improvement ≥ MID) | Histogram of individual effects with the MID line |
| 3 | For which group? | Subgroup analysis: analysis 1 split by group, with a test of the difference between groups (interaction) | Forest plot, one row per group |
| 4 | Does more help more? | Dose–response (meta-regression on dose) | Curve |
| 5 | When does it start, how long does it last? | Time course after start and after stop (washout) | Averaged curve aligned to the event |
| 6 | Do the kinds of measurement agree? | Effect by source: questionnaires, check-ins, games, tracker | One row per source |
| 7 | How much is expectation? | Effect in observed data against effect in blinded trials | Two rows |
| 8 | How long do people stay on it? | Time to discontinuation (Kaplan–Meier) | Survival curve |
| 9 | Does it match research? | Our interval next to published trials | Forest plot with both |
| 10 | Where am I? | The person's own effect in the distribution of analysis 2 | Marker in the histogram |
| 11 | What do people report as side effects? | Incidence with interval; under substance against placebo (section 8) | Bars |

**Every chart names its method** (Alex, 29 Nov 2026): directly under each chart one line says which analysis it is. The captions:

| # | Chart | Caption (method) | Field of statistics |
|---|---|---|---|
| 1 | Effects per symptom (forest plot) | Random-effects meta-analysis of each person's own comparison · standardised mean difference (Hedges' g) or mean difference · 95 % confidence interval · corrected for multiple testing (Benjamini–Hochberg) | Meta-analysis |
| – | MID line or the marks 0.2 / 0.5 / 0.8 | Minimal important difference (a clinical threshold, not a test) · Cohen's rule of thumb on the SMD scale | Psychometrics / clinical outcome assessment |
| 2 | Responders | Responder analysis: share of people with a change ≥ MID · distribution of individual effects from the mixed model | Individual treatment response (N-of-1) |
| 3 | Groups | Subgroup analysis with a test for interaction | Meta-regression |
| 4 | Dose | Dose–response meta-regression | Meta-regression |
| 5 | Onset & duration | Event-aligned time course (interrupted time series) after start and after stop | Longitudinal analysis |
| 6 | By kind of measurement | Sensitivity analysis by outcome source | Sensitivity analysis |
| 7 | Observed vs. blinded | Comparison of study designs: before–after effect against the placebo-controlled effect | Placebo and expectation effects |
| 8 | Staying on it | Kaplan–Meier estimator of time to discontinuation | Survival analysis |
| 9 | Other studies | Our pooled estimate next to published trials and their pooled estimate | Meta-analysis |
| 10 | You | The person's own effect with interval, against the pooled effect and the prediction interval | Mixed model |
| 11 | Side effects | Incidence proportion with 95 % confidence interval; in blinded trials: difference between substance and placebo | Safety analysis (pharmacovigilance) |
| – | Evidence verdict | Certainty following GRADE, starting from the study design | Evidence-based medicine |
| – | Symptom reports | Descriptive statistics: distribution, percentiles, by group | Descriptive statistics |
| – | Correlation reports | Repeated-measures correlation within persons, also with a time lag | Multilevel correlation |

The abbreviation for the random-effects model is "RE model"; "REM" is avoided because it is read as REM sleep.

Note on 2: one person's effect from a single before–after comparison is mostly noise, and noise looks like "responders". The histogram is honest only with repeated switches per person (levels 3 and 4). This is where N-of-1 trials are stronger than a classic group trial.

The two other standard formats:
- **How are we?** (people × measurements): distribution of one measurement, by group, the person's place in it (percentile), the course over months.
- **What goes together?** (measurements × measurements): correlation within persons (repeated-measures correlation), also with a time lag (steps today, symptoms two days later: PEM). Always labelled as association, not cause.

## 7. What is shown at which amount of data

Nothing is shown below the anonymity threshold. Above it, the page grows with the data. An analysis that is not yet possible is not drawn as an empty chart; one line says that it comes with more data.

| Amount | Showcase example | Shown |
|---|---|---|
| Few | **Rapamycin** | Level 0 only: how many people, what they measure, since when. "Not enough data yet for a statement about an effect." |
| Medium | **HBOT** | Level 0, plus the pooled before–after effect per symptom (level 2) with a wide interval and "low certainty"; time course; reported side effects as counts. No subgroups, no dose–response. |
| Many | **Naltrexone** | The full list of section 6, including blinded trials (level 4), subgroups, dose–response and the comparison with published trials. |

These three are the fixed examples for the prototype.

Open: the thresholds. Proposal: any display from 20 people; a pooled effect from 50; a subgroup from 50 per group.

**Settled (Alex, 30 Nov 2026): side effects appear together with the effects, from 50 people with data before and after starting; never before the effects.** With few people, reports of side effects mostly show expectation and attention (a known immunosuppressant draws more of both), and they would stand alone without any effect next to them. Above the threshold they are shown also without a placebo comparison (HBOT); where blinded trials exist, the placebo weeks are shown next to them (Naltrexone). In the showcase, Rapamycin therefore shows no side effects.

## 8. Side effects

- The person writes or says what they believe a protocol causes. The proper term is **adverse event**; on screen: "reported side effects".
- Free text is individual. As with custom scores, 2–4 questions map each entry to a general term, so that entries can be counted. Open: the target vocabulary (candidates: PRO-CTCAE, made for patient reports in plain language; MedDRA, the regulatory standard) and its licence.
- Analysis: **incidence** (share of people who report it) with interval, severity, time of onset, and whether it was the reason for stopping. Shown only from the threshold in section 7 (50 people, together with the effects). Open: the method for the interval is not chosen yet (a Wilson score interval was used once in the prototype without being planned; it is gone again).
- The attribution is the person's belief. In observed data the wording stays "reported", without a causal claim. Only the blinded trial separates it: what is reported under placebo as well is the nocebo share.
- Many side effects look like symptoms of the illness. The regular measurements (same person, with and without) are the check.
- How entries come in (spontaneously or from a list) changes how many are reported; it is kept the same for everyone and stated on the page.

## 9. Rules for every result

- **Never a recommendation to take something** (legal, see `GOALS.md`). Wording is descriptive: "people who logged X reported …". No "X helps", no "try it".
- Proposal (Fable, not yet confirmed by Alex): no ranking of substances against each other ("what works best"), because it reads as a recommendation.
- Scientific terms are used and defined once in visible text, not behind a tap.
- All standard formats are generated for every protocol with enough data, whatever the result. Nothing is left out because it shows no effect.
