/* Concept v2 · Sharing (decisions 5, 10): a few rows only. Report for your doctor, research participation, Apple Health. */
/* Kept as its own screen (26 Nov 2026) when the Sharing tab got the skeleton below; reachable in the Library. */
V2({ id:"v2/share-minimal", area:"Share", status:"idea", title:"Vorschlag · Sharing, minimal (earlier)",
  tabs:"idea", tab:"Sharing",
  why:"Proposal: Sharing is three rows. A report for your doctor, whether your data goes to research, Apple Health. Contribution counts and global statistics are gone from the app.",
  concept:[
    "<b>Minimal</b> (decision 5): three rows, each opens its own sheet.",
    "<b>Placeholder</b> (decision 10): a grey frame where an illustration goes later.",
  ],
  w:[
    {t:"head", l:"Sharing"},
    {t:"illus"},
    {t:"list", rows:[
      ["Report for your doctor","›","","PDF of the last 3 months"],
      ["Research participation","On","","Anonymous · GDPR-compliant"],
      ["Apple Health","›","","Steps, heart rate, sleep"]],
      go:["v2/share-doctor","share/settings","share/apple-health"]},
  ]});
V2({ id:"v2/share-doctor", area:"Share", status:"idea", title:"Vorschlag · Report for your doctor",
  sheet:"half",
  why:"Proposal: one PDF for an appointment. Scores, questionnaire results and protocols of a chosen period.",
  w:[
    {t:"shead", left:"", l:"Report for your doctor", right:"×", goRight:"close"},
    {t:"list", rows:[["Period","3 months"],["Includes","Scores, questionnaires, protocols"]]},
    {t:"note", l:"Made on this phone. You decide whom you give it to."},
    {t:"spacer"},
    {t:"btn", l:"Create PDF", go:"close"},
  ]});

/* ====== Concept v2 · Sharing = "Receive: all" (GOALS.md, "The Sharing tab: skeleton", Alex 26 Nov 2026) ======
   Six blocks, top to bottom: We (community picture + counter board), You (contribution), New (free entries of the analysis
   team), Look up (the three standard formats), For you (analyses on what the person already takes and measures), Settings.
   Standard formats: "Does it work?" (protocols × measurements: the study page of a substance, by symptom area with a pooled
   change and its 95 % confidence interval), "How are we?" (people × measurements), "What goes together?" (measurements ×
   measurements). Hard limits: never a recommendation to take something (no door to a trial, no ranking by effect), only
   groups of 50+, no reward design. ALL NUMBERS ARE DEMO NUMBERS. Structure first drawn in structure/index.html. */
const V2_SHARE_SUB = { area:"Share", status:"idea", tabs:"idea", tab:"Sharing" };
const V2_BACK = {t:"shead", left:"‹", l:"", right:"", goLeft:"back"};

V2({ id:"v2/share-sixblocks", ...V2_SHARE_SUB, title:"Vorschlag · Sharing, six blocks (earlier)",
  why:"Proposal: what everyone's shared data shows together. One story from top to bottom: we, you, what we find out. Six blocks after the skeleton of 26 Nov 2026.",
  concept:[
    "<b>We:</b> the community picture and a counter board (people, data points, questionnaires, protocols).",
    "<b>You:</b> the person's contribution as a plain sum. No points, no streaks.",
    "<b>New:</b> free entries by the analysis team (v2/share-new-hbot).",
    "<b>Look up:</b> the three standard formats, in order of importance. 'Does it work?' is the study page of a substance or therapy.",
    "<b>For you:</b> only what the person already takes (protocols, A to Z) and measures (Apple Health). Never a suggestion to take something new.",
    "<b>Settings:</b> the sharing options as before (share/settings, share/apple-health).",
  ],
  w:[
    {t:"head", l:"Sharing"},
    {t:"wehead", n:"8,420", nl:"of us", say:"share what they track. You are one of them.",
      youN:"466", you:"entries since 3 Sep", diff:"You make a difference.", go:"v2/share-counts",
      old:[
        {t:"we", l:"8,420 of us", n:"share what they track. You are one of them."},
        {t:"stats", items:[["8,420","people"],["2.1 M","data points"]]},
        {t:"stats", items:[["96,300","questionnaires"],["14,800","protocols"]]},
        {t:"sec", l:"Your contribution"},
        {t:"stats", items:[["412","check-ins"],["18","questionnaires"],["36","games"]]},
        {t:"note", l:"Since 3 Sep. Goes into every result below, without your name."}]},
    {t:"sec", l:"New"},
    {t:"list", rows:[
      ["HBOT: first results","›","","From the analysis team · 2 days ago"],
      ["Brain fog over the day","›","","From the analysis team · last week"]],
      go:["v2/share-new-hbot","v2/share-new-brainfog"]},
    {t:"sec", l:"Look up"},
    {t:"list", rows:[
      ["Does it work?","›","","A medication or therapy and what changes"],
      ["How are we?","›","","One score, by age, illness duration, severity"],
      ["What goes together?","›","","Health data and symptoms"]],
      go:["v2/share-work","v2/share-how","v2/share-together"]},
    {t:"sec", l:"For you"},
    {t:"list", rows:[
      ["HBOT","›","","340 people · clearest change: fatigue"],
      ["Magnesium","›","","2,310 people · no clear change so far"],
      ["Naltrexon","›","","1,240 people · clearest change: fatigue"],
      ["Rapamycin","›","","64 people · not enough data yet"],
      ["Steps and PEM","›","","From your Apple Health · 3,900 people"],
      ["Fatigue: how we are","›","","Where you stand among 4,100 people"]],
      go:["v2/share-study-hbot","v2/share-study-magnesium","v2/share-study-naltrexon","v2/share-study-rapamycin","v2/share-together-steps","v2/share-how-fatigue"]},
    {t:"note", l:"From what you already take and measure. Selank: fewer than 50 people log it, no results yet."},
    {t:"sec", l:"Settings"},
    {t:"list", rows:[
      ["Sharing","On","","Anonymous · GDPR-compliant"],
      ["Apple Health","›","","Steps, heart rate, sleep"],
      ["Report for your doctor","›","","PDF of the last 3 months"],
      ["Results on our website","↗","","Anonymised"]],
      go:["share/settings","share/apple-health","v2/share-doctor","share/global"]},
  ]});

/* ---------- The Sharing tab (concept v2): three zones and a gear (GOALS "The Sharing tab: skeleton", revised 26 Nov 2026) ----------
   1 We and you (small): wehead. 2 Findings (the largest): the newest entry as a real result with its chart, then the results
   on what the person already takes and measures. 3 Look up: a search field and the three standard formats. Settings: the gear. */
V2({ id:"share/home", ...V2_SHARE_SUB, title:"Vorschlag · Sharing (Receive: all)",
  why:"Proposal: what everyone's shared data shows together, in three zones after the revised skeleton of 26 Nov 2026: we and you (small), findings (the largest, results on the tab itself), look up. Settings behind the gear.",
  concept:[
    "<b>We and you:</b> the picture, one number for all of us, one line for your part. The full counter board behind it (v2/share-counts). Layout: Styles 'Sharing: top'.",
    "<b>Findings:</b> the newest entry by the analysis team as a real result with its chart. Below: results on what you already take and measure, each with a small chart. Never a suggestion to take something new.",
    "<b>Look up:</b> a search field and the three standard formats.",
    "<b>Settings:</b> the gear at the top (v2/share-settings).",
    "The earlier six blocks: v2/share-sixblocks.",
  ],
  w:[
    {t:"head", l:"Sharing", r:"⚙", go:"v2/share-settings"},
    {t:"wehead", n:"8,420", nl:"of us", say:"share what they track. You are one of them.",
      youN:"466", you:"entries since 3 Sep", diff:"You make a difference.", go:"v2/share-counts",
      old:[
        {t:"we", l:"8,420 of us", n:"share what they track. You are one of them."},
        {t:"stats", items:[["8,420","people"],["2.1 M","data points"]]},
        {t:"stats", items:[["96,300","questionnaires"],["14,800","protocols"]]},
        {t:"sec", l:"Your contribution"},
        {t:"stats", items:[["412","check-ins"],["18","questionnaires"],["36","games"]]},
        {t:"note", l:"Since 3 Sep. Goes into every result below, without your name."}]},
    {t:"sec", l:"Findings"},
    {t:"finding", k:"New · from the analysis team · 2 days ago", l:"HBOT: first results", n:"210 people · before vs. after starting",
      chart:{t:"forest", mid:0.2, rows:[
        {l:"Fatigue", n:"210 people", d:0.42, lo:0.24, hi:0.60},
        {l:"Cognition", n:"180 people", d:0.30, lo:0.06, hi:0.54},
        {l:"PEM", n:"170 people", d:0.18, lo:-0.08, hi:0.44}]},
      say:"Fatigue a bit lower after starting. Low certainty: a signal, not proof. MID: the smallest change a patient notices.", more:"Read the entry", go:"v2/share-new-hbot"},
    {t:"list", rows:[["Earlier entries","›","","Brain fog over the day"]], go:"v2/share-entries"},
    {t:"sec", l:"On what you take and measure"},
    {t:"fdl", rows:[
      {l:"HBOT", n:"340 people", say:"Fatigue: small change · low certainty", ch:{k:"ci", d:0.42, lo:0.24, hi:0.60}, go:"v2/share-study-hbot"},
      {l:"Magnesium", n:"2,310 people", say:"No clear change so far · very low certainty", ch:{k:"ci", d:0.04, lo:-0.04, hi:0.12}, go:"v2/share-study-magnesium"},
      {l:"Naltrexon", n:"1,240 people · 96 in blinded trials", say:"Fatigue: small change in blinded trials · moderate certainty", ch:{k:"ci", d:0.46, lo:0.30, hi:0.62}, go:"v2/share-study-naltrexon"},
      {l:"Rapamycin", n:"64 people", say:"Not enough data yet", ch:{k:"none", l:"not yet"}, go:"v2/share-study-rapamycin"},
      {l:"Steps and PEM", n:"From your Apple Health · 3,900 people", say:"More steps, more PEM 2 days later", ch:{k:"bars", v:[3.1,3.5,4.4], max:6}, go:"v2/share-together-steps"},
      {l:"Fatigue", n:"FSS-9 · 4,100 people", say:"You 5.8 · average 5.4", ch:{k:"pos", min:1, max:7, avg:5.4, you:5.8}, go:"v2/share-how-fatigue"}]},
    {t:"note", l:"Only from what you already take and measure. Selank: fewer than 50 people log it, no results yet."},
    {t:"sec", l:"Look up"},
    {t:"field", v:"Search a medication, therapy or score", go:"v2/share-work"},
    {t:"list", rows:[
      ["Does it work?","›","","A medication or therapy and what changes"],
      ["How are we?","›","","One score, by age, illness duration, severity"],
      ["What goes together?","›","","Health data and symptoms"]],
      go:["v2/share-work","v2/share-how","v2/share-together"]},
  ]});
V2({ id:"v2/share-entries", ...V2_SHARE_SUB, title:"Vorschlag · Sharing, entries by the analysis team",
  why:"Proposal: all free entries by the analysis team, newest first. The newest also stands on the tab as a result.",
  w:[ {...V2_BACK, l:"Entries"},
    {t:"list", rows:[
      ["HBOT: first results","›","","2 days ago · 210 people"],
      ["Brain fog over the day","›","","Last week · 5,100 people"]],
      go:["v2/share-new-hbot","v2/share-new-brainfog"]},
    {t:"note", l:"From the analysis team. Descriptive only, not medical advice."},
  ]});
V2({ id:"v2/share-settings", ...V2_SHARE_SUB, title:"Vorschlag · Sharing, settings (gear)",
  why:"Proposal: the sharing options behind the gear at the top of the tab, no longer a zone of their own.",
  w:[ {...V2_BACK, l:"Sharing settings"},
    {t:"list", rows:[
      ["Sharing","On","","Anonymous · GDPR-compliant"],
      ["Apple Health","›","","Steps, heart rate, sleep"],
      ["Report for your doctor","›","","PDF of the last 3 months"],
      ["Results on our website","↗","","Anonymised"]],
      go:["share/settings","share/apple-health","v2/share-doctor","share/global"]},
  ]});

/* ---------- New: free entries by the analysis team ---------- */
V2({ id:"v2/share-new-hbot", ...V2_SHARE_SUB, title:"Vorschlag · Sharing, New: HBOT",
  why:"Proposal: a free entry by the analysis team. Text and whatever chart the question needs; no fixed template. It may point to the study page, never to a trial.",
  w:[ V2_BACK,
    {t:"big", l:"HBOT: first results", n:"From the analysis team · 2 days ago"},
    {t:"note", l:"Since June, 340 people log HBOT (hyperbaric oxygen therapy). 210 of them have enough data from before and after they started, so we compared the two."},
    {t:"forest", l:"Before vs. after starting", n:"95 % confidence interval · line: MID", mid:0.2, rows:[
      {l:"Fatigue", n:"210 people", d:0.42, lo:0.24, hi:0.60},
      {l:"Cognition", n:"180 people", d:0.30, lo:0.06, hi:0.54},
      {l:"PEM", n:"170 people", d:0.18, lo:-0.08, hi:0.44}]},
    {t:"note", l:"Fatigue a bit lower after starting. Low certainty: people started when they chose to, and other things may have changed at the same time. A signal, not proof."},
    {t:"list", rows:[["The HBOT study","›","","Does it work?"]], go:"v2/share-study-hbot"},
  ]});
V2({ id:"v2/share-new-brainfog", ...V2_SHARE_SUB, title:"Vorschlag · Sharing, New: brain fog over the day",
  why:"Proposal: a free entry without any protocol: when in the day brain fog is worst, across everyone who checks in.",
  w:[ V2_BACK,
    {t:"big", l:"Brain fog over the day", n:"From the analysis team · last week"},
    {t:"illus"},
    {t:"note", l:"From 212,000 check-ins of 5,100 people: for most of us brain fog peaks in the early afternoon, around 2 pm, and is lowest late in the morning."},
  ]});

/* ---------- Look up: the three standard formats ---------- */
V2({ id:"v2/share-work", ...V2_SHARE_SUB, title:"Vorschlag · Sharing, Does it work? (list)",
  why:"Proposal: standard format 1, the most important. Every substance or therapy that 50 or more people log as a protocol has a study page, made automatically. A to Z, no ranking by effect: a ranking would read like a recommendation.",
  w:[ V2_BACK,
    {t:"big", l:"Does it work?", n:"214 medications and therapies"},
    {t:"chips", items:["All","Medication","Supplements","Therapies"]},
    {t:"list", rows:[
      ["Coenzyme Q10","›","","740 people"],
      ["HBOT","›","","340 people · you log it"],
      ["Low-Dose Aripiprazole","›","","410 people"],
      ["Magnesium","›","","2,310 people · you log it"],
      ["Naltrexon","›","","1,240 people · you log it"],
      ["Nicotine patches","›","","280 people"],
      ["Pacing with a heart-rate limit","›","","860 people"],
      ["Rapamycin","›","","64 people · you log it"]],
      go:["v2/share-study-coq10","v2/share-study-hbot","v2/share-study-ldarip","v2/share-study-magnesium","v2/share-study-naltrexon","v2/share-study-nicotine","v2/share-study-pacing","v2/share-study-rapamycin"]},
    {t:"note", l:"A to Z. Every protocol that 50 or more people log is here."},
  ]});
V2({ id:"v2/share-how", ...V2_SHARE_SUB, title:"Vorschlag · Sharing, How are we? (list)",
  why:"Proposal: standard format 2. One measurement on its own, by group (age, illness duration, severity), and where the person stands. Grouped by the symptom areas of the questionnaires, then health data.",
  w:[ V2_BACK,
    {t:"big", l:"How are we?", n:"One score, by group"},
    {t:"sec", l:"Symptoms"},
    {t:"list", rows:[["Fatigue","›","","4,100 people"],["PEM","","","5,200 people"],["Sleep","","","4,800 people"],["Cognition","","","4,100 people"],["Pain","","","5,600 people"],["Physical function","","","6,300 people"]],
      go:["v2/share-how-fatigue"]},
    {t:"sec", l:"Health data"},
    {t:"list", rows:[["Steps","","","3,900 people"],["Resting heart rate","","","3,700 people"],["Heart rate variability (HRV)","","","3,100 people"]]},
    {t:"note", l:"Prototype: only Fatigue is drawn."},
  ]});
V2({ id:"v2/share-how-fatigue", ...V2_SHARE_SUB, title:"Vorschlag · Sharing, How are we? Fatigue",
  why:"Proposal: 'How are we?' for one measurement. How fatigue is spread among everyone, where you stand, and by group. The same template for every measurement.",
  concept:[
    "<b>Where you stand</b> is part of this format (GOALS): your own value is marked in the spread.",
    "<b>By group</b>: only groups of 50 or more people.",
  ],
  w:[ V2_BACK,
    {t:"big", l:"Fatigue", n:"FSS-9 · 4,100 people · last 4 weeks"},
    {t:"dist", l:"How it is spread", n:"FSS-9, 1 to 7 · lower is better", unit:"", avgL:"average", ax:[2,3,4,5,6,7],
      bins:[[1,10],[1.5,25],[2,45],[2.5,80],[3,130],[3.5,190],[4,290],[4.5,410],[5,600],[5.5,760],[6,800],[6.5,760]], avg:5.4, you:5.8},
    {t:"sec", l:"By group"},
    {t:"chips", items:["Age","Illness duration","Severity"]},
    {t:"list", rows:[["18 to 29","5.1","","610 people"],["30 to 44","5.4","","1,720 people"],["45 to 59","5.6","","1,380 people"],["60 and older","5.5","","390 people"]]},
    {t:"note", l:"Average FSS-9 per age group. Groups under 50 people are not shown."},
  ]});
V2({ id:"v2/share-together", ...V2_SHARE_SUB, title:"Vorschlag · Sharing, What goes together? (list)",
  why:"Proposal: standard format 3. Two measurements and how they move together: health tracker and symptoms, without any protocol.",
  w:[ V2_BACK,
    {t:"big", l:"What goes together?", n:"Health data and symptoms"},
    {t:"list", rows:[["Steps and PEM","›","","2 days later · 3,900 people"],["HRV and fatigue","","","Next morning · 3,100 people"],["Sleep and brain fog","","","Same day · 4,200 people"]],
      go:["v2/share-together-steps"]},
    {t:"note", l:"Prototype: only 'Steps and PEM' is drawn."},
  ]});
V2({ id:"v2/share-together-steps", ...V2_SHARE_SUB, title:"Vorschlag · Sharing, What goes together? Steps and PEM",
  why:"Proposal: 'What goes together?' for one pair. More steps than usual and PEM two days later. Describes that they go together, not that one causes the other.",
  w:[ V2_BACK,
    {t:"big", l:"Steps and PEM", n:"2 days later · 3,900 people"},
    {t:"list", rows:[
      ["Fewer steps than usual","3.1","","PEM 2 days later, 0 to 10"],
      ["About as usual","3.5",""],
      ["More steps than usual","4.4","","PEM 2 days later, 0 to 10"]]},
    {t:"note", l:"Correlation r = 0.31 (95 % confidence interval 0.28 to 0.34): moderate. They go together; this does not show that one causes the other."},
  ]});

/* ---------- Does it work? The study page of one substance or therapy (ANALYSIS.md; showcase Alex 27 Nov 2026) ----------
   Fixed order (GOALS): 1 the answer, large · 2 the breakdown · 3 you compared · 4 how sure (one swappable block, V2_SURE)
   and the further analyses as rows · 5 the data basis at the very bottom. The page grows with the data (ANALYSIS.md
   section 7): Rapamycin = few (level 0, counting only), HBOT = medium (level 2, before–after), Naltrexon = many (all of
   section 6, blinded trials). Never a recommendation; only groups of 50+. ALL NUMBERS ARE DEMO NUMBERS. */
const MID = 0.2;   // the MID line on standardised scales (a rough common value; each questionnaire's own MID on its page)
const SY = (l, n, q, d, lo, hi, go) => ({l, n:n.toLocaleString("en-US")+" people · "+q+(q===1?" questionnaire":" questionnaires"), d, lo, hi, go});
/* "How sure" as one block: swap this function (or the sure widget in lib/render.js) when the evidence levels change */
const V2_SURE = o => ({t:"sure", ...o});
const V2_CALC = "How it is calculated: each person is one small study, their own comparison gives one change. All people are pooled with a random-effects model: it assumes the true change differs from person to person and estimates the average, the spread between people and the prediction interval (where the change of one further person is expected). Different questionnaires for one symptom are put on one scale, the standardised mean difference (SMD): the change divided by the standard deviation; 0.2 counts as small, 0.5 as medium, 0.8 as large. The MID (minimal important difference) is the smallest change a patient notices; the line marks it. Twenty symptoms tested at once give chance hits, so the false-discovery rate is controlled.";
function V2_STUDY(key, o){
  V2({ id:"v2/share-study-"+key, ...V2_SHARE_SUB, title:"Vorschlag · Sharing, Does it work? "+o.name,
    why:"Proposal: the study page of "+o.name+", made automatically because 50 or more people log it. Same order on every standard-format page: answer, breakdown, you compared, how sure (with the further analyses), data basis. "+(o.why||"")+" Only describes; no door to a trial.",
    concept: o.concept,
    w:[ V2_BACK,
      {t:"big", l:o.name, n:"Does it work? · "+o.n+" people log it · since "+o.since},
      {t:"answer", l:o.ans, n:o.ansN},                                                     // 1 the answer
      ...o.brk,                                                                            // 2 the breakdown
      {t:"sec", l:"You compared"}, ...o.you,                                               // 3 you compared
      {t:"sec", l:"How sure"}, V2_SURE(o.sure),                                            // 4 how sure
      ...(o.more ? [{t:"sec", l:"More analyses"}, ...o.more] : []),
      {t:"sec", l:"Data basis"}, ...o.data,                                                // 5 the data basis
      {t:"note", l:o.calc || V2_CALC},
      {t:"note", l:"About this study: started by itself in "+o.since+", when 50 people logged "+o.name+". "+(o.about||"What people logged in daily life, not a controlled trial.")},
      ...(o.mine ? [{t:"list", rows:[["What goes in from you","›","",o.name+" protocol, check-ins, questionnaires"]], go:"share/settings"}] : []),
    ]});
}
/* the level-2 pages without their own showcase role: the answer, certainty and "you" follow from the rows (ANALYSIS.md 5) */
const LESS = { Fatigue:"less fatigue", PEM:"less PEM", Pain:"less pain", Cognition:"better cognition", Sleep:"better sleep", Mood:"better mood", "Physical function":"better physical function", "Quality of life":"a better quality of life" };
function V2_STUDY2(key, o){
  const clear = o.rows.filter(r=>r.lo > 0).sort((a,b)=>b.d-a.d), top = clear[0], w = top && fpWord(top.d, top.lo, top.hi);
  const imprecise = !top || top.lo < MID, ref = top || o.rows[0];
  V2_STUDY(key, { ...o,
    ans: top ? "People who logged "+o.name+" reported "+LESS[top.l]+" after they started than before ("+w+" change)." : "No clear change in any symptom so far.",
    ansN: "Before vs. after starting · "+(imprecise ? "very low" : "low")+" certainty: "+(top ? "a signal, not proof." : "no clear change so far."),
    brk:[{t:"forest", l:"By symptom", n:"Before vs. after starting · 95 % confidence interval", mid:MID, rows:o.rows},
      {t:"note", l:o.few+": fewer than 50 people with data, not shown yet."}],
    you: o.mine ? [{t:"forest", l:o.rows[0].l, n:"Your change next to everyone's", mid:MID, rows:[
        {l:"Everyone", n:o.rows[0].n, d:o.rows[0].d, lo:o.rows[0].lo, hi:o.rows[0].hi, b:true},
        {l:"You", n:"From your check-ins, 8 weeks before and after", d:o.youD[0], lo:o.youD[1], hi:o.youD[2]}]},
      {t:"note", l:"One person's before–after comparison is mostly noise: read it as a hint only."}]
      : [{t:"note", l:"You don't log "+o.name+", so there is nothing of yours to compare."}],
    sure:{ level:2, design:"Before–after", n:o.nBA+" people with data before and after", ci: "95 % confidence interval "+fpNum(ref.lo)+" to "+fpNum(ref.hi)+" ("+ref.l.toLowerCase()+")", sig: top ? null : "No clear change so far.",
      cert: imprecise ? "very low" : "low", why: !top ? "Observational data start at low. One step down: every interval includes no change." : imprecise ? "Observational data start at low. One step down: the interval does not exclude a change smaller than the MID." : "Observational data start at low; the interval stays above the MID.",
      rows:[["Before–after","Same people, before and after they started",o.nBA+" people"],["Blinded trials","None yet","",1]], measured:o.measured },
    more:[{t:"note", l:"With more data: who it changes for (spread between people), groups, dose, time course, side effects, blinded trials, comparison with published research."}],
    data:[{t:"stats", items:o.stats}],
  });
}

/* ===== Showcase 1 of 3 · many data: Naltrexon (the full list of ANALYSIS.md section 6) ===== */
V2_STUDY("naltrexon", {name:"Naltrexon", n:"1,240", since:"Mar 2026", mine:true,
  why:"Showcase 'many data': blinded N-of-1 trials (level 4) and observed data; all eleven analyses of ANALYSIS.md: 1 and 10 on this page, the others as rows.",
  concept:[
    "<b>Answer</b> from the highest level there is: the pooled blinded trials (level 4).",
    "<b>By symptom</b> (analysis 1) with the MID line; Fatigue opens what the number is made of.",
    "<b>You compared</b> (analysis 10): your own blinded trial next to everyone's.",
    "<b>How sure:</b> level, precision, certainty (ANALYSIS.md section 5) in one block (V2_SURE).",
    "<b>More analyses</b> 2–9 and 11: one sentence and a small chart each; a tap opens the full chart.",
  ],
  ans:"In blinded trials, people had less fatigue on Naltrexon weeks than on placebo weeks (small change).",
  ansN:"96 people · moderate certainty: a signal, not proof.",
  brk:[{t:"forest", l:"By symptom", n:"Blinded trials, Naltrexon vs. placebo weeks · 96 people · 95 % confidence interval", mid:MID, rows:[
      {l:"Fatigue", n:"96 people · 3 questionnaires", d:0.46, lo:0.30, hi:0.62, go:"v2/share-study-naltrexon-fatigue"},
      {l:"PEM", n:"96 people · 1 questionnaire", d:0.31, lo:0.12, hi:0.50},
      {l:"Cognition", n:"90 people · 1 questionnaire", d:0.24, lo:0.05, hi:0.43},
      {l:"Pain", n:"88 people · 2 questionnaires", d:0.12, lo:-0.07, hi:0.31},
      {l:"Mood", n:"82 people · 2 questionnaires", d:0.08, lo:-0.11, hi:0.27},
      {l:"Sleep", n:"80 people · 1 questionnaire", d:0.03, lo:-0.16, hi:0.22}]},
    {t:"note", l:"Corrected for testing six symptoms at once. Breathing and anxiety: fewer than 50 people with data, not shown yet."}],
  you:[{t:"forest", l:"Fatigue", n:"Your blinded trial in May next to everyone's", mid:MID, rows:[
      {l:"Everyone", n:"96 people", d:0.46, lo:0.30, hi:0.62, b:true},
      {l:"You", n:"Your trial: 6 weeks, 3 switches", d:0.72, lo:0.31, hi:1.13}]},
    {t:"note", l:"Your change was larger than the average, and inside the range expected for one person (prediction interval −0.20 to 1.12). Where you stand among everyone: In whom did it change? below."}],
  sure:{ level:4, design:"Blinded N-of-1 trials, pooled", n:"96 people", ci:"95 % confidence interval 0.30 to 0.62 (fatigue)", cert:"moderate",
    why:"Blinded trials start at high. One step down: the change differs a lot between people (prediction interval −0.20 to 1.12). The dose gradient does not raise it: it comes from observed data, people chose their dose, and the intervals overlap.",
    rows:[["Blinded trials","Same person, Naltrexon and placebo weeks, not knowing which","96 people · count most"],
      ["Before–after","Same people before and after they started","1,020 people · count less"]],
    measured:"FSS-9, CFQ-11, RAND-36 Vitality (questionnaires) and the daily fatigue check-in." },
  more:[{t:"fdl", rows:[
    {l:"In whom did it change?", n:"2 · spread between people", say:"74 % changed by more than the MID", ch:{k:"bars", v:[2,4,7,12,15,17,14,11,7,4,3], max:17, hi:-1}, go:"v2/share-nal-who"},
    {l:"For which group?", n:"3 · groups", say:"Less in severe ME/CFS", ch:{k:"ci", d:0.38, lo:0.22, hi:0.54}, go:"v2/share-nal-groups"},
    {l:"Does a higher dose go with a larger change?", n:"4 · dose", say:"Larger from 1.5 mg on", ch:{k:"line", v:[0.30,0.42,0.55,0.60,0.62]}, go:"v2/share-nal-dose"},
    {l:"When does it start, how long does it last?", n:"5 · time course", say:"After about 2 weeks; gone 3 weeks after stopping", ch:{k:"line", v:[0,0,0,0,.05,.18,.32,.45,.52,.55,.55]}, go:"v2/share-nal-time"},
    {l:"Do the kinds of measurement agree?", n:"6 · by source", say:"Questionnaires and check-ins agree; games show little", ch:{k:"ci", d:0.08, lo:-0.06, hi:0.22}, go:"v2/share-nal-source"},
    {l:"How much is expectation?", n:"7 · observed vs. blinded", say:"Observed 0.52, blinded 0.46: a small part", ch:{k:"ci", d:0.46, lo:0.30, hi:0.62}, go:"v2/share-nal-expect"},
    {l:"How long do people stay on it?", n:"8 · staying on it", say:"74 % still take it after 6 months", ch:{k:"line", step:true, v:[100,96,91,86,82,78,74,72,70,68,67,66,65]}, go:"v2/share-nal-stay"},
    {l:"Does it match research?", n:"9 · published trials", say:"Within the range of published trials", ch:{k:"ci", d:0.31, lo:0.10, hi:0.52}, go:"v2/share-nal-research"},
    {l:"Reported side effects", n:"11 · on Naltrexon vs. placebo weeks", say:"Vivid dreams 18 % vs. 9 %", ch:{k:"bars", v:[9,18], max:20}, go:"v2/share-nal-side"}]},
    {t:"note", l:"Analysis 1 (by symptom) and 10 (you compared) stand above."}],
  data:[{t:"stats", items:[["1,240","log it"],["1,020","before–after"],["96","blinded trials"]]},
    {t:"stats", items:[["69,410","data points"],["4,310","questionnaires"],["61,200","check-ins"]]},
    {t:"note", l:"You log Naltrexon and share, so your data is in here."}],
  about:"Most data is what people logged in daily life; 96 people also tested it blinded against a placebo." });

/* ===== Showcase 2 of 3 · medium data: HBOT (level 0 + pooled before–after, time course, side effects as shares) ===== */
V2_STUDY("hbot", {name:"HBOT", n:"340", since:"Jun 2026", mine:true,
  why:"Showcase 'medium data': the pooled before–after change per symptom (level 2) with a wide interval and low certainty, the time course and reported side effects. No groups, no dose–response.",
  concept:[
    "<b>Medium data</b> (ANALYSIS.md section 7): level 2, low certainty, 'a signal, not proof'.",
    "<b>Not yet</b>: groups, dose–response, blinded trials: one line says they come with more data, no empty chart.",
  ],
  ans:"After people started HBOT, they reported less fatigue than before (small change).",
  ansN:"210 people · low certainty: a signal, not proof.",
  brk:[{t:"forest", l:"By symptom", n:"Before vs. after starting · 210 people · 95 % confidence interval", mid:MID, rows:[
      SY("Fatigue",210,2,0.42,0.24,0.60), SY("Cognition",180,1,0.30,0.06,0.54), SY("PEM",170,1,0.18,-0.08,0.44), SY("Sleep",150,1,0.08,-0.18,0.34)]},
    {t:"note", l:"Pain, mood: fewer than 50 people with data, not shown yet."}],
  you:[{t:"forest", l:"Fatigue", n:"Your change next to everyone's", mid:MID, rows:[
      {l:"Everyone", n:"210 people", d:0.42, lo:0.24, hi:0.60, b:true},
      {l:"You", n:"From your check-ins, 8 weeks before and after", d:0.55, lo:0.05, hi:1.05}]},
    {t:"note", l:"One person's before–after comparison is mostly noise: read it as a hint only."}],
  sure:{ level:2, design:"Before–after", n:"210 people with data before and after", ci:"95 % confidence interval 0.24 to 0.60 (fatigue)", cert:"low",
    why:"Observational data start at low: people started HBOT when they chose to, and other things may have changed at the same time. The interval stays above the MID, so no step down.",
    rows:[["Before–after","Same people, before and after they started","210 people"],["Blinded trials","None yet","",1]],
    measured:"FSS-9, RAND-36 Vitality (questionnaires) and the daily check-ins." },
  more:[{t:"fdl", rows:[
    {l:"When does it start?", n:"5 · time course", say:"Fatigue lower from about week 2 of sessions", ch:{k:"line", v:[0,0,0,0,.04,.12,.22,.32,.38,.42,.42]}, go:"v2/share-hbot-time"},
    {l:"Reported side effects", n:"11 · counts of the 340 people", say:"Ear pressure: 61 of 340 people", ch:{k:"bars", v:[18,12,6], max:20, hi:0}, go:"v2/share-hbot-side"}]},
    {t:"note", l:"With more data: who it changes for, groups, dose (pressure, minutes), blinded trials, comparison with published research."}],
  data:[{t:"stats", items:[["340","log it"],["210","before–after"],["0","blinded trials"]]},
    {t:"stats", items:[["14,600","data points"],["890","questionnaires"],["12,900","check-ins"]]},
    {t:"note", l:"You log HBOT and share, so your data is in here."}] });

/* ===== Showcase 3 of 3 · few data: Rapamycin (level 0 only: counting) ===== */
V2_STUDY("rapamycin", {name:"Rapamycin", n:"64", since:"Aug 2026", mine:true,
  why:"Showcase 'few data': level 0 only. How many people, what they measure, since when; no effect is computed yet, and no empty chart is drawn.",
  concept:[
    "<b>Few data</b> (ANALYSIS.md section 7): counting only, 'Not enough data yet for a statement about an effect.'",
    "<b>Threshold:</b> a pooled change from 50 people with data before and after (proposal, open).",
  ],
  ans:"Not enough data yet for a statement about an effect.",
  ansN:"64 people log Rapamycin. A change is computed once 50 of them have enough data before and after a dose.",
  brk:[{t:"list", rows:[["Check-ins","","","Fatigue, pain, brain fog, sleep"],["Questionnaires","","","FSS-9, RAND-36"],["As needed","","","Logged when taken"]]},
    {t:"note", l:"What people measure next to Rapamycin. No change per symptom yet."}],
  you:[{t:"note", l:"You log Rapamycin as needed: 5 doses since 19 September. A comparison with everyone comes with more data."}],
  sure:{ level:0, design:"Description, counting only", n:"64 people", ci:null, cert:"none",
    why:"Counting makes no claim about an effect.", measured:"Check-ins and FSS-9, RAND-36." },
  more:[{t:"note", l:"With more data: the change before vs. after a dose, the time course, reported side effects, and later the rest."}],
  data:[{t:"stats", items:[["64","log it"],["2,140","check-ins"],["130","questionnaires"]]},
    {t:"note", l:"You log Rapamycin and share, so your data is in here."}],
  calc:"How it is calculated: for now only counted: how many people log Rapamycin, how often, and what they measure next to it. Nothing is estimated yet. From 50 people with data before and after a dose, each person's own comparison is pooled into one change per symptom.",
  about:"What people logged in daily life, not a controlled trial." });

/* the other study pages: level 2, built from their rows (no showcase role) */
V2_STUDY2("magnesium", {name:"Magnesium", n:"2,310", since:"Jan 2026", mine:true, nBA:"2,190", youD:[0.10,-0.30,0.50],
  stats:[["2,310","log it"],["118,900","data points"],["104,300","check-ins"]], measured:"FSS-9, CFQ-11, RAND-36, PSQI and the daily check-ins.",
  rows:[SY("Fatigue",2190,3,0.04,-0.04,0.12), SY("Sleep",1640,1,0.09,-0.01,0.19), SY("Pain",1900,2,0.06,-0.03,0.15), SY("Mood",1500,2,0.02,-0.08,0.12)],
  few:"Breathing"});
V2_STUDY2("pacing", {name:"Pacing with a heart-rate limit", n:"860", since:"Feb 2026", nBA:"790",
  stats:[["860","log it"],["41,700","data points"],["36,100","check-ins"]], measured:"DSQ-PEM, FSS-9, RAND-36 and the daily check-ins.",
  rows:[SY("PEM",790,1,0.61,0.48,0.74), SY("Fatigue",790,3,0.24,0.11,0.37), SY("Physical function",700,2,0.12,-0.02,0.26)],
  few:"Cognition"});
V2_STUDY2("coq10", {name:"Coenzyme Q10", n:"740", since:"Feb 2026", nBA:"700",
  stats:[["740","log it"],["30,200","data points"],["26,800","check-ins"]], measured:"FSS-9, CFQ-11 and the daily check-ins.",
  rows:[SY("Fatigue",700,3,0.08,-0.03,0.19), SY("Cognition",410,1,0.07,-0.10,0.24)], few:"PEM"});
V2_STUDY2("ldarip", {name:"Low-Dose Aripiprazole", n:"410", since:"Apr 2026", nBA:"395",
  stats:[["410","log it"],["15,900","data points"],["13,900","check-ins"]], measured:"FSS-9, cognition games and the daily check-ins.",
  rows:[SY("Cognition",395,1,0.38,0.22,0.54), SY("Fatigue",395,3,0.21,0.06,0.36)], few:"Sleep, PEM"});
V2_STUDY2("nicotine", {name:"Nicotine patches", n:"280", since:"May 2026", nBA:"270",
  stats:[["280","log it"],["9,800","data points"],["8,600","check-ins"]], measured:"FSS-9, cognition games and the daily check-ins.",
  rows:[SY("Fatigue",270,3,0.12,-0.05,0.29), SY("Cognition",265,1,0.17,-0.01,0.35)], few:"Pain, sleep"});

/* ---------- the further analyses of the Naltrexon study (ANALYSIS.md section 6), one page each: the full chart ---------- */
/* each detail page carries the three labels in one line (the same sure widget, mini) and defines its terms in visible text */
const V2_SURE1 = o => ({t:"sure", mini:true, ...o});
const S_BLIND = {level:4, design:"Blinded N-of-1 trials, pooled", n:"96 people", cert:"moderate"},
      S_BA = {level:2, design:"Before–after", n:"1,020 people", cert:"low"};
const DEF_SMD = "SMD (standardised mean difference): the change in standard deviations; 0.2 small, 0.5 medium, 0.8 large. MID (minimal important difference): the smallest change a patient notices.";
const AN_SURE = {
  "v2/share-nal-who":S_BLIND, "v2/share-nal-groups":S_BA, "v2/share-nal-dose":S_BA, "v2/share-nal-time":S_BA, "v2/share-nal-source":S_BA,
  "v2/share-nal-expect":{level:2, design:"Before–after next to blinded trials", n:"1,020 and 96 people", cert:"low"},
  "v2/share-nal-stay":{level:0, design:"Counting", n:"1,240 people", cert:"none"}, "v2/share-nal-research":S_BLIND, "v2/share-nal-side":S_BLIND,
  "v2/share-hbot-time":{level:2, design:"Before–after", n:"210 people", cert:"low"}, "v2/share-hbot-side":{level:0, design:"Counting", n:"340 people", cert:"none"} };
const AN_DEFS = { "v2/share-nal-stay":"Kaplan–Meier: the share still taking it at each point in time; people who joined recently count only for the months they had.",
  "v2/share-nal-side":null, "v2/share-hbot-side":null };
const V2_AN = (id, title, why, w) => V2({ id, ...V2_SHARE_SUB, title:"Vorschlag · Sharing, "+title, why:"Proposal: "+why,
  w:[V2_BACK, ...w.slice(0,2), ...(AN_SURE[id] ? [V2_SURE1(AN_SURE[id])] : []), ...w.slice(2), ...((id in AN_DEFS ? AN_DEFS[id] : DEF_SMD) ? [{t:"note", l:(id in AN_DEFS ? AN_DEFS[id] : DEF_SMD)}] : [])] });
V2_AN("v2/share-nal-who", "Naltrexon, in whom did it change? (analysis 2)", "the spread of the individual changes in the blinded trials, the MID line, the share of people above it, and where you stand (analysis 10).", [
  {t:"big", l:"In whom did it change?", n:"Naltrexon · fatigue · blinded trials · 96 people"},
  {t:"answer", l:"74 % of the people in blinded trials had a fatigue change larger than the MID."},
  {t:"dist", l:"Each person's change", n:"Naltrexon vs. placebo weeks, SMD · one bar = how many people", unit:"", ax:[-0.4,0,0.4,0.8,1.2],
    bins:[[-0.6,2],[-0.4,4],[-0.2,7],[0,12],[0.2,15],[0.4,17],[0.6,14],[0.8,11],[1.0,7],[1.2,4],[1.4,3]], mid:0.2, you:0.72},
  {t:"note", l:"Blue bars: a change larger than the MID (minimal important difference, the smallest change a patient notices). You: 0.72, from your trial in May."},
  {t:"note", l:"Why only blinded trials here: one person's single before–after comparison is mostly noise, and noise looks like 'responders'. With repeated switches per person the spread is honest."},
]);
V2_AN("v2/share-nal-groups", "Naltrexon, for which group? (analysis 3)", "the pooled change split by group, with a test of the difference between groups. Observed data, because the blinded trials are too few for groups of 50.", [
  {t:"big", l:"For which group?", n:"Naltrexon · fatigue · before–after · 1,020 people"},
  {t:"answer", l:"The change was smaller in people with severe ME/CFS than in people with mild or moderate ME/CFS."},
  {t:"forest", l:"By severity", n:"95 % confidence interval", mid:MID, rows:[
    {l:"Mild or moderate", n:"610 people", d:0.58, lo:0.46, hi:0.70}, {l:"Severe", n:"410 people", d:0.38, lo:0.22, hi:0.54}]},
  {t:"forest", l:"By illness duration", n:"95 % confidence interval", mid:MID, rows:[
    {l:"Under 5 years", n:"480 people", d:0.57, lo:0.43, hi:0.71}, {l:"5 years or more", n:"540 people", d:0.47, lo:0.34, hi:0.60}]},
  {t:"forest", l:"By age", n:"95 % confidence interval", mid:MID, rows:[
    {l:"18 to 44", n:"560 people", d:0.53, lo:0.40, hi:0.66}, {l:"45 and older", n:"460 people", d:0.51, lo:0.37, hi:0.65}]},
  {t:"note", l:"Test of the difference between groups (interaction): severity p = 0.04, illness duration p = 0.30, age p = 0.85. Only groups of 50 or more people. p: how likely a difference this large is by chance alone if there were none."},
]);
V2_AN("v2/share-nal-dose", "Naltrexon, higher dose, larger change? (analysis 4)", "the change by dose (meta-regression on dose). A dose–response gradient raises the certainty of the whole result one step.", [
  {t:"big", l:"Higher dose, larger change?", n:"Naltrexon · fatigue · before–after · 1,020 people"},
  {t:"answer", l:"At 1.5 mg and above the change in fatigue was larger than at 0.5 to 1 mg."},
  {t:"curve", l:"Change in fatigue by daily dose", n:"SMD with 95 % confidence interval", x:["0.5 mg","1 mg","1.5 mg","3 mg","4.5 mg"],
    v:[0.30,0.42,0.55,0.60,0.62], lo:[0.14,0.30,0.43,0.46,0.40], hi:[0.46,0.54,0.67,0.74,0.84], min:0, max:0.9, ref:0.2, refL:"MID"},
  {t:"note", l:"People per dose: 0.5 mg 150 · 1 mg 310 · 1.5 mg 260 · 3 mg 190 · 4.5 mg 110. People chose their dose themselves (level 2): sicker people may take less."},
]);
V2_AN("v2/share-nal-time", "Naltrexon, when does it start, how long does it last? (analysis 5)", "the averaged course aligned to the start and to the stop (washout).", [
  {t:"big", l:"When does it start, how long does it last?", n:"Naltrexon · fatigue · before–after · 1,020 people"},
  {t:"answer", l:"The change began about 2 weeks after the start and was gone about 3 weeks after stopping."},
  {t:"curve", l:"After starting", n:"Change in fatigue (SMD) by week · 95 % confidence interval", x:["−4","","","","0","","2","","4","","6"],
    v:[0,0,0,0,.05,.18,.32,.45,.52,.55,.55], lo:[-.08,-.08,-.08,-.08,-.03,.09,.22,.34,.41,.43,.43], hi:[.08,.08,.08,.08,.13,.27,.42,.56,.63,.67,.67], min:-0.1, max:0.7, ref:0, at:4, xl:"weeks; 0 = start"},
  {t:"curve", l:"After stopping", n:"340 people who stopped · 95 % confidence interval", x:["0","1","2","3","4","5","6"],
    v:[.55,.40,.15,.05,0,0,0], lo:[.40,.25,.02,-.08,-.12,-.12,-.12], hi:[.70,.55,.28,.18,.12,.12,.12], min:-0.15, max:0.75, ref:0, at:0, xl:"weeks; 0 = stop"},
]);
V2_AN("v2/share-nal-source", "Naltrexon, do the kinds of measurement agree? (analysis 6)", "the change by source: questionnaires, check-ins, games, health tracker.", [
  {t:"big", l:"Do the kinds of measurement agree?", n:"Naltrexon · before–after"},
  {t:"answer", l:"Questionnaires and check-ins showed a similar change; the games and heart-rate variability changed little."},
  {t:"forest", l:"By source", n:"Fatigue or its nearest measure · 95 % confidence interval", mid:MID, rows:[
    {l:"Questionnaires", n:"1,020 people · FSS-9, CFQ-11, RAND-36 Vitality", d:0.52, lo:0.41, hi:0.63},
    {l:"Check-ins", n:"980 people · daily fatigue, 0 to 10", d:0.49, lo:0.40, hi:0.58},
    {l:"Games", n:"410 people · reaction time against your own benchmark", d:0.08, lo:-0.06, hi:0.22},
    {l:"Health tracker", n:"380 people · heart-rate variability", d:0.12, lo:0.01, hi:0.23}]},
  {t:"note", l:"Each source on its own scale; check-ins and games are never merged into questionnaire scores. Games and the tracker measure something else than fatigue; they are a check, not the same measure."},
]);
V2_AN("v2/share-nal-expect", "Naltrexon, how much is expectation? (analysis 7)", "the change in observed data next to the change in blinded trials.", [
  {t:"big", l:"How much is expectation?", n:"Naltrexon · fatigue"},
  {t:"answer", l:"The change was a little larger when people knew they took Naltrexon than in blinded trials."},
  {t:"forest", l:"Observed vs. blinded", n:"95 % confidence interval", mid:MID, rows:[
    {l:"Observed before–after", n:"1,020 people · they knew what they took", d:0.52, lo:0.41, hi:0.63},
    {l:"Blinded trials", n:"96 people · they did not know which weeks were Naltrexon", d:0.46, lo:0.30, hi:0.62, b:true}]},
  {t:"note", l:"The difference of 0.06 may come from expectation, the natural course or chance. In blinded trials expectation is the same on both kinds of week."},
]);
V2_AN("v2/share-nal-stay", "Naltrexon, how long do people stay on it? (analysis 8)", "time to stopping (Kaplan–Meier) and the reasons people gave.", [
  {t:"big", l:"How long do people stay on it?", n:"Naltrexon · 1,240 people"},
  {t:"answer", l:"74 % of the people who started Naltrexon still took it after 6 months."},
  {t:"curve", l:"Still taking it", n:"Share of people, % · Kaplan–Meier", step:true, x:["0","","2","","4","","6","","8","","10","","12"],
    v:[100,96,91,86,82,78,74,72,70,68,67,66,65], min:50, max:100, xl:"months since start"},
  {t:"list", rows:[["No change noticed","14 %"],["Side effects","9 %"],["Other or not said","3 %"]]},
  {t:"note", l:"Reasons people gave when they stopped within the first 6 months, share of all who started."},
]);
V2_AN("v2/share-nal-research", "Naltrexon, does it match research? (analysis 9)", "our interval next to published trials. The published rows are demo placeholders, not real trials.", [
  {t:"big", l:"Does it match research?", n:"Naltrexon · fatigue"},
  {t:"answer", l:"Our blinded trials lie within the range of published trials."},
  {t:"forest", l:"Ours and published", n:"95 % confidence interval", mid:MID, rows:[
    {l:"Our blinded trials", n:"96 people", d:0.46, lo:0.30, hi:0.62, b:true},
    {l:"Published trial A", n:"Demo placeholder · 80 people", d:0.38, lo:0.05, hi:0.71},
    {l:"Published trial B", n:"Demo placeholder · 160 people", d:0.25, lo:-0.02, hi:0.52},
    {l:"Published, pooled", n:"Demo placeholder · 240 people", d:0.31, lo:0.10, hi:0.52}]},
  {t:"note", l:"Our changes are within-person; published group trials divide by the spread between people. Compare the direction and the overlap, not the exact number."},
]);
V2_AN("v2/share-nal-side", "Naltrexon, reported side effects (analysis 11)", "incidence with interval on Naltrexon vs. placebo weeks in the blinded trials; what is reported under placebo as well is the nocebo share.", [
  {t:"big", l:"Reported side effects", n:"Naltrexon · blinded trials · 96 people"},
  {t:"answer", l:"Vivid dreams and sleep problems were reported more often on Naltrexon weeks than on placebo weeks."},
  {t:"hbars", l:"Share of people who reported it", n:"95 % confidence interval as a line", max:30, keys:["Naltrexon weeks","Placebo weeks"], rows:[
    {l:"Vivid dreams", v:18, lo:11, hi:27, v2:9, lo2:4, hi2:16},
    {l:"Sleep problems", v:14, lo:8, hi:22, v2:6, lo2:2, hi2:13},
    {l:"Headache", v:11, lo:6, hi:19, v2:10, lo2:5, hi2:18},
    {l:"Nausea", v:5, lo:2, hi:11, v2:4, lo2:1, hi2:10}]},
  {t:"note", l:"What people believe Naltrexon causes, mapped to general terms. Headache was reported as often under placebo: that share is expectation (nocebo), not the substance. Many side effects look like ME/CFS symptoms; the regular measurements are the check."},
  {t:"note", l:"Reason for stopping: 9 % of all who started (How long do people stay on it?)."},
]);
/* HBOT, medium data: the two further analyses it has */
V2_AN("v2/share-hbot-time", "HBOT, when does it start? (analysis 5)", "the averaged course aligned to the start, medium data.", [
  {t:"big", l:"When does it start?", n:"HBOT · fatigue · before–after · 210 people"},
  {t:"answer", l:"Fatigue was lower from about the second week of sessions."},
  {t:"curve", l:"After starting", n:"Change in fatigue (SMD) by week · 95 % confidence interval", x:["−4","","","","0","","2","","4","","6"],
    v:[0,0,0,0,.04,.12,.22,.32,.38,.42,.42], lo:[-.12,-.12,-.12,-.12,-.09,-.02,.06,.14,.19,.22,.22], hi:[.12,.12,.12,.12,.17,.26,.38,.50,.57,.62,.62], min:-0.15, max:0.7, ref:0, at:4, xl:"weeks; 0 = first session"},
  {t:"note", l:"Low certainty: a signal, not proof. After stopping: fewer than 50 people so far, not shown yet."},
]);
V2_AN("v2/share-hbot-side", "HBOT, reported side effects (analysis 11)", "reported side effects as shares of all who log it (medium data, no placebo comparison).", [
  {t:"big", l:"Reported side effects", n:"HBOT · 340 people"},
  {t:"answer", l:"Ear pressure was the side effect people reported most often: 61 of 340 people."},
  {t:"hbars", l:"Share of people who reported it", n:"95 % confidence interval as a line", max:30, rows:[
    {l:"Ear pressure · 61 of 340 people", v:18, lo:14, hi:23}, {l:"Tiredness after a session · 41 of 340", v:12, lo:9, hi:16}, {l:"Headache · 20 of 340", v:6, lo:4, hi:9}]},
  {t:"note", l:"What people believe HBOT causes, mapped to general terms. Without blinded trials there is no placebo comparison: 'reported', not 'caused'."},
]);

/* One symptom area inside a study: what the pooled number is made of */
V2({ id:"v2/share-study-naltrexon-fatigue", ...V2_SHARE_SUB, title:"Vorschlag · Sharing, Does it work? Naltrexon, fatigue",
  why:"Proposal: what the pooled fatigue number of the Naltrexon study is made of. Each questionnaire on its own, the daily check-ins beside it (never converted), and the dose groups.",
  concept:[
    "<b>By questionnaire:</b> different people fill in different questionnaires; each gives its own change, the bold row pools them.",
    "<b>Check-ins</b> stand on their own: a daily 0–10 score is never converted into a questionnaire score (decision in mecfs-outcome-measures).",
    "<b>By dose:</b> only groups of 50 or more people.",
  ],
  w:[ V2_BACK,
    {t:"big", l:"Fatigue", n:"Naltrexon · before–after · 1,020 people"},
    {t:"note", l:"What the observed before–after number is made of. The blinded trials (96 people, change 0.46) are on the study page."},
    {t:"forest", l:"By questionnaire", n:"Before vs. after starting · 95 % confidence interval", rows:[
      {l:"FSS-9", n:"540 people · −0.9 of 1 to 7", d:0.55, lo:0.39, hi:0.71},
      {l:"CFQ-11", n:"350 people · −3.1 of 0 to 33", d:0.49, lo:0.31, hi:0.67},
      {l:"RAND-36 Vitality", n:"330 people · +9 of 0 to 100", d:0.47, lo:0.28, hi:0.66},
      {l:"Combined", n:"1,020 people", d:0.52, lo:0.41, hi:0.63, b:true}]},
    {t:"note", l:"Some people fill in more than one questionnaire; they count once in the combined row."},
    {t:"sec", l:"Check-ins"},
    {t:"list", rows:[["Fatigue score, 0 to 10","−0.8","","980 people · 58,700 check-ins · 95 % CI −1.0 to −0.6"]]},
    {t:"note", l:"Shown on its own. Daily scores are never converted into questionnaire scores."},
    {t:"forest", l:"By dose", n:"Fatigue, all questionnaires combined", rows:[
      {l:"0.5 to 1 mg", n:"460 people", d:0.38, lo:0.24, hi:0.52},
      {l:"1.5 to 3 mg", n:"450 people", d:0.57, lo:0.43, hi:0.71},
      {l:"4.5 mg", n:"110 people", d:0.62, lo:0.40, hi:0.84}]},
    {t:"note", l:"Groups under 50 people are not shown."},
  ]});
/* the full counter board behind zone 1 (GOALS "The Sharing tab: skeleton": one number on the tab, the board behind it).
   "Who takes what" only feeds this board: A to Z, counts only, never a ranking or a suggestion. */
V2({ id:"v2/share-counts", ...V2_SHARE_SUB, title:"Vorschlag · Sharing, all numbers",
  why:"Proposal: the counter board behind zone 1. Everything we have shared, your part of it, and who takes what (A to Z, counts only).",
  w:[ {...V2_BACK, l:"All numbers"},
    {t:"we", l:"8,420 of us", n:"share what they track. You are one of them."},
    {t:"stats", items:[["2.1 M","data points"],["96,300","questionnaires"],["14,800","protocols"]]},
    {t:"sec", l:"Your part"},
    {t:"stats", items:[["412","check-ins"],["18","questionnaires"],["36","games"]]},
    {t:"note", l:"Since 3 Sep. In every result, without your name. You make a difference."},
    {t:"sec", l:"Who takes what"},
    {t:"list", rows:[["Coenzyme Q10","740","",""],["HBOT","340","",""],["Low-Dose Aripiprazole","410","",""],["Magnesium","2,310","",""],["Naltrexon","1,240","",""],
      ["Nicotine patches","280","",""],["Pacing with a heart-rate limit","860","",""],["Rapamycin","64","",""]]},
    {t:"note", l:"People who log it, A to Z. A count, not a recommendation. Under 50 people: not shown."},
  ]});
