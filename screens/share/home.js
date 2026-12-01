/* Share tab (Alex, 25 Nov 2026): replaces the Check-ins tab. GOALS: the person can share their data with our GDPR-compliant
   server; global statistics live on the website, not in the app. Area Share, its own colour (calm blue, lib/chat.css). */
SCREENS.push({ id:"share/home", area:"Share", status:"idea", title:"Share · your contribution",
  tabs:"idea", tab:"Sharing",
  why:"What the person gives back to research, at a glance. On top the one tinted tile: whether and how they share (a tap opens the sharing settings). Below, their contribution as a plain sum, and a quiet way out to the global statistics on the website.",
  concept:[
    "<b>Sharing is a state, not a task:</b> the tinted tile says it is on, how (anonymous, GDPR-compliant) and that it can be changed at any time.",
    "<b>Your contribution</b> counts what went to the server: check-ins, questionnaires, games. It makes the effort visible (GOALS: volume).",
    "<b>Global statistics live on the website</b> (GOALS), anonymised, only for groups above a minimum size; the app links out.",
    "<b>Data sources:</b> Apple Health, with its two switches (share/apple-health).",
  ],
  w:[
    {t:"head", l:"Sharing"},
    {t:"tile", tone:"share", cta:true, h:96, l:"You're sharing your data", n:"anonymous · GDPR-compliant · change anytime", go:"share/settings"},
    {t:"sec", l:"Your contribution"},
    {t:"stats", items:[["412","check-ins"],["18","questionnaires"],["36","games"]]},
    {t:"note", l:"Since 3 Sep. Every entry goes into ME/CFS research, without your name."},
    {t:"sec", l:"Data sources"},
    {t:"list", rows:[["Apple Health","›"]], go:"share/apple-health"},
    {t:"sec", l:"Global statistics"},
    {t:"list", rows:[["On our website, anonymised","↗"]], go:"share/global"},
  ]});

/* Sharing settings: a sheet over the Share tab (PRINCIPLES 4). Settings has no sharing screen, so it lives here. */
SCREENS.push({ id:"share/settings", area:"Share", status:"idea", title:"Share · sharing settings",
  sheet:true,
  why:"Who sees the data and which kinds. Three levels, from nothing to research and the global statistics; each kind of data can be left out on its own.",
  concept:[
    "<b>Scope:</b> Not sharing (everything stays on the phone) · Research only · Also in the global statistics (anonymous, only for groups above a minimum size).",
    "<b>Per kind of data:</b> check-ins, questionnaires, protocols; each a toggle. Apple Health is a data source with its own page (share/apple-health).",
  ],
  w:[
    {t:"shead", left:"", l:"Sharing", right:"×", goRight:"close"},
    {t:"nset", line:true, l:"Who can use your data", rows:[
      {l:"Not sharing", sub:"Everything stays on this phone", pick:true},
      {l:"Research only", sub:"Anonymous, for ME/CFS studies", pick:true},
      {l:"Also in global statistics", sub:"Anonymous, only in groups of at least 50 people", pick:true, on:true}]},
    {t:"nset", line:true, l:"What you share", rows:[
      {l:"Check-ins", sub:"Your scores, with time of day", on:true},
      {l:"Questionnaires", sub:"Answers and totals", on:true},
      {l:"Protocols", sub:"What you take, and the changes", on:true}]},
    {t:"nset", line:true, l:"Data sources", rows:[
      {l:"Apple Health", sub:"Steps, heart rate, HRV, sleep", go:"share/apple-health"}]},
    {t:"note", l:"GDPR: you can download or delete your shared data at any time."},
  ]});

/* Global statistics: a placeholder for the website page (GOALS: they live on the website, not in the app). */
SCREENS.push({ id:"share/global", area:"Share", status:"idea", title:"Share · global statistics (website)",
  sheet:true,
  why:"Placeholder for the website: what everyone's shared data shows, anonymised, only for groups above a minimum size. Not part of the app itself.",
  w:[
    {t:"shead", left:"", l:"Global statistics", n:"On our website", right:"×", goRight:"close"},
    {t:"list", rows:[
      ["Naltrexon","−11 %","","Fatigue after 8 weeks · n = 1,240"],
      ["Pacing with a heart-rate limit","−23 %","","Crashes (PEM) per month · n = 860"],
      ["Magnesium","±0 %","","Fatigue after 8 weeks · n = 2,310"]]},
    {t:"note", l:"Only groups of 50 or more people are shown. No single person can be found."},
  ]});

/* Apple Health as a data source (product owner, 26 Nov 2026): two switches. Use & share = read and use it (patterns, trials)
   and send it to the research server when sharing is on (share/settings). Show it in the app = the "Apple Health" section on
   Insights (insights/home-health-on); off for people who already look at it in Apple Health, the data is still used and
   shared. Opened from Sharing (share/home) and from the sharing settings; a sheet (PRINCIPLES 4). The second switch flips
   between this page and share/apple-health-hidden in place (of). */
SCREENS.push({ id:"share/apple-health", area:"Share", status:"idea", title:"Share · Apple Health",
  sheet:true, of:"share/apple-health",   // own family (as trials/helper): flipping back replaces in place, Back lands below
  why:"Apple Health as a data source: whether the app uses and shares it, and whether it also shows it. Two switches, both on by default.",
  concept:[
    "<b>Use & share:</b> steps, heart rate, heart rate variability (HRV) and sleep are read and used for patterns and trials; they go to the research server only while sharing is on.",
    "<b>Show it in the app:</b> the 'Apple Health' section on Insights. Off for people who already look at it in Apple Health; the data is still used and shared.",
  ],
  w:[
    {t:"shead", left:"‹", l:"Apple Health", right:"", goLeft:"back"},
    {t:"toggle", l:"Use & share my Apple Health data", on:true},
    {t:"note", l:"Reads steps, heart rate, HRV and sleep. Goes to the research server only if sharing is on."},
    {t:"toggle", l:"Show it in the app", on:true, go:"share/apple-health-hidden"},
    {t:"note", l:"Off if you already look at it in Apple Health. It is still used and shared."},
  ]});
SCREENS.push({ id:"share/apple-health-hidden", area:"Share", status:"idea", title:"Share · Apple Health (not shown)",
  sheet:true, of:"share/apple-health",
  why:"'Show it in the app' switched off: Insights no longer shows the Apple Health section. The data is still read, used and shared.",
  concept: byId("share/apple-health").concept,
  w: byId("share/apple-health").w.map(x => x.go === "share/apple-health-hidden" ? {...x, on:false, go:"share/apple-health"} : x),
  });
