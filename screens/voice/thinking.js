SCREENS.push({ id:"voice/thinking", area:"Voice", status:"idea", title:"Listening layer · working it out",
  sheet:"half", of:"voice/listen",
  after:[1500, "voice/drafts"],
  why:"The pause ended speaking. The whole transcript stays where it was, the companion shows a small thought bubble with three calm dots, one quiet line says it is working. About 1–2 s later the draft cards appear (voice/drafts).",
  concept:[
    "<b>The pause ends speaking:</b> no button needed; the words are complete before anything moves on.",
    "<b>About 1–2 s of work:</b> transcription (about 0.5 s) and understanding it into drafts (about 1 s).",
    "<b>Waiting, but not blank:</b> the thought bubble shows only while nothing is known; as soon as the drafts are there, they replace it.",
    "<b>One layer, one place in history:</b> a state of voice/listen (<code>of</code>) that replaces it, so Back never lands on a screen that moves on by itself.",
    "<b>Prototype:</b> moves on after 1.5 s; a tap moves on at once. With reduced motion only the tap."
  ],
  w:[
    {t:"spacer"},
    {t:"bud", st:"listening", think:true},
    {t:"note", l:"Working it out…"},
    {t:"say", l:"Energy's okay today, but my head feels inflamed again, that pain behind my eyes, and I'm really thirsty. Forgot my noon dose of naltrexone.", big:true},
    {t:"spacer"},
  ]});
