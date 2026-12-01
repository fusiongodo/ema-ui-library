/* Concept v2 · Onboarding (decisions 10, 11): one check-in first, then the chat suggests more check-ins and protocols.
   Replaces the start of the onboarding flow (onboarding/illness) while the switch says "Vorschlag". */
V2({ id:"onboarding/illness", area:"Onboarding", status:"idea", title:"Vorschlag · Onboarding 1, welcome",
  why:"Proposal: onboarding starts with doing, not with questions. One sentence on what the app is for, then the first check-in.",
  concept:[
    "<b>Do one check-in first</b> (decision 11); everything else is suggested afterwards in the chat.",
    "<b>Placeholder</b> (decision 10): a grey frame, no mascot.",
  ],
  w:[
    {t:"shead", left:"", l:"Getting started", n:"Step 1", right:""},
    {t:"illus"},
    {t:"head", l:"Your data, with little effort", n:"Log how you feel in a few seconds. It helps you, and ME/CFS research if you share it."},
    {t:"spacer"},
    {t:"btn", l:"Do your first check-in", go:"v2/onboarding-checkin"},
  ]});
V2({ id:"v2/onboarding-checkin", area:"Onboarding", status:"idea", title:"Vorschlag · Onboarding 2, first check-in",
  why:"Proposal: the normal check-in, as the first thing the person does. Save opens the chat.",
  w:[
    {t:"shead", left:"‹", l:"Getting started", n:"Step 2", right:"", goLeft:"back"},
    {t:"head", l:"How are you right now?", n:"Move what fits. 0 to 10."},
    ...baseById("checkins/entry").w.filter(x=>x.t==="slider"),
    {t:"btn", l:"Save", go:"v2/chat-onboarding"},
  ]});
V2({ id:"v2/chat-onboarding", area:"Onboarding", status:"idea", title:"Vorschlag · Onboarding 3, the chat suggests more",
  why:"Proposal: after the first check-in the chat takes over and suggests the next steps: check-ins at set times, then the protocols (what you take), said by voice.",
  concept:[
    "<b>The chat suggests</b> (decision 11): one offer at a time, one tap or one sentence to accept.",
  ],
  w:[
    {t:"shead", left:"", l:"Chat", n:"Step 3", right:""},
    {t:"illus", sm:true},
    {t:"bubble", who:"ai", l:"Thanks, your first check-in is saved. Want one in the morning, at noon and in the evening?"},
    {t:"bubble", who:"me", chip:true, l:"Yes, three a day"},
    {t:"bubble", who:"ai", l:"Done. Do you take anything regularly? Just tell me, I'll set it up."},
    {t:"chips", items:["Go to Today","Later"], go:["today/home","today/home"]},
    {t:"spacer"},
    {t:"composer"},
  ]});
