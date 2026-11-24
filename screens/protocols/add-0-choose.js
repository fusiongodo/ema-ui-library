SCREENS.push({ id:"protocols/add-0-choose", area:"Protocols", status:"idea", title:"Add · 0 Single or group",
  sheet:"half", fit:true, over:"protocols/today-folds",
  why:"Opened by '+ Add' on the Protocols view: a compact bottom sheet, only as tall as its content; the page stays visible (dimmed) above it. One question, then the matching flow, or a small mic to just say it.",
  concept:[
    "<b>One item</b> → single flow: What → Dose → Review.",
    "<b>A group</b> → group flow: List → Review.",
    "<b>Mic</b> (tab-bar size, the same look as the tab-bar mic) works for both: it listens right here (protocols/add-listen), the card builds up as you speak, and the AI decides single vs. group from what was said; then the filled-in review card (protocols/add-review-heard). No listening layer.",
    "<b>Compact:</b> no full-height card and no big headline; the question is the sheet's subtitle. A tap on the dimmed page closes it."
  ],
  w:[
    {t:"shead", left:"", l:"Add protocol", n:"What are you adding?", right:"×", goRight:"close"},
    {t:"choice", items:[["One item","Naltrexon, an HBOT session"],["A group","Morning supplements, a stack"]],
      go:["protocols/add-1-name","protocols/group-1-list"]},
    {t:"mic", sm:true, go:"protocols/add-listen"},
    {t:"note", l:"or just say it"},
  ]});
