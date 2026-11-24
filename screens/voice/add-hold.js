SCREENS.push({ id:"voice/add-hold", area:"Voice", status:"idea", title:"Global mic · held",
  sheet:"half", over:"today/home",
  after:[4200, "voice/add-thinking"],
  why:"The person holds the mic in the tab bar and speaks. The listening layer comes up over the page they are on (Today stays visible, dimmed), the companion pops up and listens, the words build up as they are said. The held mic stays exactly where the finger is: at the very bottom, where the tab-bar mic was, a little larger, filled. Above it a slim pill with a lock: slide up to it to keep listening without holding. Letting go ends it.",
  concept:[
    "<b>Hold = push-to-talk.</b> Listening lasts as long as the finger is down; letting go hands the words to the agent (voice/add-thinking).",
    "<b>Slide up to the lock = hands-free</b> (voice/add-locked): the finger can leave the screen, a tap finishes.",
    "<b>A short tap on the mic = the same as hands-free:</b> it listens at once, a pause ends it (the listening layer, voice/listen).",
    "<b>The finger does not move:</b> the held mic sits centred exactly over the tab-bar mic; the lock is one short slide up.",
    "<b>Nothing is saved without confirmation</b> (PRINCIPLES 5). A tap on the dimmed page above closes the layer.",
    "<b>Prototype:</b> lets go by itself after a few seconds; a tap on the lock locks, a tap on the mic lets go at once. With reduced motion only the taps."
  ],
  w:[
    {t:"bud", st:"listening"},
    {t:"note", l:"Listening · let go when you're done"},
    {t:"say", l:"Naltrexone, three milligrams, in the morning.", live:true, d:400},
    {t:"spacer"},
    {t:"micheld", go:"voice/add-thinking", goLock:"voice/add-locked"},
  ]});
