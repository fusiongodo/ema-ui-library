/* Questionnaire cockpit: three drafts for where it lives (Alex, 25 Nov 2026: "eine Art Cockpit für ihre Questionnaires …
   ich weiß nicht ganz, wo wir den unterbringen … es macht schon Sinn, die ein bisschen zu trennen").
   The cockpit's content is the same in all three; only the way in differs:
   A  a segment "Check-ins | Questionnaires" at the top of the Check-ins tab (the cockpit is the second half of the tab)
   B  a "Questionnaires" section on the Check-ins page under Check in now, with the next one due and "Manage ›"
   C  the Check-ins tab reworked as a hub: two equal cards (Check-ins / Questionnaires), each opens its own page
   Sample person: ME/CFS, level "Short" from the onboarding (Bell 40), RAND-36 Physical functioning + CFQ-11. */
(()=>{
  const NEXT = {l:"RAND-36 · Physical functioning", sub:"Due today · 10 questions, then CFQ-11 tomorrow", drop:"Fill in", go:"checkins/qp-rand-1"};
  const COCKPIT = [
    {t:"nset", line:true, l:"Next", rows:[
      NEXT,
      {l:"Calendar", sub:"Which questionnaire is due when", v:"", go:"checkins/q-plan"}]},
    {t:"nset", line:true, l:"Recommended set", rows:[
      {l:"Fill in the recommended questionnaires", sub:"RAND-36 and CFQ-11, used by most ME/CFS studies", on:true},
      {l:"Your level", sub:"From your first answers; change it any time", drop:"Short · 21 questions"}]},
    {t:"nset", line:true, l:"Symptom areas", rows:[
      {l:"Fatigue", sub:"FSS-9 · every 4 weeks", on:true},
      {l:"Sleep", sub:"PSQI · every 4 weeks", on:true},
      {l:"Breathing", sub:"mMRC · every 4 weeks", on:false},
      {l:"Exertion (PEM)", sub:"DSQ-PEM · every 6 months", on:true}]},
    {t:"nset", line:true, l:"How you fill them in", rows:[
      {l:"Monthly questionnaires", sub:"All on one day, or one a day", drop:"One a day"},
      {l:"Long questionnaires", sub:"Split RAND-36 into portions over several days", drop:"4 days"},
      {l:"When one is due", sub:"A message under the bell on Today", drop:"Bell only"}]},
  ];
  /* the cockpit page itself (25 Nov 2026): the recommended set comes from the level (window.QLEVEL, screens/onboarding/levels.js),
     DSQ-PEM belongs to it (every 6 months); symptom areas are optional extras; Calendar opens checkins/q-calendar.
     Next, calendar and the bell (today/updates) name the same questionnaire on the same day. Drafts A and B keep COCKPIT above. */
  const QL = window.QLEVEL, SP = QL.SAMPLE, SET = QL.set(SP.ill, SP.lv), D0 = QL.days(SP.ill, SP.lv, SP.split);
  /* the settings that were the cockpit page until 26 Nov 2026, now their own page checkins/q-settings (the ⚙ on the
     Questionnaires page). "Next" became the cards of the Questionnaires page; Calendar its link next to "Current". */
  const SETTINGS = [
    {t:"nset", line:true, l:"Recommended set", rows:[
      {l:"Fill in the recommended questionnaires", sub:`Set from your illness and level: ${QL.ILL[SP.ill]} · ${QL.LEVEL[SP.lv]}`, on:true},
      ...SET.map(q=>({l:q.name, sub:`${q.n} questions · every 4 weeks`})),
      {l:QL.DSQ.name, sub:`${QL.DSQ.sub} · every 6 months · next ${QL.lab(QL.DSQ_DATE, true)}`},
      {l:"Your level", sub:"From your first answers; change it any time", drop:`${QL.LEVEL[SP.lv]} · ${QL.count(SP.ill, SP.lv)} questions`}]},
    {t:"nset", line:true, l:"More, optional", n:"Symptom areas you can add", rows:[
      {l:"Fatigue", sub:"FSS-9 · every 4 weeks", on:false},
      {l:"Sleep", sub:"PSQI · every 4 weeks", on:false},
      {l:"Breathing", sub:"mMRC · every 4 weeks", on:false}]},
    {t:"nset", line:true, l:"How you fill them in", rows:[   // derived from the level: "Long questionnaires" only when the set has the whole RAND-36
      {l:"Monthly questionnaires", sub:"All on one day, or one a day", drop:D0.length > 1 ? "One a day" : "One day"},
      ...(SET.some(q=>q.k === "rand") ? [{l:"Long questionnaires", sub:"Split RAND-36 into portions over several days", drop:D0.length > 1 ? `${D0.length} days` : "One day"}] : []),
      COCKPIT[3].rows[2]]},
  ];

  /* the Questionnaires page (product owner, 26 Nov 2026: "looks like a settings page"; model: the Tasks page of Apple's
     Research app). Two big numbers, then the questionnaires as cards: Current (due now, Start opens its fill flow; the next
     one of the round with the day it opens) and Completed. Numbers: questionnaires and the start date are the ones of
     Sharing (share/home: 18 questionnaires since 3 Sep, about 12 weeks to today). Due day, next one and DSQ-PEM done today
     from window.QLEVEL, the same as the calendar and the bell. Area and rhythm from window.QPLAN. Assumption (dummy): a
     questionnaire stays open 7 days from its due day. About 20 seconds per question. */
  const QP = k => window.QPLAN.find(d=>d.k === (k === "pf" || /^rand\d/.test(k) ? "rand" : k));
  const mins = n => { const m = Math.max(1, Math.round(n/3)); return `about ${m} minute${m > 1 ? "s" : ""}`; };
  const card = (q, more) => { const d = QP(q.k); return {t:"taskcard", k:`${d.area} · ${d.every}`, l:q.name, n:`${q.n} question${q.n > 1 ? "s" : ""} · ${mins(q.n)}`, ...more}; };
  /* the two open states, shared with the bell (screens/today/updates.js) so both show the same cards (26 Nov 2026) */
  const due = q => card(q, {act:"Start", go:q.go, r:"7 days remaining"}), soon = q => card(q, {r:"Opens tomorrow"});
  window.QCARD = { card, due, soon };
  const BELL = QP("bell");
  const QPAGE = [
    {t:"shead", left:"‹", l:"", right:"", goLeft:"back"},
    {t:"head", l:"Questionnaires", r:"⚙", go:"checkins/q-settings"},
    {t:"bigstats", items:[["18", "", "Questionnaires filled in"], ["12", "weeks", "Sharing since 3 Sep"]]},
    {t:"sec", l:"Current", act:"Calendar", go:"checkins/q-calendar"},
    due(D0[0][0]),
    ...(D0[1] ? [soon(D0[1][0])] : []),
    {t:"sec", l:"Completed"},
    card(QL.DSQ, {r:"Completed · today", go:"checkins/qp-dsq-done"}),
    card({k:"bell", name:BELL.name, n:BELL.items.length}, {r:"Completed · today", go:"checkins/qp-bell-done"}),
  ];
  const WHY_COCKPIT = "The questionnaires as tasks, after the Tasks page of Apple's Research app: how much the person has given (the numbers of Sharing), what is due now with Start, the next one of the round, and what was done today. All settings sit behind the ⚙ (checkins/q-settings).";

  /* the cockpit as its own page (B and C open it; Today's Questionnaires tile). No `of`: it shared checkins/overview-next with
     q-calendar, so in Play its Calendar link replaced it in the stack and Back skipped it (review, 26 Nov 2026) */
  SCREENS.push({ id:"checkins/q-cockpit", area:"Check-ins", status:"idea", title:"Questionnaires · cockpit (own page)",
    tabs:"idea", tab:"Check-ins", why:WHY_COCKPIT,
    concept:[
      "<b>Tasks, not settings:</b> each questionnaire is a card (area and rhythm, name, length) with one Start; nothing to switch here.",
      "<b>Two big numbers</b> make the effort visible (GOALS: volume): questionnaires filled in and how long the person has been contributing, the same as on Sharing.",
      "<b>Current</b> = due now, with the days left before it closes; the next one of the round says when it opens. <b>Completed</b> = the latest ones, a tap shows the result.",
      "<b>Settings</b> (the set, optional areas, how and when) live behind the ⚙ on their own page.",
    ],
    w:QPAGE});

  /* the settings of the Questionnaires page (moved off it, 26 Nov 2026) */
  SCREENS.push({ id:"checkins/q-settings", area:"Check-ins", status:"idea", title:"Questionnaires · settings",
    tabs:"idea", tab:"Check-ins",
    why:"Everything that was on the cockpit page before it became a task list: the recommended set from the level of the onboarding (with DSQ-PEM every 6 months), optional extra symptom areas, and how to fill them in (one day or spread out, long ones in portions, how you are told).",
    w:[{t:"shead", left:"‹", l:"", right:"", goLeft:"back"},
       {t:"head", l:"Settings", n:"Questionnaires: longer questions every few weeks; you choose which and how"},
       ...SETTINGS]});

  /* A: segment at the top of the tab */
  const SEG_A = ["checkins/q-place-a-ci","checkins/q-place-a"];
  SCREENS.push({ id:"checkins/q-place-a", area:"Check-ins", status:"idea", title:"Questionnaires · place A (segment)", of:"checkins/overview-next",
    tabs:"idea", tab:"Check-ins", tabto:{"Check-ins":"checkins/q-place-a-ci"},
    why:"Draft A: the Check-ins tab has two halves, switched at the top. Check-ins (several a day) stay as they are; Questionnaires (every few weeks) is the cockpit. Clean split, one tap away, but the questionnaires are hidden until you switch.",
    w:[{t:"head", l:"Check-ins", r:"⚙︎", go:"checkins/config-next"},
       {t:"seg", items:["Check-ins","Questionnaires"], on:"Questionnaires", go:SEG_A},
       ...COCKPIT]});
  SCREENS.push({ id:"checkins/q-place-a-ci", area:"Check-ins", status:"idea", title:"Questionnaires · place A, check-ins half", of:"checkins/overview-next",
    tabs:"idea", tab:"Check-ins", tabto:{"Check-ins":"checkins/q-place-a-ci"},
    why:"Draft A, the other half: the Check-ins page as today, with the segment on top. A dot on 'Questionnaires' says one is due.",
    w:[{t:"head", l:"Check-ins", r:"⚙︎", go:"checkins/config-next"},
       {t:"seg", items:["Check-ins","Questionnaires •"], on:"Check-ins", go:SEG_A},
       {t:"tile", tone:"white", l:"Next: 14:20", act:"Check in now", go:"checkins/entry"},
       {t:"list", rows:[["+ Log a symptom now","›"]], go:"checkins/log-pick"},
       {t:"sec", l:"Trends"},
       {t:"grid2", items:[{t:"trend", l:"Fatigue / energy"},{t:"trend", l:"Overall wellbeing"},{t:"trend", l:"Pain"},{t:"trend", l:"Brain fog"}]},
       {t:"list", rows:[["Benchmarks · 1 per day","›"]], go:"checkins/games"}]});

  /* B: a section on the Check-ins page, under Check in now */
  SCREENS.push({ id:"checkins/q-place-b", area:"Check-ins", status:"idea", title:"Questionnaires · place B (section)", of:"checkins/overview-next",
    tabs:"idea", tab:"Check-ins",
    why:"Draft B: one page. Check in now stays on top; right under it a Questionnaires section with the one that is due and 'Manage' to the cockpit; trends move down. Least change, but the page gets longer.",
    w:[{t:"head", l:"Check-ins", r:"⚙︎", go:"checkins/config-next"},
       {t:"tile", tone:"white", l:"Next: 14:20", act:"Check in now", go:"checkins/entry"},
       {t:"list", rows:[["+ Log a symptom now","›"]], go:"checkins/log-pick"},
       {t:"sec", l:"Questionnaires", act:"Manage ›", go:"checkins/q-cockpit"},
       {t:"tile", tone:"white", l:"RAND-36 · Physical functioning", n:"Due today · 10 questions\nCFQ-11 tomorrow", act:"Fill in", go:"checkins/qp-rand-1"},
       {t:"sec", l:"Trends"},
       {t:"grid2", items:[{t:"trend", l:"Fatigue / energy"},{t:"trend", l:"Overall wellbeing"},{t:"trend", l:"Pain"},{t:"trend", l:"Brain fog"}]},
       {t:"list", rows:[["Benchmarks · 1 per day","›"]], go:"checkins/games"}]});

  /* C (the hub) was chosen and is now the Check-ins tab itself: screens/checkins/overview-next.js */
})();
