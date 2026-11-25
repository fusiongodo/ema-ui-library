/* The bell on Today (25 Nov 2026): a tap opens Updates; on top what is due today (the baseline after the onboarding:
   all questionnaires of day 1), a tap opens the first of them; below what comes tomorrow (day 2), and a row to the
   calendar. One variant per onboarding result (today/updates-{illness}-{level}-{one|days}, from window.QLEVEL), each with
   its Today-with-dot (today/home-bell-…, reached by "Later"). today/updates = the cockpit's sample person (ME/CFS, Short,
   one a day), opened by the bell of every plain Today state; same questionnaire and date as the calendar and the cockpit. */
(()=>{
  const L = window.QLEVEL, S = L.SAMPLE;
  const LEVELS = { me:["full","portions","short","min"], lc:["full","short","min"], both:["full","portions","short","min"] };
  const nm = q => q.scales ? `${q.name} (${q.scales})` : q.name;
  const page = (ill, lv, split, cal) => {
    const sc = L.schedule(ill, lv, split), d1 = sc[0], d2 = sc[1] && sc[1].c === 0 ? sc[1] : null, q1 = d1.items[0];
    const sum = d => d.items.reduce((a,q)=>a+q.n, 0);
    return [{t:"shead", left:"‹", l:"Updates", right:"", goLeft:"back"},
      {t:"tile", tone:"lilac", cta:true, l:d1.items.length > 1 ? "Your first questionnaires are ready" : "Your first questionnaire is ready",
       n:`${d1.items.map(q=>`${nm(q)} · ${q.n} ${q.n === 1 ? "question" : "questions"}`).join("\n")}\nDue today · your starting point` + (d1.items.length > 1 ? ` · ${sum(d1)} questions` : ""), go:q1.go},
      {t:"nset", line:true, rows:[
        ...(d2 ? [{l:`Tomorrow: ${d2.items.map(q=>q.name).join(" + ")}`, sub:`${sum(d2)} questions`}] : []),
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
