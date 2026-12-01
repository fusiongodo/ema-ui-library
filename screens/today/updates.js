/* The bell on Today (25 Nov 2026): a tap opens Updates; on top what is due today (the baseline after the onboarding:
   all questionnaires of day 1), each a card with Start as on the Questionnaires page; then what comes tomorrow (day 2,
   "Opens tomorrow"), and a row to the calendar. One variant per onboarding result (today/updates-{illness}-{level}-{one|days}, from window.QLEVEL), each with
   its Today-with-dot (today/home-bell-…, reached by "Later"). today/updates = the cockpit's sample person (ME/CFS, Short,
   one a day), opened by the bell of every plain Today state; same questionnaire and date as the calendar and the cockpit. */
(()=>{
  const L = window.QLEVEL, S = L.SAMPLE;
  const LEVELS = { me:["full","portions","short","min"], lc:["full","short","min"], both:["full","portions","short","min"] };
  /* the questionnaires as the same cards as the Questionnaires page (checkins/q-cockpit, window.QCARD in
     screens/questionnaires/cockpit-drafts.js): due today with Start, tomorrow's with "Opens tomorrow" (26 Nov 2026) */
  const C = window.QCARD;
  const page = (ill, lv, split, cal) => {
    const sc = L.schedule(ill, lv, split), d1 = sc[0], d2 = sc[1] && sc[1].c === 0 ? sc[1] : null;
    return [{t:"shead", left:"‹", l:"Updates", right:"", goLeft:"back"},
      {t:"sec", l:"Current"},
      ...d1.items.map(C.due),
      ...(d2 ? d2.items.map(C.soon) : []),
      {t:"nset", line:true, rows:[
        {l:"Your questionnaires are set up", sub:`Every 4 weeks · DSQ-PEM again on ${L.lab(L.DSQ_DATE, true)}`, go:cal, v:""}]}];
  };
  const bellToday = (id, to, title, of) => SCREENS.push({ id, area:"Today", status:"idea", title, tabs:"idea", tab:"Today", of:"today/home",
    why:"Today after 'Later' at the end of the onboarding: a small dot on the bell says a questionnaire is waiting; the bell opens Updates.",
    w:[{...TODAY_HOME_HEAD, n:"Wednesday, 25 Nov", dot:true, go:to}, ...TODAY_HOME_W]});

  SCREENS.push({ id:"today/updates", area:"Today", status:"idea", title:"Today · updates (bell)", tabs:"idea", tab:"Today",
    why:"What the bell holds: what is due today on top (a tap opens it), tomorrow's questionnaire below, then the calendar. Sample person (ME/CFS, Short, one a day); same as the calendar and the cockpit.",
    w:page(S.ill, S.lv, S.split, "checkins/q-calendar")});
  Object.entries(LEVELS).forEach(([ill, lvs])=>lvs.forEach(lv=>L.variants(lv).forEach(split=>{
    const k = `${ill}-${lv}-${L.days(ill, lv, split).length > 1 ? "days" : "one"}`, t = `${L.ILL[ill]} · ${L.LEVEL[lv]} · ${L.splitLabel(ill, lv, split).toLowerCase()}`;
    SCREENS.push({ id:`today/updates-${k}`, area:"Today", status:"idea", title:`Today · updates · ${t}`, tabs:"idea", tab:"Today", of:"today/updates",
      why:`Updates after the onboarding for ${t}: day 1 on top, day 2 below (if spread), the calendar of that result.`,
      w:page(ill, lv, split, `checkins/q-calendar-${k}`)});
    bellToday(`today/home-bell-${k}`, `today/updates-${k}`, `Today · bell with a dot · ${t}`);
  })));
})();
