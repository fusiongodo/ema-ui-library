SCREENS.push({ id:"voice/add-review-2", area:"Voice", world:"protocols", status:"idea", title:"Global mic · review, all confirmed",
  sheet:true, of:"voice/add-hold",
  why:"The grey Every day was confirmed with one tap. The line now looks like any other value; nothing is open, so the mic and 'Ask me instead' are gone and 'Add to Morning' is the normal primary button. Add saves and closes: the person is back on the page they came from (today/home-protocol-added).",
  concept:[
    "<b>In place:</b> the card does not move; only the one line changes. Like every state of this layer it is <code>of</code> voice/add-hold, so it replaces the card in history and Back lands on Today.",
    "<b>Back where you were:</b> the global mic never carries you to another tab; Add closes the card over Today, a short toast says what was added."
  ],
  w:[
    {t:"shead", left:"", l:"Add protocol", n:"from what you said", right:"×", goRight:"close"},
    {t:"review", title:"New protocol", rows:[
      ["What", "Naltrexon", "heard", "protocols/add-1-name", "naltrexone"],
      ["Dose", "3 mg", "heard", "protocols/add-2-dose", "three milligrams"],
      ["When", "Morning", "heard", "protocols/pick-when", "in the morning"],
      ["Rhythm", "Every day", "", "protocols/pick-rhythm"],
      ["Start", "Today", "default", "protocols/pick-start"],
      ["End", "No end", "default", "protocols/pick-end"]]},
    {t:"spacer"},
    {t:"btn", l:"Add to Morning", slots:true, go:"today/home-protocol-added"},
  ]});
