/* Concept v2 · Protocols (decisions 4, 6, 10): a trial starts from the protocol item; a change today is reported on the same
   card whether it was spoken (v2/chat-deviation) or tapped (v2/deviation-tap); the empty state gets a placeholder frame. */
const V2_DOSEDAY = baseById("protocols/deviation-heard").w.find(x=>x.t==="doseday");
V2({ ...baseById("protocols/item-naltrexon"), title:"Vorschlag · Protocol Naltrexon, start a trial here",
  why:"Proposal: a trial starts from the protocol it tests. 'Start a trial' sits right under today's status and opens the trial setup (trials/intro). 'Different today?' opens the same card the chat shows when you say it.",
  concept:[
    "<b>Trial from the protocol</b> (decision 4): the place where the question 'does this help?' comes up.",
    "<b>One card, two doors</b> (decision 6): 'Different today?' opens the dose card; said in the chat, the same card comes back filled in (v2/chat-deviation).",
    ...baseById("protocols/item-naltrexon").concept,
  ],
  w: baseById("protocols/item-naltrexon").w.flatMap(x => x.t==="tile" && /^Taken today/.test(x.l) ? [x,
      {t:"list", rows:[["Different today?","›"]], go:"v2/deviation-tap"},
      {t:"tile", tone:"white", l:"Does it really help?", n:"Test it blinded, against a placebo.", chips:["Start a trial"], go:["trials/intro"]}] : [x]) });
V2({ id:"v2/deviation-tap", area:"Protocols", status:"idea", title:"Vorschlag · Different today (tapped)",
  sheet:"half",
  why:"Proposal: the dose card opened by hand from the protocol. It is the same card the chat fills in when you say it (v2/chat-deviation); here without the quote.",
  concept:[
    "<b>Same card spoken or tapped</b> (decision 6). Save is the confirmation.",
  ],
  w:[
    {t:"shead", left:"", l:"Different today", right:"×", goRight:"close"},
    {...V2_DOSEDAY, quote:null},
    {t:"note", l:"Tap a dose to change it."},
    {t:"spacer"},
    {t:"btn", l:"Save", go:"close"},
  ]});
V2({ ...baseById("protocols/today-folds-empty"), title:"Vorschlag · Protocols first run, placeholder",
  why:"Proposal: the empty state keeps its setup card; the picture is a placeholder frame until the illustrations are made (decision 10, no mascot).",
  w: baseById("protocols/today-folds-empty").w.flatMap(x => x.t==="head" ? [x, {t:"illus", sm:true}] : [x]) });
