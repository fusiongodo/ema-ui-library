SCREENS.push({ id:"voice/drafts-2", area:"Voice", status:"idea", title:"Listening layer · all confirmed",
  sheet:"half", of:"voice/drafts",
  why:"Back from the Naltrexon card after Save: every draft is ticked. 'Done' closes the layer, back on the page you started from.",
  w:[
    {t:"say", l:"Energy's okay today, but my head feels inflamed again, that pain behind my eyes, and I'm really thirsty. Forgot my noon dose of naltrexone."},
    {t:"review", compact:true, ok:true, draft:true, title:"Check-in", n:"Saved · Fatigue 3 · Pain 7 · Thirst 8", go:"checkins/entry-heard"},
    {t:"review", compact:true, ok:true, draft:true, title:"Naltrexon", n:"Saved · noon dose skipped today", go:"protocols/deviation-heard"},
    {t:"btn", l:"Done", go:"close"},
  ]});
