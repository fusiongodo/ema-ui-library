/* Symptom framework: Customize after "Add 2 symptoms" (a later state of checkins/config-next). */
SCREENS.push({ id:"checkins/config-added", of:"checkins/config-next", area:"Check-ins", status:"idea", title:"Check-in · customize · 2 added",
  sheet:true,
  w: CHECKIN_CONFIG([...CHECKIN_SCORES, "Dizziness", "Sore throat"], "7 symptoms. 5 are recommended; more costs energy.") });
