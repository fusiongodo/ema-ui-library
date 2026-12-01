/* Apple Health (idea). Every value is shown against the person's own usual (the middle half of the last four weeks), never
   against a goal; only a deviation gets a mark; not worn = no data, never zero. One model over all data: a pattern lists
   what was different in the check-ins and in the tracker data side by side. Today is the reception: at most one quiet line.
   Demo date Tue 3 Nov 2026, afternoon (as on today/home). Steps today so far 950; usual 300 to 500 a day.
   Shared by the Apple Health screens (screens/health/*):
   · HEALTH_TABTO: after connecting, the tabs lead to the states with Apple Health.
   · HEALTH_STEPS: 28 days of steps, 7 Oct … today 3 Nov (index 0 = 7 Oct). No data on 27 Oct (watch not worn).
     Above the usual: 9, 18, 24, 30 Oct (the days of the pattern in insights/pattern-exertion inside these four weeks)
     and today. */
const HEALTH_TABTO = {"Check-ins":"checkins/overview-health", Today:"today/home-health", Insights:"insights/home-health-on"};
const HEALTH_STEPS = [430,470,730,270,300,420,460,470,440,440,470,690,290,240,390,430,490,760,320,270,null,420,460,670,300,340,440,950];
/* HEALTH_USUAL: the four measures as `usual` tiles, the same numbers wherever they are drawn (checkins/overview-health and the
   "Apple Health" section of insights/home-health-on). Sleep in minutes; resting heart rate and HRV slightly up / down on the
   two days after 9, 18, 24, 30 Oct (see checkins/overview-health). */
const HEALTH_USUAL = [
  {t:"usual", l:"Steps", v:"950", sub:"today so far", word:"higher than your usual", mark:true, band:[300,500], go:"health/steps", series:HEALTH_STEPS},
  {t:"usual", l:"Sleep", v:"7 h 10", sub:"last night", word:"as usual", band:[410,460],
    series:[436,421,398,404,447,452,428,415,433,441,458,432,397,388,426,449,437,402,419,455,434,412,446,393,410,438,429,430]},
  {t:"usual", l:"Resting heart rate", v:"61", sub:"bpm", word:"as usual", band:[58,63],
    series:[60,61,60,64,65,61,60,59,61,60,62,61,65,64,60,59,61,62,66,64,60,61,59,60,65,63,61,61]},
  {t:"usual", l:"Heart rate variability", v:"41", sub:"ms", word:"as usual", band:[38,46],
    series:[43,42,44,36,34,41,44,45,42,42,43,42,35,37,44,46,42,41,33,36,42,43,45,42,36,38,44,41]}];
