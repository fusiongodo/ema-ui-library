/* Concept v2 (Vorschlag, 26 Nov 2026): override screens for the "Concept" switch (lib/variants.js). Each V2({...}) with the
   id of an existing screen replaces it while the switch says "Vorschlag"; ids "v2/…" exist only in the proposal.
   Today (decision 1): only what is open today. Due check-ins, due questionnaires, the one game of the day. No protocol doses
   (GOALS: protocols are never tasks). No scores, insights or charts here (they are results, decision 3 and 9: Insights). */
V2({ id:"today/home", area:"Today", status:"idea", title:"Vorschlag · Today, only open to-dos",
  tabs:"idea", tab:"Today",
  why:"Proposal: Today is a short to-do list for today and nothing else. The check-in that is due now on top (the only tinted tile), the questionnaire due today, the one game of the day. Protocols are never tasks (GOALS), so no doses here. Everything already done or measured lives in Insights.",
  concept:[
    "<b>Only open to-dos</b> (decision 1): check-ins (Morning · Noon · Evening), questionnaires, the game of the day. No protocol doses: protocols are never tasks (GOALS.md wins).",
    "<b>No scores, no charts</b>: the score curves moved to Insights (check-in history, decision 3).",
    "<b>One game a day</b> is the score source (decision 9); its result appears in Insights.",
  ],
  w:[
    TODAY_HOME_HEAD,
    {t:"tile", tone:"lilac", cta:true, h:84, l:"Check-in now", go:"checkins/entry"},
    {t:"tile", tone:"white", l:"Questionnaires", go:"checkins/q-cockpit"},
    {t:"sec", l:"Game of the day"},
    {t:"tile", tone:"white", l:"Arithmetic", r:"2 min", n:"Today's score · Medium", hero:"arith", chips:["Play","Not today"], go:["play/start","play/skip"]},
    {t:"sec", l:"Later today"},
    {t:"list", rows:[["Evening check-in","from 18:00"]]},
    {t:"note", l:"Morning check-in done. Results are in Insights."},
  ]});
