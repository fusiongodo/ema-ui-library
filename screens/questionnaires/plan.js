/* Questionnaires plan (25 Nov 2026): opened from the 'Questionnaires' card on the Check-ins tab (checkins/overview-next).
   The diagnosis decides the questionnaires and their rhythm; three states of one page, switched by the segment:
   checkins/q-plan (ME/CFS), -lc (Long COVID), -both (union, EQ-5D-5L once). Rows come from window.QPLAN
   (screens/questionnaires/plan-instruments.js). Replaces the earlier self-pick flow (checkins/q-home …, now "Earlier:"). */
(()=>{
  const QP = window.QPLAN || [];
  const IDS = ["checkins/q-plan","checkins/q-plan-lc","checkins/q-plan-both"];
  const DX = [["ME/CFS","me"],["Long COVID","lc"],["Both","both"]];
  const GROUPS = [["now","Due now"],["week","This week"],["later","Later"]];
  DX.forEach(([label,dx],k)=>{
    const mine = QP.filter(d=>!d.dx || dx==="both" || d.dx===dx);
    const w = [
      {t:"shead", left:"‹", l:"Questionnaires", right:"", goLeft:"back"},
      {t:"note", l:"Your diagnosis"},
      {t:"seg", items:DX.map(o=>o[0].replace(" ","\u00a0")), on:label.replace(" ","\u00a0"), go:IDS},   // no-break: "Long COVID" on one line in Studio
      {t:"note", l:`${mine.length} questionnaires for ${dx==="both"?"ME/CFS and Long COVID":label}. Your diagnosis decides which ones and how often; studies use the same ones, so your values compare with theirs.`},
    ];
    GROUPS.forEach(([g,h])=>{
      const rows = mine.filter(d=>d.due===g);
      if(!rows.length) return;
      w.push({t:"sec", l:h});
      w.push({t:"list", rows:rows.map(d=>[d.area, d.date, "", `${d.name} · ${d.count || (d.items.length + (d.items.length===1?" question":" questions"))} · ${d.every}`]),
        go:rows.map(d=>`checkins/qp-${d.k}-1`)});
    });
    SCREENS.push({ id:IDS[k], area:"Check-ins", status:"idea", title:`Questionnaires · plan · ${label}`,
      ...(k ? {of:IDS[0]} : {}),
      tabs:"idea", tab:"Check-ins",
      why:`The plan for ${label}: the questionnaires the diagnosis brings, grouped by when they are due. Each row: area in plain words, questionnaire, number of questions, rhythm, next date. The segment switches the diagnosis (in the app it comes from the profile).`,
      w });
  });
})();
