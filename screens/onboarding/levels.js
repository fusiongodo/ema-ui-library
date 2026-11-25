/* Questionnaire levels by energy (mecfs-outcome-measures/app-model/ENTSCHEIDUNGEN.md, "Stufen nach Energie" and
   "Onboarding und dauerhaftes Logging", 25 Nov 2026). One source for the onboarding results, the Today bell, the calendar
   and the cockpit, so they always name the same questionnaire on the same date.
   ME/CFS by Bell scale: ≥70 Full · 50–60 Full in portions · 30–40 Short · ≤20 Minimal.
   Long COVID by PCFS grade: 0–2 Full · 3 Short · 4 Minimal. Both: Bell and PCFS, the lower level applies, the questionnaires
   of both at that level once each (RAND-36 or its subscale once, EQ-5D-5L once).
   Portions (review 25 Nov 2026: 1–2 subscales a day): RAND-36 in 4 parts by subscale, each its own sequence
   (screens/questionnaires/rand-parts.js): 1 Physical functioning + Pain (3–12, 21–22) · 2 Role physical + Role emotional
   (13–19) + CFQ-11 · 3 Energy/fatigue + Emotional well-being (23–31) · 4 General health + Social functioning + health
   change (1, 2, 20, 32, 33–36) + EQ-5D-5L. Full in portions is always spread; Minimal is always one day; Full and Short ask.
   Dummy dates: today = Wed 25 Nov 2026 (onboarding + DSQ-PEM done today), every 4 weeks, DSQ-PEM again Wed 12 May 2027
   (as in screens/questionnaires/plan-instruments.js). */
(()=>{
  const I = {
    rand: {k:"rand",  name:"RAND-36", n:36, go:"checkins/qp-rand-1"},
    pf:   {k:"pf",    name:"RAND-36 · Physical functioning", n:10, go:"checkins/qp-pf-1"},
    cfq:  {k:"cfq",   name:"CFQ-11", n:11, go:"checkins/qp-cfq-1"},
    eq5d: {k:"eq5d",  name:"EQ-5D-5L", n:6, go:"checkins/qp-eq5d-1"},
  };
  const rg = (a, b) => Array.from({length:b-a+1}, (_,i)=>a+i);
  const PARTS = [   // RAND-36 in portions by subscale (item numbers of the form)
    {scales:"Physical functioning, Pain", items:[...rg(3,12), 21, 22]},
    {scales:"Role limitations (physical, emotional)", items:rg(13,19)},
    {scales:"Energy/fatigue, Emotional well-being", items:rg(23,31)},
    {scales:"General health, Social functioning, Health change", items:[1, 2, 20, 32, ...rg(33,36)]},
  ].map((p,i)=>({...p, k:`rand${i+1}`, p:i+1, name:`RAND-36 · part ${i+1} of 4`, n:p.items.length, go:`checkins/qp-r${i+1}-1`}));
  const ILL = { me:"ME/CFS", lc:"Long COVID", both:"ME/CFS and Long COVID" };
  const LEVEL = { full:"Full", portions:"Full in portions", short:"Short", min:"Minimal" };
  const RANK = { full:0, portions:1, short:2, min:3 };
  const SETS = {
    me:   { full:["rand","cfq"], portions:["rand","cfq"], short:["pf","cfq"], min:["pf"] },
    lc:   { full:["rand","eq5d"], short:["pf","eq5d"], min:["eq5d"] },
    both: { full:["rand","cfq","eq5d"], portions:["rand","cfq","eq5d"], short:["pf","cfq","eq5d"], min:["pf","eq5d"] },
  };
  const set = (ill, lv) => SETS[ill][lv].map(k=>I[k]);
  const count = (ill, lv) => set(ill, lv).reduce((a,q)=>a+q.n, 0);
  const bellExtra = (ill, lv) => lv === "min" && ill !== "lc";   // Minimal with ME/CFS: the Bell scale on top (1 question)
  const asks = lv => lv === "full" || lv === "short";                                   // the split question is asked
  const variants = lv => lv === "portions" ? [true] : lv === "min" ? [false] : [false, true];   // split = over several days
  const canSplit = lv => lv !== "min";
  /* the days of one round: [[instrument, …], …]; split = spread over several days */
  function days(ill, lv, split){
    const s = SETS[ill][lv];
    if(lv === "portions") split = true;
    if(!split || !canSplit(lv)) return [s.map(k=>I[k])];
    if(s.includes("rand")) return PARTS.map((p,i)=>[p, ...(i===1 && s.includes("cfq") ? [I.cfq] : []), ...(i===3 && s.includes("eq5d") ? [I.eq5d] : [])]);
    return s.map(k=>[I[k]]);   // Short: one questionnaire a day
  }
  const splitLabel = (ill, lv, split) => { const d = days(ill, lv, split).length; return d === 1 ? "All on one day" : `Over ${d} days`; };

  /* dates */
  const DAYMS = 864e5, T0 = Date.UTC(2026,10,25);
  const WD = ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"], MO = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
  const MONTH = ["January","February","March","April","May","June","July","August","September","October","November","December"];
  const at = n => new Date(T0 + n*DAYMS);
  const iso = d => d.toISOString().slice(0,10);
  const lab = (d, yr) => `${WD[d.getUTCDay()]} ${d.getUTCDate()} ${MO[d.getUTCMonth()]}${yr ? " " + d.getUTCFullYear() : ""}`;
  const CYCLES = 7, DSQ_DAY = 6*28;   // rounds on day 0, 28, … 168 (Wed 12 May 2027); DSQ-PEM on day 168
  const BELL = {k:"bell", name:"Bell scale", n:1, go:"checkins/qp-bell-1"};
  const DSQ = {k:"dsq", name:"DSQ-PEM", n:10, sub:"5 symptoms × how often and how much", go:"checkins/qp-dsq-1"};
  /* every questionnaire day from today until the DSQ-PEM: [{n (day index), date, items:[…], part, of}] */
  function schedule(ill, lv, split){
    const ds = days(ill, lv, split), out = [];
    for(let c=0; c<CYCLES; c++) ds.forEach((items,i)=>{
      const n = c*28 + i, extra = (n === DSQ_DAY ? [DSQ] : []).concat(bellExtra(ill, lv) && i === 0 ? [BELL] : []);
      out.push({n, c, date:at(n), items:[...items, ...extra], day:i+1, of:ds.length});
    });
    return out;
  }
  window.QLEVEL = { I, PARTS, ILL, LEVEL, RANK, set, count, bellExtra, canSplit, asks, variants, days, splitLabel, schedule, BELL, at, iso, lab, MONTH, DSQ, DSQ_DATE:at(DSQ_DAY), T0, DAYMS,
    SAMPLE:{ill:"me", lv:"short", split:true} };   // the sample person of the cockpit (ME/CFS, Bell 40, one questionnaire a day)
})();
