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
  const COCKPIT_PAGE = [
    {t:"nset", line:true, l:"Next", rows:[
      {l:D0[0][0].name, sub:`Due today · ${D0[0][0].n} questions` + (D0[1] ? `, then ${D0[1][0].name} tomorrow` : ""), drop:"Fill in", go:D0[0][0].go},
      {l:"Calendar", sub:"Which questionnaire is due when", v:"", go:"checkins/q-calendar"}]},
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
  const WHY_COCKPIT = "The cockpit: what is due next, the calendar, the recommended set from the level of the onboarding (with DSQ-PEM every 6 months), optional extra symptom areas, and how to fill them in (one day or spread out, long ones in portions, how you are told).";

  /* the cockpit as its own page (B and C open it) */
  SCREENS.push({ id:"checkins/q-cockpit", area:"Check-ins", status:"idea", title:"Questionnaires · cockpit (own page)", of:"checkins/overview-next",
    tabs:"idea", tab:"Check-ins", why:WHY_COCKPIT,
    w:[{t:"shead", left:"‹", l:"", right:"", goLeft:"back"},
       {t:"head", l:"Questionnaires", n:"Longer questions every few weeks; you choose which and how"},
       ...COCKPIT_PAGE]});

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
