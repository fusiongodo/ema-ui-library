/* ====== Treatment reports: a report is a data definition, one engine draws it (Styles panel "Report: Layout", key rtheme) ======
   Model (Alex 29/30 Nov 2026): a calm Report with a fixed order of blocks; a block appears only when its data threshold is
   reached; blocks not reached yet are listed in a "Collecting" card with their progress; one door at the end to "Methods & data".
   Side effects wait for the same threshold as the effects (50 people with data before and after starting), never before them.
   Three definitions: HBOT (medium data), Rapamycin (too little data: "still collecting"), Naltrexon (many data).
   HBOT has four switchable layouts: A Story (one large card per block), B Artikel (Our World in Data: contents, three open
   sections, two toggles), C Kernaussagen (five numbered statement cards), D Kacheln (tiles that open in place). Rapamycin and
   Naltrexon exist in A · Story only (B–D render Story there). "old" = the page as of 26 Nov 2026 (screens/v2/share.js V2_STUDY), untouched.
   The pages keep their ids (v2/share-study-*): their `w` becomes a getter that reads the variant at render time, so the Styles
   panel redraws in place. Charts are drawn here as raw HTML (widget {t:"html"} in lib/render.js), styles in lib/report.css.
   Each report has its own Methods & data page (v2/share-<key>-methods). ALL NUMBERS ARE DEMO NUMBERS, taken from the old pages. */
window.VARIANTS.push({ key:"rtheme", label:"Report: Layout", area:"Share",
  options:[["story","A · Story"],["article","B · Artikel (HBOT)"],["cards","C · Kernaussagen (HBOT)"],["tiles","D · Kacheln (HBOT)"],["old","Bisher (26.11.)"]], def:"story" });

(() => {
  const H = h => ({t:"html", h});
  /* the quiet link of a block: opens its report's Methods page scrolled to the block's own section (sec = the section's rp id) */
  const calcTo = (m, sec) => `<div class="rp-calc"><span data-go="${m}"${sec ? ` data-rp-sec="${sec}"` : ""} data-label="How it's calculated">How it’s calculated ›</span></div>`;
  /* the kicker; a block with info gets render.js's (i) after it, opening a half sheet that explains the term (v2/share-*-info-*) */
  const kickOf = b => `<span class="rp-kick">${b.name}${b.info ? info(b.info, b.infoT || b.name) : ""}</span>`;
  const doorTo = m => H(`<div class="rp-door" data-go="${m}" data-label="Methods & data"><div><b>Methods &amp; data</b><span>Every number, how it is calculated, download</span></div><i>›</i></div>`);
  const headOf = d => `<header class="rp-head"><span class="rp-k">${d.kind || "Treatment report"}</span><b class="rp-t">${d.name}</b>`
    + `<span class="rp-s">${d.sub}</span></header>`
    + `<p class="rp-q">Your data is part of this report.</p>`;

  /* ---------- the charts (big = Story, Artikel, open tile; small = Kernaussagen) ---------- */
  const LO = -0.3, HI = 0.8, P = v => ((Math.min(HI, Math.max(LO, v)) - LO) / (HI - LO) * 100).toFixed(1);   // clamped: a range past the edge stops at it
  /* dot-and-range rows [label, dot, lo, hi, word]; o.mid draws the quiet "noticeable" marker (the smallest change people notice).
     Big (Story, Artikel, open tile): one line per row, a label column (label, the word under it) and the track, both centred on
     the row's middle; the label column is as wide as its longest label, at most 42 %. The "no change" line (and the "noticeable"
     line) is drawn once over all rows of the track column, so it runs through the row separators; the axis sits under the track.
     Small (Kernaussagen): the compact grid as before, a dashed line per row. */
  function effects(EFF, small, o){
    const mid = o && o.mid != null ? o.mid : null, n = EFF.length;
    const aria = (o && o.aria) || "Change after starting, per symptom";
    const dotRange = (d,lo,hi) => `<i class="rp-ci${hi > HI ? " cr" : ""}" style="left:${P(lo)}%;width:${hi > HI ? `calc(${(P(hi)-P(lo)).toFixed(1)}% - 8px)` : (P(hi)-P(lo)).toFixed(1) + "%"}"></i><i class="rp-d" style="left:${P(d)}%"></i>`;
    const axis = mid != null
      ? `<div class="rp-ax m"><span class="nl" style="left:${P(0)}%">no change</span><span class="ml" style="left:${P(mid)}%">noticeable</span><span class="r">better</span></div>`
      : `<div class="rp-ax"><span style="left:${P(0)}%">no change</span><span class="r">better</span></div>`;
    if(!small){
      const rows = EFF.map(([l,d,lo,hi,w], i) => `<div class="rp-fr${/no clear/.test(w) ? " g" : ""}${w ? "" : " nw"}" style="grid-row:${i+1}">`
        + `<span class="rp-fl"><b>${l}</b>${w ? `<span class="rp-w">${w}</span>` : ""}</span><span class="rp-ft">${dotRange(d,lo,hi)}</span></div>`).join("");
      return `<div class="rp-fp bg" role="img" aria-label="${aria}">`
        + `<span class="rp-zc" style="grid-row:1 / ${n+1}"><i class="rp-z" style="left:${P(0)}%"></i>${mid != null ? `<i class="rp-mid" style="left:${P(mid)}%"></i>` : ""}</span>`
        + rows + axis.replace(`<div class="rp-ax`, `<div style="grid-row:${n+1}" class="rp-ax`) + `</div>`;
    }
    const rows = EFF.map(([l,d,lo,hi,w]) => `<div class="rp-fr${/no clear/.test(w) ? " g" : ""}"><span class="rp-fl"><b>${l}</b><span class="rp-w">${w}</span></span>`
      + `<span class="rp-ft"><i class="rp-z" style="left:${P(0)}%"></i>${mid != null ? `<i class="rp-mid" style="left:${P(mid)}%"></i>` : ""}${dotRange(d,lo,hi)}</span></div>`).join("");
    if(mid != null) return `<div class="rp-fp" role="img" aria-label="${aria}">${rows}${axis}</div>`;
    return `<div class="rp-fp sm" role="img" aria-label="${aria}">${rows}`
      + `<div class="rp-ax"><i></i><div class="rp-axt"><span style="left:${P(0)}%">no change</span><span class="r">better</span></div></div></div>`;
  }
  /* one word scale for every dot-and-range row (same thresholds everywhere): the interval decides "no clear change", the dot the size */
  const word = (d, lo) => lo <= 0 ? "no clear change" : d < 0.5 ? "small improvement" : d < 0.8 ? "medium improvement" : "large improvement";
  const fx = (rows, o) => small => effects(rows.map(r => r.length > 4 ? r : [...r, o && o.noWords ? "" : word(r[1], r[2])]), small, o);
  /* a line on a 300 × h box (no y numbers); x labels as [index, text]; o.mark one dashed mark, o.marks several */
  function line(v, o){
    const n = v.length, W = 300, h = o.h, min = o.min, max = o.max, pad = 6;
    const X = i => i * W / (n - 1), Y = y => pad + (1 - (y - min) / (max - min)) * (h - 2 * pad);
    let d;
    if(o.step){ d = `M0,${Y(v[0]).toFixed(1)}`; for(let i = 1; i < n; i++) d += ` H${X(i).toFixed(1)} V${Y(v[i]).toFixed(1)}`; }
    else d = v.map((y,i) => (i ? "L" : "M") + X(i).toFixed(1) + "," + Y(y).toFixed(1)).join(" ");
    const area = o.zero ? `${d} V${Y(0).toFixed(1)} H0 Z` : `${d} V${h} H0 Z`;
    const mk = (o.marks || (o.mark != null ? [o.mark] : [])).map(m => `<line class="rp-mk" x1="${X(m)}" x2="${X(m)}" y1="0" y2="${h}"/>`).join("");
    const lab = o.x.map(([i,t]) => `<span style="left:${(X(i)/W*100).toFixed(1)}%"${i===0?' class="l"':i===n-1?' class="r"':""}>${t}</span>`).join("");
    const yl = o.zero ? (o.yl ? `<span class="rp-yl t">better ↑</span><span class="rp-yl bz" style="top:${(Y(0)/h*100).toFixed(1)}%">no change</span>` : "")
      : o.yl ? `<span class="rp-yl t">better ↑</span><span class="rp-yl b" style="top:${(Y(0)/h*100).toFixed(1)}%">no change</span>` : "";
    const zl = o.zero ? `<line class="rp-zl" x1="0" x2="${W}" y1="${Y(0).toFixed(1)}" y2="${Y(0).toFixed(1)}"/>` : "";
    const end = o.end ? `<b class="rp-end" style="top:${(Y(v[n-1])/h*100).toFixed(1)}%">${o.end}</b>` : "";
    return `<div class="rp-ln${o.small?" sm":""}" role="img" aria-label="${o.aria}"><div class="rp-lnb" style="height:${h}px">`
      + `<svg viewBox="0 0 ${W} ${h}" preserveAspectRatio="none"><path class="rp-ar" d="${area}"/>${zl}${mk}<path class="rp-l" d="${d}"/></svg>${yl}${end}</div>`
      + `<div class="rp-lx">${lab}</div></div>`;
  }
  /* bars 0–100 %: rows [label, percent, value label?]; o.cnt = counts as value labels (wider column) */
  const sideOf = (rows, o) => small => `<div class="rp-hb${small?" sm":""}${o && o.cnt?" cnt":""}" role="img" aria-label="Side effects people reported">` + rows.map(([l,v,t]) =>
      `<div class="rp-hr"><span class="rp-hl">${l}</span><span class="rp-ht"><i style="width:${v}%"></i></span><b>${t || v + " %"}</b></div>`).join("") + `</div>`;
  /* paired bars 0–100 %: rows [label, a, b] with a visible key */
  const pairOf = (rows, ka, kb) => () => `<div class="rp-pb" role="img" aria-label="Side effects on ${ka} and ${kb}">`
    + `<div class="rp-key"><span><i></i>${ka}</span><span class="b"><i></i>${kb}</span></div>` + rows.map(([l,a,b]) =>
      `<div class="rp-pr"><span class="rp-hl">${l}</span><span class="rp-ht"><i style="width:${a}%"></i></span><b>${a} %</b>`
      + `<span class="rp-ht b"><i style="width:${b}%"></i></span><b class="b">${b} %</b></div>`).join("") + `</div>`;
  const LEVELS = ["Very low","Low","Moderate","High"];
  const scaleOf = lv => small => `<div class="rp-sc${small?" sm":""}" role="img" aria-label="Evidence: ${LEVELS[lv].toLowerCase()}">${LEVELS.map((t,i) =>
    `<div class="${i===lv?"on":""}"><i></i><span>${t}</span></div>`).join("")}</div>`;
  /* distribution of the individual changes: bins [lower edge, people], width 0.2. Bars from o.mid on are coloured; a thin bracket
     over exactly those bars carries the label (o.label, default "noticeable change"); no threshold or zero lines. Optional "You"
     line, its label under the axis. The bracket is placed with the bars' own flex geometry (gap 3px), so it meets their edges. */
  function dist(bins, o){
    const lo = bins[0][0], hi = bins[bins.length-1][0] + 0.2, X = v => ((v - lo) / (hi - lo) * 100).toFixed(1);
    const max = Math.max(...bins.map(b => b[1])), n = bins.length, G = 3;
    const on = bins.map(([e]) => e >= o.mid - 1e-9), a = on.indexOf(true), b = on.lastIndexOf(true);
    const bars = bins.map(([e,c], i) => `<i class="${on[i] ? "on" : ""}" style="height:${(c / max * 100).toFixed(1)}%"></i>`).join("");
    const edge = i => `calc((100% - ${(n-1)*G}px) * ${i}/${n} + ${i*G}px)`;   // left edge of bar i
    const br = a < 0 ? "" : `<div class="rp-dbr"><span style="left:${edge(a)};width:calc((100% - ${(n-1)*G}px) * ${b-a+1}/${n} + ${(b-a)*G}px)"><b>${o.label || "noticeable change"}</b></span></div>`;
    return `<div class="rp-ds" role="img" aria-label="${o.aria}">${br}`
      + `<div class="rp-db">${bars}` + (o.you != null ? `<s class="rp-dy" style="left:${X(o.you)}%"></s>` : "") + `</div>`
      + `<div class="rp-dx"><span class="l">worse</span><span style="left:${X(0)}%">no change</span>`
      + (o.you != null ? `<span class="y" style="left:${X(o.you)}%">You</span>` : "") + `<span class="r">better →</span></div></div>`;
  }
  /* two separate time courses side by side (different people: those who started, those who stopped), same y scale, a gap between */
  const halves = (a, b, o) => () => `<div class="rp-hv" role="img" aria-label="${o.aria}">`
    + [[a, true], [b, false]].map(([x, yl]) => `<div><span class="rp-hvt">${x.label}</span>`
      + line(x.v, {h:o.h, min:o.min, max:o.max, yl, zero:true, x:x.x, mark:x.mark, aria:x.label}) + `</div>`).join("") + `</div>`;
  /* progress towards the threshold (the Collecting card): neutral outlined bar, end mark, capped at 100 % */
  const progress = p => `<div class="rp-pg"><div class="rp-pgt"><span class="rp-pgb"><i style="width:${Math.min(100, p.now / p.need * 100).toFixed(1)}%"></i></span><b class="rp-pge">${p.need}</b></div>`
    + `<span class="rp-pgn">${p.words || `${p.now} of ${p.need} people so far`}</span></div>`;   // p.words: a block's own progress sentence (Sleep)
  /* compact check rows inside the Evidence card: name, one sentence, a mini dot-and-range chart */
  const mini = rows => `<div class="rp-mi">` + rows.map(([l,d,lo,hi,g]) => `<span class="rp-mil">${l}</span><span class="rp-ft${g?" g":""}"><i class="rp-z" style="left:${P(0)}%"></i>`
    + `<i class="rp-ci" style="left:${P(lo)}%;width:${(P(hi)-P(lo)).toFixed(1)}%"></i><i class="rp-d" style="left:${P(d)}%"></i></span>`).join("") + `</div>`;
  const checks = cs => `<div class="rp-cks">` + cs.map(c => `<div class="rp-ck"><b>${c.name}</b><p>${c.say}</p>${c.chart}</div>`).join("") + `</div>`;

  /* ================= the definitions ================= */
  /* ---------- HBOT · medium data ---------- */
  const HBOT = { key:"hbot", name:"HBOT", sub:"Hyperbaric oxygen therapy<br>340 people · updated 2 days ago", methods:"v2/share-hbot-methods",
    ids:["v2/share-study-hbot", "v2/share-new-hbot"],
    why:"Proposal (30 Nov 2026): the treatment report of HBOT, showcase “medium data”. Two layers: a calm Report (blocks in a fixed order; a block appears only once its data threshold is reached, blocks below it wait in a Collecting card) and one door to Methods &amp; data with every number and method name. Styles “Report: Layout” switches A–D for HBOT; “Bisher” shows the page of 26 Nov.",
    concept:["<b>Reached:</b> Effects, Onset &amp; duration, Side effects, Staying on it, Evidence (low).", "<b>Collecting:</b> Responders, Dose and Groups wait in one card right before Evidence, one progress line each (thresholds: ANALYSIS.md section 7, 50 per group; Responders and Dose 50, assumed)."],
    colAt:"evidence",   // the Collecting card stands directly before the Evidence card
    collecting:{ sec:"notyet", say:"Responders, Dose and Groups need more people.", each:true,
      rule:"Until then nothing is calculated for them." },
    blocks:[
    {id:"effects", name:"Effects", sec:"effects", need:50, now:210, say:"Fatigue and cognition were a little better after people started.",
      chart:fx([["Fatigue",0.42,0.24,0.60],["Cognition",0.30,0.06,0.54],["PEM",0.18,-0.08,0.44],["Sleep",0.08,-0.18,0.34]]),
      title:"Change after starting", help:"Dot: average change, before vs. after starting. Line: the range the true value probably lies in.",
      extra:"Pain, mood: not enough data yet.", key:"2 of 4 symptoms", keyN:"a little better after starting"},
    {id:"onset", name:"Onset & duration", sec:"onset", need:50, now:210, say:"The change began about two weeks after starting.",
      chart:small => line([0,0,0,0,.04,.12,.22,.32,.38,.42,.42], {h:small?52:170, min:-0.04, max:0.5, mark:3, small, yl:true,
        x:[[3,"Start"],[5,"Week 2"],[9,"Week 6"]], aria:"Average fatigue change, lined up at the first session"}),
      title:"Change in fatigue after the first session", help:"Average change in fatigue of 210 people, lined up at each person’s first session. Higher is better.",
      extra:"How long it lasts after stopping: not enough data yet.", key:"~2 weeks", keyN:"until the change began"},
    {id:"side", name:"Side effects", sec:"side", need:50, now:210, say:"Ear pressure was reported most often.", chart:sideOf([["Ear pressure",18],["Tired after session",12],["Headache",6]]),
      title:"Side effects people reported", help:"Share of the 340 people who reported it. Reported means: people believe HBOT caused it.",
      key:"18 %", keyN:"reported ear pressure"},
    {id:"stay", name:"Staying on it", sec:"stay", need:50, now:340, say:"After six months, 7 of 10 people were still doing HBOT.",
      chart:small => line([100,96,90,84,79,74,70], {h:small?52:170, min:0, max:104, step:true, end:"70 %", small,
        x:[[0,"Start"],[3,"3 months"],[6,"6 months"]], aria:"Share still doing HBOT by month, 100 % to 70 %"}),
      title:"Still doing HBOT", help:"Share of people who had not stopped, by time since their first session.",
      key:"7 of 10", keyN:"still doing it after 6 months"},
    {id:"evidence", name:"Evidence", sec:"evidence", need:50, now:210, say:"Low", big:"Low", bigSub:"for fatigue", chart:scaleOf(1), title:"How certain is this?", ev:true,
      help:"Same people, before and after they started. Observed in daily life, not yet tested blinded. 210 people with data before and after starting.",
      last:"A signal, not proof.", key:"Low", keyN:"for fatigue: a signal, not proof",
      st:"The evidence for fatigue is low: observed in daily life, not yet tested blinded.", short:"Same people, before and after they started. 210 people with data before and after starting."},
    /* waiting blocks: below their threshold, so they stand in the Collecting card. now = DEMO numbers */
    {id:"who", name:"Responders", need:50, now:31, words:"Responders: 31 of 50 people with a suitable questionnaire."},   // 50 people: assumed (not in ANALYSIS.md)
    {id:"dose", name:"Dose", need:50, now:22, words:"Dose: the smallest dose level has 22 of 50 people."},   // 50 per dose level: assumed
    {id:"groups", name:"Groups", need:50, now:27, words:"Groups: the smallest group has 27 of 50 people."},   // 50 per group: ANALYSIS.md section 7
  ]};

  /* ---------- Rapamycin · too little data: still collecting. Logged as needed, so no "Staying on it" block (no continuous use) ---------- */
  const RAPA = { key:"rapamycin", name:"Rapamycin", sub:"64 people · since Aug 2026", methods:"v2/share-rapamycin-methods",
    ids:["v2/share-study-rapamycin"],
    why:"Proposal (30 Nov 2026): the treatment report of Rapamycin, showcase “too little data”: side effects wait for the same threshold as the effects, so nothing is reached yet. Two layers: a calm Report (blocks in a fixed order; a block appears only once its data threshold is reached, blocks below it wait in a Collecting card) and one door to Methods &amp; data with every number and method name. Only Story; “Bisher” shows the page of 26 Nov.",
    concept:["<b>Collecting first:</b> no effect can be stated, so the card with the progress towards 50 people leads.", "<b>Nothing reached yet:</b> side effects wait for the same threshold as the effects (50 people with data before and after a dose), so the report is the Collecting card and the door.", "Logged as needed: no Staying on it block."],
    collecting:{ sec:"notyet", say:"Not enough data yet to say anything about an effect.",
      rule:"Effects, Onset & duration and Side effects appear once 50 people have enough check-ins before and after a dose. Until then nothing is estimated.",
      extra:"How certain the result is shows up together with the effects." },
    blocks:[   /* now = people with enough check-ins before and after a dose (side effects wait for the same threshold) */
    {id:"effects", name:"Effects", need:50, now:18},
    {id:"onset", name:"Onset & duration", need:50, now:18},
    {id:"side", name:"Side effects", sec:"side", need:50, now:18},
    {id:"evidence", name:"Evidence", need:50, now:18},
  ]};

  /* ---------- Naltrexon · many data ---------- */
  const NAL_BINS = [[-0.6,2],[-0.4,4],[-0.2,7],[0,12],[0.2,15],[0.4,17],[0.6,14],[0.8,11],[1.0,7],[1.2,4],[1.4,3]];   // Responders: [lower edge, people]
  const NAL = { key:"naltrexon", name:"Naltrexon", sub:"Low-dose naltrexone<br>1,240 people · 96 in blinded trials", methods:"v2/share-naltrexon-methods",
    ids:["v2/share-study-naltrexon"],
    why:"Proposal (30 Nov 2026): the treatment report of Naltrexon, showcase “many data”. Two layers: a calm Report (blocks in a fixed order; a block appears only once its data threshold is reached, blocks below it wait in a Collecting card) and one door to Methods &amp; data with every number and method name. Only Story; “Bisher” shows the page of 26 Nov.",
    concept:["<b>Eight blocks reached</b>, from blinded trials (Effects, Responders, Side effects, Evidence) and observed data (Onset, Dose, Groups, Staying on it).", "<b>You</b> appears once: your own blinded trial in the distribution.", "<b>Evidence</b> holds three checks: expectation, kinds of measurement, other studies."],
    blocks:[
    {id:"effects", name:"Effects", sec:"effects", need:50, now:96, say:"Fatigue, PEM and cognition improved a little vs. placebo.",
      chart:fx([["Fatigue",0.46,0.30,0.62],["PEM",0.31,0.12,0.50],["Cognition",0.24,0.05,0.43],["Pain",0.12,-0.07,0.31],["Mood",0.08,-0.11,0.27],["Sleep",0.03,-0.16,0.22]],
        {aria:"Change on Naltrexon weeks vs. placebo weeks, per symptom"}),
      help:`Blinded trials${info("v2/share-naltrexon-info-blinded", "Blinded trial")} · 96 people. Dot: average difference to placebo weeks. Line: the range the true value probably lies in.`,   // (i) inline after its term
      extra:"Breathing, anxiety: not enough data yet."},
    /* NOTE: bins, threshold (0.2) and the "You" value (0.72) are still the old standardised (SMD) demo values; they are shown without
       axis numbers, while the text speaks of FSS-9 points. Replace with FSS-9 point bins and its MID when real data exists. */
    {id:"who", name:"Responders", sec:"responders", info:"v2/share-naltrexon-info-responders", infoT:"Responders", need:50, now:96, say:"About 3 of 4 people had a change in fatigue they could notice.",
      chart:() => dist(NAL_BINS, {mid:0.2, you:0.72,
        aria:"How many people had which change on the fatigue questionnaire, blinded trials; the coloured bars under the bracket: a noticeable change; a line marks You"}),
      help:"Each bar: how many of the 96 people in blinded trials had a change of that size on the fatigue questionnaire FSS-9. Coloured bars: at least the smallest change people notice.",
      extra:"You: your own blinded trial in May showed a larger change than the average. The result of one person is uncertain."},
    {id:"onset", name:"Onset & duration", sec:"onset", need:50, now:340, say:"The change built up over the first weeks after starting and was gone about three weeks after stopping.",
      chart:halves({label:"weeks after starting", v:[0,.05,.18,.32,.45,.52,.55,.55], x:[[1,"0"],[3,"2"],[5,"4"],[7,"6"]]},
                   {label:"weeks after stopping", v:[.55,.40,.15,.05,0], x:[[0,"0"],[1,"1"],[2,"2"],[3,"3"]]},
                   {h:160, min:-0.16, max:0.66, aria:"Average fatigue change after starting and after stopping"}),
      help:"Average change in fatigue, lined up at each person’s start (1,020 people) and, separately, at the stop of the 340 people who stopped. Higher is better. Observed in daily life, not blinded."},
    {id:"dose", name:"Dose", sec:"dose", need:50, now:110, say:"From 1.5 mg a day, the change was somewhat larger.",
      chart:fx([["0.5 mg",0.30,0.14,0.46],["1 mg",0.42,0.30,0.54],["1.5 mg",0.55,0.43,0.67],["3 mg",0.60,0.46,0.74],["4.5 mg",0.62,0.40,0.84]],
        {aria:"Change in fatigue by daily dose", noWords:true}),
      help:"Change in fatigue before vs. after starting, per daily dose · 1,020 people.",
      extra:"Observed in daily life: people chose their dose themselves, so sicker people may take less."},
    {id:"groups", name:"Groups", sec:"groups", need:50, now:410, say:"The change in fatigue was smaller in people with severe ME/CFS.",
      chart:fx([["Mild or moderate",0.58,0.46,0.70],["Severe",0.38,0.22,0.54]], {aria:"Change in fatigue by severity"}),
      help:"Change in fatigue before vs. after starting, per group · observed in daily life, 1,020 people.",
      extra:"Illness duration and age made no clear difference."},
    {id:"side", name:"Side effects", sec:"side", need:50, now:96, say:"Vivid dreams were reported twice as often on Naltrexon weeks as on placebo weeks.",
      chart:pairOf([["Vivid dreams",18,9],["Sleep problems",14,6],["Headache",11,10],["Nausea",5,4]], "Naltrexon weeks", "placebo weeks"),
      help:"Share of the 96 people in blinded trials who reported it. Reported means: people believe Naltrexon caused it. Headache was reported about as often on placebo weeks."},
    {id:"stay", name:"Staying on it", sec:"stay", need:50, now:1240, say:"After six months, about 3 of 4 people were still taking Naltrexon.",
      chart:() => line([100,96,91,86,82,78,74], {h:170, min:0, max:104, step:true, end:"74 %",
        x:[[0,"Start"],[3,"3 months"],[6,"6 months"]], aria:"Share still taking Naltrexon by month, 100 % to 74 %"}),
      help:"Share of the 1,240 people who had not stopped, by time since they started."},
    {id:"evidence", name:"Evidence", sec:"evidence", need:50, now:96, big:"Moderate", bigSub:"for fatigue", chart:scaleOf(2),
      help:"Blinded trials: the same person had Naltrexon weeks and placebo weeks, 96 people. Side effects may have shown some people which weeks were Naltrexon, so not High.",
      more:checks([
        {name:"Expectation", say:"In daily life, when people knew what they took, the change looked only slightly larger than in blinded trials.",
          chart:mini([["Daily life",0.52,0.41,0.63],["Blinded",0.46,0.30,0.62]])},
        {name:"Kinds of measurement", say:"Questionnaires and check-ins agree; the games show little change. Observed in daily life.",
          chart:mini([["Questionnaires",0.52,0.41,0.63],["Check-ins",0.49,0.40,0.58],["Games",0.08,-0.06,0.22,1]])},
        {name:"Other studies", say:"Published trials point in the same direction.",
          chart:`<p class="rp-ckn">2 published trials, 240 people.</p>`}]) + `<p class="rp-x">Small charts: dashed line = no change, further right = better.</p>`,
      last:"A signal, not proof."},
  ]};

  /* ---------- the two term sheets of the Naltrexon report: the (i) after a term opens one (render.js `info`, the pattern of
     trials/term-*: half sheet, title, ×, one explain card). The picture is plain HTML here (render.js's XP holds only SVG pictures). ---------- */
  const termSheet = (id, title, pic, n, why) => V2({ id, area:"Share", status:"idea", sheet:"half", fit:true, title:"Vorschlag · Sharing, Naltrexon report: term " + title.toLowerCase(), why,
    w:[ {t:"shead", left:"", l:title, right:"×", goRight:"back"},
        H(`<div class="xp rp-xp">${pic}<div class="xp-t"><span class="n">${n}</span></div></div>`) ]});
  const weeks = (lab, cells) => `<span class="rp-wkl">${lab}</span><div class="rp-wkr">${cells}</div>`;
  termSheet("v2/share-naltrexon-info-blinded", "Blinded trial",
    `<div class="rp-wk" role="img" aria-label="Eight weeks: Naltrexon and placebo in a mixed order; people did not know which was which">`
      + `<div class="rp-key"><span><i></i>Naltrexon</span><span class="b"><i></i>placebo</span></div>`
      + weeks("Each week: what people took", [..."NPPNPNNP"].map(c => `<i class="${c === "N" ? "n" : "p"}">${c}</i>`).join(""))
      + weeks("What they knew", `<i class="q">?</i>`.repeat(8)) + `</div>`,
    "People did not know which weeks were Naltrexon and which were placebo. Their own weeks are compared with each other.",
    "Proposal (30 Nov 2026): the (i) after “Blinded trials” in the help line of Naltrexon's Effects card. A key, then eight weeks: what people took (N = Naltrexon in the report colour, P = placebo grey) and what they knew (all the same, “?”).");
  termSheet("v2/share-naltrexon-info-responders", "Responders",
    `<div class="rp-rs">` + dist(NAL_BINS, {mid:0.2, label:"responders", aria:"Bars of people by size of change; the coloured bars under the bracket: responders"}) + `</div>`,
    "A responder is a person whose change reached at least the smallest change people notice, here on the fatigue questionnaire FSS-9.",
    "Proposal (30 Nov 2026): the (i) after the kicker of Naltrexon's Responders card. The card's own chart in small (without “You”): the bars of a noticeable change in the report colour, under a bracket “responders” (no threshold line).");

  /* ================= symptom reports (people × measurements, descriptive only; ANALYSIS.md section 6 "Symptom reports") =================
     Same engine and card anatomy as the treatment reports. Blocks: Distribution, Groups, Time course, Data (instead of Evidence).
     Thresholds: Distribution 20 people ("any display from 20 people", ANALYSIS.md section 7), Groups 50 per group (section 7);
     Time course 50 people with at least 6 months of data (assumed, not in ANALYSIS.md). */
  /* histogram of a score: bins [lower edge, people], equal width, covering o.min..o.max; o.ticks axis numbers; o.you = a "You"
     marker line, its label above the bars (never a number, never a judgement) */
  /* small cells: under 50 people, equal-width bins are widened (widths that divide the scale) until every non-empty bar
     holds at least 3 people, so no bar next to the "You" marker stands for one or two people. scores = one value per person */
  function widen(scores, min, max){
    const span = max - min, ws = []; for(let w = 1; w <= span; w++) if(span % w === 0) ws.push(w);
    for(const w of ws){ const b = Array.from({length:span / w}, (_, i) => [min + i * w, 0]);
      scores.forEach(v => b[Math.min(b.length - 1, Math.floor((v - min) / w))][1]++);
      if(b.every(([, c]) => c === 0 || c >= 3)) return b; }
  }
  function hist(bins, o){
    const X = v => ((v - o.min) / (o.max - o.min) * 100).toFixed(1), max = Math.max(...bins.map(b => b[1]));
    return `<div class="rp-hg" role="img" aria-label="${o.aria}"><div class="rp-db">`
      + bins.map(([,c]) => `<i class="on" style="height:${(c / max * 100).toFixed(1)}%"></i>`).join("")
      + (o.you != null ? `<s class="rp-dy" style="left:${X(o.you)}%"></s><span class="rp-hy" style="left:${X(o.you)}%">You</span>` : "") + `</div>`
      + `<div class="rp-dx">${o.ticks.map(t => `<span style="left:${X(t)}%">${t}</span>`).join("")}</div></div>`;
  }
  /* average per group with its range (middle half of the group) on the score axis; groups = [[heading, [[label, people, mean, q1, q3]]]];
     a quiet dotted marker for the average of everyone instead of a "no change" line; axis numbers only under the last group */
  function groupRows(groups, o){
    const X = v => ((v - o.min) / (o.max - o.min) * 100).toFixed(1);
    return `<div class="rp-gs" role="img" aria-label="${o.aria}">` + groups.map(([h, rows], gi) => { const n = rows.length, last = gi === groups.length - 1;
      return `<p class="rp-gt">${h}</p><div class="rp-fp bg">`
        + `<span class="rp-zc" style="grid-row:1 / ${n+1}"><i class="rp-mid" style="left:${X(o.avg)}%"></i>${gi === 0 && o.avgL ? `<span class="rp-al" style="left:${X(o.avg)}%">${o.avgL}</span>` : ""}</span>`
        + rows.map(([l, p, m, a, b], i) => `<div class="rp-fr" style="grid-row:${i+1}"><span class="rp-fl"><b>${l}</b><span class="rp-gn">${p.toLocaleString("en-US")} people</span></span>`
          + `<span class="rp-ft"><i class="rp-ci" style="left:${X(a)}%;width:${(X(b) - X(a)).toFixed(1)}%"></i><i class="rp-d" style="left:${X(m)}%"></i></span></div>`).join("")
        + (last ? `<div class="rp-ax" style="grid-row:${n+1}">${o.ticks.map(t => `<span style="left:${X(t)}%">${t}</span>`).join("")}</div>` : "") + `</div>`; }).join("") + `</div>`;
  }
  /* a figure row for the Data card: [[number, label]] */
  const figs = items => () => `<div class="rp-dg">${items.map(([n, l]) => `<div><b>${n}</b><span>${l}</span></div>`).join("")}</div>`;
  /* the time course on the score axis: line() without y numbers, so the two ends of the scale are written at the left */
  const course = (v, o) => () => line(v, {h:90, min:o.min, max:o.max, end:o.end, x:o.x, aria:o.aria})
    .replace(/<path class="rp-ar"[^>]*\/>/, "").replace(`</svg>`, `</svg><span class="rp-yk t">${o.top}</span><span class="rp-yk b">${o.bottom}</span>`);

  /* ---------- Fatigue · FSS-9 · 4,100 people: all four blocks. Distribution and age groups from v2/share-how-fatigue;
     ranges, illness duration, severity and the time course are DEMO numbers made up for the prototype ---------- */
  const FSS_BINS = [[1,10],[1.5,25],[2,45],[2.5,80],[3,130],[3.5,190],[4,290],[4.5,410],[5,600],[5.5,760],[6,800],[6.5,760]];
  const FAT = { key:"fatigue", kind:"Symptom report", name:"Fatigue", sub:"Fatigue Severity Scale (FSS-9)<br>4,100 people · last 4 weeks", methods:"v2/share-symptom-fatigue-methods",
    ids:["v2/share-symptom-fatigue"], always:true, instrument:"FSS-9",
    why:"Proposal (30 Nov 2026): the symptom report of fatigue (people × measurements), in the same report model as the treatment reports. Descriptive only: how the score is spread, by group, over time, and who is in the data. Four blocks, all above their threshold.",
    concept:["<b>Distribution</b> from 20 people, <b>Groups</b> from 50 per group (ANALYSIS.md section 7); <b>Time course</b> from 50 people with 6 months (assumed).", "<b>Data</b> instead of Evidence: who is in here, said in visible text.", "<b>You</b> only as a marker in the distribution, no judgement."],
    blocks:[
    {id:"dist", name:"Distribution", sec:"dist", need:20, now:4100, say:"More than half of the people score between 5 and 6.5 on the fatigue questionnaire.",
      chart:() => hist(FSS_BINS, {min:1, max:7, ticks:[1,2,3,4,5,6,7], you:5.8, aria:"How many people have which FSS-9 score, 1 to 7; a line marks You"}),
      help:"Each bar: how many of the 4,100 people had an FSS-9 score in that range in the last 4 weeks. The scale runs from 1 to 7; lower means less fatigue. The line marks your last score."},
    {id:"groups", name:"Groups", sec:"groups", need:50, now:390, say:"Scores were higher in people with severe ME/CFS.",   // now = people in the smallest group shown
      chart:() => groupRows([
        ["Severity", [["Mild",1150,4.7,4.0,5.4],["Moderate",2240,5.6,5.1,6.1],["Severe",710,6.2,5.8,6.6]]],   // demo
        ["Illness duration", [["Under 2 years",520,5.2,4.5,5.9],["2 to 5 years",1180,5.4,4.8,6.0],["5 to 10 years",1260,5.5,4.9,6.2],["10 years or more",1140,5.6,5.0,6.3]]],   // demo
        ["Age", [["18 to 29",610,5.1,4.4,5.8],["30 to 44",1720,5.4,4.8,6.1],["45 to 59",1380,5.6,5.0,6.2],["60 and older",390,5.5,4.9,6.1]]]],
        {min:3, max:7, avg:5.4, avgL:"All 5.4", ticks:[3,4,5,6,7], aria:"Average FSS-9 score with the middle half, by severity, illness duration and age; axis 3 to 7"}),   // axis from 3: all values lie above 4
      help:"Dot: average FSS-9 score of the group. Line: where the middle half of the group lies. Dotted line: the average of everyone, 5.4. Higher means more fatigue. The axis starts at 3. Only groups of 50 or more people."},
    {id:"course", name:"Time course", sec:"course", need:50, now:1240, say:"On average, scores stayed about the same over the first year in the app.",   // demo
      chart:course([5.5,5.5,5.4,5.4,5.4,5.3,5.4,5.3,5.3,5.3,5.4,5.3,5.3], {min:1, max:7, top:"7", bottom:"1", end:"5.3",
        x:[[0,"Joined"],[6,"6 months"],[12,"12 months"]], aria:"Average FSS-9 score by months since joining, about 5.4 throughout"}),
      help:"Average FSS-9 score of the 1,240 people who have answered for at least 6 months, by months since they joined. Lower means less fatigue."},
    {id:"data", name:"Data", sec:"data", need:20, now:4100, say:"4,100 people answered the fatigue questionnaire.",
      chart:figs([["4,100","people"],["18,600","questionnaires"],["Mar 2025","first data"]]),
      help:"People who use the app and share. Not a sample of all people with ME/CFS."},
  ]};

  /* ---------- Sleep · PSQI (the sleep questionnaire of screens/questionnaires/plan-instruments.js) · pilot, 20 people:
     Distribution and Data shown; Groups and Time course wait in the Collecting card. DEMO numbers ---------- */
  /* one PSQI score per person (demo); widen() makes the bars 3 points wide (1 point would leave bars of 1 or 2 people).
     Statistics on the Methods page computed from these: mean 9.65, SD 3.92, median 9.5, quartiles 6.75 and 12.25; 13 of 20 between 6 and 15 */
  const SLEEP_SCORES = [4,5,5,5,6,7,7,8,8,9,10,10,11,11,12,13,14,15,16,17];
  const SLP = { key:"sleep", kind:"Symptom report", name:"Sleep", sub:"Pittsburgh Sleep Quality Index (PSQI)<br>20 people · last month", methods:"v2/share-symptom-sleep-methods",
    ids:["v2/share-symptom-sleep"], always:true, instrument:"PSQI", colAt:"data",
    why:"Proposal (30 Nov 2026): the symptom report of sleep at pilot size (20 people). Distribution and Data are above their threshold; Groups and Time course wait in the Collecting card.",
    concept:["<b>Shown:</b> Distribution (from 20 people), Data.", "<b>Collecting:</b> Groups (50 per group), Time course (50 people with 6 months, assumed)."],
    collecting:{ sec:"notyet", say:"Groups and the time course need more people.", each:true,   // one progress line per waiting block
      rule:"Until then nothing is calculated for them." },
    blocks:[
    {id:"dist", name:"Distribution", sec:"dist", need:20, now:20, say:"Most people score between 6 and 15 on the sleep questionnaire.",
      chart:() => hist(widen(SLEEP_SCORES, 0, 21), {min:0, max:21, ticks:[0,3,6,9,12,15,18,21], you:10, aria:"How many people have which PSQI score, 0 to 21; a line marks You"}),
      help:"Each bar: how many of the 20 people had a PSQI score in that range in the last month. The scale runs from 0 to 21; lower means better sleep. The line marks your last score."},
    {id:"groups", name:"Groups", need:50, now:4, words:"Groups: the smallest group has 4 of 50 people."},   // now = people in the smallest group
    {id:"course", name:"Time course", need:50, now:0, words:"Time course: 0 of 50 people have answered for at least 6 months."},
    {id:"data", name:"Data", sec:"data", need:20, now:20, say:"20 people answered the sleep questionnaire.",
      chart:figs([["20","people"],["46","questionnaires"],["Sep 2026","first data"]]),
      help:"The sleep questionnaire was added in Sep 2026. People who use the app and share. Not a sample of all people with ME/CFS."},
  ]};
  /* ================= correlation report (two measurements and how they move together; descriptive only) =================
     Steps and PEM: two blocks (Time lag, Data), both from 50 people who share steps and check in on PEM. The four lag values
     reuse the old page v2/share-together-steps (3.1, 3.5, 4.4); "3 days later" (3.8) and the ordinary-day level (3.0) are DEMO */
  /* bars of the average PEM score per day after a day with more steps; o.ref = the level after an ordinary day (dashed line),
     o.max = top of the 0-based scale; the highest bar in the report colour, the others lighter; value written above each bar */
  const lagBars = (rows, o) => () => { const Y = v => (v / o.max * 100).toFixed(1), top = Math.max(...rows.map(r => r[1]));
    return `<div class="rp-lag" role="img" aria-label="${o.aria}"><div class="rp-lgp">`
      + `<i class="rp-lgr" style="bottom:${Y(o.ref)}%"></i>`
      + `<div class="rp-lgb">${rows.map(([, v]) => `<div><b>${v.toFixed(1)}</b><i class="${v === top ? "on" : ""}" style="height:${Y(v)}%"></i></div>`).join("")}</div></div>`
      + `<div class="rp-lgx">${rows.map(([l]) => `<span>${l}</span>`).join("")}</div><div class="rp-lgk"><i></i>${o.refL}</div></div>`; };
  const COR = { key:"steps-pem", kind:"Correlation report", name:"Steps and PEM", sub:"Steps from Apple Health · PEM check-ins · 3,900 people", methods:"v2/share-correlation-steps-methods",
    ids:["v2/share-correlation-steps"], always:true,
    why:"Proposal (30 Nov 2026): the correlation report Steps and PEM, in the same report model as the treatment and symptom reports. Kept small: Time lag (average PEM on the days after a day with more steps, next to the level after an ordinary day) and Data. Descriptive only: this shows a correlation, not causation.",
    concept:["<b>Time lag</b> and <b>Data</b>, both from 50 people who share steps and check in on PEM.", "Replaces “Brain fog over the day” as the analysis example of the Sharing home."],
    blocks:[
    {id:"lag", name:"Time lag", sec:"lag", need:50, now:3900, say:"PEM was highest two days after a day with more steps.",
      chart:lagBars([["Same day",3.1],["+1 day",3.5],["+2 days",4.4],["+3 days",3.8]],   // 3.8: demo
        {max:6, ref:3.0, refL:"after an ordinary day: 3.0", aria:"Average PEM score on the same day and one, two and three days after a day with more steps: 3.1, 3.5, 4.4, 3.8; after an ordinary day 3.0"}),
      help:"Average PEM (0 to 10, higher means more PEM) on the days after a day with at least 30 % more steps than the person’s usual. This shows a correlation, not causation.",
      extra:"Known from research: in ME/CFS, symptoms often get worse a day or more after exertion (post-exertional malaise)."},
    {id:"data", name:"Data", sec:"data", need:50, now:3900, say:"3,900 people share their steps and check in on PEM.",
      chart:figs([["3,900","people"],["612,000","days with steps"],["Jan 2025","first data"]]),   // demo
      help:"People who use the app and share. Not a sample of all people with ME/CFS. Only people who share Apple Health data."},
  ]};
  /* the symptom and correlation report pages (their w is set by the engine below) */
  V2({ id:COR.ids[0], area:"Share", status:"idea", tabs:"idea", tab:"Sharing", title:"Vorschlag · Sharing, Steps and PEM correlation report",
    why:COR.why, concept:COR.concept, w:[{t:"shead", left:"‹", l:"", right:"", goLeft:"back"}] });
  [FAT, SLP].forEach(d => V2({ id:d.ids[0], area:"Share", status:"idea", tabs:"idea", tab:"Sharing", title:"Vorschlag · Sharing, " + d.name + " symptom report",
    why:d.why, concept:d.concept, w:[{t:"shead", left:"‹", l:"", right:"", goLeft:"back"}] }));

  /* ================= the engine ================= */
  const tail = b => (b.extra ? `<p class="rp-x">${b.extra}</p>` : "") + (b.last ? `<p class="rp-last">${b.last}</p>` : "");
  /* A · Story: header, the Collecting card when blocks still miss their threshold (first, because no effect can be stated),
     one large calm card per reached block, the door */
  /* the threshold rule: a block is in the report when its people (now) reach its threshold (need), else it waits in Collecting */
  const reached = d => d.blocks.filter(b => b.now >= b.need), waiting = d => d.blocks.filter(b => b.now < b.need);
  /* the Collecting card stands first (treatment reports: no effect can be stated yet); a symptom report (d.colAt) puts it
     before the block with that id, so what is already described comes first */
  const storyOf = d => { const w = waiting(d), r = reached(d);
    const col = w.length ? [H(`<section class="rp-card rp-story rp-col"><span class="rp-kick">Collecting</span><h3 class="rp-say">${d.collecting.say}</h3>`
      + `<div class="rp-ch">${d.collecting.each ? w.map(progress).join("") : progress(w[0])}</div><p class="rp-help">${d.collecting.rule}</p>${tail(d.collecting)}${calcTo(d.methods, d.collecting.sec)}</section>`)] : [];
    const cards = r.map(b => H(`<section class="rp-card rp-story">`
      + kickOf(b)
      + (b.big ? `<b class="rp-big">${b.big}</b>${b.bigSub ? `<span class="rp-bigs">${b.bigSub}</span>` : ""}` : `<h3 class="rp-say">${b.say}</h3>`)
      + `<div class="rp-ch">${b.chart(false)}</div>`
      + `<p class="rp-help">${b.help}</p>${b.more || ""}${tail(b)}${calcTo(d.methods, b.sec)}</section>`));
    let at = d.colAt ? r.findIndex(b => b.id === d.colAt) : 0; if(at < 0) at = cards.length;
    return [H(headOf(d)), ...cards.slice(0, at), ...col, ...cards.slice(at), doorTo(d.methods)]; };

  /* B–D: HBOT only */
  const B = reached(HBOT), head = headOf(HBOT), door = doorTo(HBOT.methods), calc = b => calcTo(HBOT.methods, b.sec);
  /* B–D: the Collecting card of HBOT in its simplest form (the Story card), before the door */
  const colB = () => { const w = waiting(HBOT), c = HBOT.collecting; return w.length ? H(`<section class="rp-card rp-story rp-col"><span class="rp-kick">Collecting</span><h3 class="rp-say">${c.say}</h3>`
    + `<div class="rp-ch">${w.map(progress).join("")}</div><p class="rp-help">${c.rule}</p>${tail(c)}${calcTo(HBOT.methods, c.sec)}</section>`) : null; };
  const byKey = k => B.find(b => b.id === k);
  /* B · Artikel: contents, three open sections, two toggles, two rows */
  const box = b => `<figure class="rp-box"><figcaption class="rp-bt">${b.title}</figcaption>${b.chart(false)}`
    + `<p class="rp-cap">${b.short || b.help}</p>${calc(b)}</figure>`;
  const artBody = b => `<p class="rp-body">${b.st || b.say}</p>` + box(b) + tail(b);
  const article = () => [H(head),
    H(`<nav class="rp-toc"><b>Contents</b>${["effects","side","evidence","onset","stay"].map(k =>
      `<span data-rp-to="${k}">${byKey(k).name}</span>`).join("")}</nav>`),
    ...["effects","side","evidence"].map(k => { const b = byKey(k);
      return H(`<section class="rp-sec" id="rp-${k}"><h2>${b.name}</h2>${artBody(b)}</section>`); }),
    ...["onset","stay"].map(k => { const b = byKey(k), op = ST.art[k];
      return H(`<section class="rp-tg${op?" open":""}" id="rp-${k}"><div class="rp-tgh" data-rp-tg="${k}" role="button" aria-expanded="${!!op}"><b>${b.name}</b><i class="rp-chev" aria-hidden="true">›</i></div>`
        + `<div class="rp-tgb">${artBody(b)}</div></section>`); }),
    colB(), door].filter(Boolean);

  /* C · Kernaussagen: five numbered cards, one link under the fifth */
  const cards = () => [H(head), H(`<span class="rp-lab">Key insights</span>`),
    ...B.map((b,i) => H(`<section class="rp-card rp-ki"><span class="rp-n">${i+1}</span><div class="rp-kb">`
      + `<b class="rp-ks">${b.ev ? b.st : b.say}</b>`
      + `<div class="rp-ch">${b.chart(true)}</div>`
      + `<p class="rp-kh"><span class="rp-kk">${b.name}</span> ${b.help}${b.extra ? " " + b.extra : ""}${b.last ? " " + b.last : ""}</p></div></section>`)),
    colB(), door].filter(Boolean);

  /* D · Kacheln: two-column tiles, one open at a time (Effects first) */
  const tiles = () => [H(head), H(`<div class="rp-grid">${B.map(b => { const op = ST.tile === b.id;
    return `<section class="rp-tile${op?" open":""}${b.id==="effects"?" wide":""}${b.ev?" ev":""}${soloOf(b.id)?" solo":""}" data-rp-tile="${b.id}" role="button" aria-expanded="${op}">`
      + `<div class="rp-th"><span class="rp-kick">${b.name}</span><i class="rp-x0" aria-label="Close">×</i></div>`
      + `<b class="rp-kv">${b.key}</b><span class="rp-kn">${b.keyN}</span>`
      + `<div class="rp-tb"><h3 class="rp-say">${b.st || b.say}</h3><div class="rp-ch">${b.chart(false)}</div>`
      + `<p class="rp-help">${b.short || b.help}</p>${tail(b)}${calc(b)}</div></section>`; }).join("")}</div>`), colB(), door].filter(Boolean);

  /* a closed half tile whose partner is open takes the full width too (no hole in the grid) */
  const PAIRS = [["onset","side"],["stay","evidence"]];
  function pairs(g){ PAIRS.forEach(([a,b]) => { const A = g.querySelector(`[data-rp-tile="${a}"]`), Bt = g.querySelector(`[data-rp-tile="${b}"]`); if(!A || !Bt) return;
    A.classList.toggle("solo", Bt.classList.contains("open")); Bt.classList.toggle("solo", A.classList.contains("open")); }); }
  const soloOf = k => { const p = PAIRS.find(x => x.includes(k)); return !!p && p.some(o => o !== k && ST.tile === o); };
  /* in-place state (kept across a Styles redraw) */
  const ST = { art:{onset:false, stay:false}, tile:"effects" };
  const LAYOUTS = { story:() => storyOf(HBOT), article, cards, tiles };

  /* every entry of a report lands on it: HBOT's study page and news entry ("HBOT: first results"), the Rapamycin and Naltrexon
     study pages; with "old" each keeps its own original widget list. Rapamycin and Naltrexon draw Story for B–D. */
  const REPORTS = [HBOT, RAPA, NAL, FAT, SLP, COR];
  const RIDS = REPORTS.flatMap(d => d.ids), METHODS = REPORTS.map(d => d.methods);
  const isNew = () => !!LAYOUTS[window.variant && window.variant("rtheme")];
  REPORTS.forEach(d => d.ids.forEach(id => { const S = SCREENS_V2.find(s => s.id === id); if(!S) return;
    const OLD = S.w, OW = S.why, OC = S.concept;
    Object.defineProperty(S, "w", { configurable:true, enumerable:true,
      get(){ const v = window.variant && window.variant("rtheme"); if(!LAYOUTS[v]) return d.always ? [OLD[0], ...storyOf(d)] : OLD;   // symptom reports have no old page
        return [OLD[0], ...(d === HBOT ? LAYOUTS[v]() : storyOf(d))]; } });
    /* the side text next to the phone describes the new report (the old text stays for "Bisher") */
    Object.defineProperty(S, "why", { configurable:true, enumerable:true, get(){ return isNew() || d.always ? d.why : OW; } });
    Object.defineProperty(S, "concept", { configurable:true, enumerable:true, get(){ return isNew() || d.always ? d.concept : OC; } }); }));

  /* ================= the Sharing home after the sketch of 29 Nov (.shots/sharing-start-geruest-2.png) =================
     The home line of a report is derived from its own definition, so the home cannot contradict the report:
     treatment report: Effects below its threshold → "Collecting · now of need people"; else d.home + the Evidence card's verdict.
     symptom report: Distribution below its threshold → "Collecting · now people so far"; else "people · instrument". */
  const BYKEY = Object.fromEntries(REPORTS.map(d => [d.key, d]));
  const lineOf = key => { const d = BYKEY[key], blk = id => d.blocks.find(b => b.id === id);
    if(d.kind === "Symptom report"){ const b = blk("dist");
      return b.now < b.need ? `Collecting · ${b.now} people so far` : `${b.now.toLocaleString("en-US")} people · ${d.instrument}`; }
    const e = blk("effects"); if(e.now < e.need) return `Collecting · ${e.now} of ${e.need} people`;
    return `${d.home} · Evidence: ${blk("evidence").big.toLowerCase()}`; };
  HBOT.home = "Less fatigue after starting"; NAL.home = "Less fatigue vs. placebo";   // descriptive, as the Effects card says
  window.REPORT_LINE = lineOf;   // also read by the verification script
  const picCard = (go, k, h, q, big) => `<div class="sh-lc${big ? " sh-lg" : ""}" data-go="${go}" data-label="${h}"><div class="sh-pic" aria-hidden="true"></div>`
    + `<div class="sh-lb"><span class="sh-k">${k}</span><b class="sh-h">${h}</b>${q ? `<span class="sh-q">${q}</span>` : ""}</div></div>`;
  const TINT = H(`<i class="sh-tint" hidden></i>`);   // marks the new list pages for the tinted look of the new home (lib/report.css); the Methods stub has its own
  const HOME_NEW = () => [
    {t:"sec", l:"Latest"},
    H(`<div class="sh-latest">${picCard("v2/share-study-hbot", "New report · 2 days ago", "HBOT: first results", "340 people", true)}`
      + `<div class="sh-two">${picCard("v2/share-correlation-steps", "New report", "PEM peaks two days after an active day")}${picCard("v2/share-study-naltrexon", "Updated", "Naltrexon: blinded trials")}</div></div>`),
    {t:"sec", l:"Results for what you track"},
    /* the prototype keeps five examples, all drawn by the report engine (30 Nov 2026: Magnesium and Steps and PEM removed here) */
    {t:"list", rows:[["HBOT","›","",lineOf("hbot")],["Naltrexon","›","",lineOf("naltrexon")],["Rapamycin","›","",lineOf("rapamycin")],
      ["Fatigue","›","",lineOf("fatigue")],["Sleep","›","",lineOf("sleep")]],
      go:["v2/share-study-hbot","v2/share-study-naltrexon","v2/share-study-rapamycin","v2/share-symptom-fatigue","v2/share-symptom-sleep"]},
    {t:"note", l:"Only reports on what you already log."},
    {t:"sec", l:"All reports"},
    {t:"field", v:"Search reports", go:"v2/share-work"},
    {t:"list", rows:[["Treatment reports","›","","Medications, supplements, therapies"],["Symptom reports","›","","Scores by age, illness duration, severity"],["Correlation reports","›","","Health data and symptoms"]],
      go:["v2/share-work","v2/share-how","v2/share-together"]},
    {t:"list", rows:[["Methods","›","","How every report is calculated"]], go:["v2/share-methods"]},
  ];
  /* the home and the three list pages switch with the same Styles option: "Bisher (26.11.)" shows them as they were */
  const swap = (id, neu, why) => { const S = SCREENS_V2.find(s => s.id === id); if(!S) return; const OLD = S.w, OW = S.why;
    Object.defineProperty(S, "w", { configurable:true, enumerable:true, get(){ return isNew() ? neu(OLD) : OLD; } });
    if(why) Object.defineProperty(S, "why", { configurable:true, enumerable:true, get(){ return isNew() ? why : OW; } }); };
  const retitle = (l, n) => OLD => OLD.map(x => x.t === "big" ? {...x, l, n:n || x.n} : x);
  swap("share/home", OLD => [...OLD.slice(0, 2), ...HOME_NEW()],   // keeps the head with the gear and the we-card
    "Proposal (30 Nov 2026, sketch of 29 Nov): Latest (one large and two small cards without analysis: picture, kicker, headline), Results for what you track (one row per report, its status line derived from the report's own definition), All reports (search, three kinds, Methods). Styles “Report: Layout · Bisher” shows the home of 26 Nov.");
  /* the three list pages hold only the reports drawn by the engine (30 Nov 2026: few examples, all in the new design) */
  const listOf = (l, n, rows, note) => OLD => [OLD[0], TINT, {t:"big", l, n},
    {t:"list", rows:rows.map(([name, line]) => [name, "›", "", line]), go:rows.map(r => r[2])}, {t:"note", l:note}];
  swap("v2/share-work", listOf("Treatment reports", "Medications, supplements, therapies",
    [["HBOT", lineOf("hbot"), "v2/share-study-hbot"], ["Naltrexon", lineOf("naltrexon"), "v2/share-study-naltrexon"], ["Rapamycin", lineOf("rapamycin"), "v2/share-study-rapamycin"]],
    "Prototype: three examples, with medium, many and too little data."));
  swap("v2/share-how", listOf("Symptom reports", "One score, by group",
    [["Fatigue", lineOf("fatigue"), "v2/share-symptom-fatigue"], ["Sleep", lineOf("sleep"), "v2/share-symptom-sleep"]],
    "Prototype: two examples, with a lot of data and at pilot size."));
  swap("v2/share-together", listOf("Correlation reports", "Health data and symptoms",
    [["Steps and PEM", "Highest PEM two days later · 3,900 people", "v2/share-correlation-steps"]], "More correlation reports appear once 50 people share both measures."));
  /* study pages without a report definition (Magnesium, CoQ10, …): in the new state their subtitle says "Treatment report"
     instead of "Does it work?"; nothing else on them changes ("Bisher" keeps the old wording) */
  SCREENS_V2.filter(S => /^v2\/share-study-/.test(S.id) && !RIDS.includes(S.id)).forEach(S => swap(S.id, OLD =>
    OLD.map(x => x.t === "big" && typeof x.n === "string" ? {...x, n:x.n.replace("Does it work?", "Treatment report")} : x)));

  /* Back from Methods & data returns to where the person left the report: the report layer's scrollTop is remembered
     while it scrolls, and restored when it is drawn again right after a Methods page was on top */
  let lastY = 0, restoreY = null, fromId = null;
  document.addEventListener("scroll", e => { const L = e.target; if(L && L.classList && L.classList.contains("layer") && RIDS.includes(L.dataset.id) && !L.classList.contains("leaving")){ lastY = L.scrollTop; fromId = L.dataset.id; } }, true);
  /* "How it's calculated ›" lands on its block's section: the tap remembers the section id (data-rp-sec); when the Methods
     layer is drawn, its headings get their ids from the page definition ({t:"sec", rp:"…"}, in order) and the layer scrolls so
     that heading stands at the top, below anything sticky. The door "Methods & data" has no id and opens the top. */
  let jumpTo = null;
  document.addEventListener("click", e => { const a = e.target.closest && e.target.closest("[data-go]");
    if(a && !a.closest(".leaving")) jumpTo = a.dataset.rpSec ? {to:a.dataset.go, sec:a.dataset.rpSec} : null; }, true);
  const tagSecs = L => { const S = SCREENS_V2.find(s => s.id === L.dataset.id), ids = S ? S.w.filter(x => x.t === "sec").map(x => x.rp || "") : [];
    const els = L.querySelectorAll(".sec"); if(els.length === ids.length) els.forEach((e,i) => { if(ids[i]) e.dataset.rpSec = ids[i]; }); };
  const jump = (L, sec) => { const el = L.querySelector(`.sec[data-rp-sec="${sec}"]`); if(!el) return;
    let y = 0, e = el; while(e && e !== L){ y += e.offsetTop; e = e.offsetParent; }   // offsets: the cards may still be rising (transform)
    if(e !== L) y = el.getBoundingClientRect().top - L.getBoundingClientRect().top + L.scrollTop;
    let cover = 0; L.querySelectorAll("*").forEach(x => { const cs = getComputedStyle(x);
      if((cs.position === "sticky" || cs.position === "fixed") && cs.top !== "auto" && !x.contains(el)) cover = Math.max(cover, x.getBoundingClientRect().height + parseFloat(cs.top) + parseFloat(getComputedStyle(L).paddingTop)); });   // sticky offsets count from the padding edge
    L.scrollTop = Math.max(0, y - cover - 8); };
  new MutationObserver(ms => ms.forEach(m => m.addedNodes.forEach(n => {
    if(!n.classList || !n.classList.contains("layer")) return;
    if(METHODS.includes(n.dataset.id)){ tagSecs(n); const j = jumpTo; jumpTo = null;
      if(j && j.to === n.dataset.id) requestAnimationFrame(() => jump(n, j.sec)); }
    if(METHODS.includes(n.dataset.id)) restoreY = lastY;
    else if(RIDS.includes(n.dataset.id) && n.dataset.id === fromId && restoreY != null){ const y = restoreY; restoreY = null; requestAnimationFrame(() => { n.scrollTop = y; }); }
    else if(RIDS.includes(n.dataset.id)){ lastY = 0; fromId = n.dataset.id; restoreY = null; }   // a fresh report: nothing stale to restore
    else restoreY = null;
  }))).observe(document.documentElement, {childList:true, subtree:true});

  /* taps that act in place: toggles (B), contents links (B), tiles (D). Capture phase, so Play's stage handler does not
     treat them as a miss; links inside ([data-go]) pass through to Play. */
  const scrollTo = el => { const ph = el.closest(".phone"); if(!ph) return el.scrollIntoView({behavior:"smooth"});
    ph.scrollTo({top: ph.scrollTop + el.getBoundingClientRect().top - ph.getBoundingClientRect().top - 12, behavior:"smooth"}); };
  document.addEventListener("click", e => {
    const t = e.target; if(!t.closest || t.closest("[data-go]") || t.closest(".leaving")) return;
    const tg = t.closest("[data-rp-tg]"), to = t.closest("[data-rp-to]"), tile = t.closest("[data-rp-tile]");
    if(!tg && !to && !tile) return;
    e.stopPropagation();
    if(tg){ const k = tg.dataset.rpTg, s = tg.closest(".rp-tg"), op = s.classList.toggle("open"); ST.art[k] = op; tg.setAttribute("aria-expanded", op); return; }
    if(to){ const k = to.dataset.rpTo, L = to.closest(".phone"), el = L && L.querySelector("#rp-" + k); if(!el) return;
      if(el.classList.contains("rp-tg") && !el.classList.contains("open")){ el.classList.add("open"); ST.art[k] = true; }
      scrollTo(el); return; }
    if(tile){ const k = tile.dataset.rpTile, g = tile.parentNode, wasOpen = tile.classList.contains("open");
      if(wasOpen && !t.closest(".rp-th")) return;   // an open tile closes by its head (×), a tap on its chart does nothing
      g.querySelectorAll(".rp-tile.open").forEach(x => { x.classList.remove("open"); x.setAttribute("aria-expanded", "false"); });
      if(!wasOpen){ tile.classList.add("open"); tile.setAttribute("aria-expanded", "true"); ST.tile = k; setTimeout(() => scrollTo(tile), 30); }
      else ST.tile = null;
      pairs(g); }
  }, true);
})();

/* ===== Methods & data: one plain technical page per report (scientific terms wanted here; numbers in tables) ===== */
(() => {
  const nw = v => `<span class="rp-nw">${v}</span>`;   // a value that must not break inside
  const tbl = (hd, rows) => ({t:"html", h:`<table class="rp-tbl"><thead><tr>${hd.map(h=>`<th>${h}</th>`).join("")}</tr></thead><tbody>`
    + rows.map(r => `<tr>${r.map(c=>`<td>${c}</td>`).join("")}</tr>`).join("") + `</tbody></table>`});
  const txt = l => ({t:"html", h:`<p class="rp-mt">${l}</p>`});
  const nt = l => ({t:"html", h:`<p class="rp-mn">${l}</p>`});
  const goes = what => ({t:"list", rows:[["Download data (CSV)","›"],["Your contribution","›","",what]], go:[null,"share/settings"]});
  V2({ id:"v2/share-hbot-methods", ...V2_SHARE_SUB, title:"Vorschlag · Sharing, HBOT report: Methods & data",
    why:"Proposal: the technical sub-page of the HBOT report, the same for all four layouts (Styles \"Report: Layout\"). Here the scientific terms are wanted; no chart is repeated, the numbers stand in tables.",
    w:[ V2_BACK,
      {t:"big", l:"Methods & data", n:"HBOT · treatment report"},
      {t:"sec", l:"Summary of findings"},
      tbl(["Outcome","Change (SMD, 95 % CI)","People","Certainty"], [
        ["Fatigue","0.42 (0.24 to 0.60)","210","Low"], ["Cognition","0.30 (0.06 to 0.54)","180","Very low"],
        ["PEM","0.18 (−0.08 to 0.44)","170","Very low"], ["Sleep","0.08 (−0.18 to 0.34)","150","Very low"]]),
      nt("SMD: standardised mean difference, the change divided by the person’s day-to-day variation. 0.2 small, 0.5 medium, 0.8 large. Certainty following GRADE."),
      {t:"sec", l:"Effects", rp:"effects"},
      txt("Random-effects meta-analysis of each person’s own comparison · standardised mean difference (Hedges’ g) · 95 % confidence interval · corrected for multiple testing (Benjamini–Hochberg)."),
      {t:"sec", l:"Onset & duration", rp:"onset"},
      txt("Event-aligned time course (interrupted time series) after start. 210 people, fatigue, weekly means."),
      {t:"sec", l:"Side effects", rp:"side"},
      tbl(["Reported","People","Share (95 % CI)"], [
        ["Ear pressure","61 of 340","18 % (14 to 22)"], ["Tired after session","41 of 340","12 % (9 to 16)"], ["Headache","20 of 340","6 % (4 to 9)"]]),
      nt("Incidence proportion with 95 % confidence interval. Without blinded trials there is no placebo comparison: reported, not caused."),
      {t:"sec", l:"Staying on it", rp:"stay"},
      tbl(["Month","Still on it (95 % CI)"], [["1","96 % (93 to 98)"],["3","84 % (80 to 88)"],["6","70 % (64 to 75)"]]),
      nt("Kaplan–Meier estimator of time to discontinuation."),
      {t:"sec", l:"Not yet calculated", rp:"notyet"},
      txt("Responder analysis, dose–response and subgroups are not calculated yet. Needs: people; now: with a questionnaire that has a known MID before and after starting, in the smallest dose level, in the smallest group."),
      tbl(["Analysis","Needs","Now"], [["Responders (share with a change ≥ MID)","50 with a questionnaire with a known MID","31"],["Dose (dose–response meta-regression)","50 per dose level","22"],["Groups (subgroup analysis)","50 per group","27"]]),
      {t:"sec", l:"Evidence", rp:"evidence"},
      txt("Certainty following GRADE, starting from the study design. Before–after comparison in daily life: starts at low. The interval for fatigue stays above the smallest change people notice (MID), so no step down. No blinded trials yet."),
      {t:"sec", l:"Data"},
      {t:"stats", items:[["340","log it"],["210","before–after"],["0","blinded trials"]]},
      {t:"stats", items:[["14,600","data points"],["890","questionnaires"],["12,900","check-ins"]]},
      goes("HBOT protocol, check-ins, questionnaires"),
    ]});

  V2({ id:"v2/share-rapamycin-methods", ...V2_SHARE_SUB, title:"Vorschlag · Sharing, Rapamycin report: Methods & data",
    why:"Proposal: the technical sub-page of the Rapamycin report (too little data). What is counted, and which analyses are not calculated yet and what they need (side effects wait for the same threshold as the effects).",
    w:[ V2_BACK,
      {t:"big", l:"Methods & data", n:"Rapamycin · treatment report"},
      {t:"sec", l:"What is counted"},
      tbl(["Count","Number"], [["People who log it","64"],["With data before and after a dose","18"],["Check-ins","2,140"],["Questionnaires","130"]]),
      nt("Logged as needed: each dose is an event; “before and after” means enough check-ins in the days before and after a dose. Measured next to it: check-ins (fatigue, pain, brain fog, sleep), FSS-9, RAND-36."),
      {t:"sec", l:"Not yet calculated", rp:"notyet"},
      tbl(["Analysis","Needs","Now"], [
        ["Effects (random-effects meta-analysis, SMD)","50 people with data before and after a dose","18"],
        ["Onset & duration (event-aligned time course)","50 people with data before and after a dose","18"],
        ["Side effects (incidence proportion)","50 people with data before and after a dose","18"]]),
      txt("Nothing is estimated yet: no effect, no interval, no certainty rating. From 50 people with data before and after a dose, each person’s own comparison is pooled into one change per symptom; the certainty rating (GRADE) comes with it."),
      {t:"sec", l:"Data"},
      goes("Rapamycin protocol, check-ins, questionnaires"),
    ]});

  V2({ id:"v2/share-naltrexon-methods", ...V2_SHARE_SUB, title:"Vorschlag · Sharing, Naltrexon report: Methods & data",
    why:"Proposal: the technical sub-page of the Naltrexon report (many data). One section per analysis of ANALYSIS.md section 6 with its method name; the numbers in tables.",
    w:[ V2_BACK,
      {t:"big", l:"Methods & data", n:"Naltrexon · treatment report"},
      {t:"sec", l:"Summary of findings"},
      tbl(["Outcome","Change (SMD, 95 % CI)","People","Certainty"], [
        ["Fatigue","0.46 (0.30 to 0.62)","96","Moderate"], ["PEM","0.31 (0.12 to 0.50)","96","Low"],
        ["Cognition","0.24 (0.05 to 0.43)","90","Low"], ["Pain","0.12 (−0.07 to 0.31)","88","Very low"],
        ["Mood","0.08 (−0.11 to 0.27)","82","Very low"], ["Sleep","0.03 (−0.16 to 0.22)","80","Very low"]]),
      nt("Blinded N-of-1 trials, Naltrexon vs. placebo weeks. SMD: standardised mean difference; rule of thumb 0.2 small, 0.5 medium, 0.8 large (words in the report: below 0.5 “small”, 0.5 to 0.8 “medium”; “no clear change” when the interval includes 0). An SMD has no MID line; the MID belongs to one instrument (section 2). Certainty following GRADE. Breathing and anxiety: fewer than 50 people with data."),
      {t:"sec", l:"1 · Effects", rp:"effects"},
      txt("Random-effects meta-analysis of each person’s own comparison · standardised mean difference (Hedges’ g) · 95 % confidence interval · corrected for multiple testing (Benjamini–Hochberg). Measured with FSS-9, CFQ-11, RAND-36 Vitality and the daily fatigue check-in."),
      {t:"sec", l:"2 · Responders", rp:"responders"},
      txt("Responder analysis on one instrument, the fatigue questionnaire FSS-9 (1 to 7): share of people with an improvement ≥ MID · distribution of individual effects from the mixed model. MID of the FSS-9: 0.5 points (demo value). Blinded trials only: with repeated switches per person the spread is honest."),
      tbl(["FSS-9 change","People","Share (95 % CI)"], [["≥ MID (0.5 points)",nw("71 of 96"),nw("74.0 % (64 to 82)")],["Below MID",nw("12 of 96"),"12.5 %"],["Worse",nw("13 of 96"),"13.5 %"]]),
      {t:"sec", l:"3 · Groups", rp:"groups"},
      txt("Subgroup analysis with a test for interaction. Observed before–after data, 1,020 people; only groups of 50 or more."),
      tbl(["Group","People","SMD (95 % CI)","Interaction"], [
        ["Mild or moderate","610","0.58 (0.46 to 0.70)","p = 0.04"], ["Severe","410","0.38 (0.22 to 0.54)",""],
        ["Ill under 5 years","480","0.57 (0.43 to 0.71)","p = 0.30"], ["Ill 5 years or more","540","0.47 (0.34 to 0.60)",""],
        ["Age 18 to 44","560","0.53 (0.40 to 0.66)","p = 0.85"], ["Age 45 and older","460","0.51 (0.37 to 0.65)",""]]),
      {t:"sec", l:"4 · Dose", rp:"dose"},
      txt("Dose–response meta-regression. Observed data: people chose their dose themselves (level 2)."),
      tbl(["Daily dose","People","SMD (95 % CI)"], [["0.5 mg","150","0.30 (0.14 to 0.46)"],["1 mg","310","0.42 (0.30 to 0.54)"],["1.5 mg","260","0.55 (0.43 to 0.67)"],["3 mg","190","0.60 (0.46 to 0.74)"],["4.5 mg","110","0.62 (0.40 to 0.84)"]]),
      {t:"sec", l:"5 · Onset & duration", rp:"onset"},
      txt("Event-aligned time course (interrupted time series) after start and after stop (washout). Fatigue, weekly means."),
      tbl(["Week","SMD (95 % CI)","People"], [["Start + 1","0.18 (0.09 to 0.27)","1,020"],["Start + 2","0.32 (0.22 to 0.42)","1,020"],["Start + 6","0.55 (0.43 to 0.67)","1,020"],
        ["Stop + 1","0.40 (0.25 to 0.55)","340"],["Stop + 2","0.15 (0.02 to 0.28)","340"],["Stop + 3","0.05 (−0.08 to 0.18)","340"]]),
      {t:"sec", l:"6 · Kinds of measurement"},
      txt("Sensitivity analysis by outcome source. Each source on its own scale; check-ins and games are never merged into questionnaire scores."),
      tbl(["Source","People","SMD (95 % CI)"], [["Questionnaires","1,020","0.52 (0.41 to 0.63)"],["Check-ins","980","0.49 (0.40 to 0.58)"],["Games","410","0.08 (−0.06 to 0.22)"],["Health tracker (HRV)","380","0.12 (0.01 to 0.23)"]]),
      {t:"sec", l:"7 · Expectation"},
      txt("Comparison of study designs: before–after effect against the placebo-controlled effect. The difference of 0.06 may come from expectation, the natural course or chance."),
      tbl(["Design","People","SMD (95 % CI)"], [["Observed before–after","1,020","0.52 (0.41 to 0.63)"],["Blinded trials","96","0.46 (0.30 to 0.62)"]]),
      {t:"sec", l:"8 · Staying on it", rp:"stay"},
      txt("Kaplan–Meier estimator of time to discontinuation. 1,240 people; people who joined recently count only for the months they had."),
      tbl(["Month","Still on it (95 % CI)"], [["1","96 % (95 to 97)"],["3","86 % (84 to 88)"],["6","74 % (71 to 77)"],["12","65 % (61 to 69)"]]),
      nt("Reasons given when stopping within 6 months, share of all who started: no change noticed 14 %, side effects 9 %, other or not said 3 %."),
      {t:"sec", l:"9 · Other studies"},
      txt("Our pooled estimate next to published trials and their pooled estimate. Published rows are demo placeholders. Our changes are within-person; compare direction and overlap, not the exact number."),
      tbl(["Source","People","SMD (95 % CI)"], [["Our blinded trials","96","0.46 (0.30 to 0.62)"],["Published trial A","80","0.38 (0.05 to 0.71)"],["Published trial B","160","0.25 (−0.02 to 0.52)"],["Published, pooled","240","0.31 (0.10 to 0.52)"]]),
      {t:"sec", l:"10 · You"},
      txt("The person’s own effect with interval, against the pooled effect and the prediction interval (mixed model). Your blinded trial in May: 6 weeks, 3 switches."),
      tbl(["Fatigue","SMD (95 % CI)"], [["You","0.72 (0.31 to 1.13)"],["Everyone, pooled","0.46 (0.30 to 0.62)"],["Prediction interval (one further person)","−0.20 to 1.12"]]),
      {t:"sec", l:"11 · Side effects", rp:"side"},
      txt("Incidence proportion with 95 % confidence interval; in blinded trials: difference between substance and placebo. What is reported under placebo as well is the nocebo share."),
      tbl(["Reported","Naltrexon weeks","Placebo weeks"], [["Vivid dreams","18 % (11 to 27)","9 % (4 to 16)"],["Sleep problems","14 % (8 to 22)","6 % (2 to 13)"],["Headache","11 % (6 to 19)","10 % (5 to 18)"],["Nausea","5 % (2 to 11)","4 % (1 to 10)"]]),
      {t:"sec", l:"Evidence", rp:"evidence"},
      txt("Certainty following GRADE, starting from the study design. Blinded N-of-1 trials, pooled: start at high. One step down for risk of bias: side effects such as vivid dreams may have shown people which weeks were Naltrexon. Fatigue: moderate. PEM and cognition: one further step down for imprecision (the interval reaches below 0.2): low. Pain, mood, sleep: two steps down for very serious imprecision (the interval includes no change): very low. The dose gradient does not raise it: it comes from observed data and people chose their dose."),
      {t:"sec", l:"Data"},
      {t:"stats", items:[["1,240","log it"],["1,020","before–after"],["96","blinded trials"]]},
      {t:"stats", items:[["69,410","data points"],["4,310","questionnaires"],["61,200","check-ins"]]},
      goes("Naltrexon protocol, check-ins, questionnaires"),
    ]});

  /* ---------- symptom reports: Methods & data (descriptive statistics, ANALYSIS.md section 6). DEMO numbers ---------- */
  V2({ id:"v2/share-symptom-fatigue-methods", ...V2_SHARE_SUB, title:"Vorschlag · Sharing, Fatigue symptom report: Methods & data",
    why:"Proposal: the technical sub-page of the Fatigue symptom report. Descriptive statistics only; numbers in tables.",
    w:[ V2_BACK,
      {t:"big", l:"Methods & data", n:"Fatigue · symptom report"},
      {t:"sec", l:"Distribution", rp:"dist"},
      txt("Descriptive statistics of the latest FSS-9 score per person (Fatigue Severity Scale, 9 items, mean score 1 to 7, recall 4 weeks). Histogram in bins of 0.5 points. Your marker: your latest score."),
      tbl(["Statistic","FSS-9"], [["People","4,100"],["Mean (SD)","5.4 (1.1)"],["Median","5.6"],["25th to 75th percentile","4.8 to 6.3"]]),
      {t:"sec", l:"Groups", rp:"groups"},
      txt("Mean and interquartile range (25th to 75th percentile) per group. Groups under 50 people are not shown. No test between groups: the report describes, it does not compare causes."),
      tbl(["Group","People","Mean (IQR)"], [["Age 18 to 29","610","5.1 (4.4 to 5.8)"],["Age 30 to 44","1,720","5.4 (4.8 to 6.1)"],["Age 45 to 59","1,380","5.6 (5.0 to 6.2)"],["Age 60 and older","390","5.5 (4.9 to 6.1)"],
        ["Ill under 2 years","520","5.2 (4.5 to 5.9)"],["Ill 2 to 5 years","1,180","5.4 (4.8 to 6.0)"],["Ill 5 to 10 years","1,260","5.5 (4.9 to 6.2)"],["Ill 10 years or more","1,140","5.6 (5.0 to 6.3)"],
        ["Mild","1,150","4.7 (4.0 to 5.4)"],["Moderate","2,240","5.6 (5.1 to 6.1)"],["Severe","710","6.2 (5.8 to 6.6)"]]),
      nt("Severity as the person states it in the app (mild, moderate, severe)."),
      {t:"sec", l:"Time course", rp:"course"},
      txt("Mean FSS-9 per month since joining, people with at least 6 months of data (1,240). People who joined recently count only for the months they had."),
      tbl(["Month","Mean","People"], [["0","5.5","1,240"],["6","5.3","1,240"],["12","5.3","780"]]),
      {t:"sec", l:"Data", rp:"data"},
      txt("People who use the app and share their data. Not a sample of all people with ME/CFS: people who are too ill to use an app, or who do not share, are missing."),
      {t:"stats", items:[["4,100","people"],["18,600","questionnaires"],["Mar 2025","first data"]]},
      goes("FSS-9 answers"),
    ]});
  V2({ id:"v2/share-symptom-sleep-methods", ...V2_SHARE_SUB, title:"Vorschlag · Sharing, Sleep symptom report: Methods & data",
    why:"Proposal: the technical sub-page of the Sleep symptom report at pilot size. What is shown, what is not calculated yet and what it needs.",
    w:[ V2_BACK,
      {t:"big", l:"Methods & data", n:"Sleep · symptom report"},
      {t:"sec", l:"Distribution", rp:"dist"},
      txt("Descriptive statistics of the latest PSQI global score per person (Pittsburgh Sleep Quality Index, 0 to 21, recall 1 month). Histogram in bins of 3 points. With fewer than 50 people the bars are wider, so that no bar stands for fewer than 3 people. Your marker: your latest score."),
      tbl(["Statistic","PSQI"], [["People","20"],["Mean (SD)","9.7 (3.9)"],["Median","9.5"],["25th to 75th percentile","6.8 to 12.3"]]),
      {t:"sec", l:"Not yet calculated", rp:"notyet"},
      txt("Groups (mean and IQR per group) and the time course (mean per month) are not calculated yet. Needs: people; now: in the smallest group, resp. with 6 months of data."),
      tbl(["Analysis","Needs","Now"], [["Groups","50 per group","4"],["Time course","50 with 6 months","0"]]),
      {t:"sec", l:"Data", rp:"data"},
      txt("People who use the app and share their data. Not a sample of all people with ME/CFS. Pilot: 20 people since Sep 2026."),
      {t:"stats", items:[["20","people"],["46","questionnaires"],["Sep 2026","first data"]]},
      goes("PSQI answers"),
    ]});

  /* ---------- correlation report Steps and PEM: Methods & data. DEMO numbers ---------- */
  V2({ id:"v2/share-correlation-steps-methods", ...V2_SHARE_SUB, title:"Vorschlag · Sharing, Steps and PEM correlation report: Methods & data",
    why:"Proposal: the technical sub-page of the correlation report Steps and PEM. How a day with more steps is defined, the per-person comparison, the four values, the threshold.",
    w:[ V2_BACK,
      {t:"big", l:"Methods & data", n:"Steps and PEM · correlation report"},
      {t:"sec", l:"Time lag", rp:"lag"},
      txt("A day with more steps: at least 30 % more steps than the person’s own usual, the median of their previous 28 days (Apple Health). An ordinary day: within 10 % of that median. Per-person comparison: for each person, the mean PEM check-in (0 to 10) on the same day and 1, 2 and 3 days after a day with more steps, and after an ordinary day; then the mean over people, each person counted once."),
      tbl(["Day","Mean PEM (95 % CI)","People"], [["Same day","3.1 (3.0 to 3.2)","3,900"],["1 day later","3.5 (3.4 to 3.6)","3,900"],["2 days later","4.4 (4.3 to 4.5)","3,900"],["3 days later","3.8 (3.7 to 3.9)","3,900"],["After an ordinary day","3.0 (2.9 to 3.1)","3,900"]]),
      nt("Observational association. This shows a correlation, not causation: people may also walk less on bad days."),
      {t:"sec", l:"Threshold"},
      txt("Shown from 50 people who share steps and check in on PEM. Now: 3,900."),
      {t:"sec", l:"Data", rp:"data"},
      txt("People who use the app and share their data. Not a sample of all people with ME/CFS. Only people who share Apple Health data."),
      {t:"stats", items:[["3,900","people"],["612,000","days with steps"],["Jan 2025","first data"]]},
      goes("Steps (Apple Health), PEM check-ins"),
    ]});

  /* ---------- the general Methods section: a stub (GOALS: designed later, mainly a didactic challenge) ---------- */
  V2({ id:"v2/share-methods", ...V2_SHARE_SUB, title:"Vorschlag · Sharing, Methods (stub)",
    why:"Stub (30 Nov 2026): the general Methods section of the Sharing tab, reached from “All reports”. Not designed yet; for now it links the Methods & data pages of the reports that exist.",
    w:[ V2_BACK, {t:"html", h:`<i class="sh-tint" hidden></i>`},   // the tinted look of the new home (lib/report.css)
      {t:"big", l:"Methods", n:"How every report is calculated"},
      {t:"note", l:"This general section is not designed yet. Until then, each report has its own Methods & data page:"},
      {t:"list", rows:[["HBOT","›","","Treatment report"],["Naltrexon","›","","Treatment report"],["Rapamycin","›","","Treatment report"],["Fatigue","›","","Symptom report"],["Sleep","›","","Symptom report"],["Steps and PEM","›","","Correlation report"]],
        go:["v2/share-hbot-methods","v2/share-naltrexon-methods","v2/share-rapamycin-methods","v2/share-symptom-fatigue-methods","v2/share-symptom-sleep-methods","v2/share-correlation-steps-methods"]},
    ]});
})();
