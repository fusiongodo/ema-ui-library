/* Physical therapies as protocol items (26 Nov 2026): Oxygen (normobaric), HBOT (hyperbaric oxygen), IHHT (intermittent
   hypoxic-hyperoxic training), Hydrogen (H₂ inhalation). Opened from the Therapies group on protocols/all; ‹ goes back there.
   The same shape as Magnesium / Rapamycin, kept simple: status, 8-week calendar, three numbers, history. No Edit row (the plan
   editor shows another protocol) and no trial link. Sample data on the same week grid as the other items (Mon 14 Sep …
   today Tue 3 Nov 2026); the last two weeks match the 14-day strips on protocols/all. Emblems: lib/cozy.js THERAPY (Studio). */
SCREENS.push({ id:"protocols/item-oxygen", area:"Protocols", status:"idea", title:"Protocol · Oxygen (normobaric)",
  tabs:"idea", tab:"Protocols",
  why:"A physical therapy is a protocol item like a tablet: one session a day, what was done, what was skipped. Oxygen without overpressure through a nasal cannula.",
  concept:[
    "<b>Therapies count as protocol items:</b> the same page as a once-a-day protocol; the dose is flow and duration.",
    "<b>Calendar:</b> one dot per day, done = filled, skipped = ring.",
  ],
  w:[
    {t:"shead", left:"‹", l:"", right:"", goLeft:"back"},
    {t:"big", l:"Oxygen", n:"Normobaric · 2 L/min · 1 h"},
    {t:"tile", tone:"white", l:"Done today", n:"1 h at 2 L/min"},
    {t:"sec", l:"Last 8 weeks"},
    {t:"cal", from:"2026-09-14",
      key:{x:["1 h at 2 L/min",1]},
      weeks:["xxxxxxx", "xxxxxxx", "xxxxxox", "xxxxxxx", "xxxxxxx", "xxxxxxx", "xxxxoxx", "xx"]},
    {t:"stats", items:[["49 of 51","days done"],["2","skipped"],["1 h","at 2 L/min"]]},
    {t:"sec", l:"History"},
    {t:"list", rows:[["Tue 3 Nov","1 h"],["Mon 2 Nov","1 h"],["Sun 1 Nov","1 h"],["Sat 31 Oct","1 h"],["Fri 30 Oct","skipped","acc"]]},
    {t:"note", l:"End protocol", danger:true},
  ]});
SCREENS.push({ id:"protocols/item-hbot", area:"Protocols", status:"idea", title:"Protocol · HBOT (hyperbaric oxygen)",
  tabs:"idea", tab:"Protocols",
  why:"Hyperbaric oxygen therapy as a protocol item: three sessions a week in a pressure chamber. Today is a Tuesday, so the next session is tomorrow.",
  concept:[
    "<b>Therapies count as protocol items:</b> the dose is duration and pressure (ATA = atmospheres absolute).",
    "<b>Calendar:</b> Mon Wed Fri planned, the other days small dots (not planned).",
  ],
  w:[
    {t:"shead", left:"‹", l:"", right:"", goLeft:"back"},
    {t:"big", l:"HBOT", n:"Hyperbaric oxygen · 60 min · 1.5 ATA · Mon Wed Fri"},
    {t:"tile", tone:"white", l:"Next session", n:"Wed 4 Nov · 60 min at 1.5 ATA"},
    {t:"sec", l:"Last 8 weeks"},
    {t:"cal", from:"2026-09-14",
      key:{x:["60 min at 1.5 ATA",1]},
      weeks:["x.x.x..", "x.x.x..", "x.x.x..", "x.o.x..", "x.x.x..", "x.x.x..", "x.x.x..", "x."]},
    {t:"stats", items:[["21 of 22","sessions done"],["1","skipped"],["60 min","at 1.5 ATA"]]},
    {t:"sec", l:"History"},
    {t:"list", rows:[["Mon 2 Nov","60 min"],["Fri 30 Oct","60 min"],["Wed 28 Oct","60 min"],["Mon 26 Oct","60 min"],["Fri 23 Oct","60 min"]]},
    {t:"note", l:"End protocol", danger:true},
  ]});
SCREENS.push({ id:"protocols/item-ihht", area:"Protocols", status:"idea", title:"Protocol · IHHT (hypoxic-hyperoxic training)",
  tabs:"idea", tab:"Protocols",
  why:"Intermittent hypoxic-hyperoxic training as a protocol item: two sessions a week, breathing air with less and then more oxygen through a mask.",
  concept:[
    "<b>Therapies count as protocol items:</b> the dose is the session length.",
    "<b>Calendar:</b> Tue Thu planned, the other days small dots (not planned).",
  ],
  w:[
    {t:"shead", left:"‹", l:"", right:"", goLeft:"back"},
    {t:"big", l:"IHHT", n:"Hypoxic-hyperoxic training · 40 min · Tue Thu"},
    {t:"tile", tone:"white", l:"Done today", n:"40 min"},
    {t:"sec", l:"Last 8 weeks"},
    {t:"cal", from:"2026-09-14",
      key:{x:["40 min",1]},
      weeks:[".x.x...", ".x.o...", ".x.x...", ".x.x...", ".x.x...", ".x.x...", ".x.x...", ".x"]},
    {t:"stats", items:[["14 of 15","sessions done"],["1","skipped"],["40 min","each session"]]},
    {t:"sec", l:"History"},
    {t:"list", rows:[["Tue 3 Nov","40 min"],["Thu 29 Oct","40 min"],["Tue 27 Oct","40 min"],["Thu 22 Oct","40 min"],["Tue 20 Oct","40 min"]]},
    {t:"note", l:"End protocol", danger:true},
  ]});
SCREENS.push({ id:"protocols/item-hydrogen", area:"Protocols", status:"idea", title:"Protocol · Hydrogen (H₂ inhalation)",
  tabs:"idea", tab:"Protocols",
  why:"Hydrogen inhalation as a protocol item: one session a day.",
  concept:[
    "<b>Therapies count as protocol items:</b> the dose is the session length.",
    "<b>Calendar:</b> one dot per day, done = filled, skipped = ring.",
  ],
  w:[
    {t:"shead", left:"‹", l:"", right:"", goLeft:"back"},
    {t:"big", l:"Hydrogen", n:"H₂ inhalation · 30 min"},
    {t:"tile", tone:"white", l:"Done today", n:"30 min"},
    {t:"sec", l:"Last 8 weeks"},
    {t:"cal", from:"2026-09-14",
      key:{x:["30 min",1]},
      weeks:["xxxxxxx", "xxxxxxo", "xxxxxxx", "xxxxxxx", "xxxxxxx", "xxxxxxx", "xxxxxxx", "xx"]},
    {t:"stats", items:[["50 of 51","days done"],["1","skipped"],["30 min","each day"]]},
    {t:"sec", l:"History"},
    {t:"list", rows:[["Tue 3 Nov","30 min"],["Mon 2 Nov","30 min"],["Sun 1 Nov","30 min"],["Sat 31 Oct","30 min"],["Fri 30 Oct","30 min"]]},
    {t:"note", l:"End protocol", danger:true},
  ]});
