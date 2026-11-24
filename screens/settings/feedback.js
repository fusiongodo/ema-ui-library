SCREENS.push({ id:"settings/feedback", area:"Settings", status:"idea", title:"Settings · Share feedback",
  // no tab bar: the button sits at the foot, as on other pages with one action
  why:"A comment on the app without leaving it: what kind (bug, idea, problem), a few words, send. Speaking it works too (the mic). For a longer conversation: the email row on Settings.",
  w:[
    {t:"shead", left:"‹", l:"Share feedback", right:"", goLeft:"back"},
    {t:"nset", l:"What is it about?", rows:[]},
    {t:"pills", items:["Bug","Idea","Problem","Other"], on:["Idea"]},
    {t:"field", l:"", v:"What happened, or what would help?", tall:true},
    {t:"toggle", l:"Attach a screenshot of the last screen"},
    {t:"btn", l:"Send"},
  ]});
