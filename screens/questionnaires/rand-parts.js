/* RAND-36 in parts (25 Nov 2026, review of the onboarding build): each portion of "Full in portions" / "over 4 days" as
   its own sequence (checkins/qp-r1 … qp-r4, items by subscale from window.QLEVEL.PARTS), and the Physical functioning
   subscale alone (checkins/qp-pf, items 3–12) for the levels Short and Minimal. Wording and answers are the reviewed
   RAND-36 items of window.QPLAN (screens/questionnaires/plan-instruments.js); same screen layout as there.
   Values on the done screens are the sample values of checkins/qp-rand-done. */
(()=>{
  const L = window.QLEVEL, R = window.QPLAN.find(d=>d.k === "rand"), RI = R.items;
  function seq(pre, title, area, nums, done){
    const n = nums.length;
    nums.forEach((num, i)=>{
      const it = RI[num-1], next = i < n-1 ? `checkins/${pre}-${i+2}` : done;
      const w = [{t:"shead", left:i?"‹":"", l:`${title} · ${i+1} of ${n}`, n:`${area} · question ${num} of the RAND-36`, right:"×", goLeft:"back", goRight:"close"}];
      if(it.s) w.push({t:"note", l:it.s});
      w.push({t:"big", l:it.q});
      w.push({t:"list", rows:it.a.map(a=>[a,""]), go:next});
      SCREENS.push({ id:`checkins/${pre}-${i+1}`, area:"Check-ins", status:"idea", title:`Questionnaires · ${title} · ${i+1} of ${n}`, sheet:true,
        ...(i ? {of:`checkins/${pre}-1`} : {}),
        why:`${title}: RAND-36 question ${num}, original wording and answer scale. A tap on an answer moves on.`, w });
    });
  }
  const cr = {t:"note", l:`<small class="qcr">${R.res.cr}</small>`};
  const rows = R.res.rows;

  /* the four parts */
  L.PARTS.forEach(p=>{
    const pre = `qp-r${p.p}`, done = `checkins/${pre}-done`, last = p.p === 4;
    seq(pre, `RAND-36 · part ${p.p} of 4`, p.scales, p.items, done);
    SCREENS.push({ id:done, area:"Check-ins", status:"idea", title:`Questionnaires · RAND-36 · part ${p.p} of 4 · done`, sheet:true, of:`checkins/${pre}-1`,
      why:last ? "The last part: the RAND-36 is complete, its 8 values appear (sample values)." : "A part is saved; the values appear once all 4 parts are done.",
      w:[{t:"shead", left:"", l:"Saved", n:`RAND-36 · part ${p.p} of 4`, right:"×", goRight:"close"},
         ...(last ? [{t:"big", l:R.res.line}, {t:"list", rows:rows.map(o=>[o[0], o[1]])}, {t:"note", l:R.res.means}]
                  : [{t:"big", l:`Part ${p.p} of 4 done`}, {t:"note", l:`Part ${p.p+1} follows tomorrow. Your RAND-36 values appear when all 4 parts are done.`}]),
         cr, {t:"btn", l:"Done", go:"close"}]});
  });

  /* Physical functioning alone (Short, Minimal) */
  const pf = rows.find(o=>o[0] === "Physical functioning");
  seq("qp-pf", "Physical functioning", "RAND-36", [3,4,5,6,7,8,9,10,11,12], "checkins/qp-pf-done");
  SCREENS.push({ id:"checkins/qp-pf-done", area:"Check-ins", status:"idea", title:"Questionnaires · Physical functioning · result", sheet:true, of:"checkins/qp-pf-1",
    why:"The RAND-36 Physical functioning subscale on its own (levels Short and Minimal): its value in one line. Sample value.",
    w:[{t:"shead", left:"", l:"Saved", n:"RAND-36 · Physical functioning", right:"×", goRight:"close"},
       {t:"big", l:`Physical functioning: ${pf[1]} of 100`},
       {t:"note", l:"0 to 100; higher means better health."},
       {t:"note", l:"The next questionnaire is in your calendar."},
       cr, {t:"btn", l:"Done", go:"close"}]});
})();
