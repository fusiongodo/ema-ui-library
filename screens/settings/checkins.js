SCREENS.push({ id:"settings/checkins", area:"Settings", status:"idea", title:"Settings · Check-in notifications",
  tabs:"idea", tab:"Today",
  why:"Check-ins come at random times within your day (that is what makes them EMA). Here you choose how they reach you: as a notification, or only waiting inside the app until you open it.",
  w:[
    {t:"shead", left:"‹", l:"Check-ins", right:"", goLeft:"back"},
    {t:"nset", l:"When", rows:[
      {l:"Random times", sub:"5 a day, between 9:00 and 21:00", pick:true, on:true},
      {l:"Fixed times", sub:"9:00 · 13:00 · 17:00 · 21:00", pick:true}]},
    {t:"nset", l:"How they reach you", rows:[
      {l:"Notification", sub:"On the lock screen, with a sound", pick:true},
      {l:"Only in the app", sub:"No notification; open check-ins wait on Today", pick:true, on:true}]},
    {t:"nset", l:"Quiet", rows:[
      {l:"Not before", v:"9:00"},
      {l:"Not after", v:"21:00"}]},
  ]});
