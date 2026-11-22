/* Symptom framework (approved sketch, 22 Nov): one picker for every symptom, sorted by body area, search on top.
   SYMPTOM_GROUPS is shared with checkins/add-pick (same picker, tick mode). Studio shows each symptom's emblem as a
   small tile (lib/cozy.js, SYM_LISTS). Only Nausea links on in the prototype. */
const SYMPTOM_GROUPS = [
  ["Head & thinking", ["Memory problems", "Confusion", "Dizziness"]],
  ["Eyes, nose, throat", ["Dry eyes", "Runny nose", "Sore throat", "Cough"]],
  ["Heart & circulation", ["Palpitations", "Hot flash", "Fever"]],
  ["Belly", ["Heartburn", "Bloating", "Diarrhea"]],
  ["Muscles & joints", ["Joint pain", "Muscle cramp", "Lower back pain"]],
  ["Whole body", ["Fatigue / energy", "Pain", "Thirst", "Crash"]],
];
SCREENS.push({ id:"checkins/log-pick", area:"Check-ins", status:"idea", title:"Log a symptom · pick",
  sheet:true,
  why:"One picker for every symptom, sorted by where you feel it. Tap once, no ticking.",
  concept:[
    "<b>Same picker as 'Add a symptom'</b> in the check-in settings, only the mode differs (tap one vs. tick several).",
    "<b>Sorted by body area</b>, search on top; the questionnaire areas stay in the background.",
  ],
  w:[
    {t:"shead", left:"", l:"Log a symptom", right:"×", goRight:"close"},
    {t:"field", v:"Search or add your own"},
    {t:"sec", l:"Recent"},
    {t:"list", rows:[["Brain fog",""],["Nausea","›"]], go:[null, "checkins/log-nausea"]},
    ...SYMPTOM_GROUPS.flatMap(([g, names])=>[{t:"sec", l:g}, {t:"list", rows:names.map(n=>[n,""])}]),
  ]});
