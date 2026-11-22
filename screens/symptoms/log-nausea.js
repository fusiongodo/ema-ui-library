/* Symptom framework: one symptom logged now, a half sheet with one slider. The emblem heads it (Studio only, `emblem`). */
SCREENS.push({ id:"checkins/log-nausea", area:"Check-ins", status:"idea", title:"Log a symptom · Nausea",
  sheet:"half",
  w:[
    {t:"shead", left:"", l:"Nausea", right:"×", goRight:"close"},
    {t:"emblem", id:"nausea", s:"m"},
    {t:"slider", l:"Right now", v:6, min:0, max:10, lo:"0", hi:"10", better:"low"},
    {t:"toggle", l:"Also ask in my check-in", on:false},
    {t:"btn", l:"Save", go:"close"},
  ]});
