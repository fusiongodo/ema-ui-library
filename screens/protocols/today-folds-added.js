/* the same page as protocols/today-folds, Morning open with the protocol just added on top (from the toast on Today) */
SCREENS.push((base => ({ id:"protocols/today-folds-added", area:"Protocols", status:"idea", title:"Protocols · Today, just added",
  tabs:"idea", tab:"Protocols", sub:base.sub, of:"protocols/today-folds", looks:true,
  why:"'Show' in the toast on Today (today/home-protocol-added) opens the Protocols tab with the fold the new protocol went into already open: Morning, its first row the new Naltrexon · 3 mg with a quiet 'New' tag. Everything else is the page as always.",
  concept:[
    "<b>Show means show it:</b> the fold of the chosen time opens and the new row comes first, so it is found without searching.",
    "<b>Quiet, not loud:</b> a small 'New' tag in the pale tint of the area; it is gone the next time the page opens.",
    "<b>Same page:</b> a state of protocols/today-folds (<code>of</code>); only the Morning fold and the intake count on the Today tile differ. The new row has no history yet, so it opens nothing in the prototype."
  ],
  w: base.w.map(x => x.t === "fold" && /Morning/.test(x.l)
    ? {...x, m:"9 · as planned", open:[["Naltrexon","3 mg",0,"new"],...x.open], goRows:[null,...x.goRows]}
    : x.t === "tile" && x.day ? {...x, n:"0 deviations · 13 intakes"}
    : x)
}))(byId("protocols/today-folds")));
