SCREENS.push({ id:"settings/reminders", area:"Settings", status:"idea", title:"Settings · Protocol reminders",
  tabs:"idea", tab:"Today",
  why:"One row per protocol: on or off, and its time as a chip (tap = change it). The same switch sits on the protocol itself; this is the list of all of them. As-needed protocols have no time, so no reminder.",
  w:[
    {t:"shead", left:"‹", l:"Protocol reminders", right:"", goLeft:"back"},
    {t:"nset", l:"Daily", n:"A reminder comes at the time of the dose.", rows:[
      {l:"Naltrexon", sub:"3 times a day", time:"8:00 · 13:00 · 20:00", tgo:"settings/reminder-time", on:true},
      {l:"Morning supplements", sub:"Morning", time:"8:00", on:true},
      {l:"MOTS-C", sub:"Morning · day 5 of 14", time:"8:30", on:true},
      {l:"Taurine", sub:"Noon", time:"13:00", on:false},
      {l:"Magnesium", sub:"Evening", time:"21:00", on:true}]},
    {t:"nset", l:"Weekly", rows:[
      {l:"Semaglutide", sub:"Mondays · evening", time:"19:00", on:true}]},
    {t:"nset", l:"As needed", n:"No fixed time, so no reminder.", rows:[
      {l:"Epitalon", v:"—"}, {l:"Selank", v:"—"}, {l:"Rapamycin", v:"—"}]},
  ]});
SCREENS.push({ id:"settings/reminder-time", area:"Settings", status:"idea", title:"Settings · Reminder time (Naltrexon)",
  sheet:"half", fit:true, over:"settings/reminders",
  why:"Tap on a time chip: a small sheet with the iOS time wheel (Alex, 24 Nov 2026: a vertical carousel, not + / −). One dose at a time: the pills pick Morning, Noon or Evening, the wheel turns to its time. Done saves.",
  w:[
    {t:"shead", left:"", l:"Naltrexon", n:"Reminder times", right:"Done", goRight:"back"},
    {t:"pills", items:["Morning","Noon","Evening"], on:["Morning"]},
    {t:"wheel", sep:":", cols:[
      {items:Array.from({length:24}, (_,h)=>String(h)), on:8},
      {items:Array.from({length:12}, (_,m)=>String(m*5).padStart(2,"0")), on:0}],
      per:[[8,0],[13,0],[20,0]]},
  ]});
