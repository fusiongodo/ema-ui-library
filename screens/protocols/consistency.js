/* Same protocols and the same day as protocols/today-folds (Tue 3 Nov 2026): Naltrexon's noon dose skipped on Sat 31 Oct
   (as on item-naltrexon), Taurine skipped today (struck on the Noon fold), Magnesium due tonight, Epitalon taken Sun 1 Nov
   ("· 2d"), Selank today, Rapamycin last 9 days ago (no mark in this week). */
SCREENS.push({ id:"protocols/consistency", area:"Protocols", status:"idea", title:"Protocols · Consistency (week grid)",
  tabs:"idea", tab:"Protocols",
  why:"Opened from the 'Consistency · 30 days' tile at the end of the Protocols tab (Alex, 24 Nov 2026): the same protocols as one grid, rows = protocols, columns = the last 7 days. Another way of looking at what one does, not a second mode: there is no switch on the Protocols tab; ‹ goes back.",
  concept:[
    "<b>Cells:</b> ● taken · ○ planned (not yet) · blue ⊖ skipped · + taken as needed (extra). The key sits under the grid, in words.",
    "<b>Same data as the page before:</b> today's Taurine is the struck row on the Noon fold; Magnesium is tonight's evening dose."
  ],
  w:[
    {t:"shead", left:"‹", l:"Consistency", n:"Last 7 days", right:"", goLeft:"back"},
    {t:"big", l:"28 Oct – 3 Nov", n:"2 skipped this week"},
    {t:"weekgrid", days:"WTFSSMT", legend:true, rows:[
      ["Naltrexon","●●●⊖●●●"],
      ["Morning suppl.","●●●●●●●"],
      ["MOTS-C","●●●●●●●"],
      ["Taurine","●●●●●●⊖"],
      ["Magnesium","●●●●●●o"],
      ["Epitalon","    +  "],
      ["Selank","      +"],
      ["Rapamycin","       "]]},
  ]});
