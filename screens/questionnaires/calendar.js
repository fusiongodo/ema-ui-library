/* Questionnaire calendar (25 Nov 2026): which questionnaire is due when. Its own page, opened from the cockpit's
   "Calendar" row (checkins/q-cockpit) and from the onboarding results. Month views (this month and next) with the
   questionnaire days marked, then "Upcoming": this round day by day (portions on consecutive days), later rounds every
   4 weeks one row each, until the DSQ-PEM in about 6 months. Dates and questionnaires from window.QLEVEL, the same as
   the bell (today/updates) and the cockpit. Main page = the cockpit's sample person (ME/CFS, Short, one a day);
   one variant per onboarding result. */
(()=>{
  const L = window.QLEVEL;
  const short = q => q.scales ? `RAND-36 part ${q.p}: ${q.scales}` : q.name.replace("RAND-36 · Physical functioning", "RAND-36 · Phys. functioning");
  function page(ill, lv, split){
    const sc = L.schedule(ill, lv, split), r0 = sc.filter(d=>d.c === 0), dsq = sc.find(d=>d.items.some(q=>q.k === "dsq"));
    const marks = {}; sc.forEach(d=>{ marks[L.iso(d.date)] = d.items.some(q=>q.k === "dsq") ? "dsq" : "q"; });
    const month = (y, m) => ({t:"qcal", y, m, today:L.iso(L.at(0)), marks});
    const qs = d => d.items.map(short).join(" + ");
    const nq = d => d.items.reduce((a,q)=>a+q.n, 0);
    const later = [];
    for(let c=1; c<7; c++){
      const ds = sc.filter(d=>d.c === c), a = ds[0].date, b = ds[ds.length-1].date;
      const hasD = ds.some(d=>d.items.some(q=>q.k === "dsq"));
      later.push({l:ds.length > 1 ? `${L.lab(a)} – ${L.lab(b)}` : L.lab(a, c >= 2), sub:(ds.length > 1 ? `${ds.length} days in a row · ` : "") + L.set(ill, lv).map(short).join(" + ") + (L.bellExtra(ill, lv) ? " + Bell scale" : "") + (hasD ? " + DSQ-PEM" : ""), v:`${ds.reduce((s,d)=>s+nq(d),0)} q`});
    }
    return [
      {t:"shead", left:"‹", l:"", right:"", goLeft:"back"},
      {t:"head", l:"Calendar", n:`${L.LEVEL[lv]} · every 4 weeks · DSQ-PEM every 6 months`},
      month(2026, 10), month(2026, 11),
      {t:"nset", line:true, l:"This round", rows:r0.map((d,i)=>({l:(i === 0 ? "Today · " : "") + L.lab(d.date) + (r0.length > 1 ? ` · day ${d.day} of ${d.of}` : ""), sub:qs(d), v:`${nq(d)} q`, ...(i === 0 ? {go:d.items[0].go} : {})}))},
      {t:"nset", line:true, l:"Upcoming", rows:later},
      {t:"note", l:`DSQ-PEM: done today in the onboarding, next one on ${L.lab(dsq.date, true)}, with that round.`},
    ];
  }
  const S = L.SAMPLE;
  SCREENS.push({ id:"checkins/q-calendar", area:"Check-ins", status:"idea", title:"Questionnaires · calendar", of:"checkins/overview-next",
    tabs:"idea", tab:"Check-ins",
    why:"Which questionnaire is due when, for the sample person (ME/CFS, Short, one questionnaire a day): RAND-36 Physical functioning today, CFQ-11 tomorrow, then every 4 weeks; DSQ-PEM again in about 6 months. A month view, then the list. Same dates as the bell and the cockpit.",
    w:page(S.ill, S.lv, S.split)});
  const LEVELS = { me:["full","portions","short","min"], lc:["full","short","min"], both:["full","portions","short","min"] };
  Object.entries(LEVELS).forEach(([ill, lvs])=>lvs.forEach(lv=>L.variants(lv).forEach(split=>{
    SCREENS.push({ id:`checkins/q-calendar-${ill}-${lv}-${L.days(ill, lv, split).length > 1 ? "days" : "one"}`, area:"Check-ins", status:"idea", of:"checkins/q-calendar",
      title:`Questionnaires · calendar · ${L.ILL[ill]} · ${L.LEVEL[lv]} · ${L.splitLabel(ill, lv, split).toLowerCase()}`,
      why:`The calendar for ${L.ILL[ill]}, level ${L.LEVEL[lv]}, ${L.splitLabel(ill, lv, split).toLowerCase()} (opened from that onboarding result).`,
      w:page(ill, lv, split)});
  })));
})();
