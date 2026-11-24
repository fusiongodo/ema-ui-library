SCREENS.push({ id:"voice/add-review", area:"Voice", world:"protocols", status:"idea", title:"Global mic · review, filled in",
  sheet:true, of:"voice/add-hold",
  why:"One clear intent: a new protocol. So there is no draft card; the listening layer grows straight into the Add-protocol card, the same review card as the manual way and the local mic (protocols/add-review-heard). Its lines fill in one after another as the agent's answer arrives. What was heard carries the words it came from; the one thing not said (how often) shows Every day as a grey suggestion, one tap confirms it (voice/add-review-2). Until then 'Add to Morning' is greyed out.",
  concept:[
    "<b>One agent, one result:</b> whatever door the person used (global mic, local mic, manual steps), it ends in the same card.",
    "<b>Lines as they arrive:</b> the four heard or assumed lines appear one after another as the agent returns them, not all at once at the end; Start and End are defaults from the start.",
    "<b>Several things or an unclear message</b> would show the drafts of voice/drafts instead (later, not built here).",
    "<b>Fill the gap:</b> the mic under the card says the open part, 'Ask me instead' asks for it. <i>Prototype shortcut:</i> both reuse the local screens (protocols/add-listen-gap, protocols/add-ask), which land in the Protocols add flow.",
    "<b>Nothing is saved without confirmation</b> (PRINCIPLES 5): 'Add to Morning' is the confirmation; × closes without saving.",
    "<b>The layer grows, it does not stack:</b> a state of voice/add-hold (<code>of</code>), so Back and × land on Today. The mic sits closer under the card so everything fits without scrolling.",
    "<b>Prototype:</b> world Protocols (periwinkle) on purpose, it is the Add-protocol card; with reduced motion all lines are there at once."
  ],
  w:[
    {t:"shead", left:"", l:"Add protocol", n:"from what you said", right:"×", goRight:"close"},
    {t:"review", title:"New protocol", live:[300, 700, 1100, 1500], rows:[
      ["What", "Naltrexon", "heard", "protocols/add-1-name", "naltrexone"],
      ["Dose", "3 mg", "heard", "protocols/add-2-dose", "three milligrams"],
      ["When", "Morning", "heard", "protocols/pick-when", "in the morning"],
      ["Rhythm", "Every day", "unsure", "voice/add-review-2", "You didn't say how often"],
      ["Start", "Today", "default", "protocols/pick-start"],
      ["End", "No end", "default", "protocols/pick-end"]]},
    {t:"mic", tight:true, go:"protocols/add-listen-gap"},
    {t:"note", l:"Ask me instead", go:"protocols/add-ask"},
    {t:"btn", l:"Add to Morning", slots:true, off:true},
  ]});
