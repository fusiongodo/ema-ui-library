/* Settings (Alex, 24 Nov 2026, a first try: "versuch du dein besten Try"). Notion-style: a plain heading, then its rows on
   the page itself, no cards. Opened from ⚙ next to 🔔 on Today. Sample data: the protocols of protocols/today-folds. */
SCREENS.push({ id:"settings/home", area:"Settings", status:"idea", title:"Settings",
  tabs:"idea", tab:"Today",
  why:"One quiet page, Notion-like: heading, block, heading, block. Only what a person really changes: when the app may reach them, how it looks, its language, inviting someone, and a way to reach us. Per-protocol reminders can also be set on the protocol itself; here they are all in one list.",
  concept:[
    "<b>Notion style:</b> no cards, no icons; a bold heading and plain rows with thin lines. Settings are rare, so the page is calm, not clever.",
    "<b>Notifications</b> split in two: protocol reminders (one row per protocol, its own page) and check-ins (random times, but you can say they only wait inside the app, not on the lock screen).",
    "<b>Appearance:</b> Light, Dark, or following the day (light by day, dark at night); on top, the colours may shift with the time of day and the weather.",
    "<b>Account:</b> refer a friend (QR code or link). <b>Help & feedback:</b> an email to us, or a comment in the app (bug, idea, problem)."
  ],
  w:[
    {t:"shead", left:"‹", l:"", right:"", goLeft:"back"},
    {t:"head", l:"Settings"},
    {t:"nset", l:"Notifications", rows:[
      {l:"Protocol reminders", v:"5 of 8 on", go:"settings/reminders"},
      {l:"Check-ins", v:"Random · in the app", go:"settings/checkins"}]},
    {t:"nset", l:"Appearance", rows:[
      {l:"Light", pick:true},
      {l:"Dark", pick:true},
      {l:"Follow the day", sub:"Light by day, dark at night", pick:true, on:true},
      {l:"Time of day & weather", sub:"Colours shift with the light outside", on:true}]},
    {t:"nset", l:"Language", rows:[
      {l:"English", pick:true, on:true},
      {l:"Deutsch", pick:true}]},
    {t:"nset", l:"Account", rows:[
      {l:"Refer a friend", sub:"Share a QR code or a link", go:"settings/refer"}]},
    {t:"nset", l:"Help & feedback", rows:[
      {l:"Write us an email", v:"Mail"},
      {l:"Share feedback", sub:"Bugs, ideas, problems", go:"settings/feedback"}]},
  ]});
