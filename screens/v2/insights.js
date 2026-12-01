/* Concept v2 · Insights (decisions 2, 3, 8, 9): only finished results. Patterns and evaluations, the score from the game of
   the day, the check-in and questionnaire history, trial results. Questions about the data go to the mic (chat); no Ask
   field here. "You vs. others" only in the chat. */
const V2_INS_GAME = (() => { const g = baseById("play/results").w.find(x=>x.t==="grid2").items[0];
  return {...g, join:false, series:g.series.slice(-14), go:"play/results"}; })();
const V2_SCORES = baseById("today/home").w.find(x=>x.t==="fold" && x.spark);
V2({ id:"insights/home", area:"Insights", status:"idea", title:"Vorschlag · Insights, only results",
  tabs:"idea", tab:"Insights",
  why:"Proposal: Insights shows only what is finished: patterns and evaluations, the score of the game of the day, your check-in and questionnaire history, trial results. Asking about your data happens in the chat (the mic). No hint line and no count under the heading (Alex, 28 Nov 2026: visible from the main page anyway).",
  concept:[
    "<b>Results only</b> (decision 2): nothing to fill in, no question field.",
    "<b>Score from the game</b> (decision 9): the game of the day is the score source; its result stands here against your usual.",
    "<b>History</b> (decision 3): past check-ins and questionnaire results live here (v2/insights-history).",
    "<b>No comparison with others</b> (decision 8): that answer only comes in the chat.",
    "<b>Trials</b> stay at the bottom as before (Alex, 27 Nov 2026): heading with + Add, the start tile and the guide line; a protocol can start one too.",
  ],
  w:[
    {t:"head", l:"Insights"},
    INSIGHTS_PATTERNS_SEC,
    ...INSIGHTS_PATTERNS,
    {t:"sec", l:"Game of the day", r:"your score"},
    V2_INS_GAME,
    {t:"sec", l:"Check-ins & questionnaires", act:"History ›", go:"v2/insights-history"},
    {t:"fold", l:V2_SCORES.l, m:V2_SCORES.m, spark:V2_SCORES.spark},
    {t:"list", rows:[["RAND-36","3 Oct","","Energy 20 · Physical functioning 35"]], go:"v2/insights-history"},
    INSIGHTS_TRIALS_SEC,
    INSIGHTS_TRIALS,
    INSIGHTS_GUIDE,
  ]});
V2({ id:"v2/insights-history", area:"Insights", status:"idea", title:"Vorschlag · Insights, check-in history",
  tabs:"idea", tab:"Insights",
  why:"Proposal: the history of what you logged. Scores over 8 weeks, past check-ins, questionnaire results. Opened from 'History' on Insights.",
  concept:[
    "<b>History lives in Insights</b> (decision 3), not on Today and not on its own tab.",
  ],
  w:[
    {t:"shead", left:"‹", l:"", right:"", goLeft:"back"},
    {t:"big", l:"History", n:"Check-ins and questionnaires"},
    {t:"sec", l:"Scores"},
    {t:"linemarks", from:"2026-09-14", n:"last 8 weeks",
      series:baseById("protocols/item-naltrexon").w.find(x=>x.t==="linemarks").series, marks:[]},
    {t:"sec", l:"Check-ins"},
    {t:"list", rows:[
      ["Today · 08:10","Morning","","Fatigue 6 · Pain 3 · Brain fog 4"],
      ["Mon 2 Nov · 19:40","Evening","","Fatigue 7 · Pain 3 · Brain fog 5"],
      ["Mon 2 Nov · 13:05","Noon","","Fatigue 6 · Pain 2 · Brain fog 4"],
      ["Mon 2 Nov · 08:30","Morning","","Fatigue 6 · Pain 3 · Brain fog 4"]]},
    {t:"sec", l:"Questionnaires"},
    {t:"list", rows:[
      ["RAND-36","3 Oct","","Energy 20 · Physical functioning 35"],
      ["DSQ-PEM","12 Sep","","5 core symptoms · PEM likely"]]},
  ]});
