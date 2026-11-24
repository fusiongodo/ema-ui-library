SCREENS.push({ id:"voice/drafts-1", area:"Voice", status:"idea", title:"Listening layer · one confirmed",
  sheet:"half", of:"voice/drafts",
  why:"Back from the Check-in sheet after Save: the same layer, the Check-in card is ticked and in colour again, the Naltrexon card still waits. 'Confirm all' saves the rest at once.",
  concept:[
    "<b>Saving one card returns to the others</b> instead of closing the layer: the remaining drafts are not lost.",
    "<b>A state of voice/drafts</b> (<code>of</code>): Play returns to the drafts and replaces them, so Back does not open the saved sheet again."
  ],
  w:[
    {t:"say", l:"Energy's okay today, but my head feels inflamed again, that pain behind my eyes, and I'm really thirsty. Forgot my noon dose of naltrexone."},
    {t:"review", compact:true, ok:true, draft:true, title:"Check-in", n:"Saved · Fatigue 3 · Pain 7 · Thirst 8", go:"checkins/entry-heard"},
    {t:"review", compact:true, title:"Naltrexon", n:"Noon dose skipped today", go:"protocols/deviation-heard", draft:true},
    {t:"btn", l:"Confirm all", go:"close"},
  ]});
