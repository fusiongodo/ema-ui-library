/* ====== PLAY: one clickable phone ======
   State: hist = stack of screen ids. Visible = last non-sheet screen (base) + the top sheet, if any.
   All navigation is in memory (works in sandboxed embeds); the hash is only mirrored via setHash(). */
const Play = (() => {
  const P = { flow:null, hist:[] };
  let baseEl = null, sheetEl = null;
  const $ = id => document.getElementById(id);
  const RM = matchMedia("(prefers-reduced-motion: reduce)");
  const DUR = () => RM.matches ? 0 : 230;
  const EASE = "cubic-bezier(.2,.8,.2,1)";
  const last = a => a[a.length-1];
  const hashFor = sid => `#play/${P.flow}/${sid}`;

  /* ----- themes (Play only; styles in lib/themes.css): data-theme, data-tod and, except for "wire", class .soft
     on the phone frame. Library and Flows stay plain wireframes. Choice kept in localStorage (best effort). ----- */
  // Sky, Dusk, Meadow set aside (21 Nov 2026): CSS and code kept, add "sky","dusk","meadow" back here and in the #p-theme select to restore
  // Cozy archived (21 Nov 2026): not selectable, a stored "cozy" opens Studio; its code (lib/cozy.js, lib/cozy.css) stays,
  // Studio runs on its decorator. To restore: "cozy" back into THEMES, the default below and the #p-theme select
  const THEMES = ["studio","wire"], TODS = ["auto","morning","noon","evening","night"];
  const EMBLEMS = ["a","b","c"];   // Studio's statistical emblems (lib/studio.css, data-emblem): a white tile + accent · b no tile · c solid
  const WSTYLES = ["calm","middle","lattice"];   // Wire's looks (Alex, 24 Nov 2026): calm = the plain rows; lattice = the techy one, Protocols folds on a dot line (lib/style.css .fold.rail); middle = no dots, but a skipped row struck with a blue "skipped" under it
  const PALETTES = ["soft","white","cool","cream"];   // ground and card colours, Studio and Wire (Alex, 24 Nov 2026; data-palette): soft = the default (white page, very light grey blocks), cream = the old look
  const CNOWS = [["sage","Sage"],["pista","Pistachio"],["mint","Mint"],["euca","Eucalyptus"],["teal","Pale teal"]];   // Wire colour of the Check-in now row on the Check-ins tab, still open (Alex, 25 Nov 2026: sage or pistachio); a small select in the info column, only on screens with cnow:true and only in Wire
  const TH = { theme:"studio", tod:"auto", emblem:"a", wstyle:"calm", palette:"soft", cnow:"sage" };
  const cozy = () => TH.theme === "cozy" && typeof Cozy !== "undefined";   // Cozy: lib/cozy.js decorates each painted layer
  const DECO = ["cozy","studio"];                                          // Studio (lib/studio.css) is a skin on Cozy's decorator
  const deco = () => DECO.includes(TH.theme) && typeof Cozy !== "undefined";
  try { const t = localStorage.getItem("wf-theme"), d = localStorage.getItem("wf-tod"), e = localStorage.getItem("wf-emblem");
        if(THEMES.includes(t)) TH.theme = t; else if(t === "cozy") TH.theme = "studio"; if(TODS.includes(d)) TH.tod = d;
        if(EMBLEMS.includes(e)) TH.emblem = e; const w = localStorage.getItem("wf-wstyle"); if(WSTYLES.includes(w)) TH.wstyle = w;
        const pa = localStorage.getItem("wf-palette"); if(PALETTES.includes(pa)) TH.palette = pa;
        const cn = localStorage.getItem("wf-cnow"); if(CNOWS.some(c=>c[0]===cn)) TH.cnow = cn; } catch(_){}
  const soft = () => TH.theme !== "wire";
  const motion = () => soft() && !RM.matches;                 // new motion exists only in the soft themes
  function phase(){                                          // time of day: chosen (Sky only), else from the clock
    if((TH.theme === "sky" || TH.theme === "cozy") && TH.tod !== "auto") return TH.tod;
    const h = new Date().getHours();
    return h>=5 && h<11 ? "morning" : h>=11 && h<17 ? "noon" : h>=17 && h<21 ? "evening" : "night";
  }
  const GREET = { morning:"Good morning", noon:"Good afternoon", evening:"Good evening", night:"Good evening" };
  const greet = root => { root.querySelectorAll("[data-greet]").forEach(b=>{ b.textContent = GREET[phase()]; });
    if(deco()) Cozy.tod(root, phase()); };                    // the companion sleeps at night
  function theme(){
    const f = document.querySelector("#v-play .frame"); if(!f) return;
    const tod = phase();
    if(f.dataset.theme !== TH.theme) f.dataset.theme = TH.theme;
    if(f.dataset.tod !== tod) f.dataset.tod = tod;
    if(f.dataset.emblem !== TH.emblem) f.dataset.emblem = TH.emblem;   // CSS only: the emblem tiles carry all three styles
    if(f.dataset.wstyle !== TH.wstyle) f.dataset.wstyle = TH.wstyle;   // CSS only (Wire: calm | lattice)
    if(f.dataset.palette !== TH.palette) f.dataset.palette = TH.palette;   // CSS only (Studio: cream | white | cool | soft)
    if(f.dataset.cnow !== TH.cnow) f.dataset.cnow = TH.cnow;   // CSS only (lib/style.css, Wire Check-ins tab)
    f.classList.toggle("soft", soft());
    $("p-theme").value = TH.theme; $("p-tod").value = TH.tod; $("p-todl").hidden = TH.theme !== "sky" && TH.theme !== "cozy";
    $("p-em").value = TH.emblem; $("p-eml").hidden = TH.theme !== "studio";   // Wire has one fixed emblem look (lib/style.css .w-em)
    $("p-pal").value = TH.palette;   // palette: Studio and Wire (lib/studio.css, lib/style.css data-palette)
    $("p-ws").value = TH.wstyle; $("p-wsl").hidden = TH.theme !== "wire";
    greet($("stage")); markLooks(); stylesPanel();
  }
  /* "Styles" panel (lib/variants.js, lib/variants.css): beside the phone from 1000 px, lists the registered variants that fit
     the current theme and the area of the screen(s) on the stage; a click stores the choice and redraws in place */
  const fits = (want, have) => want == null || want === "" || (Array.isArray(want) ? want : [want]).some(w => have.includes(w));
  function stylesPanel(){
    const el = $("pvar"); if(!el) return;
    const seen = {}, areas = [];
    [...(window.VARIANTS || [])].reverse().forEach(v => { if(v && v.key && !seen[v.key]) seen[v.key] = v; });   // last registration of a key wins
    const n = vis(P.hist); [n.base, n.sheet].forEach(id => { const s = byId(id); if(s && s.area && !areas.includes(s.area)) areas.push(s.area); });
    const all = Object.values(seen).reverse().filter(v => fits(v.theme, [TH.theme]) && fits(v.area, areas) && Array.isArray(v.options));
    /* order: the variants of the screen's own area first ("Report: Layout" leads), then the general ones; filtering unchanged */
    const rank = v => v.key === "rtheme" ? 0 : (v.area != null && v.area !== "") ? 1 : 2;
    const list = all.map((v, i) => [v, i]).sort((a, b) => rank(a[0]) - rank(b[0]) || a[1] - b[1]).map(a => a[0]);
    const esc = s => String(s ?? "").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/"/g,"&quot;");
    /* one dense row per variant: label left, a native select right (keyboard-usable, truncates long options itself) */
    const html = `<h2>Styles</h2>` + (list.length ? `<div class="pv-rows">` + list.map(v => {
      const cur = window.variant ? window.variant(v.key) : v.def, url = window.variantSource && window.variantSource(v.key) === "url", l = esc(v.label || v.key);
      return `<div class="pv-v"><label for="pv-${esc(v.key)}" title="${l}">${l}${url ? ` <span class="pv-n" title="set by ?${esc(v.key)}= in the URL">URL</span>` : ""}</label>`
        + `<select id="pv-${esc(v.key)}" data-vk="${esc(v.key)}" aria-label="${l}">`
        + v.options.map(([id, ol]) => `<option value="${esc(id)}"${String(id) === String(cur) ? " selected" : ""}>${esc(ol)}</option>`).join("")
        + `</select></div>`;
    }).join("") + `</div>` : `<p class="pv-none">No style options here</p>`)
      + `<div class="pv-copy"><b>Copy as image</b><button type="button" data-copy="screen">Copy screen</button><button type="button" data-copy="tabs">Copy all tabs</button><button type="button" data-copy="app">Export whole app</button>`
      + `<label class="pv-chk"><input type="checkbox" data-allinst${allInst ? " checked" : ""}> All instances</label></div>`;
    if(el._html === html) return;   // unchanged: leave the DOM alone (an open select is not re-created)
    const fk = document.activeElement && el.contains(document.activeElement) && document.activeElement.dataset.vk;
    el._html = html; el.innerHTML = html;
    if(fk){ const f = el.querySelector(`select[data-vk="${fk}"]`); if(f) f.focus(); }   // keyboard focus stays on the row just changed
  }

  /* ----- Copy (a tool beside the phone, in the Styles panel): one PNG to the clipboard, at devicePixelRatio 2.
     "screen" = what is on the stage (page, or dimmed page + sheet) at full scroll height; "tabs" = the five tab roots side by
     side, each at full height, named above. Drawn from an offscreen copy of the phone frame (same theme attributes, so the
     same CSS applies; animations off, lib/variants.css .shotbox), rasterized by html-to-image (cdnjs, exact version, loaded
     on first use). The live phone is not touched. Clipboard refused (an iframe without permission): the PNG is downloaded. ----- */
  const H2I = { src:"https://cdnjs.cloudflare.com/ajax/libs/html-to-image/1.11.11/html-to-image.min.js",
    sri:"sha512-7tWCgq9tTYS/QkGVyKrtLpqAoMV9XIUxoou+sPUypsaZx56cYR/qio84fPK9EvJJtKvJEwt7vkn6je5UVzGevw==" };
  let h2iP = null;
  const loadH2I = () => h2iP || (h2iP = new Promise((ok, no) => {
    if(window.htmlToImage) return ok(window.htmlToImage);
    const s = document.createElement("script"); s.src = H2I.src; s.integrity = H2I.sri; s.crossOrigin = "anonymous";
    s.onload = () => window.htmlToImage ? ok(window.htmlToImage) : no(new Error("image library did not load"));
    s.onerror = () => { h2iP = null; s.remove(); no(new Error("image library could not be loaded (offline?)")); };
    document.head.appendChild(s);
  }));
  function toast(msg, bad){
    let t = $("pcopy-toast");
    if(!t){ t = document.createElement("div"); t.id = "pcopy-toast"; t.className = "pcopy-toast"; t.setAttribute("role", "status"); document.body.appendChild(t); }
    t.textContent = msg; t.classList.toggle("bad", !!bad); t.classList.add("on");
    clearTimeout(toast.t); if(msg.slice(-1) !== "…") toast.t = setTimeout(() => t.classList.remove("on"), bad ? 6000 : 2200);
  }
  /* an offscreen phone: a shallow copy of the live frame (theme, palette, world …), its ambience and status bar, a stage
     with the given layers (pages below the dim, sheets above, a full sheet under a half one below the dim, as paint()).
     Ids are dropped so nothing in the copy answers to $(…), except inside SVGs: their gradients and patterns (score-curve
     areas, hatched empty days) are referenced by url(#id), and the copy lies after the live phone, so $(…) still finds that. */
  function shotFrame(layers, dimOn, world){
    const live = document.querySelector("#v-play .frame"), f = live.cloneNode(false);
    f.style.cssText = ""; if(world) f.dataset.world = world;
    const amb = live.querySelector(".amb"), st = document.createElement("div"), dim = document.createElement("div");
    if(amb) f.appendChild(amb.cloneNode(true));
    st.className = "stage"; dim.className = "dim" + (dimOn ? " on" : "");
    layers.forEach(l => { if(!l.classList.contains("sheet") || l.classList.contains("under")) st.appendChild(l); });
    st.appendChild(dim);
    layers.forEach(l => { if(l.classList.contains("sheet") && !l.classList.contains("under")) st.appendChild(l); });
    f.appendChild(st);
    const sb = live.querySelector(".status"); if(sb) f.appendChild(sb.cloneNode(true));
    f.removeAttribute("id"); f.querySelectorAll("[id]").forEach(e => { if(!e.closest("svg")) e.removeAttribute("id"); });
    return f;
  }
  /* full height: the frame as tall as the content of the top layer(s) needs (at least 844). Without a sheet that is the
     page; with a sheet only the sheet(s) count: the dimmed page stays as seen (its scroll position kept by shifting it up
     and clipping, since the rasterizer does not carry scrollTop), so the picture is what is on screen, the sheet in full. */
  function stretch(f, scrolls){
    let need = H;
    const ls = [...f.querySelectorAll(".stage > .layer")], sheet = ls.some(l => l.classList.contains("sheet"));
    ls.forEach((l, i) => {
      l.scrollTop = 0;
      if(sheet && !l.classList.contains("sheet")){
        const y = Math.min((scrolls && scrolls[i]) || 0, Math.max(0, l.scrollHeight - l.clientHeight));
        if(y > 0){ l.style.top = (l.offsetTop - y) + "px"; l.style.clipPath = `inset(${y}px 0 0 0)`; }
        return;
      }
      if(l.classList.contains("half")){ l.style.height = l.scrollHeight + "px"; l.style.maxHeight = "none"; }   // bottom-anchored: its top stays where it was
      need = Math.max(need, Math.ceil(l.offsetTop + l.scrollHeight));
    });
    f.style.height = need + "px";
  }
  function shotBox(){
    const box = document.createElement("div"); box.className = "shotbox"; box.setAttribute("aria-hidden", "true");
    const shot = document.createElement("div"); shot.className = "shot"; box.appendChild(shot); document.body.appendChild(box);
    return { box, shot };
  }
  function column(shot, f, label, scrolls){
    const c = document.createElement("div"); c.className = "shot-col";
    if(label){ const h = document.createElement("div"); h.className = "shot-l"; h.textContent = label; c.appendChild(h); }
    c.appendChild(f); shot.appendChild(c); stretch(f, scrolls);
  }
  async function rasterize(shot){
    const lib = await loadH2I();
    if(document.fonts && document.fonts.ready) await document.fonts.ready;
    await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
    const blob = await lib.toBlob(shot, { pixelRatio:2, skipFonts:true, backgroundColor:"#ffffff" });   // Studio and Wire use system fonts only
    if(!blob) throw new Error("no image");
    return blob;
  }
  function screenShot(){
    const { box, shot } = shotBox();
    const live = [...$("stage").querySelectorAll(":scope > .layer:not(.leaving)")];
    const ls = live.map(l => { const c = l.cloneNode(true); c.style.transform = c.style.opacity = c.style.zIndex = ""; return c; });
    const f = shotFrame(ls, !!$("stage").querySelector(".dim.on"), document.querySelector("#v-play .frame").dataset.world);
    const y = new Map(live.map((l, i) => [ls[i], l.scrollTop]));
    column(shot, f, "", [...f.querySelectorAll(".stage > .layer")].map(l => y.get(l) || 0));
    return rasterize(shot).finally(() => box.remove());
  }
  const TAB_SHOTS = [["Today","Today"],["Protocols","Protocols"],["🎙","Chat"],["Insights","Insights"],["Sharing","Sharing"]];
  /* the tab bar's targets of the page on stage (its tabto over TABLINKS, concept switch via byId); its own tab = itself
     when it is that tab's root or a state of it (of:, e.g. today/home-briefs), else the root as its tab bar would open it */
  function tabTarget(name){
    const s = byId(vis(P.hist).base), src = s && s.tabs ? s : { tabs:"idea" }, root = (TABLINKS.idea || {})[name];
    if(s && s.tabs && s.tab === name && root && (s.id === root || s.of === root)) return s.id;
    return tabTo(src, name) || root;
  }
  const world = id => typeof Cozy !== "undefined" ? Cozy.worldOf(id) : undefined;
  function tabsShot(){
    const { box, shot } = shotBox(); shot.classList.add("tabs5");
    const to = tabTarget;
    try {
      TAB_SHOTS.forEach(([name, label]) => {
        const id = to(name); if(!id || !byId(id)) return;
        if(isSheet(id)){ const base = to("Today");   // the mic opens a sheet: drawn over the Today page, dimmed
          column(shot, shotFrame([layer(base, false), layer(id, true)], true, world(base)), label); }
        else column(shot, shotFrame([layer(id, false)], false, world(id)), label);
      });
    } catch(e){ box.remove(); return Promise.reject(e); }
    if(!shot.children.length){ box.remove(); return Promise.reject(new Error("no tab screens found")); }
    return rasterize(shot).finally(() => box.remove());
  }
  let copying = false;
  function copy(kind){
    if(copying) return; copying = true;
    const name = `ema-${kind === "tabs" ? "tabs" : String(last(P.hist) || "screen").replace(/[^\w-]+/g, "-")}.png`;
    let blobP;
    try { blobP = kind === "tabs" ? tabsShot() : screenShot(); } catch(e){ blobP = Promise.reject(e); }
    blobP.catch(() => {});   // reported below
    toast("Copying …");
    const download = (blob, why) => {
      const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = name;
      document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
      toast(`${why}: PNG offered as download (${name}). None arrives? This frame blocks downloads too: open the page on its own.`, true);
    };
    let write = null;
    /* a frame whose permissions policy withholds the clipboard (Chrome: document.featurePolicy) is not asked at all, so no
       console error; the ClipboardItem takes the promise at once, inside the click (Safari needs the user gesture) */
    const fp = document.featurePolicy, blocked = !!(fp && fp.allowsFeature && !fp.allowsFeature("clipboard-write"));
    try { if(!blocked && navigator.clipboard && navigator.clipboard.write && window.ClipboardItem) write = navigator.clipboard.write([new ClipboardItem({ "image/png": blobP })]); } catch(_){ write = null; }
    (write || Promise.reject(new Error("no clipboard"))).then(
      () => toast(kind === "tabs" ? "Copied: all five tabs" : "Copied"),
      () => blobP.then(b => download(b, "Clipboard not allowed here"), e => toast("Copy failed: " + (e && e.message || e), true)))
      .finally(() => { copying = false; });
  }
  /* ----- Export whole app (third button of the Copy block): every screen reachable by tapping, one PDF to drag into a chat.
     collectApp(): breadth-first from the five tab targets of the current state (tabTarget, concept switch via byId) over
     every link of a screen (linksOf: widgets, sheets, info icons, chips, auto-advance) and its tab bar (tabLinks). Groups
     in click order: each tab root is one group; a head button (⚙ Settings, 🔔, + …) opens its own group right after the
     group it was found in; a tab target that only a later state shows (a running trial's tabs) becomes a group at the end.
     Each screen keeps the stack it was reached with, so a sheet is drawn over its page, dimmed (vis(), as paint() would).
     Each screen is rasterized alone (shotFrame + stretch: full scroll height, labelled title · id), as JPEG into jsPDF
     (cdnjs, exact version, loaded on first use): one page per group (split when long), a grid of up to EXP.cols phones,
     the group name as heading, and the screen texts as an invisible text layer (an AI reading the PDF gets the words). ----- */
  const JSPDF = { src:"https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js",
    sri:"sha512-qZvrmS2ekKPF2mSznTQsxqPgnpkI4DNTlrdUmTzrDgektczlKNRRhy5X5AAOnx5S09ydFYWWNSfcEqDTTHgtNA==" };
  let pdfP = null;
  const loadPDF = () => pdfP || (pdfP = new Promise((ok, no) => {
    if(window.jspdf) return ok(window.jspdf.jsPDF);
    const s = document.createElement("script"); s.src = JSPDF.src; s.integrity = JSPDF.sri; s.crossOrigin = "anonymous";
    s.onload = () => window.jspdf ? ok(window.jspdf.jsPDF) : no(new Error("PDF library did not load"));
    s.onerror = () => { pdfP = null; s.remove(); no(new Error("PDF library could not be loaded (offline?)")); };
    document.head.appendChild(s);
  }));
  const EXP = { cols:4, maxH:2600, gap:24, margin:36, head:64, ratio:1.5, q:0.8, pool:8 };   // pt = css px; ratio: image pixels per css px; pool: screens rasterized at once
  /* One screen per kind (default; the "All instances" box under the button brings back every screen). The run still visits
     every reachable screen in the same order, but leaves a screen out of the PDF when it is one more instance of a kind
     already kept (Alex, 26 Nov 2026: "one screen per kind/feature, not the whole tree with every instance").
     Kind = structural signature: sheet or page + the sequence of widget types (w[].t). Two rules, decided in visiting order:
     - siblings: targets of one widget (list rows, fold rows, chips, a grid) or of a run of consecutive widgets of the same
       type (three pattern cards) — the first is kept, a later one whose type sequence is ≥ 70 % like a kept sibling's is left
       out (≥ 80 % when one has fewer than 5 widgets). Settings rows (nset), head buttons, tab links and auto-advance are never siblings: each opens its own section.
     - family: same folder and same first word of the name (protocols/item-*, trials/term-*, voice/guided-*) and the same
       kind: identical, or its widget sequence lies wholly inside the kept one's (a state that only lacks parts), or ≥ 85 %
       alike without a widget type the kept one lacks (a screen with a new kind of widget is a feature and stays).
       A screen identical to one already left out (same folder) goes with that one's representative.
     Screens behind a left-out screen are still visited and kept when they are a kind of their own, so no step is lost. */
  let allInst = false, lastSkip = {};
  const sigOf = s => (s.sheet ? "S|" : "P|") + (s.w || []).map(x => x.t).join(",");
  const typesOf = s => (s.w || []).map(x => x.t);
  const famOf = id => { const k = id.lastIndexOf("/"); return id.slice(0, k + 1) + id.slice(k + 1).split("-")[0]; };
  const lcs = (a, b) => { const d = new Array(b.length + 1).fill(0);
    for(let i = 1; i <= a.length; i++){ let p = 0; for(let j = 1; j <= b.length; j++){ const t = d[j]; d[j] = a[i-1] === b[j-1] ? p + 1 : Math.max(d[j], d[j-1]); p = t; } }
    return d[b.length]; };
  const dice = (a, b) => (a.length + b.length) ? 2 * lcs(a, b) / (a.length + b.length) : 1;
  function sameKind(c, r, family){   // c candidate screen, r kept screen
    if(!!c.sheet !== !!r.sheet) return false;
    const a = typesOf(c), b = typesOf(r); if(sigOf(c) === sigOf(r)) return true;
    if(!family) return dice(a, b) >= (Math.min(a.length, b.length) >= 5 ? 0.7 : 0.8);   // short sheets: one differing widget is already another kind
    const sub = a.every(t => b.includes(t));
    return sub && ((a.length >= 4 && lcs(a, b) === a.length) || dice(a, b) >= 0.85);
  }
  /* sibling groups of a screen: target ids per top-level widget, consecutive widgets of one type merged */
  const NOSIB = new Set(["head", "shead", "nset", "after", "info"]);
  function sibGroups(s){
    const out = []; let prev = null, cur = null;
    (s.w || []).forEach(x => { if(x.t !== prev || !cur){ cur = []; out.push(cur); } prev = x.t;
      linksOf({ w:[x] }).forEach(l => { if(!NOSIB.has(l.t)) cur.push(l.to); }); });
    return out;
  }
  function collectApp(all){
    const usable = id => id && id !== "back" && id !== "close" && !!byId(id);
    const trim = h => { let k = h.length - 1; while(k > 0 && isSheet(h[k])) k--; return h.slice(k); };   // vis() needs only the last page and what lies on it
    const todayId = tabTarget("Today"), seen = new Set(), tops = [], tail = [], q = [];
    const kept = [], skipOf = {}, repOf = {}, pend = {};   // skipOf: rep id → left-out ids; repOf: left-out id → rep id; pend: id → rep chosen by the sibling rule
    const group = (name, list) => { const g = { name, items:[], kids:[] }; list.push(g); return g; };
    TAB_SHOTS.forEach(([name, label]) => { const id = tabTarget(name); if(!usable(id) || seen.has(id)) return;
      seen.add(id); q.push({ id, g:group(label, tops), hist: isSheet(id) && usable(todayId) ? [todayId, id] : [id] }); });
    const leave = (id, rep) => { repOf[id] = rep; (skipOf[rep] = skipOf[rep] || []).push(id); };
    const famRep = (id, s) => {
      const f = famOf(id), dir = id.split("/")[0];
      const k = kept.find(r => famOf(r) === f && sameKind(s, byId(r), true)); if(k) return k;
      const x = Object.keys(repOf).find(o => o !== id && o.split("/")[0] === dir && sigOf(byId(o)) === sigOf(s)); return x ? repOf[x] : null;
    };
    /* one breadth-first run from all tab roots at once: a screen belongs to the tab it is fewest taps from (ties: tab order) */
    while(q.length){
      const n = q.shift(), s = byId(n.id);
      const p = pend[n.id], rep = all ? null : (p && p !== n.id && !repOf[p] ? p : famRep(n.id, s));
      if(rep) leave(n.id, rep); else { n.g.items.push(n); kept.push(n.id); }
      if(!all) sibGroups(s).forEach(ids => {   // the sibling rule, decided when the screen with the widget is visited
        const reps = [];
        ids.forEach(to => { if(!usable(to)) return;
          if(reps.includes(to) || to === n.id) return;
          const t = byId(to), r = reps.find(x => sameKind(t, byId(x), false));
          if(seen.has(to)){ if(!r && !repOf[to] && !pend[to]) reps.push(to); return; }
          if(r){ if(!pend[to]) pend[to] = r; } else reps.push(to); });
      });
      linksOf(s).forEach(l => {
        const to = l.to; if(!usable(to) || seen.has(to)) return; seen.add(to);
        const hist = trim(l.t === "after" || l.t === "seg" ? [...n.hist.slice(0, -1), to] : [...n.hist, to]);   // auto-advance and segments replace the screen
        q.push({ id:to, hist, g: l.t === "head" ? group(byId(to).title || to, n.g.kids) : n.g });   // a head button (⚙, 🔔, +) opens its own group
      });
      tabLinks(s).forEach(l => { if(!usable(l.to) || seen.has(l.to)) return; seen.add(l.to);   // a tab target only a later state shows (a running trial)
        q.push({ id:l.to, hist:trim([...n.hist, l.to]), g:group(byId(l.to).title || l.to, tail) }); });
    }
    const out = [], walk = g => { if(g.items.length) out.push(g); g.kids.forEach(walk); };
    [...tops, ...tail].forEach(walk);
    out.forEach(g => g.items.forEach(n => { n.similar = (skipOf[n.id] || []).length; }));
    lastSkip = skipOf;
    return out;
  }
  window.__exportIds = () => collectApp(allInst).flatMap(g => g.items.map(n => n.id));
  window.__exportSkipped = () => { collectApp(allInst); return JSON.parse(JSON.stringify(lastSkip)); };
  const latin = t => String(t || "").replace(/[→⟶]/g, "->").replace(/←/g, "<-").replace(/[≥]/g, ">=").replace(/[≤]/g, "<=")
    .replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/[−–—]/g, "-").replace(/…/g, "...").replace(/[ ]/g, " ")
    .replace(/[^\x20-\x7e\xa0-\xff\n]/g, "");   // the PDF's standard font knows Latin-1 only
  /* lean styles (speed): html-to-image copies all ~580 computed properties of every node into the SVG it draws (~50 KB per
     node, ~10 MB per phone: most of the time goes to writing and decoding that). During the export, getComputedStyle on a
     node inside a .shotbox answers with a cssText of only the values that matter: a property is left out only when the
     drawn copy gets the same value anyway (same as the parent and, unless it surely inherits, same as a bare element of
     that tag in an empty frame; properties the browser's own sheet sets for the tag are always kept). Font sizes are
     floored minus 0.1 px, as html-to-image does itself, so text wraps as before. */
  const INH = new Set(["color","font-family","font-size","font-style","font-weight","font-variant","font-stretch","font-kerning",
    "font-feature-settings","font-variation-settings","font-optical-sizing","line-height","letter-spacing","word-spacing",
    "text-align","text-indent","text-transform","text-shadow","text-rendering","white-space","white-space-collapse","text-wrap-mode",
    "word-break","overflow-wrap","line-break","hyphens","visibility","cursor","direction","writing-mode","list-style-type",
    "list-style-position","list-style-image","quotes","tab-size","fill","fill-opacity","fill-rule","stroke","stroke-width",
    "stroke-opacity","stroke-linecap","stroke-linejoin","stroke-dasharray","stroke-dashoffset","stroke-miterlimit","paint-order",
    "-webkit-font-smoothing","-webkit-text-fill-color","-webkit-text-stroke-color","-webkit-text-stroke-width","caret-color",
    "-webkit-locale","text-anchor","color-scheme","pointer-events","border-collapse","border-spacing"]);
  const FORM = new Set(["button","input","select","textarea","option","a"]);
  function leanStyles(){
    const og = window.getComputedStyle, memo = new WeakMap(), defs = new Map();
    const ifr = document.createElement("iframe"); ifr.setAttribute("aria-hidden", "true"); ifr.tabIndex = -1;
    ifr.style.cssText = "position:fixed;left:-30000px;top:0;width:50px;height:50px;border:0;visibility:hidden";
    document.body.appendChild(ifr);
    const sd = ifr.contentDocument; sd.open(); sd.write("<!doctype html><html><body><svg xmlns='http://www.w3.org/2000/svg'></svg></body></html>"); sd.close();
    const sw = ifr.contentWindow, ssvg = sd.querySelector("svg"); let names = null;
    const vals = (cs) => { const o = {}; for(const p of names) o[p] = cs.getPropertyValue(p); return o; };
    const own = el => { let o = memo.get(el); if(!o){ o = vals(og.call(window, el)); memo.set(el, o); } return o; };
    const def = el => { const svg = el.namespaceURI === "http://www.w3.org/2000/svg", key = (svg ? "s:" : "h:") + el.localName;
      let d = defs.get(key); if(d) return d;
      const e = svg ? sd.createElementNS(el.namespaceURI, el.localName) : sd.createElement(el.localName);
      (svg && el.localName !== "svg" ? ssvg : sd.body).appendChild(e); d = vals(sw.getComputedStyle(e)); e.remove(); defs.set(key, d); return d; };
    let plainH = null, plainS = null;
    function lean(el, cs){
      if(!names){ names = []; for(let i = 0; i < cs.length; i++) if(!cs[i].startsWith("--")) names.push(cs[i]);
        plainH = def(document.createElement("span")); plainS = def(document.createElementNS("http://www.w3.org/2000/svg", "g")); }
      const v = own(el), d = def(el), pl = el.namespaceURI === "http://www.w3.org/2000/svg" && el.localName !== "svg" ? plainS : plainH;
      const par = el.parentElement, pv = par && !par.classList.contains("shotbox") ? own(par) : null, form = FORM.has(el.localName);
      let out = "";
      for(const p of names){
        let x = v[p];
        if(pv && d[p] === pl[p] && x === pv[p] && ((INH.has(p) && !form) || x === d[p])) continue;
        if(p === "font-size" && x.endsWith("px")) x = (Math.floor(parseFloat(x)) - 0.1) + "px";
        out += `${p}:${x};`;
      }
      return out;
    }
    window.getComputedStyle = function(el, pseudo){
      const cs = og.call(window, el, pseudo);
      if(pseudo || !(el instanceof Element) || !el.closest(".shotbox")) return cs;
      return { cssText: lean(el, cs), transformOrigin: cs.transformOrigin, length: 0,
        getPropertyValue: p => cs.getPropertyValue(p), getPropertyPriority: () => "" };
    };
    return () => { window.getComputedStyle = og; ifr.remove(); };
  }
  async function shotOf(n, lib){
    const { box, shot } = shotBox();
    try {
      const v = vis(n.hist), s = byId(n.id), ls = [];
      if(v.sheet){ ls.push(layer(v.base, false)); if(v.under){ const u = layer(v.under, true); u.classList.add("under"); ls.push(u); } ls.push(layer(v.sheet, true)); }
      else ls.push(layer(n.id, false));
      const more = n.similar ? `  (1 of ${n.similar + 1} similar)` : "";
      column(shot, shotFrame(ls, !!v.sheet, world(v.base || n.id)), `${strip(s.title || "")}  ·  ${n.id}${s.sheet ? "  ·  sheet" : ""}${more}`);
      shot.querySelector(".shot-l").classList.add("small");
      const text = [...shot.querySelectorAll(".stage > .layer")].filter(l => !v.sheet || l.classList.contains("sheet")).map(l => l.innerText).join("\n");
      await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
      const c = await lib.toCanvas(shot, { pixelRatio:EXP.ratio, skipFonts:true, backgroundColor:"#ffffff" });
      return { id:n.id, label:`${s.title || ""} (${n.id})${more}`, text, w:shot.offsetWidth, h:shot.offsetHeight, url:c.toDataURL("image/jpeg", EXP.q) };
    } finally { box.remove(); }
  }
  /* pages: per group, rows of up to EXP.cols phones; rows added to a page while it stays under EXP.maxH (a taller row: a page of its own) */
  function pages(groups){
    const out = [];
    groups.forEach(g => {
      const rows = []; for(let i = 0; i < g.shots.length; i += EXP.cols) rows.push(g.shots.slice(i, i + EXP.cols));
      let cur = null;
      rows.forEach(row => {
        const rh = Math.max(...row.map(s => s.h));
        if(!cur || cur.h + EXP.gap + rh > EXP.maxH){ cur = { name: out.some(p => p.g === g) ? g.name + " (cont.)" : g.name, g, rows:[], h:EXP.margin + EXP.head }; out.push(cur); }
        cur.rows.push(row); cur.h += rh + EXP.gap;
      });
    });
    return out;
  }
  let exporting = false;
  async function exportApp(){
    if(exporting || copying) return; exporting = true;
    const t0 = performance.now();
    const concept = (window.variant && window.variant("concept")) || "now", name = `ema-app-${TH.theme}-${concept}.pdf`;
    try {
      toast("Exporting: collecting screens …");
      const groups = collectApp(allInst), all = groups.flatMap(g => g.items);
      console.log(`[export] ${allInst ? "all instances" : "one per kind"}: ${all.length} screens in ${groups.length} groups:\n` + groups.map(g => `${g.name}: ${g.items.map(n => n.id).join(", ")}`).join("\n"));
      if(!allInst) console.log(`[export] left out ${Object.values(lastSkip).flat().length} similar screens, by the screen that stands for them:\n`
        + Object.entries(lastSkip).map(([r, l]) => `${r} stands for ${l.join(", ")}`).join("\n"));
      const [lib, JsPDF] = await Promise.all([loadH2I(), loadPDF()]);
      if(document.fonts && document.fonts.ready) await document.fonts.ready;
      /* a pool of EXP.pool rasterizations in flight at once (html-to-image is mostly waiting on image decode, so they
         overlap); results land by index, so the PDF keeps collectApp()'s order */
      const shots = new Array(all.length); let next = 0, done = 0;
      const worker = async () => { while(next < all.length){ const i = next++; shots[i] = await shotOf(all[i], lib);
        toast(`Exporting ${++done} / ${all.length} …`); await new Promise(r => setTimeout(r, 0)); } };
      const unlean = leanStyles();
      try { await Promise.all(Array.from({ length:Math.min(EXP.pool, all.length) }, worker)); } finally { unlean(); }
      let k = 0; groups.forEach(g => { g.shots = g.items.map(() => shots[k++]); });
      toast("Exporting: writing PDF …"); await new Promise(r => setTimeout(r, 30));
      const ps = pages(groups), cellW = Math.max(...all.length ? groups.flatMap(g => g.shots.map(s => s.w)) : [450]);
      const pw = EXP.margin * 2 + EXP.cols * cellW + (EXP.cols - 1) * EXP.gap;
      let doc = null;
      ps.forEach(p => {
        const ph = Math.ceil(p.h + EXP.margin), fmt = [pw, ph], o = pw > ph ? "l" : "p";
        if(!doc) doc = new JsPDF({ unit:"pt", format:fmt, orientation:o, compress:true }); else doc.addPage(fmt, o);
        doc.setFont("helvetica", "bold"); doc.setFontSize(30); doc.setTextColor(31, 38, 41);
        doc.text(latin(p.name), EXP.margin, EXP.margin + 30);
        doc.setFont("helvetica", "normal"); doc.setFontSize(13); doc.setTextColor(110, 120, 125);
        doc.text(latin(`${p.rows.flat().length} screens · ${TH.theme} · concept ${concept}`), EXP.margin, EXP.margin + 50);
        let y = EXP.margin + EXP.head;
        p.rows.forEach(row => {
          row.forEach((s, i) => {
            const x = EXP.margin + i * (cellW + EXP.gap);
            doc.addImage(s.url, "JPEG", x, y, s.w, s.h, undefined, "NONE");
            doc.setFontSize(6); doc.text(latin(`${s.label}\n${s.text}`), x + 30, y + 60, { renderingMode:"invisible", maxWidth:s.w - 60 });   // words for an AI reader, not drawn
          });
          y += Math.max(...row.map(s => s.h)) + EXP.gap;
        });
      });
      const blob = doc.output("blob");
      const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = name;
      document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 60000);
      const mb = (blob.size / 1048576).toFixed(1), sec = Math.round((performance.now() - t0) / 1000);
      console.log(`[export] ${name}: ${all.length} screens, ${ps.length} pages, ${mb} MB, ${sec} s`);
      toast(`Saved ${name} (${all.length} screens, ${ps.length} pages, ${mb} MB)`);
    } catch(e){ toast("Export failed: " + (e && e.message || e), true); console.warn("[export]", e); }
    finally { exporting = false; }
  }
  const rerender = () => {   // as a theme switch: the layers are drawn anew, no intro; each layer keeps its scroll position (compare in place)
    if(!P.hist.length) return stylesPanel();
    if(P.hist.some(id => !byId(id))){   // concept switch back to "now" on a v2-only screen (v2/…): drop the screens that no longer exist
      P.hist = P.hist.filter(id => byId(id)); if(!P.hist.length) P.hist = ["today/home"]; }
    const y = [baseEl, underEl, sheetEl].map(e => e ? e.scrollTop : 0);
    apply(P.hist, "fresh");
    [baseEl, underEl, sheetEl].forEach((e, i) => { if(e) e.scrollTop = y[i]; });
  };
  /* looks:true on a screen = it has several designs (Wire · Calm / Middle / Lattice): a switch at the top of the info
     column next to the phone, so the variants are found in Play itself (Alex, 24 Nov 2026: "es muss im Play-Bereich sein").
     A click shows that design (switches to Wire if needed). */
  const LOOKS = [["calm","Calm"],["middle","Middle"],["lattice","Lattice"]];
  function looksHTML(s){
    if(s.cnow) return `<label class="cnow">Check-in now colour <select data-cnow>${CNOWS.map(([v,l])=>`<option value="${v}">${l}</option>`).join("")}</select></label>`;
    if(!s.looks) return "";
    return `<div class="looks"><b>${LOOKS.length} designs for this page</b><div class="lk">${LOOKS.map(([v,l])=>`<button type="button" data-look="${v}">${l}</button>`).join("")}</div>`
      + `<span class="lk-n">Wire only · Shift+W / Shift+S switches Wire / Studio</span></div>`;
  }
  function markLooks(){ document.querySelectorAll("#pinfo [data-look]").forEach(b=>b.classList.toggle("on", TH.theme==="wire" && TH.wstyle===b.dataset.look));
    document.querySelectorAll("#pinfo .cnow").forEach(l=>{ l.hidden = TH.theme !== "wire"; l.querySelector("select").value = TH.cnow; }); }
  /* Wire: the statistical emblems on Insights' pattern cards (Alex, 24 Nov 2026), the same three drawings as in Studio
     (ClayIcons.emblem, all three in the tile; lib/style.css shows the one the "Emblems" choice picks) */
  const W_TABS = { "Today":"tab-today", "Check-ins":"tab-checkins", "Protocols":"tab-protocols", "Insights":"tab-insights" };
  /* Share tab: no glyph drawn yet (Alex, 25 Nov 2026: no new SVG), a plain placeholder (CSS box + ↑, lib/chat.css) */
  /* Sharing tab glyph: a centre dot inside two rings of dots, like a dandelion: everyone shares to one centre and the centre
     shares back to all (Alex picked sketch E, 26 Nov 2026, icon-lab/decisions/share-tab-sketch.html). Always this one now. */
  const SHARE_CLOUD = `<svg viewBox="0 0 48 48" fill="none" aria-hidden="true"><circle cx="24.00" cy="24.00" r="5" fill="currentColor"/><circle cx="24.00" cy="13.00" r="2.6" fill="currentColor"/><circle cx="33.53" cy="18.50" r="2.6" fill="currentColor"/><circle cx="33.53" cy="29.50" r="2.6" fill="currentColor"/><circle cx="24.00" cy="35.00" r="2.6" fill="currentColor"/><circle cx="14.47" cy="29.50" r="2.6" fill="currentColor"/><circle cx="14.47" cy="18.50" r="2.6" fill="currentColor"/><circle cx="29.05" cy="5.16" r="2.1" fill="currentColor"/><circle cx="37.79" cy="10.21" r="2.1" fill="currentColor"/><circle cx="42.84" cy="18.95" r="2.1" fill="currentColor"/><circle cx="42.84" cy="29.05" r="2.1" fill="currentColor"/><circle cx="37.79" cy="37.79" r="2.1" fill="currentColor"/><circle cx="29.05" cy="42.84" r="2.1" fill="currentColor"/><circle cx="18.95" cy="42.84" r="2.1" fill="currentColor"/><circle cx="10.21" cy="37.79" r="2.1" fill="currentColor"/><circle cx="5.16" cy="29.05" r="2.1" fill="currentColor"/><circle cx="5.16" cy="18.95" r="2.1" fill="currentColor"/><circle cx="10.21" cy="10.21" r="2.1" fill="currentColor"/><circle cx="18.95" cy="5.16" r="2.1" fill="currentColor"/></svg>`;
  const SHARE_TI = cls => `<i class="${cls} tg-cloud" aria-hidden="true">${SHARE_CLOUD}</i>`;   // always the dot cloud (Alex, 26 Nov 2026)
  function wireEmblems(el){
    if(typeof ClayIcons === "undefined") return;
    /* tab bar: the same glyphs as Studio, plain grey / ink (Alex, 24 Nov 2026), instead of the grey square slot */
    el.querySelectorAll(".tabs > span").forEach(t=>{ const g = ClayIcons.glyph[W_TABS[t.textContent.trim()]];
      if(g && !t.querySelector(".w-ti")){ t.insertAdjacentHTML("afterbegin", `<i class="w-ti" aria-hidden="true">${g}</i>`); t.classList.add("w-tg"); }
      else if(!g && t.textContent.trim()==="Sharing" && !t.querySelector(".w-ti")){ t.insertAdjacentHTML("afterbegin", SHARE_TI("w-ti")); t.classList.add("w-tg"); } });
    /* the Consistency tile: a calendar before its title (Alex' reference, 25 Nov 2026; Wire only) */
    el.querySelectorAll('.tile[data-label^="Consistency"] .top > .l').forEach(l=>{ if(!l.querySelector(".w-cal")) l.insertAdjacentHTML("afterbegin", `<i class="w-cal" aria-hidden="true">${ClayIcons.glyph.calendar}</i>`); });
    el.querySelectorAll('.pa:not(.big)[data-em] > .pa-ic').forEach(p=>{
      const em = ClayIcons.emblem[p.closest(".pa").dataset.em]; if(em){ p.classList.add("w-em"); p.innerHTML = em.a + em.b + em.c; }
    });
  }
  /* page-head buttons: bell and gear as soft-solid glyphs like the tab bar, in Studio and Wire (Alex, 24 Nov 2026:
     the emoji bell broke the style, the gear was too small) */
  const HEAD_G = { "🔔":"head-bell", "bell":"head-bell", "⚙":"head-gear-line", "gear":"head-gear-line" };   // gear: outline after Alex' reference (25 Nov 2026)
  function headGlyphs(el){
    if(typeof ClayIcons === "undefined") return;
    el.querySelectorAll(".head .circle").forEach(c=>{
      const k = (c.querySelector(".cz-g") || {}).dataset?.ic || c.textContent.replace(/[\ufe0e\ufe0f]/g,"").trim();
      const g = HEAD_G[k]; if(!g) return;
      c.innerHTML = `<i class="hg hg-${g.split("-")[1]}" aria-hidden="true">${ClayIcons.glyph[g]}</i>`; c.classList.add("has-hg");
    });
  }
  function pick(k, v){
    const was = TH[k]; TH[k] = v; try { localStorage.setItem("wf-"+k, v); } catch(_){} theme();
    if(k==="theme" && was!==v && (DECO.includes(was) || DECO.includes(v)) && P.hist.length) apply(P.hist, "fresh");   // Cozy / Studio redraw the layers
  }

  /* cards of a freshly painted layer rise a little, staggered. Resting state = visible: the keyframes only run
     from a softened start, nothing is hidden by CSS. A group of sliders moves as one card. */
  function rise(el, d0){
    const dy = TH.theme==="dusk" ? 6 : 12;
    let i = -1;
    [...el.children].forEach(c=>{
      if(c.matches(".tabs,.foot,.spacer,.rv.cmp,.say.live + .slider,.say.live + .pills")) return;   // these have their own delayed entry (style.css)
      if(!(c.matches(".slider") && c.previousElementSibling && c.previousElementSibling.matches(".slider"))) i++;
      c.animate([{transform:`translateY(${dy}px)`, opacity:.35},{transform:"none", opacity:1}],
        {duration:300, delay:d0 + Math.min(i,9)*30, easing:EASE, fill:"backwards"});
    });
  }
  /* soft confirmation after a sheet's final button (Save, Add to …): one ring of light spreads from the button */
  function halo(btn){
    const f = btn.closest(".frame"); if(!f) return;
    const fr = f.getBoundingClientRect(), b = btn.getBoundingClientRect(), k = fr.width / f.offsetWidth || 1;
    const el = document.createElement("i"); el.className = "halo";
    el.style.left = (b.left + b.width/2 - fr.left)/k + "px"; el.style.top = (b.top + b.height/2 - fr.top)/k + "px";
    if(cozy()){ const w = btn.closest("[data-world]");                                    // Cozy: small sparks in the sheet's world
      Cozy.sparkle(f, parseFloat(el.style.left), parseFloat(el.style.top), w && w.dataset.world); return; }
    f.appendChild(el);
    const a = el.animate([{transform:"translate(-50%,-50%) scale(.12)", opacity:0},{opacity:1, offset:.18},
      {transform:"translate(-50%,-50%) scale(1)", opacity:0}], {duration:1100, easing:"cubic-bezier(.2,.7,.3,1)"});
    a.onfinish = a.oncancel = () => el.remove();
  }

  function anim(el, kf, after){
    const d = DUR();
    if(d) el.animate(kf, {duration:d, easing:EASE});
    if(after){ el.classList.add("leaving"); setTimeout(after, d ? d+20 : 0); }
  }
  const s0 = id => !!byId(id);
  const vis = h => {
    const top = last(h), sheet = top && isSheet(top) ? top : null;
    let base = null; for(let i=h.length-1;i>=0;i--) if(!isSheet(h[i])){ base = h[i]; break; }
    const below = sheet && byId(sheet).sheet==="half" && h.length>1 ? h[h.length-2] : null;
    const under = below && isSheet(below) && byId(below).sheet!=="half" ? below : null;   // a full sheet stays visible under a half-height one
    return {base, sheet, under};
  };
  let underEl = null;
  function layer(id, sheet){
    const el = document.createElement("div");
    const s = byId(id);
    el.className = "phone layer" + (sheet ? " sheet" : "") + (s && s.sheet==="half" ? " half" + (s.fit ? " fit" : "") : "") + (s ? "" : " blank");
    el.dataset.id = id || "";
    el.innerHTML = s ? screenInner(s, true) : "<span>no screen below</span>";
    if(s && deco()) Cozy.decorate(el, s, TH.theme);   // Studio: Cozy's decorator plus its own pass (clay icons)
    if(s && deco()) el.querySelectorAll(".tabs > span").forEach(t=>{ if(t.textContent.trim()==="Sharing" && !t.querySelector(".cz-ti")){ t.insertAdjacentHTML("afterbegin", SHARE_TI("cz-ti")); t.dataset.world = "share"; } });
    else if(s && TH.theme === "wire") wireEmblems(el);   // Wire: only the emblems on Insights' pattern cards
    if(s) headGlyphs(el);
    if(s && s.house) el.querySelectorAll(".tabs > span .cz-ti[data-ic='home'], .tabs > span .w-ti").forEach(i=>{   // house:true – the solid house as Today tab (option, Alex 25 Nov 2026)
      if(i.classList.contains("cz-ti") || i.parentElement.textContent.trim()==="Today") i.innerHTML = ClayIcons.glyph[typeof s.house==="string" ? s.house : "house"]; });   // house:"<glyph>" picks another house
    greet(el);
    recTimer(el);
    if(s && s.end) requestAnimationFrame(()=>{ el.scrollTop = el.scrollHeight; });   // end:true – opens scrolled to its last message (chat/compare)
    return el;
  }

  /* chat/record: the voice message's timer counts up while its layer is on the stage (visual only) */
  function recTimer(el){
    el.querySelectorAll(".vr-t[data-run]").forEach(t=>{
      const [m0, s0] = t.dataset.run.split(":").map(Number); let n = m0*60 + s0;
      const iv = setInterval(()=>{ if(!el.isConnected) return clearInterval(iv); n++; t.textContent = `${Math.floor(n/60)}:${String(n%60).padStart(2,"0")}`; }, 1000);
    });
  }
  function paint(oldH, newH, kind){
    const stage = $("stage"), dim = stage.querySelector(".dim");
    stage.querySelectorAll(".leaving").forEach(e=>e.remove());
    const o = vis(oldH), n = vis(newH);
    if(typeof Cozy !== "undefined") stage.closest(".frame").dataset.world = Cozy.worldOf(n.base || n.sheet);   // colour world of the page (Cozy); a sheet layer carries its own
    let dir = "fwd";
    if(kind==="fresh") dir = "none";
    else if(kind==="tab" || kind==="swap" || kind==="same") dir = "fade";
    else if(newH.length < oldH.length && oldH.slice(0,newH.length).join() === newH.join()) dir = "back";
    const X = dir==="back" ? -1 : 1;
    const IN = soft() ? 10 : 28, OUT = soft() ? 5 : 14;     // soft themes: shorter slide, the cards rise instead

    if(!baseEl || o.base!==n.base || kind==="fresh"){
      const el = layer(n.base, false), old = baseEl;
      stage.insertBefore(el, dim); baseEl = el;
      if(motion() && s0(n.base)) rise(el, 0);
      if(old){
        if(dir==="none") old.remove();
        else if(dir==="fade"){ anim(el,[{opacity:0},{opacity:1}]); anim(old,[{opacity:1},{opacity:0}],()=>old.remove()); }
        else { anim(el,[{transform:`translateX(${IN*X}%)`,opacity:0},{transform:"none",opacity:1}]);
               anim(old,[{transform:"none",opacity:1},{transform:`translateX(${-OUT*X}%)`,opacity:0}],()=>old.remove()); }
      }
    }
    if(o.sheet!==n.sheet || o.under!==n.under || kind==="fresh"){
      let old = sheetEl, keep = null; sheetEl = null;
      if(kind!=="fresh" && n.under && n.under===o.sheet && old){            // a half-height sheet opens over a full one: that one stays, under the dim
        old.classList.add("under"); old.style.zIndex = ""; underEl = old; old = null;
      } else if(underEl && (kind==="fresh" || n.under!==o.under)){
        const u = underEl; underEl = null;
        if(kind!=="fresh" && n.sheet===o.under){ u.classList.remove("under"); keep = u; }   // the half-height one closes: the full one is on top again
        else if(dir==="none") u.remove(); else anim(u,[{opacity:1},{opacity:0}],()=>u.remove());
      }
      if(n.under && !underEl){ underEl = layer(n.under, true); underEl.classList.add("under"); stage.insertBefore(underEl, dim); }   // deep link, restart
      if(keep){
        sheetEl = keep;
        if(old){ const o2 = old; if(dir==="none") o2.remove(); else anim(o2,[{transform:"none"},{transform:"translateY(100%)"}],()=>o2.remove()); }
      } else if(n.sheet){
        const el = layer(n.sheet, true); stage.appendChild(el); sheetEl = el;
        if(kind==="ret") el.classList.add("ret");                 // returned to: its cards do not enter again
        if(motion() && kind!=="same") rise(el, old ? 0 : 70);
        if(old && kind==="ret"){                                  // saved: the sheet goes down, the screen below shows its new state
          anim(el,[{opacity:0},{opacity:1}]); old.style.zIndex = 5; const o2 = old; anim(o2,[{transform:"none"},{transform:"translateY(100%)"}],()=>o2.remove());
        } else if(old && dir==="fade"){                           // auto-advance / swap: the content changes in place
          anim(el,[{opacity:0},{opacity:1}]); anim(old,[{opacity:1},{opacity:0}],()=>old.remove());
        } else if(old && dir!=="none" && old.classList.contains("half") !== el.classList.contains("half")){
          // half ↔ full height: the taller sheet slides up over / down from the lower one
          const up = el.classList.contains("half") ? dir==="back" : dir!=="back";
          if(up){ el.style.zIndex = 5; anim(el,[{transform:"translateY(100%)"},{transform:"none"}]); anim(old,[{opacity:1},{opacity:0}],()=>old.remove()); }
          else { anim(el,[{opacity:0},{opacity:1}]); old.style.zIndex = 5; anim(old,[{transform:"none"},{transform:"translateY(100%)"}],()=>old.remove()); }
        } else if(old && dir!=="none"){
          anim(el,[{transform:`translateX(${100*X}%)`},{transform:"none"}]);
          anim(old,[{transform:"none",opacity:1},{transform:`translateX(${-30*X}%)`,opacity:0}],()=>old.remove());
        } else {
          if(old) old.remove();
          if(dir!=="none") anim(el,[{transform:"translateY(100%)"},{transform:"none"}]);
        }
      } else if(old){
        if(dir==="none") old.remove();
        else anim(old,[{transform:"none"},{transform:"translateY(100%)"}],()=>old.remove());
      }
    }
    dim.classList.toggle("on", !!n.sheet);
    const top = byId(last(newH));
    $("p-id").textContent = last(newH);
    $("p-back").disabled = newH.length < 2;
    $("p-map").href = P.flow && flowById(P.flow) ? `#flows/${P.flow}` : "#flows";
    $("pinfo").innerHTML = top ? `${looksHTML(top)}${capHTML(top)}<p class="file">${top.id}${top.sheet?" · sheet":""}</p>
      ${top.why?`<p class="why">${top.why}</p>`:""}${top.ref?`<p class="ref">ref: ${top.ref}</p>`:""}${conceptHTML(top)}` : "";
    markLooks(); stylesPanel();
    document.title =(top ? top.title+" · " : "") + "Play";
    const pt = document.querySelector('.views a[data-v="play"]'); if(pt) pt.href = hashFor(last(newH));
  }

  /* ----- navigation: replace the stack, repaint, mirror the hash (best effort) ----- */
  function apply(h, kind){
    const old = P.hist; P.hist = h;
    paint(old, h, kind);
    setHash(hashFor(last(h)));
    autoArm();
  }
  /* after:[ms, id] on a screen (Play only): move on by itself after ms, replacing the screen (it was a passing state,
     so Back does not return to it). A tap on the screen moves on at once; touching it first (a slider) only stops the
     clock. Reduced motion: no clock, a tap only. */
  let autoT = null;
  const autoStop = () => { clearTimeout(autoT); autoT = null; };
  function autoArm(){
    autoStop();
    const s = byId(last(P.hist)); if(!s || !s.after || RM.matches) return;
    autoT = setTimeout(()=>{ autoT = null; if(last(P.hist)===s.id && !$("v-play").hidden) swap(s.after[1]); }, s.after[0]);
  }
  /* of:"id" (screen) = a later state of that screen (voice/drafts-1: the drafts with the check-in confirmed). A link to it
     returns to where that screen, or another state of it, stands in the stack and replaces it: the sheets above go down and
     Back does not revisit them. On the top screen itself it changes in place (fade, nothing rises). Not in the stack: a plain link. */
  const fam = id => (byId(id) || {}).of || id;
  function ret(to){
    const f = (byId(to) || {}).of; if(!f) return false;
    for(let k = P.hist.length-1; k>=0; k--) if(fam(P.hist[k])===f){
      apply([...P.hist.slice(0,k), to], k===P.hist.length-1 ? "same" : "ret"); return true; }
    return false;
  }
  const swap = to => { if(byId(to) && !ret(to)) apply([...P.hist.slice(0,-1), to], "swap"); };
  const back = () => { if(P.hist.length>1) apply(P.hist.slice(0,-1)); };
  function close(){
    let k = P.hist.length-1; while(k>0 && isSheet(P.hist[k])) k--;
    if(k<P.hist.length-1) apply(P.hist.slice(0,k+1));
  }
  /* kind: "tab" (tab bar: fade), "swap" (a segment: Today ↔ All, fade, replaces the screen so the stack does not grow) */
  function go(to, kind){
    if(to==="back") return back();
    if(to==="close") return close();
    if(!byId(to)) return;
    if(kind==="swap") return swap(to);
    if(ret(to)) return;
    apply([...P.hist, to], kind ? "tab" : null);
  }
  function restart(){
    const f = flowById(P.flow);
    if(f && byId(f.start)) apply(pathTo(f.id, f.start), "fresh");          // a flow that starts with a sheet gets its page below
    else if(P.hist[0]) apply([P.hist[0]], "fresh");
  }

  /* ----- clicks inside the phone ----- */
  function flash(){
    const st = $("stage"); st.classList.remove("flash"); void st.offsetWidth; st.classList.add("flash");
    clearTimeout(flash.t); flash.t = setTimeout(()=>st.classList.remove("flash"), 800);
  }
  function local(t){
    if(t.closest(".slider")) return true;                 // handled by the pointer events below
    const fold = t.closest(".fold");
    if(fold){
      const items = fold.querySelectorAll(".item");
      const open = !(fold.dataset.open ? fold.dataset.open==="1" : items.length>0);
      fold.dataset.open = open ? "1" : "0";
      items.forEach(i=>i.style.display = open ? "" : "none");
      fold.querySelector(".cv").textContent = open ? "⌄" : "›"; return true; }
    const tg = t.closest(".toggle"); if(tg){ tg.querySelector("i").classList.toggle("on"); return true; }
    const day = t.closest(".cal [data-d]");                // intake calendar: the tapped day names itself below the grid
    if(day){ const c = day.closest(".cal"); c.querySelectorAll(".sel").forEach(x=>x.classList.remove("sel")); day.classList.add("sel");
      const say = c.querySelector(".cal-say"); say.textContent = day.dataset.d; say.classList.add("on"); return true; }
    const grp = t.closest(".pl .pg");                      // protocol list: a group row unfolds its items
    if(grp){ grp.classList.toggle("open"); return true; }
    const pt = t.closest(".cpw [data-d]");                 // comparison: a tapped day names its date and value below
    if(pt){ const c = pt.closest(".cpw"); c.querySelectorAll(".sel").forEach(x=>x.classList.remove("sel")); pt.classList.add("sel");
      const say = c.querySelector(".cpw-say"); say.textContent = pt.dataset.d; say.classList.add("on"); return true; }
    const fr = t.closest(".fill .fl-r");                   // fill plan (trial helper): a tap ticks a box off
    if(fr){ fr.classList.toggle("done"); fr.setAttribute("aria-checked", fr.classList.contains("done")); return true; }
    const oc = t.closest(".org .og-c, .checks .ck-r");     // organizer compartment / checklist row (trial helper): toggles its tick
    if(oc){ oc.classList.toggle("done"); oc.setAttribute("aria-checked", oc.classList.contains("done")); return true; }
    const mh = t.closest(".more-h");                       // Details: unfolds the numbers in place
    if(mh){ const m = mh.closest(".more"); m.classList.toggle("open"); return true; }
    const nso = t.closest(".ns-o");                        // settings: one of a group (Language, Appearance …) — the ✓ moves to it
    if(nso){ let r = nso; while(r.previousElementSibling && r.previousElementSibling.classList.contains("ns-o")) r = r.previousElementSibling;
      for(; r && r.classList.contains("ns-o"); r = r.nextElementSibling){ r.classList.toggle("on", r===nso); r.setAttribute("aria-checked", r===nso); } return true; }
    const pill = t.closest(".pills span");
    if(pill){ if(pill.parentElement.hasAttribute("data-multi")) pill.classList.toggle("on");
      else { pill.parentElement.querySelectorAll("span").forEach(x=>x.classList.remove("on")); pill.classList.add("on");
        const wh = pill.parentElement.nextElementSibling;   // a time wheel under the pills turns to this pill's time
        if(wh && wh.matches(".wheel[data-per]")){ const v = JSON.parse(wh.dataset.per)[[...pill.parentElement.children].indexOf(pill)];
          if(v) wh.querySelectorAll(".wh-c").forEach((c,i)=>wheelTo(c, v[i], true)); } }
      /* review card: the button names the chosen times. Pills in a picker sheet (protocols/pick-when) also write back into
         the card row that opened it (the row whose go is this sheet) and that card's button. */
      const pl = pill.closest(".layer"), on = [...pill.parentElement.querySelectorAll("span.on")].map(x=>x.textContent);
      const opener = !pill.closest(".rv") && pl && [...$("stage").querySelectorAll(`.layer:not(.leaving) .rv-r[data-go="${pl.dataset.id}"]`)].find(r=>!pl.contains(r));
      const card = pill.closest(".rv") ? pl : opener && opener.closest(".layer"), sb = card && card.querySelector(".btn[data-slots]");
      if(opener && opener.querySelector(".rv-v")) opener.querySelector(".rv-v").textContent = on.length ? on.join(" + ") : "—";
      if(sb) sb.textContent = on.length ? "Add to " + on.join(" + ") : "Add";
      const lm = pill.closest(".lm");                      // score chart: the chip picks the series
      if(lm){ const k = String([...pill.parentElement.children].indexOf(pill));
        lm.querySelectorAll("[data-s]").forEach(e=>e.classList.toggle("off", e.dataset.s !== k));
        lm.querySelector(".lm-name").textContent = pill.textContent; }
      return true; }
    const sg = t.closest(".seg span"); if(sg){ sg.parentElement.querySelectorAll("span").forEach(x=>x.classList.remove("on")); sg.classList.add("on"); return true; }
    const ch = t.closest(".choice > div"); if(ch){ ch.parentElement.querySelectorAll(":scope > div").forEach(x=>x.classList.remove("on")); ch.classList.add("on"); return true; }
    return false;
  }

  /* ----- sliders (visual only): a tap sets the value, a horizontal drag moves it.
     The track has touch-action:pan-y, so a vertical swipe stays a scroll of the sheet (the browser cancels the pointer).
     A touched slider gets .moved: strong value, dark fill, a tick at the last value and "was N".
     .drag = held (pill slider: knob 1.06), .anim = a tap / key jump (pill slider: 180 ms ease-out). ----- */
  function slide(sl, v, jump){                            // jump: a tap / key step, eased (.anim, 180 ms, pill slider); a drag follows the finger
    const min = +sl.dataset.min, max = +sl.dataset.max, last = +sl.dataset.last;
    v = Math.max(min, Math.min(max, Math.round(v)));
    sl.classList.toggle("anim", !!jump);
    sl.dataset.v = v; sl.classList.add("moved"); sl.classList.remove("heard");   // the user's own move replaces what was heard
    sl.style.setProperty("--p", +((v-min)/(max-min)).toFixed(4));               // fill, knob (and the pill slider's dots) follow --p
    sl.querySelectorAll(".dots i").forEach((d,i)=>d.classList.toggle("on", i <= v-min));
    sl.querySelector(".v b").textContent = v;
    sl.querySelector(".was").textContent = v===last ? "" : `was ${last}`;
    sl.querySelector(".tr").setAttribute("aria-valuenow", v);
  }
  function slideTo(sl, clientX, jump){                   // the pill slider's knob centre runs from 22 pt to width − 22 pt (--sl-in)
    const b = sl.querySelector(".rail").getBoundingClientRect(), min = +sl.dataset.min, max = +sl.dataset.max;
    const inset = parseFloat(getComputedStyle(sl).getPropertyValue("--sl-in")) || 0, w = Math.max(1, b.width - 2*inset);
    slide(sl, min + Math.max(0, Math.min(1, (clientX - b.left - inset) / w)) * (max - min), jump);
  }
  function wireSliders(stage){
    let d = null;                                         // {tr, sl, id, x, y, on}
    stage.addEventListener("pointerdown", e=>{
      const tr = e.target.closest(".slider .tr");
      if(!tr || e.target.closest(".leaving") || (e.pointerType==="mouse" && e.button!==0)) return;
      d = {tr, sl:tr.closest(".slider"), id:e.pointerId, x:e.clientX, y:e.clientY, on:false};
      if(e.pointerType==="mouse"){ d.on = true; d.sl.classList.add("drag"); e.preventDefault(); tr.setPointerCapture(e.pointerId); slideTo(d.sl, e.clientX, true); }
    });
    stage.addEventListener("pointermove", e=>{
      if(!d || e.pointerId!==d.id) return;
      if(!d.on){
        const dx = Math.abs(e.clientX-d.x), dy = Math.abs(e.clientY-d.y);
        if(dx < 6 || dx <= dy) return;                    // not (yet) a horizontal drag
        d.on = true; d.sl.classList.add("drag"); try { d.tr.setPointerCapture(e.pointerId); } catch(_){}
      }
      slideTo(d.sl, e.clientX);
    });
    const end = e=>{ if(d && e.pointerId===d.id){ d.sl.classList.remove("drag"); d = null; } };   // .drag: soft glow on the thumb (themes)
    stage.addEventListener("pointerup", end);
    stage.addEventListener("click", e=>{                  // tap (fires for taps, not for drags or scrolls)
      const tr = e.target.closest(".slider .tr");
      if(tr && !e.target.closest(".leaving")){ const sl = tr.closest(".slider"); slideTo(sl, e.clientX, !sl.classList.contains("drag"));
        if(!sl.classList.contains("drag")){ sl.classList.add("drag","tap"); setTimeout(()=>sl.classList.remove("drag","tap"), 450); } }   // .tap: the glow flash only, no held knob
    });
    stage.addEventListener("pointercancel", end);                                              // vertical pan took over
    stage.addEventListener("keydown", e=>{
      const tr = e.target.closest && e.target.closest(".slider .tr"); if(!tr) return;
      const k = {ArrowLeft:-1, ArrowDown:-1, ArrowRight:1, ArrowUp:1}[e.key]; if(!k) return;
      e.preventDefault(); const sl = tr.closest(".slider"); slide(sl, +sl.dataset.v + k, true);
    });
  }

  /* ----- desktop/tablet: scale the 390×844 phone into the free height (and width) of this document's viewport.
     Uses clientHeight, not 100vh, so it fits inside foreign iframes and below a host's own header. ≤600px: CSS fills the screen. ----- */
  const W = 390, H = 844, RIM = 7, SMALL = matchMedia("(max-width:600px)");   // RIM: bezel drawn outside the 390×844 screen
  function fit(){
    const wrap = $("pwrap"), box = $("fbox");
    if(!wrap || !box || $("v-play").hidden) return;
    if(SMALL.matches){ wrap.style.removeProperty("--ps"); return; }
    const de = document.documentElement, bs = getComputedStyle(document.body);
    const top = box.getBoundingClientRect().top + window.scrollY;       // header + bar above the phone
    const freeH = de.clientHeight - top - (parseFloat(bs.paddingBottom) || 0);
    const freeW = de.clientWidth - (parseFloat(bs.paddingLeft) || 0) - (parseFloat(bs.paddingRight) || 0);
    const s = Math.max(.3, Math.min(1, freeH / (H + RIM), freeW / (W + 2 * RIM)));
    wrap.style.setProperty("--ps", (Math.floor(s * 1e4) / 1e4).toString());
  }

  let wired = false;
  function wire(){
    if(wired) return; wired = true;
    addEventListener("resize", fit);
    if(window.ResizeObserver) new ResizeObserver(fit).observe($("pbar"));   // bar re-wraps → free height changes
    $("stage").addEventListener("click", e=>{
      if(e.target.closest(".leaving")) return;
      const cl = e.target.closest(".rv-cl");                // clarity sign: one line on how sure the agent is (not the card's link)
      if(cl){ const on = cl.closest(".rv").classList.toggle("cl-on"); cl.setAttribute("aria-expanded", on); return; }
      const fd = e.target.closest(".fold.rail .fdot");      // Wire: a dot on the fold rail strikes / unstrikes its row (a quick skip), not the row's link
      if(fd){ fd.closest(".item").classList.toggle("sk"); return; }
      const h = e.target.closest("[data-go]");
      if(h){ e.preventDefault();
        const to = h.dataset.go;
        if(motion() && h.classList.contains("btn") && h.closest(".layer.sheet") && (to==="close" || (byId(to) && (!isSheet(to) || byId(to).of)))) halo(h);
        go(to, h.hasAttribute("data-tab") ? "tab" : h.closest(".seg") ? "swap" : null); return; }
      const top = byId(last(P.hist)), L = e.target.closest(".layer");
      if(top && top.after && L && L.dataset.id===top.id){ if(!local(e.target)) swap(top.after[1]); return; }   // tap = move on now
      if(e.target.closest(".dim")){ if(top && top.sheet==="half") back(); else flash(); return; }   // tap on the dimmed page: a half-height sheet closes (iOS)
      if(!local(e.target)) flash();
    });
    $("stage").addEventListener("keydown", e=>{ const cl = e.target.closest && e.target.closest(".rv-cl");
      if(cl && (e.key==="Enter" || e.key===" ")){ e.preventDefault(); cl.click(); } });
    $("stage").addEventListener("pointerdown", e=>{ if(autoT && e.target.closest(".layer:not(.leaving)")) autoStop(); });
    wireSliders($("stage"));
    $("p-back").onclick = back;
    $("p-restart").onclick = restart;
    let on = false; try { on = localStorage.getItem("wf-hotspots")==="1"; } catch(_){}
    $("p-hot").checked = on; $("stage").classList.toggle("showhot", on);
    $("p-hot").onchange = e=>{ $("stage").classList.toggle("showhot", e.target.checked);
      try { localStorage.setItem("wf-hotspots", e.target.checked ? "1" : "0"); } catch(_){} };
    $("p-theme").onchange = e=>pick("theme", e.target.value);
    $("p-tod").onchange = e=>pick("tod", e.target.value);
    $("p-em").onchange = e=>pick("emblem", e.target.value);
    $("p-ws").onchange = e=>pick("wstyle", e.target.value);
    $("p-pal").onchange = e=>pick("palette", e.target.value);
    $("pinfo").addEventListener("change", e=>{ if(e.target.matches("[data-cnow]")) pick("cnow", e.target.value); });
    $("pinfo").addEventListener("click", e=>{ const b = e.target.closest("[data-look]"); if(!b) return;
      pick("wstyle", b.dataset.look); if(TH.theme !== "wire") pick("theme", "wire"); });
    /* Shift+S = Studio, Shift+W = Wire (Alex, 24 Nov 2026: no clicking in the bar). By the typed letter, so QWERTZ and
       QWERTY both work; not while typing in a field, not with Cmd / Ctrl / Alt. */
    document.addEventListener("keydown", e=>{
      if(e.metaKey || e.ctrlKey || e.altKey || e.repeat) return;
      if(e.target.closest && e.target.closest("input,textarea,select,[contenteditable]")) return;
      /* 1 2 3 4 = Today, Protocols, Insights, Share (the tab bar's order since 25 Nov 2026; was Today, Check-ins, Protocols,
         Insights), as a tap on that tab; from a page without a tab bar (a sheet) the tabs of the idea set */
      const n = "1234".indexOf(e.key);
      if(!e.shiftKey && n >= 0 && e.key.length === 1){
        if($("v-play").hidden) return;
        const s = byId(last(P.hist)), name = ["Today","Protocols","Insights","Sharing"][n];
        const to = tabTo(s && s.tabs ? s : {tabs:"idea"}, name);
        e.preventDefault(); if(to && (!s || to !== s.id)) go(to, "tab"); return;
      }
      if(!e.shiftKey) return;
      const t = {S:"studio", W:"wire"}[String(e.key).toUpperCase()]; if(!t) return;
      e.preventDefault(); if(TH.theme !== t) pick("theme", t);
    });
    if(!$("pvar")){ const pv = document.createElement("aside"); pv.className = "pvar"; pv.id = "pvar"; pv.setAttribute("aria-label", "Style options");
      $("pwrap").insertBefore(pv, $("fbox")); }                                  // the Styles panel, left of the phone
    $("pvar").addEventListener("click", e=>{ const c = e.target.closest("[data-copy]"); if(c) return c.dataset.copy === "app" ? exportApp() : copy(c.dataset.copy);
    });
    $("pvar").addEventListener("change", e=>{ if(e.target.matches("[data-allinst]")) allInst = e.target.checked;
      if(e.target.matches("select[data-vk]") && window.setVariant) window.setVariant(e.target.dataset.vk, e.target.value); });   // a style choice: store + redraw in place   // export: every instance (old full tree)
    setInterval(theme, 60000);                                                   // auto time follows the clock
    theme();
    $("p-handle").onclick = ()=>$("p-handle").setAttribute("aria-expanded", document.body.classList.toggle("pbar-open"));
  }

  /* ----- entry from the router ----- */
  function show(flowId, sid){
    wire(); fit();
    if(!sid){
      const f = flowById(flowId) || (P.hist.length ? null : FLOWS[0]);
      if(!f && P.hist.length){ setHash(hashFor(last(P.hist))); return; }   // bare "Play" tab: resume
      if(!f){ $("p-id").textContent = "no flows"; return; }
      flowId = f.id; sid = f.start;
    }
    if(!byId(sid) && /^v2\//.test(sid) && SCREENS_V2.some(s=>s.id===sid)) sid = "today/home";   // a v2-only deep link while the concept switch says "now": open Today, not an empty stage
    if(!byId(sid)){ $("p-id").textContent = `unknown screen: ${sid}`; return; }
    if(P.flow===flowId && last(P.hist)===sid){ setHash(hashFor(sid)); return; }   // already there: keep the stack
    P.flow = flowId;
    apply(pathTo(flowId, sid), "fresh");
  }
  function leave(){ autoStop(); document.body.classList.remove("pbar-open"); $("p-handle").setAttribute("aria-expanded", false); }
  return { show, leave, go, back, close, restart, rerender, state:P, theme:TH };
})();
