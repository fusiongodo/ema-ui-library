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
    greet($("stage")); markLooks();
  }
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
  function wireEmblems(el){
    if(typeof ClayIcons === "undefined") return;
    /* tab bar: the same glyphs as Studio, plain grey / ink (Alex, 24 Nov 2026), instead of the grey square slot */
    el.querySelectorAll(".tabs > span").forEach(t=>{ const g = ClayIcons.glyph[W_TABS[t.textContent.trim()]];
      if(g && !t.querySelector(".w-ti")){ t.insertAdjacentHTML("afterbegin", `<i class="w-ti" aria-hidden="true">${g}</i>`); t.classList.add("w-tg"); } });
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
    else if(s && TH.theme === "wire") wireEmblems(el);   // Wire: only the emblems on Insights' pattern cards
    if(s) headGlyphs(el);
    if(s && s.house) el.querySelectorAll(".tabs > span .cz-ti[data-ic='home'], .tabs > span .w-ti").forEach(i=>{   // house:true – the solid house as Today tab (option, Alex 25 Nov 2026)
      if(i.classList.contains("cz-ti") || i.parentElement.textContent.trim()==="Today") i.innerHTML = ClayIcons.glyph.house; });
    greet(el);
    return el;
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
    markLooks();
    document.title = (top ? top.title+" · " : "") + "Play";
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
      /* 1 2 3 4 = Today, Check-ins, Protocols, Insights (Alex, 24 Nov 2026), as a tap on that tab; from a page without a
         tab bar (a sheet) the tabs of the idea set */
      const n = "1234".indexOf(e.key);
      if(!e.shiftKey && n >= 0 && e.key.length === 1){
        if($("v-play").hidden) return;
        const s = byId(last(P.hist)), name = ["Today","Check-ins","Protocols","Insights"][n];
        const to = tabTo(s && s.tabs ? s : {tabs:"idea"}, name);
        e.preventDefault(); if(to && (!s || to !== s.id)) go(to, "tab"); return;
      }
      if(!e.shiftKey) return;
      const t = {S:"studio", W:"wire"}[String(e.key).toUpperCase()]; if(!t) return;
      e.preventDefault(); if(TH.theme !== t) pick("theme", t);
    });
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
    if(!byId(sid)){ $("p-id").textContent = `unknown screen: ${sid}`; return; }
    if(P.flow===flowId && last(P.hist)===sid){ setHash(hashFor(sid)); return; }   // already there: keep the stack
    P.flow = flowId;
    apply(pathTo(flowId, sid), "fresh");
  }
  function leave(){ autoStop(); document.body.classList.remove("pbar-open"); $("p-handle").setAttribute("aria-expanded", false); }
  return { show, leave, go, back, close, restart, state:P, theme:TH };
})();
