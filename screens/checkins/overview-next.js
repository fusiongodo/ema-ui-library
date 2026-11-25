/* Check-ins tab as a hub (Alex, 25 Nov 2026, draft C chosen): no switch at the top, the tab bar is enough. Check-in now on top
   (as on Today), then two equal cards: Check-ins (green, no picture) opens Customize, Questionnaires opens the cockpit
   (screens/questionnaires/cockpit-drafts.js). Trends as before. The earlier tab is checkins/overview-next-earlier. */
const CI_HUB_W = [
    {t:"head", l:"Check-ins", n:"Short ones every day, longer ones every few weeks"},
    {t:"tile", tone:"lilac", cta:true, h:84, l:"Check-in now", n:"Fatigue · Wellbeing · Pain · Thirst · Brain\u00a0fog", go:"checkins/entry"},
    {t:"grid2", items:[
      {t:"tile", tone:"lilac", plain:true, h:120, l:"Check-ins", n:"2 of 5 today\nNext 14:20", go:"checkins/config-next"},
      {t:"tile", tone:"white", h:120, l:"Questionnaires", n:"RAND-36 today\n10 questions", go:"checkins/q-cockpit"}]},
    {t:"list", rows:[["+ Log a symptom now","›"]], go:"checkins/log-pick"},
    {t:"sec", l:"Trends"},
    {t:"grid2", items:[
      {t:"trend", l:"Fatigue / energy"},{t:"trend", l:"Overall wellbeing"},
      {t:"trend", l:"Pain"},{t:"trend", l:"Thirst"},{t:"trend", l:"Brain fog"}]},
    {t:"note", l:"good ━━━━ bad"},
    {t:"list", rows:[["Benchmarks · 1 per day","›"]], go:"checkins/games"},
  ];
SCREENS.push({ id:"checkins/overview-next", area:"Check-ins", status:"idea", title:"Check-ins · hub",
  tabs:"idea", tab:"Check-ins", sub:"2 of 5 check-ins today", cnow:true,   // cnow: the Wire colour select in the info column (lib/play.js)
  why:"The Check-ins tab as a hub: Check in now on top, then two equal cards, Check-ins (several a day) and Questionnaires (every few weeks); a tap on a card opens its own page to manage it. Trends and benchmarks below, as before.",
  w:CI_HUB_W });

/* the earlier tab (until 25 Nov 2026), kept in the Library */
SCREENS.push({ id:"checkins/overview-next-earlier", area:"Check-ins", status:"idea", title:"Earlier: Check-ins · next + trends", of:"checkins/overview-next",
  tabs:"idea", tab:"Check-ins", sub:"2 of 5 check-ins today",
  why:"The current tab kept as is (trends unchanged), plus a calm 'next' tile with the one action. Configuration moves behind ⚙︎, benchmarks to one quiet row.",
  w:[
    {t:"head", l:"Check-ins", r:"⚙︎", go:"checkins/config-next"},
    {t:"tile", tone:"white", l:"Next: 14:20", act:"Check in now", go:"checkins/entry"},
    {t:"list", rows:[["+ Log a symptom now","›"]], go:"checkins/log-pick"},
    {t:"sec", l:"Trends"},
    {t:"grid2", items:[
      {t:"trend", l:"Fatigue / energy"},{t:"trend", l:"Overall wellbeing"},
      {t:"trend", l:"Pain"},{t:"trend", l:"Thirst"},{t:"trend", l:"Brain fog"}]},
    {t:"note", l:"good ━━━━ bad"},
    {t:"list", rows:[["Benchmarks · 1 per day","›"]], go:"checkins/games"},
    {t:"tile", tone:"white", l:"Questionnaires", n:"Longer questions, now and then", r:"›", go:"checkins/q-plan"},
  ]});
