/* Concept v2 · Chat (decisions 6, 7, 8, 10): the mic records; deviations are reported by voice and come back on the same dose
   card as by hand (v2/deviation-tap); "you vs. others" only here, no pin to Insights; a placeholder frame, no mascot. */
V2({ ...baseById("chat/record"), title:"Vorschlag · Chat, recording",
  why:"Proposal: the same recording sheet, with a placeholder frame for a later illustration and one example below: telling the app about a skipped dose (v2/chat-deviation).",
  w:[
    {t:"illus", sm:true},
    {t:"note", l:"Ask about your data, or tell me what changed"},
    {t:"voicerec", time:"0:03", go:"chat/thread"},
    {t:"note", l:"Example: report a skipped dose ›", go:"v2/chat-deviation"},
    {t:"micon"},
  ]});
const V2_DEV_Q = {t:"bubble", who:"me", voice:"0:03", l:"Forgot my noon dose of naltrexone today."};
const V2_DEV_A = {t:"bubble", who:"ai", l:"Noted. Here's what I'll save; the rest of your plan stays."};
const V2_DEV_CARD = baseById("protocols/deviation-heard").w.find(x=>x.t==="doseday");
V2({ id:"v2/chat-deviation", area:"Voice", status:"idea", title:"Vorschlag · Chat, a skipped dose by voice", of:"chat/record", end:true,
  why:"Proposal: a deviation from the protocol is said, not tapped through. The chat answers with the same dose card the protocol page opens by hand (v2/deviation-tap). Save confirms.",
  concept:[
    "<b>Deviations by voice</b> (decision 7): skipped or changed dose, said in one sentence.",
    "<b>Same card spoken or tapped</b> (decision 6): the dose card, here with the words it heard.",
    "<b>Nothing counts before Save</b> (PRINCIPLES 5). 'Change' opens the card by hand.",
  ],
  w:[
    {t:"shead", left:"‹", l:"Chat", right:"", goLeft:"back"},
    V2_DEV_Q, V2_DEV_A, V2_DEV_CARD,
    {t:"chips", items:["Save","Change"], go:["v2/chat-deviation-saved","v2/deviation-tap"]},
    {t:"spacer"},
    {t:"composer"},
  ]});
V2({ id:"v2/chat-deviation-saved", area:"Voice", status:"idea", title:"Vorschlag · Chat, dose saved", of:"chat/record", end:true,
  why:"Proposal: after Save the chat confirms in one line; the protocol keeps its plan, today carries the skip.",
  w:[
    {t:"shead", left:"‹", l:"Chat", right:"", goLeft:"back"},
    V2_DEV_Q, V2_DEV_A, V2_DEV_CARD,
    {t:"bubble", who:"me", chip:true, l:"Save"},
    {t:"bubble", who:"ai", l:"Saved. Noon dose skipped today."},
    {t:"spacer"},
    {t:"composer"},
  ]});
/* you vs. others stays in the chat; the next step points to the protocol, where trials start (decision 4) */
V2({ ...baseById("chat/compare"), title:"Vorschlag · Chat, you vs. others",
  why:"Proposal: the comparison with others is a chat answer only (decision 8); it is not pinned to Insights. The honest next step, a blinded trial, starts from the protocol (decision 4).",
  concept:[
    "<b>You vs. others</b> (decision 8): how many people, their average change after 8 weeks, and where this person sits (the marked bar). Only here in the chat, no pin to Insights.",
    "<b>Want to know for sure?</b> A before / after comparison cannot tell; a blinded trial can. 'Open Naltrexon' leads to the protocol, where the trial starts (decision 4).",
  ],
  w: baseById("chat/compare").w.map(x =>
      x.t==="bubble" && /^Want to know for sure/.test(x.l) ? {...x, l:"Want to know for sure? Start a blinded trial from Naltrexon."}
    : x.t==="chips" ? {t:"chips", items:["Open Naltrexon"], go:["protocols/item-naltrexon"]} : x) });
