SCREENS.push({ id:"voice/add-locked", area:"Voice", status:"idea", title:"Global mic · hands-free",
  sheet:"half", of:"voice/add-hold",
  why:"The person slid up to the lock: listening goes on without holding. The lock pill has shrunk into a small closed-lock badge above the mic, the mic shows a stop square. One tap finishes and hands the words to the agent (voice/add-thinking).",
  concept:[
    "<b>In place:</b> a state of voice/add-hold (<code>of</code>); only the mic changes, the words stay where they are (static, same size) and go on building up as more is said.",
    "<b>Hands-free for longer messages</b> or when holding is tiring. A short tap on the mic in the tab bar starts the same way: listens at once, a pause ends it.",
    "<b>Tap to finish:</b> the stop square says what the tap does; no timer runs out while the person is still thinking."
  ],
  w:[
    {t:"bud", st:"listening"},
    {t:"note", l:"Hands-free · tap to finish"},
    {t:"say", l:"Naltrexone, three milligrams, in the morning.", big:true},
    {t:"spacer"},
    {t:"micheld", locked:true, go:"voice/add-thinking"},
  ]});
