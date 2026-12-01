/* ====== STYLE VARIANTS: switchable design options for experiments (Play's "Styles" panel, lib/play.js) ======
   Register:  (window.VARIANTS = window.VARIANTS || []).push({ key:"emb", theme:"studio", area:"Protocols",
                label:"Morning / Noon / Evening emblem", options:[["clay","Clay"],["a","Line on tile"]], def:"clay" });
              theme and area are optional (a string or a list); without them the option shows everywhere.
   Read:      window.variant("emb") at render time → ?emb=… in the URL, else the stored choice, else def.
   Switch:    window.setVariant("emb","a") stores it (localStorage "variant:emb") and redraws the current screen in
              place (no reload, no intro). Loaded before render.js, the screens and lib/cozy.js. */
(() => {
  window.VARIANTS = window.VARIANTS || [];
  const reg = key => { for(let i = window.VARIANTS.length - 1; i >= 0; i--) if(window.VARIANTS[i] && window.VARIANTS[i].key === key) return window.VARIANTS[i]; return null; };
  const ok = (v, id) => id != null && id !== "" && (!v || !Array.isArray(v.options) || v.options.some(o => String(o[0]) === String(id)));
  function fromURL(key){ try { return new URLSearchParams(location.search).get(key); } catch(_){ return null; } }
  const mem = {};   // this page's choices: switching still works when localStorage is blocked or full (then only until reload)
  function stored(key){ if(key in mem) return mem[key]; try { return localStorage.getItem("variant:" + key); } catch(_){ return null; } }
  window.variant = key => {
    const v = reg(key), u = fromURL(key), s = stored(key);
    if(ok(v, u)) return u;
    if(ok(v, s)) return s;
    return v ? v.def : null;
  };
  /* where the current value comes from (the panel marks a URL override) */
  window.variantSource = key => ok(reg(key), fromURL(key)) ? "url" : ok(reg(key), stored(key)) ? "stored" : "default";
  window.setVariant = (key, id) => {
    mem[key] = String(id); try { localStorage.setItem("variant:" + key, id); } catch(_){}
    /* an explicit choice wins over a ?key= in the URL: drop that parameter (hash and the other parameters stay) */
    try { const p = new URLSearchParams(location.search);
      if(p.has(key)){ p.delete(key); const q = p.toString(); history.replaceState(null, "", location.pathname + (q ? "?" + q : "") + location.hash); } } catch(_){}
    if(typeof Play !== "undefined" && Play.rerender) Play.rerender();
    try { document.dispatchEvent(new CustomEvent("variantchange", { detail:{ key, id } })); } catch(_){}
  };
})();
/* Concept switch (global, listed first; opens on "v2", Alex 26 Nov 2026): "now" = the prototype as of 26 Nov 2026; "v2" = the proposal (screens/v2/*.js,
   override screens resolved by byId in lib/render.js). */
window.VARIANTS.push({ key:"concept", label:"Concept", options:[["now","Stand 26.11."],["v2","Vorschlag"]], def:"v2" });
/* once per browser: a "Stand 26.11." stored before the default became "Vorschlag" is dropped, so every viewer starts on the
   proposal (phones have no Styles panel to switch back); a later click is kept as usual */
try { if(localStorage.getItem("variant:concept-reset") !== "v2"){ localStorage.removeItem("variant:concept"); localStorage.setItem("variant:concept-reset", "v2"); } } catch(_){}
/* Sharing tab, concept v2: the top of share/home (render.js wehead), three proposals and the earlier boxes (Alex, 26 Nov 2026) */
window.VARIANTS.push({ key:"sharehead", label:"Sharing: top", area:"Share", options:[["a","A · Wolke mit dir"],["b","B · Ein Satz"],["c","C · Wir und du"],["boxes","Kästen (bisher)"]], def:"a" });
/* Sharing tab glyph: always the dot cloud (Alex, 26 Nov 2026: "immer nur die punktwolke, fortan"); the switch is gone. */
/* Studio · Protocols: the open rows of the Morning / Noon / Evening folds, plain (Calm) or on the dot line as Wire · Lattice
   (lib/studio.css .fold.st-lat); the closed fold head stays as it is (Alex, 27 Nov 2026) */
window.VARIANTS.push({ key:"srows", label:"Protocols: rows", theme:"studio", area:"Protocols", options:[["calm","Calm"],["lattice","Lattice"]], def:"calm" });
/* Studio · the check-in clipboard (clay log-scores, Today "Check-in now" / "YOUR CHECK-IN"): shape and colour of our own instead
   of Juno's clip (renders log-scores-<shape>-<colour>, lib/cozy.js clipClay). Tile, board and paper stay (27 Nov 2026) */
window.VARIANTS.push({ key:"clipShape", label:"Check-in-Klemmbrett: Form", theme:"studio", options:[["juno","Wie bisher"],["a","Runde Klammer"],["d","Häkchen-Zeilen"],["ad","Runde Klammer + Häkchen"]], def:"d" });
window.VARIANTS.push({ key:"clipColour", label:"Check-in-Klemmbrett: Farbe", theme:"studio", options:[["teal","Teal"],["coral","Koralle"],["lilac","Lila"],["rose","Rosé (wie bisher)"]], def:"teal" });
/* Studio · the light bulb (clay guide: "Ways to prepare", "How it works"): new renders, D rays (stronger, longer) on soft blue, B rays on
   apricot, C with a soft glow in the tile (guide-<d|b|c>, lib/cozy.js guideClay); "juno" keeps the original (27 Nov 2026) */
window.VARIANTS.push({ key:"guideBulb", label:"Glühbirne (How it works)", theme:"studio", options:[["e","Senkrecht, blau"],["f","Senkrecht, Apricot mit Strahlen"],["d","Schräg, blau mit Strahlen"],["b","Schräg, Apricot mit Strahlen"],["c","Lichtschein"],["juno","Wie bisher"]], def:"e" });
/* Studio · the tablet (clay protocol-pill: Protocols rows, "Take now", "One item", …): the white round tablet on our own tile colour
   (Kachel: Sky, Lavendel favourites; Aqua, Butter acceptable) in a style (Verlauf tile, Farblicht tablet, or both), renders
   protocol-pill-<style>-<colour> (icon-lab/blender/pill_tile_styles.py, lib/cozy.js pillClay); "juno" keeps the original (27 Nov 2026) */
window.VARIANTS.push({ key:"pillTile", label:"Tablette: Kachel", theme:"studio", options:[["sky","Sky"],["lavender","Lavendel"],["aqua","Aqua"],["butter","Butter"],["juno","Wie bisher"]], def:"sky" });
window.VARIANTS.push({ key:"pillStyle", label:"Tablette: Stil", theme:"studio", options:[["vf","Verlauf + Farblicht"],["v","Verlauf"],["f","Farblicht"]], def:"vf" });
/* Studio · wellbeing (clay "wellbeing": Overall wellbeing, Quality of life, Check-ins): our own sprout plant in a light
   terracotta pot (render wellbeing-sprout, lib/cozy.js wellbeingClay) or, "juno", the pebble cairn as before (27 Nov 2026) */
window.VARIANTS.push({ key:"wellbeingEmblem", label:"Wohlbefinden", theme:"studio", options:[["sprout","Spross im Topf"],["juno","Wie bisher (Steinturm)"]], def:"sprout" });
/* Sharing · the Findings zone (finding card and result rows): text a little larger, still the small "data" look (Alex 28 Nov 2026);
   "s" keeps the sizes as before. lib/render.js FT(), lib/chat.css .ft-l */
window.VARIANTS.push({ key:"findText", label:"Sharing: Findings-Schrift", area:"Share", options:[["l","Etwas größer"],["s","Wie bisher"]], def:"l" });
