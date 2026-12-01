/* Chat by voice (Alex, 25 Nov 2026; GOALS: "analyses are pulled through the chat", you versus others). The global mic in
   the tab bar records a voice message (chat/record, like a messenger's); Send opens the chat full screen over a Hiroshige
   print (lib/chat-bg.css, lib/chat.css). The agent answers from built analyses, offers the comparison with others, then a
   blinded trial (trials/intro) or a pin on Insights. Demo numbers: Naltrexon since 3 Sep; fatigue 6.6 → 5.4 (−18 %),
   brain fog 4.4 → 4.0 (−9 %), pain 3.0 → 3.0; others: 1,240 people, −11 % after 8 weeks.
   The earlier listening layer (voice/listen) stays and opens from "Ask by voice" on Insights. */
const CHAT_Q = {t:"bubble", who:"me", voice:"0:04", l:"Are there any analyses on my naltrexone?"};
const CHAT_A1 = [
  {t:"bubble", who:"ai", l:"Since you increased Naltrexon to 1 mg (3 Sep), your fatigue dropped 18 % and your brain fog 9 %. Pain is unchanged."},
  {t:"linemarks", from:"2026-08-06", n:"averages before / since 3 Sep",
    series:[
      ["Fatigue",   "758666776786776688374886786746656656475654546645666446565647655776555564554666755656546756"],
      ["Brain fog", "455665644447434433445346535354523545444534435435443442343535444345544544345533335444345555"],
      ["Pain",      "432342224342342233443233434223444432322313432342343324234323223343333344343234333333334233"]],
    marks:[["2026-09-03","started"]], avg:["2026-09-03"]},
  {t:"bubble", who:"ai", l:"Want to see how you compare to others who take Naltrexon?"},
];
/* you vs. others: change in fatigue after 8 weeks on Naltrexon, 1,240 people (bins of 5 %, lower = better) */
const CHAT_DIST = {t:"dist", l:"Fatigue after 8 weeks on Naltrexon", n:"you vs. 1,240 people",
  bins:[[-40,18],[-35,34],[-30,62],[-25,105],[-20,158],[-15,205],[-10,228],[-5,190],[0,125],[5,70],[10,30],[15,15]], avg:-11, you:-18};

SCREENS.push({ id:"chat/record", area:"Voice", status:"idea", title:"Chat · recording a voice message",
  sheet:"half",
  why:"The mic in the tab bar records at once, like a voice message in a messenger: a red dot, the running time, the waveform growing as you speak, a round Send. No greeting, no question.",
  concept:[
    "<b>Ask by speaking:</b> the person asks about their own data; the answer comes in the chat (chat/thread).",
    "<b>Send</b> closes the recording and opens the chat full screen. A tap on the dimmed page cancels.",
  ],
  w:[
    {t:"spacer"},
    {t:"note", l:"Ask anything about your data"},
    {t:"voicerec", time:"0:03", go:"chat/thread"},
    {t:"spacer"},
    {t:"micon"},
  ]});

SCREENS.push({ id:"chat/thread", area:"Voice", status:"idea", title:"Chat · the answer", of:"chat/record",
  why:"Opens by itself after Send, full screen, over a Hiroshige print. The voice message with its transcript, then the answer: one sentence with the numbers, the chart it comes from, and one offer: compare with others.",
  concept:[
    "<b>The agent picks, the functions count</b> (as under Ask on Insights): the sentence and the chart come from the built analysis 'before vs. since a start'.",
    "<b>You versus others</b> (GOALS) is the next step, offered as one quick reply.",
    "<b>Readable over the picture:</b> bubbles and cards are near-opaque, in every theme.",
  ],
  w:[
    {t:"shead", left:"‹", l:"Chat", right:"", goLeft:"back"},
    CHAT_Q, ...CHAT_A1,
    {t:"chips", items:["Compare me with others"], go:["chat/compare"]},
    {t:"spacer"},
    {t:"composer"},
  ]});

SCREENS.push({ id:"chat/compare", area:"Voice", status:"idea", title:"Chat · you vs. others", of:"chat/record", end:true,
  why:"After the quick reply: how the person compares with everyone who shares data on the same drug, and the honest next step, a blinded trial. Or pin the comparison to Insights.",
  concept:[
    "<b>You vs. others:</b> how many people, their average change after 8 weeks, and where this person sits (the marked bar).",
    "<b>Want to know for sure?</b> A before / after comparison cannot tell; a blinded trial can. 'Set up a trial' opens the trial setup (trials/intro).",
    "<b>Pin to Insights</b> keeps the comparison as a live widget on the Insights tab.",
  ],
  w:[
    {t:"shead", left:"‹", l:"Chat", right:"", goLeft:"back"},
    CHAT_Q, ...CHAT_A1,
    {t:"bubble", who:"me", chip:true, l:"Compare me with others"},
    {t:"bubble", who:"ai", l:"1,240 people share data on Naltrexon. Their fatigue dropped 11 % on average after 8 weeks. You're above that."},
    CHAT_DIST,
    {t:"bubble", who:"ai", l:"Want to know for sure? I can set up a blinded trial with you."},
    {t:"chips", items:["Set up a trial","Pin to Insights"], go:["trials/intro","insights/home-pinned-naltrexon"]},
    {t:"spacer"},
    {t:"composer"},
  ]});
