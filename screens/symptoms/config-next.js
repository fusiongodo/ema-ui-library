/* Symptom framework: Customize reached from the ⚙︎ on checkins/overview-next. checkins/config stays the current app.
   CHECKIN_CONFIG builds it and its later state checkins/config-added (two symptoms added). */
const CHECKIN_CONFIG = (scores, note) => [
  {t:"shead", left:"‹", l:"Customize", right:"Done", goLeft:"back", goRight:"close"},
  {t:"sec", l:"Scores"},
  {t:"list", rows:[...scores.map(n=>[n,"≡"]), ["+ Add symptom","","acc"]], go:[...scores.map(()=>null), "checkins/add-pick"]},
  {t:"note", l:note},
  {t:"sec", l:"Schedule"},
  {t:"stepper", l:"Check-ins a day", v:"2"},
  {t:"pills", items:["Fixed times","Random in windows"], on:["Random in windows"]},
];
const CHECKIN_SCORES = ["Fatigue / energy","Overall wellbeing","Pain","Thirst","Brain fog"];
SCREENS.push({ id:"checkins/config-next", area:"Check-ins", status:"idea", title:"Check-in · customize",
  sheet:true,
  w: CHECKIN_CONFIG(CHECKIN_SCORES, "5 of 5 recommended. More is possible but costs energy.") });
