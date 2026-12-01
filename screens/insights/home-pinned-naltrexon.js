/* After "Pin to Insights" in the chat (chat/compare): the comparison with others is a widget on the Insights tab. */
SCREENS.push({ id:"insights/home-pinned-naltrexon", area:"Insights", status:"idea", title:"Insights · pinned from the chat",
  tabs:"idea", tab:"Insights", sub:"3 patterns · 1 pinned",
  why:"The same tab after the chat's comparison was pinned: you versus the 1,240 people on Naltrexon, under 'Pinned', updated as new data comes in.",
  w:[
    {t:"head", l:"Insights"},
    INSIGHTS_PATTERNS_SEC,
    ...INSIGHTS_PATTERNS,
    {t:"sec", l:"Pinned"},
    {...CHAT_DIST, l:"How do I compare on Naltrexon?", n:"Fatigue after 8 weeks · you vs. 1,240 people"},
    {t:"sec", l:"Ask"},
    INSIGHTS_ASK,
    INSIGHTS_TRIALS_SEC,
    INSIGHTS_TRIALS,
  ]});
