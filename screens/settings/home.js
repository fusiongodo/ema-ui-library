/* Settings (Alex, 24 Nov 2026, a first try: "versuch du dein besten Try"). Notion-style: a plain heading, then its rows on
   the page itself, no cards. Opened from ⚙ next to 🔔 on Today. Sample data: the protocols of protocols/today-folds. */
/* Settings, variant B after Alex' reference (25 Nov 2026, a Notion-like style guide): title with a short line under it, each
   section a heading over a hairline, rows straight on the white page (title + grey description), choices as small select
   pills instead of ✓ lists. Chosen by Alex on 25 Nov 2026 ("viel besser … perfekt"); the earlier block version stays as settings/home-blocks. */
SCREENS.push({ id:"settings/home", area:"Settings", status:"idea", title:"Settings",
  tabs:"idea", tab:"Today",
  why:"Drawn after Alex' Notion-like reference: no grey blocks, a hairline under each heading, every row says in grey what it does, and a choice of several (theme, language) is one row with a small select pill instead of a list of ✓ rows. Shorter page, nothing to scroll.",
  w:[
    {t:"shead", left:"‹", l:"", right:"", goLeft:"back"},
    {t:"head", l:"Settings", n:"Choose how EMA looks and when it reaches you"},
    {t:"nset", line:true, l:"Notifications", rows:[
      {l:"Protocol reminders", sub:"One reminder per time of day", drop:"3 a day", go:"settings/reminders"},
      {l:"Check-ins", sub:"At random times; only inside the app if you like", drop:"In the app", go:"settings/checkins"}]},
    {t:"nset", line:true, l:"Appearance", rows:[
      {l:"Theme", sub:"Light, dark, or follow the day", drop:"Follow the day"},
      {l:"Time of day & weather", sub:"Colours shift with the light outside", on:true}]},
    {t:"nset", line:true, l:"Language", rows:[
      {l:"Language", sub:"Used everywhere in the app", drop:"English"}]},
    {t:"nset", line:true, l:"Account", rows:[
      {l:"Refer a friend", sub:"Share a QR code or a link", drop:"Share", go:"settings/refer"}]},
    {t:"nset", line:true, l:"Help & feedback", rows:[
      {l:"Write us an email", sub:"We answer within a few days", drop:"Mail"},
      {l:"Share feedback", sub:"Bugs, ideas, problems", drop:"Open", go:"settings/feedback"}]},
  ]});

/* the earlier version (24 Nov 2026), kept for comparison */
SCREENS.push({ id:"settings/home-blocks", area:"Settings", status:"idea", title:"Settings · earlier version (blocks)", of:"settings/home",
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

