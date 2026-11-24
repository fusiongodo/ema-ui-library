SCREENS.push({ id:"voice/drafts", area:"Voice", status:"idea", title:"Listening layer · understood",
  sheet:"half",
  why:"After the pause: the whole transcript, and below it one compact draft card per thing it understood, outlined and quiet until it is confirmed, appearing one after another. 'Confirm all' saves them and closes the layer, back on the page you started from. A tap on a card opens its full overview, the same one the manual way ends in; saving it comes back here with that card ticked (voice/drafts-1).",
  concept:[
    "<b>Drafts, not entries:</b> the cards are the folded form of the review card (Check-in sheet, deviation card); nothing is saved until 'Confirm all' or the card's own Save (PRINCIPLES 5).",
    "<b>Readable in two seconds:</b> title + one line, only what changed ('rest unchanged'). Overall wellbeing and Brain fog were not mentioned: they stay on the last value, muted in the sheet.",
    "<b>Unsure is allowed:</b> 'Confirm all' also saves a card with an unchecked value. In the data such an entry carries the flag <code>inferred</code> (which fields were assumed), so it can be looked at later; nobody is forced to check first.",
    "<b>One card at a time:</b> open a card, Save, and you are back here; that card gets its tick and its colour back (voice/drafts-1 → voice/drafts-2 → Done). 'Confirm all' stays possible at any point.",
    "<b>Outlined until confirmed:</b> every draft is a white card with a thin outline, its emblem grey and faded, the text muted; nothing is saved yet. After Save it keeps the outline and gets its colour back: the emblem of its area (PRINCIPLES 9), normal text, a tick.",
    "<b>No note card:</b> the words are kept as the check-in's note; no separate card.",
    "<b>Prototype:</b> the variants follow the order Check-in → Naltrexon. Opening Naltrexon first also lands on the all-ticked state (no state in the prototype)."
  ],
  w:[
    {t:"say", l:"Energy's okay today, but my head feels inflamed again, that pain behind my eyes, and I'm really thirsty. Forgot my noon dose of naltrexone."},
    {t:"review", compact:true, title:"Check-in", n:"Fatigue 3 · Pain 7 · Thirst 8 · rest unchanged", go:"checkins/entry-heard", draft:true},
    {t:"review", compact:true, title:"Naltrexon", n:"Noon dose skipped today", go:"protocols/deviation-heard", draft:true},
    {t:"btn", l:"Confirm all", go:"close"},
  ]});
