# Backlog

**All published pages with their links: `LINKS.md`.** **Done items are collected in `DONE.md`** (what was asked for and built, by area, with dates; for the presentation).

Restructured 24 Nov 2026 into three views: **1 Now** (quick to-dos), **2 Order** (phases, one after the other), **3 Architecture** (building blocks A to I, not order-dependent). Every earlier backlog item now sits in exactly one block of section 3. Visual overview: `plan-overview.html`.

Abbreviations: GDPR (DSGVO) = General Data Protection Regulation; DPIA (DSFA) = data protection impact assessment; DPA (AVV) = data processing agreement with a service provider; DSA = EU Digital Services Act; DPMA = German Patent and Trade Mark Office; VM = virtual machine (an own rented server); UG = German limited-liability company (Unternehmergesellschaft).

## 1 Now: quick to-dos (24 Nov 2026)
Small, independent, possible today; nothing here waits for anything else.
- [ ] **Request licences by email:** FSS-9 (free, but the licence must be requested), CFQ-11 (Trudie Chalder, King's College London), MFI-20 (Ellen Smets, Amsterdam UMC). A short project description is enough (non-commercial, NGO, use in an app); no finished app needed. Details in block F.
- [ ] **Buy domains:** ntrials.org, scoreme.now (both checked free on 24 Nov 2026; all other ScoreME domains are taken). Block I.
- [ ] **Update Notion "Domains"** (app names reserved, new domains). Block I.
- [ ] **Find out Supabase costs** (to compare: own VM at Hetzner). Lower priority: only needed for Phase 4 (backend with database). Block D.
- [ ] Optional: **in PayPal, switch the payment source of the Apple subscription to the credit card** (only matters for the 2027 renewal). Block I.

## 2 Order: phases
Alex's core chain: "Prototyp fertig bringen, (fertige App), präsentieren, Leute gewinnen." Present a finished, working app, then give the presentation, then work together.

1. **Phase 1, finish the prototype** (can start now). Goal: the dummy wireframe is complete; missing parts such as Settings are added. Blocks A, B.
2. **Phase 2, build the finished app (iOS, SwiftUI).** Goal: a working app on the phone that can be presented.
   - The app is built from the prototype (block C).
   - All data is stored locally on the device; no own database backend and no cloud sync in this phase (block D).
   - Only a tiny stateless server, the "AI proxy", because the API keys for OpenAI Realtime and Claude must not ship inside the app; it stores no data (blocks D, E).
   - Apple Health: only read and displayed on the device, not yet in analyses (block D).
   - Games are pulled forward and already built here: HTML5 / web in a WebView, loadable later (block F).
   - TestFlight test with 10 to 20 selected people (blocks I, G).
3. **Phase 3, build and give the presentation** to win people for the team, incl. Alex's brother (port his Roblox game as a web version?). Block H.
4. **Phase 4, after the presentation: POSTPONED.**
   - Adapt the clay design; replace design parts that are still too close to the app "Juno" (with the team). Block B.
   - Android. Block C.
   - Backend with database, cloud sync, Apple Health sync to the server. Block D.
   - Apple Health in analyses. Block D.
   - Final questionnaire selection (OPEN). Block F.
   - App Store release. Block I.

## 3 Architecture: building blocks (not order-dependent)
Each block: goal, blocked by, unlocks, then its items. Items keep their original text and date; only heading levels changed.

### A Product & concept
**Goal:** the prototype (dummy wireframe) shows every flow the app needs, incl. Settings, Talk-only mode and data sharing.  
**Blocked by:** nothing.  
**Unlocks:** C (the app is built from the prototype), H (the presentation shows it).
**OPEN in this block:** whether two data-sharing scopes make sense (Settings); details of Talk-only mode.

#### Where we are (17 Nov 2026)

**Clickable in the prototype**
- Today, Check-ins with the slider sheet, Protocols (today, all, detail with intake calendar)
- Add flow ending in the review card
- Voice: listening layer with draft cards, guided mode, mic inside forms
- Insights: patterns, evidence screen, Ask (three questions) with pinned answers
- Personal trial: setup, running, weekly guess, early stop, result, and the helper's fill plan (flows `trial`, `trial-helper`)
- Protocol detail: several doses per day in the calendar, pickers for rhythm / start / end, Magnesium with "Test this"
- Looks: Cozy (one colour per area), Sky, Dusk, Meadow, Wire; intro (Hands)

**Decided**
- Principles 8 (one tinted card) and 9 (colour = place)
- Voice: speak first, conversation only when needed; one agent, global and local door; result is always the review of the manual flow; unsure values are saved with an `inferred` flag
- Frame of the app: Log → Understand → Together (see below)

**Open, by size**
- Small gaps in the prototype: Skip / Pause for today exist in the Swift app's check-in but not in the prototype's sheet (would be one quiet line, both closing the sheet); items without a detail screen are not tappable
- Trial, questions that showed up when it was drawn: "strong" can never appear with 8 weeks (4 pairs give at best about 1 in 8), so the hint / likely / strong labels need defining per trial length; the weekly guess only works if the person knows A is the substance; how the person's own Magnesium is paused during the trial and who buys capsules and filler; the prototype jumps from week 3 to the result
- Larger concepts, not designed yet: Apple Health and activity, sending a voice message to the app, time of day in Cozy, shared data
- Look and feel: intro (Hands is animated and in the prototype as a stopgap; a real animation with a story comes later, see below), the real companion illustration, Meadow background, ambient sound
- The real app: nothing is built in Swift yet; the prototype lives on branch `claude/clickable-prototype`, not merged, not pushed

**Suggested order** (17 Nov 2026; replaced on 24 Nov 2026 by section 2 Order)
1. ~~Pick an intro from the storyboards and animate it.~~ Done: Hands.
2. ~~Design the trial flow as a clickable prototype.~~ Done.
3. ~~Close the small gaps in the prototype.~~ Done, except Skip / Pause.
4. Port a first slice to the Swift app (Today and the check-in sheet in the Cozy look) to feel it on the phone.
5. Design Apple Health and activity in the prototype (feeds Patterns without logging effort).

Below: ideas that are not being built yet. Newest first.

#### Settings: next up, in the dummy first (Alex, 24 Nov 2026)
Settings were forgotten so far, in the prototype and in the real app. **This is the most urgent next step, built in the dummy (prototype) first.** What Alex wants in it:
- **Look:** pick the theme (today Wire and Studio) and a **dark mode**, which does not exist yet.
- **Ambient music:** on or off; later pick the kind of music, like Brain.fm (see Ambient sound).
- **Language.**
- **Sharing with research (privacy):**
  - By default the person is *asked* whether to share their data with research. They can switch the question off entirely, so they are never asked.
  - **Scope**, if they share: (a) only with research: a researcher gets the data, evaluates it in a study and publishes; or (b) also in anonymised public statistics: a public website for all users of the app, e.g. "x % of our users take Epitalon (an unapproved peptide), and among them wellbeing and Apple Health sleep show this effect".
  - Rule for (b): published only when fully anonymised and the group is large enough that nobody can be identified; never a figure where only 2 or 3 people take part (a minimum group size).
  - Open (Alex): whether two scopes make sense at all.
- Benefit: the app gets its basic switches, and the "Together" step (shared data) gets a clear, honest consent from the start.

#### Questionnaires: see your own results (Alex, 25 Nov 2026, later)
People should see the results of their questionnaires. Idea: a view per questionnaire, with a calendar for this questionnaire only, how often it has been filled in, and a graph of the score over the past fill-ins. Benefit: people see how their values develop and stay motivated to keep filling in. Not now; after the questionnaire cockpit.

#### Talk-only mode: the whole app is one conversation (Alex, 24 Nov 2026)
A mode in which the person only talks to the AI. The app is literally one chat (a call); everything else is logged in the background. The agent handles everything through smart questions: check-ins, protocols, intakes, deviations, trial steps. The person never has to operate the UI. The only exceptions: legal approvals on screen (Apple Health access, privacy consent) and starting / ending the call.
- Benefit: for days with little energy or for people who cannot read or tap much, logging costs no screen work at all, and the data still lands in the same places (Today, Protocols, Insights).
- Builds on: the global mic and draft cards (Decisions on voice), the guided mode that asks all scores, and the real voice stack (Realtime API, see "Real app").
- Open: whether the agent still shows draft cards to confirm or confirms by voice ("I've noted Naltrexon at noon as skipped, right?"); how the screen looks during the call; whether this is a setting or a separate start screen.

#### How the app hangs together (frame, 17 Nov 2026)
Three steps, one per area:
1. **Log** – Check-ins, Protocols, and later activity ("did too much today").
2. **Understand** – the Insights tab. Three sections:
   - *Patterns*: found automatically, one sentence each (see below).
   - *Ask*: the agent. It picks from a fixed set of built analyses and shows the result as a chart card; the language model only chooses and words, the numbers come from the built functions. "Pin to Insights" turns an answer into a widget, so every user's Insights tab becomes their own.
   - *Trials*: where a personal placebo-controlled trial lives (see below). Started from a pattern ("Want to know for sure?") or from a protocol's detail screen ("Test this").
3. **Together** – later: users share data on a privacy-compliant server so statistics across people become possible. This is what the name MEjority points at.

Activity matters most for step 2: the crash one or two days after overdoing it is the hallmark of ME/CFS, so "did too much → worse two days later" is the first pattern worth building. Needs an exertion score in the check-in.

#### Today is the reception (Alex, 19 Nov 2026)
Everything else is the back office; Today is what a good personal assistant who manages it all would tell you: not the details, only what you need or profit from most, with emotional intelligence and knowing the person. So Today carries a short briefing (a heads-up line or a careful banner, dismissible), and stays quiet when nothing is due. Examples: more active than your usual today; about your trial; a milestone.

**Scores as a fold (Alex, 19 Nov 2026):** "Scores · 7 days" threw four rows in the face, and there can be more scores. It becomes a fold like Morning / Noon in Protocols: a heading row that opens and closes, open by default so the page does not look empty. An emptier Today is fine; it fills up over time. Drawn: `today/home`, `today/home-scores-closed`.

Later idea: Today is modular and the agent asks after a while "Does the Today page annoy you? Shall we trim it? Just say it", then changes it.

#### Review of Insights and the trial flow (Alex, 18 Nov 2026)
**Being changed now**
- Pattern cards say what happened in words, numbers only after a tap: "After a skipped noon dose of Naltrexon, your fatigue, pain and brain fog were worse the same evening." / "Since you increased Naltrexon from 0.5 to 1 mg, your fatigue has decreased by 18 %." / a third card that is an evaluation of one protocol ("Your Rapamycin evaluation": shorter and worse sleep, slightly worse recovery, but lower pain, lower brain fog, more steps).
- Evidence screen: the chart card is liked; the plain list "The days" under it falls out of the quality of the app and goes.
- Trial step 2: "What should it change?" is too suggestive. New: "Which scores do you want to track?", chosen from the check-in scores, one marked as main outcome. The app should keep to scientific standards wherever that is practicable.

**To frame together before building (proposals, not decided)**

*Trial design: the app gives structures, the user decides (Alex, 18 Nov 2026).* My first proposal (the app derives period length from how fast the substance acts) was rejected: that is the app steering the trial, one level too high. Half-life, build-up time and block length are the user's design decisions. The app only offers the building blocks underneath.

His core sentence: **a trial is a protocol that is blinded and randomized in a structure that fits the substance. That is the only difference.** The same evaluations should exist for plain protocols (when a protocol starts, changes or stops).

Frame that follows from it (proposal, to discuss):
- *One evaluation, three levels of evidence.* The evaluation screen (like "Your Rapamycin evaluation") compares scores between two sets of time. Only the source of the two sets differs: observed (before / since a start or change, days after a dose), planned (open on / off phases), tested (blinded and randomized). The trial result is the same screen with the strongest badge.
- *What the app must do, because a person cannot:* draw the order by chance, keep the key hidden until the end, and report honestly what the chosen design can show at most ("can show: hint / likely / strong" as information, never as a requirement).
- *What the user decides, from a few structures:*
  1. What carries a label. Either **two containers A and B** plus a schedule that says which one to take from when (simple; fits two vials; weakness he named: over time you notice which one helps, so the blind dissolves), or **numbered single units** taken in order (each capsule, each pre-drawn syringe, each day's or week's box has its own number; the number tells nothing).
  2. How long the same kind runs in a row: every intake, every day, blocks of n days or weeks. Free choice, with a few presets as starting points.
  3. How long overall, and optionally how many days at the start of a block are not counted.
  4. Who holds the key: a helper who prepares from a fill plan, or yourself with coded stickers and shuffling.
- The fill plan is then just the list "label → real or placebo" in whatever unit was chosen.
- Open: does a trial live under Protocols (it is a protocol with two switches, "blinded" and "randomized") with only its result in Insights? Should "planned, not blinded" (open on / off phases) be offered as its own lighter option?

*Helper.* The idea is liked, but neither the user nor he understood the step when first seeing it. What is missing is the physical story before the question "who fills the capsules": what you need (empty opaque capsules, a filler, 8 small boxes), what the helper does once (about 20 minutes), what you do each week (take the next numbered box). Proposal: one illustrated "How it works in real life" step before the helper step, and a preview of what the helper will see. Also add a way without a helper, since many users are housebound: self-blinding with coded boxes (you fill both kinds yourself, seal them in identical boxes with a code sticker from the app, shuffle them; each week you scan the box and only the app knows which kind it was). This is the method of the self-blinding microdose study (Szigeti et al. 2021).

*Where a trial lives (Alex, 18 Nov 2026, undecided).* By clean architecture it belongs under Protocols. By feel it belongs to Insights: Protocols is the everyday side, Insights the scientific, statistical one, and Protocols is already crowded while Insights is calm, so a trial stands out there. He suspects "less clutter" might be a lazy reason. Working rule until decided: doing lives in Protocols, understanding lives in Insights. The capsule taken every day is a protocol item; the trial as an experiment (setup, status, result) is in Insights and can be started from both sides. This is what the prototype does now.

*Where a trial lives: decided (Alex, 18 Nov 2026).* The working rule above holds: doing lives in Protocols (the daily routine), understanding lives in Insights. A running trial also appears under Protocols as the capsule of the day.

*The person must not see any pattern (Alex, 18 Nov 2026).* Visible block boundaries slowly break the blind: if blocks always start on a Monday and last a week, every boundary is a moment where a change can be noticed. So: the capsule is taken every day without a visible rhythm, numbered single units taken in order; the app draws the order and also where each block begins (no fixed weekday, block lengths vary around the chosen length, the trial may open with a few placebo days); the days after a switch are left out by the app, which knows the key, and the person never learns which days those were. The person still has to set these values, but never sees the resulting schedule. The blind check asks what one thinks one took over the last days, not "A or B this week".

*Outcome of a trial is the person's choice (Alex, 18 Nov 2026).* Being forced to pick one score that decides is rejected: pain, brain fog, fatigue and sleep all matter. The person chooses: a composite score of all tracked scores, one score as primary outcome, or no primary outcome (all reported as equals). Note for later: a single pre-specified primary outcome is the convention in confirmatory trials, and the reason behind it stays true here: the more scores are judged side by side, the more easily one stands out by chance. The app does not force the choice but accounts for it: the choice is fixed before the start, and with several scores each needs a clearer difference before it is called "likely".

*Proper terms with an info icon (Alex, 18 Nov 2026).* A little more technical vocabulary (block duration, washout period, total duration, primary outcome, placebo, blinded, randomized), each explained on demand by a small picture and one or two sentences instead of being paraphrased on the screen.

*Blinding: teach the rule, not a recipe (Alex, 18 Nov 2026).* There are endlessly many ways to prepare (own capsules from powder, a small capsule inside a larger opaque one filled so it does not rattle, a placebo of equal size and weight, injections …). The app states what blinding requires (indistinguishable in look, size, weight, sound, taste; only the helper knows; units carry only a number) and offers example approaches in an optional guide. The guide is also the optional tutorial for a first trial and stays reachable from the Trials section.

*Block duration is exact and excludes the washout (Alex, 18 Nov 2026).* "About 1 week" is out. A block of 1 week with a washout of 3 days means: washout days, then 7 counted days, after a switch again washout days, then 7 counted days. Hiding where blocks begin does not need varying lengths: the order is drawn at random and not simply alternating (two blocks of the same kind can follow each other), and the trial can open with lead-in days.

*Rounding and phase (Alex, 18 Nov 2026).* One block takes washout + block duration (2 weeks + 3 days = 17 days). The total duration is rounded up to whole blocks so that at least the chosen duration is covered (12 weeks → 5 blocks = 85 days), and the screen says so. Since exact blocks would make boundaries predictable for someone who knows their settings, the app also draws where the first block begins (one block is split between start and end). Later, on the helper's side: the helper states what the control substance is (sugar, rice flour …).

*Tone of the trial texts (Alex, 18 Nov 2026).* Relaxed everyday language that still uses the proper terms ("real" and "placebo", "blinded"); action titles on the intro ("A helper fills the capsules", "You log as usual").

*How a trial starts: decided (Alex, 18 Nov 2026).* The kind of the first block is drawn at random, real or placebo, whether or not the substance was taken before. The person must not be able to tell whether the trial opens with a washout. Consequence: nothing about the start is visible or configurable. If the substance was taken right before the start (the app knows this from Protocols) and placebo comes first, the app leaves the first washout days out of the comparison; otherwise it does not. The number of capsules and the length of the trial are the same in every case, so the length gives nothing away.

*Preparation steps on the helper's side (first version built 19 Nov 2026, concept only, waiting for Alex's review).* His input: the helper prepares the blinded samples; tablets are hard to mask, opaque capsules can work; and for labelling "the helper could simply take the person's supplement organizer and sort placebo or active into it as the app says: Monday this, Tuesday that". Built on Sam's side: three choices before filling (form, placebo filling = the control substance, where they go), the fill plan as **Alex's pill organizer, one week at a time**, with numbered bags as the second way, a look-alike check (look, weight, sound, smell), an optional photo that stays sealed until the result, done with the next fill date. On Alex's side the result gets "How it was prepared".
Open after this pass:
- The rule on Alex's side still says "each one carries only a number"; with the organizer nothing carries anything. The third point needs new words ("nothing on it says which is which").
- Alex's daily screens still say "capsule no. 19"; with the organizer it would be "today's capsule".
- With the organizer the helper comes back every week and the plan stays with the helper for the whole trial: more chances to slip than one session with numbered bags. Whether the organizer should be the default is his call.
- Several organizers filled at once, and a reminder for the helper, are named but not drawn.
- The form picker is longer than its half sheet; "Examples with pictures" needs scrolling.

*Magnesium is the trial item (Alex, 18 Nov 2026, being built).* "Magnesium · paused for the trial" next to a separate "Study capsule" confused him. Under Protocols, Magnesium itself is shown as the active item with a "Trial" mark and today's capsule number; wording for the thing one takes: "trial capsule".

*A running trial under Protocols (being built).* The study capsule appears on today's page and under All protocols with the number to take today, has its own detail screen (intake so far, what to do about a missed capsule) and links to the trial status in Insights.

*Blind check once, at the end (18 Nov 2026).* A weekly "what do you think you took?" makes the person watch for an effect and can feed expectation; trials usually ask at the end. The prototype asks one question right before the reveal ("Could you tell when you were on Magnesium?"). A correct guess is not treated as failure: it can mean the blind slipped or that the substance did something noticeable. If the weekly data point is wanted later, it becomes a setting in the design step (at the end / weekly / never).

*Needs a statistics check before anything real is built:* the "can reach 'likely' at most" line and the chance figure in Details assume a test that re-draws the blocks the way the app drew them (random boundaries, varying lengths).

*Trial design step (built in the prototype, to react to).* Three values the person sets, nothing recommended: about how long one block lasts (1 day … 2 weeks, custom), days after each switch that are left out of the result (capsules are still taken), total length (2 / 4 / 8 / 12 weeks, custom). The helper step gets the physical story (what you need, what the helper does once, what you do) and a way to look at the helper's side. Further blinding variants (two labelled containers vs. numbered single units, injections, self-blinding) come later.

#### Protocols: physical therapies from a shared catalogue (Alex, 18 Nov 2026)
Protocols should become uniform across kinds. Besides substances there are physical therapies (HBOT, IHHT, mats and the like), and each needs its own configuration fields (IHHT has other settings than HBOT). Idea: a catalogue of therapies maintained by the app's team, each entry defining its configuration items. If a therapy is missing, the user sends a request to the backend and the maintainers add it. Seed it by hand with the standard therapies, with or without evidence; people may enter whatever they use.
Not for trials for now: physical therapies can hardly be blinded, so "What do you want to test?" stays with substances.

#### Trial: which scores (Alex, 18 Nov 2026, open)
Two thoughts that pull apart. (a) Simply everything one tracks anyway: all check-ins, the weekly ones, whatever exists; not yet framed. (b) For the weeks of a trial, a small chosen subset gets special discipline, and the app motivates the person to log at least those consistently. Possible reconciliation (mine): everything tracked is evaluated; the selection in the setup is a focus set the person commits to and gets reminded of, and the composite is built from it.

#### Trial setup: choose daily and weekly questionnaires (Alex, 28 Nov 2026, important feature)
- A monthly questionnaire cannot catch the change in a blinded trial with several blocks of a few weeks (take, stop, change dose). The trial needs questionnaires with a daily or weekly time window.
- When someone starts a trial, the setup flow offers the fitting daily and weekly questionnaires that are not yet part of their routine: for ME/CFS or Long COVID and for the chosen symptom areas. "Du brauchst das und das – welche davon möchtest du nutzen, wie viele schaffst du?"
- Note: Physical Functioning (RAND-36) can be asked more often, but it is only one subscale of the RAND-36.
- Which questionnaires: still to be found; research task in `mecfs-outcome-measures/app-model/ENTSCHEIDUNGEN.md`, Backlog A3 (if none exist: build our own short questionnaire).

#### Trial, helper side later: document the blinding (Alex, 18 Nov 2026)
Optional: the helper takes a photo or a short video showing that real and placebo look alike and make no sound when shaken, or documents a small visible difference. Later, when data are read across users (meta level), an AI can look at this material to judge the quality of the blind and weight the trial accordingly.

#### How scores and check-ins are structured (open, Alex, 18 Nov 2026)
Not known yet; it will probably settle once the general outcome-measure model is chosen (a common standard such as PROMIS). What it has to hold:
- Check-ins several times a day, daily, every few days; some weekly ones that look at other things.
- Benchmarks (the games), already in the app.
- Tracker data from Apple Health: also outcome measures.
- Maybe official questionnaires (Canadian Consensus Criteria, DSQ and the like). Too specific and not user-friendly as they are; open whether they come in at all.

Consequence for trials: scores are tracked independently of a trial. A trial only makes the intake of a protocol happen under certain conditions, so that statements about the scores become possible. "Which scores do you want to track?" in the trial setup is therefore not a function but a psychological step: start tracking something new, or decide what to keep up reliably during the trial. What does stay a real decision before the start is the main outcome.

Earlier thought on rhythm (mine, one option among several): one check-in that assembles itself. Each score has a rhythm (every check-in / once a day / every n days / weekly); the check-in asks what is due and shows the rarer scores as a short extra block that can be postponed. Alternatives: a separate format for everything that is not several times a day, or several kinds of check-in.

#### Custom scores: map them onto general categories (Alex, 1 Dec 2026; before app implementation and backend)
- Users define their own scores. Each custom score should be mapped, with single questions, onto a small set of general categories that the app offers. That keeps own scores comparable across users.
- Survey first: which categories do other apps use, and which do studies use?
  - Apps: Juno, Visible and others each have their own categories. Screenshots and profiles are in `similar_apps/`.
  - Studies: the self-defined scales from registries are already extracted, about 1,300 rows with a symptom area each, in `mecfs-outcome-measures/db/tables/register_selbstdefiniert.csv`. More in `custom_measures.csv`.
- From that, decide which general categories we offer and how a custom score is mapped onto them.
- Order: still part of concept and wireframes, so do it before implementation, before the backend and before anything else. It changes the data model.

#### Measuring exertion: tracker, check-in or log (Alex, 19 Nov 2026, open)
The tracker measures exertion well, but it is not the only way. Ideas he threw in, none decided:
- **Asked several times a day:** "How active were you in the last two hours?" Five times over the day is much more precise than one question in the evening about the whole day.
- **The scale drifts.** A subjective 1 to 5 for activity can shift completely over the years: what was a 5 then is a 2 or 3 once the person is better. (Known as response shift.) Speaks against subjective activity as the only measure, for the tracker or for counted things.
- **Just talk, the agent extracts.** The person speaks into the log and the agent pulls out measures such as "read for one hour". Open what counts (what was read, how demanding).

#### Trial: how well it is kept, and a gentle heads-up (Alex, 19 Nov 2026)
While a trial runs, check-ins (and the tracker) can be filled in too rarely. There must be a criterion; it could be set in the trial setup (which adherence one wants to reach). If the person falls below it: a heads-up, careful and never pushy, that can be ignored and swiped away or opened. Framed as "about your trial: what we noticed", with what could be done better or a small piece of information about the trial, nothing boring. **Only when needed:** if the person keeps to everything, the trial stays silent in the background. Milestones may speak ("week 2 done"). Tone matters doubly with this illness: no word that sounds like "try harder".

**Refined (Alex, 19 Nov 2026, later the same day):** the criterion follows what was chosen in the trial setup. The scores (and Health measures, questionnaires) picked there are the ones the app reminds about, very carefully; they are the ones that are best tracked consistently. The setup says so where they are chosen: a small sign with an explanation. The explanation also says that other scores are still evaluated afterwards, but the app does not remind about them. Drawn: a line with a bell on step 2 (`trials/measure`); a separate explanation sheet was drawn and removed again (superfluous). Still open: how often is "missed often", and whether the person sets it.

#### Patterns on the protocol detail screen
**Idea (Alex, 17 Nov 2026, brainstorm only):** on a protocol's detail screen, show what goes along with intake events, e.g. "skipped noon dose" as a predictor of worse fatigue, pain, brain fog. Too many possible statistics to expose directly.

**Direction**
- The app looks for a small fixed set of events: skips, dose changes, start/stop of a course, as-needed intakes.
- Each finding is one plain sentence in a "Patterns" section, at most three, ranked: "After a skipped noon dose your fatigue was 1.4 higher the next day (6 times)."
- Tap opens the evidence: "days after a skip" next to "other days", the single days listed, a plain confidence label (hint / likely / strong). Numbers like n, effect size and method sit behind "Details".
- Wording stays "goes along with", never "causes". Skips happen more often on bad days, so the direction is unclear; say that on the screen.
- A pattern can offer the next step: "Want to know for sure? Run a trial" → N-of-1 trial below.
- The Insights tab collects the patterns of all protocols.

#### Several doses per day
**Open (Alex, 17 Nov 2026):** the intake calendar shows one dot per day; unclear for medication taken 2–3 times a day.

**Direction:** keep the calendar, split the day dot into one segment per planned dose (morning / noon / evening); a missed dose is a hollow segment. Tap shows "Thu 30 Oct · morning ✓ · noon skipped · evening ✓". One line under the calendar names a repeated gap: "Noon dose missed on 4 of 8 Thursdays."

#### Trial screens: feedback of 19 Nov 2026
- The helper flow is "really solid"; details later. It still has an **"Excel vibe"** in places, most of all the "You'll need" list. He is unsure whether better design would only clutter a flow that is already complicated for a user; Claude's line: turn only the list of physical things into pictures, leave the rest plain.
- Wording: "Choose how" sounds wrong; "Fill by plan" instead of "Fill by the plan".
- The orange for Magnesium in the organizer only looks right in Sky; in the other themes the organizer's colours do not fit, and even in Sky it could be better.
- After a trial is started, the Trials section should have an "Add" at the right of its heading, like "Your protocols" in Wire.
- Setup: questionnaires chosen specially for this trial, kept abstract for now ("Instrument Q1, Q2, Q3"); which ones is a separate branch of the project (the outcome-measures work).
- Setup: Apple Health data can be ticked. His purpose for ticking: the person takes special care to wear and charge the tracker during the trial. Data that was not ticked can still be evaluated afterwards. What else ticking should mean he does not know yet. Claude's reading, not yet answered by him: ticked = fixed before the start and part of the result; not ticked = looked at afterwards, a hint at most.

#### Personal placebo-controlled trial (N-of-1)

**Idea (Alex, 17 Nov 2026):** Find out whether one substance really helps *this* person. A helper fills opaque capsules, some with the substance (A), some with placebo (B). The user logs intake and symptoms as usual without knowing which is which. After about two months the app unblinds and shows the result, e.g. "Your fatigue is measurably better in A weeks."

**Roles**
- Participant: blinded. Sees only "study capsule taken / missed".
- Helper: unblinded. Fills the capsules from a fill plan and never tells.

**How the secret is kept**
- The app draws the random order, not the helper (people randomize badly).
- The fill plan is shown only in a helper view: opened on the helper's phone via link or QR, or behind a helper PIN on the user's phone.
- The app locks the allocation and all A/B comparisons until the trial ends. No peeking.

**Design choices to make**
- Period length and count: e.g. 8 one-week periods in 4 pairs, order randomized within each pair. Pairs keep A and B balanced over time.
- Carry-over: substances that act slowly or linger blur the periods. Option to ignore the first 1–2 days of each period; warn that some substances are unsuitable.
- One primary outcome chosen before the start (e.g. fatigue), others shown as secondary. Prevents picking the best-looking score afterwards.
- Blinding check: at the end of each period ask "A or B this week?" If guesses are right most of the time, the blind failed and the result says so.

**Daily use**
- No new habit: the study capsule is one protocol item, check-ins are the outcome data.
- Missed doses are logged, not hidden; the analysis reports adherence.

**Result**
- Compare period averages, not single days (days within a week are not independent).
- Randomization test over the possible A/B orders gives an honest p-value for few periods.
- Show effect size with uncertainty first, "significant or not" second. With 8 periods only clear effects will show; say that up front.

**Limits to state in the app**
- Suited to supplements and optional add-ons. Swapping a prescribed drug for placebo needs the doctor.
- One person's result, not general evidence.

**Open questions**
- Helper view: second device or PIN on the same phone?
- Can the trial be stopped early, and what is shown then?
- Fixed templates (4, 8, 12 weeks) or free configuration?

#### Framework: minimum block length per intervention (Alex, 27 Nov 2026; concept only, not UI)
Pure concept item: plan it well first. It decides which options users get later and then shapes several parts of the app flow; how it is shown comes later.

**Goal:** for every intervention in the database (substance, protocol, therapy, physical therapy) it is fixed how long one block in the with/without alternation must be at least. From this the app recommends a block scheme (block length, number of block pairs) and leaves the transition days out of the analysis automatically.

**Background:** at the start of each block there are transition days in which the effect builds up or still lingers. They do not count in the analysis. Recommendation to users: at least 2 block pairs, rather more block pairs than longer blocks; the order inside each block pair is drawn by lot.

**To clarify / to framework:**
1. **Properties per intervention in the database:** half-life of the substance and its active metabolites; time to full effect (onset); time until the effect wears off (offset). Caution: the half-life does not say when the effect starts or ends. Onset and offset decide; the half-life is only a fallback when they are missing.
2. **Derived, fixed property: minimum block length.** Provisional rule of thumb: at least twice the longer of onset and offset. Not a norm; still to be checked.
3. **Distinguish cases:** substances, protocols (e.g. HBOT), therapies, physical therapy. Plus a category "not alternable" for interventions whose effect does not wear off or lasts long (e.g. training effects, lasting changes): with/without alternation does not fit, no block recommendation.
4. **Decision:** is the block length fixed centrally per intervention in the database, or does the app compute it from the properties and hand it to the user?
5. **Open:** may users enter their own values (e.g. half-life), or only pick interventions already in the database? Both were said. Proposal: only pick from the database; own values at most as a suggestion for review.
6. **Requirement for `ANALYSIS.md`:** the transition days per block are excluded from the analysis based on these properties.

Ignore special cases such as combination products or dose changes for now.

#### Ambient sound
Soft background sound in the real app (Alex, 17 Nov 2026: calm, focus-music feel). Not in the browser prototype; sound does not start reliably there. Needs an off switch and must never start on its own. Addition (Alex, 24 Nov 2026): the switch lives in Settings; later the person picks the kind of music, like Brain.fm.

#### Insights that stay hidden until a set time (Alex, 21 Nov 2026)
On a protocol the person can choose to see its insights only after a number of weeks from the start, e.g. "show me after 6 weeks". Until then the insight sits in Insights as a locked, hidden card: it is there, you can look forward to it, but its result stays covered.
- **Why:** so as not to fall for the placebo effect while still taking it; the person does not watch the numbers every day and talk themselves into an effect.
- **Difference to trials:** placebo-controlled trials are locked anyway and show their result only at the end. This is the same idea for ordinary protocol insights, without a trial.
- **Open:** where it is set (when adding the protocol or later on its detail screen), whether it can be opened early, how the locked card looks.

#### Insights tab
Empty in the prototype. Needs a first screen.

#### Add flow shows no result
After "Add to Morning" the Morning fold is still empty. The prototype has no state; decide whether a second "after" screen is worth it.

#### Reason for every protocol change: one question at start, stop or dose change (from another chat, 29 Nov 2026)
- The analysis concept classifies every change by its reason: chosen by the user = level 2, independent of how the user feels = level 3.
- Today the app only stores protocols as versions, without a reason. That makes level 3 impossible to detect.
- Fix: one question whenever the user starts, stops or changes the dose of something. Possible answers:
  - planned step (titration plan, doctor)
  - forgot it, or a supply gap
  - because I felt worse or better
  - because of side effects
- **When to ask (Alex, 29 Nov 2026):**
  - Not during the first setup ("Set up your protocols"). New users enter things they have taken for a long time; a "why did you start this?" for every item would annoy them.
  - Ask right away only for users who have used the app for a while and add a new protocol or change an existing one.
  - Protocols from the first setup get a flag "reason missing". The agent sees it in the database. At a fitting moment it asks casually, e.g. "Übrigens, ich bin neugierig: Hast du X deshalb angefangen oder deshalb? Erzähl mal, wie das kam." This needs an opportunity model in the background.
  - The agent fills a fixed template for this and asks as few questions as possible. That way the reason is added later, without overloading the first setup.

#### Long-term safety: one general follow-up question instead of side-effect categories per substance (from another chat, 29 Nov 2026)
- No substance-specific side-effect categories. Instead the app asks all users the same question every few months: "Hast du seit dem letzten Mal eine neue ärztliche Diagnose bekommen oder warst du im Krankenhaus?" → free text plus date.
- Later the free texts are mapped to a standard catalogue (MedDRA is the authorities' standard; a simpler list is enough at the start).
- Benefit: cancer, diabetes, heart attack and everything else are captured without knowing beforehand what to look for. Long-term studies do it the same way.

#### Late reports: a personal report code instead of proving account ownership (from another chat, 29 Nov 2026)
- Proving account ownership is hard, especially after the account was deleted. Deleted data are gone under the GDPR, and that is intended.
- Instead: every user gets a personal code when sharing their data, similar to a recovery key.
- With this code they can add an entry years later, e.g. "Krebsdiagnose 2031", even without an active account, as long as the pseudonymised dataset still exists.
- Whether a dataset stays open for late reports is the user's own choice at consent.

#### Role models and competing apps (Alex, 29 Nov 2026)
- **StuffThatWorks**
- **PatientsLikeMe**
- **Visible** ("Pacing for illness" is its App Store subtitle)
- **Juno** (Alex knows it already; our design is partly close to it, see B)

**Task: a profile per app** so we know where our niche is and where our strengths could be (who it is for, how it earns money, what happens to the data, what it does well, what it lacks).

**First check from another chat (29 Nov 2026; not checked by a second AI or a human):**

| App | For patients | How it earns money | Data public? |
|---|---|---|---|
| StuffThatWorks | free | company (Ltd.), own offer for pharma and life sciences | no, analyses only inside the app |
| PatientsLikeMe | free | sells anonymised data access and research services to companies, mostly pharma | summarised insights free for the community; data access for money |
| Visible | free without membership or band; membership with arm band costs | subscription plus arm band | no; users can opt in to studies and volunteer their data |

- All three are for-profit companies. None publishes datasets openly; one demonstrably sells data to pharma.
- Our approach differs: non-profit, explicitly no sale of data, only anonymised and aggregated results that are public, plus self-experiments (N-of-1). A real gap, not a copy.
- Side finding: "We do not sell data" is only credible and binding with a non-profit legal entity, written into the statutes (gUG or Verein still open, not urgent; see G).

### B Design
**Goal:** an own look (Wire and Studio themes, clay icons) that is no longer too close to the app "Juno".  
**Blocked by:** nothing for prototype work; replacing the Juno-like parts waits for the team (Phase 4).  
**Unlocks:** C (colours, tokens, icons and images go into `shared/`), I (no foreign artwork may ship).

#### Replace design parts that are too close to "Juno" (Alex, 24 Nov 2026, postponed to Phase 4)
Adapt the clay design and replace the places that are still too close to the app "Juno". Done together with the team, after the presentation.

#### Insights tab icon from the Swift app (Alex, 24 Nov 2026; moved here from "Real app: start the implementation")
- Keep from the Swift app: its **Insights tab icon** is perfect; Alex sends it to the designer.

#### Wire Today: a new colour for "Check-in now" (Alex, 24 Nov 2026)
In the Wire design, the "Check-in now" card at the top of Today is a pink-lilac. Alex wants a different colour; which shade is still open. Benefit: the most important card on Today fits Wire's calm, neutral look. Not started; do not build yet.

#### Protocol month view: redesign the intake calendar (Alex, 23 Nov 2026)
The "Last 8 weeks" calendar on a protocol's page (e.g. Naltrexon) is hard to read: each day is a circle split by thin bars for morning, noon and evening, and a skipped dose is only a lighter bar. Redesign it in the technical style of the "Protocols · Week" frame (protocols/week): one row per dose or one clear mark per day, a filled dot for taken and a struck-through circle for skipped. Benefit: a missed dose stands out at a glance, and patterns like "noon missed on Saturdays" become visible without reading the legend. Not started; do not build yet.

#### Themes (Alex, 18 Nov 2026)
- **Only three themes are maintained (Alex, 21 Nov 2026): Cozy, Studio, Wire.** Sky, Dusk and Meadow are set aside: no longer selectable in Play, their CSS and code stay so they can come back (`lib/play.js` THEMES, `#p-theme` in `wireframes.html`).
- Cozy archived (21 Nov 2026); Studio still uses its decorator.
- A sixth theme, "Studio", is being built from an inspiration he found (a calm consumer health app): neutral stage, grey cards, black pills for the main action, the area colour only in pastel icon tiles, soft dimensional icons, floating tab bar. Not a copy; principles only. Plan: several themes exist side by side, later the best parts are mixed into one look of our own.
- Cozy: "not bad, but can be developed further".
- A really beautiful sky as a background picture: he wants to pick reference graphics himself first.
- Icons he is unsure about: the capsule on the pattern cards (being replaced by an Insights icon in the source area's colour) and the flask on the Trials tile (left as it is for now).
- No visible scrollbar inside the phone in the prototype (done).

#### Icons of our own: the Icon Lab (Alex, 18 Nov 2026)
**How it works:** for each icon he sees the reference cut out of the inspiration next to three to five variants of our own, and approves one or rejects all. "Inspired, not copied": he wants to keep working on the variants himself. When every icon is approved, the set goes into Studio and the other themes. Everything is in `icon-lab/` (references, variants as modules and as single SVG files, generators, decisions); see `icon-lab/README.md`.

**Round 1 (15 icons), decided:** tab-today B, tab-checkins D, tab-protocols A, tab-insights D; protocol-pill, sleep, pain, evaluation in clay (A); steps as a footprint (E); calendar soft flat (B). For tiles, clay is clearly his direction.

**Clay method found and in use (state 21 Nov 2026):** the tiles are rendered in Blender (one material, one light, `icon-lab/blender/`); tab and control icons are a soft-solid glyph family (`icon-lab/glyphs/`). Both are built into the Studio theme of the prototype.
- **Built in:** protocol pill and injection, check-in, log-scores, wellbeing, pain, sleep, steps, calendar, guide, scores, the four games, ask; round 3: Morning, Noon, Evening (variant B, each on its own colour), fatigue, thirst, resting heart rate, HRV, finding (pattern cards), flask (Trials).
- **Alex on round 3:** flask and battery very good. He wondered whether all tiles should share one, more neutral colour, or a more minimal look, maybe as in Wire; not decided, to be compared side by side.

**Open:**
- **Protocol tablet: new orientation (Alex, 21 Nov 2026).** Keep the clay tablet exactly as in the reference, but lying flat and seen from slightly above, with the score line running at a slant, as in the rough sketch of 21 Nov.
  - The sketch is the tablet tile in the capsule and group sketches.
  - It is a decision; it needs no further discussion.
- **Kinds of protocol, each with its own tile (Alex, 21 Nov 2026):** a medication is the tablet (Naltrexon), a supplement is a capsule (Taurine), an injection keeps the injection tile, and a group (Morning supplements) needs its own tile.
  - For the capsule, the two-tone capsule and the amber softgel both please him.
  - For the group, the dish, the stack and the bundle are rejected. The pill-box cell is close, but it still looks like a lunch box. Gather good examples online before drawing again.
- Empty-state illustration, the companion, control glyphs.
- Detail heads for resting heart rate and HRV once those screens exist.
- **Mood emblem as a plant: rework later (Alex, 22 Nov 2026, not in the current sprint).** The `mood-plant` emblem is accepted as it is for now. Later, the side leaves should look less flat and stiff, more cupped and three-dimensional, with the soft central vein on every leaf, not only the middle one. Low priority: the current sprint is about getting the app finished once.
- The references are another app's artwork: never ship them, remove them before the repository becomes public.

#### Emblems for patterns on the Insights tab (Alex, 19 Nov 2026)
Part of the design area, not thought through yet. The pattern cards have no real icons. He likes the icon of the Today line ("More active than your usual today": a small graph with a star) and wants something in that style. Patterns come in kinds that could each wear their own emblem: one from Apple Health (the exertion pattern), one about a protocol event and symptoms (the skipped Naltrexon dose, "a special feature: hey, you skipped"), one overall evaluation (Rapamycin). Whether the kinds are really these three is open ("erstmal egal, Design-Prototyp").

**Feedback on the Apple Health screens (Alex, 19 Nov 2026):** "Bin schon sehr, sehr glücklich mit allem", "wirklich richtig gute Arbeit". Corrected after it: step numbers lowered twice (3,400 steps by 14:00 is too much for someone chronically ill; now 950 today against a usual of 300 to 500 a day, his figures: 950 and 400), only one gap in the Health graphs on a presentation page, the explanation sheet for gentle reminders removed (not well designed, superfluous; the line with the bell stays, "sehr gut"), "Used in 1 pattern" reworded ("used" sounds as if the user had used it), the 0 to 10 scale named under score differences. Still open from his walk-through: only Steps has a detail page (accepted for now).

#### Design: a theory of our own from comparable apps (Alex, 19 Nov 2026)
Belongs to the design area (clay tiles, Icon Lab, backgrounds). Analyse the design of other, comparable apps; find out what we like; from that develop a kind of theory of our design requirements, the ones that resonate with Alex as project manager; then apply these principles ourselves. Order: collect and look (with him, since resonance is his call), name what works and why, write it down as principles, only then draw. Not started.

#### Design work that is not SVG: backgrounds, pictures, avatars (Alex, 19 Nov 2026)
When the icons are taken up again with Blender or another program (the clay look, see the Icon Lab below), a second, separate piece of design work belongs next to it: **really beautiful backgrounds.** His example: at a certain time of day an orange and pink evening sky, not a sunset as a motif, just the clouds and the sky, running in a gradient into a slightly beige white. More of the same kind is needed: backgrounds, pictures, avatars; "a lot of design work that is not SVG".
- The style he means for the cloud pictures is the **Sky theme as it is now**, with its clouds and its moon: "der Mond, die Wolken, herrlich". That is the reference for skies, not for the clay objects.
- Related, already noted: a real sky as a background picture (he wants to pick references first), time of day in Cozy, the real companion illustration.
- How it is made is open, together with the tool question for the intro and the clay icons (video and image models, Blender, animation programs).

#### Meadow: background shapes
(Alex, 17 Nov 2026; being done 18 Nov.) The moving discrete blobs in the Meadow background distract. Replace with very soft gradient fields that shift slowly. Keep the shape inside the "Check-in now" card; he likes how it frames the button.

#### The app follows the time of day
Dark blue at night, lighter in the morning, more colour during the day (Alex, 17 Nov 2026). The Sky theme already does this; open how it combines with one colour per area in Cozy. Goes with: a loving companion that is always there, and soft background sound (see Ambient sound).

#### Intro: a real animation with a story
**Alex, 17 Nov 2026:** the seven storyboards are nice but none shows what he wants to say: everyone contributes their part of the data to the whole, and together that changes something and brings light into the dark. No literal cloud. The animated Hands intro is "a bit annoying" and stays only until this is done. He wants to think about the story himself first.

Picture ideas to start from:
- A blurry picture gets sharp: every contribution is one pixel.
- A dark room and many lamps: each lights one patch, only together they show what is in the room. Closest to "sharing data" plus "light into the dark"; could be combined with the hands (each hand puts down a light).
- A mosaic: everyone lays one stone, the motif shows from afar.
- Points become a line: single measurements say nothing, many show a curve.

**The story in his words (Alex, 18 Nov 2026):** millions of people with this illness collect data points every day, each alone; there are hardly any studies because the illness is underfunded. Here the data is collected for free, unified, and brought to one centre where the crossover evaluation is made. If something helps several people (ideally something that can be blinded, checked against placebo), the signal shows in the data; the statistics are published, so others find it too. Swarm intelligence; light into the dark; the Middle Ages are broken through and a kind of Enlightenment begins.

**Scene proposal "One dot each" (Claude, 18 Nov 2026; not yet seen as pictures):** the hero is the dot, the same dot a person sets in the app every day.
1. Dark. One dot lights up: one person, one day. Alone it says nothing.
2. Pull back: dots everywhere in the dark, scattered, each alone, flickering.
3. They set off: thin trails of light travel to one centre.
4. In the centre the heap sorts itself: noise becomes two rows (real and placebo), and one row rises. A signal.
5. The signal turns into light and runs back out along the trails to every dot; the dark ground becomes dawn.
6. Wordmark over the bright sky.
Spoken lines to try: "Every day, millions of us notice what helps." / "Alone, it's a guess." / "Together, it's a signal." / "MEjority."

**Version 2 (19 Nov 2026), after his feedback on the first sketch.** He likes the story ("richtig geil") but frame 4 fell out of the picture: until then the dots were people, then they were suddenly trial data points in a chart. He wants it integrated, not removed. The cause sat in frame 3, where the people themselves moved to the centre. Now two things exist: a **star is a person and stays where it is**; a **spark is a data point and travels**. Sparks all look the same on the way (blinded); only in the centre they show their colour and sort into two layers, and the "real" layer lifts off the "placebo" layer. Same place, same sky, the people still around it; no axes. In frame 5 the lifted layer becomes the light that runs back along the same trails. Sketches: `intro-storyboards/sketches/one-dot-each.png` (first), `one-dot-each-2.png` (version 2). Open: his verdict on version 2; whether the lift should stay modest with some sparks left unsorted, so it reads as a signal and not as proof.

**His feedback on version 2 (19 Nov 2026):** he likes showing the whole process of statistics and empirical studies with glowing points and structures. The solid disc in frame 5 is "much uglier"; the first frame 5 (rays bursting to all points) was much nicer. Open for him: how the points should move and relate to each other so that it makes sense in the end; he asks what else is possible. And a new concern: "people, and data flows from each of them into a centre" feels like **Big Brother**; not nice either.

**Motion studies (being built 19 Nov 2026), `intro-storyboards/motion/index.html`:** six rough looping animations with points only, to choose a way of moving. 1 Sammeln (the storyboard, with the old burst instead of the disc), and five without a hub: 2 Gleichtakt (stars blink at random, then fall into step like fireflies), 3 Sternbild (threads between neighbours, a figure stays lit), 4 Schwarm (drifting sparks align into one rising band), 5 Kompass (each person's points stay with them; only the direction of their own difference shows, and most needles point the same way), 6 Verteilung (sparks pile up into two bell curves of points, one shifted). Claude's leaning: 5 answers the Big Brother concern best and is closest to what really happens (everyone runs their own trial, the per-person results are pooled).

**His verdict on the six study ideas (19 Nov 2026), before seeing them move:** stars sending their data to the middle is **not** Big Brother; that was a misunderstanding. Big Brother would be people shown connected by lines and sharing data. With stars it is fine. Gleichtakt, Sternbild and Schwarm are out ("lame"). **Verteilung is good**: points plus a statistical concept. The two sketches were much better than the study ideas. What the story should carry, in his words: science, sharing data, bringing enlightenment together, detecting signals together and letting the group learn from it, a distributed system, cooperation, integration, the statistical empirical process; take a part of that and make a simple, beautiful picture story with glowing points; at the end light, or hands in a circle, or only points. It does not have to be about people. He wants Claude to work the story out in every detail; the builder only executes.

**Script, version 3:** `intro-storyboards/script-one-dot-each.md`. The sketch story plus the distribution: sparks fall to the horizon and pile up into two heaps of points (placebo, real); the shift between them is the signal, and the warm heap becomes the rising sun whose light reaches every star. Not yet approved; nothing is built from it.

**Where it stands (Alex, 19 Nov 2026, after seeing everything):** the first sketch "One dot each" is his favourite (dot, stars, lines, the curve, the burst); the second sketch has good concepts but its frame 5 is bad; of the motion studies only the two heaps of points count. Next question, his: in which algebraic, geometric and statistical structures the stars could arrange themselves so that a good story comes out. **Method: SVG is finished for him**; candidates are video models fed with good stories, Blender, animation programs. The summary for quick access is `intro-storyboards/README.md`.

**Short version of "The cloud" (Alex, 19 Nov 2026, evening; backlog, nothing built):** the picture is now much clearer in his head, and it is short: **5 to 7 seconds in all** (the playable draft runs 18). One single star. Pull back: many stars. Suddenly a dimension is added: it is a sphere, and it turns. Single points go into the centre; one impulse goes out to all, and every star lights up as it is hit. Then it is suddenly two-dimensional: all lit points go to a line at the top, fall down, and out of the ground jumps the distribution with its two peaks. From that a circling swirl of **three points** forms; hands move over it and apart again, and there stands "MEjority". Written out beat by beat in `intro-storyboards/script-cloud.md` (section "Short version"). What is new against the long script: the length, a sphere instead of a loose cloud, the swirl has three points, the hands close over the swirl and open to the wordmark. Open: the timing per beat (Claude's proposal is in the script), and how it is made (not SVG; the Three.js particle draft is not judged yet).

**Verdict on the playable draft (Alex, 19 Nov 2026, late):** "richtig fucking geil", "Gold, pures Gold". The draft (`intro-storyboards/cloud/index.html`, link in `LINKS.md`) is kept as the reference for the final animation. Still to rework: the acceleration, how abruptly some things happen, and the visual look. **Not now and not in this technique:** the draft is plain JavaScript; the real one is made later in other tools (Blender and whatever else fits), "zu gegebener Zeit". Until he says so, nothing more is built on the intro. When it is taken up: start from the short version (5 to 7 seconds) and this draft together.

**Feedback on the draft, round 1 (Alex, 19 Nov 2026, late; round 2 is being built in the same file):** 0 to 4.5 s perfect. The turn after the pull-back is jerky and reverses direction; it should begin during the pull-back and run on in one direction (observer to the right, cloud to the left). Givers stay in place and send a small light signal down a faint thin ray. The centre must not explode: it lights all gently along thin rays, and each star glows up when reached, not white. The switch to the chart (stop, jerk, thrown to the ceiling) loses the flow; it has to be one continuous movement. Details and Claude's changes: `intro-storyboards/script-cloud.md`, last section.

Alternatives for the picture world, same six beats: (a) night sky, loose stars are joined into a constellation that can be read, then day breaks; fits the Sky theme. (b) everyone carries a small flame to one place; together they become a beacon whose beam shows the way back to all; closest to "Middle Ages to Enlightenment". (c) Earth at night with lights, most literal for "millions everywhere".
Cautions: historical props (torches, monks) turn into pathos quickly; stay abstract with dark and light. Show a signal, not a cure; the app itself says "likely" at most.

Making it: Claude has no image or video model; the storyboards are hand-written SVG. External services are an option (he is open to it). Video from a start and end frame: Kling about $0.07–0.14 per second, Veo 3.1 Fast about $0.10–0.12, Veo 3.1 Standard $0.40 (prices read 17 Nov 2026); an experiment of 20–30 clips is roughly $10–30. Generated video garbles text, so the wordmark is always laid over in code.

#### Intro: several concepts to choose from
**Idea (Alex, 17 Nov 2026, not to build yet):** the intro should say "many people together". His picture: cartoon hands come together in a circle, stacked, go up together, then a warm orange sun and the wordmark MEjority. Plan: work out several different concepts, he picks a few, those get built as animations, then compare.

Seeds:
- Hands huddle → hands go up → sun rises behind them → wordmark.
- Many small lights, one per person, drift together and become the sun.
- A town at dusk: windows light up one by one (people at home, each alone), until the lit windows form the wordmark. Speaks to being housebound and unseen.
- One cloud, joined by more, parting to show the sun (grows out of the current intro).

### C App code & platforms
**Goal:** the real iOS app in SwiftUI, built from the prototype; Android later from the same shared source.  
**Blocked by:** A (prototype finished).  
**Unlocks:** H (a working app to present), I (TestFlight).

#### Platforms and one shared source (proposal: Claude, 24 Nov 2026; shared-source idea: Alex)
- iOS in SwiftUI first; Android in Jetpack Compose later (Phase 4).
- `shared/` is the only source for texts, icons, colours / tokens, images and games; it is generated into both apps.
- A lint rule forbids hard-coded texts, colours and icons in the app code.
- Structural changes stay in sync: each one creates an automatic "port to Android" (Android nachziehen) entry; an agent ports it and a screenshot comparison checks both apps.

#### Real app: start the implementation (Alex, 24 Nov 2026)
The dummy prototype is nearly done; next comes the real implementation.
- **Start fresh:** the current Swift app ("Untitled Project 2") does not look good enough; the new app starts from the prototype rather than from it. Alex: in the age of AI, quality over quantity.
- Benefit: the prototype's flows become a real app, and the model cost stays low once the credit is used up.
- Moved out on 24 Nov 2026: voice and language model to block E, data model to block D, Insights tab icon to block B.

### D Backend & data
**Goal:** Phase 2 keeps all data on the device with only a stateless AI proxy; a backend with database and sync follows in Phase 4.  
**Blocked by:** Phase 4 backend: hosting decision (OPEN), DPA with the hoster (G).  
**Unlocks:** E (the proxy carries the API keys); later data sharing ("Together") and Apple Health in analyses.
**OPEN in this block:** hosting Supabase vs. Hetzner; iCloud / CloudKit as backup.

#### Storage, server and data model (Alex, 24 Nov 2026)
- **Phase 2:** all data is stored locally on the device. No own database backend, no cloud sync.
- **AI proxy:** the only server in Phase 2, tiny and stateless. It exists because the API keys for OpenAI Realtime and Claude must not ship inside the app. It stores no data.
- **Phase 4 (postponed):** backend with database, cloud sync, Apple Health sync to the server.
- **Hosting for Phase 4: OPEN.** Supabase or an own VM at Hetzner. Finding out the Supabase costs is a to-do in section 1 (lower priority).
- **Data model:** parts of the existing app's data model can be taken over; it is not designed from scratch.
- **Apple Health:** in Phase 2 only read and displayed on the device; in analyses only in Phase 4.
- **OPEN, note only:** an iCloud / CloudKit private database as a backup without an own server.

#### Data model (Alex, 24 Nov 2026; moved here from "Real app: start the implementation", corrected)
- **Data model:** parts of the existing app's data model can be taken over. (Correction 24 Nov 2026: the earlier line "designed and implemented again" was wrong.)

#### Apple Health data
Asked for again on 18 Nov 2026 as a backlog item of its own: connect the app with Apple Health. The Rapamycin evaluation in the prototype already shows three Health measures (sleep duration, recovery, steps) with their source.

Show imported data (sleep, steps, heart rate variability and the like) in the UI in a realistic way. For the prototype this is a display question only; the import is the technical side.

Feeds Patterns without any logging effort: steps above the personal usual → fatigue two days later (the overexertion crash), short sleep → brain fog next day, resting heart rate / HRV as early warning. Makes an exertion slider in the check-in optional.

##### Concept (Claude, 19 Nov 2026; judged by Alex the same day: accepted with the changes under "Alex's verdict")
**What it is for, three jobs.**
1. *Scores without effort.* Steps, sleep, resting heart rate, heart rate variability stand next to the check-in scores as measures of their own.
2. *Exertion for the crash pattern.* "More than your usual, worse for two days" needs a measure of exertion; the tracker gives it without asking. **There is no Apple Health crash detector of its own: one model reads everything that is tracked** (check-in scores and Health measures), and a crash shows in both (see "One model over all data").
3. *In a trial.* Ticked measures are fixed before the start and the app reminds to wear and charge the tracker (his purpose); the result says how complete the data was.

**The stance: your usual, never a goal.** No rings, no 10,000 steps, no "good" or "bad". Every value is shown against the person's own usual (the middle half of the last four weeks) and worded as "higher / lower than your usual". For this illness more steps is not better. Follows principle 2: only a deviation gets a mark. Alex: "Finde ich sehr gut." Later: the usual over several windows (four weeks, three months, a year); "a problem we solve later".

**Where it lives. No new tab.**
- *Connect:* offered once, at the moment it first helps (a card on the Insights tab), not in onboarding. One sheet: which measures, one sentence on what for, "stays on this phone".
- *Check-ins:* a quiet group "From Apple Health" under the own scores; each measure has a detail view like a score: four weeks, the band of the usual, gaps shown as gaps.
- *Today:* one quiet line when today is clearly above the usual ("More active than your usual today"), as a pacing hint, never as praise. Alex: "Geile Idee"; we try it and see (see "Today is the reception").
- *Insights:* patterns and evaluations use the measures (the Rapamycin evaluation already does); Ask can answer about them.
- *Trials:* the picker in the setup (built), a line in the running state when the tracker was not worn, the measures in the result.

**First measures:** steps, sleep duration, resting heart rate, heart rate variability. **Later:** sleep stages, wrist temperature, menstrual cycle (a real confounder for symptoms), workouts.

**Honest data.** Not worn is "no data", never zero. The source is always named ("Apple Health", and the device behind it where known); Garmin, Oura and others come in through Apple Health without extra work.

**Privacy.** Only ticked measures are read; everything stays on the phone until the "Together" step exists, and then only with explicit consent.

##### Drawn (19 Nov 2026, not yet judged by Alex)
Flow "Apple Health" in the prototype, start `insights/home` (the connect card sits on the normal Insights tab; "Not now" leads to `insights/home-no-health`): connect card and sheet (`health/connect`), the Insights tab after connecting with the crash pattern (`insights/home-health-on`, `insights/pattern-exertion`: check-ins and tracker data on one page), the group in Check-ins (`checkins/overview-health`) and the Steps detail (`health/steps`), three Today lines (`today/home-health`, `today/home-trial-nudge`, `today/home-trial-week`), days worn on `trials/running`, a Health card on `trials/result`. New widgets `usual`, `usualchart`, `brief`. Open: only Steps has a detail page; the switch 4 weeks / 3 months / 1 year is drawn but does nothing; the × on the Today line does nothing; Apple's own permission sheet is not drawn; the flow map has 107 screens because it follows every link.

##### Alex's verdict (19 Nov 2026)
- **One model, not two.** The crash is visible in the scores as well as in the tracker data, so crash detection takes all data. Agreed by both; now written into job 2.
- **Today: try it.** We draw the line and decide later how Today is built.
- **Pacing by heart rate: separate and far later.** He would not base pacing on pulse; "for experts, I cannot say". Not part of this piece.
- **Medications from Apple Health: dropped.** "Hardly anyone uses Apple Health for medications." Writing symptoms to Health is not asked for either.
- Still open: how Health measures fit the general model of scores and rhythms (see "How scores and check-ins are structured").

#### One model over all data (Alex, 19 Nov 2026)
Patterns, the crash above all, come from one model that processes every tracked score and every Apple Health measure together. No detector per source. On a screen this means: an evidence page lists what was different in the check-ins and in the tracker data side by side (as the Rapamycin evaluation already does).

### E AI & voice
**Goal:** voice through the OpenAI Realtime API and a language model that can be swapped.  
**Blocked by:** the AI proxy (D); DPA and consent for data sent to OpenAI / Anthropic (G).  
**Unlocks:** Talk-only mode (A), voice flows in the real app.

#### Voice and language model (Alex, 24 Nov 2026; moved here from "Real app: start the implementation")
- **Voice:** OpenAI's live voice API (Realtime API).
- **Language model:** Claude. First Claude Sonnet, to use up the Anthropic API credit that comes with Alex's Max subscription; afterwards switch to "Neon" because it is cheaper (Alex's word; which model exactly is still open). So the model must be **swappable**.
- Path: the person speaks → OpenAI Realtime API → language model understands what is meant → draft cards, saved only after confirmation. The model sits behind one interface, so switching it is a setting.

#### Decisions on voice (Alex, 17 Nov 2026)
- Opening one draft card and saving it returns to the remaining drafts, not to the page.
- An unsure value may be saved without forcing the user, but the stored entry carries a flag (`inferred` / unconfirmed).
- Uncertainty is shown visually, not as text or a hard progress bar. Direction: a small sky sign per entry (clear sun = all confirmed, sun behind a cloud = partly inferred, cloud = mostly guessed).
  - Update 23 Nov 2026: the sky sign was removed; unconfirmed drafts are now shown greyed instead, colour comes back with the saved entry.
- The guided mode asks all scores, not only the likely changes.
- The prototype is also used for presentations; example texts should read well aloud.

#### Send a voice message to the app
**Idea (Alex, 17 Nov 2026):** not always in the mood to open the app. Record a voice message anywhere (WhatsApp chat with yourself, Voice Memos, even one sent to a friend), then share it to MEjority; the app builds the entries from it and shows the usual draft cards. Technically a share target for audio. He calls it over-engineered but wants it as a user.

Addition (18 Nov 2026): the check-in should carry the time the message was recorded, not the time it was shared, if the timestamp survives sharing (to be checked for WhatsApp and Voice Memos). Some people keep a WhatsApp group with themselves for exactly this.

#### MCP connector for Claude, ChatGPT and others (Alex, 26 Nov 2026, very late, small detail)
MEjority offers an MCP connector. People chatting with their own AI (Claude, ChatGPT, …) can say in passing: "Ach so, übrigens, ich habe mein Supplement heute vergessen. Trag das doch bitte kurz bei mir in MEjority ein." The AI writes the entry into the app.

#### "Ask AI about this" on results (Alex, 30 Nov 2026; for later, once the reports are built)
More interactive elements where a person can ask a language model about what they are looking at, e.g. a card or a chart in a treatment report ("what does this mean for me?"). Not designed yet.

#### The general "Methods" page in Sharing (Alex, 30 Nov 2026; for later, not important now)
One page that names the analysis methods we use and explains each in a didactic way: N-of-1 trial, random-effects meta-analysis, before–after comparison, responder analysis, evidence level. Per method one picture and two sentences, below it "Ask AI". Not a learning repository (Alex: too much for an app). Until then the page `v2/share-methods` is a stub that links to the Methods & data pages of the reports. Not to be confused with "Methods & data" per report: that page holds the numbers and the calculation of that one report.

### F Content: questionnaires and games
**Goal:** questionnaires that may be used legally, and games that load into the app.  
**Blocked by:** licences (to-dos in section 1); final questionnaire selection (OPEN, Phase 4).  
**Unlocks:** questionnaires in the app; games already in Phase 2.
**OPEN in this block:** questionnaire selection.

#### Questionnaire selection (OPEN, 24 Nov 2026)
Not decided. **Proposal (Claude):** the first test runs only with the own daily scores; questionnaires come later as a module. The final selection is made after the presentation (Phase 4).

#### Games as HTML5 in a WebView (Alex, 24 Nov 2026)
Games are built as HTML5 / web, shown in a WebView and can be loaded later without an app update. Pulled forward: they are already built in Phase 2.

#### Pill icons per protocol item, built in Blender (Alex, 26 Nov 2026, later)
A reference shows each medication with its own icon: a white oval tablet on a teal tile, a white heart-shaped pill on a lilac tile. Build these as 3D clay icons with the Blender pipeline (`icon-lab/blender`), close to the reference, and show them on the single protocol items (Naltrexon, Magnesium …). Benefit: the list is recognisable at a glance. The reference screenshot is in Alex's chat of 26 Nov 2026, not in the repo (public repo).

#### Play the games against each other (Alex, 25 Nov 2026, idea, later)
The cognitive games could be played against other app users. Benefit: people get to know each other in the app, which fits the self-help-as-a-group idea and makes them come back. Open: how this fits pacing (no pressure to win) and privacy (who sees whom).

#### Request the FSS-9 licence (Alex, 24 Nov 2026, small task)
The FSS-9 (Fatigue Severity Scale, 9 items) is freely accessible and free of charge, but the licence must be requested before using it in the app.
- To do: find the rights holder's request form or contact, send the request (non-commercial, NGO, volunteer-run), file the answer.
- Benefit: the FSS-9 can be used in the app legally.

#### Clarify the CFQ-11 and MFI-20 licences (Alex, 24 Nov 2026)
Status: unclear for both. Neither has a published licence text; the written statement of the developer is missing in each case: Trudie Chalder (King's College London) for the CFQ-11 (Chalder Fatigue Questionnaire, 11 items), Ellen Smets (Amsterdam UMC) for the MFI-20 (Multidimensional Fatigue Inventory, 20 items). The catalogue that may hold the binding text (Mapi ePROVIDE) has been in maintenance since 19 Nov 2026.
- Way A, deeper research: check ePROVIDE again once it is back; look for licence notes in validation papers, translations and other apps or studies that use the instruments.
- Way B, email to-do: write to both developers directly (non-commercial, NGO, volunteer-run, use in an app), ask for written permission and file the answer.
- Benefit: the CFQ-11 and MFI-20 can be used in the app legally; same pattern as "Request the FSS-9 licence".

#### Play: games from other platforms instead of building them all (Alex, 19 Nov 2026)
For the games section (cognitive benchmarks): we do not have to build every game in our app.
- **Roblox:** if someone builds a game there that really challenges (concentrate, jump, time it: a good brain fog and endurance benchmark), the person could connect their Roblox account and simply play in Roblox; or the Play section holds a link, a tap opens the game in Roblox. The results come back into the app. "Falls Roblox sowas bietet, wäre das sehr geil."
- **Other platforms:** check which games and platforms offer an interface so that results land in the app directly.
- **Searched on 19 Nov 2026, result in `research/play-games.md`.** In short: "any game, results come back" does not exist; it works for open skill games (Lichess best, then Monkeytype, Chess.com, osu!). Roblox only as a game of our own, risky because of children and health data. NYT and the consoles are closed. Web games may be downloaded into the app later (Apple 4.7), native code may not. For measuring, four short tasks of our own (vigilance, reaction, symbol search, fixed 2-back); puzzles count as activity. Claude's recommendation: measure, connect, play, in this order. Not judged by Alex.
- **Alex's verdict on the research (19 Nov 2026), details in the research file:** Roblox is in (his brother built a good game); the agent offers the compatible games as tiles instead of a list of links; the research's "mainly speed" is wrong from the inside (associations, creativity, working memory), so tasks for those are needed; brain training does count as a measure against one's own last week; crash warning, and not playing is a data point (too weak vs. no desire); web games must feel native. Play section not designed yet; he wants to discuss first.
- **Difficulty is the player's choice (Alex, 19 Nov 2026).** The person picks the level freely. In the first sessions they swing (too boring, harder, too hard, back to medium) and then tend to stay. The level is simply logged with the result. "Die statistische Auswertung macht das etwas komplizierter, aber das liefert immer noch Wert." Games he wants: a slingshot game in the manner of Angry Birds (own design), falling blocks, brain training; more to come.
- **Drawn (19 Nov 2026, not yet judged):** flow "Play" in the prototype, start `play/home`: game of the day, games in the app, level picker, a calm result against your usual on that level, "Not today" (too weak, no desire, no time), connecting through the agent with tiles (Lichess as the example), "How you played" over four weeks. The game itself is a stand-in.
- **Still open, a broad search (Alex, 19 Nov 2026, "mach das nicht jetzt"):** all possible sources of games that could be included: NYT Connections and the like, newspapers with crosswords and games, every other source. The first search covered platforms with result interfaces; this one is wider (also games that can only be opened, embedded or rebuilt in our own design). What is known so far: NYT has no interface and forbids scraping, so its games can only be cards that open them.
- **Wanted: an overview as HTML, also for a presentation,** of which games we can include (source, how it comes in: built in, connected with results, opened only; what comes back). To be built after the broad search; a first version from `research/play-games.md` is possible at any time.
- **Game cards (Alex, 19 Nov 2026):** each game gets a calm hero design of its own on its card: not stressful in colour, nobody overwhelmed by looking, "embryonale Schutzumgebung". A dummy for Dual n-back; a card for a word-grouping game in the manner of Connections ("auch ein cooles Spiel"), as our own "Word groups".
- **Added by Alex (19 Nov 2026):** it could also be a computer game or any phone game; cards for NYT Wordle, crosswords, chess, Sudoku; brain training (arithmetic); standardised cognitive tests; real games of our own in the direction of runners, tap-to-fly and slingshot games (own design, not the named originals); own games perhaps as plugins.

### G Privacy & law
**Goal:** the app may process health data legally, and Alex is not personally liable.  
**Blocked by:** for donations and App Store release: legal form Verein or UG (OPEN); hoster choice for the DPA (D, Phase 4). TestFlight with 10–20 testers does not wait for the legal form (Claude's decision, 24 Nov 2026).  
**Unlocks:** TestFlight with outside testers, the AI proxy in use, donations, App Store release.
**OPEN in this block:** Verein or UG.

#### Privacy and law (Alex and Claude, 24 Nov 2026)
- **GDPR (DSGVO):** health data are a special category (Art. 9). Needed: DPIA (DSFA), DPA (AVV) with the hoster, consent also from testers, deleting data, no health data in logs.
- **Data that leaves the device:** health data sent to OpenAI / Anthropic through the AI proxy still needs a DPA and consent.
- **Validation on three levels (Claude's proposal):** automatic tests; a review agent checks against a GDPR checklist; human expert review.
- **Legal form: OPEN.** Found a Verein (registered association) or a UG so that Alex is not personally liable.
- **DSA trader status** (asked by Apple): expected "not a trader"; decide before the first submission.
- **Donations in the app** (Claude's proposal) only for recognised non-profits; check before building it in.
- **Trademark protection at the DPMA.**

#### Misuse: fake accounts that skew the shared data (Alex, 26 Nov 2026, very late; just remember, not to discuss now)
- **Risk:** a therapy provider creates 10–20 accounts, tracks data with each and answers the questionnaires as if the therapy worked very well. That skews the shared data in his interest; a little money could buy strong returns.
- **Idea, verified identity:** people can confirm once with an external service that they really exist (e.g. scan their ID). In the database they stay anonymous.
- **Anonymity also as protection:** some people take things that are not approved yet, and importing them is not always legal. Even after sharing their identity once, people must stay anonymous and not become attackable through sensitive data.
- **Thought (Alex):** data structures that allow verified and anonymous at the same time; possibly built with blockchain.

### H Team & community
**Goal:** people who join the team after seeing a working app.  
**Blocked by:** a working app (Phase 2) for the presentation.  
**Unlocks:** Phase 4 work with the team (Juno replacement, Android).

#### Presentation (Alex, 24 Nov 2026)
Build and give the presentation (Phase 3): show a finished, working app, win people for the team, then work together.

**Point for the presentation: difference to Apple Research (Alex, 25 Nov 2026; just remember, build nothing)**
- Apple Research is top-down: researchers ask the question, people join as participants. It serves research.
- We are bottom-up: the patient asks the question himself ("Hilft mir LDN?") and decides whether to share his data. He wants to understand himself better, pool data with others and make it public.
- Core sentence: "Wir helfen uns zusammen selbst" – self-help as a group.

**Point for the presentation: show the backlog, ask for helpers (Alex, 26 Nov 2026)**
- Show in the presentation how much is waiting: e.g. the moodboard with many designs Alex wants to bring into the app; it is too much work for one person.
- Goal: find people who take over parts of it. With more people working on it, the app makes real progress.
- Fits "Work with universities" and "Mascot" below: concrete tasks that volunteers or students can pick up.

**Point for the presentation and the website: who owns the data, what is public (Alex, 28 Nov 2026)**
- The data are public property in the sense that anonymised, aggregated analyses are public: posted on websites, in the app, and open to researchers. That is the value.
- Raw data stay closed: even with users only as IDs, raw data still identify people and are never released.
- Anonymised datasets are also offered for data science and AI, e.g. on Kaggle (Alex said "Dribbble"; probably Kaggle meant), if legally possible.

**Wording for presentation, video, website: "Datenspende" (Alex, 28 Nov 2026)**
- Use the word "Datenspende" / "Spende deine Daten" as the spin when sharing data comes up.

**Use case for the presentation: Alex's own N-of-1 trial on the LDN dose (Alex, 30 Nov 2026; small circle only, not for YouTube)**
- Alex would vary his low-dose naltrexone (LDN) dose in a personal N-of-1 trial. His impression so far: 8 or 9 mg work better for him than 6 mg.
- This is the hypothetical use case that shows why the app makes sense: users can test questions like this themselves, with their own data.
- Present it only in a small circle, framed as a personal example. Not for a public video, since it is a dose question outside usual guidance.

#### Team workflow: tickets to the resource holder (Alex, 4 Dec 2026; later, Phase 4)
Team members with cheap plans hand heavy runs as GitHub issues (fixed template) to one person with a large plan; that person checks and approves each ticket, the agent works it in the project repo. Contributions stay attributed to their authors (commit author, timeline per person). The role is open to anyone with a plan from Max upwards. **OPEN:** Team plan vs private subscriptions, mixed use of one seat, funding through donations, Ultra vs Max plus API. Details and open decisions: `team-workflow/README.md`.

#### Alex's brother: his Roblox game as a web version? (Alex, 24 Nov 2026, open)
Win the brother for the team; possibly port his Roblox game as a web version (fits the HTML5 games in block F).

#### Work with universities: student projects (Alex, 24 Nov 2026, very important)
Partner with universities and offer students real projects on the app, e.g. as a semester project, internship or thesis.
- **Media informatics / design:** improve the frontend, design a new theme for the app (next to Wire and Studio).
- **Computer science / data science:** implement analyses (e.g. patterns, trials, outcome measures), statistics on the shared research data, other technologies.
- **Theses we advertise (Alex, 26 Nov 2026, important):** the Verein writes out thesis topics; students write their bachelor thesis on one of them for this project (e.g. media informatics: improve the design; data science: analyses).
- **Not cybersecurity:** security stays with us, not with students (Alex, 26 Nov 2026).
- Benefit: more hands and expertise for a non-profit, volunteer-run app; students get a real project with real users.
- Open: which universities to approach first; how students get access to code and data (anonymised test data only, privacy and contracts, see "Real app"); who supervises.

#### Mascot: describe the task and find someone who wants to do it (Alex, 24 Nov 2026)
The app needs a well-designed mascot. This needs no design professional, only someone who enjoys it: research how people design in certain styles, find out which styles come into question and what the wanted style is called, find the tools with AI, and develop the mascot together with AI through prompting.
- Step 1: write a short task description for volunteers (goal, the app's look in Wire and Studio, what to deliver, how to iterate).
- Step 2: look for someone who wants to do it (e.g. volunteers, community, students; see "Work with universities").
- Benefit: a recognisable character for the app, e.g. for the voice agent, onboarding and empty states.
- Open: where the mascot appears in the app; whether it is tied to the voice agent.

### I Release
**Goal:** the app reaches testers through TestFlight, later the App Store.  
**Blocked by:** C (a build), G (consent, DSA status).  
**Unlocks:** test data from real users; publication.

#### TestFlight (Phase 2, 24 Nov 2026)
Test with 10 to 20 selected people. Steps: upload a build, fill in the test information, pass the Beta App Review, collect the testers' consent.

#### App Store names: DONE (24 Nov 2026)
MEjority, N-Trials, Study ME and ScoreME are reserved, all in German and English (UK); MEjority and N-Trials also in English (US). Study ME and ScoreME are taken in the US. Bundle IDs `org.mecfs.*`.

#### App Store release (postponed to Phase 4)
