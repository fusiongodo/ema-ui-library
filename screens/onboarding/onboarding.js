/* Onboarding (25 Nov 2026, ENTSCHEIDUNGEN.md "Onboarding und dauerhaftes Logging"): the person states the illness
   themselves (no diagnosis), one severity question (Bell scale for ME/CFS, PCFS for Long COVID, both for "Both"), the
   DSQ-PEM 5 core symptoms, one question on spreading long questionnaires over days, then the result: level,
   questionnaires, number of questions, rhythm. "Fill in now" opens the first questionnaire (the baseline), "Later" goes
   to Today with a dot on the bell.
   The prototype keeps no state, so every answer links to the screen variant of its level (generated below).
   Instrument wording comes from window.QPLAN (screens/questionnaires/plan-instruments.js); levels from window.QLEVEL. */
(()=>{
  const L = window.QLEVEL, Q = k => window.QPLAN.find(d=>d.k===k);
  const bell = Q("bell").items[0], pcfs = Q("pcfs").items[0], dsq = Q("dsq").items;
  const BELL_LV = ["full","full","full","full","portions","portions","short","short","min","min","min"];   // answers 100 … 0
  const PCFS_LV = ["full","full","full","short","min"];                                                 // grades 0 … 4
  const lower = (a, b) => L.RANK[a] >= L.RANK[b] ? a : b;
  const key = (ill, lv) => `${ill}-${lv}`;
  const head = n => ({t:"shead", left:n > 1 ? "‹" : "", l:"Getting started", n:`Step ${n}`, right:"", ...(n > 1 ? {goLeft:"back"} : {})});   // no total: the paths differ in length
  const sKey = (ill, lv, split) => `${key(ill, lv)}-${L.days(ill, lv, split).length > 1 ? "days" : "one"}`;   // result / calendar / updates key
  const resId = (ill, lv, split) => `onboarding/result-${sKey(ill, lv, split)}`;
  const OB = (id, title, why, w, of) => SCREENS.push({ id, area:"Onboarding", status:"idea", title:`Onboarding · ${title}`, why, w, ...(of ? {of} : {}) });

  /* 1 · illness, self-stated */
  OB("onboarding/illness", "illness",
    "First screen. The person says which illness they live with; the app takes it as stated and makes no diagnosis. Picks the severity question and the questionnaires.",
    [head(1),
     {t:"head", l:"Which illness do you live with?", n:"This decides which questionnaires the app suggests."},
     {t:"choice", items:[["ME/CFS","Myalgic encephalomyelitis / chronic fatigue syndrome"],["Long COVID","Symptoms that stayed after COVID-19"],["Both","ME/CFS and Long COVID"]],
      go:["onboarding/bell-me","onboarding/pcfs-lc","onboarding/bell-both"]},
     {t:"note", l:"Choose what you were told or what fits you best. The app does not diagnose and does not check this; you can change it later."}]);

  /* 2 · severity: Bell scale, PCFS, or both (Bell first, then PCFS per Bell level) */
  const bellW = (ill, go, n) => [head(n),
    {t:"head", l:"Bell scale", n:"How much can you do at the moment? · one answer"},
    {t:"big", l:bell.q},
    {t:"list", rows:bell.a.map(a=>[a,""]), go}];
  const pcfsW = (go, n) => [head(n),
    {t:"head", l:"PCFS", n:"Post-COVID-19 Functional Status · how much it affects your daily life · one answer"},
    {t:"big", l:pcfs.q},
    {t:"note", l:"Please indicate which one of the following statements applies to you most. Think of your average situation over the past week. Please tick only one box at a time; if two grades seem to fit, choose the one with the most limitations."},
    {t:"list", rows:pcfs.a.map((a,i)=>[`Grade ${i} · ${a}`,""]), go}];
  OB("onboarding/bell-me", "ME/CFS · Bell scale",
    "ME/CFS: one answer on the Bell scale sets the level (≥70 Full, 50–60 Full in portions, 30–40 Short, ≤20 Minimal). Each answer opens the next step of its level.",
    bellW("me", BELL_LV.map(lv=>`onboarding/dsq-${key("me", lv)}`), 2));
  OB("onboarding/pcfs-lc", "Long COVID · PCFS",
    "Long COVID: one PCFS grade sets the level (0–2 Full, 3 Short, 4 Minimal). The grade numbers in front are ours, the statements are the form's.",
    pcfsW(PCFS_LV.map(lv=>`onboarding/dsq-${key("lc", lv)}`), 2));
  OB("onboarding/bell-both", "Both · Bell scale",
    "Both: first the Bell scale, then the PCFS; the lower of the two levels applies.",
    bellW("both", BELL_LV.map(lv=>`onboarding/pcfs-both-${lv}`), 2));
  ["full","portions","short","min"].forEach(bl=>OB(`onboarding/pcfs-both-${bl}`, `Both · PCFS (Bell: ${L.LEVEL[bl]})`,
    `Both, after a Bell answer at level ${L.LEVEL[bl]}: the PCFS grade; the lower level of the two applies (Full > Full in portions > Short > Minimal).`,
    pcfsW(PCFS_LV.map(pl=>`onboarding/dsq-${key("both", lower(bl, pl))}`), 3), bl === "full" ? null : "onboarding/pcfs-both-full"));

  /* 3 · DSQ-PEM, 5 core symptoms on one screen (frequency and severity per symptom) */
  const sym = dsq.filter((_,i)=>i%2===0).map(d=>d.q);
  const scale = (l, a) => `<b>${l}:</b> ${a.map(s=>s.replace(" · "," ")).join(" · ")}`;
  const LEVELS = { me:["full","portions","short","min"], lc:["full","short","min"], both:["full","portions","short","min"] };
  const FIRST_DSQ = "onboarding/dsq-me-full";
  Object.entries(LEVELS).forEach(([ill, lvs])=>lvs.forEach(lv=>{
    const n = ill === "both" ? 4 : 3;
    const next = L.asks(lv) ? `onboarding/split-${key(ill, lv)}` : resId(ill, lv, L.variants(lv)[0]);
    OB(`onboarding/dsq-${key(ill, lv)}`, `DSQ-PEM · ${L.ILL[ill]} · ${L.LEVEL[lv]}`,
      "DSQ-PEM, the 5 core symptoms of crash after exertion (PEM), compact on one screen: how often and how much, 0–4 each. Comes back every 6 months. Wording from the reviewed questionnaire screens (checkins/qp-dsq-*).",
      [head(n),
       {t:"head", l:"DSQ-PEM", n:"Crash after exertion · 5 symptoms · every 6 months"},
       {t:"note", l:dsq[0].s + " " + dsq[1].s},
       {t:"note", l:scale("Frequency", dsq[0].a) + "<br>" + scale("Severity", dsq[1].a)},
       ...sym.map((s,i)=>({t:"nset", line:true, l:`${i+1} · ${s}`, rows:[{l:"Frequency", drop:"–"},{l:"Severity", drop:"–"}]})),
       {t:"btn", l:"Next", go:next}],
      `onboarding/dsq-${key(ill, lv)}` === FIRST_DSQ ? null : FIRST_DSQ);
  }));

  /* 4 · spread over several days? Asked at Full and Short only: Full in portions is always spread, Minimal always one day */
  const names = (ill, lv) => L.set(ill, lv).map(q=>q.name).join(" and ").replace(/ and (?=[^,]* and )/, ", ");
  Object.entries(LEVELS).forEach(([ill, lvs])=>lvs.filter(L.asks).forEach(lv=>{
    const dn = L.days(ill, lv, true).length, def = false, total = L.count(ill, lv);
    OB(`onboarding/split-${key(ill, lv)}`, `spread over days · ${L.ILL[ill]} · ${L.LEVEL[lv]}`,
      `Asked once (levels Full and Short); changeable later in the cockpit. Default: all on one day.`,
      [head(ill === "both" ? 5 : 4),
       {t:"head", l:"Spread long questionnaires over several days?", n:`Every 4 weeks: ${names(ill, lv)}, ${total} questions`},
       {t:"choice", items:[
          ["All on one day" + (def ? "" : " (suggested)"), `${total} questions in one go`],
          [`Over ${dn} days` + (def ? " (suggested)" : ""), lv === "short" ? "One questionnaire a day" : `About ${Math.round(total/dn)} questions a day, on ${dn} days in a row`]],
        go:[resId(ill, lv, false), resId(ill, lv, true)]},
       {t:"note", l:"You can change this any time under Check-ins › Questionnaires."}],
      key(ill, lv) === "me-full" ? null : "onboarding/split-me-full");
  }));

  /* 5 · result: level, questionnaires, questions, rhythm; Fill in now / Later */
  const BELLV = { full:"70 or more", portions:"50–60", short:"30–40", min:"20 or less" };
  const why = (ill, lv) => ill === "me" ? `From your Bell scale answer (${BELLV[lv]})`
    : ill === "lc" ? `From your PCFS grade (${({full:"0–2", short:"3", min:"4"})[lv]})` : "The lower of your Bell scale and PCFS levels";
  Object.entries(LEVELS).forEach(([ill, lvs])=>lvs.forEach(lv=>L.variants(lv).forEach(split=>{
    const ds = L.days(ill, lv, split), first = ds[0][0], id = resId(ill, lv, split);
    const dayRows = ds.length > 1 ? ds.map((d,i)=>({l:`Day ${i+1}`, sub:d.map(q=>q.scales ? `RAND-36 part ${q.p}: ${q.scales}` : q.name).join(" + "), v:`${d.reduce((a,q)=>a+q.n,0)} q`})) : [];
    OB(id, `result · ${L.ILL[ill]} · ${L.LEVEL[lv]} · ${L.splitLabel(ill, lv, split).toLowerCase()}`,
      `Result for ${L.ILL[ill]}, level ${L.LEVEL[lv]}, ${L.splitLabel(ill, lv, split).toLowerCase()}. The first questionnaire is the starting point (baseline): now, or later from the bell on Today.`,
      [{t:"shead", left:"‹", l:"Your questionnaires", right:"", goLeft:"back"},
       {t:"head", l:`Level: ${L.LEVEL[lv]}`, n:why(ill, lv)},
       {t:"nset", line:true, l:"Every 4 weeks", rows:[
         ...L.set(ill, lv).map(q=>({l:q.name, v:`${q.n} questions`})),
         {l:"Together", v:`${L.count(ill, lv)} questions`},
         ...(L.bellExtra(ill, lv) ? [{l:"Plus the Bell scale", sub:"Measures better when you are mostly in bed", v:"1 question"}] : [])]},
       {t:"nset", line:true, l:"Every 6 months", rows:[{l:"DSQ-PEM", sub:"Done today; next one Wed 12 May 2027", v:"10 answers"}]},
       {t:"nset", line:true, l:"How you fill them in", rows:[
         {l:L.splitLabel(ill, lv, split), sub:lv === "min" ? "Short enough for one day" : lv === "portions" ? "Part of your level; you can change it later" : "You can change this later", drop:ds.length > 1 ? `${ds.length} days` : "One day"},
         ...dayRows,
         {l:"Calendar", sub:"Which questionnaire is due when", go:`checkins/q-calendar-${sKey(ill, lv, split)}`}]},
       {t:"note", l:`Your first questionnaire is your starting point: ${first.name}, ${first.n} questions. Fill it in now, or later: it waits under the bell on Today.`},
       {t:"btn", l:"Fill in now", go:first.go},
       {t:"btn", l:"Later", light:true, go:`today/home-bell-${sKey(ill, lv, split)}`}],
      id === "onboarding/result-me-full-one" ? null : "onboarding/result-me-full-one");
  })));
})();
