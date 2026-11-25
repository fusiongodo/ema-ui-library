/* ====== DATA + RENDERER ======
   Screens live in screens/<area>/<name>.js, flows in flows/<name>.js.
   Tap targets: `go` on widgets (see README). */
const SCREENS = [];
const FLOWS = [];
const AREAS = ["Today","Check-ins","Protocols","Insights","Voice","Settings","Onboarding"];
const TABSETS = {
  current: ["Today","Check-ins","Protocols","Insights"],   // the same names as the idea set (was Home · Plans, 21 Nov 2026)
  idea:    ["Today","Check-ins","🎙","Protocols","Insights"],
};
/* Tab name -> screen id, per tabset. Missing name = tab not linked yet. */
const TABLINKS = {
  current: { "Check-ins":"checkins/overview", "Protocols":"protocols/day" },
  idea:    { "Today":"today/home", "Check-ins":"checkins/overview-next", "🎙":"voice/listen", "Protocols":"protocols/today-folds", "Insights":"insights/home" },
};

const byId = id => SCREENS.find(s=>s.id===id);
const isSheet = id => !!(byId(id)||{}).sheet;
const tone = t => `var(--${t||"grey"})`;
/* the mic: one minimal line icon (the drawing of the Cozy tab bar), never the emoji. A 🎙 in any label or text is drawn as
   this icon (screenInner) and left out of labels and aria text (strip), in every view and theme. */
const MIC_SVG = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="3.6" width="6" height="10.8" rx="3" fill="currentColor" fill-opacity=".16"/><path d="M5.9 11.4a6.1 6.1 0 0 0 12.2 0M12 17.6v2.8M9.2 20.4h5.6"/></svg>`;
const MIC = `<i class="ico cz-g" data-ic="mic">${MIC_SVG}</i>`;
/* the Studio tab-bar mic only (glyph M2, icon-lab/glyphs/svg/tab-mic.svg: soft-solid, filled capsule, U-holder, short stem,
   no foot). lib/cozy.js's Studio pass swaps it into the tab bar's .fab; in Studio also the form mics (.mic) and the held mic (.mh-mic); Wire keeps MIC_SVG. */
const TAB_MIC_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" fill="none" aria-hidden="true"><g transform="translate(24 24) scale(0.92) translate(-24 -22.2)"><rect x="17" y="4" width="14" height="25" rx="7" fill="currentColor"/><path d="M12.35,19.5V21.5A11.65,11.65 0 0 0 35.65,21.5V19.5" stroke="currentColor" stroke-width="4.891" stroke-linecap="round"/><path d="M24,35.4V40" stroke="currentColor" stroke-width="4.891" stroke-linecap="round"/></g></svg>`;
const MIC_RE = /🎙[︎️]?/gu;
const strip = s => String(s ?? "").replace(/<[^>]*>/g,"").replace(MIC_RE,"").replace(/\s+/g," ").trim();
const attr = s => strip(s).replace(/&/g,"&amp;").replace(/"/g,"&quot;").replace(/</g,"&lt;");
const goAt = (go,i) => Array.isArray(go) ? (go[i] ?? null) : (go ?? null);
const hot = (go,label) => go ? ` data-go="${attr(go)}" data-label="${attr(label)}"` : "";
const tag = (html,go,label) => go ? html.replace(/^<(\w+)/, m=>m+hot(go,label)) : html;
/* sheet header side: a lone glyph (‹ ×) gets class "g" (Play draws it as a 44 pt round button) */
const side = v => /^[‹×]$/.test(String(v||"").trim()) ? "side g" : "side";
/* info icon: a small (i) right after a term in a row or heading; `go` = its explanation sheet (a half-height sheet with one
   `explain` card). Nested in a tappable row it is its own target (the row still opens its picker). 44 pt hit area in Play. */
const INFO_SVG = `<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9.2" fill="currentColor" fill-opacity=".12" stroke="currentColor" stroke-width="2"/><path d="M12 10.8v5.6" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><circle cx="12" cy="7.6" r="1.45" fill="currentColor"/></svg>`;
const info = (go, term) => go ? `<i class="inf" role="button" aria-label="${attr("What is " + term + "?")}"${hot(go, "About " + term)}>${INFO_SVG}</i>` : "";

/* score curve for a spark row: values on a fixed 0–10 scale (curves stay comparable), oldest → today.
   The line stretches with the row (non-scaling stroke); today's point is an HTML dot so it stays round. */
function curve(a, name){
  const n = a.length, y = v => 2 + (10 - Math.max(0, Math.min(10, +v))) * 2;          // viewBox 0 0 100 24, y 2…22
  const pts = a.map((v,i)=>`${n>1 ? +(i*100/(n-1)).toFixed(2) : 100},${y(v)}`);
  return `<span class="ln cv" role="img" aria-label="${attr(name)}, last ${n} days: ${a.join(", ")}">`
    + `<svg viewBox="0 0 100 24" preserveAspectRatio="none" aria-hidden="true">`
    + `<line class="cv-m" x1="0" y1="12" x2="100" y2="12"/>`                          // midline = 5
    + `<polyline class="cv-h" points="${pts.join(" ")}"/><polyline class="cv-l" points="${pts.join(" ")}"/></svg>`
    + `<i class="cv-p" style="top:${+(y(a[n-1])/24*100).toFixed(2)}%"></i></span>`;
}

/* dates for cal / linemarks: ISO "2026-09-14" in UTC (no time zones, no DST), label "Tue 28 Oct" */
const DAY = 864e5, WDAY = ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"], MON = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
const isoT = s => Date.parse(s + "T00:00:00Z");
const dayLabel = t => { const d = new Date(t); return `${WDAY[d.getUTCDay()]} ${d.getUTCDate()} ${MON[d.getUTCMonth()]}`; };

/* intake calendar: one string per week (Mon → Sun), oldest first; the last character of the last week is today.
   A letter from `key` = taken, key = {letter: [tap label, size relative to the usual dose, legend label | false]};
   "o" = planned but skipped (ring); "-" = planned for later today (faint); "." = not planned (small pale dot).
   Play: a tapped day names itself below.
   doses = ["morning","noon","evening"]: several doses a day. Each day is then one token per day, days separated by spaces
   ("xxx xox xx-"), one character per dose; the dot is split into one segment per dose, left to right (a skipped dose =
   a hollow segment, a smaller dose = a paler one). The tap names every dose ("Sat 31 Oct · morning ✓ · noon skipped …").
   gap:true = one line under the calendar names the most repeated gap, counted from the grid ("Noon dose missed on
   3 of 7 Saturdays."; only when one dose was missed on the same weekday at least 3 times); a string = that line as is.
   change = [["2026-10-12","1 mg from today"], …]: the day a new version of the protocol starts (dose changed). A short
   dashed line at the left edge of that day (like the chart's "dose changed" line), "dose changed" in the legend, and the
   text in the day's tap line. So the jump in dot size between two rows reads as a change, not as a drawing glitch. */
const WDAYS = ["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday","Sunday"];   // calendar columns, Monday first
function calSeg(n, sizes, marks){                       // one dot split into n vertical segments (viewBox -10…10)
  const R = 10, g = n > 1 ? 1.5 : 0, w = (2*R - (n-1)*g) / n;
  const band = (a, b, r) => { a = Math.max(a, -r); b = Math.min(b, r);
    const ya = Math.sqrt(Math.max(0, r*r - a*a)).toFixed(2), yb = Math.sqrt(Math.max(0, r*r - b*b)).toFixed(2), f = v => +v.toFixed(2);
    return `M${f(a)} -${ya}A${r} ${r} 0 0 1 ${f(b)} -${yb}L${f(b)} ${yb}A${r} ${r} 0 0 1 ${f(a)} ${ya}Z`; };
  return `<svg viewBox="-10 -10 20 20" aria-hidden="true">${marks.map((m, k)=>{
    const a = -R + k*(w + g), b = a + w;
    if(m === "o") return `<path class="sk" d="${band(a + .8, b - .8, R - .8)}"/>`;          // hollow: the outline sits inside the segment
    if(m === "-") return `<path class="pd" d="${band(a, b, R)}"/>`;
    if(m === ".") return "";
    return `<path class="tk" d="${band(a, b, R)}"${sizes[k] < 1 ? ` style="opacity:${Math.max(.38, sizes[k]).toFixed(2)}"` : ""}/>`;
  }).join("")}</svg>`;
}
/* qcal: one month, Monday first; marks = {"YYYY-MM-DD": "q" | "dsq"} fill those days, today gets a ring. y, m (0-based) */
function qcal(x){
  const N = ["January","February","March","April","May","June","July","August","September","October","November","December"];
  const first = new Date(Date.UTC(x.y, x.m, 1)), len = new Date(Date.UTC(x.y, x.m + 1, 0)).getUTCDate(), pad = (first.getUTCDay() + 6) % 7;
  const cells = [];
  for(let i=0; i<pad; i++) cells.push(`<span></span>`);
  for(let d=1; d<=len; d++){
    const k = `${x.y}-${String(x.m+1).padStart(2,"0")}-${String(d).padStart(2,"0")}`, mk = (x.marks||{})[k];
    cells.push(`<span class="qd${mk?" on "+mk:""}${k===x.today?" now":""}">${d}</span>`);
  }
  return `<div class="qcal"><b class="qc-m">${N[x.m]} ${x.y}</b><div class="qc-g">${"MTWTFSS".split("").map(d=>`<i>${d}</i>`).join("")}${cells.join("")}</div></div>`;
}
function cal(x){
  const t0 = isoT(x.from), key = x.key || {}, idle = x.idle || "not planned", D = x.doses, nD = D ? D.length : 1;
  const W = D ? x.weeks.map(wk=>wk.trim() ? wk.trim().split(/\s+/) : []) : x.weeks.map(wk=>wk.split("")), last = W.length - 1;
  const days = [];                                                   // {r, c, tk, now} for every day up to today
  W.forEach((wk, r)=>wk.forEach((tk, c)=>{ if(tk && tk !== " ") days.push({r, c, tk, now: r === last && c === wk.length - 1}); }));
  const say = d => {
    const tk = d.tk, ks = tk.split("").map(ch=>key[ch]).filter(Boolean);
    if(!D){ const k = key[tk]; return k ? k[0] : tk === "o" ? "skipped" : tk === "-" ? "not yet" : idle; }
    if(/^\.+$/.test(tk)) return idle;
    const one = ks.length && ks.every(k=>k === ks[0]) && ks[0][1] !== 1 ? ks[0] : null;   // all taken at the same smaller dose: say it once
    return (one ? one[0] : "") + "\n" + tk.split("").map((ch, k)=>{ const kk = key[ch];   // "\n": the doses go on a line of their own
      if(ch === ".") return null;
      return `${D[k]} ${kk ? (one || kk[1] === 1 ? "✓" : kk[0]) : ch === "o" ? "skipped" : "not yet"}`; }).filter(Boolean).join(" · ");
  };
  const label = (d, t) => { const [a, b] = say(d).split("\n");      // data-d: date (· dose) and, with doses, a line break (&#10;) before them
    return attr(t + (a ? " · " + a : "")) + (b !== undefined ? "&#10;" + attr(b) : ""); };
  const CH = {}; (x.change || []).forEach(([dt, l])=>{ CH[Math.round((isoT(dt) - t0) / DAY)] = l; });   // day index → change text
  let i = 0, prevM = -1;
  const rows = W.map((wk, r)=>{
    const m = new Date(t0 + r*7*DAY).getUTCMonth();                 // month label where a week starts in a new month
    const ml = m !== prevM ? MON[m] : ""; prevM = m;
    const cells = Array.from({length:7}, (_, c)=>{
      const tk = wk[c]; if(tk === undefined || tk === " ") return `<span class="f"></span>`;   // future
      const chg = CH[r*7+c], cg = chg ? `<b class="cg" aria-hidden="true"></b>` : "";
      const d = {r, c, tk, now: r === last && c === wk.length - 1}, lab = label(d, (d.now ? "Today" : dayLabel(t0 + (r*7+c)*DAY)) + (chg ? " · " + chg : ""));
      const whole = D && tk.split("").every(ch=>key[ch] && key[ch] === key[tk[0]]);   // every dose taken at one dose: a plain dot, as quiet as once a day
      if(D && !whole && !/^\.+$/.test(tk)){                          // a deviation: one segment per dose
        const sz = tk.split("").map(ch=>key[ch] ? key[ch][1] : 1), top = Math.max(...tk.split("").map((ch, k)=>key[ch] ? sz[k] : 0)) || 1;
        return `<span class="cs${d.now?" now":""}" data-d="${lab}" style="--i:${i++};--s:${top}"><i>${calSeg(nD, sz.map(s=>s / top), tk.split(""))}</i>${cg}</span>`;
      }
      const k = key[whole ? tk[0] : tk], kind = k ? "t" : tk === "o" ? "o" : tk === "-" ? "p" : "n";
      return `<span class="${kind}${d.now?" now":""}" data-d="${lab}" style="--i:${i++}${k?`;--s:${k[1]}`:""}"><i></i>${cg}</span>`;
    }).join("");
    return `<div class="cr"><span class="cm">${ml}</span>${cells}</div>`;
  }).join("");
  const has = ch => days.some(d=>d.tk.includes(ch));
  const leg = (D ? `<span><i class="sg">${calSeg(nD, D.map(()=>1), D.map(()=>"x"))}</i>${D.join(" · ")}</span>` : "")
    + Object.entries(key).filter(([ch,k])=>k[2] !== false && has(ch)).map(([,k])=>`<span><i class="t" style="--s:${k[1]}"></i>${k[2] || k[0]}</span>`).join("")
    + (Object.keys(CH).length ? `<span><i class="cg"></i>dose changed</span>` : "")
    + (has("o") ? (D ? `<span><i class="sg">${calSeg(nD, D.map(()=>1), D.map((_, k)=>k === nD >> 1 ? "o" : "x"))}</i>skipped</span>`   // a split dot with a hollow segment
      : `<span><i class="o"></i>skipped</span>`) : "") + (has(".") ? `<span><i class="n"></i>${idle}</span>` : "");
  let gap = typeof x.gap === "string" ? x.gap : "";
  if(x.gap === true){                                                // the most repeated gap: one dose, one weekday, ≥ 3 times
    let best = null;
    for(let k=0;k<nD;k++) for(let c=0;c<7;c++){
      const on = days.filter(d=>d.c === c && d.tk[k] && d.tk[k] !== "." && d.tk[k] !== "-"), miss = on.filter(d=>d.tk[k] === "o").length;
      if(miss >= 3 && (!best || miss > best.miss || (miss === best.miss && on.length < best.of))) best = {k, c, miss, of:on.length};
    }
    if(best) gap = `${D ? D[best.k][0].toUpperCase() + D[best.k].slice(1) + " dose missed" : "Missed"} on ${best.miss} of ${best.of} ${WDAYS[best.c]}s.`;
  }
  return `<div class="cal${D?" multi":""}"><div class="cr ch"><span></span>${"MTWTFSS".split("").map(d=>`<span>${d}</span>`).join("")}</div>${rows}`
    + `<div class="cal-say">Tap a day</div><div class="cal-leg">${leg}</div>${gap ? `<p class="cal-gap">${gap}</p>` : ""}</div>`;
}

/* score line with marks: series = [[name, one digit per day from `from` to today ("a" = 10, "." = none)], …],
   fixed 0–10 scale; marks = ["2026-10-06", …] (thin line per intake) or [["2026-10-12","dose changed"]] (labelled).
   The chips above switch the series in Play; Library and Flows show series `on`.
   Insights extras: avg = ["2026-10-12"] splits the weeks at these dates, each part gets a flat line at its average
   (per series, labelled); q = a question as the card's title (a pinned answer); say = one sentence under the chart. */
function linemarks(x){
  const S = x.series, on = x.on || 0, n = S[0][1].length, t0 = isoT(x.from);
  const X = i => n > 1 ? +(i*100/(n-1)).toFixed(2) : 100, Y = v => +(2 + (10 - v) * 3.6).toFixed(2);   // viewBox 0 0 100 40
  const val = c => c === "a" ? 10 : +c;
  const di = d => Math.round((isoT(d) - t0) / DAY);
  const marks = (x.marks || []).map(m=>Array.isArray(m) ? {i:di(m[0]), l:m[1]} : {i:di(m)});
  const months = []; for(let i=0;i<n;i++){ const d = new Date(t0 + i*DAY); if(i===0 || d.getUTCDate()===1) months.push({i, l:MON[d.getUTCMonth()]}); }
  const al = p => p < 8 ? "l" : p > 92 ? "r" : "";
  const lines = S.map(([nm, s], k)=>{
    const pts = s.split("").map((c,i)=>c === "." ? null : `${X(i)},${Y(val(c))}`).filter(Boolean).join(" ");
    return `<polyline class="lm-l${k===on?"":" off"}" data-s="${k}" points="${pts}"/>`;
  }).join("");
  const dots = S.map(([, s], k)=>`<i class="lm-p${k===on?"":" off"}" data-s="${k}" style="top:${+(Y(val(s[n-1]))/40*100).toFixed(2)}%"></i>`).join("");
  const cuts = x.avg ? [0, ...x.avg.map(di), n] : [], avg = [];
  S.forEach(([, s], k)=>{ for(let j=0;j<cuts.length-1;j++){
    const a = cuts[j], b = cuts[j+1] - 1, v = s.slice(a, b+1).split("").filter(c=>c !== ".").map(val);
    if(v.length) avg.push({k, a, b, m:v.reduce((p,q)=>p+q, 0) / v.length});
  } });
  const avgL = avg.map(o=>`<line class="lm-av${o.k===on?"":" off"}" data-s="${o.k}" x1="${X(o.a)}" y1="${Y(o.m)}" x2="${X(o.b)}" y2="${Y(o.m)}"/>`).join("");
  const avgT = avg.map(o=>`<span class="lm-al${o.k===on?"":" off"}" data-s="${o.k}" style="left:${X((o.a+o.b)/2)}%;top:${+(Y(o.m)/40*100).toFixed(2)}%">${o.m.toFixed(1)}</span>`).join("");
  return `<div class="lm${avg.length?" av":""}"><div class="pills lm-c">${S.map(([nm],k)=>`<span class="${k===on?"on":""}">${nm}</span>`).join("")}</div>`
    + `<div class="lm-card">${x.q?`<div class="lm-q">${x.q}</div>`:""}<div class="lm-h"><b class="lm-name">${S[on][0]}</b> · ${x.n || ""}</div>`
    + `<div class="lm-plot"><span class="lm-y"><i>10</i><i>5</i><i>0</i></span><div class="lm-a" role="img" aria-label="${attr(x.n)}">`
    + `<svg viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden="true"><line class="lm-g" x1="0" y1="20" x2="100" y2="20"/>`
    + months.filter(m=>m.i).map(m=>`<line class="lm-g" x1="${X(m.i)}" y1="0" x2="${X(m.i)}" y2="40"/>`).join("")
    + marks.map(m=>`<line class="lm-m${m.l?" lb":""}" x1="${X(m.i)}" y1="${m.l?0:2}" x2="${X(m.i)}" y2="40"/>`).join("")
    + `<g class="lm-s">${lines}${avgL}</g></svg>`
    + marks.map(m=>m.l ? `<span class="lm-ml ${al(X(m.i))}" style="left:${X(m.i)}%">${m.l}</span>` : `<i class="lm-md" style="left:${X(m.i)}%"></i>`).join("")
    + avgT + dots + `</div></div>`
    + `<div class="lm-x">${months.map(m=>`<span class="${al(X(m.i))}" style="left:${X(m.i)}%">${m.l}</span>`).join("")}</div>`
    + `${x.say?`<p class="lm-say">${x.say}</p>`:""}</div></div>`;
}

/* pattern: one finding in one plain sentence. n = how often / how long ("Seen 4 times"), conf = hint | likely | strong
   (a quiet word), src = the area the finding comes from (Cozy: the tile wears that area's world, PRINCIPLES 9; the icon
   is Insights' own: a finding, or with ic:"overview" an evaluation; em = its statistical emblem in Studio, a key of
   ClayIcons.emblem (lib/clay-icons.js) such as "stat-earlier-later"). big:true = the evidence screen's title: the
   sentence large, the word and n as one line under it. stat = Studio's data strip under the sentence (number, small chart,
   n and a confidence meter; screens/insights/home.js), handed on as data-stat for the studio pass in lib/cozy.js; other themes
   draw nothing from it. */
function pattern(x){
  const c = x.conf ? `<span class="pa-c" data-c="${x.conf}">${x.conf}</span>` : "";
  if(x.big) return `<div class="pa big"><b class="pa-l">${x.l}</b><span class="pa-m">${c}${x.n ? `<span>${x.n}</span>` : ""}</span></div>`;
  return tag(`<div class="pa" data-src="${x.src || ""}"${x.ic ? ` data-ic="${x.ic}"` : ""}${x.em ? ` data-em="${x.em}"` : ""}${x.stat ? ` data-stat="${attr(JSON.stringify(x.stat))}"` : ""}><i class="pa-ic" aria-hidden="true"></i><span class="pa-t"><b class="pa-l">${x.l}</b>`
    + `<span class="pa-m">${x.n ? `<span>${x.n}</span>` : ""}${c}</span></span><span class="c">${x.go ? "›" : ""}</span></div>`, x.go, x.l);
}

/* compare: two groups of days on the same 0–10 scale, one dot per day, a bar at each average, the difference big.
   a = {l, v:[values], d:[day labels]} (few days, large dots, tappable in Play: date and value below),
   b = {l, v:"digits"} (many days, small dots, three per row at each value). Inline SVG, scales as a whole.
   b = {l, v:[values], d:[labels]} = a few values like a (large tappable dots; the trial's week averages).
   tap = the hint under the chart (default "Tap one of the N days"). */
function compare(x){
  const A = x.a, B = x.b, bBig = Array.isArray(B.v), vb = bBig ? B.v : String(B.v).split("").filter(c=>c !== ".").map(c=>c === "a" ? 10 : +c);
  const mean = a => a.reduce((p,q)=>p+q, 0) / a.length, ma = mean(A.v), mb = mean(vb), d = ma - mb;
  const X = v => +(16 + v * 28.8).toFixed(1), W = 320;                   // value 0 … 10 → x 16 … 304
  const cnt = {};
  /* large tappable dots; a dot that would touch one already drawn (same or close value) goes one step up */
  const bigDots = (G, vals, y0, cls) => { const rows = [];
    return vals.map((v, i)=>{ let k = 0; while((rows[k] || []).some(p=>Math.abs(p - X(v)) < 14)) k++; (rows[k] = rows[k] || []).push(X(v));
      const cy = y0 - k * 15, lab = `${(G.d || [])[i] || ""} · ${x.l.toLowerCase()} ${v}`;
      return `<g class="cpw-pt" data-d="${attr(lab)}"><circle class="cpw-hit" cx="${X(v)}" cy="${cy}" r="12"/><circle class="${cls}" cx="${X(v)}" cy="${cy}" r="6.5"/></g>`; }).join(""); };
  const ptsB = bBig ? bigDots(B, vb, 152, "cpw-b")
    : vb.map(v=>{ const k = cnt[v] = (cnt[v] || 0) + 1, col = (k - 1) % 3, row = Math.floor((k - 1) / 3);
    return `<circle class="cpw-b" cx="${X(v) + (col - 1) * 8}" cy="${160 - row * 8}" r="3.3"/>`; }).join("");
  const ptsA = bigDots(A, A.v, 66, "cpw-a");
  const ticks = Array.from({length:11}, (_, v)=>`<line class="cpw-t" x1="${X(v)}" y1="176" x2="${X(v)}" y2="${v % 5 ? 179 : 181}"/>`).join("")
    + [0, 5, 10].map(v=>`<text class="cpw-x" x="${X(v)}" y="195" text-anchor="middle">${v}</text>`).join("");
  const f = v => v.toFixed(1), dd = (d >= 0 ? "+" : "−") + Math.abs(d).toFixed(1);
  const svg = `<svg class="cpw-p" viewBox="0 0 ${W} 200" role="img" aria-label="${attr(`${A.l}: average ${f(ma)}. ${B.l}: average ${f(mb)}. Difference ${dd}.`)}">`
    + `<text class="cpw-rl" x="0" y="14">${A.l}</text><text class="cpw-rv" x="${W}" y="14" text-anchor="end">avg ${f(ma)}</text>`
    + `<text class="cpw-rl" x="0" y="100">${B.l}</text><text class="cpw-rv" x="${W}" y="100" text-anchor="end">avg ${f(mb)}</text>`
    + `<line class="cpw-ax" x1="${X(0)}" y1="176" x2="${X(10)}" y2="176"/>${ticks}`
    + `<line class="cpw-g" x1="${X(ma)}" y1="80" x2="${X(ma)}" y2="168"/>`                       // the first average carried down
    + ptsB + `<line class="cpw-m b" x1="${X(mb)}" y1="110" x2="${X(mb)}" y2="168"/>`
    + `<line class="cpw-m" x1="${X(ma)}" y1="24" x2="${X(ma)}" y2="76"/>` + ptsA + `</svg>`;
  return `<div class="cpw"><div class="cpw-h"><span class="cpw-t1"><b>${x.l}</b>${x.n ? `<span class="n">${x.n}</span>` : ""}</span>`
    + `<span class="cpw-d"><b>${dd}</b><span class="n">${d >= 0 ? "higher" : "lower"}</span></span></div>${svg}`
    + `<div class="cpw-say">${x.tap || `Tap one of the ${A.v.length} days`}</div></div>`;
}

/* diffs: everything that was different around one kind of event (an evaluation, not one finding), in one card.
   l / n = the card's head ("Two days after a dose" · "vs. all other days"). strip = {from, n, marks:[ISO dates], after:2,
   key:["dose","two days after"]} draws the n days from `from` as a row of small dots: a ring on each event day, the
   `after` days after it one short bar, all other days pale dots; months below, the key in one line. groups = [{l:"Better", rows},
   {l:"Worse", worse:true, rows}], rows = [[name, amount, word, dir, src, conf]]: amount big and word small at the end
   ("0.8" · "lower"), dir "up" | "down" = which way the measure went (an arrow), src = where it comes from ("checkins" =
   a check-in score, "health" = Apple Health; a quiet label), conf = hint | likely | strong (the pattern's quiet word).
   Better and worse differ in shape, not only colour: a filled circle vs. a ring around the arrow, under their own head.
   foot = one quiet line at the bottom of the card (the scale: "Check-in scores run from 0 to 10."). */
const DF_SRC = { checkins:"Check-in", health:"Apple Health" };
const DF_ARROW = { up:"M12 18.5V6M6.6 11.2 12 5.8l5.4 5.4", down:"M12 5.5V18M6.6 12.8 12 18.2l5.4-5.4", same:"M6 12h12" };   // same: about the same, a dash in a plain ring
function diffs(x){
  let strip = "";
  if(x.strip){
    const S = x.strip, n = S.n, t0 = isoT(S.from), aft = S.after || 2, X = i => +(8 + i * 304 / (n - 1)).toFixed(1);
    const ev = new Set((S.marks || []).map(d=>Math.round((isoT(d) - t0) / DAY))), win = new Set();
    ev.forEach(i=>{ for(let k=1;k<=aft;k++) win.add(i + k); });
    const dots = Array.from({length:n}, (_, i)=>ev.has(i) ? `<circle class="df-e" cx="${X(i)}" cy="12" r="2.9"/>`
      : win.has(i) ? "" : `<circle class="df-o" cx="${X(i)}" cy="12" r="1.9"/>`).join("")
      + [...ev].filter(i=>i + 1 < n).map(i=>`<line class="df-w" x1="${X(i + 1)}" y1="12" x2="${X(Math.min(n - 1, i + aft))}" y2="12"/>`).join("");   // the days after: one short bar
    const mon = []; for(let i=0;i<n;i++){ const d = new Date(t0 + i*DAY); if(i===0 || d.getUTCDate()===1) mon.push(`<text class="df-x" x="${X(i)}" y="36"${i ? ` text-anchor="middle"` : ""}>${MON[d.getUTCMonth()]}</text>`); }
    const key = S.key || ["dose", `${aft} days after`];
    strip = `<svg class="df-s" viewBox="0 0 320 40" role="img" aria-label="${attr(`${ev.size} ${key[0]}s in ${n} days, the ${key[1]} marked`)}">${dots}${mon.join("")}</svg>`
      + `<div class="df-k"><span><i class="df-ke"></i>${key[0]}</span><span><i class="df-kw"></i>${key[1]}</span></div>`;
  }
  const glyph = (dir, worse) => `<i class="df-g${worse || dir === "same" ? " wo" : ""}${dir === "same" ? " sm" : ""}" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="${DF_ARROW[dir] || DF_ARROW.up}"/></svg></i>`;
  const groups = (x.groups || []).map(g=>`<div class="df-gr${g.worse ? " wo" : ""}${g.l ? "" : " nh"}">${g.l ? `<div class="df-gh">${g.l}</div>` : ""}`   // a group without l: rows only (equals, no better / worse head)
    + g.rows.map(([nm, amt, word, dir, src, conf])=>`<div class="df-r" role="group" aria-label="${attr(`${nm}: ${amt} ${word}${g.l ? ", " + g.l.toLowerCase() : ""}. ${DF_SRC[src] || src || ""}. ${conf || ""}`)}">`
      + glyph(dir, g.worse)
      + `<span class="df-t"><b>${nm}</b><span class="df-m">${src ? `<span class="df-src" data-src="${src}">${DF_SRC[src] || src}</span>` : ""}`
      + `${conf ? `<span class="pa-c" data-c="${conf}">${conf}</span>` : ""}</span></span>`
      + `<span class="df-v"><b>${amt}</b>${word ? `<span class="n">${word}</span>` : ""}</span></div>`).join("") + `</div>`).join("");
  return `<div class="df">${x.l ? `<div class="df-h"><b>${x.l}</b>${x.n ? `<span class="n">${x.n}</span>` : ""}</div>` : ""}${strip}${groups}${x.foot ? `<p class="df-f">${x.foot}</p>` : ""}</div>`;
}

/* qr: a QR code placeholder (a fixed pattern with the three corner squares, not a real code), l = line under it,
   n = small line. The trial's helper scans it to open the fill plan on their own phone. */
function qr(x){
  const N = 25, P = [[0,0],[0,N-7],[N-7,0]], d = [];
  let s = 11; const rnd = () => (s = (s * 9301 + 49297) % 233280) / 233280;
  const finder = (r, c) => { for(const [R, C] of P){ const i = r - R, j = c - C;
    if(i >= -1 && i <= 7 && j >= -1 && j <= 7) return i >= 0 && j >= 0 && i <= 6 && j <= 6 && (i===0 || i===6 || j===0 || j===6 || (i>=2 && i<=4 && j>=2 && j<=4)) ? 1 : 0; } return -1; };
  for(let r=0;r<N;r++) for(let c=0;c<N;c++){ const f = finder(r, c); if(f === -1 ? rnd() < .48 : f) d.push(`M${c} ${r}h1v1h-1z`); }
  return `<div class="qr"><svg viewBox="-2 -2 ${N+4} ${N+4}" role="img" aria-label="${attr(x.l || "QR code")}"><rect x="-2" y="-2" width="${N+4}" height="${N+4}" rx="2" fill="#fff"/><path d="${d.join("")}"/></svg>`
    + `${x.l ? `<b>${x.l}</b>` : ""}${x.n ? `<span class="n">${x.n}</span>` : ""}</div>`;
}

/* fill plan (the trial's helper view). ranges = [[from, to, "a"|"b", role?], …] (the trial's plan, TRIAL_PLAN): the numbered
   units as runs that are easy to fill ("1–3 Magnesium 300 mg", "4–21 Placebo" …; neighbouring entries of one kind, e.g. washout
   and block, are merged into one run, the roles mean nothing to the helper), a check-off per run and the totals below
   (a / b = what goes in; unit = what a number is, default "compartments", the trial passes "capsules").
   Older form: rows = "BAAB…" (A = substance, B = placebo), one box per week of `per` capsules, the weeks of a pair together.
   done = runs (boxes) already ticked off. Play: a tap ticks one off (visual only). */
function fill(x){
  const n = x.done || 0, row = (i, num, k, sub) => `<div class="fl-r${i < n ? " done" : ""}${x.ranges || i % 2 ? " pe" : ""}" data-k="${k}" role="checkbox" aria-checked="${i < n}">`
    + `<b class="fl-n">${num}</b><span class="fl-t"><b>${k === "A" ? x.a : x.b}</b><span class="n">${sub}</span></span><i class="fl-c" aria-hidden="true"></i></div>`;
  if(x.ranges){
    const R = x.ranges.map(([f, t, k])=>[f, t, String(k).toUpperCase()]).reduce((p, r)=>{ const q = p[p.length - 1];
      if(q && q[2] === r[2] && q[1] + 1 === r[0]) q[1] = r[1]; else p.push(r); return p; }, []), sum = k => R.filter(r=>r[2] === k).reduce((p, r)=>p + r[1] - r[0] + 1, 0);
    return `<div class="fill rg">${R.map(([f, t, k], i)=>row(i, f === t ? f : `${f}–${t}`, k, `${t - f + 1} ${x.unit || "compartments"}`)).join("")}`
      + `<div class="fl-tot"><span><b>${sum("A")}</b> ${x.a}</span><span><b>${sum("B")}</b> ${x.b}</span></div></div>`;
  }
  return `<div class="fill">${x.rows.split("").map((k, i)=>row(i, i + 1, k, `Week ${i+1} · ${x.per || 7} capsules`)).join("")}</div>`;
}

/* organizer (trial helper, organizer way): one week of a pill organizer, seven compartments Mon … Sun. plan = the trial's
   plan ([[from, to, "a"|"b", role?], …], TRIAL_PLAN); week (1-based) picks days (week − 1) · 7 + 1 … + 7. Each compartment
   shows what goes in, in the colour language of the daystrip's reveal (--trial-a / --trial-b, lib/style.css): a = a filled dot,
   b = a ring, each with its first letter, so the two differ without colour too. Roles (washout)
   are ignored: for the helper every day is simply one kind or the other. done = compartments already filled, from Monday
   on (drawn with a tick). Legend with the full words and this week's counts below. Play: a tap toggles a tick (visual only). */
function organizer(x){
  const kind = []; (x.plan || []).forEach(([f, t, k])=>{ for(let i = f; i <= t; i++) kind[i] = String(k).toLowerCase() === "a" ? "a" : "b"; });
  const w = x.week || 1, D = ["Mon","Tue","Wed","Thu","Fri","Sat","Sun"], n = x.done || 0;
  const days = D.map((_, i)=>kind[(w - 1) * 7 + 1 + i] || "b"), na = days.filter(d=>d === "a").length;
  const lt = k => (k === "a" ? x.a : x.b).trim()[0].toUpperCase(), word = s => s.split(/[ (]/)[0];
  return `<div class="org"><div class="og-row">${days.map((d, i)=>`<div class="og-c${i < n ? " done" : ""}" data-k="${d}" role="checkbox" aria-checked="${i < n}" aria-label="${D[i]}: ${attr(d === "a" ? x.a : x.b)}">`
      + `<span class="og-d">${D[i]}</span><i class="og-p" data-k="${d}">${lt(d)}</i><i class="og-t" aria-hidden="true"></i></div>`).join("")}</div>`
    + `<div class="og-k"><span><i class="og-p" data-k="a">${lt("a")}</i>${x.a}</span><span><i class="og-p" data-k="b">${lt("b")}</i>${x.b}</span></div>`
    + `<div class="og-n">${na} ${word(x.a)} · ${7 - na} ${word(x.b).toLowerCase()}</div></div>`;
}

/* needs: what a task asks for, as small picture tiles two to a row (trials/helper-setup, "You'll need"). items =
   [[icon, label, amount], …]: a line glyph on top (NEED_IC, 24 grid, round strokes in currentColor like the Cozy icons),
   the thing in one or two words, the amount under it in the quiet text style. Plain: no links, no ticks. */
const NEED_F = 'fill="currentColor" fill-opacity=".16"';
const NEED_IC = {
  capsule:   `<g transform="rotate(-45 12 12)"><rect x="3.8" y="8.4" width="16.4" height="7.2" rx="3.6"/><path d="M12 8.4h-4.6a3.6 3.6 0 0 0 0 7.2H12z" fill="currentColor" stroke="none"/></g>`,
  jar:       `<rect x="7" y="3.8" width="10" height="3.4" rx="1.2"/><path d="M7.6 7.2h8.8a2.2 2.2 0 0 1 2.2 2.2v8.6a2.4 2.4 0 0 1-2.4 2.4H7.8a2.4 2.4 0 0 1-2.4-2.4V9.4a2.2 2.2 0 0 1 2.2-2.2z" ${NEED_F}/><path d="M8.6 13.6h6.8"/>`,
  bowl:      `<path d="M4 11.6h16a8 8 0 0 1-16 0z" ${NEED_F}/><path d="M7.4 11.6q1.6-3.4 4.6-3.4t4.6 3.4M9.4 20h5.2"/>`,
  organizer: `<rect x="2.8" y="7.6" width="18.4" height="9.4" rx="2.2" ${NEED_F}/><path d="M5.4 7.6v9.4M8 7.6v9.4M10.7 7.6v9.4M13.3 7.6v9.4M16 7.6v9.4M18.6 7.6v9.4" stroke-width="1.5"/>`,
};
const needs = x => `<div class="needs">${x.items.map(([ic, l, n])=>`<div class="nd"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${NEED_IC[ic] || ""}</svg>`
  + `<b>${l}</b>${n ? `<span class="n">${n}</span>` : ""}</div>`).join("")}</div>`;

/* checks: a short checklist (trials/helper-check). rows = [[label, note, done], …]: a round tick box, the label and a quiet
   note. Play: a tap toggles the tick (visual only). */
const checks = x => `<div class="checks">${x.rows.map(o=>`<div class="ck-r${o[2] ? " done" : ""}" role="checkbox" aria-checked="${!!o[2]}">`
  + `<i class="ck-c" aria-hidden="true"></i><span class="ck-t"><b>${o[0]}</b>${o[1] ? `<span class="n">${o[1]}</span>` : ""}</span></div>`).join("")}</div>`;

/* photo: a placeholder for a camera picture, a rounded 4:3 frame. state "empty": a camera glyph and the label l inside;
   "taken": a simple drawn pill organizer (seven compartments, one look-alike capsule each) as the photo, l under it. */
function photo(x){
  if(x.state !== "taken") return `<div class="photo"><div class="ph-f"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">`
    + `<path d="M3.5 8.5a2 2 0 0 1 2-2h2.2l1.5-2.2h5.6l1.5 2.2h2.2a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2z"/><circle cx="12" cy="13" r="3.6"/></svg><span>${x.l || ""}</span></div></div>`;
  const cell = i => { const cx = 34 + i * 33; return `<rect x="${cx - 14}" y="84" width="28" height="48" rx="6" fill="#F4F6F9" stroke="#B7C2CF" stroke-width="1.5"/>`
    + `<rect x="${cx - 14}" y="64" width="28" height="14" rx="4" fill="#C9D3DE"/>`
    + `<g transform="translate(${cx} 108) rotate(${[-20, 14, -8, 24, -14, 6, -26][i]})"><rect x="-6" y="-11" width="12" height="22" rx="6" fill="#F7EFE2" stroke="#C8B79C" stroke-width="1.2"/><path d="M-6 0h12" stroke="#C8B79C" stroke-width="1.2"/></g>`; };
  return `<div class="photo taken"><div class="ph-f"><svg viewBox="0 0 264 198" role="img" aria-label="${attr(x.l || "Photo")}">`
    + `<rect width="264" height="198" fill="#D8CDBD"/><rect x="12" y="56" width="240" height="86" rx="10" fill="#E3E9F0" stroke="#A9B6C4" stroke-width="1.5"/>`
    + [0,1,2,3,4,5,6].map(cell).join("") + `</svg></div>${x.l ? `<span class="ph-l">${x.l}</span>` : ""}</div>`;
}

/* daystrip (trial): every day of the trial as one dot, 28 to a line, day numbers at the ends of each line.
   veil:true + days = n: the person's side while setting up and running; all days look the same, because the app places the
   blocks and keeps them hidden (no line between blocks, no weekday). plan = [[from, to, "a"|"b", role?], …] = the reveal after
   the end: real days filled, placebo days a ring; role "w" (washout, before every block, on top of it) faint, in the
   kind it is taken as. Older form without roles: skip = the first `skip` days of each entry faint.
   upto = show only days 1…upto (stopped early). key = [real, placebo, washout] labels (only what occurs).
   l = one sentence under the strip. sum = [result, formula]: the arithmetic as a sum taken in at a glance, between the
   strip and `l` ("8 weeks → 63 days" over "7 blocks × (2 washout + 7 days)"). */
function daystrip(x){
  let d = [];
  if(x.plan) x.plan.forEach(([f, t, k, r])=>{ for(let i = f; i <= t; i++) d.push((String(k).toLowerCase() === "a" ? "a" : "b")
    + (r === "w" || !r && i - f < (x.skip || 0) ? "f" : "")); });
  else d = Array.from({length:x.days || 56}, ()=>"v");
  if(x.upto) d = d.slice(0, x.upto);
  const lines = []; for(let i = 0; i < d.length; i += 28) lines.push(d.slice(i, i + 28));
  const dot = c => `<i class="${c[0]}${c[1] ? " " + c[1] : ""}"></i>`;
  const strip = lines.map((L, j)=>`<div class="dsl"><div class="dsd">${L.map(dot).join("")}${"<i class=\"e\"></i>".repeat(28 - L.length)}</div>`
    + `<div class="dsx"${L.length < 28 ? ` style="--n:${L.length}"` : ""}><span>${j * 28 + 1}</span><span>${j * 28 + L.length}</span></div></div>`).join("");
  const has = k => d.some(c=>c === k), hasF = k => d.some(c=>c === k + "f");
  const key = x.key && x.plan ? `<div class="ds-k">${has("a") ? `<span><i class="a"></i>${x.key[0]}</span>` : ""}${has("b") ? `<span><i class="b"></i>${x.key[1]}</span>` : ""}`
    + `${(hasF("a") || hasF("b")) && x.key[2] ? `<span>${hasF("a") ? `<i class="a f"></i>` : ""}${hasF("b") ? `<i class="b f"></i>` : ""}${x.key[2]}</span>` : ""}</div>` : "";
  const role = r => r === "w" ? ", " + ((x.key && x.key[2]) || "washout") : "";
  const aria = x.plan ? `${d.length} days: ` + x.plan.filter(r=>r[0] <= d.length).map(([f, t, k, r])=>`days ${f} to ${Math.min(t, d.length)} ${(String(k).toLowerCase() === "a" ? x.key && x.key[0] : x.key && x.key[1]) || k}${role(r)}`).join(", ")
    : `${d.length} days, all alike: which are real stays hidden`;
  const sum = x.sum ? `<p class="ds-sum"><b>${x.sum[0]}</b>${x.sum[1] ? `<span>${x.sum[1]}</span>` : ""}</p>` : "";
  return `<div class="ds${x.veil ? " veil" : ""}"><div class="ds-s" role="img" aria-label="${attr(aria)}">${strip}</div>${key}${sum}${x.l ? `<p class="ds-n">${x.l}</p>` : ""}</div>`;
}

/* explain: one explanation as a small picture plus one or two sentences, in a white card. {t:"explain", pic:"washout",
   l:"Title" (optional), n:"Sentence."}. The info icon's sheet holds one (trials/term-*); the guide stacks several
   (trials/guide, guide-prepare). Pictures: inline SVG, 320 wide, in currentColor (Cozy: the dark world colour; Wire: grey),
   real = filled, placebo = ring, washout = faint, veiled = pale (the same code as the daystrip). */
const XP = (() => {
  const T = (x, y, s, a, c) => `<text class="xt${c ? " " + c : ""}" x="${x}" y="${y}"${a && a !== "middle" ? ` text-anchor="${a}"` : ` text-anchor="middle"`}>${s}</text>`;
  const D = (x, y, k, r) => `<circle class="${k[0] === "a" ? "xa" : k[0] === "b" ? "xb" : "xv"}${k[1] ? " xf" : ""}" cx="${+x.toFixed(1)}" cy="${y}" r="${r || 7}"/>`;
  /* capsule: c = centre, L × W, rotated by deg; two-tone like the app's capsule icon (every capsule looks the same) */
  const C = (cx, cy, L, W, deg, solid) => { const h = W / 2, l = L / 2;
    return `<g transform="translate(${cx} ${cy}) rotate(${deg || 0})"><rect class="${solid ? "xa" : "xb"}" x="${-l}" y="${-h}" width="${L}" height="${W}" rx="${h}"/>`
      + `<path class="xa" d="M0 ${-h}H${-l + h}A${h} ${h} 0 0 0 ${-l + h} ${h}H0Z"/><rect class="xl" x="${-l}" y="${-h}" width="${L}" height="${W}" rx="${h}"/></g>`; };
  const N = (x, y, s) => `<circle class="xb" cx="${x}" cy="${y}" r="11"/>${T(x, y + 4.5, s, "middle", "k")}`;   // a number badge
  const ARROW = (x1, x2, y) => `<path class="xl" d="M${x1} ${y}H${x2}M${x2 - 7} ${y - 6}l7 6-7 6"/>`;
  const strip = (runs, x0, w, y, r, veil) => { const n = runs.reduce((p, q)=>p + q[0], 0), st = w / (n - 1); let i = 0, out = "";
    runs.forEach(([len, k])=>{ for(let j = 0; j < len; j++, i++) out += D(x0 + i * st, y, veil ? "v" : k, r); }); return out; };
  const days = i => 24 + i * 24.7;                                    // washout picture: 12 days
  return {
    /* the end of a Magnesium block, the switch, 2 washout days on top (placebo, faint), the next block begins */
    washout: [162, (() => { let s = "";
      s += `<path class="xs" d="M24 76V40H160C176 40 184 74 210 76Z"/><path class="xl" d="M24 40H160C176 40 184 74 210 76H296"/>`;
      s += `<path class="xl xd" d="M160 22V114"/>` + T(160, 15, "switch") + T(24, 31, "effect of Magnesium", "start");
      s += `<rect class="xw" x="${days(6) - 13}" y="84" width="${days(7) - days(6) + 26}" height="30" rx="15"/>`;
      for(let i = 0; i < 12; i++) s += D(days(i), 99, i < 6 ? "a" : i < 8 ? "bf" : "b");
      return s + T(days(2.5), 138, "Magnesium block") + T(days(6.5), 138, "washout", "middle", "k") + T(days(9.5), 138, "Placebo block")
        + T(days(2.5), 154, "compared") + T(days(6.5), 154, "extra") + T(days(9.5), 154, "compared"); })()],
    /* one thing only: a block = days of one kind in a row, exactly as long as chosen (7), its washout days in front of it.
       Two blocks (real, placebo) so "one kind" reads; three labels, no headings (hidden / compared are said elsewhere). */
    block: [96, (() => { const st = 278 / 17, X = i => +(21 + i * st).toFixed(1); let s = "";
      [0, 9].forEach(i=>{ s += `<rect class="xw" x="${X(i) - 11}" y="42" width="${(st + 22).toFixed(1)}" height="24" rx="12"/>`; });
      for(let i = 0; i < 18; i++) s += D(X(i), 54, i < 2 ? "af" : i < 9 ? "a" : i < 11 ? "bf" : "b", 6);
      [[2, 8], [11, 17]].forEach(([a, b])=>{ s += `<path class="xl" d="M${X(a) - 6} 36v-6H${X(b) + 6}v6"/>` + T(X((a + b) / 2), 20, "7 days"); });
      return s + T(X(.5), 88, "washout"); })()],
    /* the drawn order: equal blocks, balanced, not simply alternating (two placebo blocks in a row) */
    randomized: [104, `<rect class="xb" x="14" y="26" width="50" height="50" rx="13"/><g class="xa"><circle cx="28" cy="40" r="4"/><circle cx="39" cy="51" r="4"/><circle cx="50" cy="62" r="4"/></g>`
      + ARROW(76, 104, 51) + ["a","b","b","a"].map((k, b)=>[0,1,2,3].map(j=>D(126 + (b * 4 + j) * 10 + b * 8, 51, k, 4.2)).join("")).join("")
      + T(213, 26, "where a block begins, which kind") + T(213, 84, "drawn by the app, hidden from you")],
    placebo: [118, C(102, 48, 84, 34, -24) + C(218, 48, 84, 34, -24) + `<path class="xl" d="M152 43h16M152 53h16"/>`
      + T(102, 98, "Magnesium", "middle", "k") + T(218, 98, "Placebo", "middle", "k") + T(102, 114, "the real thing") + T(218, 114, "nothing active")],
    blinded: [118, [64, 128, 192, 256].map((x, i)=>C(x, 38, 62, 26, -50) + N(x, 90, String(17 + i))).join("") + T(160, 116, "real or placebo? only the helper knows")],
    primary: [112, `<path class="xl" d="M40 66H280"/>`
      + `<circle class="xa" cx="40" cy="66" r="13"/><g transform="translate(40 66)"><rect x="-5.5" y="-2" width="11" height="8.5" rx="2" fill="#fff"/><path d="M-3.2-2v-2.6a3.2 3.2 0 0 1 6.4 0V-2" fill="none" stroke="#fff" stroke-width="2"/></g>`
      + `<circle class="xb" cx="280" cy="66" r="13"/><path class="xl" d="M274 66.5l4 4 8-8.5"/>`
      + T(24, 36, "fixed", "start", "k") + T(296, 36, "decides", "end", "k")
      + T(24, 102, "before the start", "start") + T(296, 102, "end", "end")],
    composite: [126, [[24,"Fatigue",6],[80,"Pain",3],[136,"Brain fog",5]].map(([x, l, v])=>
        `<rect class="xs" x="${x}" y="${98 - v * 8.4}" width="30" height="${(v * 8.4).toFixed(1)}" rx="6"/><rect class="xl" x="${x}" y="${98 - v * 8.4}" width="30" height="${(v * 8.4).toFixed(1)}" rx="6"/>`
        + T(x + 15, +(98 - v * 8.4 - 8).toFixed(1), String(v), "middle", "k") + T(x + 15, 118, l)).join("")
      + ARROW(184, 212, 72) + `<rect class="xa" x="228" y="${(98 - 4.7 * 8.4).toFixed(1)}" width="66" height="${(4.7 * 8.4).toFixed(1)}" rx="8"/>`
      + T(261, +(98 - 4.7 * 8.4 - 8).toFixed(1), "4.7", "middle", "k") + T(261, 118, "Symptom score", "middle", "k")],
    "prep-fill": [98, `<g transform="translate(32 28) rotate(-10)"><path class="xa" d="M22-12H0A12 12 0 0 0 0 12H22Z"/></g>`
      + `<g transform="translate(108 22) rotate(-10)"><path class="xb" d="M-24-12H0A12 12 0 0 1 0 12H-24Z"/></g>`
      + `<path class="xs" d="M22 80Q66 50 110 80Z"/><path class="xl" d="M22 80Q66 50 110 80Z"/>` + T(66, 95, "powder") + ARROW(124, 152, 50)
      + C(204, 46, 70, 28, -24) + C(272, 46, 70, 28, -24) + T(204, 95, "substance") + T(272, 95, "filler")],
    "prep-nest": [92, `<g transform="translate(160 42) rotate(-10)"><rect class="xb" x="-82" y="-28" width="164" height="56" rx="28"/>`
      + (() => { let s = ""; for(let x = -66; x <= 66; x += 11) for(const y of [-16, -5.5, 5.5, 16]){
          if(Math.abs(x) < 42 && Math.abs(y) < 15) continue;                                   // the small capsule sits here
          if(Math.abs(x) > 54 && (Math.abs(x) - 54) ** 2 + y * y > 400) continue;             // outside the rounded ends
          s += `<circle class="xs" cx="${x}" cy="${y}" r="3.4"/>`; } return s; })()
      + C(0, 0, 70, 24, 0) + `<rect class="xl" x="-82" y="-28" width="164" height="56" rx="28"/></g>` + T(160, 88, "the small one inside, the gap filled")],
    "prep-match": [96, `<path class="xl" d="M160 22V80M132 82h56M84 24H236M98 24l-16 36M98 24l16 36M222 24l-16 36M222 24l16 36"/>`
      + `<path class="xs" d="M74 60h48a24 12 0 0 1-48 0Z"/><path class="xl" d="M74 60h48a24 12 0 0 1-48 0Z"/><path class="xs" d="M198 60h48a24 12 0 0 1-48 0Z"/><path class="xl" d="M198 60h48a24 12 0 0 1-48 0Z"/>`
      + `<circle class="xa" cx="160" cy="22" r="5"/>` + C(98, 52, 34, 14, 0) + C(222, 52, 34, 14, 0)],
    "prep-sachet": [96, [[40,"7"],[104,"8"]].map(([x, s])=>`<path class="xb" d="M${x} 20l6 5 6-5 6 5 6-5 6 5 6-5 6 5 6-5V78H${x}Z"/>` + N(x + 24, 52, s)).join("")
      + ARROW(174, 202, 52) + `<path class="xs" d="M226 30h64l-7 52h-50Z"/><path class="xl" d="M226 30h64l-7 52h-50ZM229 44h58"/>`],
  };
})();
function explain(x){
  const p = XP[x.pic];
  return `<div class="xp${x.l ? " has-l" : ""}">${p ? `<svg class="xp-p" viewBox="0 0 320 ${p[0]}" role="img" aria-label="${attr(x.alt || x.l || x.pic)}">${p[1]}</svg>` : ""}`
    + `<div class="xp-t">${x.l ? `<b>${x.l}</b>` : ""}${x.n ? `<span class="n">${x.n}</span>` : ""}</div></div>`;
}

/* more: a quiet line of actions; the first (l) unfolds rows of numbers and a sentence (Play starts folded, Library shows
   it open). act = a second quiet action beside it (goAct = its target). */
function more(x){
  const rows = (x.rows || []).map(([k, v])=>`<div class="item"><span>${k}</span><span class="r">${v}</span></div>`).join("");
  return `<div class="more"><div class="more-a"><span class="more-h">${x.l}<i aria-hidden="true">⌄</i></span>`
    + `${x.act ? `<span class="more-x"${hot(x.goAct, x.act)}>${x.act} ›</span>` : ""}</div>`
    + `<div class="more-b">${rows}${x.n ? `<p class="more-n">${x.n}</p>` : ""}</div></div>`;
}

/* protocol list: rows = [name, sub, last 14 days, go, kids]. Days: "x" taken, "h" smaller dose, "o" planned but
   skipped, "." not planned. kids = [[name, sub, go], …] makes the row a group that unfolds (Play; open in Library). */
const strip14 = s => s ? `<span class="ps" aria-label="last 14 days">${s.split("").map(c=>`<i class="${c==="x"?"x":c==="h"?"h":c==="o"?"o":""}"></i>`).join("")}</span>` : `<span class="ps"></span>`;
function plist(x){
  return `<div class="pl">${x.rows.map(o=>{
    const [nm, sub, days, go, kids] = o;
    const row = `<div class="plr${kids?" pg":""}"${hot(go,nm)}><span class="pt"><b>${nm}</b>${sub?`<span class="n">${sub}</span>`:""}</span>${strip14(days)}<span class="c">${kids||go?"›":""}</span></div>`;
    return kids ? row + `<div class="pk">${kids.map(k=>`<div class="plr k"${hot(k[2],k[0])}><span class="pt"><b>${k[0]}</b>${k[1]?`<span class="n">${k[1]}</span>`:""}</span><span class="ps"></span><span class="c">${k[2]?"›":""}</span></div>`).join("")}</div>` : row;
  }).join("")}</div>`;
}

/* review card: one card per action, the overview the manual steps and the voice agent both end in.
   rows = [[label, value, state, go, quote]]; state: "" normal · "default" (the default value, drawn muted) · "heard" (filled in by the
   agent, its words below in quotes) · "unsure" (not said, only assumed: `quote` = the hint under the label, `value` = the
   assumption as a grey suggestion; `go` = the tap that confirms it, so no chevron) · "empty" (still open: `value`
   is the muted prompt). A value can be a widget ({t:"pills", …}): drawn full width under the label, editable in place.
   compact:true = the folded form for the listening layer: title + one summary line (`n`), `go` = the whole card.
   tone:"neutral" = a card that belongs to no area (a note). icon = Cozy icon name when the area's own does not fit ("stack").
   Voice extras: clarity = how sure the agent is (a small sky sign right in the head, `hint` = the line a tap shows in Play);
   ok:true = a confirmed draft (compact: a tick, drawn back, no longer a link); draft:true (compact, not ok) = an unconfirmed
   draft in the listening layer: a white card with a thin outline, the emblem grey and faded, muted text; draft + ok = that draft
   saved: the same outline, the emblem in colour, normal text and the tick (rv-saved; plain ok cards keep their look); no mic inside a row: the mic for a missing
   part is the screen's own centred `mic` under the card; live = [ms, …] parallel to rows: Play fills that row in after
   ms (dots until then; reduced motion: at once); ask = go of a quiet "Ask me instead" at the bottom of the card. */
const SKY_CLOUD = `<path d="M8 22.4a4 4 0 0 1-.4-7.98 6 6 0 0 1 11.3-1.42 4.6 4.6 0 0 1 1.1 9.4z" fill="#EEF2F8" stroke="#7F8FA6" stroke-width="1.7" stroke-linejoin="round"/>`;
const SKY_SUN = (cx, cy, r, rays) => `<g stroke="#E9A21B" stroke-width="2" stroke-linecap="round">${rays.map(a=>{ const c = Math.cos(a*Math.PI/180), s = Math.sin(a*Math.PI/180);
  return `<line x1="${+(cx+c*(r+2.6)).toFixed(2)}" y1="${+(cy+s*(r+2.6)).toFixed(2)}" x2="${+(cx+c*(r+5)).toFixed(2)}" y2="${+(cy+s*(r+5)).toFixed(2)}"/>`; }).join("")}</g>`
  + `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#FFC83D" stroke="#E9A21B" stroke-width="1.6"/>`;
const SKY = {   // 28 grid, fixed colours (a signal, PRINCIPLES 8): clear = sun · partly = sun half behind a cloud · cloudy = cloud
  clear:  SKY_SUN(14, 14, 5.4, [0,45,90,135,180,225,270,315]),
  partly: SKY_SUN(17.4, 10.6, 4.8, [-90,-45,0,-135]) + `<g transform="translate(-1.6 2.6)">${SKY_CLOUD}</g>`,
  cloudy: `<g transform="translate(14 14) scale(1.12) translate(-14 -16)">${SKY_CLOUD}</g>`,
};
const CLARITY = { clear:["Clearly heard","Everything was said clearly"], partly:["Partly worked out","Part of it was worked out, not said"],
  cloudy:["Mostly guessed","Most of it was guessed, please check"] };
function review(x){
  const cls = "rv" + (x.compact ? " cmp" : "") + (x.tone ? " rv-" + x.tone : "") + (x.ok ? " ok" : "") + (x.compact && x.draft ? (x.ok ? " rv-saved" : " rv-draft") : ""), ic = x.icon ? ` data-icon="${x.icon}"` : "";
  const cl = !x.ok && CLARITY[x.clarity], hint = cl ? x.hint || cl[1] : "";
  const sky = cl ? `<span class="rv-cl" data-cl="${x.clarity}" role="button" tabindex="0" aria-expanded="false" aria-label="${attr(cl[0] + ". " + hint)}">`
    + `<svg viewBox="0 0 28 28" aria-hidden="true">${SKY[x.clarity]}</svg></span>` : "";
  const end = x.ok ? `<span class="rv-ok" aria-label="confirmed">✓</span>` : x.compact && x.go ? `<span class="c">›</span>` : "";
  const head = `<div class="rv-h"><span class="rv-t"><b>${x.title}</b>${x.n?`<span class="n">${x.n}</span>`:""}</span>${sky}${end}</div>`
    + (cl ? `<div class="rv-cn">${hint}</div>` : "");
  if(x.compact) return tag(`<div class="${cls}"${ic}${x.ok && x.go ? ` data-to="${attr(x.go)}"` : ""}>${head}</div>`, x.ok ? null : x.go, x.title);   // data-to: its area (Cozy colour), not a link
  const rows = (x.rows || []).map(([l, v, st, go, q], i)=>{
    const wide = !!v && typeof v === "object", at = (x.live || [])[i], sug = st==="unsure";
    const val = wide ? r(v) : `<span class="rv-v"${sug ? ` aria-label="${attr(`Suggested: ${v}. Tap to confirm`)}"` : ""}>${v ?? ""}</span>`;
    const quote = q ? `<span class="rv-q">${st==="heard" ? `“${q}”` : q}</span>` : "";
    const wait = at ? `<span class="rv-wait" aria-hidden="true"><i></i><i></i><i></i></span>` : "";
    return `<div class="rv-r${st ? " rv-" + st : ""}${wide ? " wide" : ""}${at ? " rv-live" : ""}"${hot(go, l)}${at ? ` style="--at:${at}ms"` : ""}>`
      + `<span class="rv-l">${l}</span>${val}${wait}<span class="c">${go && !sug ? "›" : ""}</span>${quote}</div>`;
  }).join("");
  const ask = x.ask ? `<div class="rv-ask"${hot(x.ask, "Ask me instead")}>Ask me instead</div>` : "";
  return `<div class="${cls}"${ic}>${head}${rows}${ask}</div>`;
}

/* doseday: one protocol's day at a glance (protocols/deviation-heard), a review-style card: title + line, then ONE row of equal
   slot tiles, one per dose, then the heard words (quote, with the small mic in Studio). slots = [[label, dose, state, clay], …],
   state "taken" (a small green tick, "Taken") · "skipped" (dose struck through, emblem greyed, "Skipped" lifted like a heard row)
   · "later" ("Later", muted). The fold glyph ☀ ◐ ☾ in every theme (Studio too: technical look, no clay; data-clay unused) */
const DD_GLYPH = { morning:"☀︎", noon:"◐", evening:"☾" };
const DD_STATE = { taken:"Taken", skipped:"Skipped", later:"Later" };
function doseday(x){
  const tiles = (x.slots || []).map(([l, d, st, em])=>`<div class="dd-t dd-${st}"><span class="dd-em"${em ? ` data-clay="${attr(em)}"` : ""} aria-hidden="true">${DD_GLYPH[em] || ""}</span>`
    + `<b>${l}</b><span class="dd-d">${st==="skipped" ? `<s>${d}</s>` : d}</span>`
    + `<span class="dd-st">${st==="taken" ? `<i class="dd-ck" aria-hidden="true">✓</i>` : ""}${DD_STATE[st] || ""}</span></div>`).join("");
  return `<div class="rv dd"><div class="rv-h"><span class="rv-t"><b>${x.title}</b>${x.n ? `<span class="n">${x.n}</span>` : ""}</span></div>`
    + `<div class="dd-s" style="--n:${(x.slots || []).length || 1}">${tiles}</div>`
    + (x.quote ? `<div class="dd-q">“${x.quote}”</div>` : "") + `</div>`;
}

/* micheld: the tab-bar mic while it is held (push-to-talk, the global mic): a filled circle a little larger than the tab-bar
   mic, at the very bottom of a half sheet and centred exactly where the tab-bar mic sits (Play: lib/style.css, MICHELD), so
   the finger does not move. Above it a slim pill with a lock and an up-chevron (slide up = hands-free), the caption `l` beside it.
   go = the held mic (let go / tap to finish) · goLock = the lock pill · locked:true = hands-free: the pill has shrunk into a
   small closed-lock badge (no link), the circle shows a stop square, the caption says "Tap to finish". */
const LOCK_SVG = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5.6" y="10.6" width="12.8" height="9.8" rx="2.6" fill="currentColor" fill-opacity=".16"/><path d="M8.6 10.6V7.9a3.4 3.4 0 0 1 6.8 0v2.7"/></svg>`;
const CHEV_UP_SVG = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 14.5l5-5 5 5"/></svg>`;
const STOP_SVG = `<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6.5" y="6.5" width="11" height="11" rx="2.6" fill="currentColor"/></svg>`;
function micheld(x){
  const cap = x.l || (x.locked ? "Tap to finish" : "Slide up to keep listening");
  const lock = x.locked
    ? `<span class="mh-lock" role="img" aria-label="Locked: listening hands-free"><i>${LOCK_SVG}</i></span>`
    : `<span class="mh-lock" role="button" aria-label="Lock: keep listening"${hot(x.goLock, "Slide up to keep listening")}><i>${LOCK_SVG}</i><i class="mh-up">${CHEV_UP_SVG}</i></span>`;
  return `<div class="mh${x.locked ? " locked" : ""}"><div class="mh-top">${lock}<span class="mh-cap">${cap}</span></div>`
    + `<span class="mh-mic" role="button" aria-label="${x.locked ? "Finish" : "Let go"}"${hot(x.go, x.locked ? "Tap to finish" : "let go")}>${x.locked ? STOP_SVG : MIC_SVG}</span></div>`;
}

/* tl picture: the drawing from Cozy's icon set in every view and theme (plain ink outside Cozy; Cozy redraws it in its colours) */
const tlIcon = k => typeof Cozy !== "undefined" && Cozy.ICONS[k] ? `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${Cozy.ICONS[k]}</svg>` : "";
/* tl pic: a small drawing in the explain cards' language (real = filled, ring, two-tone capsule), tl with pic:[…] parallel to
   ic (trials/guide, the rule). Drawn only in Studio (lib/studio.css, .tlp); every other theme keeps the ic glyph. No <rect>:
   Studio's icon tile paints rects white. */
const TLP = (() => {
  const C = (cx, cy, L, W, deg) => { const h = W / 2, l = L / 2, o = `M${-l + h} ${-h}H${l - h}A${h} ${h} 0 0 1 ${l - h} ${h}H${-l + h}A${h} ${h} 0 0 1 ${-l + h} ${-h}Z`;
    return `<g transform="translate(${cx} ${cy}) rotate(${deg})"><path class="b" d="${o}"/><path class="a" d="M0 ${-h}H${-l + h}A${h} ${h} 0 0 0 ${-l + h} ${h}H0Z"/><path class="l" d="${o}"/></g>`; };
  return {
    "rule-same": C(17.7, 14.6, 22, 9, -30) + C(22, 26, 22, 9, -30),
    "rule-helper": `<path class="l" d="M15 5H25A4 4 0 0 1 29 9V31A4 4 0 0 1 25 35H15A4 4 0 0 1 11 31V9A4 4 0 0 1 15 5Z"/><circle class="a" cx="20" cy="20" r="7.5"/>`
      + `<g transform="translate(20 20) scale(.6)"><path d="M-5.5-2H5.5V6.5H-5.5Z" fill="#fff"/><path d="M-3.2-2v-2.6a3.2 3.2 0 0 1 6.4 0V-2" fill="none" stroke="#fff" stroke-width="2.4"/></g>`,
    /* a close-up: the upper (white) half of an upright capsule, its sides ending on the tile's own edge (the 52 tile, r 19, around
       the 40 box: bottom corners centred at 13|27 and 27|27), a "19" sticker in the middle. No clipPath: an id can't be relied on here.
       The filled half begins at y 33 (75 % of the tile), a clear gap below the sticker. */
    "rule-number": `<path class="b" d="M5.5 44.46V16.5A14.5 14.5 0 0 1 34.5 16.5V44.46A19 19 0 0 1 27 46H13A19 19 0 0 1 5.5 44.46Z"/>`
      + `<path class="a" d="M5.5 33H34.5V44.46A19 19 0 0 1 27 46H13A19 19 0 0 1 5.5 44.46Z"/>`
      + `<path class="l" style="stroke-linecap:butt" d="M5.5 44.46V16.5A14.5 14.5 0 0 1 34.5 16.5V44.46"/>`
      + `<circle class="b" cx="20" cy="20" r="9"/><circle class="l" cx="20" cy="20" r="9"/><text x="20" y="23.6" text-anchor="middle" style="font-size:10.5px">19</text>`,
  };
})();
const tlPic = k => TLP[k] ? `<svg class="tlp" viewBox="0 0 40 40" style="display:none" aria-hidden="true">${TLP[k]}</svg>` : "";

/* ---- Apple Health: every value against the person's own usual (the middle half of the last four weeks), never a goal
   (PRINCIPLES 11). Only a deviation above the usual wears the mark (PRINCIPLES 2): a ring, as on the calendar's skipped
   dose and the evaluation's event days; no fill of "good" / "bad". Not worn = no data, never zero. ---- */
const fmtN = v => Math.round(v).toLocaleString("en-US");
/* usual: one measure as a small white tile (in a grid2, like trend). l, v (null = no data: a dash, no last dot), sub (small,
   beside the value), word (under the line; muted unless mark), mark:true = a deviation: the word and today's dot wear the
   ring. series = 28 days, oldest → today, null = no data (the line breaks there, nothing at zero). band = [lo, hi] = the
   usual, a soft strip behind the line. The y scale fits the series and the band, not zero; no axis labels. */
/* hero: a game card's quiet picture strip (play/home, play/start). CSS only: one soft abstract motif per game, each game its own
   pale hue from one family (lib/style.css .hero; themes set saturation and lightness). Keys: arith, reaction, nback, symbol,
   flow, blocks, sling, groups. Decorative: aria-hidden. */
function hero(k, size){
  const n = {arith:3, reaction:1, nback:9, symbol:4, flow:3, blocks:4, groups:4}[k] || 0;
  const svg = k === "sling" ? `<svg viewBox="0 0 120 40" preserveAspectRatio="xMidYMid meet"><path d="M14 34 Q52 -6 96 16"/><circle cx="101" cy="19" r="5.5"/></svg>` : "";
  return `<div class="hero${size ? " " + size : ""}" data-hero="${k}" aria-hidden="true">${"<i></i>".repeat(n)}${svg}</div>`;
}
function usual(x){
  const S = x.series || [], n = S.length, B = x.band, X = i => n > 1 ? +(i*100/(n-1)).toFixed(2) : 100;
  const vals = S.filter(v=>v != null).concat(B || []); let lo = Math.min(...vals), hi = Math.max(...vals);
  const pad = (hi - lo) * .08 || 1; lo -= pad; hi += pad;
  const Y = v => +(27 - (v - lo) / (hi - lo) * 24).toFixed(2);                        // viewBox 0 0 100 30, y 3…27
  const segs = []; let cur = [];
  /* join:true = the line runs on across days without data (play/results: not every game is played every day) */
  S.forEach((v, i)=>{ if(v == null){ if(!x.join && cur.length){ segs.push(cur); cur = []; } } else cur.push(`${X(i)},${Y(v)}`); });
  if(cur.length) segs.push(cur);
  const line = segs.map(p=>p.length > 1 ? `<polyline class="us-l" points="${p.join(" ")}"/>` : `<path class="us-l" d="M${p[0]}h0"/>`).join("");
  const band = B ? `<rect class="us-b" x="0" y="${Y(B[1])}" width="100" height="${+(Y(B[0]) - Y(B[1])).toFixed(2)}"/>` : "";
  const last = S[n-1], dot = x.v != null && last != null ? `<i class="us-p" style="top:${+(Y(last)/30*100).toFixed(2)}%"></i>` : "";
  const gaps = S.filter(v=>v == null).length;
  const aria = `${x.l}, last ${n} days${B ? `, your usual ${fmtN(B[0])} to ${fmtN(B[1])}` : ""}${gaps ? `, ${gaps} days without data` : ""}`;
  return tag(`<div class="tile us${x.mark ? " dev" : ""}${x.v == null ? " none" : ""}" style="background:var(--white)"><span class="l">${x.l}</span>`
    + `<span class="us-v"><b>${x.v ?? "–"}</b>${x.sub ? `<span class="n">${x.sub}</span>` : ""}</span>`
    + `<span class="us-c" role="img" aria-label="${attr(aria)}"><svg viewBox="0 0 100 30" preserveAspectRatio="none" aria-hidden="true">${band}${line}</svg>${dot}</span>`
    + `<span class="us-w">${x.word || ""}</span></div>`, x.go, x.l);
}
/* usualchart: a measure's four weeks on its detail page. series = 28 days from `from` (null = no data), band = the usual,
   unit = for the spoken label, today:true = the last bar is today (the day is not over: drawn as an outline).
   One thin bar per day from zero; the band a soft strip across the width, "your usual" at its right edge, its two edges the
   only y labels. A bar above the band wears the mark (dark, a small ring on top); inside and below stay neutral (fewer is
   not "bad"). A day without data is a hatched empty slot. Dates under it: first day, middle, today. Inline SVG, scales whole. */
let ucN = 0;
function usualchart(x){
  const S = x.series, n = S.length, [lo, hi] = x.band, t0 = isoT(x.from), id = "uc-h" + (++ucN);
  const x0 = 36, x1 = 274, top = 12, bot = 116, max = Math.max(...S.filter(v=>v != null), hi) * 1.08;
  const st = (x1 - x0) / n, bw = +Math.min(5, st * .56).toFixed(2), cx = i => +(x0 + st * (i + .5)).toFixed(1), Y = v => +(bot - v / max * (bot - top)).toFixed(1);
  const bars = S.map((v, i)=>{
    const c = cx(i), now = x.today && i === n - 1;
    if(v == null) return `<rect class="uc-g" x="${(c - st/2 + .9).toFixed(1)}" y="${Y(hi) - 6}" width="${(st - 1.8).toFixed(1)}" height="${(bot - Y(hi) + 6).toFixed(1)}" rx="2" fill="url(#${id})"/>`;
    const up = v > hi, y = Y(v);
    return `<rect class="uc-r${up ? " up" : ""}${now ? " now" : ""}" x="${(c - bw/2).toFixed(2)}" y="${y}" width="${bw}" height="${(bot - y).toFixed(1)}" rx="${bw/2}"/>`
      + (up ? `<circle class="uc-m" cx="${c}" cy="${(y - 6).toFixed(1)}" r="2.3"/>` : "");
  }).join("");
  const T = (cls, xx, yy, s, a) => `<text class="${cls}" x="${xx}" y="${yy}"${a ? ` text-anchor="${a}"` : ""}>${s}</text>`;
  const d = i => { const t = new Date(t0 + i*DAY); return `${t.getUTCDate()} ${MON[t.getUTCMonth()]}`; }, mid = Math.floor(n / 2);
  const yb = (Y(hi) + Y(lo)) / 2, up = S.filter(v=>v != null && v > hi).length, gaps = S.filter(v=>v == null).length;
  const aria = `${n} days from ${d(0)}${x.today ? " to today" : ""}: your usual ${fmtN(lo)} to ${fmtN(hi)} ${x.unit || ""} a day; ${up} days above it, ${gaps} days without data`;
  return `<div class="uc"><svg viewBox="0 0 320 136" role="img" aria-label="${attr(aria)}">`
    + `<defs><pattern id="${id}" patternUnits="userSpaceOnUse" width="4" height="4" patternTransform="rotate(45)"><line class="uc-hl" x1="0" y1="0" x2="0" y2="4"/></pattern></defs>`
    + `<rect class="uc-b" x="${x0}" y="${Y(hi)}" width="${x1 - x0}" height="${(Y(lo) - Y(hi)).toFixed(1)}"/>`
    + `<line class="uc-e" x1="${x0}" y1="${Y(hi)}" x2="${x1}" y2="${Y(hi)}"/><line class="uc-e" x1="${x0}" y1="${Y(lo)}" x2="${x1}" y2="${Y(lo)}"/>`
    + T("uc-y", x0 - 5, Y(hi) + 3.5, fmtN(hi), "end") + T("uc-y", x0 - 5, Y(lo) + 3.5, fmtN(lo), "end")
    + `<text class="uc-u" x="${x1 + 6}" y="${(yb - 2).toFixed(1)}">your</text><text class="uc-u" x="${x1 + 6}" y="${(yb + 9).toFixed(1)}">usual</text>`
    + `<line class="uc-0" x1="${x0}" y1="${bot + .5}" x2="${x1}" y2="${bot + .5}"/>${bars}`
    + T("uc-x", x0, bot + 16, d(0)) + T("uc-x", cx(mid), bot + 16, d(mid), "middle") + T("uc-x", x1, bot + 16, x.today ? "today" : d(n - 1), "end")
    + `</svg></div>`;
}
/* brief: the one quiet line on Today (PRINCIPLES 11): what a good assistant would tell you now, or nothing. A white row,
   lighter than a tile: the Insights finding icon, l, n under it, and a × at the right as its own tap target (swipe away;
   goClose = its target; without one the × does nothing in the prototype). Icon and text link to go. */
function brief(x){
  const ic = tlIcon("finding") || `<i class="br-d"></i>`;
  return `<div class="br">` + tag(`<div class="br-a"><i class="br-ic" aria-hidden="true">${ic}</i><span class="br-t"><b>${x.l}</b>${x.n ? `<span class="n">${x.n}</span>` : ""}</span></div>`, x.go, x.l)
    + `<span class="br-x" role="button" aria-label="Dismiss"${hot(x.goClose, "Dismiss")}>×</span></div>`;
}
/* spark rows (score curves on a fixed 0–10 scale, value at the right): in a tile or in an open fold */
const sparkRows = rows => rows.map(s=>`<div class="spark"><span class="nm">${s[0]}</span>${Array.isArray(s[2])?curve(s[2],s[0]):`<span class="ln"></span>`}<span class="v">${s[1]}</span></div>`).join("");
function r(x){
  switch(x.t){
    case "review": return review(x);
    case "doseday": return doseday(x);
    /* transcript line: live:true = the words appear one by one in Play (d = start delay in ms); big:true = keeps the listening size
       on a half sheet when static (the global mic: the words stay where they were while it listens) */
    case "say": {
      const w = String(x.l).split(" "), n = w.length - 1;
      const txt = x.live ? w.map((s,k)=>`<i style="--k:${k}">${k?"":"“"}${s}${k===n?"”":""}</i>`).join(" ") : `“${x.l}”`;
      return `<div class="say${x.live?" live":""}${x.big?" big":""}"${x.d?` style="--d:${x.d}ms"`:""}>${txt}</div>`;
    }
    /* companion: st = listening | speaking | awake | sleep; l = what it says (figure small, text beside it) */
    case "bud": return `<div class="bud${x.l?" says":""}${x.think?" think":""}"><span class="bud-f" data-st="${x.st||"awake"}"><i>${x.st||"awake"}</i></span>${x.l?`<b class="bud-l">${x.l}</b>`:""}${x.think?`<span class="bud-th" role="img" aria-label="Thinking"><i></i><i></i><i></i></span>`:""}</div>`;   // think:true = a small thought bubble at its upper right, three dots pulse in turn
    case "micheld": return micheld(x);
    /* toast: a dark compact snackbar floating just above the tab bar (Play), l = what happened, act = its one action (go) */
    case "toast": return `<div class="toast" role="status"><span class="toast-l">${x.l}</span>${x.act?`<span class="toast-a"${hot(x.go, x.act)}>${x.act}</span>`:""}</div>`;
    case "head": {   // n: small line under the title; greet:true: Play swaps the title for a greeting that follows the time of day
      const b = `<b${x.greet?" data-greet":""}>${x.l}</b>`;
      // r2 / go2: a second round button after r (Today: 🔔 then ⚙ = Settings)
      return `<div class="head">${x.n?`<div class="hl">${b}<span class="n">${x.n}</span></div>`:b}${x.r2?`<div class="hbtns">${x.r?`<div class="circle${x.dot?" dot":""}"${hot(x.go,x.r)}>${x.r}</div>`:""}<div class="circle"${hot(x.go2,x.r2==="⚙"?"Settings":x.r2)}>${x.r2}</div></div>`:x.r?`<div class="circle${x.dot?" dot":""}"${hot(x.go,x.r)}>${x.r}</div>`:""}</div>`;   // dot:true = a small dot on r (something new under the bell)
    }
    case "shead": return `<div class="shead"><span class="${side(x.left)}"${hot(x.goLeft,x.left)}>${x.left||""}</span><div><b>${x.l}</b>${x.n?`<span class="n">${x.n}</span>`:""}</div><span class="${side(x.right)}"${hot(x.goRight,x.right)}>${x.right||""}</span></div>`;
    /* big: c:true = large and centred (a game's task, play/game) */
    case "big":   return tag(`<div class="big${x.c?" c":""}"><b>${x.l}</b>${x.n?`<span class="n">${x.n}</span>`:""}</div>`, x.go, x.l);
    /* emblem: a symptom's clay big and centred atop a sheet (log-nausea, q-cat-fatigue). Studio fills it (lib/cozy.js); hidden in
       every other theme and in Library / Flows, so the wireframe stays as it was */
    case "emblem": return `<div class="emb" data-emb="${attr(x.id)}"${x.s ? ` data-s="${attr(x.s)}"` : ""}></div>`;   // s:"m" = smaller (a half sheet)
    case "hero":  return hero(x.k, "lg");   // the game's picture strip on its own (play/start)
    /* ngrid: the 3×3 field of a dual n-back game (play/nback), on = the lit square (0…8); as calm as the game cards */
    case "ngrid": return `<div class="ngrid" data-hero="nback" role="img" aria-label="Grid, square ${(x.on??0)+1} of 9 lit">${Array.from({length:9},(_,i)=>`<i${i===x.on?' class="on"':""}></i>`).join("")}</div>`;
    case "row":   return `<div class="row">${x.items.map(r).join("")}</div>`;
    case "grid2": return `<div class="grid2">${x.items.map(r).join("")}</div>`;
    case "tile": {
      const chipGo = Array.isArray(x.go) ? x.go : null;
      let inner = (x.hero ? hero(x.hero) : "") + `<div><div class="top"><span class="l">${x.l}</span>${x.r?`<span class="r">${x.r}</span>`:""}</div>${x.n?`<div class="n">${x.n}</div>`:""}</div>`;
      if(x.day) inner += `<div class="chips dslots">${x.day.map(([l, done, note])=>`<span class="chip${done ? "" : " next"}">${l}${done ? " ✓" : note ? ` · ${note}` : ""}</span>`).join("")}</div>`;   // day: today's slots as status chips instead of the bar
      else if(x.bar!==undefined) inner += `<div class="bar"><i style="width:${x.bar}%"></i></div>`;
      if(x.seg) inner += `<div class="row" style="margin-top:8px"><span class="pill" style="background:#fff;border:1px solid var(--line);text-align:center">${x.seg[0]}</span><span class="pill" style="text-align:center">${x.seg[1]}</span></div>`;
      if(x.chips) inner += `<div class="chips" style="margin-top:8px">${x.chips.map((c,i)=>`<span class="chip"${hot(goAt(chipGo,i),c)} style="background:${x.tone==="white"?"var(--grey)":"var(--white)"}">${c}</span>`).join("")}</div>`;
      if(x.foot) inner += `<div class="n" style="margin-top:8px">${x.foot}</div>`;
      if(x.spark) inner += `<div style="margin-top:6px">${sparkRows(x.spark)}</div>`;
      if(x.heat) inner += `<div class="heat">${Array.from({length:30},(_,i)=>`<i class="${i<22?(i%7==3?'b':i==12?'c':'a'):''}"></i>`).join("")}</div>`;
      if(x.act) inner += `<div class="btn"${hot(x.go,x.act)}>${x.act}</div>`;   // act: button inside the tile, `go` belongs to it
      if(x.cta) inner += `<span class="ca" aria-hidden="true">→</span>`;          // cta: the whole tile reads as a button
      const cls = "tile" + (x.tone && x.tone!=="white" && x.tone!=="grey" ? " tint" : "") + (x.cta ? " cta" : "") + (x.hero ? " hhero" : "") + (x.plain ? " plain" : "");   // plain: Studio adds no companion or icon (lib/cozy.js)
      /* day: today's intake slots ([[name, done, note?], …]): plain status chips (.dslots, lib/style.css) in place of the bar, and
         data-day for the studio pass in lib/cozy.js, which redraws them with its check icon */
      return tag(`<div class="${cls}"${x.day ? ` data-day="${attr(JSON.stringify(x.day))}"` : ""} style="background:${tone(x.tone)};${x.h?`min-height:calc(${x.h}px * var(--hs,1))`:""}">${inner}</div>`, chipGo||x.act?null:x.go, x.l);
    }
    /* slider: v = last value; drawn muted ("unchanged") until moved in Play (play.js). better: "high"|"low".
       set = a new value that is already filled in (drawn moved, tick at v); heard = the words it came from (quote beside the value) */
    case "slider": {
      const min = x.min ?? 0, max = x.max ?? 10, v = x.v ?? min, s = x.set ?? v, fr = a => +((a-min)/(max-min)).toFixed(4), n = max - min;
      const moved = x.set !== undefined, was = moved && s !== v && !x.heard ? `was ${v}` : "";
      /* pill slider (Studio, Cozy): value line "5/10" (.mx = "/max", hidden elsewhere), one dot per step (.dots, ≤ 20 steps);
         --p / --lp = the value / the last value as 0…1, the themes place fill, knob and tick from them */
      const dots = n > 0 && n <= 20 ? `<span class="dots">${Array.from({length:n+1},(_,i)=>`<i class="${[i<=s-min?"on":"", i===v-min?"lv":""].filter(Boolean).join(" ")}" style="--i:${+(i/n).toFixed(4)}"></i>`).join("")}</span>` : "";
      return `<div class="slider${moved?" moved":""}${x.heard?" heard":""}" data-min="${min}" data-max="${max}" data-last="${v}" data-v="${s}" style="--p:${fr(s)};--lp:${fr(v)}">`
        + `<div class="st"><span class="l">${x.l}</span><span class="v"><span class="vx">${x.heard?`<span class="hq">“${x.heard}”</span>`:""}<s class="was">${was}</s></span><span class="vn"><b>${s}</b><s class="mx">/${max}</s></span></span></div>`
        + `<div class="tr" role="slider" tabindex="0" aria-label="${attr(x.l)}" aria-valuemin="${min}" aria-valuemax="${max}" aria-valuenow="${s}">`
        + `<div class="rail"><i class="fill"></i>${dots}<i class="last"></i><i class="knob"></i></div></div>`
        + `<div class="ends"><span>${x.lo ?? min}</span><span>${x.hi ?? max}</span></div></div>`;
    }
    case "usual": return usual(x);
    case "usualchart": return usualchart(x);
    case "brief": return brief(x);
    case "trend": return tag(`<div class="tile trend" style="background:var(--white)"><span class="l">${x.l}</span><span class="n">— today</span><div class="dots"></div><div class="days">${"WTFSSMT".split("").map(d=>`<span>${d}</span>`).join("")}</div></div>`, x.go, x.l);
    case "sec": { const l = x.info ? `<b class="sl">${x.l}${info(x.info, strip(x.l))}</b>` : x.l;   // info: (i) after the heading
      return x.act
      ? `<div class="sec">${l}<span class="act"${hot(x.go,x.act)}>${x.act}</span></div>`
      : tag(`<div class="sec"${x.span ? ` data-span="${attr(x.span)}"` : ""}>${l}<span>${x.r||""}</span></div>`, x.go, x.l); }   // span: Studio's pattern count note (lib/cozy.js)
    /* fold with spark rows (Today's scores): open, its content the score curves; `go` sits on the heading row only
       (the closed / open state of the page), so a tap on a curve does not fold it */
    case "fold":  if(x.spark) return `<div class="fold fsk">${tag(`<div class="ft"><span class="t"><i class="cv">⌄</i> ${x.l}</span><span class="m">${x.m||""}</span>${x.a?`<span class="pill">${x.a}</span>`:""}</div>`, x.go, x.l)}<div class="fsp">${sparkRows(x.spark)}</div></div>`;
      /* rail ("taken" | "planned"): Wire draws the open rows on a dot line (lib/style.css .fold.rail), the dot = this slot's
         state, a struck row (i[2]) = skipped (⌀, "skipped"); a tap on the dot strikes / unstrikes the row (lib/play.js).
         Studio hides the dot and the word: its folds stay as they were. */
      return tag(`<div class="fold${x.rail?` rail fr-${x.rail}`:""}"><div class="ft"><span class="t"><i class="cv">${x.open?"⌄":"›"}</i> ${x.l}</span><span class="m">${x.m||""}</span>${x.a?`<span class="pill">${x.a}</span>`:""}</div>${(x.open||[]).map((i,k)=>`<div class="item${x.rail&&i[2]?" sk":""}"${hot(goAt(x.goRows,k),i[0])}>${x.rail?`<span class="fdot" role="button" aria-label="Skip ${attr(i[0])}"></span>`:""}<span class="${i[2]?"strike":""}">${i[0]}${i[3]==="new"?` <b class="fnew">New</b>`:""}</span>${x.rail?`<span class="fsk">skipped</span>`:""}<span class="${i[2]?"strike":""}">${i[1]}</span></div>`).join("")}</div>`, x.go, x.l);
    case "cal":   return cal(x);
    case "qcal":  return qcal(x);   // a month of questionnaire days (screens/questionnaires/calendar.js)
    case "linemarks": return linemarks(x);
    case "pattern": return pattern(x);
    case "compare": return compare(x);
    case "diffs": return diffs(x);
    case "qr":   return qr(x);
    case "fill":  return fill(x);
    case "organizer": return organizer(x);
    case "checks": return checks(x);
    case "needs": return needs(x);
    case "photo": return photo(x);
    case "daystrip": return daystrip(x);
    case "more":  return more(x);
    case "plist": return plist(x);
    case "stats": return `<div class="stats"${x.items.length!==3?` style="--n:${x.items.length}"`:""}>${x.items.map(o=>`<div><b>${o[0]}</b><span>${o[1]}</span></div>`).join("")}</div>`;
    case "chips": return `<div class="chips${x.quiet?" quiet":""}">${x.items.map((c,i)=>`<span class="chip"${hot(goAt(x.go,i),c)}>${c}</span>`).join("")}</div>`;
    case "pills": return `<div class="pills"${x.multi?" data-multi":""}>${x.items.map((c,i)=>`<span class="${(x.on||[]).includes(c)?"on":""}"${hot(goAt(x.go,i),c)}>${c}</span>`).join("")}</div>`;
    case "draft": return tag(`<div class="draft"><span>${x.l}</span><span class="pill">${x.a}</span></div>`, x.go, x.l);
    case "mic":   return tag(`<div class="mic${x.tight?" tight":""}${x.sm?" sm":""}">${MIC}</div>`, x.go, "mic");   // tight: smaller, close to the line under it (a review card that must fit without scrolling) · sm: tab-bar-mic size (a compact sheet)
    case "spacer":return `<div class="spacer"></div>`;
    case "seg":   return `<div class="segrow"><div class="seg">${x.items.map((it,i)=>`<span class="${it===x.on?"on":""}"${hot(goAt(x.go,i),it)}>${it}</span>`).join("")}</div><span class="link"${hot(x.goRight,x.r)}>${x.r||""}</span></div>`;
    case "week": {
      const d="MTWTFSS".split(""); const dots=(x.dots||"").padEnd(7,"·");
      return tag(`<div class="week">${d.map((l,i)=>`<div class="${i===x.on?"on":""}">${l}<b>${x.start+i}</b><i class="${dots[i]==="o"?"d":""}"></i></div>`).join("")}</div>`, x.go, "week");
    }
    /* tl: ic = [icon, …] parallel to rows: a small picture tile instead of the dot (Cozy draws it, lib/cozy.js), no label column */
    /* tl and list: info = [screen id | null, …] parallel to rows, an (i) after the row's title (its own tap target) */
    case "tl":    return `<div class="tl${x.ic?" ic":""}">${x.rows.map((o,i)=>`<div class="tlr"${hot(goAt(x.go,i),o[1])}><span class="s">${o[0]}</span><span class="rail"><div class="dot"${x.ic&&x.ic[i]?` data-ic="${x.pic&&x.pic[i]||x.ic[i]}"`:""}>${x.ic&&x.ic[i]?tlIcon(x.ic[i])+(x.pic?tlPic(x.pic[i]):""):""}</div></span><span>${o[1]}${info(goAt(x.info,i), strip(o[1]))}${o[2]?`<div class="n">${o[2]}</div>`:""}</span><span class="c">${o[3]?"›":""}</span></div>`).join("")}</div>`;
    /* list row = [label, right, style, sub]: sub = a small line under the label (a choice with its meaning) */
    case "list":  return `<div class="list">${x.rows.map((o,i)=>`<div class="item"${hot(goAt(x.go,i),o[0])}><span class="${o[2]==="strike"?"strike":""}${o[3]?" il":""}">${o[3]?`<span class="lt">`:""}${o[0]}${info(goAt(x.info,i), strip(o[0]))}${o[3]?`</span><span class="n">${o[3]}</span>`:""}</span><span class="r ${o[2]==="acc"?"acc":""}">${o[1]||""}</span></div>`).join("")}</div>`;
    case "explain": return explain(x);
    case "field": return tag(`<div class="field">${x.l?`<div class="lb">${x.l}</div>`:""}<div class="box ${x.tall?"tall":""}"><span>${x.v||""}</span><span>${x.suffix||""}</span></div></div>`, x.go, x.l||x.v);
    case "btn":   return x.off   // off: greyed out and not a link (something is still open)
      ? `<div class="btn off${x.light?" light":""}" aria-disabled="true"${x.slots?" data-slots":""}>${x.l}</div>`
      : tag(`<div class="btn ${x.light?"light":""}"${x.slots?" data-slots":""}>${x.l}</div>`, x.go, x.l);   // slots: Play names the chosen times ("Add to Morning + Noon")
    case "toggle":return tag(`<div class="toggle"><span>${x.l}</span><i class="${x.on?"on":""}"></i></div>`, x.go, x.l);
    case "stepper":return tag(`<div class="stepper"><span>${x.l}</span><span class="v"><i>–</i>${x.v}<i>+</i></span></div>`, x.go, x.l);
    case "choice":return `<div class="choice">${x.items.map((o,i)=>`<div${hot(goAt(x.go,i),o[0])}><b>${o[0]}</b><span>${o[1]}</span></div>`).join("")}</div>`;
    case "doselist": return tag(`<div class="dl">${x.rows.map(o=>{
        if(o[0]==="input") return `<div class="dr"><span class="in">${o[1]}</span><span></span><span></span></div>`;
        const st=o[3]||""; return `<div class="dr ${st==="flag"?"flag":""}"><span>${o[0]}</span><span class="num">${o[1]}</span><span class="u ${st==="sugg"?"sugg":""}">${o[2]}</span>${o[4]?`<span class="hint">${o[4]}</span>`:""}</div>`;}).join("")}</div>`, x.go, "list");
    case "note":  return tag(`<div class="note ${x.danger?"danger":""}">${x.l}${info(x.info, strip(x.l))}</div>`, x.go, x.l);   // info: (i) at the end (its own tap target)
    /* nset: a Notion-style settings block (screens/settings/*): a plain heading, then its rows in one soft block (.ns-b)
       on the white page, thin lines between (Alex, 24 Nov 2026). rows = [{l, sub, v, go}] link (› when go) · {l, sub, on:bool} toggle · {l, sub, pick:true, on:bool}
       one of a group (✓; a tap moves it, lib/play.js) · {l, sub, time, tgo, on} a reminder: its time as a chip (tgo) and a toggle.
       n: one quiet line under the heading. */
    case "nset": return `<section class="ns${x.line?" line":""}">${x.l?`<h4>${x.l}</h4>`:""}${x.n?`<p class="ns-n">${x.n}</p>`:""}${(x.rows||[]).length?`<div class="ns-b">`:""}${(x.rows||[]).map(o=>{
        const lab = `<span class="ns-l">${o.l}${o.sub?`<small>${o.sub}</small>`:""}</span>`;
        if(o.pick) return `<div class="ns-r ns-o${o.on?" on":""}" role="radio" aria-checked="${!!o.on}">${lab}<span class="ns-ck">✓</span></div>`;
        if(o.time!=null) return `<div class="ns-r ns-rm toggle${o.on?"":" off"}">${lab}<span class="ns-time"${hot(o.tgo,"Time "+strip(o.l))}>${o.time}</span><i class="${o.on?"on":""}"></i></div>`;
        if(o.drop) return `<div class="ns-r"${hot(o.go,o.l)}>${lab}<span class="ns-drop${o.dim?" ns-off":""}">${o.drop}<b>⌄</b></span></div>`;   // drop: a small select pill (Notion-like, line:true)
        if(o.on!=null) return `<div class="ns-r toggle">${lab}<i class="${o.on?"on":""}"></i></div>`;
        return `<div class="ns-r"${hot(o.go,o.l)}>${lab}<span class="ns-v">${o.v||""}${o.go?` <b>›</b>`:""}</span></div>`;
      }).join("")}${(x.rows||[]).length?`</div>`:""}</section>`;
    /* wheel: an iOS time picker, one vertical carousel per column (a real scroll with snap; the middle row is the value,
       a grey band behind it, rows fade to the edges). cols = [{items:[…], on:index}, …]; per = [[i, i, …], …]: the values
       for each pill of the pills right above it (Morning / Noon / Evening), so a tap on a pill turns the wheel (lib/play.js).
       Each column scrolls to its `on` row once drawn (initWheels, below). */
    /* vas: the EQ-5D visual analogue scale as on the paper form (Alex, 25 Nov 2026): a vertical 0–100 scale, 100 at the top,
       ticks per unit, longer ones and numbers every 5, both end labels; no start value, the mark appears on the first touch
       (pointer handler at the end of this file) and the number shows as "YOUR HEALTH TODAY =". */
    case "vas": {
      let t = "";
      for(let v=0; v<=100; v++){ const y = 100-v; t += `<i class="vt${v%5?"":" m"}${v%10?"":" l"}" style="top:${y}%"></i>` + (v%5 ? "" : `<span class="vn" style="top:${y}%">${v}</span>`); }
      return `<div class="vas"><div class="vas-box"><small>YOUR HEALTH TODAY =</small><b class="vas-v"></b></div><div class="vas-s"><div class="vas-end">The best health<br>you can imagine</div><div class="vas-tr" role="slider" aria-valuemin="0" aria-valuemax="100" aria-label="Your health today">${t}<em class="vas-k"></em></div><div class="vas-end">The worst health<br>you can imagine</div></div></div>`;
    }
    case "wheel": return `<div class="wheel"${x.per?` data-per='${JSON.stringify(x.per)}'`:""}><div class="wh-band"></div>${(x.cols||[]).map(c=>`<div class="wh-c" data-on="${c.on||0}">${c.items.map(i=>`<span>${i}</span>`).join("")}</div>`).join(x.sep?`<b class="wh-s">${x.sep}</b>`:"")}</div>`;
    case "weekgrid": {
      /* days: column heads (default MTWTFSS) · "o" = planned (ring), "⊖" = skipped (blue), as on the Day rail ·
         legend: a key row under the grid (● taken · ○ planned · ⊖ skipped · + extra) */
      const cell = c => c==="●"?`<span>●</span>`:c==="○"?`<span class="x">○</span>`:c==="o"?`<span class="o">○</span>`:c==="⊖"?`<span class="sk">⊖</span>`:c==="+"?`<span class="p">+</span>`:c==="-"?`<span class="f">·</span>`:`<span class="f"> </span>`;
      const key = x.legend ? `<div class="wg-key"><span>● taken</span><span><i class="o">○</i> planned</span><span><i class="sk">⊖</i> skipped</span><span><i class="p">+</i> extra</span></div>` : "";
      return tag(`<div class="wg"><div class="wr"><span></span>${(x.days||"MTWTFSS").split("").map(d=>`<span>${d}</span>`).join("")}</div>${x.rows.map(o=>`<div class="wr"><span>${o[0]}</span>${[...o[1]].map(cell).join("")}</div>`).join("")}${key}</div>`, x.go, "grid");
    }
  }
  return "";
}

/* All tap targets of a screen, in document order (= order of [data-go]:not([data-tab]) in the DOM).
   Tab bar links are not included. Each: {to, label, t} */
function linksOf(s){
  const out = [];
  const add = (to,label,t) => { if(to) out.push({to, label:strip(label), t}); };
  const walk = x => {
    switch(x.t){
      case "row": case "grid2": x.items.forEach(walk); return;
      case "head":  if(x.r) add(x.go, x.r, "head"); if(x.r2) add(x.go2, x.r2==="⚙"?"Settings":x.r2, "head"); return;
      case "shead": add(x.goLeft, x.left, "shead"); add(x.goRight, x.right, "shead"); return;
      case "sec":   if(!x.act) add(x.go, x.l, "sec"); add(x.info, "About " + x.l, "info"); if(x.act) add(x.go, x.act, "act"); return;
      case "tile":  if(Array.isArray(x.go)) (x.chips||[]).forEach((c,i)=>add(goAt(x.go,i), c, "chips")); else if(x.act) add(x.go, x.act, "btn"); else add(x.go, x.l, "tile"); return;
      case "chips": case "pills": x.items.forEach((c,i)=>add(goAt(x.go,i), c, x.t)); return;
      case "seg":   x.items.forEach((c,i)=>add(goAt(x.go,i), c, "seg")); add(x.goRight, x.r, "seg"); return;
      case "choice":x.items.forEach((o,i)=>add(goAt(x.go,i), o[0], "choice")); return;
      case "list":  x.rows.forEach((o,i)=>{ add(goAt(x.go,i), o[0], "list"); add(goAt(x.info,i), "About " + o[0], "info"); }); return;
      case "tl":    x.rows.forEach((o,i)=>{ add(goAt(x.go,i), o[1], "tl"); add(goAt(x.info,i), "About " + o[1], "info"); }); return;
      case "explain": return;
      case "review": if(x.compact){ if(!x.ok) add(x.go, x.title, "tile"); return; }
        (x.rows||[]).forEach(o=>{ add(o[3], o[0], "list"); if(o[1] && typeof o[1]==="object") walk(o[1]); });
        add(x.ask, "Ask me instead", "chips");
        return;
      case "say": case "bud": return;
      case "fold":  add(x.go, x.l, "fold"); (x.open||[]).forEach((o,i)=>add(goAt(x.goRows,i), o[0], "list")); return;
      case "plist": x.rows.forEach(o=>{ add(o[3], o[0], "list"); (o[4]||[]).forEach(k=>add(k[2], k[0], "list")); }); return;
      case "cal": case "linemarks": case "stats": case "compare": case "diffs": case "needs": case "usualchart": return;
      case "usual": add(x.go, x.l, "tile"); return;
      case "brief": add(x.go, x.l, "tile"); add(x.goClose, "Dismiss", "chips"); return;
      case "more":  add(x.goAct, x.act, "act"); return;
      case "mic":   add(x.go, "mic", "mic"); return;
      case "micheld": if(!x.locked) add(x.goLock, "Slide up to keep listening", "chips"); add(x.go, x.locked ? "Tap to finish" : "let go", "mic"); return;
      case "toast": add(x.go, x.act, "act"); return;
      case "note":  add(x.go, x.l, "note"); add(x.info, "About " + x.l, "info"); return;
      case "week":  add(x.go, "week", "week"); return;
      case "weekgrid": add(x.go, "grid", "weekgrid"); return;
      case "nset": (x.rows||[]).forEach(o=>{ if(o.time!=null) add(o.tgo, "Time "+o.l, "nset"); else if(o.pick==null && o.on==null) add(o.go, o.l, "nset"); }); return;
      case "doselist": add(x.go, "list", "doselist"); return;
      case "field": add(x.go, x.l||x.v, "field"); return;
      default:      add(x.go, x.l, x.t);
    }
  };
  (s ? s.w : []).forEach(walk);
  if(s && s.after) add(s.after[1], "auto", "after");   // Play only: auto-advance (no DOM element; drawn from the phone)
  return out;
}
/* tabto (screen) = {tab name: screen id}: this screen's own tab targets over TABLINKS. The prototype keeps no state, so a
   state of the app is carried by the screens: while a trial runs, its screens send "Protocols" to the trial state of the
   Protocols tab and "Insights" back to the trial state of Insights (protocols/today-folds-trial, insights/home-trial). */
const tabTo = (s, t) => ((s && s.tabto) || {})[t] || (TABLINKS[s.tabs]||{})[t];
const tabLinks = s => s && s.tabs ? TABSETS[s.tabs].map(t=>({to:tabTo(s, t), label:t})).filter(l=>l.to && l.to!==s.id) : [];

const tabbar = (set,on,self,own) => `<div class="tabs">${TABSETS[set].map(t=>{
  const to = (own||{})[t] || (TABLINKS[set]||{})[t], mic = t==="🎙"; const h = to && to!==self ? hot(to, mic ? "Voice" : t)+" data-tab" : "";
  return mic ? `<div class="fab"${h} aria-label="Voice">${MIC}</div>` : `<span class="${t===on?"on":""}"${h}>${t}</span>`;
}).join("")}</div>`;
/* play=true (Play only): trailing buttons are wrapped in .foot so the stage can pin them to the bottom.
   Library and Flows render without the wrapper. */
function screenInner(s, play){
  let k = s.w.length; if(play) while(k>0 && s.w[k-1].t==="btn") k--;
  const foot = k<s.w.length ? `<div class="foot">${s.w.slice(k).map(r).join("")}</div>` : "";
  return `${s.w.slice(0,k).map(r).join("")}${foot}${s.tabs?`<div class="spacer"></div>${tabbar(s.tabs,s.tab,s.id,s.tabto)}`:""}`.replace(MIC_RE, MIC);   // 🎙 in text → the mic icon
}
const screenHTML = s => `<div class="phone ${s.sheet?"sheet":""}${s.sheet==="half"?" half":""}">${screenInner(s)}</div>`;
const conceptHTML = s => s.concept?`<div class="concept"><b>Concept</b><ol>${s.concept.map(c=>`<li>${c}</li>`).join("")}</ol></div>`:"";
const capHTML = s => `<p class="cap"><span>${s.title}</span><span class="badge ${s.status}">${s.status}</span></p>`;

function phone(s){
  const fid = (typeof flowOf==="function" && flowOf(s.id)) || "-";
  return `<div class="col" data-id="${s.id}">
    ${capHTML(s)}
    <p class="file">${s.id}<a class="playlink" href="#play/${fid}/${s.id}" title="Play from this screen">▶ play</a></p>
    ${screenHTML(s)}
    ${s.why?`<p class="why">${s.why}</p>`:""}${s.ref?`<p class="ref">ref: ${s.ref}</p>`:""}${conceptHTML(s)}
  </div>`;
}
const slug = a => a.toLowerCase().replace(/[^a-z]+/g,"-");
function renderAll(){
  const used = AREAS.filter(a=>SCREENS.some(s=>s.area===a));
  document.getElementById("nav").innerHTML = used.map(a=>`<a href="#library/${slug(a)}">${a}</a>`).join("");
  document.getElementById("out").innerHTML = used.map(a=>{
    const cur = SCREENS.filter(s=>s.area===a && s.status==="current");
    const idea = SCREENS.filter(s=>s.area===a && s.status==="idea");
    const side = (label, list) => `<div class="side"><p class="sidehead">${label}</p>
      <div class="grid">${list.length ? list.map(phone).join("") : `<p class="empty">nothing yet</p>`}</div></div>`;
    return `<section id="${slug(a)}"><h2>${a}</h2><div class="compare">${side("Current", cur)}${side("Proposed", idea)}</div></section>`;
  }).join("");
}

/* Every go value must be a screen id, "back" or "close". Returns a list of problems. */
function checkLinks(){
  const bad = [];
  SCREENS.forEach(s=>[...linksOf(s), ...tabLinks(s)].forEach(l=>{
    if(l.to!=="back" && l.to!=="close" && !byId(l.to)) bad.push(`${s.id}: "${l.label}" → ${l.to}`);
  }));
  FLOWS.forEach(f=>{ if(!byId(f.start)) bad.push(`flow ${f.id}: start ${f.start} missing`); });
  return bad;
}
if(typeof module!=="undefined") module.exports = { SCREENS, FLOWS, TABSETS, TABLINKS, linksOf, tabLinks, byId, isSheet, checkLinks, r, screenInner };

/* wheel (render.js case "wheel"): each column scrolls to its chosen row once it is in the page (Play, Library, Flows) */
function wheelTo(c, i, smooth){ const r = c.querySelector("span"); if(r) c.scrollTo({top:i*r.offsetHeight, behavior:smooth?"smooth":"auto"}); }
if(typeof document !== "undefined" && typeof MutationObserver !== "undefined"){
  const initWheels = () => document.querySelectorAll(".wh-c:not([data-i])").forEach(c=>{ if(!c.offsetHeight) return; c.dataset.i = "1"; wheelTo(c, +c.dataset.on); });
  new MutationObserver(()=>requestAnimationFrame(initWheels)).observe(document.documentElement, {childList:true, subtree:true});
}
/* a mouse can drag a wheel column too (touch and trackpad scroll it natively); on release it settles on the nearest row */
if(typeof document !== "undefined") document.addEventListener("pointerdown", e=>{
  const c = e.target.closest && e.target.closest(".wh-c"); if(!c || e.pointerType !== "mouse") return;
  e.preventDefault(); const y0 = e.clientY, t0 = c.scrollTop, k = c.getBoundingClientRect().height / c.offsetHeight || 1;
  c.style.scrollSnapType = "none";
  const mv = ev => { c.scrollTop = t0 - (ev.clientY - y0) / k; };
  const up = () => { document.removeEventListener("pointermove", mv); document.removeEventListener("pointerup", up);
    const r = c.querySelector("span").offsetHeight; c.style.scrollSnapType = ""; wheelTo(c, Math.round(c.scrollTop / r), true); };
  document.addEventListener("pointermove", mv); document.addEventListener("pointerup", up);
});

/* vas (case "vas"): a tap or drag on the scale sets the value; the mark and the number appear on the first touch */
if(typeof document !== "undefined") document.addEventListener("pointerdown", e=>{
  const tr = e.target.closest && e.target.closest(".vas-tr"); if(!tr) return;
  e.preventDefault();
  const set = ev => { const b = tr.getBoundingClientRect(); const v = Math.max(0, Math.min(100, Math.round((b.bottom - ev.clientY) / b.height * 100)));
    const w = tr.closest(".vas"); w.classList.add("set"); tr.querySelector(".vas-k").style.top = (100-v) + "%"; tr.setAttribute("aria-valuenow", v);
    w.querySelector(".vas-v").textContent = v; };
  set(e);
  const up = () => { document.removeEventListener("pointermove", set); document.removeEventListener("pointerup", up); };
  document.addEventListener("pointermove", set); document.addEventListener("pointerup", up);
});
