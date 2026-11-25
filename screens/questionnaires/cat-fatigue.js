/* Questionnaires: the questionnaires of one area (Fatigue), headed by the area's emblem (Studio only, `emblem`).
   Stacked over checkins/q-area. */
SCREENS.push({ id:"checkins/q-cat-fatigue", area:"Check-ins", status:"idea", title:"Earlier: Questionnaires · Fatigue",
  sheet:true,
  why:"The area's emblem heads its questionnaires; the recommended one, comparable with studies, on top.",
  concept:[
    "<b>Source:</b> recommended questionnaire from the app model (decisions/0004); CFQ-11 and FSS are among the most used fatigue questionnaires in the study ranking.",
    "<b>Open:</b> the app model plans one questionnaire per area; the others are shown but not yet offered.",
  ],
  w:[
    {t:"shead", left:"‹", l:"", right:"×", goLeft:"back", goRight:"close"},
    {t:"emblem", id:"fatigue"},
    {t:"big", l:"Fatigue"},
    {t:"note", l:"Questionnaires used in studies"},
    {t:"sec", l:"Recommended"},
    {t:"list", rows:[["RAND-36 Vitality","›","","4 questions · comparable with studies"]], go:"checkins/q-freq"},
    {t:"sec", l:"Also used in studies"},
    {t:"list", rows:[["Chalder Fatigue Scale (CFQ-11)","","","11 questions · not in app yet"],["Fatigue Severity Scale (FSS)","","","9 questions · not in app yet"]]},
  ]});
