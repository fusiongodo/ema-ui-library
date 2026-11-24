SCREENS.push({ id:"voice/add-thinking", area:"Voice", status:"idea", title:"Global mic · working it out",
  sheet:"half", of:"voice/add-hold",
  after:[1500, "voice/add-review"],
  why:"The person let go. The agent needs a few seconds (5–10 s) to work out what was meant. The whole transcript stays, the companion shows a small thought bubble with three calm dots, one quiet line says it is working. As soon as the agent knows it is one new protocol, the layer grows into the Add-protocol card (voice/add-review).",
  concept:[
    "<b>Waiting, but not blank:</b> the thought bubble shows as long as nothing is known; the card lines appear as soon as the agent returns them (voice/add-review).",
    "<b>After about 8 s with nothing,</b> a quiet second line 'Still on it…' (concept only, not in the prototype).",
    "<b>One clear intent → no draft card:</b> a new protocol goes straight into the Add-protocol review card. Several things or an unclear message → the drafts of voice/drafts (later, not built here).",
    "<b>Calm motion:</b> the dots pulse one after another (about 1.2 s); with reduced motion they stand still.",
    "<b>One layer, one place in history:</b> a state of voice/add-hold (<code>of</code>) that replaces it, so Back or a tap on the dimmed page lands on Today, never on a passing state. The transcript keeps its size and place.",
    "<b>Prototype:</b> moves on after a few seconds; a tap moves on at once."
  ],
  w:[
    {t:"bud", st:"listening", think:true},
    {t:"note", l:"Working it out…"},
    {t:"say", l:"Naltrexone, three milligrams, in the morning.", big:true},
    {t:"spacer"},
  ]});
