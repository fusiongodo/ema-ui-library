SCREENS.push({ id:"settings/reminders-earlier", area:"Settings", status:"idea", title:"Protocol reminders · earlier version (blocks)", of:"settings/reminders",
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
SCREENS.push({ id:"settings/reminder-time", area:"Settings", status:"idea", title:"Settings · Reminder time",
  sheet:"half", fit:true, over:"settings/reminders",
  why:"Tap on a time chip: a small sheet with the iOS time wheel (Alex, 24 Nov 2026: a vertical carousel, not + / −). One time of day at a time (settings/reminders bundles reminders by time of day): the pills pick Morning, Noon or Evening, the wheel turns to its time. Done saves.",
  w:[
    {t:"shead", left:"", l:"Reminder time", n:"Morning, noon or evening", right:"Done", goRight:"back"},
    {t:"pills", items:["Morning","Noon","Evening"], on:["Morning"]},
    {t:"wheel", sep:":", cols:[
      {items:Array.from({length:24}, (_,h)=>String(h)), on:8},
      {items:Array.from({length:12}, (_,m)=>String(m*5).padStart(2,"0")), on:0}],
      per:[[8,0],[13,0],[20,0]]},
  ]});

/* Drafts in the line style of settings/home (Alex, 25 Nov 2026: "Erinnerungen? zeig mal Entwürfe"). Same sample protocols. */
const REM_SUB = "settings/reminder-time";
SCREENS.push({ id:"settings/reminders-a", area:"Settings", status:"idea", title:"Protocol reminders · draft A (list)", of:"settings/reminders",
  tabs:"idea", tab:"Today",
  why:"Draft A: the current page in the new settings style. One row per protocol: name, its rhythm in grey, the time as a small select pill, a switch. Off rows grey their time.",
  w:[
    {t:"shead", left:"‹", l:"", right:"", goLeft:"back"},
    {t:"head", l:"Protocol reminders", n:"A reminder comes at the time of each dose"},
    {t:"nset", line:true, l:"Daily", rows:[
      {l:"Naltrexon", sub:"3 times a day", time:"8:00 · 13:00 · 20:00", tgo:REM_SUB, on:true},
      {l:"Morning supplements", sub:"Every morning", time:"8:00", tgo:REM_SUB, on:true},
      {l:"MOTS-C", sub:"Day 5 of 14", time:"8:30", tgo:REM_SUB, on:true},
      {l:"Taurine", sub:"Every noon", time:"13:00", tgo:REM_SUB, on:false},
      {l:"Magnesium", sub:"Every evening", time:"21:00", tgo:REM_SUB, on:true}]},
    {t:"nset", line:true, l:"Weekly", rows:[
      {l:"Semaglutide", sub:"Mondays", time:"19:00", tgo:REM_SUB, on:true}]},
    {t:"nset", line:true, l:"As needed", n:"No fixed time, so no reminder: Epitalon, Selank, Rapamycin"},
  ]});
SCREENS.push({ id:"settings/reminders", area:"Settings", status:"idea", title:"Settings · Protocol reminders",
  tabs:"idea", tab:"Today",
  why:"Chosen by Alex on 25 Nov 2026 (draft B of three; A and C stay in the Library): reminders bundled by time of day. One reminder per slot (\"Morning · 3 protocols\") instead of one per protocol, so fewer pings; the slot has one time, each protocol only says whether it joins.",
  w:[
    {t:"shead", left:"‹", l:"", right:"", goLeft:"back"},
    {t:"head", l:"Protocol reminders", n:"One reminder per time of day, for everything due then"},
    {t:"nset", line:true, l:"Morning", rows:[
      {l:"Reminder", sub:"3 protocols", drop:"8:00", go:REM_SUB},
      {l:"Naltrexon", on:true}, {l:"Morning supplements", on:true}, {l:"MOTS-C", sub:"Day 5 of 14", on:true}]},
    {t:"nset", line:true, l:"Noon", rows:[
      {l:"Reminder", sub:"1 protocol", drop:"13:00", go:REM_SUB},
      {l:"Naltrexon", on:true}, {l:"Taurine", on:false}]},
    {t:"nset", line:true, l:"Evening", rows:[
      {l:"Reminder", sub:"2 protocols", drop:"20:00", go:REM_SUB},
      {l:"Naltrexon", on:true}, {l:"Magnesium", on:true}]},
    {t:"nset", line:true, l:"Weekly", rows:[
      {l:"Semaglutide", sub:"Mondays", time:"19:00", tgo:REM_SUB, on:true}]},
  ]});
SCREENS.push({ id:"settings/reminders-c", area:"Settings", status:"idea", title:"Protocol reminders · draft C (one pill)", of:"settings/reminders",
  tabs:"idea", tab:"Today",
  why:"Draft C, the calmest: one switch for all reminders on top, then each protocol with only one pill, its time or 'Off'. No row of switches; the pill opens the time sheet, which also holds 'Off'.",
  w:[
    {t:"shead", left:"‹", l:"", right:"", goLeft:"back"},
    {t:"head", l:"Protocol reminders", n:"A reminder comes at the time of each dose"},
    {t:"nset", line:true, rows:[
      {l:"Remind me", sub:"Turn off to pause all protocol reminders", on:true}]},
    {t:"nset", line:true, l:"Protocols", rows:[
      {l:"Naltrexon", sub:"3 times a day", drop:"8:00 · 13:00 · 20:00", go:REM_SUB},
      {l:"Morning supplements", sub:"Every morning", drop:"8:00", go:REM_SUB},
      {l:"MOTS-C", sub:"Day 5 of 14", drop:"8:30", go:REM_SUB},
      {l:"Taurine", sub:"Every noon", drop:"Off", dim:true, go:REM_SUB},
      {l:"Magnesium", sub:"Every evening", drop:"21:00", go:REM_SUB},
      {l:"Semaglutide", sub:"Mondays", drop:"19:00", go:REM_SUB}]},
    {t:"nset", line:true, l:"As needed", n:"No fixed time, so no reminder: Epitalon, Selank, Rapamycin"},
  ]});
