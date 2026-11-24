SCREENS.push({ id:"today/home-protocol-added", area:"Today", status:"idea", title:"Today · protocol added",
  tabs:"idea", tab:"Today", of:"today/home",
  why:"After 'Add to Morning' in the card the global mic opened (voice/add-review-2), the person stays on the page they came from: Today, unchanged, with a short dark toast just above the tab bar saying what was added. 'Show' opens the Protocols tab with the new protocol marked (protocols/today-folds-added).",
  concept:[
    "<b>The global mic never carries you to another tab:</b> it opens over the page you are on and closes back onto it.",
    "<b>The toast fades after about 4 s</b> (the prototype keeps it static); 'Show' is the only way into Protocols, by choice.",
    "<b>Same page:</b> a state of today/home (<code>of</code>), head and widgets shared, nothing else moves."
  ],
  w:[TODAY_HOME_HEAD, ...TODAY_HOME_W, {t:"toast", l:"Naltrexon added to Morning", act:"Show", go:"protocols/today-folds-added"}]});
