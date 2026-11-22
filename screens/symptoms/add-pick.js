/* Symptom framework: the same picker as checkins/log-pick (SYMPTOM_GROUPS), in tick mode. Already in the check-in is marked. */
const ADD_TICKED = ["Dizziness", "Sore throat"];
const IN_CHECKIN = ["Fatigue / energy", "Pain", "Thirst"];   // already scores of the check-in (Brain fog too, first row)
SCREENS.push({ id:"checkins/add-pick", area:"Check-ins", status:"idea", title:"Add a symptom · pick",
  sheet:true,
  w:[
    {t:"shead", left:"‹", l:"Add a symptom", right:"", goLeft:"back"},
    {t:"field", v:"Search or add your own"},
    ...SYMPTOM_GROUPS.flatMap(([g, names], k)=>[{t:"sec", l:g},
      {t:"list", rows:[...(k ? [] : [["Brain fog","In check-in ✓"]]), ...names.map(n=>[n, IN_CHECKIN.includes(n) ? "In check-in ✓" : ADD_TICKED.includes(n) ? "●" : "○"])]}]),
    {t:"note", l:"7 symptoms · 5 are recommended"},
    {t:"btn", l:"Add 2 symptoms", go:"checkins/config-added"},
  ]});
