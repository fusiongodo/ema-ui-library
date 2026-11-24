SCREENS.push({ id:"voice/listen", area:"Voice", status:"idea", title:"Listening layer · hears you",
  sheet:"half",
  after:[7040, "voice/thinking"],   // last of 24 words: d 700 + 23 × 230 ms = 5990 ms, fully visible after .45 s (lib/style.css say-in) = 6440 ms, + 600 ms
  why:"The mic in the tab bar opens this half-height layer over the page you are on; the page stays visible, dimmed, so you never lose your place. It starts listening at once: no greeting, no question. The companion listens with closed eyes, one calm line says what to do, the transcript builds up as you speak. Speak first, a conversation only when needed. Supersedes voice/voice.",
  concept:[
    "<b>Speak first, talk only if needed.</b> Say anything in any order; when you pause, the agent works it out for a moment (voice/thinking) and shows what it understood as drafts (voice/drafts). 'Ask me instead' switches to one question at a time (voice/guided-1).",
    "<b>One agent, two doors.</b> Global (this mic): works out what you mean and shows draft cards here. Local ('Say it' inside a form): fills that form directly, without this layer.",
    "<b>The result is always the manual overview:</b> every draft opens the same card or sheet the manual way ends in, filled in and marked 'heard'.",
    "<b>Nothing is saved without confirmation</b> (PRINCIPLES 5). A tap on the dimmed page above closes the layer.",
    "<b>Prototype:</b> moves on about 0.6 s after the last word has appeared, to the short working step (voice/thinking, 1.5 s) and then the drafts; a tap moves on at once. With reduced motion only the tap."
  ],
  w:[
    {t:"spacer"},
    {t:"bud", st:"listening"},
    {t:"note", l:"I'm listening – just talk"},
    {t:"say", l:"Energy's okay today, but my head feels inflamed again, that pain behind my eyes, and I'm really thirsty. Forgot my noon dose of naltrexone.", live:true, d:700},
    {t:"spacer"},
    {t:"chips", quiet:true, items:["Ask me instead","×"], go:["voice/guided-1","close"]},
  ]});
