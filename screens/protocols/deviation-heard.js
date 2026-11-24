SCREENS.push({ id:"protocols/deviation-heard", area:"Protocols", status:"idea", title:"Deviation · filled in by voice",
  sheet:"half",
  why:"Opened from the Naltrexon card in the listening layer (voice/drafts): Naltrexon's day at a glance, one tile per dose (Morning taken, Noon skipped, Evening later), as the manual way ('Change' on a fold) would end. The skipped dose is struck through and marked as heard, with the words below; nothing else changes.",
  concept:[
    "<b>The day at a glance:</b> Naltrexon is taken three times a day, so the card shows all three doses side by side with the time-of-day emblems of the Protocols folds; one look says which one is different.",
    "<b>Same card as by hand:</b> the agent fills in what it heard and marks it (the Noon dose struck through, 'Skipped' lifted like a heard row, the words below); nothing else changes.",
    "<b>Save is the confirmation</b> (PRINCIPLES 5) and returns to the drafts with this one ticked (voice/drafts-2); ‹ goes back to them without saving.",
    "History keeps its versions (PRINCIPLES 6): the skip is a mark on today, the plan stays.",
    "<b>Technical look like Day / Week</b> (Studio as in Wire): line glyphs, no clay, white card, one accent."
  ],
  w:[
    {t:"shead", left:"‹", l:"Different today", right:"×", goLeft:"back", goRight:"close"},
    {t:"doseday", title:"Naltrexon", n:"1 mg · 3× a day · today", slots:[
      ["Morning", "1 mg", "taken", "morning"],
      ["Noon", "1 mg", "skipped", "noon"],
      ["Evening", "1 mg", "later", "evening"]], quote:"forgot my noon dose of naltrexone"},
    {t:"spacer"},
    {t:"btn", l:"Save", go:"voice/drafts-2"},
  ]});
